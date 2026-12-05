import type { Field, Fields } from '@puckeditor/core';
import { createElement } from 'react';

/** O que o editor lê do JSON Schema que o zod gera de cada bloco. */
export interface Schema {
  type?: string;
  title?: string;
  description?: string;
  multiline?: boolean;
  /** Texto visível na página, editado na própria prévia. */
  inline?: boolean;
  enum?: string[];
  pattern?: string;
  minimum?: number;
  exclusiveMinimum?: number;
  properties?: Record<string, Schema>;
  required?: string[];
  items?: Schema;
  prefixItems?: Schema[];
  minItems?: number;
  maxItems?: number;
}

type Item = Record<string, unknown>;

const isRecord = (value: unknown): value is Item => typeof value === 'object' && value !== null && !Array.isArray(value);
const isNumber = (schema: Schema) => schema.type === 'number' || schema.type === 'integer';
/** Lista de texto (ou número): o campo de lista do Puck só aceita objetos, então cada item vira { value }. */
const isValueList = (schema: Schema) => schema.type === 'array' && !schema.prefixItems && schema.items?.type !== 'object';

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.every(isEmpty)) ||
  (isRecord(value) && Object.values(value).every(isEmpty));

const slug = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'item';

/** Valor inicial de um bloco ou item novo: o mínimo que o schema exige, já válido. */
export function defaultValue(schema: Schema): unknown {
  if (schema.enum) return schema.enum[0];
  if (schema.prefixItems) return schema.prefixItems.map(defaultValue);
  if (schema.type === 'object') {
    return Object.fromEntries((schema.required ?? []).map((key) => [key, defaultValue(schema.properties?.[key] ?? {})]));
  }
  if (schema.type === 'array') return Array.from({ length: schema.minItems ?? 0 }, () => defaultValue(schema.items ?? {}));
  if (isNumber(schema)) return schema.minimum ?? (schema.exclusiveMinimum ?? 0) + 1;
  if (schema.type === 'boolean') return false;
  // Um texto com formato (como a âncora de um cartão) começa pelo rótulo em minúsculas e hífens.
  return schema.pattern ? slug(schema.title ?? 'item') : (schema.title ?? 'Texto');
}

/** Do formato do JSON para o do Puck: tuplas viram objetos { 0, 1 } e listas de texto, itens { value }. */
export function toPuck(schema: Schema, value: unknown): unknown {
  if (value === undefined || value === null) return value;
  if (schema.prefixItems) {
    const list = Array.isArray(value) ? value : [];
    return Object.fromEntries(schema.prefixItems.map((item, index) => [String(index), toPuck(item, list[index])]));
  }
  if (schema.type === 'array' && Array.isArray(value)) {
    const items = schema.items ?? {};
    return value.map((item) => (isValueList(schema) ? { value: toPuck(items, item) } : toPuck(items, item)));
  }
  if (schema.type === 'object' && isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, toPuck(schema.properties?.[key] ?? {}, child)]));
  }
  return value;
}

/**
 * Do formato do Puck para o do JSON, com as chaves na ordem em que já estavam. Descarta o que não é do
 * schema (o id e as props do Puck) e os campos opcionais vazios. As folhas passam como estão: na
 * prévia, um texto pode chegar como elemento editável.
 */
export function fromPuck(schema: Schema, value: unknown): unknown {
  if (schema.prefixItems) {
    if (!isRecord(value)) return value;
    return schema.prefixItems.map((item, index) => fromPuck(item, value[String(index)]));
  }
  if (schema.type === 'array') {
    if (!Array.isArray(value)) return value;
    const items = schema.items ?? {};
    return value.map((item) => fromPuck(items, isValueList(schema) && isRecord(item) ? item.value : item));
  }
  if (schema.type === 'object') {
    if (!isRecord(value)) return value;
    const properties = schema.properties ?? {};
    const required = new Set(schema.required ?? []);
    return Object.fromEntries(
      Object.keys(value)
        .filter((key) => key in properties)
        .map((key) => [key, fromPuck(properties[key], value[key])] as const)
        .filter(([key, child]) => required.has(key) || !isEmpty(child)),
    );
  }
  if (isNumber(schema) && (value === '' || Number.isNaN(value))) return undefined;
  return value;
}

/** Resumo de um item de lista no painel: o título, o primeiro texto ou "Rótulo n". */
function summary(items: Schema, item: unknown, index = 0) {
  const values = isRecord(item) ? (isValueList({ type: 'array', items }) ? [item.value] : [item.title, ...Object.values(item)]) : [];
  const text = values.find((value): value is string => typeof value === 'string' && value.trim() !== '');
  return text ?? `${items.title ?? 'Item'} ${index + 1}`;
}

function field(schema: Schema, key: string, optional: boolean): Field {
  const base = {
    label: `${schema.title ?? key}${optional ? ' (opcional)' : ''}`,
    // A descrição do schema vira a dica do rótulo.
    labelIcon: schema.description ? createElement('span', { title: schema.description, 'aria-label': schema.description }, 'ⓘ') : undefined,
  };
  if (schema.enum) return { ...base, type: 'select', options: schema.enum.map((value) => ({ label: value, value })) };
  if (schema.prefixItems) {
    return {
      ...base,
      type: 'object',
      objectFields: Object.fromEntries(schema.prefixItems.map((item, index) => [String(index), field(item, String(index + 1), false)])),
    };
  }
  if (schema.type === 'object') return { ...base, type: 'object', objectFields: objectFields(schema) };
  if (schema.type === 'array') {
    const items = schema.items ?? {};
    const valueList = isValueList(schema);
    return {
      ...base,
      type: 'array',
      arrayFields: valueList ? { value: field(items, 'Item', false) } : objectFields(items),
      defaultItemProps: (valueList ? { value: defaultValue(items) } : toPuck(items, defaultValue(items))) as Item,
      getItemSummary: (item, index) => summary(items, item, index),
      min: schema.minItems,
      max: schema.maxItems,
    };
  }
  if (isNumber(schema)) {
    return { ...base, type: 'number', min: schema.minimum ?? schema.exclusiveMinimum, step: schema.type === 'integer' ? 1 : undefined };
  }
  return { ...base, type: schema.multiline ? 'textarea' : 'text', contentEditable: schema.inline === true };
}

/** Campos do Puck para as props de um objeto do schema, na ordem do schema. */
export function objectFields(schema: Schema): Fields {
  const required = new Set(schema.required ?? []);
  return Object.fromEntries(Object.entries(schema.properties ?? {}).map(([key, child]) => [key, field(child, key, !required.has(key))]));
}

/** Caminho de um erro de validação em rótulos, como "Bloco 3 (Serviços) › Cartões › 2 › Título". */
export function issueLabel(path: string[], blocks: { type: string }[], schemas: Record<string, Schema>) {
  const [root, index, , ...rest] = path;
  const block = blocks[Number(index)];
  if (root !== 'blocks' || !block) return path.join(' › ') || 'Página';
  let schema: Schema | undefined = schemas[block.type];
  const parts = [`Bloco ${Number(index) + 1}${schema?.title ? ` (${schema.title})` : ''}`];
  for (const key of rest) {
    if (schema?.prefixItems) schema = schema.prefixItems[Number(key)];
    else if (schema?.type === 'array') schema = schema.items;
    else schema = schema?.properties?.[key];
    parts.push(/^\d+$/.test(key) && !schema?.title ? String(Number(key) + 1) : (schema?.title ?? key));
  }
  return parts.join(' › ');
}
