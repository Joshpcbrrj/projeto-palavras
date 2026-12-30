/**
 * Download dos arquivos do Caderno (fase P10, Decisão 11).
 *
 * Dois jeitos de guardar:
 * - **separados** (recomendado): o `.shn`, que é o arquivo principal (Prompt 4c), e o Caderno
 *   leve (PDF e/ou EPUB, sem a cópia dos dados);
 * - **só o Caderno**: o PDF e/ou o EPUB completos, com a cópia do JSON compactada e a soma
 *   de verificação.
 *
 * O painel (Prompt 21, Decisões 34 e 110) tem "Salvar meu Caderno" (o `.shn`) como ação
 * principal, o JSON logo abaixo, a versão para ler (PDF e EPUB leves), o Caderno completo e
 * "Baixar tudo (ZIP)", com o `.shn` e os dois leves num só. Todos usam o mesmo nome-base: o `nomeBase` recebido (o nome do arquivo
 * aberto, `downloadBaseName`, E10) ou `caderno_<título>` (`notebookBaseName`). As funções
 * recebem o Caderno e o `evento` (lição nova ou editada), para os fluxos de criar, incrementar,
 * revisar e gerenciar (Prompts 12, 13, 15, 18 e 19) as reaproveitarem.
 */

import { downloadFile } from '../core/dom.js';
import { getFflate } from '../files/compression.js';
import { notebookToShn } from '../files/shn.js';
import { SHN_MIMETYPE } from '../contracts/shn.js';
import { EPUB_MIME_TYPE } from '../epub/exporter.js';
import { generateNotebookEpubFile } from '../epub/notebook.js';
import { generateNotebookPdf } from '../pdf/notebook.js';
import { getJsPdf } from '../pdf/libs.js';
import { consumeBrokenCopyNotice, serializeNotebook } from '../study/notebook.js';
import { notebookBaseName } from '../study/notebook-content.js';
import { NOTEBOOK_MODES } from '../study/notebook-copy.js';

/** Jeitos de guardar o Caderno. */
export const SAVE_OPTIONS = Object.freeze({ SEPARATE: 'separados', NOTEBOOK_ONLY: 'so-caderno' });

/** Formatos do Caderno que podem ser baixados, além do `.shn` e do JSON. */
export const NOTEBOOK_FORMATS = Object.freeze({ PDF: 'pdf', EPUB: 'epub' });
export const SHN_FILE = 'shn';
export const JSON_FILE = 'json';

const MIME_TYPES = {
  [SHN_FILE]: SHN_MIMETYPE,
  [JSON_FILE]: 'application/json',
  [NOTEBOOK_FORMATS.PDF]: 'application/pdf',
  [NOTEBOOK_FORMATS.EPUB]: EPUB_MIME_TYPE,
};

export const NOTEBOOK_DOWNLOAD_ERROR = 'Não foi possível baixar os arquivos do Caderno.';

/** Modo do PDF e do EPUB em cada jeito de guardar. */
export const modeForOption = (option) =>
  option === SAVE_OPTIONS.NOTEBOOK_ONLY ? NOTEBOOK_MODES.FULL : NOTEBOOK_MODES.LIGHT;

/**
 * Arquivos de um jeito de guardar, na ordem dos botões: o `.shn` primeiro (só no jeito
 * separado) e depois os formatos escolhidos. Sem formato no "só o Caderno", a lista é vazia.
 * @param {{jeito: string, formatos: string[]}} choice
 * @returns {string[]} `shn`, `pdf` e/ou `epub`
 */
export function filesForOption({ option, formats }) {
  const chosen = Object.values(NOTEBOOK_FORMATS).filter((f) => formats.includes(f));
  return option === SAVE_OPTIONS.NOTEBOOK_ONLY ? chosen : [SHN_FILE, ...chosen];
}

/**
 * Caderno de uma versão para download (Prompt 11): desconta um aviso de cópia quebrada. Os
 * fluxos chamam uma vez por versão baixada e usam o resultado em todos os arquivos dela
 * (mesmo nome-base), para o JSON, o PDF e o EPUB levarem o mesmo contador.
 */
export const notebookForDownload = (notebook) => consumeBrokenCopyNotice(notebook);

/**
 * Gera um arquivo do Caderno.
 * @param {object} notebook
 * @param {string} file `shn`, `json`, `pdf` ou `epub`
 * @param {object} [options]
 * @param {string} [options.jeito] jeito de guardar (define o modo do PDF e do EPUB)
 * @param {string} [options.nomeBase] nome dos arquivos, sem a extensão (padrão:
 *   `caderno_<título>`, `notebookBaseName`)
 * @param {Date} [options.hoje] data da identificação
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
    nomeBase: baseName = notebookBaseName(notebook),
    hoje: today = new Date(),
    idiomaInterface: uiLanguage,
    evento: event,
    loadJsPdf = getJsPdf,
    loadZip = getFflate,
  } = {}
) {
  const name = `${baseName}.${file}`;
  const type = MIME_TYPES[file];
  if (file === SHN_FILE) {
    return {
      nome: name,
      tipo: type,
      bytes: await notebookToShn(notebook, await loadZip()),
      notices: [],
    };
  }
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
 * Gera o ZIP com todos os arquivos do jeito escolhido, com o mesmo nome-base. Todos já são
 * compactados e entram sem nova compressão.
 *
 * Falhas (P7): se o PDF ou o EPUB falhar, o ZIP sai com os arquivos que deram certo e
 * `faltaram` diz quais ficaram de fora. No jeito separado, o `.shn` sempre vai: uma falha
 * nele (Caderno acima do limite) recusa o ZIP inteiro, como recusaria o `.shn` sozinho. Se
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
      if (file === SHN_FILE) throw error;
      missing.push({ arquivo: file, erro: error });
    }
  }
  if (!generated.length) throw missing[0].erro;
  const inputs = Object.fromEntries(
    generated.map((g) => [g.nome, [g.bytes, { level: 0, mtime: today }]])
  );
  return {
    nome: `${options.nomeBase || notebookBaseName(notebook)}.zip`,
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
