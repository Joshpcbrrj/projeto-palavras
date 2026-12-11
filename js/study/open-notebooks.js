/**
 * Cadernos abertos na tela Revisar (fase P10): junta os arquivos do mesmo Caderno.
 *
 * O JSON é o arquivo principal. Um Caderno completo também traz os dados; um Caderno leve
 * só traz a identificação e fica "aguardando o JSON" até o JSON do mesmo `id` ser aberto,
 * em qualquer ordem. Os arquivos do mesmo Caderno ficam registrados em `arquivos`, para
 * comparar as versões (`versaoConteudo`) de cada um e avisar qual é o mais recente.
 *
 * Um arquivo com a cópia do JSON quebrada (Prompt 11) espera como o leve. Quando ele e os
 * dados do mesmo `id` se encontram, em qualquer ordem, o Caderno ganha o registro da quebra
 * (`recordBrokenCopy`). Um Caderno completo íntegro aberto sem arquivo quebrado
 * encerra o aviso (`dismissBrokenCopyNotice`).
 *
 * Funções puras: nenhuma altera o estado recebido. Nada é salvo no navegador.
 */

import { consumeBrokenCopyNotice, dismissBrokenCopyNotice, recordBrokenCopy } from './notebook.js';
import {
  todayReviewsMessage,
  longestStreak,
  currentStreak,
  notebookStatus,
} from './notebook-study.js';
import { reviewLessons } from './review-mode.js';

/** Valores de `arquivo` usados aqui (os mesmos de `NOTEBOOK_FILES` do importador). */
const BROKEN = 'quebrado';
const FULL = 'completo';

/** Estado inicial: Cadernos com dados e Cadernos leves (ou quebrados) aguardando o JSON. */
export const emptyOpenNotebooksState = () => ({ notebooks: [], lightOnes: [] });

/** Resumo de um arquivo aberto do Caderno. */
function fileSummary(input) {
  return {
    fileName: input.fileName,
    arquivo: input.arquivo,
    ...(input.motivo ? { motivo: input.motivo } : {}),
    versaoConteudo: input.caderno
      ? input.caderno.versaoConteudo
      : input.identificacao.versaoConteudo,
  };
}

/** Junta listas de arquivos; o mesmo nome de arquivo aberto de novo substitui o anterior. */
function joinFiles(...lists) {
  const byName = new Map();
  for (const file of lists.flat()) {
    byName.delete(file.fileName);
    byName.set(file.fileName, file);
  }
  return [...byName.values()];
}

/** Algum dos arquivos é uma cópia quebrada. */
const hasBroken = (files) => files.some((a) => a.arquivo === BROKEN);

/**
 * Registra um Caderno aberto (entrada de `notebookEntry`) e devolve o estado novo.
 * - Caderno leve ou quebrado com o Caderno já aberto: entra na lista de arquivos dele; o
 *   quebrado também grava o registro da quebra no Caderno.
 * - Caderno leve ou quebrado sem o Caderno: fica aguardando o JSON.
 * - JSON ou Caderno completo: passa a ser o Caderno mostrado (abrir o mesmo `id` de novo
 *   substitui o anterior, como antes) e recolhe os arquivos que aguardavam por ele. Se o
 *   Caderno já mostrado tiver versão mais nova, ele continua sendo o mostrado, e o arquivo
 *   novo só entra na lista de arquivos (o aviso de versões diz qual é o mais recente). Com
 *   um arquivo quebrado entre os do Caderno, grava o registro da quebra; sem nenhum, um
 *   Caderno completo íntegro encerra o aviso da quebra anterior.
 * @param {{cadernos: object[], leves: object[]}} state
 * @param {object} input
 * @param {{hoje?: Date}} [options] data do registro da quebra
 */
export function registerOpenNotebook(state, input, { hoje: today = new Date() } = {}) {
  const { notebooks, lightOnes } = state;
  if (!input.caderno) {
    const openEntry = notebooks.find((c) => c.id === input.id);
    if (openEntry) {
      const updated = {
        ...openEntry,
        ...(input.arquivo === BROKEN
          ? { caderno: recordBrokenCopy(openEntry.caderno, { hoje: today }) }
          : {}),
        arquivos: joinFiles(openEntry.arquivos, fileSummary(input)),
      };
      return { notebooks: notebooks.map((c) => (c === openEntry ? updated : c)), lightOnes };
    }
    const others = lightOnes.filter((l) => !(l.id === input.id && l.fileName === input.fileName));
    return { notebooks, lightOnes: [...others, input] };
  }

  const previous = notebooks.find((c) => c.id === input.id);
  const waiting = lightOnes.filter((l) => l.id === input.id);
  const newest =
    previous && previous.caderno.versaoConteudo > input.caderno.versaoConteudo ? previous : input;
  const files = joinFiles(previous?.arquivos || [], waiting.map(fileSummary), fileSummary(input));
  let { caderno: notebook } = newest;
  if (hasBroken(files)) notebook = recordBrokenCopy(notebook, { hoje: today });
  else if (input.arquivo === FULL) notebook = dismissBrokenCopyNotice(notebook);
  return {
    notebooks: [
      ...notebooks.filter((c) => c.id !== input.id),
      { ...newest, caderno: notebook, arquivos: files },
    ],
    lightOnes: lightOnes.filter((l) => l.id !== input.id),
  };
}

/**
 * Versões diferentes entre os arquivos abertos do mesmo Caderno (Prompt 10).
 * @param {{arquivos: object[]}} openEntry Caderno registrado
 * @returns {null | {mostRecent: object, withoutData: boolean}} `mostRecent` é o arquivo de
 *   maior `versaoConteudo`; `withoutData` diz que ele é um Caderno leve ou quebrado (o JSON
 *   daquela versão não está aberto). Sem diferença de versão, `null`.
 */
export function compareVersions(openEntry) {
  const versions = new Set(openEntry.arquivos.map((a) => a.versaoConteudo));
  if (versions.size < 2) return null;
  const largest = Math.max(...versions);
  const recent = openEntry.arquivos.filter((a) => a.versaoConteudo === largest);
  // Na mesma versão, vale um arquivo com os dados (JSON ou completo) antes do leve ou do
  // quebrado, que não trazem os dados.
  const withoutData = (a) => a.arquivo === 'leve' || a.arquivo === BROKEN;
  const mostRecent = recent.find((a) => !withoutData(a)) || recent[0];
  return { mostRecent, withoutData: withoutData(mostRecent) };
}

/**
 * Dados do card de um Caderno aberto, calculados com a data de hoje e não com a data em que
 * o arquivo foi gerado: lições, a revisão mais próxima, as revisões de hoje, a sequência, o
 * recorde e o status.
 * @param {object} notebook
 * @param {{hoje?: Date}} [options]
 */
export function openNotebookSummary(notebook, { hoje: today = new Date() } = {}) {
  return {
    licoes: notebook.sessoes.length,
    // Só as lições que entram na revisão (E01); no Caderno de recordação, nenhuma.
    nextReview: reviewLessons(notebook)
      .map((s) => s.dataRevisao)
      .sort()[0],
    todayReviews: todayReviewsMessage(notebook, { hoje: today }),
    streak: currentStreak(notebook, { hoje: today }),
    longest: longestStreak(notebook),
    status: notebookStatus(notebook, { hoje: today }),
  };
}

/**
 * Versão para download de um Caderno aberto (Prompt 11): o mesmo momento (nome-base) a cada
 * arquivo e o mesmo Caderno, com um aviso de cópia quebrada descontado uma vez por versão.
 * Se o Caderno aberto mudar (outro arquivo do mesmo id ou uma edição), a versão é preparada
 * de novo, com o mesmo momento.
 * @param {Map<string, object>} moments versões já preparadas, por id do Caderno
 * @param {{id: string, caderno: object}} openEntry
 * @param {{hoje?: Date}} [options] momento do primeiro download
 * @returns {{momentos: Map<string, object>, versao: {hoje: Date, origem: object, caderno: object}}}
 */
export function downloadVersion(moments, openEntry, { hoje: today = new Date() } = {}) {
  const previous = moments.get(openEntry.id);
  if (previous?.origin === openEntry.caderno) return { moments, versao: previous };
  const version = {
    hoje: previous?.hoje || today,
    origin: openEntry.caderno,
    caderno: consumeBrokenCopyNotice(openEntry.caderno),
  };
  return { moments: new Map(moments).set(openEntry.id, version), versao: version };
}

/** Nome do JSON refeito a partir das lições: o nome do arquivo aberto, com `.json`. */
export const rebuiltJsonName = (fileName) => `${fileName.replace(/\.[^.]+$/, '')}.json`;
