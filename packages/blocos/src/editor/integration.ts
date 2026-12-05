import { readdir, readFile, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import type { Plugin, ViteDevServer } from 'vite';
import type { BlockSchemas, pageSchema } from '../blocks/blocks';
import { publishPage, type PublishResult, type PublishTarget } from './publish';

export interface BlocksEditorOptions {
  /** Módulo que exporta `schemas`, como o Vite o resolve a partir da raiz do site. */
  schemas?: string;
  /** Módulo que exporta `components`, o mapa de componentes React dos blocos. */
  components?: string;
  /** Folhas de estilo globais do site, aplicadas só à prévia do editor. */
  styles?: string[];
  /** Pasta das páginas JSON, relativa à raiz do site. */
  pages?: string;
  /**
   * Para onde Publicar envia a página depois de gravá-la: o commit vai à branch do remoto, cujo deploy
   * atualiza o site. Padrão `{ remote: 'origin', branch: 'main' }`; `false` só grava o arquivo.
   */
  publish?: Partial<PublishTarget> | false;
}

const PAGE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY = 1_000_000;
const SITE_MODULE = 'virtual:@amdlemos/blocos/editor/site';

/**
 * Editor de páginas por blocos, só no servidor de desenvolvimento. /_blocos/ abre o editor Puck, que
 * desenha a prévia com os componentes e o CSS do site, e /_blocos/api/pages lista, lê e grava os JSON
 * da pasta de páginas, validados pelos schemas do site. Publicar grava a página e, na branch do site,
 * faz o commit dela e o envia ao remoto. Schemas e zod são carregados pelo Vite do site, o mesmo que
 * valida a coleção. Nada entra no build.
 */
export default function blocksEditor(options: BlocksEditorOptions = {}): AstroIntegration {
  const schemasModule = options.schemas ?? '/src/blocks/schemas.ts';
  const componentsModule = options.components ?? '/src/blocks/components.ts';
  const styles = options.styles ?? ['/src/styles/global.css'];
  const pagesDir = (options.pages ?? 'src/content/pages').replace(/\/?$/, '/');
  const target: PublishTarget | null = options.publish === false ? null : { remote: 'origin', branch: 'main', ...options.publish };
  let pagesUrl: URL;
  let site: string | undefined;

  // Uma publicação por vez: duas gravações seguidas não se misturam no arquivo nem no git.
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <T>(task: () => Promise<T>) => {
    const next = queue.then(task);
    queue = next.catch(() => undefined);
    return next;
  };

  const listPages = async () =>
    (await readdir(pagesUrl))
      .filter((file) => file.endsWith('.json'))
      .map((file) => file.slice(0, -'.json'.length))
      .filter((id) => PAGE_ID.test(id))
      .sort();

  const loadSite = async (server: ViteDevServer) => {
    const { schemas } = (await server.ssrLoadModule(schemasModule)) as { schemas: BlockSchemas };
    const { z } = (await server.ssrLoadModule('astro/zod')) as typeof import('astro/zod');
    const blocks = (await server.ssrLoadModule('@amdlemos/blocos/blocks')) as { pageSchema: typeof pageSchema };
    return { schemas, z, pageSchema: blocks.pageSchema };
  };

  const getPage = async (server: ViteDevServer, id: string, res: ServerResponse) => {
    const page: unknown = JSON.parse(await readFile(new URL(`${id}.json`, pagesUrl), 'utf8'));
    const { schemas, z } = await loadSite(server);
    const blocks = Object.fromEntries(
      Object.entries(schemas).map(([type, schema]) => [type, z.toJSONSchema(schema, { io: 'input' })]),
    );
    sendJson(res, 200, { id, page, blocks });
  };

  const putPage = async (server: ViteDevServer, id: string, req: IncomingMessage, res: ServerResponse) => {
    if (!sameOrigin(req)) return sendJson(res, 403, { error: 'Origem recusada.' });
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return sendJson(res, 415, { error: 'Envie a página como application/json.' });
    }
    let page: unknown;
    try {
      page = JSON.parse(await readBody(req));
    } catch {
      return sendJson(res, 400, { error: 'JSON inválido.' });
    }
    const { schemas, z, pageSchema } = await loadSite(server);
    const result = pageSchema(schemas).safeParse(page, { error: z.locales.pt().localeError });
    if (!result.success) {
      const issues = result.error.issues.map((issue) => ({ path: issue.path.map(String), message: issue.message }));
      return sendJson(res, 422, { issues });
    }
    const file = new URL(`${id}.json`, pagesUrl);
    const published = await serial(async (): Promise<PublishResult> => {
      // Grava a página como chegou, já validada, sempre no mesmo formato; depois tenta publicá-la.
      await writeFile(file, `${JSON.stringify(page, null, 2)}\n`);
      if (!target) return { reason: 'a publicação está desligada neste site.' };
      return publishPage(fileURLToPath(file), `content: atualiza a página ${id} pelo editor`, target);
    });
    sendJson(res, 200, 'commit' in published ? { saved: id, published: published.commit } : { saved: id, notPublished: published.reason });
  };

  const route = async (server: ViteDevServer, req: IncomingMessage, res: ServerResponse) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    if (path === '/' && req.method === 'GET') return sendHtml(res, shell());
    if (path === '/api/pages' && req.method === 'GET') return sendJson(res, 200, { pages: await listPages(), site });
    const id = path.match(/^\/api\/pages\/([^/]+)$/)?.[1];
    if (id === undefined) return sendJson(res, 404, { error: 'Rota desconhecida.' });
    if (!PAGE_ID.test(id)) return sendJson(res, 400, { error: 'Id de página inválido.' });
    if (!(await listPages()).includes(id)) return sendJson(res, 404, { error: `Página ${id} não encontrada.` });
    if (req.method === 'GET') return getPage(server, id, res);
    if (req.method === 'PUT') return putPage(server, id, req, res);
    sendJson(res, 405, { error: 'Método não permitido.' });
  };

  // Módulo virtual com os componentes e os estilos do site, que o cliente do editor importa.
  const sitePlugin: Plugin = {
    name: '@amdlemos/blocos/editor/site',
    resolveId: (id) => (id === SITE_MODULE ? `\0${SITE_MODULE}` : undefined),
    load: (id) => {
      if (id !== `\0${SITE_MODULE}`) return undefined;
      return [
        `export { components } from ${JSON.stringify(componentsModule)};`,
        ...styles.map((style, index) => `import style${index} from ${JSON.stringify(`${style}?url`)};`),
        `export const styles = [${styles.map((_, index) => `style${index}`).join(', ')}];`,
      ].join('\n');
    },
  };

  return {
    name: '@amdlemos/blocos/editor',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command !== 'dev') return;
        updateConfig({
          vite: {
            plugins: [sitePlugin],
            // Sem isto o Vite só descobre o React e o Puck na primeira visita ao editor e recarrega a página.
            optimizeDeps: { include: ['react', 'react/jsx-dev-runtime', 'react-dom', 'react-dom/client', '@puckeditor/core'] },
          },
        });
      },
      'astro:config:done': ({ config }) => {
        pagesUrl = new URL(pagesDir, config.root);
        site = config.site;
      },
      'astro:server:setup': ({ server, logger }) => {
        server.middlewares.use('/_blocos', (req, res, next) => {
          route(server, req, res).catch(next);
        });
        logger.info('Editor de blocos em /_blocos/');
      },
    },
  };
}

/** Página do editor. */
function shell() {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Editor de blocos</title>
<style>html, body { margin: 0; }</style>
</head>
<body>
<div id="app"></div>
<script type="module" src="/@id/@amdlemos/blocos/editor/client"></script>
</body>
</html>
`;
}

/** Recusa gravações vindas de outra origem: um PUT de outra página do navegador sempre traz Origin. */
function sameOrigin(req: IncomingMessage) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

function readBody(req: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk: string) => {
      body += chunk;
      if (body.length > MAX_BODY) reject(new Error('Página grande demais.'));
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

function sendHtml(res: ServerResponse, html: string) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(html);
}
