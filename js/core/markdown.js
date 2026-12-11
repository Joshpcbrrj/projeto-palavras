/**
 * Markdown simples das notas do Caderno (E02, Decisão 57c), sem biblioteca (princípio 10).
 *
 * `parseMarkdown` lê o texto num modelo neutro, que o app, o PDF e o EPUB desenham cada um do
 * seu jeito (um modelo, três desenhos):
 * - blocos: `titulo` (`#`, `##`, `###`), `paragrafo` (cada quebra de linha simples é uma
 *   linha nova) e `lista` (com marcador `-`, `*` ou `+`, numerada, e checkbox `- [ ]` e
 *   `- [x]`, de um nível só);
 * - trechos: texto com `negrito` e `italico` e o link interno (`#licao:ID` e `#nota:ID`, com
 *   o número e o título no título do link: `[a letra](#licao:l7 "Lição 3 · Yesterday")`).
 *
 * Todo o resto aparece como texto literal: citações, código, tabelas e o HTML escrito na
 * nota. Um link com outro endereço vira texto, com o endereço visível e sem clique.
 * `markdownHtml` desenha o modelo só pela tag `html` de `dom.js`, então o texto da pessoa é
 * sempre escapado. `toMarkdown` faz o caminho de volta (a recuperação pelas páginas).
 *
 * Funções puras, sem DOM.
 */

import { html } from './dom.js';

/** Endereço de um link interno: `#licao:ID` ou `#nota:ID` (o id como o do Caderno). */
const INTERNAL_LINK = /^#(licao|nota):([A-Za-z0-9._-]{1,100})$/;
const HEADING = /^(#{1,3}) +(.*\S)\s*$/;
const TASK = /^[-*+] +\[([ xX])\] +(.*)$/;
const BULLET = /^[-*+] +(.*\S.*)$/;
const NUMBERED = /^(\d{1,9})[.)] +(.*\S.*)$/;
const LINK = /^\[([^\]\n]+)\]\(([^()\s]*(?:\([^()\s]*\))?[^()\s]*)(?: +"([^"\n]*)")?\)/;
const PUNCTUATION = /[!-/:-@[-`{-~]/;
const WORD = /[\p{L}\p{N}]/u;

// --- Trechos -----------------------------------------------------------------------------

const sameStyle = (a, b) =>
  Boolean(a.negrito) === Boolean(b.negrito) &&
  Boolean(a.italico) === Boolean(b.italico) &&
  !a.link &&
  !b.link;

/** Trecho de texto com o estilo atual (só as chaves que valem). */
function span(texto, style) {
  return {
    texto,
    ...(style.negrito ? { negrito: true } : {}),
    ...(style.italico ? { italico: true } : {}),
    ...(style.link ? { link: style.link } : {}),
  };
}

/** Junta trechos vizinhos de mesmo estilo e descarta os vazios. */
function merge(spans) {
  const result = [];
  for (const s of spans) {
    if (!s.texto) continue;
    const last = result.at(-1);
    if (last && sameStyle(last, s)) last.texto += s.texto;
    else result.push({ ...s });
  }
  return result;
}

/**
 * Fechamento de um marcador de ênfase (`*`, `**`, `***` ou com `_`) a partir de `start`: o
 * caractere antes dele não é espaço, e o `_` não pode estar no meio de uma palavra.
 */
function findClose(source, start, marker) {
  let i = start;
  while ((i = source.indexOf(marker, i)) >= 0) {
    const before = source[i - 1];
    const after = source[i + marker.length];
    const escaped = before === '\\';
    const runContinues = after === marker[0];
    const intraword = marker[0] === '_' && after !== undefined && WORD.test(after);
    if (i > start && !/\s/.test(before) && !escaped && !runContinues && !intraword) return i;
    i += 1;
  }
  return -1;
}

/** Lê os trechos de uma linha, com o estilo herdado. */
function parseInline(source, style = {}) {
  const spans = [];
  let buffer = '';
  const flush = () => {
    spans.push(span(buffer, style));
    buffer = '';
  };
  let i = 0;
  while (i < source.length) {
    const char = source[i];
    if (char === '\\' && PUNCTUATION.test(source[i + 1] ?? '')) {
      buffer += source[i + 1];
      i += 2;
      continue;
    }
    if (char === '[' && !style.link) {
      const match = source.slice(i).match(LINK);
      if (match) {
        const [whole, label, href, title = ''] = match;
        const internal = href.match(INTERNAL_LINK);
        flush();
        if (internal) {
          const link = { destino: internal[1], id: internal[2], titulo: title };
          spans.push(...parseInline(label, { ...style, link }));
        } else {
          spans.push(...parseInline(`${label} (${href})`.replace(/[\\*_[\]]/g, '\\$&'), style));
        }
        i += whole.length;
        continue;
      }
    }
    if (char === '*' || char === '_') {
      const run = source.slice(i).match(char === '*' ? /^\*{1,3}/ : /^_{1,3}/)[0];
      const next = source[i + run.length];
      const before = source[i - 1];
      const opens =
        next !== undefined &&
        !/\s/.test(next) &&
        !(char === '_' && before !== undefined && WORD.test(before));
      const close = opens ? findClose(source, i + run.length, run) : -1;
      if (close >= 0) {
        flush();
        const inner = source.slice(i + run.length, close);
        spans.push(
          ...parseInline(inner, {
            ...style,
            negrito: style.negrito || run.length >= 2,
            italico: style.italico || run.length !== 2,
          })
        );
        i = close + run.length;
        continue;
      }
      buffer += run;
      i += run.length;
      continue;
    }
    buffer += char;
    i += 1;
  }
  flush();
  return merge(spans);
}

// --- Blocos ------------------------------------------------------------------------------

/**
 * Lê o Markdown simples num modelo de blocos e trechos.
 * @param {string} source
 * @returns {({tipo: 'titulo', nivel: number, trechos: object[]} |
 *   {tipo: 'paragrafo', linhas: object[][]} |
 *   {tipo: 'lista', ordenada: boolean, inicio?: number,
 *     itens: {marcado: boolean|null, trechos: object[]}[]})[]}
 */
export function parseMarkdown(source) {
  const blocks = [];
  let current = null;
  const lines = String(source ?? '').split(/\r?\n/);
  const item = (raw, marked) => ({ marcado: marked, raw });
  const close = () => {
    if (current?.tipo === 'lista') {
      current.itens = current.itens.map(({ marcado, raw }) => ({
        marcado,
        trechos: parseInline(raw),
      }));
    }
    current = null;
  };
  const addItem = (ordered, start, entry) => {
    if (current?.tipo !== 'lista' || current.ordenada !== ordered) {
      close();
      current = {
        tipo: 'lista',
        ordenada: ordered,
        ...(ordered ? { inicio: start } : {}),
        itens: [],
      };
      blocks.push(current);
    }
    current.itens.push(entry);
  };

  for (const line of lines) {
    if (!line.trim()) {
      close();
      continue;
    }
    const heading = line.match(HEADING);
    if (heading) {
      close();
      blocks.push({ tipo: 'titulo', nivel: heading[1].length, trechos: parseInline(heading[2]) });
      continue;
    }
    const task = line.match(TASK);
    if (task) {
      addItem(false, null, item(task[2], task[1] !== ' '));
      continue;
    }
    const bullet = line.match(BULLET);
    if (bullet) {
      addItem(false, null, item(bullet[1], null));
      continue;
    }
    const numbered = line.match(NUMBERED);
    if (numbered) {
      addItem(true, Number(numbered[1]), item(numbered[2], null));
      continue;
    }
    if (current?.tipo === 'lista' && /^\s/.test(line)) {
      const last = current.itens.at(-1);
      last.raw = `${last.raw} ${line.trim()}`;
      continue;
    }
    if (current?.tipo !== 'paragrafo') {
      close();
      current = { tipo: 'paragrafo', linhas: [] };
      blocks.push(current);
    }
    current.linhas.push(parseInline(line));
  }
  close();
  return blocks;
}

// --- Caminho de volta --------------------------------------------------------------------

/** Escapa os sinais do texto literal. */
const escapeText = (text) => text.replace(/[\\*_[\]]/g, '\\$&');

/**
 * Trechos de volta ao Markdown. Os marcadores abrem e fecham nas mudanças de estilo
 * (`**a *b* c**`), e os espaços das pontas ficam por fora deles, para valerem na leitura.
 */
function inlineMarkdown(spans) {
  let out = '';
  const open = { negrito: false, italico: false };
  // Marcador em uso de cada estilo: `*` por padrão e `_` colado num `*` (`**a**_b_`), para
  // as ênfases vizinhas não se misturarem na leitura.
  const marker = {};
  const closeStyle = (name) => {
    const trailing = out.match(/\s*$/)[0];
    out = `${out.slice(0, out.length - trailing.length)}${marker[name]}${trailing}`;
    open[name] = false;
  };
  for (const s of spans) {
    const want = { negrito: Boolean(s.negrito), italico: Boolean(s.italico) };
    // O itálico fica por dentro do negrito: fechar o negrito fecha o itálico antes.
    if (open.italico && (!want.italico || (open.negrito && !want.negrito))) closeStyle('italico');
    if (open.negrito && !want.negrito) closeStyle('negrito');
    let text = escapeText(s.texto);
    if (s.link) {
      const title = s.link.titulo ? ` "${s.link.titulo.replace(/"/g, "'")}"` : '';
      text = `[${text}](#${s.link.destino}:${s.link.id}${title})`;
    }
    const leading = text.match(/^\s*/)[0];
    out += leading;
    text = text.slice(leading.length);
    for (const name of ['negrito', 'italico']) {
      if (want[name] && !open[name]) {
        const char = out.endsWith('*') ? '_' : '*';
        marker[name] = char.repeat(name === 'negrito' ? 2 : 1);
        out += marker[name];
        open[name] = true;
      }
    }
    out += text;
  }
  if (open.italico) closeStyle('italico');
  if (open.negrito) closeStyle('negrito');
  return out;
}

/** Uma linha de texto que começaria um bloco ganha o escape no começo. */
function protectLine(text) {
  if (/^#{1,3} /.test(text) || /^[-+] /.test(text)) return `\\${text}`;
  return text.replace(/^(\d{1,9})([.)]) /, '$1\\$2 ');
}

/**
 * Modelo de volta ao Markdown simples (a recuperação pelas páginas refaz as notas assim).
 * @param {ReturnType<typeof parseMarkdown>} blocks
 */
export function toMarkdown(blocks) {
  return blocks
    .map((block) => {
      if (block.tipo === 'titulo') {
        return `${'#'.repeat(block.nivel)} ${inlineMarkdown(block.trechos)}`;
      }
      if (block.tipo === 'paragrafo') {
        return block.linhas.map((line) => protectLine(inlineMarkdown(line))).join('\n');
      }
      return block.itens
        .map((entry, i) => {
          const marker = block.ordenada ? `${(block.inicio ?? 1) + i}.` : '-';
          const box = entry.marcado === null ? '' : entry.marcado ? '[x] ' : '[ ] ';
          return `${marker} ${box}${inlineMarkdown(entry.trechos)}`;
        })
        .join('\n');
    })
    .join('\n\n');
}

/** Texto corrido do modelo, sem marcação (uma linha por título, linha ou item). */
export function markdownText(blocks) {
  const plain = (spans) => spans.map((s) => s.texto).join('');
  return blocks
    .flatMap((block) =>
      block.tipo === 'titulo'
        ? [plain(block.trechos)]
        : block.tipo === 'paragrafo'
          ? block.linhas.map(plain)
          : block.itens.map((entry) => plain(entry.trechos))
    )
    .join('\n');
}

// --- HTML (app e EPUB) -------------------------------------------------------------------

/** Desenha um trecho: ênfase por fora do link. */
function spanHtml(s, link) {
  let out = s.link && link ? link(s, s.texto) : s.texto;
  if (s.italico) out = html`<em>${out}</em>`;
  if (s.negrito) out = html`<strong>${out}</strong>`;
  return out;
}

/**
 * Desenha o modelo em HTML (também XHTML válido: `<br/>`), só pela tag `html`.
 * @param {ReturnType<typeof parseMarkdown>} blocks
 * @param {{tituloBase?: number, link?: (span: object, inner: string) => object,
 *   checkbox?: (marcado: boolean) => object}} [options] `tituloBase`: o elemento do `#`
 *   (padrão `h1`); `link`: desenha um link interno (sem ela, o link sai como texto);
 *   `checkbox`: desenha a caixa de uma tarefa, antes do texto
 */
export function markdownHtml(
  blocks,
  { tituloBase: base = 1, link, checkbox = (marked) => (marked ? '[x] ' : '[ ] ') } = {}
) {
  const inline = (spans) => spans.map((s) => spanHtml(s, link));
  return html`${blocks.map((block) => {
    if (block.tipo === 'titulo') {
      const level = Math.min(6, base + block.nivel - 1);
      return html([`<h${level}>`, `</h${level}>`], inline(block.trechos));
    }
    if (block.tipo === 'paragrafo') {
      return html`<p>${block.linhas.map((line, i) => html`${i ? html`<br/>` : ''}${inline(line)}`)}</p>`;
    }
    const items = block.itens.map(
      (entry) =>
        html`<li>${entry.marcado === null ? '' : checkbox(entry.marcado)}${inline(entry.trechos)}</li>`
    );
    if (block.ordenada) {
      return block.inicio === 1
        ? html`<ol>${items}</ol>`
        : html`<ol start="${block.inicio}">${items}</ol>`;
    }
    const tasks = block.itens.some((entry) => entry.marcado !== null);
    return tasks ? html`<ul class="tarefas">${items}</ul>` : html`<ul>${items}</ul>`;
  })}`;
}

// --- Barra de formatação do editor ------------------------------------------------------

/** Botões da barra de formatação do editor de notas. */
export const FORMATS = Object.freeze({
  BOLD: 'negrito',
  ITALIC: 'italico',
  H1: 'h1',
  H2: 'h2',
  H3: 'h3',
  BULLETS: 'lista',
  NUMBERED: 'numerada',
  TASKS: 'tarefas',
  LINK: 'link',
});

const WRAPPERS = { [FORMATS.BOLD]: '**', [FORMATS.ITALIC]: '*' };
const HEADINGS = { [FORMATS.H1]: 1, [FORMATS.H2]: 2, [FORMATS.H3]: 3 };
const LIST_PREFIX = /^(?:- \[[ x]\] |- |\d+\. )/;
const LISTS = {
  [FORMATS.BULLETS]: { test: /^- (?!\[[ x]\] )/, prefix: () => '- ' },
  [FORMATS.NUMBERED]: { test: /^\d+\. /, prefix: (i) => `${i + 1}. ` },
  [FORMATS.TASKS]: { test: /^- \[[ x]\] /, prefix: () => '- [ ] ' },
};

/**
 * Aplica um botão da barra de formatação ao texto, na seleção `[start, end)`.
 * - negrito e itálico envolvem a seleção (sem seleção, o cursor fica entre as marcas);
 * - títulos e listas valem para as linhas inteiras da seleção; a mesma lista de novo tira
 *   o marcador;
 * - o link usa o texto selecionado (ou o título do destino) e leva o endereço e o título.
 * @param {string} text
 * @param {number} start
 * @param {number} end
 * @param {string} format um de `FORMATS`
 * @param {{href: string, titulo: string}} [target] destino do link
 * @returns {{texto: string, inicio: number, fim: number}} o texto e a seleção nova
 */
export function formatSelection(text, start, end, format, target) {
  const selected = text.slice(start, end);
  const replace = (from, to, inserted, offset = 0, length = inserted.length) => ({
    texto: text.slice(0, from) + inserted + text.slice(to),
    inicio: from + offset,
    fim: from + offset + length,
  });
  if (WRAPPERS[format]) {
    const mark = WRAPPERS[format];
    return replace(start, end, `${mark}${selected}${mark}`, mark.length, selected.length);
  }
  if (format === FORMATS.LINK) {
    const title = target.titulo.replace(/"/g, "'");
    const label = selected || title.replace(/[\\[\]*_]/g, '\\$&');
    return replace(start, end, `[${label}](${target.href} "${title}")`);
  }
  // Títulos e listas: as linhas inteiras da seleção.
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const next = text.indexOf('\n', end);
  const to = next < 0 ? text.length : next;
  const lines = text.slice(from, to).split('\n');
  let changed;
  if (HEADINGS[format]) {
    const marks = '#'.repeat(HEADINGS[format]);
    changed = lines.map((line) => `${marks} ${line.replace(/^#{1,3} /, '')}`);
  } else {
    const list = LISTS[format];
    const remove = lines.every((line) => list.test.test(line));
    changed = lines.map((line, i) =>
      remove ? line.replace(LIST_PREFIX, '') : `${list.prefix(i)}${line.replace(LIST_PREFIX, '')}`
    );
  }
  return replace(from, to, changed.join('\n'));
}
