/**
 * Cadernos abertos na tela Revisar (fase P10): junta os arquivos do mesmo Caderno.
 *
 * O `.shn` e o JSON trazem o Caderno. Um Caderno completo também traz os dados; um Caderno leve
 * só traz a identificação e fica aguardando até o `.shn` ou o JSON do mesmo `id` ser aberto,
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

import { NOTEBOOK_TYPE_CATALOG, NOTEBOOK_TYPES, TYPES } from '../config.js';
import { splitForReading } from '../text/extract.js';
import { refreshLinks } from './internal-links.js';
import { SIDES, sameNotebookData } from './notebook-conflicts.js';
import { ITEM_LEVELS, setItemLevel, setTextMarks } from './notebook-manage.js';
import { isMixed, notebookType } from './notebook-types.js';
import { inReview } from './review-mode.js';
import { newNotebookVersion } from './lesson-review.js';
import { consumeBrokenCopyNotice, dismissBrokenCopyNotice, recordBrokenCopy } from './notebook.js';
import { notebookBaseName } from './notebook-content.js';
import { appendWrittenLesson } from './written-lesson.js';
import { SAVE_CONTEXTS, SAVE_STATES, saveStatus } from './save-status.js';
import { editNotebookInfo, turnMixed } from './notebook-type-change.js';
import {
  todayReviewsMessage,
  longestStreak,
  currentStreak,
  notebookStatus,
  reviewSummary,
} from './notebook-study.js';

/** Valores de `arquivo` usados aqui (os mesmos de `NOTEBOOK_FILES` do importador). */
const BROKEN = 'quebrado';
const FULL = 'completo';
const SHN_FILE = 'shn';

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

/** Dados de cada arquivo aberto com os dados, pelo nome (o mesmo nome substitui o anterior). */
const withCopy = (copies, input) => ({ ...copies, [input.fileName]: input.caderno });

/**
 * Os dados do arquivo mostrado no card (o JSON ou o completo de onde veio o Caderno); no
 * conflito, os do arquivo de A, mesmo que B tenha o mesmo nome.
 */
const shownData = (openEntry) =>
  openEntry.conflict?.a.caderno ?? openEntry.copies?.[openEntry.fileName] ?? openEntry.caderno;

/**
 * O arquivo é uma cópia diferente do Caderno mostrado, na mesma versão do arquivo dele: nem
 * igual ao arquivo de onde ele veio, nem igual ao Caderno de agora (com as edições pendentes).
 */
const divergentCopy = (openEntry, input) => {
  const file = shownData(openEntry);
  return (
    input.caderno.versaoConteudo === file.versaoConteudo &&
    !sameNotebookData(input.caderno, file) &&
    !sameNotebookData(input.caderno, openEntry.caderno)
  );
};

/** Lado do conflito: o arquivo, a versão e os dados dele. */
const conflictSide = (input, caderno) => ({
  fileName: input.fileName,
  arquivo: input.arquivo,
  versaoConteudo: caderno.versaoConteudo,
  caderno,
});

/**
 * Conflito entre o Caderno mostrado (A) e uma cópia diferente da mesma versão (B): o card
 * fica bloqueado até a pessoa comparar ou continuar com uma das cópias (Decisão 88). A
 * continua com as edições pendentes, e nada troca de lugar pela ordem de abertura.
 */
function conflictEntry(previous, input, waiting, today) {
  const replaced = previous.conflict?.replaced ?? {
    file: previous.arquivos.find((f) => f.fileName === input.fileName) ?? null,
    copy: previous.copies?.[input.fileName] ?? null,
  };
  const a = previous.conflict?.a ?? conflictSide(previous, shownData(previous));
  const files = joinFiles(previous.arquivos, waiting.map(fileSummary), fileSummary(input));
  return {
    ...previous,
    caderno: hasBroken(files)
      ? recordBrokenCopy(previous.caderno, { hoje: today })
      : previous.caderno,
    arquivos: files,
    copies: withCopy(previous.copies, input),
    conflict: { a, b: { ...conflictSide(input, input.caderno), entry: input }, replaced },
  };
}

/**
 * Registra um Caderno aberto (entrada de `notebookEntry`) e devolve o estado novo.
 * - Caderno leve ou quebrado com o Caderno já aberto: entra na lista de arquivos dele; o
 *   quebrado também grava o registro da quebra no Caderno.
 * - Caderno leve ou quebrado sem o Caderno: fica aguardando o JSON.
 * - JSON ou Caderno completo: passa a ser o Caderno mostrado (abrir o mesmo `id` de novo
 *   preserva edições pendentes) e recolhe os arquivos que aguardavam por ele. Se o
 *   Caderno já mostrado tiver versão mais nova, ele continua sendo o mostrado, e o arquivo
 *   novo só entra na lista de arquivos (o aviso de versões diz qual é o mais recente). Com
 *   um arquivo quebrado entre os do Caderno, grava o registro da quebra; sem nenhum, um
 *   Caderno completo íntegro encerra o aviso da quebra anterior.
 * - Cópia diferente da mesma versão (Estabilização 09): o Caderno mostrado continua o mesmo e
 *   fica em conflito com ela (`conflict`), nas duas ordens de abertura. Com o conflito aberto,
 *   outra cópia diferente passa a ser a B; um arquivo igual a uma das cópias, ou de outra
 *   versão, só entra na lista de arquivos.
 * Os dados de cada arquivo ficam em `copies`, só nesta visita, para comparar as cópias.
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
  const remaining = lightOnes.filter((l) => l.id !== input.id);
  const replace = (entry) => ({
    notebooks: notebooks.map((c) => (c === previous ? entry : c)),
    lightOnes: remaining,
  });
  if (previous?.conflict) {
    const { b } = previous.conflict;
    if (divergentCopy(previous, input) && !sameNotebookData(input.caderno, b.caderno)) {
      return replace(conflictEntry(previous, input, waiting, today));
    }
    return replace({
      ...previous,
      arquivos: joinFiles(previous.arquivos, waiting.map(fileSummary), fileSummary(input)),
      copies: withCopy(previous.copies, input),
    });
  }
  if (previous && divergentCopy(previous, input)) {
    return replace(conflictEntry(previous, input, waiting, today));
  }
  const newest =
    previous &&
    (previous.pendingDownload || previous.caderno.versaoConteudo > input.caderno.versaoConteudo)
      ? previous
      : input;
  const files = joinFiles(previous?.arquivos || [], waiting.map(fileSummary), fileSummary(input));
  let { caderno: notebook } = newest;
  if (hasBroken(files)) notebook = recordBrokenCopy(notebook, { hoje: today });
  else if (input.arquivo === FULL) notebook = dismissBrokenCopyNotice(notebook);
  return {
    notebooks: [
      ...notebooks.filter((c) => c.id !== input.id),
      {
        ...newest,
        caderno: notebook,
        arquivos: files,
        copies: withCopy(previous?.copies, input),
        // Abrir o arquivo baixado não apaga o que foi revisado na visita (Decisão 100p).
        ...(previous?.reviewedAt ? { reviewedAt: previous.reviewedAt } : {}),
      },
    ],
    lightOnes: remaining,
  };
}

/**
 * "Continuar só com A" ou "Continuar só com B" no conflito (Estabilização 09): a outra cópia
 * sai da memória desta visita, e o arquivo dela no aparelho não muda. Com A, o Caderno continua
 * como estava, com as edições pendentes; com B, ele passa a ser o arquivo B, sem as marcas de
 * edição de A.
 * @param {object} openEntry Caderno em conflito
 * @param {'a'|'b'} side
 * @param {{hoje?: Date}} [options] data do registro da quebra
 */
export function keepConflictSide(openEntry, side, { hoje: today = new Date() } = {}) {
  const { conflict, ...rest } = openEntry;
  const { a, b, replaced } = conflict;
  if (side === SIDES.A) {
    const { [b.fileName]: _dropped, ...copies } = rest.copies;
    return {
      ...rest,
      arquivos: [
        ...rest.arquivos.filter((f) => f.fileName !== b.fileName),
        ...(replaced.file ? [replaced.file] : []),
      ],
      copies: replaced.copy ? { ...copies, [b.fileName]: replaced.copy } : copies,
    };
  }
  const files = rest.arquivos.filter((f) => f.fileName !== a.fileName || a.fileName === b.fileName);
  const { [a.fileName]: _dropped, ...copies } = rest.copies;
  return {
    ...b.entry,
    caderno: hasBroken(files) ? recordBrokenCopy(b.caderno, { hoje: today }) : b.caderno,
    arquivos: files,
    copies: { ...copies, [b.fileName]: b.caderno },
  };
}

/**
 * As duas cópias para comparar: no conflito, A (o Caderno de agora) e B; entre versões
 * diferentes (comparação manual), o Caderno de agora e o arquivo escolhido.
 * @param {object} openEntry
 * @param {string} [fileName] o arquivo de outra versão (sem conflito)
 * @returns {{a: {fileName: string, versaoConteudo: number, caderno: object},
 *   b: {fileName: string, versaoConteudo: number, caderno: object}}}
 */
export function copiesToCompare(openEntry, fileName) {
  const a = {
    fileName: openEntry.fileName,
    versaoConteudo: openEntry.caderno.versaoConteudo,
    caderno: openEntry.caderno,
  };
  if (openEntry.conflict) {
    const { b } = openEntry.conflict;
    return { a, b: { fileName: b.fileName, versaoConteudo: b.versaoConteudo, caderno: b.caderno } };
  }
  const caderno = openEntry.copies[fileName];
  return { a, b: { fileName, versaoConteudo: caderno.versaoConteudo, caderno } };
}

/**
 * Arquivos de outra versão, com os dados, que dão para comparar com o Caderno mostrado
 * (comparação manual, Decisão 88). Os já combinados nesta visita ficam de fora.
 */
export function comparableFiles(openEntry) {
  if (openEntry.conflict || !openEntry.copies) return [];
  const shown = shownData(openEntry).versaoConteudo;
  const combined = new Set(openEntry.combinedFiles ?? []);
  return openEntry.arquivos.filter(
    (f) =>
      openEntry.copies[f.fileName] &&
      f.versaoConteudo !== shown &&
      f.fileName !== openEntry.fileName &&
      !combined.has(f.fileName)
  );
}

/**
 * O Caderno combinado passa a ser o Caderno aberto, em memória (Estabilização 09): o selo de
 * cópias combinadas e o aviso ao sair até o download. A versão nova sai uma vez por download,
 * a partir da base (`downloadVersion` chama `newNotebookVersion` com `origin`): a maior versão
 * das duas cópias + 1. Os arquivos abertos continuam na lista.
 * @param {object} openEntry
 * @param {object} notebook o Caderno de `mergeNotebooks`
 * @param {{base: 'a'|'b', a: object, b: object}} copies as cópias comparadas
 *   (`copiesToCompare`) e a base
 */
export function applyCombinedCopies(openEntry, notebook, { base, a, b }) {
  const {
    conflict: _conflict,
    created: _created,
    edited: _edited,
    reviewed: _reviewed,
    reviewedBefore: _before,
    lessonAdded: _added,
    notesChanged: _notes,
    renamed: _renamed,
    notebookEdited: _notebookEdited,
    previousType: _previousType,
    ...rest
  } = openEntry;
  const baseCopy = base === SIDES.A ? a : b;
  return {
    ...rest,
    fileName: baseCopy.fileName,
    caderno: notebook,
    origin: baseCopy.caderno,
    combinedFiles: [...new Set([...(rest.combinedFiles ?? []), a.fileName, b.fileName])],
    combined: true,
    pendingDownload: true,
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
 * recorde, o status e o tipo do Caderno (E03), com o nome em português (traduzido pela tela)
 * e a marca "Misto" calculada.
 * @param {object} notebook
 * @param {{hoje?: Date}} [options]
 */
export function openNotebookSummary(notebook, { hoje: today = new Date() } = {}) {
  return {
    licoes: notebook.sessoes.length,
    // A mesma regra do painel e do calendário; no Caderno de recordação, `null`.
    nextReview: reviewSummary(notebook, { hoje: today }).nextReview,
    todayReviews: todayReviewsMessage(notebook, { hoje: today }),
    streak: currentStreak(notebook, { hoje: today }),
    longest: longestStreak(notebook),
    status: notebookStatus(notebook, { hoje: today }),
    tipo: notebookType(notebook),
    typeName: NOTEBOOK_TYPE_CATALOG[notebookType(notebook)].nome,
    mixed: isMixed(notebook),
  };
}

/**
 * Versão para download de um Caderno aberto (Prompt 11): o mesmo momento (nome-base) a cada
 * arquivo e o mesmo Caderno, com um aviso de cópia quebrada descontado uma vez por versão.
 * Se o Caderno aberto mudar (outro arquivo do mesmo id ou uma edição), a versão é preparada
 * de novo: com o mesmo momento no mesmo dia e com o de agora numa aba aberta desde outro dia.
 * @param {Map<string, object>} moments versões já preparadas, por id do Caderno
 * @param {{id: string, caderno: object}} openEntry
 * Os links das notas refeitos pelo número e pelo título (E02) saem regravados com o id, e a
 * mudança conta como versão nova.
 * @param {{hoje?: Date, idioma?: string}} [options] momento do primeiro download; idioma dos
 *   títulos dos links regravados
 * @returns {{moments: Map<string, object>, versao: {hoje: Date, origin: object, caderno: object},
 *   fresh: boolean}} `fresh`: a versão acabou de ser preparada
 */
export function downloadVersion(
  moments,
  openEntry,
  { hoje: today = new Date(), idioma: language } = {}
) {
  const previous = moments.get(openEntry.id);
  if (previous?.origin === openEntry.caderno) return { moments, versao: previous, fresh: false };
  const sameDay = previous?.hoje.toDateString() === today.toDateString();
  const moment = sameDay ? previous.hoje : today;
  // Caderno revisado em memória: a versão nova sai uma vez, a partir da versão do Caderno
  // antes da primeira revisão (`newNotebookVersion`, Prompt 20). A edição já soma na própria
  // operação (Prompt 13).
  const refreshed = refreshLinks(openEntry.caderno, language);
  const origin = openEntry.origin ?? (refreshed === openEntry.caderno ? null : openEntry.caderno);
  const notebook = origin ? newNotebookVersion(refreshed, origin, { hoje: moment }) : refreshed;
  const version = {
    hoje: moment,
    origin: openEntry.caderno,
    caderno: consumeBrokenCopyNotice(notebook),
  };
  return { moments: new Map(moments).set(openEntry.id, version), versao: version, fresh: true };
}

/**
 * A versão revisada foi baixada (`.shn`, JSON ou ZIP): sem o selo e sem o aviso ao sair. O Caderno
 * criado no app deixa de ser novo: a próxima mudança gera a versão 2 (E11). `fileName`, o
 * arquivo gerado, fica só na visita, para a linha de estado (Estabilização 11).
 */
export function markDownloaded(openEntry, fileName) {
  const { created: _created, rebuilt: _rebuilt, ...entry } = openEntry;
  return {
    ...entry,
    pendingDownload: false,
    ...(fileName ? { generatedFile: fileName } : {}),
  };
}

/**
 * O Caderno aberto depois de baixar um arquivo que o guarda: ele passa a ser a versão baixada, base
 * da próxima. Assim, cada arquivo com mudanças novas sai com o próprio número, e dois arquivos
 * diferentes nunca têm a mesma versão.
 * @param {object} openEntry
 * @param {object} version o Caderno que foi para o arquivo (`downloadVersion`)
 * @param {string} [fileName] o arquivo gerado
 */
export const savedEntry = (openEntry, version, fileName) =>
  markDownloaded(
    {
      ...openEntry,
      caderno: version,
      origin: undefined,
      ...(openEntry.edited ? { editSaved: true } : {}),
    },
    fileName
  );

/**
 * A linha de estado do Caderno aberto (Estabilização 11): com mudanças só na visita, o
 * caminho para guardá-las; depois do JSON, o arquivo gerado; sem nada disso, vazia.
 * @returns {object|null} de `saveStatus`
 */
export function openNotebookSaveStatus(openEntry) {
  if (openEntry.pendingDownload) return saveStatus(SAVE_STATES.IN_VISIT);
  if (openEntry.generatedFile) {
    return saveStatus(SAVE_STATES.GENERATED, {
      nome: openEntry.generatedFile,
      context: SAVE_CONTEXTS.NOTEBOOK,
    });
  }
  return null;
}

/**
 * Registra o Caderno criado na tela inicial (E11, Decisão 71d) como um Caderno aberto: o `.shn`
 * ainda não baixado, com o nome `caderno_<título>.shn`, a marca de criado (a versão 1 sai no
 * primeiro download, mesmo com lições novas e edições antes dele) e o download pendente (o
 * aviso ao sair). Nada é guardado no navegador.
 */
export function registerCreatedNotebook(state, notebook, { previousType } = {}) {
  const next = registerOpenNotebook(state, {
    formato: notebook.formato,
    id: notebook.id,
    caderno: notebook,
    fileName: `${notebookBaseName(notebook)}.shn`,
    arquivo: SHN_FILE,
    identificacao: null,
  });
  return {
    ...next,
    notebooks: next.notebooks.map((entry) =>
      entry.id === notebook.id
        ? {
            ...entry,
            created: true,
            pendingDownload: true,
            ...(previousType ? { previousType } : {}),
          }
        : entry
    ),
  };
}

/**
 * Origem da versão nova de uma mudança em memória (como a revisão, as notas e o "Renomear"):
 * a que já existe, ou o Caderno de agora. O Caderno criado e ainda não baixado não tem origem
 * (sai como versão 1), e o editado também não, porque a edição já somou a versão (Prompt 13), até ser
 * baixado (`editSaved`).
 */
const inMemoryOrigin = (openEntry) =>
  openEntry.origin ??
  (openEntry.created || (openEntry.edited && !openEntry.editSaved) ? undefined : openEntry.caderno);

/**
 * Tipo anterior do "Desfazer" (E12, Decisão 73), só na visita: guardado quando o Caderno vira
 * Misto, mantido enquanto ele continua Misto e descartado quando ele volta a um tipo fixo.
 */
function previousTypeFor(openEntry, next) {
  const { previousType: _previous, ...rest } = openEntry;
  const before = notebookType(openEntry.caderno);
  if (notebookType(next) !== NOTEBOOK_TYPES.MIXED) return rest;
  if (before !== NOTEBOOK_TYPES.MIXED) return { ...rest, previousType: before };
  return openEntry.previousType ? { ...rest, previousType: openEntry.previousType } : rest;
}

/**
 * "Novo conteúdo" no card (E11): a lição escrita no app entra no fim do Caderno aberto, com o dia
 * de estudo (Decisão 9), e a versão nova sai uma vez por download (`downloadVersion`). Com
 * `turnMixed` (a escolha "Tornar Misto" do aviso de tipo restrito, E12), o Caderno vira Misto
 * antes; a troca não conta o dia, a lição conta.
 * @param {object} openEntry
 * @param {object} lesson tipo, título, idioma, texto, campos e etiquetas (`writtenLesson`)
 * @param {{hoje?: Date, turnMixed?: boolean}} [options]
 * @throws {NotebookError} tipo recusado, outro idioma-base, lição vazia
 */
export function appendOpenLesson(
  openEntry,
  lesson,
  { hoje: today = new Date(), turnMixed: mixed = false } = {}
) {
  const current = openEntry.caderno;
  const appended = appendWrittenLesson(mixed ? turnMixed(current) : current, lesson, {
    hoje: today,
  });
  return {
    ...previousTypeFor(openEntry, appended),
    caderno: {
      ...appended,
      versaoConteudo: current.versaoConteudo,
      dataAtualizacao: current.dataAtualizacao,
    },
    origin: inMemoryOrigin(openEntry),
    lessonAdded: true,
    pendingDownload: true,
  };
}

/**
 * A lição editada no card (Prompt 13): o Caderno da lista passa a ser ela. No Caderno criado e
 * ainda não baixado, a versão continua 1 (E11).
 */
export function applyOpenEdit(openEntry, notebook) {
  const current = openEntry.caderno;
  return {
    ...previousTypeFor(openEntry, notebook),
    caderno: openEntry.created
      ? {
          ...notebook,
          versaoConteudo: current.versaoConteudo,
          dataAtualizacao: current.dataAtualizacao,
        }
      : notebook,
    edited: true,
    editSaved: false,
  };
}

/**
 * "Editar Caderno" no card (E12, Decisão 73): título, tipo e criador. Como o "Renomear" (E10),
 * não conta como dia de estudo, e a versão nova sai uma vez por download; o título novo faz o
 * download sair como `caderno_<título>`. Sem mudança, a mesma entrada.
 * @param {object} openEntry
 * @param {{titulo?: string, tipo?: string, criador?: string}} info
 * @throws {NotebookError}
 */
export function applyOpenNotebookEdit(openEntry, info) {
  const current = openEntry.caderno;
  const notebook = editNotebookInfo(current, info);
  if (JSON.stringify(notebook) === JSON.stringify(current)) return openEntry;
  return {
    ...previousTypeFor(openEntry, notebook),
    caderno: notebook,
    origin: inMemoryOrigin(openEntry),
    ...(notebook.titulo !== current.titulo || openEntry.renamed ? { renamed: true } : {}),
    notebookEdited: true,
    pendingDownload: true,
  };
}

/**
 * A marca de um item da sessão de erros (Prompt 4b, Decisão 108): "Entendi" ou "Revisar" em
 * Palavras e Frases; no Texto, "Entendi" desmarca o trecho. Só a marca muda: a etapa, as datas e os
 * dias de estudo ficam, e a versão nova sai uma vez por download. Sem mudança, a mesma entrada.
 * @param {object} openEntry
 * @param {object} item de `errorSession`
 * @param {boolean} understood "Entendi" (true) ou "Revisar" (false)
 * @returns {object|null} `null` quando o item não está mais na revisão deste Caderno
 */
export function applyItemMark(openEntry, item, understood) {
  const { caderno: current, conflict } = openEntry;
  const lesson = current.sessoes.find(({ id }) => id === item.lessonId);
  if (conflict || !lesson || !inReview(current, lesson)) return null;
  const { conteudo: content } = lesson;
  const isText = lesson.modo === TYPES.TEXT;
  const texts = isText
    ? splitForReading(content.texto, { idioma: content.idioma }).map(({ texto }) => texto)
    : content.itens;
  if (texts[item.index] !== item.text) return null;
  const notebook = isText
    ? setTextMarks(current, lesson.id, [item.index], !understood)
    : setItemLevel(
        current,
        lesson.id,
        [item.index],
        understood ? ITEM_LEVELS.UNDERSTOOD : ITEM_LEVELS.REVIEW
      );
  if (JSON.stringify(notebook) === JSON.stringify(current)) return openEntry;
  return {
    ...openEntry,
    caderno: notebook,
    origin: inMemoryOrigin(openEntry),
    marksChanged: true,
    pendingDownload: true,
  };
}

/**
 * "Desfazer" do "Tornar Misto" (E12): o Caderno volta ao tipo anterior, com todas as lições
 * (as de outros tipos ganham a marca " · Misto"). Sem tipo anterior, a mesma entrada.
 */
export const undoOpenMixed = (openEntry) =>
  openEntry.previousType
    ? applyOpenNotebookEdit(openEntry, { tipo: openEntry.previousType })
    : openEntry;

/**
 * Selo "Editado" do card: a lição editada (fica até sair da tela, como antes) e, até o
 * download, o Caderno criado, renomeado, com as notas ou as marcas mudadas ou com lição nova.
 */
export const showsEditedBadge = (openEntry) =>
  Boolean(openEntry.edited) ||
  (Boolean(openEntry.pendingDownload) &&
    Boolean(
      openEntry.created ||
      openEntry.notesChanged ||
      openEntry.marksChanged ||
      openEntry.renamed ||
      openEntry.lessonAdded ||
      openEntry.notebookEdited
    ));

/** Nome do Caderno refeito a partir dos conteúdos: o do arquivo aberto, com `.shn`. */
export const rebuiltFileName = (fileName) => `${fileName.replace(/\.[^.]+$/, '')}.shn`;

/**
 * Registra o Caderno refeito a partir do PDF ou do EPUB (Prompt 4c, parte 3): o `.shn` ainda não
 * baixado, com a marca `rebuilt` e o download pendente, como o Caderno criado. Se outra cópia
 * aberta continuar sendo a mostrada (mais nova, com mudanças ou em conflito), as marcas dela não
 * mudam.
 */
export function registerRebuiltNotebook(state, notebook, sourceName) {
  const fileName = rebuiltFileName(sourceName);
  const next = registerOpenNotebook(state, {
    formato: notebook.formato,
    id: notebook.id,
    caderno: notebook,
    fileName,
    arquivo: SHN_FILE,
    identificacao: null,
  });
  const shown = (entry) =>
    entry.id === notebook.id &&
    entry.fileName === fileName &&
    entry.caderno.versaoConteudo === notebook.versaoConteudo &&
    !entry.conflict &&
    !entry.pendingDownload;
  return {
    ...next,
    notebooks: next.notebooks.map((entry) =>
      shown(entry) ? { ...entry, rebuilt: true, pendingDownload: true } : entry
    ),
  };
}
