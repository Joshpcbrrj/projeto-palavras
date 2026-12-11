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
 * num só, e um botão por arquivo. Todos usam o mesmo nome-base (`notebookBaseName`). As funções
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
export const SAVE_OPTIONS = Object.freeze({ SEPARATE: 'separados', NOTEBOOK_ONLY: 'so-caderno' });

/** Formatos do Caderno que podem ser baixados, além do JSON. */
export const NOTEBOOK_FORMATS = Object.freeze({ PDF: 'pdf', EPUB: 'epub' });
export const JSON_FILE = 'json';

const MIME_TYPES = {
  [JSON_FILE]: 'application/json',
  [NOTEBOOK_FORMATS.PDF]: 'application/pdf',
  [NOTEBOOK_FORMATS.EPUB]: EPUB_MIME_TYPE,
};

export const NOTEBOOK_DOWNLOAD_ERROR = 'Não foi possível baixar os arquivos do Caderno.';

/** Modo do PDF e do EPUB em cada jeito de guardar. */
export const modeForOption = (option) =>
  option === SAVE_OPTIONS.NOTEBOOK_ONLY ? NOTEBOOK_MODES.FULL : NOTEBOOK_MODES.LIGHT;

/**
 * Arquivos de um jeito de guardar, na ordem dos botões: o JSON primeiro (só no jeito
 * separado) e depois os formatos escolhidos. Sem formato no "só o Caderno", a lista é vazia.
 * @param {{jeito: string, formatos: string[]}} choice
 * @returns {string[]} `json`, `pdf` e/ou `epub`
 */
export function filesForOption({ option, formats }) {
  const chosen = Object.values(NOTEBOOK_FORMATS).filter((f) => formats.includes(f));
  return option === SAVE_OPTIONS.NOTEBOOK_ONLY ? chosen : [JSON_FILE, ...chosen];
}

/**
 * Botões de arquivo de uma escolha: o JSON puro sempre tem botão próprio (Decisão 21h),
 * nos dois jeitos; depois vêm os formatos escolhidos. No "só o Caderno", o ZIP
 * (`filesForOption`) continua sem o JSON.
 * @param {{jeito: string, formatos: string[]}} choice
 * @returns {string[]} `json` e, se escolhidos, `pdf` e `epub`
 */
export const buttonsForOption = ({ formats }) =>
  filesForOption({ option: SAVE_OPTIONS.SEPARATE, formats });

/**
 * Caderno de uma versão para download (Prompt 11): desconta um aviso de cópia quebrada. Os
 * fluxos chamam uma vez por versão baixada e usam o resultado em todos os arquivos dela
 * (mesmo nome-base), para o JSON, o PDF e o EPUB levarem o mesmo contador.
 */
export const notebookForDownload = (notebook) => consumeBrokenCopyNotice(notebook);

/** O aviso de baixar separados aparece sempre que a escolha é só o Caderno. */
export const needsSeparateFilesNotice = (option) => option === SAVE_OPTIONS.NOTEBOOK_ONLY;

/**
 * Gera um arquivo do Caderno.
 * @param {object} notebook
 * @param {string} file `json`, `pdf` ou `epub`
 * @param {object} [options]
 * @param {string} [options.jeito] jeito de guardar (define o modo do PDF e do EPUB)
 * @param {Date} [options.hoje] data do nome-base e da identificação
 * @param {string} [options.idiomaInterface]
 * @param {string} [options.evento] lição nova ou editada, para o aviso de pendentes
 * @param {Function} [options.carregarJsPDF] injetável para testes
 * @param {Function} [options.carregarZip] injetável para testes
 * @returns {Promise<{nome: string, bytes: Uint8Array, tipo: string, avisos: string[]}>}
 */
export async function generateNotebookFile(
  notebook,
  file,
  {
    option = SAVE_OPTIONS.SEPARATE,
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    loadJsPdf = getJsPdf,
    loadZip = getFflate,
  } = {}
) {
  const name = `${notebookBaseName(notebook, today)}.${file}`;
  const type = MIME_TYPES[file];
  if (file === JSON_FILE) {
    return {
      nome: name,
      tipo: type,
      bytes: new TextEncoder().encode(serializeNotebook(notebook)),
      notices: [],
    };
  }
  const options = {
    modo: modeForOption(option),
    hoje: today,
    idiomaInterface: uiLanguage,
    evento: event,
    loadZip,
  };
  if (file === NOTEBOOK_FORMATS.PDF) {
    const { bytes, notices } = await generateNotebookPdf(notebook, { ...options, loadJsPdf });
    return { nome: name, tipo: type, bytes, notices };
  }
  if (file === NOTEBOOK_FORMATS.EPUB) {
    const { bytes, notices } = await generateNotebookEpubFile(notebook, options);
    return { nome: name, tipo: type, bytes, notices };
  }
  throw new Error(`Arquivo do Caderno desconhecido: ${file}`);
}

/** Aviso de um formato que falhou e ficou fora do ZIP (P7). */
export const ZIP_MISSING_NOTICE = 'O {formato} não pôde ser gerado e ficou fora do ZIP.';

/** Texto do aviso de um formato que ficou fora do ZIP (`pdf` → "O PDF …"). */
export const zipMissingNotice = (file) =>
  ZIP_MISSING_NOTICE.replace('{formato}', file.toUpperCase());

/**
 * Gera o ZIP com todos os arquivos do jeito escolhido, com o mesmo nome-base. O PDF e o EPUB
 * já são compactados e entram sem nova compressão; o JSON é compactado.
 *
 * Falhas (P7): se o PDF ou o EPUB falhar, o ZIP sai com os arquivos que deram certo e
 * `faltaram` diz quais ficaram de fora. No jeito separado, o JSON sempre vai: uma falha
 * nele (Caderno acima do limite) recusa o ZIP inteiro, como recusaria o JSON sozinho. Se
 * nenhum arquivo der certo, o erro do primeiro é repassado.
 * @param {object} notebook
 * @param {{jeito: string, formatos: string[]}} choice
 * @param {object} [options] as mesmas de `generateNotebookFile`
 * @returns {Promise<{nome: string, bytes: Uint8Array, tipo: string, avisos: string[],
 *   arquivos: string[], faltaram: {arquivo: string, erro: Error}[]}>}
 */
export async function generateNotebookZip(notebook, choice, options = {}) {
  const today = options.hoje || new Date();
  const list = filesForOption(choice);
  if (!list.length) throw new Error('Escolha pelo menos um formato do Caderno.');
  const loadZip = options.loadZip || getFflate;
  const { zipSync } = await loadZip();
  const generated = [];
  const missing = [];
  for (const file of list) {
    try {
      generated.push(
        await generateNotebookFile(notebook, file, {
          ...options,
          loadZip,
          option: choice.option,
          hoje: today,
        })
      );
    } catch (error) {
      if (file === JSON_FILE) throw error;
      missing.push({ arquivo: file, erro: error });
    }
  }
  if (!generated.length) throw missing[0].erro;
  const inputs = Object.fromEntries(
    generated.map((g) => [
      g.nome,
      [g.bytes, { level: g.tipo === MIME_TYPES.json ? 6 : 0, mtime: today }],
    ])
  );
  return {
    nome: `${notebookBaseName(notebook, today)}.zip`,
    tipo: 'application/zip',
    bytes: zipSync(inputs),
    notices: [...new Set(generated.flatMap((g) => g.notices))],
    arquivos: generated.map((g) => g.nome),
    missing,
  };
}

function deliver(generated, download) {
  try {
    download(new Blob([generated.bytes], { type: generated.tipo }), generated.nome);
  } catch (error) {
    throw new Error(NOTEBOOK_DOWNLOAD_ERROR, { cause: error });
  }
  return generated;
}

/**
 * Gera e baixa um arquivo do Caderno (botão por arquivo).
 * @returns {Promise<{nome: string, avisos: string[]}>}
 */
export async function downloadNotebookFile(
  notebook,
  file,
  { baixar: download = downloadFile, ...options } = {}
) {
  const { nome: name, notices } = deliver(
    await generateNotebookFile(notebook, file, options),
    download
  );
  return { nome: name, notices };
}

/**
 * Gera e baixa o ZIP com todos os arquivos do jeito escolhido ("Baixar tudo").
 * @returns {Promise<{nome: string, avisos: string[], arquivos: string[],
 *   faltaram: {arquivo: string, erro: Error}[]}>}
 */
export async function downloadNotebookZip(
  notebook,
  choice,
  { baixar: download = downloadFile, ...options } = {}
) {
  const {
    nome: name,
    notices,
    arquivos: files,
    missing,
  } = deliver(await generateNotebookZip(notebook, choice, options), download);
  return { nome: name, notices, arquivos: files, missing };
}
