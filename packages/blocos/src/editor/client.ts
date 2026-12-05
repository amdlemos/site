/**
 * Interface do editor de blocos. Lista os blocos da página, gera um formulário a partir do JSON
 * Schema de cada tipo (rótulo em title, caixa de texto em multiline), grava pela API do servidor de
 * desenvolvimento e mostra a prévia ao lado. Mudanças de estrutura redesenham o formulário; digitar
 * só atualiza os dados, para não perder o foco. Não importa CSS nem usa import.meta.hot: assim o Vite
 * não liga o HMR nesta página, e gravar recarrega só a prévia, não o editor.
 */

// Sem imports, o TypeScript leria o arquivo como script global; ele é carregado como módulo.
export {};

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };
type Container = JsonObject | Json[];
type Key = string | number;
type Child = Node | string | null | false;

interface Schema {
  type?: string;
  title?: string;
  description?: string;
  multiline?: boolean;
  enum?: string[];
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema | false;
  prefixItems?: Schema[];
  minItems?: number;
  maxItems?: number;
  exclusiveMinimum?: number;
}

interface PageBlock {
  type: string;
  props: JsonObject;
}

interface PageData {
  id: string;
  preview: string;
  page: { blocks: PageBlock[] };
  blocks: Record<string, Schema>;
}

interface Issue {
  path: string[];
  message: string;
}

const API = '/_blocos/api/pages';

let data: PageData | null = null;
let dirty = false;
let issues: Issue[] = [];
let fieldCount = 0;
const openBlocks = new WeakSet<PageBlock>();

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Record<string, string> = {}, ...children: Child[]) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  for (const child of children) if (child) node.append(child);
  return node;
}

function button(label: string, title: string, onClick: () => void, disabled = false) {
  const node = el('button', { type: 'button', title }, label);
  node.disabled = disabled;
  node.addEventListener('click', (event) => {
    event.preventDefault();
    onClick();
  });
  return node;
}

const app = document.getElementById('app');
if (!app) throw new Error('Editor de blocos: falta o elemento #app.');

const pageSelect = el('select', { 'aria-label': 'Página' });
const status = el('span', { class: 'ed__status', role: 'status' });
const saveButton = button('Salvar', 'Salvar a página (Ctrl+S)', () => void save());
saveButton.classList.add('ed__save');
const form = el('div', { class: 'ed__form' });
const preview = el('iframe', { class: 'ed__preview', title: 'Prévia da página' });

app.append(
  el('header', { class: 'ed__bar' }, el('strong', {}, 'Editor de blocos'), pageSelect, status, saveButton),
  el('main', { class: 'ed__main' }, form, preview),
);

function setStatus(text: string, tone: 'ok' | 'dirty' | 'error' = 'ok') {
  status.textContent = text;
  status.dataset.tone = tone;
}

function changed() {
  dirty = true;
  setStatus('Alterações não salvas.', 'dirty');
}

/** Mudança de estrutura: os erros da última gravação apontam para posições que podem ter mudado. */
function restructure() {
  issues = [];
  changed();
  renderForm();
}

const read = (container: Container, key: Key) => (container as Record<Key, Json | undefined>)[key];
const write = (container: Container, key: Key, value: Json) => {
  (container as Record<Key, Json>)[key] = value;
};
const erase = (container: Container, key: Key) => {
  if (!Array.isArray(container)) delete container[key];
};
const isObject = (value: Json | undefined): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Valor inicial de um campo novo: o mínimo que o schema exige. */
function defaultValue(schema: Schema): Json {
  if (schema.enum) return schema.enum[0] ?? '';
  if (schema.prefixItems) return schema.prefixItems.map(defaultValue);
  switch (schema.type) {
    case 'object':
      return Object.fromEntries(
        (schema.required ?? []).map((name) => [name, defaultValue(schema.properties?.[name] ?? {})]),
      );
    case 'array':
      return Array.from({ length: schema.minItems ?? 0 }, () => defaultValue(schema.items || {}));
    case 'number':
    case 'integer':
      return schema.exclusiveMinimum === undefined ? 0 : schema.exclusiveMinimum + 1;
    case 'boolean':
      return false;
    default:
      return '';
  }
}

function move(list: unknown[], index: number, offset: number) {
  const target = index + offset;
  if (target < 0 || target >= list.length) return;
  [list[index], list[target]] = [list[target], list[index]];
  restructure();
}

function removeAt(list: unknown[], index: number) {
  list.splice(index, 1);
  restructure();
}

function field(path: string[], label: string, id: string, control: HTMLElement, hint?: string, actions?: Child) {
  return el(
    'div',
    { class: 'ed__field', 'data-path': path.join('.') },
    el('div', { class: 'ed__field-head' }, el('label', { for: id, class: 'ed__label' }, label), actions ?? null),
    control,
    hint ? el('small', { class: 'ed__hint' }, hint) : null,
  );
}

function group(path: string[], label: string, children: Child[], actions?: Child, extraClass = '') {
  return el(
    'fieldset',
    { class: `ed__group ${extraClass}`.trim(), 'data-path': path.join('.') },
    el('legend', {}, label),
    actions ? el('div', { class: 'ed__group-actions' }, actions) : null,
    ...children,
  );
}

function objectFields(schema: Schema, value: JsonObject, path: string[]) {
  const required = new Set(schema.required ?? []);
  return Object.entries(schema.properties ?? {}).map(([name, child]) =>
    renderValue(child, value, name, [...path, name], required.has(name)),
  );
}

function renderValue(schema: Schema, container: Container, key: Key, path: string[], required: boolean, actions?: Child): HTMLElement {
  const label = schema.title ?? String(key);
  let value = read(container, key);

  if (value === undefined && !required) {
    return el(
      'div',
      { class: 'ed__field ed__field--absent', 'data-path': path.join('.') },
      el('span', { class: 'ed__label' }, label),
      button('Incluir', `Incluir ${label}`, () => {
        write(container, key, defaultValue(schema));
        restructure();
      }),
    );
  }
  const optional = required
    ? actions
    : button('Remover', `Remover ${label}`, () => {
        erase(container, key);
        restructure();
      });

  if (schema.enum) {
    const id = `campo-${++fieldCount}`;
    const select = el('select', { id }, ...schema.enum.map((option) => el('option', { value: option }, option)));
    select.value = typeof value === 'string' ? value : (schema.enum[0] ?? '');
    select.addEventListener('change', () => {
      write(container, key, select.value);
      changed();
    });
    return field(path, label, id, select, schema.description, optional);
  }

  if (schema.prefixItems) {
    if (!Array.isArray(value)) write(container, key, (value = defaultValue(schema)));
    const tuple = value as Json[];
    const items = schema.prefixItems.map((child, index) => renderValue(child, tuple, index, [...path, String(index)], true));
    return group(path, label, items, optional, 'ed__group--tuple');
  }

  if (schema.type === 'object') {
    if (!isObject(value)) write(container, key, (value = defaultValue(schema)));
    return group(path, label, objectFields(schema, value as JsonObject, path), optional);
  }

  if (schema.type === 'array') {
    if (!Array.isArray(value)) write(container, key, (value = defaultValue(schema)));
    return renderList(schema, value as Json[], path, label, optional);
  }

  const id = `campo-${++fieldCount}`;
  if (schema.type === 'number' || schema.type === 'integer') {
    const input = el('input', { id, type: 'number', step: 'any' });
    input.value = typeof value === 'number' ? String(value) : '';
    input.addEventListener('input', () => {
      if (input.value !== '') write(container, key, input.valueAsNumber);
      else if (required) write(container, key, null);
      else erase(container, key);
      changed();
    });
    return field(path, label, id, input, schema.description, optional);
  }

  const input = schema.multiline ? el('textarea', { id, rows: '3' }) : el('input', { id, type: 'text' });
  input.value = typeof value === 'string' ? value : '';
  input.addEventListener('input', () => {
    write(container, key, input.value);
    changed();
  });
  return field(path, label, id, input, schema.description, optional);
}

function renderList(schema: Schema, list: Json[], path: string[], label: string, actions?: Child) {
  const item = schema.items || {};
  const itemLabel = item.title ?? 'Item';
  const min = schema.minItems ?? 0;
  const max = schema.maxItems ?? Number.POSITIVE_INFINITY;
  const rows = list.map((_, index) => {
    const name = `${itemLabel} ${index + 1}`;
    const controls = el(
      'span',
      { class: 'ed__actions' },
      button('↑', `Subir ${name}`, () => move(list, index, -1), index === 0),
      button('↓', `Descer ${name}`, () => move(list, index, 1), index === list.length - 1),
      button('✕', `Remover ${name}`, () => removeAt(list, index), list.length <= min),
    );
    return el('li', {}, renderValue({ ...item, title: name }, list, index, [...path, String(index)], true, controls));
  });
  const add = button(
    `Incluir ${itemLabel.toLowerCase()}`,
    `Incluir ${itemLabel.toLowerCase()} no fim da lista`,
    () => {
      list.push(defaultValue(item));
      restructure();
    },
    list.length >= max,
  );
  add.classList.add('ed__add-item');
  return group(path, label, [el('ol', { class: 'ed__list' }, ...rows), add], actions);
}

function renderBlock(block: PageBlock, index: number, blocks: PageBlock[], schemas: Record<string, Schema>) {
  const schema = schemas[block.type];
  const name = `${index + 1}. ${schema?.title ?? block.type}`;
  const details = el('details', { class: 'ed__block', 'data-path': `blocks.${index}` });
  details.open = openBlocks.has(block);
  details.addEventListener('toggle', () => {
    if (details.open) openBlocks.add(block);
    else openBlocks.delete(block);
  });
  const summary = el(
    'summary',
    {},
    el('span', { class: 'ed__block-name' }, name),
    el(
      'span',
      { class: 'ed__actions' },
      button('↑', `Subir o bloco ${name}`, () => move(blocks, index, -1), index === 0),
      button('↓', `Descer o bloco ${name}`, () => move(blocks, index, 1), index === blocks.length - 1),
      button('✕', `Remover o bloco ${name}`, () => {
        if (confirm(`Remover o bloco ${name}?`)) removeAt(blocks, index);
      }),
    ),
  );
  const path = ['blocks', String(index), 'props'];
  const body = schema
    ? el('div', { class: 'ed__fields', 'data-path': path.join('.') }, ...objectFields(schema, block.props, path))
    : el('p', { class: 'ed__error' }, `Tipo de bloco desconhecido: ${block.type}.`);
  details.append(summary, body);
  return el('li', {}, details);
}

function renderAddBlock(page: PageData) {
  const select = el(
    'select',
    { 'aria-label': 'Tipo do novo bloco' },
    ...Object.entries(page.blocks).map(([type, schema]) => el('option', { value: type }, schema.title ?? type)),
  );
  const add = button('Incluir bloco', 'Incluir um bloco deste tipo no fim da página', () => {
    const block: PageBlock = { type: select.value, props: defaultValue(page.blocks[select.value] ?? {}) as JsonObject };
    page.page.blocks.push(block);
    openBlocks.add(block);
    restructure();
  });
  return el('div', { class: 'ed__add' }, select, add);
}

/** Caminho de um erro em palavras: "3. Serviços › Cartões › Cartão 2 › Título". */
function describe(path: string[]) {
  if (!data || path[0] !== 'blocks' || path[1] === undefined) return path.join('.');
  const block = data.page.blocks[Number(path[1])];
  let schema: Schema | undefined = block ? data.blocks[block.type] : undefined;
  const names = [`${Number(path[1]) + 1}. ${schema?.title ?? block?.type ?? 'bloco'}`];
  if (path[2] !== 'props') return [...names, ...path.slice(2)].join(' › ');
  for (const part of path.slice(3)) {
    const index = /^\d+$/.test(part) ? Number(part) : -1;
    if (schema?.properties?.[part]) {
      schema = schema.properties[part];
      names.push(schema.title ?? part);
    } else if (schema?.prefixItems && index >= 0) {
      schema = schema.prefixItems[index];
      names.push(schema?.title ?? part);
    } else if (schema?.items && index >= 0) {
      schema = schema.items;
      names.push(`${schema.title ?? 'Item'} ${index + 1}`);
    } else {
      schema = undefined;
      names.push(part);
    }
  }
  return names.join(' › ');
}

function renderIssues(): Child {
  if (!issues.length) return null;
  const count = issues.length === 1 ? '1 erro' : `${issues.length} erros`;
  return el(
    'div',
    { class: 'ed__issues', role: 'alert' },
    el('p', {}, `A página não foi salva: ${count}.`),
    el('ul', {}, ...issues.map((issue) => el('li', {}, `${describe(issue.path)}: ${issue.message}`))),
  );
}

/** Marca cada erro no campo mais próximo do caminho que a validação apontou. */
function markErrors() {
  for (const issue of issues) {
    for (let length = issue.path.length; length > 0; length -= 1) {
      const selector = `[data-path="${CSS.escape(issue.path.slice(0, length).join('.'))}"]`;
      const target = form.querySelector<HTMLElement>(selector);
      if (!target) continue;
      target.classList.add('ed__field--error');
      target.append(el('small', { class: 'ed__error' }, issue.message));
      break;
    }
  }
}

function renderForm() {
  if (!data) return;
  const scroll = form.scrollTop;
  fieldCount = 0;
  const blocks = data.page.blocks;
  const children: Child[] = [
    renderIssues(),
    el('ol', { class: 'ed__blocks' }, ...blocks.map((block, index) => renderBlock(block, index, blocks, data!.blocks))),
    renderAddBlock(data),
  ];
  form.replaceChildren(...children.filter((child): child is Node | string => Boolean(child)));
  markErrors();
  form.scrollTop = scroll;
}

/** Recarrega a prévia se o servidor não a recarregar sozinho logo depois de gravar o JSON. */
function refreshPreview() {
  let reloaded = false;
  preview.addEventListener('load', () => (reloaded = true), { once: true });
  setTimeout(() => {
    if (!reloaded) preview.contentWindow?.location.reload();
  }, 1500);
}

async function save() {
  if (!data) return;
  setStatus('Salvando…');
  saveButton.disabled = true;
  try {
    const response = await fetch(`${API}/${data.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data.page),
    });
    if (response.status === 422) {
      issues = ((await response.json()) as { issues: Issue[] }).issues;
      for (const issue of issues) {
        const block = data.page.blocks[Number(issue.path[1])];
        if (block) openBlocks.add(block);
      }
      renderForm();
      setStatus('Não salvo: corrija os campos marcados.', 'error');
      return;
    }
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus(body.error ?? `Erro ${response.status} ao salvar.`, 'error');
      return;
    }
    dirty = false;
    issues = [];
    renderForm();
    setStatus('Salvo.');
    refreshPreview();
  } catch {
    setStatus('Sem conexão com o servidor de desenvolvimento.', 'error');
  } finally {
    saveButton.disabled = false;
  }
}

async function loadPage(id: string) {
  const response = await fetch(`${API}/${id}`);
  if (!response.ok) {
    setStatus(`Não foi possível abrir a página ${id}.`, 'error');
    return;
  }
  data = (await response.json()) as PageData;
  dirty = false;
  issues = [];
  preview.src = data.preview;
  renderForm();
  setStatus(`Página ${id} aberta.`);
}

async function start() {
  const response = await fetch(API);
  const { pages } = (await response.json()) as { pages: string[] };
  pageSelect.replaceChildren(...pages.map((id) => el('option', { value: id }, id)));
  pageSelect.addEventListener('change', () => {
    if (dirty && !confirm('Descartar as alterações não salvas?')) {
      pageSelect.value = data?.id ?? '';
      return;
    }
    void loadPage(pageSelect.value);
  });
  const first = pages.includes('home') ? 'home' : pages[0];
  if (!first) {
    setStatus('Nenhuma página encontrada.', 'error');
    return;
  }
  pageSelect.value = first;
  await loadPage(first);
}

window.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 's') {
    event.preventDefault();
    void save();
  }
});
window.addEventListener('beforeunload', (event) => {
  if (dirty) event.preventDefault();
});

void start();
