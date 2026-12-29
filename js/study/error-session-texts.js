/**
 * Textos da sessão de erros (Prompt 4b, parte 2), em português (as chaves dos catálogos). As telas
 * os desenham já traduzidos, num bloco com `data-i18n-ignore`.
 */

import { translate } from '../services/i18n.js';
import { filled } from './daily-queue-texts.js';

export const ERROR_SESSION_TEXTS = Object.freeze({
  title: 'Sessão de erros',
  oneMarked: '1 item marcado "Revisar" nos Cadernos abertos.',
  marked: '{n} itens marcados "Revisar" nos Cadernos abertos.',
  help: 'Mistura itens marcados "Revisar", de conteúdos vencidos e alguns que você já sabe. As datas de revisão não mudam.',
  size: 'Quantos itens praticar',
  start: 'Começar a sessão',
  mix: 'Nesta sessão: marcados "Revisar": {review} · de conteúdos vencidos: {due} · que você já sabe: {known}',
  empty: 'Nenhum item para praticar agora.',
  emptyHelp: 'Marque "Revisar" num item durante o estudo ou no Gerenciar, e ele aparece aqui.',
  progress: 'Item {n} de {total}',
  end: 'Encerrar',
  review: 'Marcado "Revisar"',
  due: 'De um conteúdo vencido',
  known: 'Você já sabe',
  listen: 'Ouvir {x}',
  reveal: 'Mostrar resposta',
  noAnswer: 'Sem tradução nem significado guardados.',
  context: 'Contexto: {x}',
  note: 'Nota: {x}',
  understood: 'Entendi',
  needsReview: 'Revisar',
  gone: 'Este item não está mais na revisão. A sessão segue sem ele.',
  noVoice: 'Não há uma voz compatível com este idioma neste dispositivo.',
  completed: 'Sessão concluída. Itens praticados: {n}',
  ended: 'Sessão encerrada. Itens praticados: {n}',
  result: '"Entendi": {understood} · "Revisar": {review}',
  dates: 'As datas de revisão não mudaram.',
  save: 'Baixe os Cadernos para guardar as marcas: {titulos}',
  open: 'Ir para os Cadernos abertos',
  again: 'Outra sessão',
  back: 'Voltar à fila',
  remaining: 'Ficaram em "Revisar"',
});

const t = ERROR_SESSION_TEXTS;

/** "14 itens marcados "Revisar" nos Cadernos abertos."; sem nenhum, vazio. */
export const markedText = (n, language) =>
  n ? (n === 1 ? translate(t.oneMarked, language) : filled(t.marked, { n }, language)) : '';
