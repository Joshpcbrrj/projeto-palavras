/**
 * Seção "Notas" do PDF do Caderno (E02, Decisão 57e) e a Nota de cada conteúdo (Prompt 3,
 * parte 2b), desenhadas com o jsPDF a partir da montagem comum (`notesSection` e
 * `contentNoteSection` em `js/study/notebook-content.js`).
 *
 * Cada nota começa numa página nova, depois de todas as lições: a etiqueta "NOTA N", o título,
 * a linha "Criada em · Última edição · Edições" e o corpo. O Markdown simples é desenhado
 * assim (subconjunto mínimo):
 * - títulos em negrito, em 15, 13,5 e 12,5 pt; parágrafos em 11 pt, diagramados palavra por
 *   palavra com as quatro fontes da Helvetica (normal, negrito, itálico e os dois);
 * - listas recuadas, com o marcador como texto: "·", "N." ou o checkbox "[ ]" e "[x]", que dá
 *   para marcar à caneta e que a recuperação lê de volta;
 * - o link interno na cor primária, sublinhado, com o rótulo "(Lição 3 · Yesterday)" depois
 *   do texto, para a recuperação refazê-lo. O link quebrado sai como texto comum.
 *
 * Escrita fora do Latin-1 (Decisão 41): o bloco vira imagem inteira pelo `raster.js`, sem o
 * negrito e o itálico internos, e os links do bloco vão numa linha em letras latinas em cima
 * dele, clicáveis. A forma latina do texto da nota entra com o Prompt 39.
 *
 * Os links são guardados com a página e a posição e criados depois que todas as páginas
 * existem, como os do sumário.
 */

import { COLOR, CONTENT_WIDTH, MARGIN, fitsLatin1, toLatin1 } from './layout.js';

const MM_PER_PT = 25.4 / 72;

/** Tamanhos (pt) da seção, usados também pela recuperação. */
export const NOTE_SIZES = Object.freeze({
  secao: 16,
  etiqueta: 9,
  titulo: 18,
  meta: 9,
  texto: 11,
  link: 9,
  titulos: Object.freeze({ 1: 15, 2: 13.5, 3: 12.5 }),
});
/** Recuo do texto dos itens de lista e posição do marcador (mm). */
export const NOTE_LIST = Object.freeze({ recuo: 9, marcador: 2 });
const LINE_HEIGHT = 1.45;

const plain = (spans) => spans.map((s) => s.texto).join('');

/** O trecho todo (texto e rótulos dos links) cabe nas fontes padrão do PDF. */
const isLatin = (spans) =>
  spans.every((s) => fitsLatin1(s.texto) && (!s.link?.rotulo || fitsLatin1(s.link.rotulo)));

const fontStyle = (bold, italic) =>
  bold && italic ? 'bolditalic' : bold ? 'bold' : italic ? 'italic' : 'normal';

/**
 * Marcas de "conteúdo marcado" do PDF (BMC … EMC), invisíveis na página. Cada palavra vai
 * numa marca com a ênfase do próprio trecho, e cada bloco desenhado como imagem deixa uma
 * marca vazia. O leitor de PDF separa as palavras nas marcas (sem elas, juntaria as vizinhas
 * num trecho só), e a recuperação lê a posição de cada palavra, o negrito, o itálico e os
 * blocos que viraram imagem.
 */
export const NOTE_MARKS = Object.freeze({
  normal: 'Span',
  bold: 'Strong',
  italic: 'Em',
  bolditalic: 'StrongEm',
  marcador: 'Lbl',
  imagem: 'Figure',
});

/** Desenha dentro de uma marca (sem `draw`, a marca fica vazia). */
function marked(doc, tag, draw) {
  doc.internal.write(`/${tag} BMC`);
  draw?.();
  doc.internal.write('EMC');
}

/**
 * Palavras e espaços de uma linha, cada um com a fonte, a marca, a cor e o link. O link
 * resolvido ganha o rótulo "(Lição N · título)" depois do texto, no mesmo estilo.
 */
function tokens(spans, bold) {
  const result = [];
  for (const s of spans) {
    const link = s.link?.rotulo ? s.link : null;
    const style = {
      style: fontStyle(bold || s.negrito, s.italico),
      marca: NOTE_MARKS[fontStyle(s.negrito, s.italico)],
      link,
    };
    const text = link ? `${s.texto} (${link.rotulo})` : s.texto;
    for (const part of text.split(/(\s+)/)) {
      if (part) result.push({ texto: toLatin1(part), espaco: /^\s+$/.test(part), ...style });
    }
  }
  return result;
}

/** Distribui as palavras em linhas que cabem na largura, com a largura de cada uma. */
function layout(doc, words, size, width, widths) {
  const measure = (token) => {
    const key = `${token.style}|${size}|${token.texto}`;
    if (!widths.has(key)) {
      doc.setFont('helvetica', token.style);
      doc.setFontSize(size);
      widths.set(key, doc.getTextWidth(token.texto));
    }
    return widths.get(key);
  };
  const lines = [[]];
  let x = 0;
  let pendingSpace = null;
  for (const token of words) {
    if (token.espaco) {
      if (lines.at(-1).length) pendingSpace = token;
      continue;
    }
    const tokenWidth = measure(token);
    const spaceWidth = pendingSpace ? measure(pendingSpace) : 0;
    if (lines.at(-1).length && x + spaceWidth + tokenWidth > width) {
      lines.push([]);
      x = 0;
    } else if (pendingSpace) {
      lines.at(-1).push({ ...pendingSpace, x, largura: spaceWidth });
      x += spaceWidth;
    }
    pendingSpace = null;
    lines.at(-1).push({ ...token, x, largura: tokenWidth });
    x += tokenWidth;
  }
  return lines;
}

/**
 * Desenho dos blocos de Markdown, comum às notas gerais e à Nota de cada conteúdo.
 * @param {import('./exporter.js').Writer} esc
 * @returns {{write: Function, drawBlock: Function, links: object[]}} `links`: os links
 *   internos desenhados, com a página e a posição
 */
function noteDrawer(esc) {
  const { doc } = esc;
  const links = [];
  // Larguras já medidas (fonte, tamanho e palavra): as notas repetem muitas palavras.
  const widths = new Map();
  const addLink = (x, y, width, height, link) =>
    links.push({ page: esc.page, x, y, width, height, destino: link.destino, id: link.id });

  const write = (text, style, after) => {
    const block = esc.block(text, style);
    esc.ensureSpace(block.height);
    block.draw(MARGIN, esc.y);
    esc.y += block.height + after;
  };

  /** Linhas em letras latinas: diagramadas palavra por palavra, com os links. */
  const drawLatin = (lines, { size, bold, x0, width, onFirst }) => {
    const step = size * MM_PER_PT * LINE_HEIGHT;
    let first = true;
    for (const spans of lines) {
      for (const words of layout(doc, tokens(spans, bold), size, width, widths)) {
        esc.ensureSpace(step);
        if (first) onFirst?.(esc.y);
        first = false;
        const runs = new Map();
        // Fonte e cor só mudam quando a palavra muda de estilo (a linha começa sem nenhuma).
        let current = '';
        for (const word of words) {
          const look = `${word.style}|${Boolean(word.link)}`;
          if (look !== current) {
            doc.setFont('helvetica', word.style);
            doc.setFontSize(size);
            doc.setTextColor(...(word.link ? COLOR.primary : COLOR.texto));
            current = look;
          }
          marked(doc, word.marca, () =>
            doc.text(word.texto, x0 + word.x, esc.y, { baseline: 'top' })
          );
          if (!word.link) continue;
          const run = runs.get(word.link) ?? { start: word.x, end: word.x };
          run.end = word.x + word.largura;
          runs.set(word.link, run);
        }
        for (const [link, run] of runs) {
          const underline = esc.y + size * MM_PER_PT * 1.05;
          doc.setDrawColor(...COLOR.primary);
          doc.setLineWidth(0.2);
          doc.line(x0 + run.start, underline, x0 + run.end, underline);
          addLink(x0 + run.start, esc.y, run.end - run.start, step, link);
        }
        esc.y += step;
      }
    }
  };

  /**
   * Bloco com escrita fora do Latin-1: a linha latina dos links em cima (Decisão 41) e o
   * texto inteiro como imagem.
   */
  const drawImage = (lines, { size, bold, x0, width, onFirst }) => {
    const spans = lines.flat();
    const linked = [...new Map(spans.filter((s) => s.link?.rotulo).map((s) => [s.link, s])).keys()];
    let first = true;
    if (linked.length) {
      let x = 0;
      const blocks = linked.map((link) => ({
        link,
        block: esc.block(`(${link.rotulo})`, {
          size: NOTE_SIZES.link,
          color: COLOR.primary,
          width,
        }),
      }));
      const height = Math.max(...blocks.map(({ block }) => block.height));
      esc.ensureSpace(height);
      onFirst?.(esc.y);
      first = false;
      for (const { link, block } of blocks) {
        if (x && x + block.width > width) {
          esc.y += height;
          esc.ensureSpace(height);
          x = 0;
        }
        block.draw(x0 + x, esc.y);
        addLink(x0 + x, esc.y, block.width, block.height, link);
        x += block.width + 3;
      }
      esc.y += height + 0.5;
    }
    const block = esc.block(lines.map(plain).join('\n'), { size, bold, width });
    esc.ensureSpace(block.height);
    if (first) onFirst?.(esc.y);
    marked(doc, NOTE_MARKS.imagem);
    block.draw(x0, esc.y);
    esc.y += block.height;
  };

  const drawUnit = (lines, options) =>
    (isLatin(lines.flat()) ? drawLatin : drawImage)(lines, options);

  const full = { x0: MARGIN, width: CONTENT_WIDTH };
  const drawBlock = (block) => {
    if (block.tipo === 'titulo') {
      esc.y += 1;
      drawUnit([block.trechos], { ...full, size: NOTE_SIZES.titulos[block.nivel], bold: true });
      esc.y += 1.5;
      return;
    }
    if (block.tipo === 'paragrafo') {
      drawUnit(block.linhas, { ...full, size: NOTE_SIZES.texto, bold: false });
      esc.y += 2;
      return;
    }
    block.itens.forEach((item, i) => {
      const marker =
        item.marcado === true
          ? '[x]'
          : item.marcado === false
            ? '[ ]'
            : block.ordenada
              ? `${block.inicio + i}.`
              : '·';
      drawUnit([item.trechos], {
        x0: MARGIN + NOTE_LIST.recuo,
        width: CONTENT_WIDTH - NOTE_LIST.recuo,
        size: NOTE_SIZES.texto,
        bold: false,
        onFirst: (y) => {
          doc.setFont('helvetica', marker === '·' ? 'bold' : 'normal');
          doc.setFontSize(NOTE_SIZES.texto);
          doc.setTextColor(...COLOR.texto);
          marked(doc, NOTE_MARKS.marcador, () =>
            doc.text(marker, MARGIN + NOTE_LIST.marcador, y, { baseline: 'top' })
          );
        },
      });
      esc.y += 0.8;
    });
    esc.y += 1.2;
  };

  return { write, drawBlock, links };
}

/** Espaço (mm) que o título da Nota de um conteúdo pede abaixo dele, para não ficar sozinho. */
const NOTE_START = 10;

/**
 * Desenha a Nota de um conteúdo (Prompt 3, parte 2b) logo abaixo do que já está na página: o
 * título "Nota", no tamanho dos títulos de seção (que nenhum texto da pessoa usa, e por isso a
 * recuperação o reconhece), e o corpo, sem caixa nem cor de destaque.
 * @param {import('./exporter.js').Writer} esc
 * @param {{titulo: string, blocos: object[]}|null} note montagem de `contentNoteSection`
 * @returns {object[]} os links internos, como os de `drawNotes` (sem Nota, nenhum)
 */
export function drawContentNote(esc, note) {
  if (!note) return [];
  const { drawBlock, links } = noteDrawer(esc);
  const title = esc.block(note.titulo, { size: NOTE_SIZES.secao, bold: true });
  esc.y += 5;
  esc.ensureSpace(title.height + NOTE_START);
  esc.markSection('nota');
  title.draw(MARGIN, esc.y);
  esc.y += title.height + 2;
  note.blocos.forEach(drawBlock);
  return links;
}

/**
 * Desenha a seção de notas. Cada nota começa numa página nova; a primeira página traz o
 * título da seção.
 * @param {import('./exporter.js').Writer} esc
 * @param {{titulo: string, itens: object[]}} section montagem de `notesSection`
 * @returns {{pages: {id: string, number: number, inicio: number, fim: number}[],
 *   links: {page: number, x: number, y: number, width: number, height: number,
 *   destino: string, id: string}[]}}
 */
export function drawNotes(esc, section) {
  const { write, drawBlock, links } = noteDrawer(esc);
  const pages = [];
  section.itens.forEach((note, index) => {
    esc.newPage();
    const start = esc.page;
    if (index === 0) {
      write(section.titulo, { size: NOTE_SIZES.secao, bold: true, color: COLOR.primary }, 4);
    }
    write(
      note.label.toLocaleUpperCase(),
      { size: NOTE_SIZES.etiqueta, bold: true, color: COLOR.primary },
      1
    );
    write(note.titulo, { size: NOTE_SIZES.titulo, bold: true }, 1.5);
    write(note.meta, { size: NOTE_SIZES.meta, color: COLOR.soft }, 5);
    note.blocos.forEach(drawBlock);
    pages.push({ id: note.id, number: note.number, inicio: start, fim: esc.page });
  });
  return { pages, links };
}
