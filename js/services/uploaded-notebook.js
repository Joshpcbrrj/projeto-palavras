/**
 * Leitura do Caderno enviado para incrementar (fase P5c).
 *
 * A pessoa envia o JSON, o PDF ou o EPUB do Caderno (um ou mais arquivos do mesmo Caderno).
 * Cada arquivo é validado pelos importadores antes de qualquer alteração: arquivo de outra
 * versão é recusado com a mensagem de versão, e arquivo que não é um Caderno é recusado.
 * Os arquivos do mesmo `id` se juntam como na tela Revisar (`registerOpenNotebook`):
 *
 * - JSON ou Caderno completo íntegro: pronto para receber a lição nova; o completo enviado
 *   sem o JSON leva o aviso da Decisão 11, com a oferta de passar para o JSON separado.
 * - Caderno leve sozinho: aguarda o JSON correspondente, com a oferta de refazer o JSON a
 *   partir das lições (Prompt 11).
 * - Cópia quebrada sozinha: o tratamento do Prompt 11 (aviso, pedir o JSON ou refazer); com
 *   os dados do mesmo `id`, o Caderno ganha o registro da quebra.
 *
 * - Duas cópias diferentes da mesma versão (Estabilização 09, Decisão 88): recusadas, com a
 *   orientação de comparar em "Cadernos abertos"; nenhuma cópia é descartada em silêncio.
 *
 * O arquivo enviado nunca é alterado: o incremento gera uma versão nova para download.
 */

import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { NOTEBOOK_FILES } from '../files/importer.js';
import { readFile } from '../pdf/importer.js';
import { hasNotebookData } from '../study/notebook-file-types.js';
import { NOTEBOOK_FORMAT, NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../study/open-notebooks.js';

/** Situações do envio. */
export const UPLOAD_STATES = Object.freeze({
  EMPTY: 'vazio',
  READY: 'pronto',
  WAITING: 'aguardando',
  MANY: 'varios',
  CONFLICT: 'conflito',
});

export const UPLOAD_MESSAGES = Object.freeze({
  varios: 'Envie os arquivos de um só Caderno.',
  conflito:
    'Há duas cópias diferentes deste Caderno na versão {n}. Compare as cópias em "Cadernos abertos", na tela Revisar, e envie o Caderno combinado.',
});

/**
 * Lê arquivos de Caderno, sem registrar nenhum. Um arquivo recusado não impede os outros.
 * @param {File[]} files
 * @param {{readPdf?: Function, readEpub?: Function}} [readers] injetáveis para testes
 * @returns {Promise<{inputs: {material: object, file: File}[], errors: string[]}>}
 */
export async function readNotebookFiles(
  files,
  { readPdf = readFile, readEpub = readEpubFile } = {}
) {
  const inputs = [];
  const errors = [];
  for (const file of files) {
    try {
      const materials = await (isEpubFile(file) ? readEpub : readPdf)(file);
      const notebooks = materials.filter((e) => e.formato === NOTEBOOK_FORMAT);
      if (!notebooks.length) throw new Error(NOTEBOOK_MESSAGES.outroArquivo);
      inputs.push(...notebooks.map((material) => ({ material, file })));
    } catch (error) {
      errors.push(error.message || NOTEBOOK_MESSAGES.outroArquivo);
    }
  }
  return { inputs, errors };
}

/**
 * Lê os arquivos enviados e junta os do mesmo Caderno ao estado anterior (a pessoa pode
 * enviar o leve e depois o JSON).
 * @param {File[]} files
 * @param {object} [options]
 * @param {{cadernos: object[], leves: object[]}} [options.estado] envio anterior
 * @param {Function} [options.lerPdf] leitor de PDF e JSON (injetável para testes)
 * @param {Function} [options.lerEpub] leitor de EPUB (injetável para testes)
 * @param {Date} [options.hoje] data do registro da cópia quebrada
 * @returns {Promise<{estado: {cadernos: object[], leves: object[]}, erros: string[]}>}
 */
export async function readUploadedNotebook(
  files,
  { state = emptyOpenNotebooksState(), hoje: today = new Date(), ...readers } = {}
) {
  const { inputs, errors } = await readNotebookFiles(files, readers);
  let current = state;
  for (const { material, file } of inputs) {
    // Sem os dados, o arquivo fica guardado para refazer o JSON a partir das lições.
    current = registerOpenNotebook(
      current,
      material.caderno ? material : { ...material, originalFile: file },
      { hoje: today }
    );
  }
  return { state: current, errors };
}

/**
 * Situação do envio: pronto (um Caderno com os dados), aguardando o JSON (leve ou quebrado
 * sozinho), vários Cadernos diferentes, duas cópias diferentes da mesma versão (`versao`) ou
 * nada enviado.
 * @param {{cadernos: object[], leves: object[]}} state
 * @returns {{situacao: string, aberto?: object, leve?: object, completo?: boolean,
 *   quebrado?: boolean, versao?: number}}
 */
export function uploadState({ notebooks, lightOnes }) {
  const ids = new Set([...notebooks, ...lightOnes].map((c) => c.id));
  if (ids.size > 1) return { state: UPLOAD_STATES.MANY };
  if (notebooks.length) {
    const [openEntry] = notebooks;
    if (openEntry.conflict) {
      return { state: UPLOAD_STATES.CONFLICT, versao: openEntry.conflict.a.versaoConteudo };
    }
    return {
      state: UPLOAD_STATES.READY,
      openEntry,
      // Caderno completo enviado sem o JSON: o aviso da Decisão 11.
      completo: !hasNotebookData(openEntry.arquivos),
    };
  }
  if (lightOnes.length) {
    const light = lightOnes.find((l) => l.arquivo === NOTEBOOK_FILES.BROKEN) || lightOnes[0];
    return {
      state: UPLOAD_STATES.WAITING,
      leve: light,
      quebrado: light.arquivo === NOTEBOOK_FILES.BROKEN,
    };
  }
  return { state: UPLOAD_STATES.EMPTY };
}
