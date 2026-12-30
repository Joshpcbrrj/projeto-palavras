/**
 * A imagem de capa a partir do PDF do Caderno (Prompt 4c, parte 3; Decisões 97f e 112).
 *
 * O gerador (`drawCoverImage`, em `js/pdf/notebook.js`) guarda um JPEG com os bytes dele, e a
 * capa volta com esses bytes. As outras imagens ficam no PDF como pixels: a capa é regravada em
 * PNG, sem perda, ou, se passar do limite, em JPEG, com a qualidade e depois o tamanho menores,
 * até caber. Nada aqui lança erro: sem capa legível, o resultado é `null`.
 */

import { bytesToBase64 } from '../study/notebook-copy.js';
import { MAX_COVER_SIZE } from '../study/notebook.js';
import { CONTENT_WIDTH, COVER_IMAGE_HEIGHT, MARGIN, MM_PER_PT } from './layout.js';

/** Até onde (mm) o alto da capa pode estar: os campos de baixo começam depois de 130 mm. */
const COVER_TOP_LIMIT = 60;
const TOLERANCE = 1.5;
/** O título na capa padrão começa 12 mm depois da margem (`drawDefaultCover`). */
const DEFAULT_TITLE_X = MARGIN + 12;
const close = (a, b) => Math.abs(a - b) <= TOLERANCE;

/** Tentativas depois do PNG: a qualidade do JPEG e a escala da imagem. */
const JPEG_ATTEMPTS = [
  [0.92, 1],
  [0.8, 1],
  [0.6, 1],
  [0.8, 0.5],
  [0.8, 0.25],
  [0.8, 0.1],
];

const IDENTITY = [1, 0, 0, 1, 0, 0];
const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Lugar de cada imagem da página, em unidades do PDF, na ordem do desenho. */
export function imageBoxes({ fnArray, argsArray }, OPS) {
  const boxes = [];
  const stack = [];
  let matrix = IDENTITY;
  fnArray.forEach((fn, i) => {
    const args = argsArray[i];
    if (fn === OPS.save) stack.push(matrix);
    else if (fn === OPS.restore || fn === OPS.paintFormXObjectEnd) matrix = stack.pop() ?? IDENTITY;
    else if (fn === OPS.transform) matrix = multiply(matrix, args);
    else if (fn === OPS.paintFormXObjectBegin) {
      stack.push(matrix);
      if (args[0]) matrix = multiply(matrix, args[0]);
    } else if (fn === OPS.paintImageXObject) {
      const [width, , , height, x, y] = matrix;
      boxes.push({ id: args[0], x, y, width, height });
    }
  });
  return boxes;
}

/**
 * A imagem no lugar da capa: no alto, centrada e com a largura ou a altura que o gerador usa. O
 * título e os campos desenhados como imagem (escrita não latina) têm outras medidas.
 * @returns {object|null}
 */
export function coverCandidate(boxes, { scale, offset, height }) {
  const mm = (value) => (value / scale) * MM_PER_PT;
  return (
    boxes.find((box) => {
      const width = mm(box.width);
      const tall = mm(box.height);
      const center = mm(box.x - offset) + width / 2;
      return (
        mm(height - box.y - box.height) < COVER_TOP_LIMIT &&
        close(center, MARGIN + CONTENT_WIDTH / 2) &&
        (close(width, CONTENT_WIDTH) || close(tall, COVER_IMAGE_HEIGHT))
      );
    }) ?? null
  );
}

const FILTER = Uint8Array.from('/DCTDecode', (c) => c.charCodeAt(0));
const latin = (bytes) => String.fromCharCode(...bytes);

function indexOfBytes(bytes, wanted, from) {
  for (let i = bytes.indexOf(wanted[0], from); i >= 0; i = bytes.indexOf(wanted[0], i + 1)) {
    if (wanted.every((byte, j) => bytes[i + j] === byte)) return i;
  }
  return -1;
}

/**
 * Os JPEG guardados como arquivo dentro do PDF, com os bytes deles. Precisa rodar antes de o
 * pdf.js abrir o arquivo, porque ele leva os bytes para o worker.
 * @param {Uint8Array} bytes
 * @returns {{width: number, height: number, bytes: Uint8Array}[]}
 */
export function jpegStreams(bytes) {
  const found = [];
  for (let at = indexOfBytes(bytes, FILTER, 0); at >= 0; at = indexOfBytes(bytes, FILTER, at + 1)) {
    const before = latin(bytes.subarray(Math.max(0, at - 1000), at))
      .split(/\bobj\b/)
      .at(-1);
    const after = latin(bytes.subarray(at, at + 1000));
    const stream = /stream\r?\n/.exec(after);
    if (!stream) continue;
    const dictionary = before + after.slice(0, stream.index);
    const number = (key) =>
      Number(new RegExp(String.raw`/${key}\s+(\d+)(?!\s+\d+\s+R)\b`).exec(dictionary)?.[1]);
    const [width, height, length] = ['Width', 'Height', 'Length'].map(number);
    const start = at + stream.index + stream[0].length;
    const image = bytes.slice(start, start + length);
    if (image.length === length && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) {
      found.push({ width, height, bytes: image });
    }
  }
  return found;
}

/** Os pixels do pdf.js em RGBA (1: preto e branco, 2: RGB, 3: RGBA). */
export function toRgba(image) {
  const { width, height, kind, data } = image ?? {};
  if (!data || ![1, 2, 3].includes(kind)) return null;
  if (kind === 3) return { width, height, rgba: Uint8ClampedArray.from(data) };
  const rgba = new Uint8ClampedArray(width * height * 4).fill(255);
  const rowBytes = Math.ceil(width / 8);
  for (let i = 0; i < width * height; i++) {
    for (let c = 0; c < 3; c++) {
      rgba[i * 4 + c] =
        kind === 2
          ? data[i * 3 + c]
          : ((data[Math.floor(i / width) * rowBytes + ((i % width) >> 3)] >>
              (7 - ((i % width) % 8))) &
              1) *
            255;
    }
  }
  return { width, height, rgba };
}

/**
 * Regrava os pixels numa imagem que cabe no Caderno.
 * @param {{width: number, height: number, rgba: Uint8ClampedArray}} image
 * @param {() => HTMLCanvasElement} [createCanvas] injetável para testes
 * @returns {string|null} data URL, ou null sem canvas ou se nada couber
 */
export function encodeCover(
  { width, height, rgba },
  createCanvas = () => document.createElement('canvas')
) {
  const source = createCanvas();
  source.width = width;
  source.height = height;
  const context = source.getContext('2d');
  if (!context) return null;
  const pixels = context.createImageData(width, height);
  pixels.data.set(rgba);
  context.putImageData(pixels, 0, 0);

  const fits = (url, type) =>
    url.startsWith(`data:${type};base64,`) && url.length <= MAX_COVER_SIZE ? url : null;
  const png = fits(source.toDataURL('image/png'), 'image/png');
  if (png) return png;
  for (const [quality, scale] of JPEG_ATTEMPTS) {
    const canvas = createCanvas();
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const target = canvas.getContext('2d');
    // O JPEG não tem transparência: sem o fundo, ela sairia preta.
    target.fillStyle = '#fff';
    target.fillRect(0, 0, canvas.width, canvas.height);
    target.drawImage(source, 0, 0, canvas.width, canvas.height);
    const jpeg = fits(canvas.toDataURL('image/jpeg', quality), 'image/jpeg');
    if (jpeg) return jpeg;
  }
  return null;
}

/**
 * A capa do PDF como data URL, ou null. `standard`: o PDF usa a capa padrão, com o título
 * desenhado como imagem (escrita não latina), então não havia imagem a perder.
 * @param {object} pdf documento do pdf.js
 * @param {{OPS: object, calibration: {scale: number, offset: number}, jpegs?: object[],
 *   encode?: Function}} options `jpegs`: de `jpegStreams`; `encode`: injetável para testes
 * @returns {Promise<{image: string|null, standard: boolean}>}
 */
export async function readPdfCover(pdf, { OPS, calibration, jpegs = [], encode = encodeCover }) {
  let standard = false;
  const result = (image = null) => ({ image, standard });
  try {
    const page = await pdf.getPage(1);
    const [x0, y0, , y1] = page.view;
    const boxes = imageBoxes(await page.getOperatorList(), OPS).map((box) => ({
      ...box,
      x: box.x - x0,
      y: box.y - y0,
    }));
    const box = coverCandidate(boxes, { ...calibration, height: y1 - y0 });
    if (!box) {
      const { scale, offset } = calibration;
      standard = boxes.some((b) => close(((b.x - offset) / scale) * MM_PER_PT, DEFAULT_TITLE_X));
      return result();
    }
    const objects = box.id.startsWith('g_') ? page.commonObjs : page.objs;
    const image = await new Promise((resolve) => objects.get(box.id, resolve));
    if (!image) return result();
    const same = jpegs.filter((j) => j.width === image.width && j.height === image.height);
    if (same.length === 1) {
      const url = `data:image/jpeg;base64,${bytesToBase64(same[0].bytes)}`;
      if (url.length <= MAX_COVER_SIZE) return result(url);
    }
    const pixels = toRgba(image);
    return result(pixels && encode(pixels));
  } catch (error) {
    // A capa é um extra: o texto do Caderno volta mesmo sem ela, e a perda entra na lista.
    console.error(error);
    return result();
  }
}
