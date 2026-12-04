#!/usr/bin/env node
/**
 * Gera uma arte em caracteres para os componentes ascii de @amdlemos/blocos a partir de uma foto.
 * Rode `npx ascii-art --help` para ver as opções.
 */
import { writeFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { parseArgs } from 'node:util';

// Proporção da célula, igual à de AsciiArt.astro: glifo de 0,6 em, line-height 1,1.
const CELL_W = 0.6;
const CELL_H = 1.1;
// Inclinação de / e \ dentro da célula; o contorno usa o glifo de ângulo mais próximo.
const SLASH = (Math.atan2(CELL_H, CELL_W) * 180) / Math.PI;

const USAGE = `Uso: npx ascii-art <foto> [opções]

Assunto
  --crop x,y,w,h        recorte em pixels da foto
  --mask arquivo.png    máscara do mesmo tamanho da foto; branco é o assunto
  --bg auto|none|#hex   fundo a descartar: auto usa a cor das bordas, none usa a foto inteira
  --tolerance N         distância de cor até o fundo, de 0 a 441 (padrão 60)
  --coverage N          fração mínima de assunto numa célula, de 0 a 1 (padrão 0.5)
  Sem --mask e sem --bg, uma foto com transparência usa o canal alfa como máscara.

Desenho
  --rows N              linhas da grade sobre o assunto; pontas vazias são cortadas (padrão 32)
  --invert              trata o escuro como claro, para assunto escuro em foto clara
  --fill ramp|text      rampa de densidade ou texto corrido (padrão ramp)
  --ramp "..."          caracteres do mais leve ao mais denso (padrão ".:-=+*#%@")
  --text "..."          texto do preenchimento text; espaços viram ·
  --edges               desenha o contorno com / \\ | - _
  --accent x,y,w,h      região da foto em tom de destaque; repetível, aceita formas finas

Saída
  --name nome           constante exportada (padrão: nome da foto)
  --out arquivo.ts      grava a arte, por exemplo src/arts/nome.ts
  --preview arquivo.html  grava uma prévia para abrir no navegador
  --size N              tamanho da fonte na prévia, em px (padrão 6)
`;

const fail = (message) => {
  console.error(`ascii-art: ${message}`);
  process.exit(1);
};

let parsed;
try {
  parsed = parseArgs({
    allowPositionals: true,
    options: {
      crop: { type: 'string' },
      mask: { type: 'string' },
      bg: { type: 'string' },
      tolerance: { type: 'string', default: '60' },
      coverage: { type: 'string', default: '0.5' },
      rows: { type: 'string', default: '32' },
      fill: { type: 'string', default: 'ramp' },
      ramp: { type: 'string', default: '.:-=+*#%@' },
      text: { type: 'string', default: '' },
      edges: { type: 'boolean', default: false },
      invert: { type: 'boolean', default: false },
      accent: { type: 'string', multiple: true, default: [] },
      name: { type: 'string' },
      out: { type: 'string' },
      preview: { type: 'string' },
      size: { type: 'string', default: '6' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
} catch (error) {
  fail(`${error.message}\n\n${USAGE}`);
}
const { values, positionals } = parsed;
if (values.help) {
  console.log(USAGE);
  process.exit(0);
}
if (positionals.length !== 1) fail(`informe uma foto.\n\n${USAGE}`);
const file = positionals[0];

const number = (flag, min, max) => {
  const value = Number(values[flag]);
  if (!Number.isFinite(value) || value < min || value > max) fail(`--${flag} precisa ser um número de ${min} a ${max}.`);
  return value;
};
const rect = (text, flag) => {
  const parts = text.split(',').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0) || parts[2] === 0 || parts[3] === 0) {
    fail(`${flag} espera x,y,largura,altura em pixels inteiros.`);
  }
  const [x, y, w, h] = parts;
  return { x0: x, y0: y, x1: x + w, y1: y + h };
};

const rows = number('rows', 2, 400);
if (!Number.isInteger(rows)) fail('--rows precisa ser um número inteiro.');
const tolerance = number('tolerance', 0, 441);
const coverage = number('coverage', 0, 1);
const size = number('size', 1, 64);
if (!['ramp', 'text'].includes(values.fill)) fail('--fill aceita ramp ou text.');
const ramp = Array.from(values.ramp.normalize('NFC'));
const text = Array.from(values.text.normalize('NFC').replace(/\s+/g, ' '));
if (values.fill === 'ramp' && !ramp.length) fail('--ramp não pode ser vazio.');
if (values.fill === 'text' && !text.length) fail('--fill text precisa de --text.');
const accents = values.accent.map((value) => rect(value, '--accent'));

const fromFile = basename(file, extname(file));
const name = values.name ?? (() => {
  const words = fromFile.normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean);
  const camel = words.map((word, index) => (index ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word.toLowerCase())).join('');
  return /^[a-z]/.test(camel) ? camel : `arte${camel}`;
})();
if (!/^[A-Za-z_$][\w$]*$/.test(name)) fail(`--name "${name}" não é um nome válido de constante.`);

let sharp;
try {
  ({ default: sharp } = await import('sharp'));
} catch {
  fail('o gerador usa o sharp, que o Astro instala junto. Rode npm install; se ainda faltar, npm install --save-dev sharp.');
}

// Foto em RGBA, já na orientação do EXIF.
const photo = await sharp(file).rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true }).catch((error) => fail(`não consegui ler ${file}: ${error.message}`));
const { data } = photo;
const W = photo.info.width;
const H = photo.info.height;
const crop = values.crop ? rect(values.crop, '--crop') : { x0: 0, y0: 0, x1: W, y1: H };
if (crop.x1 > W || crop.y1 > H) fail(`o recorte passa da foto, que mede ${W}×${H}.`);

// Decide quais pixels são o assunto: máscara, transparência ou distância da cor de fundo.
let isSubject;
let source;
const hasTransparency = () => {
  for (let y = crop.y0; y < crop.y1; y += 1) {
    for (let x = crop.x0; x < crop.x1; x += 1) if (data[(y * W + x) * 4 + 3] < 250) return true;
  }
  return false;
};
if (values.mask) {
  const mask = await sharp(values.mask).rotate().flatten({ background: '#000000' }).greyscale().raw().toBuffer({ resolveWithObject: true }).catch((error) => fail(`não consegui ler a máscara: ${error.message}`));
  if (mask.info.width !== W || mask.info.height !== H) fail(`a máscara mede ${mask.info.width}×${mask.info.height}; a foto mede ${W}×${H}.`);
  const channels = mask.info.channels;
  isSubject = (x, y) => mask.data[(y * W + x) * channels] >= 128;
  source = 'máscara';
} else if (values.bg === undefined && hasTransparency()) {
  isSubject = (x, y) => data[(y * W + x) * 4 + 3] >= 128;
  source = 'transparência';
} else if ((values.bg ?? 'auto') === 'none') {
  isSubject = () => true;
  source = 'foto inteira';
} else {
  let color;
  if ((values.bg ?? 'auto') === 'auto') {
    const channels = [[], [], []];
    const take = (x, y) => {
      const i = (y * W + x) * 4;
      channels[0].push(data[i]); channels[1].push(data[i + 1]); channels[2].push(data[i + 2]);
    };
    for (let x = crop.x0; x < crop.x1; x += 1) { take(x, crop.y0); take(x, crop.y1 - 1); }
    for (let y = crop.y0; y < crop.y1; y += 1) { take(crop.x0, y); take(crop.x1 - 1, y); }
    color = channels.map((list) => list.sort((a, b) => a - b)[list.length >> 1]);
  } else {
    const match = /^#?([0-9a-f]{6})$/i.exec(values.bg);
    if (!match) fail('--bg aceita auto, none ou uma cor como #87ceeb.');
    color = [0, 2, 4].map((offset) => parseInt(match[1].slice(offset, offset + 2), 16));
  }
  const limit = tolerance * tolerance;
  isSubject = (x, y) => {
    const i = (y * W + x) * 4;
    const dr = data[i] - color[0];
    const dg = data[i + 1] - color[1];
    const db = data[i + 2] - color[2];
    return dr * dr + dg * dg + db * db > limit;
  };
  source = `fundo #${color.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Caixa do assunto: a grade cobre só ela, para --rows ser a altura da arte.
const cw = crop.x1 - crop.x0;
const inside = new Uint8Array(cw * (crop.y1 - crop.y0));
let bx0 = Infinity; let by0 = Infinity; let bx1 = -1; let by1 = -1;
for (let y = crop.y0; y < crop.y1; y += 1) {
  for (let x = crop.x0; x < crop.x1; x += 1) {
    if (!isSubject(x, y)) continue;
    inside[(y - crop.y0) * cw + (x - crop.x0)] = 1;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
}
if (bx1 < 0) fail(`nenhum pixel de assunto (${source}); ajuste --tolerance ou --bg, ou use --mask.`);
bx1 += 1; by1 += 1;

const cellH = (by1 - by0) / rows;
const cols = Math.max(1, Math.round((bx1 - bx0) / (cellH * CELL_W / CELL_H)));
const cellW = (bx1 - bx0) / cols;

const total = new Float64Array(rows * cols);
const hits = new Float64Array(rows * cols);
const light = new Float64Array(rows * cols);
for (let y = by0; y < by1; y += 1) {
  const r = Math.min(rows - 1, Math.floor((y - by0) / cellH));
  for (let x = bx0; x < bx1; x += 1) {
    const k = r * cols + Math.min(cols - 1, Math.floor((x - bx0) / cellW));
    total[k] += 1;
    if (!inside[(y - crop.y0) * cw + (x - crop.x0)]) continue;
    const i = (y * W + x) * 4;
    const value = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    hits[k] += 1;
    light[k] += values.invert ? 255 - value : value;
  }
}

const cover = Array.from(total, (n, k) => (n ? hits[k] / n : 0));
const accent = Array.from(total, (_, k) => {
  const x = bx0 + ((k % cols) + 0.5) * cellW;
  const y = by0 + (Math.floor(k / cols) + 0.5) * cellH;
  return accents.some((a) => x >= a.x0 && x < a.x1 && y >= a.y0 && y < a.y1);
});
// Regiões de destaque aceitam cobertura menor, para manter formas finas como uma cruz ou uma antena.
const solid = cover.map((c, k) => c >= coverage || (accent[k] && hits[k] > 0 && c >= coverage * 0.4));
const lum = Array.from(light, (sum, k) => (hits[k] ? sum / hits[k] : 0));

const levels = lum.filter((_, k) => solid[k] && !accent[k]).sort((a, b) => a - b);
const q1 = levels[Math.floor(levels.length / 3)] ?? 0;
const q2 = levels[Math.floor((levels.length * 2) / 3)] ?? 0;
const low = levels[0] ?? 0;
const high = levels.at(-1) ?? 0;

const at = (list, r, c, empty) => (r >= 0 && r < rows && c >= 0 && c < cols ? list[r * cols + c] : empty);
const edgeChar = (r, c) => {
  const left = at(solid, r, c - 1, false);
  const right = at(solid, r, c + 1, false);
  const up = at(solid, r - 1, c, false);
  const down = at(solid, r + 1, c, false);
  if (left && right && up && down) return null;
  if (!left && !right) return '|';
  if (!up && !down) return '-';
  const f = (dr, dc) => at(cover, r + dr, c + dc, 0);
  const gx = (f(-1, 1) + 2 * f(0, 1) + f(1, 1) - f(-1, -1) - 2 * f(0, -1) - f(1, -1)) / cellW;
  const gy = (f(1, -1) + 2 * f(1, 0) + f(1, 1) - f(-1, -1) - 2 * f(-1, 0) - f(-1, 1)) / cellH;
  if (Math.abs(gx) < 1e-12 && Math.abs(gy) < 1e-12) return null;
  // O gradiente aponta para dentro do assunto; o contorno é perpendicular a ele.
  const angle = 90 - (Math.atan2(Math.abs(gy), Math.abs(gx)) * 180) / Math.PI;
  if (angle < SLASH / 2) return gy > 0 ? '-' : '_';
  if (angle < (SLASH + 90) / 2) return gx * gy > 0 ? '/' : '\\';
  return '|';
};

let next = 0;
let art = [];
for (let r = 0; r < rows; r += 1) {
  const chars = [];
  const tones = [];
  for (let c = 0; c < cols; c += 1) {
    const k = r * cols + c;
    if (!solid[k]) { chars.push(' '); tones.push(' '); continue; }
    let char = values.edges ? edgeChar(r, c) : null;
    if (!char && values.fill === 'text') {
      char = text[next % text.length] === ' ' ? '·' : text[next % text.length];
      next += 1;
    }
    if (!char) char = ramp[Math.round((high > low ? (lum[k] - low) / (high - low) : 1) * (ramp.length - 1))];
    const tone = accent[k] ? 'a' : lum[k] >= q2 ? '1' : lum[k] >= q1 ? '2' : '3';
    chars.push(char);
    tones.push(char === ' ' ? ' ' : tone);
  }
  art.push({ chars, tones });
}

// Corta linhas vazias, a margem esquerda comum e os espaços do fim.
const blank = (line) => line.chars.every((char) => char === ' ');
while (art.length && blank(art[0])) art.shift();
while (art.length && blank(art.at(-1))) art.pop();
if (!art.length) fail('a arte ficou vazia; diminua --coverage ou aumente --rows.');
const margin = Math.min(...art.filter((line) => !blank(line)).map((line) => line.chars.findIndex((char) => char !== ' ')));
art = art.map(({ chars, tones }) => {
  const end = chars.findLastIndex((char) => char !== ' ') + 1;
  return { chars: chars.slice(margin, Math.max(margin, end)), tones: tones.slice(margin, Math.max(margin, end)) };
});
const rowsText = art.map((line) => line.chars.join(''));
const tonesText = art.map((line) => line.tones.join(''));
const width = Math.max(...rowsText.map((row) => Array.from(row).length));
if (rowsText.some((row) => row.includes('`') || row.includes('${'))) fail('a arte não pode ter ` nem ${; troque --text ou --ramp.');

const quote = (value) => (/^[\w.,:#/+=@-]+$/.test(value) ? value : `'${value.replace(/'/g, `'\\''`)}'`);
const command = [quote(basename(file))];
const keep = (flag, value) => command.push(`--${flag}`, quote(String(value)));
if (values.crop) keep('crop', values.crop);
if (values.mask) keep('mask', basename(values.mask));
if (values.bg) keep('bg', values.bg);
if (values.tolerance !== '60') keep('tolerance', values.tolerance);
keep('rows', rows);
if (values.coverage !== '0.5') keep('coverage', values.coverage);
keep('fill', values.fill);
if (values.fill === 'ramp' && values.ramp !== '.:-=+*#%@') keep('ramp', values.ramp);
if (values.fill === 'text') keep('text', values.text.replace(/\s+/g, ' '));
if (values.invert) command.push('--invert');
if (values.edges) command.push('--edges');
for (const value of values.accent) keep('accent', value);
keep('name', name);

const ts = `import type { AsciiArt } from '@amdlemos/blocos/ascii/art';

// Gerada com ascii-art (@amdlemos/blocos) a partir de ${basename(file)}; ${rowsText.length} linhas × ${width} colunas.
// npx ascii-art ${command.join(' ')}
export const ${name}: AsciiArt = {
  rows: String.raw\`
${rowsText.join('\n')}
\`,
  tones: String.raw\`
${tonesText.join('\n')}
\`,
};
`;

if (values.out) await writeFile(values.out, ts, 'utf8');
else process.stdout.write(ts);

if (values.preview) {
  const escape = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = art.map(({ chars, tones }) => {
    let out = '';
    let run = '';
    let tone = null;
    const flush = () => { if (run) out += tone && tone !== ' ' ? `<span class="t${tone}">${escape(run)}</span>` : escape(run); run = ''; };
    chars.forEach((char, index) => {
      if (tones[index] !== tone) { flush(); tone = tones[index]; }
      run += char;
    });
    flush();
    return out;
  }).join('\n');
  const page = `<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Prévia da arte ${name}</title>
<style>
body { margin: 0; padding: 32px; background: #141618; color: #9CA19A; font: 14px/1.5 system-ui, sans-serif; }
pre { margin: 12px 0 40px; font-family: ui-monospace, 'SF Mono', Menlo, Consolas, 'DejaVu Sans Mono', monospace; line-height: 1.1; letter-spacing: 0; font-variant-ligatures: none; }
.t1 { color: #F3F4F1; } .t2 { color: #9CA19A; } .t3 { color: #4A4F54; } .ta { color: #3FB58A; }
</style>
<p>${name}: ${rowsText.length} linhas × ${width} colunas; assunto por ${escape(source)}.</p>
<p>Tamanho real, ${size} px</p>
<pre style="font-size: ${size}px">${html}</pre>
<p>Ampliada 3×</p>
<pre style="font-size: ${size * 3}px">${html}</pre>
</html>
`;
  await writeFile(values.preview, page, 'utf8');
}

const px = (value) => Math.round(value);
console.error(`${name}: ${rowsText.length} linhas × ${width} colunas, assunto por ${source}; a ${size} px mede ${px(width * CELL_W * size)} × ${px(rowsText.length * CELL_H * size)} px.`);
