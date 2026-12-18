/**
 * Fluxo da revisão de uma lição do Caderno pelas telas de estudo (Prompt 22): a fila de
 * atrasadas e de hoje, os parâmetros da tela de estudo, o conteúdo depois do estudo e o
 * registro no Caderno aberto. As regras da revisão ficam em `lesson-review.js` (Prompt 20).
 *
 * Funções puras: nenhuma altera os objetos recebidos. Todas recebem a data `hoje`.
 */

import { REVIEW_MODES, REVIEW_STEPS, TYPES } from '../config.js';
import { isoDate } from '../core/utils.js';
import { recordLessonReview } from './lesson-review.js';
import { NotebookError } from './notebook.js';
import { inReview, reviewLessons, reviewMode } from './review-mode.js';
import { studyParams } from './open-materials.js';
import { itemsProgress } from './study-result.js';

/** Textos da revisão da lição (traduzidos pelo catálogo, nos 8 idiomas). */
export const LESSON_REVIEW_TEXTS = Object.freeze({
  revisar: 'Revisar',
  fila: 'Revisar atrasadas e de hoje',
  faixa: 'Revisando o Conteúdo {n} do Caderno',
  concluir: 'Concluir revisão',
  pergunta: 'Como foi a revisão deste conteúdo?',
  lembrei: 'Lembrei',
  precisoRever: 'Preciso rever',
  continuar: 'Continuar estudando',
  sugestao: 'Sugestão do app',
  semSugestao: 'Marque "Entendi" ou "Revisar" nos itens para o app sugerir uma resposta.',
  sairTitulo: 'Sair da revisão?',
  sairMensagem: 'Nada será registrado neste conteúdo se você sair agora.',
  sair: 'Sair da revisão',
  ficar: 'Continuar estudando',
  registrada: 'Revisão registrada. Baixe a versão nova do Caderno para guardá-la.',
  selo: 'Revisado no app, ainda não baixado',
  jsonAtualizado: 'JSON de jornada atualizado',
  resumo: 'Resumo da revisão',
  revisadas: 'Conteúdos revisados',
  pendentes: 'Conteúdos pendentes',
  proximaLicao: 'Revisar o próximo conteúdo',
  sairTelaTitulo: 'Sair sem baixar o Caderno revisado?',
  sairTelaMensagem:
    'A revisão existe só nesta página. Use "Salvar meu Caderno" para baixar a versão nova, ou ela será perdida.',
  sairTela: 'Sair sem baixar',
  ficarTela: 'Continuar aqui',
});

/** Texto da faixa com o número da lição (o título do Caderno vem depois, sem tradução). */
export const bannerText = (number) => LESSON_REVIEW_TEXTS.faixa.replace('{n}', String(number));

/**
 * Fila "Revisar atrasadas e de hoje": as lições na revisão com a data até hoje, na ordem do
 * Caderno (a mesma classificação de `reviewSummary`).
 * @returns {{id: string, number: number}[]}
 */
export function lessonQueue(notebook, { hoje: today = new Date() } = {}) {
  const day = isoDate(today);
  const queued = new Set(
    reviewLessons(notebook)
      .filter((lesson) => lesson.dataRevisao <= day)
      .map((lesson) => lesson.id)
  );
  return notebook.sessoes
    .map((lesson, i) => ({ id: lesson.id, number: i + 1 }))
    .filter((lesson) => queued.has(lesson.id));
}

/**
 * Intervalo do progresso dos itens marcados "Entendi" na revisão: o da etapa atual da lição
 * na escada ou os dias do intervalo fixo.
 */
export function itemInterval(notebook, lesson) {
  const mode = reviewMode(notebook);
  return mode.modo === REVIEW_MODES.INTERVAL ? mode.dias : REVIEW_STEPS[lesson.etapaRevisao];
}

/**
 * Tela e parâmetros para revisar uma lição: Palavras e Frases na tela Estudo, Texto na tela
 * Texto, com o conteúdo e a variante da lição (a voz segue `conteudo.idioma`, Decisão 22).
 * `lessonReview` identifica a revisão para a faixa do topo e o registro.
 * @returns {{tipo: string, params: object}}
 * @throws {NotebookError} lição ausente ou fora da revisão
 */
export function lessonStudyParams(notebook, lessonId) {
  const index = notebook.sessoes.findIndex((lesson) => lesson.id === lessonId);
  if (index < 0) throw new NotebookError('Este conteúdo não está no Caderno.', 'semLicao');
  const lesson = notebook.sessoes[index];
  if (!inReview(notebook, lesson)) {
    throw new NotebookError('Este conteúdo não está na revisão.', 'foraDaRevisao');
  }
  const content = structuredClone(lesson.conteudo);
  const lessonReview = {
    notebookId: notebook.id,
    notebookTitle: notebook.titulo,
    lessonId,
    number: index + 1,
    itemDays: itemInterval(notebook, lesson),
    content: structuredClone(lesson.conteudo),
  };
  if (lesson.modo === TYPES.TEXT) {
    return { tipo: TYPES.TEXT, params: { material: content, lessonReview } };
  }
  return {
    tipo: lesson.modo,
    params: { ...studyParams(content, content.itens), idioma: content.idioma, lessonReview },
  };
}

/**
 * Conteúdo de uma lição de Palavras ou Frases depois do estudo: o da lição, com o progresso
 * de cada item na ordem dela.
 * @param {object} content conteúdo da lição
 * @param {Map<string, object>} progress progresso por item depois do estudo
 */
export function studiedListContent(content, progress) {
  const list = itemsProgress(content.itens, progress);
  const { progresso: _previous, ...rest } = structuredClone(content);
  return list ? { ...rest, progresso: list } : rest;
}

/**
 * Conteúdo de uma lição de Texto depois do estudo: o da lição, com as marcações "Revisar"
 * dos trechos, em ordem.
 * @param {object} content
 * @param {Iterable<number>} marks
 */
export function studiedTextContent(content, marks) {
  return { ...structuredClone(content), marcacoesTexto: [...marks].sort((a, b) => a - b) };
}

/**
 * Registra a revisão de uma lição no Caderno aberto e devolve a entrada nova:
 * - `caderno`: o Caderno revisado (`recordLessonReview`);
 * - `origin`: o Caderno antes da primeira revisão (o do arquivo enviado, ou a versão editada,
 *   que já somou na própria operação), base da versão nova do download (`newNotebookVersion`);
 * - `reviewedBefore`: o Caderno antes da primeira revisão, para o resumo;
 * - `reviewed`: id da lição → "Lembrei" (true) ou "Preciso rever" (false);
 * - `pendingDownload`: a versão revisada ainda não foi baixada.
 * @param {object} openEntry Caderno aberto (entrada do card "Cadernos abertos")
 * @param {string} lessonId
 * @param {{remembered: boolean, content: object, hoje?: Date}} review
 * @throws {NotebookError} como `recordLessonReview`
 */
export function applyOpenReview(openEntry, lessonId, { remembered, content, hoje: today } = {}) {
  const notebook = recordLessonReview(openEntry.caderno, lessonId, {
    remembered,
    content,
    ...(today ? { hoje: today } : {}),
  });
  return {
    ...openEntry,
    caderno: notebook,
    origin: openEntry.origin ?? openEntry.caderno,
    reviewedBefore: openEntry.reviewedBefore ?? openEntry.caderno,
    reviewed: new Map(openEntry.reviewed).set(lessonId, remembered),
    pendingDownload: true,
  };
}
