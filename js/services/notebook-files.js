/**
 * Download dos arquivos do Caderno (fase P10, Decisão 11).
 *
 * Dois jeitos de guardar:
 * - **separados** (recomendado): o JSON, que é o arquivo principal, e o Caderno leve (PDF
 *   e/ou EPUB, sem a cópia dos dados);
 * - **só o Caderno**: o PDF e/ou o EPUB completos, com a cópia do JSON compactada e a soma
 *   de verificação.
 *
 * Duas formas de baixar, sempre: "Baixar tudo (ZIP)", com todos os arquivos do jeito escolhido
 * num só, e um botão por arquivo. Todos usam o mesmo nome-base (`nomeBaseCaderno`). As funções
 * recebem o Caderno e o `evento` (lição nova ou editada), para os fluxos de criar, incrementar,
 * revisar e gerenciar (Prompts 12, 13, 15, 18 e 19) as reaproveitarem.
 */

import { downloadFile } from '../core/dom.js';
import { getFflate } from '../epub/libs.js';
import { EPUB_MIME_TYPE } from '../epub/exporter.js';
import { generateNotebookEpubFile } from '../epub/notebook.js';
import { generateNotebookPdf } from '../pdf/notebook.js';
import { getJsPdf } from '../pdf/libs.js';
import { consumeBrokenCopyNotice, serializeNotebook } from '../study/notebook.js';
import { notebookBaseName } from '../study/notebook-content.js';
import { NOTEBOOK_MODES } from '../study/notebook-copy.js';

/** Jeitos de guardar o Caderno. */
export const SAVE_OPTIONS = Object.freeze({ SEPARADOS: 'separados', SO_CADERNO: 'so-caderno' });

/** Formatos do Caderno que podem ser baixados, além do JSON. */
export const NOTEBOOK_FORMATS = Object.freeze({ PDF: 'pdf', EPUB: 'epub' });
export const JSON_FILE = 'json';

const TIPOS_MIME = {
  [JSON_FILE]: 'application/json',
  [NOTEBOOK_FORMATS.PDF]: 'application/pdf',
  [NOTEBOOK_FORMATS.EPUB]: EPUB_MIME_TYPE,
};

export const NOTEBOOK_DOWNLOAD_ERROR = 'Não foi possível baixar os arquivos do Caderno.';

/** Modo do PDF e do EPUB em cada jeito de guardar. */
export const modeForOption = (jeito) =>
  jeito === SAVE_OPTIONS.SO_CADERNO ? NOTEBOOK_MODES.COMPLETO : NOTEBOOK_MODES.LEVE;

/**
 * Arquivos de um jeito de guardar, na ordem dos botões: o JSON primeiro (só no jeito
 * separado) e depois os formatos escolhidos. Sem formato no "só o Caderno", a lista é vazia.
 * @param {{jeito: string, formatos: string[]}} escolha
 * @returns {string[]} `json`, `pdf` e/ou `epub`
 */
export function filesForOption({ jeito, formatos }) {
  const escolhidos = Object.values(NOTEBOOK_FORMATS).filter((f) => formatos.includes(f));
  return jeito === SAVE_OPTIONS.SO_CADERNO ? escolhidos : [JSON_FILE, ...escolhidos];
}

/**
 * Botões de arquivo de uma escolha: o JSON puro sempre tem botão próprio (Decisão 21h),
 * nos dois jeitos; depois vêm os formatos escolhidos. No "só o Caderno", o ZIP
 * (`arquivosDoJeito`) continua sem o JSON.
 * @param {{jeito: string, formatos: string[]}} escolha
 * @returns {string[]} `json` e, se escolhidos, `pdf` e `epub`
 */
export const buttonsForOption = ({ formatos }) =>
  filesForOption({ jeito: SAVE_OPTIONS.SEPARADOS, formatos });

/**
 * Caderno de uma versão para download (Prompt 11): desconta um aviso de cópia quebrada. Os
 * fluxos chamam uma vez por versão baixada e usam o resultado em todos os arquivos dela
 * (mesmo nome-base), para o JSON, o PDF e o EPUB levarem o mesmo contador.
 */
export const notebookForDownload = (caderno) => consumeBrokenCopyNotice(caderno);

/** O aviso de baixar separados aparece sempre que a escolha é só o Caderno. */
export const needsSeparateFilesNotice = (jeito) => jeito === SAVE_OPTIONS.SO_CADERNO;

/**
 * Gera um arquivo do Caderno.
 * @param {object} caderno
 * @param {string} arquivo `json`, `pdf` ou `epub`
 * @param {object} [opcoes]
 * @param {string} [opcoes.jeito] jeito de guardar (define o modo do PDF e do EPUB)
 * @param {Date} [opcoes.hoje] data do nome-base e da identificação
 * @param {string} [opcoes.idiomaInterface]
 * @param {string} [opcoes.evento] lição nova ou editada, para o aviso de pendentes
 * @param {Function} [opcoes.carregarJsPDF] injetável para testes
 * @param {Function} [opcoes.carregarZip] injetável para testes
 * @returns {Promise<{nome: string, bytes: Uint8Array, tipo: string, avisos: string[]}>}
 */
export async function generateNotebookFile(
  caderno,
  arquivo,
  {
    jeito = SAVE_OPTIONS.SEPARADOS,
    hoje = new Date(),
    idiomaInterface,
    evento,
    carregarJsPDF = getJsPdf,
    carregarZip = getFflate,
  } = {}
) {
  const nome = `${notebookBaseName(caderno, hoje)}.${arquivo}`;
  const tipo = TIPOS_MIME[arquivo];
  if (arquivo === JSON_FILE) {
    return { nome, tipo, bytes: new TextEncoder().encode(serializeNotebook(caderno)), avisos: [] };
  }
  const opcoes = { modo: modeForOption(jeito), hoje, idiomaInterface, evento, carregarZip };
  if (arquivo === NOTEBOOK_FORMATS.PDF) {
    const { bytes, avisos } = await generateNotebookPdf(caderno, { ...opcoes, carregarJsPDF });
    return { nome, tipo, bytes, avisos };
  }
  if (arquivo === NOTEBOOK_FORMATS.EPUB) {
    const { bytes, avisos } = await generateNotebookEpubFile(caderno, opcoes);
    return { nome, tipo, bytes, avisos };
  }
  throw new Error(`Arquivo do Caderno desconhecido: ${arquivo}`);
}

/** Aviso de um formato que falhou e ficou fora do ZIP (P7). */
export const ZIP_MISSING_NOTICE = 'O {formato} não pôde ser gerado e ficou fora do ZIP.';

/** Texto do aviso de um formato que ficou fora do ZIP (`pdf` → "O PDF …"). */
export const zipMissingNotice = (arquivo) =>
  ZIP_MISSING_NOTICE.replace('{formato}', arquivo.toUpperCase());

/**
 * Gera o ZIP com todos os arquivos do jeito escolhido, com o mesmo nome-base. O PDF e o EPUB
 * já são compactados e entram sem nova compressão; o JSON é compactado.
 *
 * Falhas (P7): se o PDF ou o EPUB falhar, o ZIP sai com os arquivos que deram certo e
 * `faltaram` diz quais ficaram de fora. No jeito separado, o JSON sempre vai: uma falha
 * nele (Caderno acima do limite) recusa o ZIP inteiro, como recusaria o JSON sozinho. Se
 * nenhum arquivo der certo, o erro do primeiro é repassado.
 * @param {object} caderno
 * @param {{jeito: string, formatos: string[]}} escolha
 * @param {object} [opcoes] as mesmas de `gerarArquivoCaderno`
 * @returns {Promise<{nome: string, bytes: Uint8Array, tipo: string, avisos: string[],
 *   arquivos: string[], faltaram: {arquivo: string, erro: Error}[]}>}
 */
export async function generateNotebookZip(caderno, escolha, opcoes = {}) {
  const hoje = opcoes.hoje || new Date();
  const lista = filesForOption(escolha);
  if (!lista.length) throw new Error('Escolha pelo menos um formato do Caderno.');
  const carregarZip = opcoes.carregarZip || getFflate;
  const { zipSync } = await carregarZip();
  const gerados = [];
  const faltaram = [];
  for (const arquivo of lista) {
    try {
      gerados.push(
        await generateNotebookFile(caderno, arquivo, {
          ...opcoes,
          carregarZip,
          jeito: escolha.jeito,
          hoje,
        })
      );
    } catch (erro) {
      if (arquivo === JSON_FILE) throw erro;
      faltaram.push({ arquivo, erro });
    }
  }
  if (!gerados.length) throw faltaram[0].erro;
  const entradas = Object.fromEntries(
    gerados.map((g) => [
      g.nome,
      [g.bytes, { level: g.tipo === TIPOS_MIME.json ? 6 : 0, mtime: hoje }],
    ])
  );
  return {
    nome: `${notebookBaseName(caderno, hoje)}.zip`,
    tipo: 'application/zip',
    bytes: zipSync(entradas),
    avisos: [...new Set(gerados.flatMap((g) => g.avisos))],
    arquivos: gerados.map((g) => g.nome),
    faltaram,
  };
}

function entregar(gerado, baixar) {
  try {
    baixar(new Blob([gerado.bytes], { type: gerado.tipo }), gerado.nome);
  } catch (erro) {
    throw new Error(NOTEBOOK_DOWNLOAD_ERROR, { cause: erro });
  }
  return gerado;
}

/**
 * Gera e baixa um arquivo do Caderno (botão por arquivo).
 * @returns {Promise<{nome: string, avisos: string[]}>}
 */
export async function downloadNotebookFile(
  caderno,
  arquivo,
  { baixar = downloadFile, ...opcoes } = {}
) {
  const { nome, avisos } = entregar(await generateNotebookFile(caderno, arquivo, opcoes), baixar);
  return { nome, avisos };
}

/**
 * Gera e baixa o ZIP com todos os arquivos do jeito escolhido ("Baixar tudo").
 * @returns {Promise<{nome: string, avisos: string[], arquivos: string[],
 *   faltaram: {arquivo: string, erro: Error}[]}>}
 */
export async function downloadNotebookZip(
  caderno,
  escolha,
  { baixar = downloadFile, ...opcoes } = {}
) {
  const { nome, avisos, arquivos, faltaram } = entregar(
    await generateNotebookZip(caderno, escolha, opcoes),
    baixar
  );
  return { nome, avisos, arquivos, faltaram };
}
