export const A4 = { width: 210, height: 297 };
export const MARGIN = 18;
export const CONTENT_WIDTH = A4.width - MARGIN * 2;
const FOOTER = 14;
export const MM_PER_PT = 25.4 / 72;
/** Altura máxima da imagem de capa do Caderno, em mm. */
export const COVER_IMAGE_HEIGHT = 110;

/** Tamanho da linha "Tipo: …" no início do conteúdo do Caderno; a recuperação a reconhece por ele. */
export const TYPE_LINE_SIZE = 12;

export const COLOR = {
  primary: [109, 40, 217],
  primaryLight: [237, 233, 254],
  texto: [17, 24, 39],
  soft: [100, 116, 139],
  linha: [226, 232, 240],
  background: [248, 250, 252],
  revisar: [194, 65, 12],
  reviewBackground: [255, 237, 213],
  // Item já estudado numa lição anterior do Caderno (P5f): a cor vem com o aviso em texto.
  repetida: [15, 118, 110],
  white: [255, 255, 255],
};

const REPLACEMENTS = [
  [/[\u2018\u2019\u201A\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u2033]/g, '"'],
  [/[\u2013\u2014\u2212]/g, '-'],
  [/…/g, '...'],
  [/[\u2022\u25CF]/g, '·'],
  [/[\u00A0\u2007\u202F]/g, ' '],
  [/[\u200B-\u200D\uFEFF]/g, ''],
];

// Caracteres que as fontes padrão do PDF (Latin-1) não conseguem desenhar.
const NON_LATIN1 = /[^\t\n\r\x20-\x7E\xA0-\xFF]/;
const NON_LATIN1_GLOBAL = new RegExp(NON_LATIN1.source, 'g');

/** Adapta o texto às fontes padrão do PDF (Latin-1). */
export function toLatin1(text) {
  let result = String(text ?? '');
  for (const [regex, change] of REPLACEMENTS) result = result.replace(regex, change);
  return result;
}

export function fitsLatin1(text) {
  return !NON_LATIN1.test(toLatin1(text));
}

export class Writer {
  constructor(doc, rasterize) {
    this.doc = doc;
    this.rasterize = rasterize;
    this.y = MARGIN;
    /**
     * Links internos que só podem ser criados depois (P5f): o aviso de um item repetido
     * aponta para a lição de origem, que pode ainda não ter página.
     * @type {{page: number, x: number, y: number, width: number, height: number, destino: string}[]}
     */
    this.links = [];
    /**
     * Mapa de páginas do Caderno (Prompt 24): página → índices dos itens (ou parágrafos, no
     * Texto) desenhados nela. Só o PDF do Caderno liga (`trackItems`); nos avulsos fica null.
     * @type {Map<number, Set<number>>|null}
     */
    this.itemPages = null;
    /** Início das seções sem itens do material (tradução, favoritos): `{page, secao}`. */
    this.sections = [];
  }

  get page() {
    return this.doc.getCurrentPageInfo().pageNumber;
  }

  /** Começa o mapa de páginas de um material (PDF do Caderno, uma vez por lição). */
  trackItems() {
    this.itemPages = new Map();
    this.sections = [];
  }

  /** Encerra o mapa do material e devolve o que foi anotado. */
  stopTracking() {
    const result = { itemPages: this.itemPages, sections: this.sections };
    this.itemPages = null;
    this.sections = [];
    return result;
  }

  /**
   * Anota que o item `index` aparece na página atual. Só com o mapa ligado e antes das
   * seções sem itens: a tradução desenha a lista de novo, e ela não conta como os itens.
   */
  markItem(index) {
    if (!this.itemPages || this.sections.length) return;
    if (!this.itemPages.has(this.page)) this.itemPages.set(this.page, new Set());
    this.itemPages.get(this.page).add(index);
  }

  /** Anota que uma seção sem itens começa na página atual (só com o mapa ligado). */
  markSection(section) {
    if (this.itemPages) this.sections.push({ page: this.page, secao: section });
  }

  /** Desenha os detalhes de um item e guarda a posição dos que levam link. */
  drawDetails(details, x, y) {
    let detailY = y;
    for (const block of details) {
      block.draw(x, detailY);
      if (block.link) {
        this.links.push({
          page: this.page,
          x,
          y: detailY,
          width: block.width,
          height: block.height,
          destino: block.link,
        });
      }
      detailY += block.height + 1;
    }
  }

  get limit() {
    return A4.height - MARGIN - FOOTER;
  }

  newPage() {
    this.doc.addPage();
    this.y = MARGIN;
  }

  ensureSpace(height) {
    if (this.y + height > this.limit) this.newPage();
  }

  fonte({ size = 11, bold = false, color = COLOR.texto, mono = false } = {}) {
    this.doc.setFont(mono ? 'courier' : 'helvetica', bold ? 'bold' : 'normal');
    this.doc.setFontSize(size);
    this.doc.setTextColor(...color);
  }

  /**
   * Prepara um bloco de texto com quebra de linha, devolvendo a altura (mm)
   * e uma função para desenhá-lo. Usa imagem quando o texto não cabe em Latin-1. Com `mono`,
   * a fonte tem largura fixa (a cifra, com cada acorde sobre a sílaba dele).
   */
  block(
    text,
    {
      size = 11,
      bold = false,
      color = COLOR.texto,
      width = CONTENT_WIDTH,
      lineHeight = 1.4,
      mono = false,
    } = {}
  ) {
    const doc = this.doc;
    if (!fitsLatin1(text) && this.rasterize) {
      const img = this.rasterize(text, {
        sizePt: size,
        widthMm: width,
        color,
        bold,
        lineHeight,
        mono,
      });
      return {
        height: img.heightMm,
        width: img.textWidthMm ?? img.widthMm,
        draw: (x, y) => doc.addImage(img.imagem, 'PNG', x, y, img.widthMm, img.heightMm),
      };
    }
    this.fonte({ size, bold, color, mono });
    const lines = doc.splitTextToSize(toLatin1(text).replace(NON_LATIN1_GLOBAL, '?'), width);
    const stepValue = size * MM_PER_PT * lineHeight;
    return {
      height: lines.length * stepValue,
      width: Math.max(0, ...lines.map((line) => doc.getTextWidth(line))),
      draw: (x, y) => {
        this.fonte({ size, bold, color, mono });
        lines.forEach((line, i) => doc.text(line, x, y + i * stepValue, { baseline: 'top' }));
      },
    };
  }
}
