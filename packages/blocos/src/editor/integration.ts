import { readdir, readFile, writeFile } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AstroIntegration } from 'astro';
import type { ViteDevServer } from 'vite';
import type { BlockSchemas, pageSchema } from '../blocks/blocks';

export interface BlocksEditorOptions {
  /** Módulo que exporta `schemas`, como o Vite o resolve a partir da raiz do site. */
  schemas?: string;
  /** Pasta das páginas JSON, relativa à raiz do site. */
  pages?: string;
}

const PAGE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_BODY = 1_000_000;

/**
 * Editor de páginas por blocos, só no servidor de desenvolvimento. /_blocos/ abre a interface, e
 * /_blocos/api/pages lista, lê e grava os JSON da pasta de páginas, validados pelos schemas do site.
 * Schemas e zod são carregados pelo Vite do site, o mesmo que valida a coleção. Nada entra no build.
 */
export default function blocksEditor(options: BlocksEditorOptions = {}): AstroIntegration {
  const schemasModule = options.schemas ?? '/src/blocks/schemas.ts';
  const pagesDir = (options.pages ?? 'src/content/pages').replace(/\/?$/, '/');
  let pagesUrl: URL;
  let base = '/';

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
    sendJson(res, 200, { id, preview: id === 'home' ? base : `${base}${id}/`, page, blocks });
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
    // Grava a entrada validada, não a saída: transformações como a arte do separador ficam fora do JSON.
    await writeFile(new URL(`${id}.json`, pagesUrl), `${JSON.stringify(page, null, 2)}\n`);
    sendJson(res, 200, { saved: id });
  };

  const route = async (server: ViteDevServer, req: IncomingMessage, res: ServerResponse) => {
    const path = new URL(req.url ?? '/', 'http://localhost').pathname;
    if (path === '/' && req.method === 'GET') return sendHtml(res, shell());
    if (path === '/api/pages' && req.method === 'GET') return sendJson(res, 200, { pages: await listPages() });
    const id = path.match(/^\/api\/pages\/([^/]+)$/)?.[1];
    if (id === undefined) return sendJson(res, 404, { error: 'Rota desconhecida.' });
    if (!PAGE_ID.test(id)) return sendJson(res, 400, { error: 'Id de página inválido.' });
    if (!(await listPages()).includes(id)) return sendJson(res, 404, { error: `Página ${id} não encontrada.` });
    if (req.method === 'GET') return getPage(server, id, res);
    if (req.method === 'PUT') return putPage(server, id, req, res);
    sendJson(res, 405, { error: 'Método não permitido.' });
  };

  return {
    name: '@amdlemos/blocos/editor',
    hooks: {
      'astro:config:done': ({ config }) => {
        pagesUrl = new URL(pagesDir, config.root);
        base = config.base.replace(/\/?$/, '/');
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
<link rel="stylesheet" href="/@id/@amdlemos/blocos/editor/editor.css">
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
