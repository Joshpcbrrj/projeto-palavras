/**
 * Escreve e lê o `.shn` (Prompt 4c, parte 1): um ZIP com o Caderno ou o conteúdo avulso, as
 * imagens e o progresso, que já está dentro de cada um. Sem tela e sem download.
 *
 * As imagens ficam fora do JSON, com o caminho no lugar delas. Hoje a única é a capa do
 * Caderno: na memória ela continua em `data:`, e o Caderno v1 não muda. Um tipo de imagem novo
 * entra em `detachImages` e em `attachImages`.
 *
 * A leitura tem duas passagens, porque o fflate descompacta cada entrada logo depois do filtro:
 * a primeira só lista e confere; a segunda extrai. Nada é devolvido pela metade.
 */

import {
  MANIFEST_PATH,
  MIMETYPE_PATH,
  SHN_KINDS,
  SHN_MIMETYPE,
  ShnError,
  checkShnEntries,
  checkShnFileSize,
  createManifest,
  failShn,
  imagePath,
  imageType,
  mainPath,
  parseManifest,
} from '../contracts/shn.js';
import { PACKAGE_VERSION, validatePackage } from '../contracts/package.js';
import { base64ToBytes, bytesToBase64, sha256Hex } from '../study/notebook-copy.js';
import { fail as failNotebook } from '../study/notebook-errors.js';
import { validateNotebook } from '../study/notebook.js';
import { entriesMatch, isSoundEntry } from './zip-entries.js';

const encode = (text) => new TextEncoder().encode(text);
const decode = (bytes) => new TextDecoder().decode(bytes);

/** Data fixa das entradas: o mesmo conteúdo gera os mesmos bytes, sem a hora da pessoa. */
const ENTRY_DATE = new Date(1980, 0, 1);

/**
 * Guarda uma imagem uma vez só e devolve o caminho dela.
 * @param {Map<string, Uint8Array>} images
 * @returns {Promise<string>}
 */
export async function addShnImage(images, bytes, type) {
  const path = imagePath(await sha256Hex(bytes), type);
  images.set(path, bytes);
  return path;
}

/**
 * Monta o ZIP. As imagens já são comprimidas e entram como estão; o JSON é compactado.
 * @param {{tipo: string, id: string, versaoConteudo?: number, dados: object,
 *   imagens?: Map<string, Uint8Array>}} content
 * @param {{zipSync: Function}} zip
 * @returns {Promise<Uint8Array>}
 * @throws {ShnError} acima de um dos limites
 */
export async function packShn(
  { tipo: kind, id, versaoConteudo: contentVersion, dados: data, imagens: images = new Map() },
  { zipSync }
) {
  const contents = new Map([[mainPath(kind), encode(JSON.stringify(data))], ...images]);
  const sizes = [...contents].map(([path, bytes]) => ({ caminho: path, tamanho: bytes.length }));
  checkShnEntries(sizes);
  const files = [];
  for (const entry of sizes) {
    files.push({ ...entry, sha256: await sha256Hex(contents.get(entry.caminho)) });
  }
  const manifest = encode(
    JSON.stringify(
      createManifest({ tipo: kind, id, versaoConteudo: contentVersion, arquivos: files }),
      null,
      2
    )
  );
  const mimetype = encode(SHN_MIMETYPE);
  checkShnEntries([
    { caminho: MIMETYPE_PATH, tamanho: mimetype.length },
    { caminho: MANIFEST_PATH, tamanho: manifest.length },
    ...sizes,
  ]);
  const input = {
    [MIMETYPE_PATH]: [mimetype, { level: 0 }],
    [MANIFEST_PATH]: [manifest, { level: 6 }],
  };
  for (const [path, bytes] of contents) input[path] = [bytes, { level: images.has(path) ? 0 : 6 }];
  const result = zipSync(input, { mtime: ENTRY_DATE });
  checkShnFileSize(result.length);
  return result;
}

/** Bytes do começo que bastam para reconhecer o arquivo. */
export const SHN_HEADER_SIZE = 30 + MIMETYPE_PATH.length + SHN_MIMETYPE.length;

/** A primeira entrada é o `mimetype`, sem compressão, com o texto exato. */
export function hasShnMimetype(bytes) {
  const end = SHN_HEADER_SIZE;
  if (bytes.length < end) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return (
    view.getUint32(0, true) === 0x04034b50 &&
    view.getUint16(8, true) === 0 &&
    view.getUint32(18, true) === SHN_MIMETYPE.length &&
    view.getUint16(26, true) === MIMETYPE_PATH.length &&
    view.getUint16(28, true) === 0 &&
    decode(bytes.subarray(30, end)) === MIMETYPE_PATH + SHN_MIMETYPE
  );
}

/** Tamanho de cada entrada, só pelo diretório do ZIP: o filtro recusa todas. */
function listEntries(bytes, unzipSync) {
  const sizes = new Map();
  unzipSync(bytes, {
    filter(entry) {
      if (!isSoundEntry(entry, sizes)) failShn('corrompido');
      sizes.set(entry.name, entry.originalSize);
      return false;
    },
  });
  return sizes;
}

function extract(bytes, sizes, unzipSync) {
  const files = unzipSync(bytes, { filter: ({ name }) => sizes.has(name) });
  if (!entriesMatch(files, sizes)) failShn('corrompido');
  return files;
}

/** Transforma um erro do fflate na recusa do `.shn`. */
function guardZip(action) {
  try {
    return action();
  } catch (error) {
    if (error instanceof ShnError) throw error;
    throw new ShnError('corrompido');
  }
}

function readManifest(bytes, sizes, unzipSync) {
  if (!sizes.has(MANIFEST_PATH)) failShn('manifesto');
  const size = sizes.get(MANIFEST_PATH);
  checkShnEntries([{ caminho: MANIFEST_PATH, tamanho: size }]);
  const files = extract(bytes, new Map([[MANIFEST_PATH, size]]), unzipSync);
  return parseManifest(decode(files[MANIFEST_PATH]));
}

/** O ZIP tem exatamente os arquivos do manifesto. */
function checkSameFiles(sizes, manifest) {
  const expected = new Set([
    MIMETYPE_PATH,
    MANIFEST_PATH,
    ...manifest.arquivos.map((file) => file.caminho),
  ]);
  if ([...expected].some((path) => !sizes.has(path))) failShn('arquivoAMenos');
  if (sizes.size > expected.size) failShn('arquivoAMais');
}

/**
 * Abre e confere o ZIP: `mimetype`, manifesto, lista de arquivos, limites, tamanhos e somas.
 * @param {Uint8Array} bytes
 * @param {{unzipSync: Function}} zip
 * @returns {Promise<{manifesto: object, dados: object, imagens: Map<string, Uint8Array>}>}
 * @throws {ShnError}
 */
export async function unpackShn(bytes, { unzipSync }) {
  checkShnFileSize(bytes.length);
  if (!hasShnMimetype(bytes)) failShn('outroArquivo');
  const { manifest, files } = guardZip(() => {
    const sizes = listEntries(bytes, unzipSync);
    const found = readManifest(bytes, sizes, unzipSync);
    checkShnEntries([...sizes].map(([path, size]) => ({ caminho: path, tamanho: size })));
    checkSameFiles(sizes, found);
    return { manifest: found, files: extract(bytes, sizes, unzipSync) };
  });
  for (const { caminho: path, tamanho: size, sha256: checksum } of manifest.arquivos) {
    if (files[path].length !== size || (await sha256Hex(files[path])) !== checksum) {
      failShn('alterado');
    }
  }
  const main = mainPath(manifest.tipo);
  let data;
  try {
    data = JSON.parse(decode(files[main]));
  } catch {
    failShn('corrompido');
  }
  if (!data || typeof data !== 'object') failShn('corrompido');
  const images = new Map(
    manifest.arquivos
      .filter((file) => file.caminho !== main)
      .map((file) => [file.caminho, files[file.caminho]])
  );
  return { manifesto: manifest, dados: data, imagens: images };
}

/** Tira a capa do Caderno validado e deixa o caminho no lugar. */
async function detachImages(notebook) {
  const images = new Map();
  if (!notebook.imagemCapa) return { data: notebook, images };
  const [, type, base64] = /^data:([^;]+);base64,(.*)$/.exec(notebook.imagemCapa);
  let bytes;
  try {
    bytes = base64ToBytes(base64);
  } catch {
    failNotebook('capa');
  }
  const path = await addShnImage(images, bytes, type);
  return { data: { ...notebook, imagemCapa: path }, images };
}

/** Devolve a capa ao Caderno. Toda imagem do arquivo precisa ter um lugar no Caderno. */
function attachImages(data, images) {
  const { imagemCapa: path } = data;
  const used = new Set();
  let notebook = data;
  if (path !== undefined) {
    if (!images.has(path)) failShn('corrompido');
    used.add(path);
    const cover = `data:${imageType(path)};base64,${bytesToBase64(images.get(path))}`;
    notebook = { ...data, imagemCapa: cover };
  }
  if (images.size > used.size) failShn('imagemSemUso');
  return notebook;
}

/**
 * Gera o `.shn` de um Caderno.
 * @throws {ShnError|import('../study/notebook-errors.js').NotebookError}
 */
export async function notebookToShn(notebook, zip) {
  const { data, images } = await detachImages(validateNotebook(notebook));
  return packShn(
    {
      tipo: SHN_KINDS.NOTEBOOK,
      id: data.id,
      versaoConteudo: data.versaoConteudo,
      dados: data,
      imagens: images,
    },
    zip
  );
}

/**
 * Gera o `.shn` de um conteúdo avulso (o pacote de `js/contracts/package.js`).
 * @throws {ShnError}
 */
export async function contentToShn(pkg, zip) {
  const data = validatePackage(pkg) ?? failShn('corrompido');
  return packShn({ tipo: SHN_KINDS.CONTENT, id: data.id, dados: data }, zip);
}

/**
 * Lê um `.shn` e devolve o Caderno (`caderno`) ou o conteúdo avulso (`conteudo`) validado.
 * @param {Uint8Array} bytes
 * @param {{unzipSync: Function}} zip
 * @returns {Promise<{tipo: string, manifesto: object, caderno?: object, conteudo?: object}>}
 * @throws {ShnError|import('../study/notebook-errors.js').NotebookError}
 */
export async function readShn(bytes, zip) {
  const { manifesto: manifest, dados: data, imagens: images } = await unpackShn(bytes, zip);
  const result = { tipo: manifest.tipo, manifesto: manifest };
  if (manifest.tipo === SHN_KINDS.NOTEBOOK) {
    const notebook = validateNotebook(attachImages(data, images));
    if (notebook.id !== manifest.id || notebook.versaoConteudo !== manifest.versaoConteudo) {
      failShn('alterado');
    }
    return { ...result, caderno: notebook };
  }
  if (images.size) failShn('imagemSemUso');
  const content = data.versao === PACKAGE_VERSION ? validatePackage(data) : null;
  if (!content) failShn('corrompido');
  if (content.id !== manifest.id) failShn('alterado');
  return { ...result, conteudo: content };
}
