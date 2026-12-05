import { Puck, createUsePuck, type ComponentConfig, type Config, type Data, type Dictionary, type Viewports } from '@puckeditor/core';
import '@puckeditor/core/puck.css';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { components, styles } from 'virtual:@amdlemos/blocos/editor/site';
import { BlockEditing } from '../blocks/editing';
import { defaultValue, fromPuck, issueLabel, objectFields, toPuck, type Schema } from './fields';

/**
 * Editor Puck das páginas por blocos. Abre a página ?pagina=<id> (padrão home) pela API, desenha a
 * prévia com os componentes e o CSS do site e publica gravando o JSON, validado pelos schemas do site;
 * na branch do site, o servidor também faz o commit e o envia, e o deploy atualiza o site.
 */

type PageBlock = { type: string; props: Record<string, unknown> };
type Issue = { path: string[]; message: string };
type Loaded = { config: Config; data: Data; schemas: Record<string, Schema>; pages: string[]; site?: string };
type Saved = { issues?: Issue[]; error?: string; published?: string; notPublished?: string };

const API = '/_blocos/api/pages';
const pageId = new URLSearchParams(location.search).get('pagina') ?? 'home';
const usePuck = createUsePuck();

const ptBR: Dictionary = {
  'header-publish': 'Publicar',
  'header-undo': 'desfazer',
  'header-redo': 'refazer',
  'header-toggle-leftsidebar': 'Mostrar ou esconder a barra da esquerda',
  'header-toggle-rightsidebar': 'Mostrar ou esconder a barra da direita',
  'header-toggle-menubar': 'Mostrar ou esconder o menu',
  'action-selectparent': 'Selecionar o bloco de fora',
  'action-drag': 'Arraste para mudar a ordem',
  'action-duplicate': 'Duplicar',
  'action-delete': 'Excluir',
  'label-page': 'Página',
  'label-component': 'Bloco',
  'outline-empty': 'Nenhum bloco',
  'outline-item-collapse': 'Recolher',
  'outline-item-expand': 'Expandir',
  'outline-header-title': 'Estrutura',
  'outline-header-collapseall': 'Recolher tudo',
  'outline-item-duplicate': 'Duplicar',
  'outline-item-delete': 'Excluir',
  'drawer-category-collapse': 'Recolher {title}',
  'drawer-category-expand': 'Expandir {title}',
  'drawer-category-other': 'Outros',
  'canvas-noconfig': 'Sem configuração para {type}',
  'field-readonly': 'Somente leitura',
  'field-arrayitem-summary': 'Item {index}',
  'field-arrayitem-duplicate': 'Duplicar',
  'field-arrayitem-delete': 'Excluir',
  'viewport-toggle-menu': 'Tamanhos de tela',
  'viewport-switch': 'Ver em {label}',
  'viewport-switch-default': 'Trocar o tamanho de tela',
  'plugin-blocks': 'Blocos',
  'plugin-outline': 'Estrutura',
  'plugin-fields': 'Campos',
  'plugin-components': 'Blocos',
  'layout-maximize': 'maximizar',
  'layout-minimize': 'minimizar',
  'loader-loading': 'carregando',
};

const viewports: Viewports = [
  { width: 390, label: 'Celular', icon: 'Smartphone' },
  { width: 768, label: 'Tablet', icon: 'Tablet' },
  { width: 1440, label: 'Computador', icon: 'Monitor' },
];

// Gravar o JSON faz o Astro mandar recarregar todas as páginas abertas. Logo depois de publicar
// daqui, a recarga deste editor é dispensada: o estado na tela já é o que foi gravado.
let skipReloadUntil = 0;
import.meta.hot?.on('vite:beforeFullReload', (payload: { path?: string }) => {
  if (Date.now() < skipReloadUntil) payload.path = '/_blocos-sem-recarga.html';
});

const Header = createContext({ message: '', link: '', dirty: false, pages: [] as string[] });

/** A prévia do Puck é um iframe: o CSS global do site entra só nele, sem mexer na interface do editor. */
function SiteStyles({ children, document: frame }: { children: ReactNode; document?: Document }) {
  useEffect(() => {
    if (!frame) return;
    const links = styles.map((href) => {
      const link = frame.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      frame.head.append(link);
      return link;
    });
    return () => links.forEach((link) => link.remove());
  }, [frame]);
  return <>{children}</>;
}

/** Cabeçalho: situação da página, link para o site depois de publicar e troca de página. */
function HeaderActions({ children }: { children: ReactNode }) {
  const { message, link, dirty, pages } = useContext(Header);
  const open = (id: string) => {
    if (dirty && !confirm('Há mudanças não publicadas. Trocar de página e descartá-las?')) return;
    location.search = `?pagina=${encodeURIComponent(id)}`;
  };
  return (
    <>
      {dirty && <span style={{ alignSelf: 'center', fontSize: 13, whiteSpace: 'nowrap' }}>Mudanças não publicadas.</span>}
      {message && (
        <span style={{ alignSelf: 'center', maxWidth: 460, maxHeight: 72, overflowY: 'auto', fontSize: 13, lineHeight: 1.35 }}>
          {message}
          {link && (
            <>
              {' '}
              <a href={link} target="_blank" rel="noreferrer">
                Ver o site
              </a>
            </>
          )}
        </span>
      )}
      <select aria-label="Página" value={pageId} onChange={(event) => open(event.target.value)}>
        {pages.map((id) => (
          <option key={id} value={id}>
            {id}
          </option>
        ))}
      </select>
      {children}
    </>
  );
}

const overrides = { iframe: SiteStyles, headerActions: HeaderActions };

/**
 * Um bloco na prévia: o componente do site, com as props no formato do JSON. Os campos editáveis na
 * página chegam como elementos; o texto deles vai por contexto, nas props como estão nos dados.
 */
function Block({ type, schema, props }: { type: string; schema: Schema; props: Record<string, unknown> }) {
  const raw = usePuck((state) => state.getItemById(String(props.id))?.props);
  const Component = components[type];
  if (!Component) return <p>Sem componente para o bloco {type}.</p>;
  return (
    <BlockEditing.Provider value={{ props: fromPuck(schema, raw ?? props) as Record<string, unknown> }}>
      <Component {...(fromPuck(schema, props) as Record<string, unknown>)} />
    </BlockEditing.Provider>
  );
}

/** Configuração do Puck: um componente por schema de bloco, com os campos gerados do schema. */
function buildConfig(schemas: Record<string, Schema>): Config {
  const blocks: Record<string, ComponentConfig> = {};
  for (const [type, schema] of Object.entries(schemas)) {
    blocks[type] = {
      label: schema.title ?? type,
      fields: objectFields(schema),
      defaultProps: toPuck(schema, defaultValue(schema)) as Record<string, unknown>,
      render: (props) => <Block type={type} schema={schema} props={props} />,
    };
  }
  return {
    // Sem campos na raiz: o Puck mostraria um campo title que a página não tem.
    root: { fields: {}, render: ({ children }: { children: ReactNode }) => <main id="conteudo">{children}</main> },
    components: blocks,
  };
}

/** Blocos da página no formato do JSON, sem o id que o Puck dá a cada um. */
const toBlocks = (data: Data, schemas: Record<string, Schema>): PageBlock[] =>
  data.content.map(({ type, props }) => ({
    type: String(type),
    props: fromPuck(schemas[String(type)] ?? {}, props) as Record<string, unknown>,
  }));

function Editor() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');
  const [dirty, setDirty] = useState(false);
  const saved = useRef('');

  useEffect(() => {
    const json = <T,>(response: Response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<T>;
    };
    Promise.all([
      fetch(`${API}/${encodeURIComponent(pageId)}`).then(json<{ page: { blocks: PageBlock[] }; blocks: Record<string, Schema> }>),
      fetch(API).then(json<{ pages: string[]; site?: string }>),
    ])
      .then(([{ page, blocks: schemas }, { pages, site }]) => {
        saved.current = JSON.stringify(page.blocks);
        setLoaded({
          config: buildConfig(schemas),
          schemas,
          pages,
          site,
          data: {
            root: { props: {} },
            content: page.blocks.map((block, index) => ({
              type: block.type,
              props: { ...(toPuck(schemas[block.type] ?? {}, block.props) as Record<string, unknown>), id: `${block.type}-${index}` },
            })),
          },
        });
      })
      .catch(() => setMessage(`Não foi possível abrir a página ${pageId}.`));
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!loaded) return <p style={{ font: '14px system-ui', padding: 16 }}>{message || 'Carregando…'}</p>;
  const { config, data, schemas, pages, site } = loaded;

  const publish = async (next: Data) => {
    const blocks = toBlocks(next, schemas);
    setMessage('Publicando…');
    setLink('');
    skipReloadUntil = Date.now() + 5000;
    try {
      const response = await fetch(`${API}/${encodeURIComponent(pageId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocks }),
      });
      const body = (await response.json().catch(() => ({}))) as Saved;
      if (response.ok) {
        saved.current = JSON.stringify(blocks);
        setDirty(false);
        const time = new Date().toLocaleTimeString('pt-BR');
        if (body.published) {
          setMessage(`Publicado às ${time} (commit ${body.published}); o site atualiza quando o deploy terminar.`);
          setLink(site ?? '');
        } else {
          setMessage(`Gravado às ${time}, mas não publicado no site: ${body.notPublished}`);
        }
      } else if (body.issues) {
        const issues = body.issues.map((issue) => `${issueLabel(issue.path, blocks, schemas)}: ${issue.message}`);
        setMessage(`Não publicado. ${issues.join('; ')}`);
      } else {
        setMessage(body.error ?? `Erro ${response.status} ao publicar.`);
      }
    } catch {
      setMessage('Sem conexão com o servidor de desenvolvimento.');
    }
  };

  return (
    <Header.Provider value={{ message, link, dirty, pages }}>
      <Puck
        config={config}
        data={data}
        onPublish={publish}
        onChange={(next) => setDirty(JSON.stringify(toBlocks(next, schemas)) !== saved.current)}
        headerTitle={`Editor de blocos · ${pageId}`}
        dictionary={ptBR}
        viewports={viewports}
        overrides={overrides}
      />
    </Header.Provider>
  );
}

createRoot(document.getElementById('app')!).render(<Editor />);
