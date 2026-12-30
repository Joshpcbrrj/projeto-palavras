/**
 * Renderiza texto em imagem (canvas) para incluir em PDFs.
 *
 * As fontes padrão do jsPDF só cobrem o alfabeto latino (Latin-1). Para idiomas
 * como russo, japonês, chinês e coreano, o texto é desenhado com as fontes do
 * sistema em um canvas e inserido como imagem — sem precisar baixar fontes
 * enormes. Os dados exatos continuam no pacote embutido, então a revisão no app
 * não depende dessa imagem.
 */

const SCALE = 4; // pixels por ponto tipográfico (nitidez na impressão)
const PT_PER_MM = 72 / 25.4;
const FONTS =
  '"Noto Sans", "Segoe UI", "Hiragino Sans", "Microsoft YaHei", "Malgun Gothic", system-ui, sans-serif';
const MONO_FONTS = '"Noto Sans Mono", "Courier New", monospace';

function wrapLines(ctx, text, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split('\n')) {
    // Idiomas sem espaço (CJK) são quebrados por caractere.
    const tokens = /\s/.test(paragraph) ? paragraph.split(/(\s+)/) : Array.from(paragraph);
    let current = '';
    for (const token of tokens) {
      const attempt = current + token;
      if (ctx.measureText(attempt).width <= maxWidth || !current) {
        current = attempt;
      } else {
        lines.push(current.trimEnd());
        current = token.trimStart();
      }
    }
    lines.push(current.trimEnd());
  }
  return lines;
}

/**
 * @returns {null | ((texto: string, opcoes: object) => {imagem: string, widthMm: number,
 *   textWidthMm: number, heightMm: number})}
 */
export function createRasterizer() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext?.('2d');
  if (!ctx || typeof canvas.toDataURL !== 'function') return null;

  return (
    text,
    {
      sizePt = 11,
      widthMm = 170,
      color = [17, 24, 39],
      bold = false,
      lineHeight = 1.35,
      mono = false,
    } = {}
  ) => {
    const source = `${bold ? '700 ' : ''}${sizePt * SCALE}px ${mono ? MONO_FONTS : FONTS}`;
    ctx.font = source;
    const widthPx = Math.ceil(widthMm * PT_PER_MM * SCALE);
    const lines = wrapLines(ctx, text, widthPx);
    const lineHeightPx = sizePt * SCALE * lineHeight;

    canvas.width = widthPx;
    canvas.height = Math.ceil(lineHeightPx * lines.length);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = source;
    ctx.fillStyle = `rgb(${color.join(',')})`;
    ctx.textBaseline = 'middle';
    lines.forEach((line, i) => ctx.fillText(line, 0, lineHeightPx * (i + 0.5)));
    // Largura ocupada pelo texto (a imagem tem a largura máxima, com o resto transparente).
    const textWidthPx = Math.max(0, ...lines.map((line) => ctx.measureText(line).width));

    return {
      imagem: canvas.toDataURL('image/png'),
      widthMm,
      textWidthMm: Math.min(widthMm, textWidthPx / SCALE / PT_PER_MM),
      heightMm: canvas.height / SCALE / PT_PER_MM,
    };
  };
}
