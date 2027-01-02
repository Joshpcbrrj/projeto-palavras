/**
 * "Repetir só o que faltou" na tela de estudo (Decisão 126e): uma rodada de treino com os itens
 * marcados "Revisar" ou errados na primeira passada.
 *
 * Enquanto ela dura, `screen.round` guarda a sessão original, com as marcações e as respostas, e
 * "Voltar ao resultado" as devolve: o resultado, os arquivos e a revisão do Caderno usam sempre
 * a primeira passada.
 */

import { $, $$, html } from '../../core/dom.js';
import { shuffle } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import {
  ROUND_NOTICE,
  missedItems,
  roundMessage,
  roundSummary,
} from '../../study/practice-round.js';
import { toast } from '../../ui/toast.js';
import { createSession } from './session.js';

const FIELDS = '[data-study-outputs] :is(input, select)';

/**
 * Itens, marcações e respostas da sessão que está na tela. Um marcador salvo na escuta ativa traz
 * as marcas mesmo para outro modo, em que não daria para responder a rodada: lá, elas não contam.
 */
const currentPass = (screen) => ({
  items: screen.sessao.itens,
  marks: screen.activeListening ? screen.marcacoesEscuta : new Map(),
  answers: screen.answers,
});

/** Itens que faltaram na primeira passada. */
export const missedInSession = (screen) => missedItems(currentPass(screen));

/** Começa uma rodada com os itens, a partir do resultado ou do fim de outra rodada. */
export function startRound(screen, items) {
  // O significado pode ter sido apagado no resultado: sem ele, não há pergunta.
  const list = screen.quizMode
    ? items.filter((item) => screen.meaningsByItem.get(item)?.trim())
    : items;
  if (!list.length) {
    toast.aviso('Nenhuma palavra selecionada tem significado para o quiz.');
    return;
  }
  speaker.unlock();
  screen.round ??= {
    original: {
      sessao: screen.sessao,
      marcacoesEscuta: screen.marcacoesEscuta,
      answers: screen.answers,
    },
    // O que já foi escolhido em "Guardar este estudo" volta com o resultado.
    fields: $$(FIELDS, screen.root).map(({ value, checked }) => ({ value, checked })),
  };
  screen.marcacoesEscuta = new Map();
  screen.answers = new Map();
  screen.sessao = createSession(screen, shuffle(list));
  screen.goTo(2);
  screen.sessao.iniciar();
}

/** Fim da rodada, completa ou encerrada no meio. */
export function roundResultHtml(screen) {
  const summary = roundSummary(currentPass(screen));
  const { length: left } = summary.left;
  return html`
    <div class="card result">
      <div class="result__emoji" aria-hidden="true">${left ? '🎯' : '🎉'}</div>
      <h2 class="result__title" id="roundTitle" tabindex="-1">Rodada concluída</h2>
      <p class="result__message">${roundMessage(summary, screen.activeListening)}</p>
      <div class="actions actions--center">
        ${
          left
            ? html`<button type="button" class="btn btn--primary" id="btnRepeatLeft">
                🎯 Repetir o que ainda falta (${left})
              </button>`
            : ''
        }
        <button
          type="button"
          class="btn ${left ? 'btn--secondary' : 'btn--primary'}"
          id="btnBackToResult"
        >
          Voltar ao resultado
        </button>
      </div>
      <p class="field__help result__note">${ROUND_NOTICE}</p>
    </div>
  `;
}

export function bindRoundResult(screen) {
  const r = screen.root;
  const { left } = roundSummary(currentPass(screen));
  $('#btnRepeatLeft', r)?.addEventListener('click', () => startRound(screen, left));
  $('#btnBackToResult', r).addEventListener('click', () => backToResult(screen));
  $('#roundTitle', r).focus();
}

function backToResult(screen) {
  const { original, fields } = screen.round;
  screen.round = null;
  Object.assign(screen, original);
  screen.restoredFields = fields;
  screen.goTo(3);
  // O aviso nasce visível: some de novo se tudo já tinha sido guardado antes da rodada.
  screen.setPendingChanges(screen.pendingChanges);
  $('#btnRepeatMissed', screen.root)?.focus();
}

/** Devolve as escolhas de "Guardar este estudo" antes de o cartão ser ligado. */
export function restoreFields(screen) {
  const fields = screen.restoredFields;
  screen.restoredFields = null;
  if (!fields) return;
  $$(FIELDS, screen.root).forEach((field, index) => {
    field.value = fields[index].value;
    field.checked = fields[index].checked;
  });
}
