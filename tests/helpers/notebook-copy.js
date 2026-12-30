/**
 * Caderno completo (PDF ou EPUB com a cópia do JSON) para os testes. O app não gera mais o
 * completo desde a 3.56.0 (Decisão 110), mas abre os já baixados até a 4.0.0: este auxiliar
 * refaz, a partir do arquivo leve do app, o que a 3.55.0 gravava. Os instantâneos de
 * `format-bytes.test.js` conferem os marcadores, e `notebook-full-files.test.js` abre arquivos
 * reais da 3.55.0 (`tests/fixtures/caderno-completo-3.55.0.*`).
 *
 * No PDF, o JSON vai compactado e em base64 no marcador (Keywords); no EPUB, em
 * `OEBPS/caderno.json`, com a soma no marcador do OPF. A identificação visível diz `completo`.
 */
import { deflateSync, strToU8, zipSync } from 'fflate';
import { jsPDF } from 'jspdf';
import { buildNotebookEpubFiles } from '../../js/epub/notebook.js';
import { generateNotebookDocument } from '../../js/pdf/notebook.js';
import { serializeNotebook, validateNotebook } from '../../js/study/notebook.js';
import {
  NOTEBOOK_MARKER,
  NOTEBOOK_MODES,
  bytesToBase64,
  notebookIdentification,
  sha256Hex,
} from '../../js/study/notebook-copy.js';

/** Arquivo do EPUB completo com a cópia do JSON. */
export const NOTEBOOK_COPY_FILE = 'OEBPS/caderno.json';

/** JSON compacto do Caderno validado. Recusa acima de 20 MB, como o JSON do app. */
export function compactNotebookJson(notebook) {
  serializeNotebook(notebook);
  return JSON.stringify(validateNotebook(notebook));
}

async function fullCopy(notebook, today) {
  const json = compactNotebookJson(notebook);
  const identification = notebookIdentification(notebook, today);
  const { id, versaoConteudo: version, data: date } = identification;
  const bytes = new TextEncoder().encode(json);
  return {
    bytes,
    copy: {
      modo: NOTEBOOK_MODES.FULL,
      identificacao: identification,
      marcador: `${NOTEBOOK_MARKER}completo:${id}:${version}:${date}:${await sha256Hex(bytes)}`,
      json,
    },
  };
}

/** Marcador do EPUB completo, com o JSON à parte. */
export const fullEpubCopy = async (notebook, today = new Date()) =>
  (await fullCopy(notebook, today)).copy;

/** Marcador do PDF completo, com o JSON compactado dentro dele. */
export async function fullPdfCopy(notebook, today = new Date()) {
  const { bytes, copy } = await fullCopy(notebook, today);
  const data = bytesToBase64(deflateSync(bytes, { level: 9 }));
  return { ...copy, marcador: `${copy.marcador}:${data}`, json: null };
}

const asFull = (text) =>
  typeof text === 'string' ? text.replace(/( · \d{4}-\d{2}-\d{2} · )leve\b/, '$1completo') : text;

/**
 * Construtor do jsPDF que grava o PDF completo: troca o marcador e a identificação visível.
 * Usado no lugar do `jsPDF` em `generateNotebookDocument`.
 */
export const fullJsPdf = (copy, Base = jsPDF) =>
  function FullPdf(...args) {
    const doc = new Base(...args);
    const split = doc.splitTextToSize;
    const setProperties = doc.setProperties;
    doc.splitTextToSize = (text, ...rest) => split.call(doc, asFull(text), ...rest);
    doc.setProperties = (properties) =>
      setProperties.call(doc, {
        ...properties,
        // Só o marcador do app: um teste que troca as propriedades depois grava o que pediu.
        ...(properties.keywords?.startsWith(`${NOTEBOOK_MARKER}leve:`)
          ? { keywords: copy.marcador }
          : {}),
      });
    return doc;
  };

/** Bytes do PDF completo; `options` são as de `generateNotebookDocument`. */
export async function fullPdfBytes(notebook, { hoje: today = new Date(), ...options } = {}) {
  const { doc } = generateNotebookDocument(notebook, {
    rasterize: null,
    ...options,
    hoje: today,
    jsPDF: fullJsPdf(await fullPdfCopy(notebook, today)),
  });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

/** Arquivos do EPUB completo; `options` são as de `buildNotebookEpubFiles`. */
export async function fullEpubFiles(notebook, { hoje: today = new Date(), ...options } = {}) {
  const copy = await fullEpubCopy(notebook, today);
  const { arquivos: files } = buildNotebookEpubFiles(notebook, { ...options, hoje: today });
  const dashboard = 'OEBPS/painel.xhtml';
  const opf = 'OEBPS/content.opf';
  return {
    ...files,
    [dashboard]: asFull(files[dashboard]),
    [opf]: files[opf]
      .replace(/(<meta property="ap:caderno">)[^<]*/, (_, start) => start + copy.marcador)
      .replace(
        '<item id="capa" ',
        '<item id="caderno-dados" href="caderno.json" media-type="application/json"/>\n$&'
      ),
    [NOTEBOOK_COPY_FILE]: copy.json,
  };
}

/** Compacta os arquivos de um EPUB (texto ou bytes), com o `mimetype` sem compressão. */
export const zipEpub = (files) =>
  zipSync(
    Object.fromEntries(
      Object.entries(files).map(([path, content]) => [
        path,
        [
          typeof content === 'string' ? strToU8(content) : content,
          { level: path === 'mimetype' ? 0 : 6 },
        ],
      ])
    )
  );

/** Bytes do EPUB completo. */
export const fullEpubBytes = async (notebook, options) =>
  zipEpub(await fullEpubFiles(notebook, options));
