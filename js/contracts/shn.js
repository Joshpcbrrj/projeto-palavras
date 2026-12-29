/**
 * Contrato do `.shn` (Prompt 4c, Decisão 97): o tipo do arquivo, os limites, os caminhos
 * permitidos e o manifesto. Funções puras, sem ZIP nem soma, que ficam em `js/files/shn.js`.
 * Formato descrito em `docs/FORMATO-SHN.md`.
 */

const MB = 1024 * 1024;

export const SHN_MIMETYPE = 'application/vnd.skillhnotes+zip';
export const SHN_VERSION = 1;
const SHN_FORMAT = 'shn';

export const MIMETYPE_PATH = 'mimetype';
export const MANIFEST_PATH = 'manifest.json';

/** O que o arquivo guarda (campo `tipo` do manifesto). */
export const SHN_KINDS = Object.freeze({ NOTEBOOK: 'caderno', CONTENT: 'conteudo' });

const MAIN_PATHS = new Map([
  [SHN_KINDS.NOTEBOOK, 'caderno.json'],
  [SHN_KINDS.CONTENT, 'conteudo.json'],
]);

/** Arquivo principal de cada tipo. */
export const mainPath = (kind) => MAIN_PATHS.get(kind);

/** Limites medidos no Prompt 4c. Aumentar é compatível; diminuir recusaria arquivos salvos. */
export const SHN_LIMITS = Object.freeze({
  arquivo: 120 * MB,
  descompactado: 120 * MB,
  imagens: 1000,
  imagem: 2 * MB,
  principal: 20 * MB,
  manifesto: MB,
});

export const SHN_MESSAGES = Object.freeze({
  outroArquivo: 'Este arquivo não é um .shn do Aprendendo Palavras.',
  versaoNova:
    'Este arquivo .shn foi salvo por uma versão mais nova do app. Atualize a página e abra de novo.',
  corrompido: 'O arquivo .shn está incompleto ou corrompido.',
  manifesto: 'A lista de arquivos do .shn está ausente ou corrompida.',
  arquivoAMais: 'O .shn tem um arquivo que não deveria estar nele.',
  arquivoAMenos: 'Falta um arquivo dentro do .shn.',
  alterado: 'O .shn foi alterado fora do app e não pode ser aberto.',
  caminho: 'O .shn tem um arquivo com um caminho não permitido.',
  tipoArquivo: 'O .shn aceita só imagens PNG, JPEG e WebP.',
  imagemSemUso:
    'O .shn tem imagens que esta versão do app não sabe onde usar. Atualize a página e abra de novo.',
  grande: 'O arquivo .shn é grande demais (limite de 120 MB).',
  textoGrande: 'O texto do .shn é grande demais (limite de 20 MB).',
  imagemGrande: 'Uma imagem do .shn é grande demais (limite de 2 MB).',
  muitasImagens: 'O .shn chegou ao limite de 1.000 imagens.',
});

/** Recusa com a mensagem pronta; `motivo` é a chave de `SHN_MESSAGES`. */
export class ShnError extends Error {
  constructor(reason) {
    super(SHN_MESSAGES[reason]);
    this.name = 'ShnError';
    this.motivo = reason;
  }
}

export const failShn = (reason) => {
  throw new ShnError(reason);
};

const EXTENSIONS = new Map([
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
  ['image/webp', 'webp'],
]);
const IMAGE_PATH = /^imagens\/([0-9a-f]{64})\.(png|jpg|webp)$/;
const OTHER_TYPE = /^imagens\/[0-9a-f]{64}\./;
const UNSAFE_PATH = /(^|[\\/])\.\.([\\/]|$)|^\/|\\|^[A-Za-z]:/;
const CHECKSUM = /^[0-9a-f]{64}$/;

/** Caminho neutro de uma imagem: o nome é a soma, nunca o nome original (Decisão 100a). */
export const imagePath = (checksum, type) =>
  `imagens/${checksum}.${EXTENSIONS.get(type) ?? failShn('tipoArquivo')}`;

/** Tipo de uma imagem, pelo caminho já conferido. */
export const imageType = (path) =>
  [...EXTENSIONS].find(([, extension]) => path.endsWith(`.${extension}`))[0];

export function checkShnFileSize(size) {
  if (size > SHN_LIMITS.arquivo) failShn('grande');
}

/** Limite de um arquivo de dentro e o motivo da recusa; caminho não previsto é recusado. */
function limitOf(path) {
  if (UNSAFE_PATH.test(path)) failShn('caminho');
  if (path === MIMETYPE_PATH) return [SHN_MIMETYPE.length, 'outroArquivo'];
  if (path === MANIFEST_PATH) return [SHN_LIMITS.manifesto, 'manifesto'];
  if ([...MAIN_PATHS.values()].includes(path)) return [SHN_LIMITS.principal, 'textoGrande'];
  if (IMAGE_PATH.test(path)) return [SHN_LIMITS.imagem, 'imagemGrande'];
  return failShn(OTHER_TYPE.test(path) ? 'tipoArquivo' : 'arquivoAMais');
}

/**
 * Confere os caminhos e os tamanhos descompactados de todos os arquivos, sem os bytes: vale
 * antes de descompactar, ao ler, e antes de compactar, ao escrever.
 * @param {{caminho: string, tamanho: number}[]} entries
 * @throws {ShnError}
 */
export function checkShnEntries(entries) {
  let total = 0;
  let images = 0;
  for (const { caminho: path, tamanho: size } of entries) {
    const [limit, reason] = limitOf(path);
    if (size > limit) failShn(reason);
    if (IMAGE_PATH.test(path)) images += 1;
    total += size;
  }
  if (images > SHN_LIMITS.imagens) failShn('muitasImagens');
  if (total > SHN_LIMITS.descompactado) failShn('grande');
}

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const hasOnly = (value, keys) => Object.keys(value).every((key) => keys.includes(key));

/**
 * Monta o manifesto. `versaoConteudo` só existe no Caderno.
 * @param {{tipo: string, id: string, versaoConteudo?: number,
 *   arquivos: {caminho: string, tamanho: number, sha256: string}[]}} data
 */
export function createManifest({
  tipo: kind,
  id,
  versaoConteudo: contentVersion,
  arquivos: files,
}) {
  return {
    formato: SHN_FORMAT,
    versao: SHN_VERSION,
    tipo: kind,
    id,
    ...(contentVersion === undefined ? {} : { versaoConteudo: contentVersion }),
    arquivos: files,
  };
}

function isListedFile(file) {
  if (!isObject(file) || !hasOnly(file, ['caminho', 'tamanho', 'sha256'])) return false;
  const { caminho: path, tamanho: size, sha256: checksum } = file;
  if (typeof path !== 'string' || !Number.isSafeInteger(size) || size < 0) return false;
  if (typeof checksum !== 'string' || !CHECKSUM.test(checksum)) return false;
  const image = IMAGE_PATH.exec(path);
  return image ? image[1] === checksum : true;
}

/**
 * Lê e confere o manifesto. A versão vem antes do resto, para uma versão mais nova pedir a
 * atualização, e não parecer um arquivo corrompido.
 * @param {string} text
 * @throws {ShnError}
 */
export function parseManifest(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    failShn('manifesto');
  }
  if (!isObject(data) || data.formato !== SHN_FORMAT) failShn('manifesto');
  if (Number.isInteger(data.versao) && data.versao > SHN_VERSION) failShn('versaoNova');

  const { tipo: kind, id, versaoConteudo: contentVersion, arquivos: files } = data;
  const main = mainPath(kind);
  const validVersion =
    kind === SHN_KINDS.NOTEBOOK
      ? Number.isInteger(contentVersion) && contentVersion >= 1
      : contentVersion === undefined;
  if (
    data.versao !== SHN_VERSION ||
    !hasOnly(data, ['formato', 'versao', 'tipo', 'id', 'versaoConteudo', 'arquivos']) ||
    !main ||
    typeof id !== 'string' ||
    !id ||
    !validVersion ||
    !Array.isArray(files) ||
    !files.every(isListedFile)
  ) {
    failShn('manifesto');
  }
  const paths = files.map((file) => file.caminho);
  const others = paths.filter((path) => path !== main);
  if (
    new Set(paths).size !== paths.length ||
    others.length !== paths.length - 1 ||
    !others.every((path) => IMAGE_PATH.test(path))
  ) {
    failShn('manifesto');
  }
  return data;
}
