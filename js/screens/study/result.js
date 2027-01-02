/**
 * Passo 4 da tela de estudo (Resultado): os números da sessão, as ações "Estudar de novo" e "Novo
 * estudo", a lista dos itens com favoritos, significado e nota e, embaixo, "Guardar este estudo".
 */

import { LANGUAGES, typeName } from '../../config.js';
import { $, html } from '../../core/dom.js';
import { shuffle, formatDateBR, formatDuration } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import { ROUND_NOTICE } from '../../study/practice-round.js';
import { SESSION_STATES } from '../../study/session.js';
import { LISTENING_MARKS } from '../../study/study-result.js';
import { bindExport } from './export.js';
import { missedInSession, restoreFields, startRound } from './round.js';

export function resultHtml(screen) {
  const s = screen.sessao;
  const full = s.state === SESSION_STATES.FINISHED;
  const seen = s.seenItems;
  const understood = screen.listeningMarkedItems(LISTENING_MARKS.UNDERSTOOD);
  const review = screen.listeningMarkedItems(LISTENING_MARKS.REVISAR);
  const { length: missed } = missedInSession(screen);
  const suggestedStep = screen.material?.revisao?.etapa ?? 0;
  const defaultTitle =
    screen.titulo || `${typeName(screen.tipo, { uppercase: true })} de ${formatDateBR(new Date())}`;

  return html`
    <div class="card result">
      ${
        screen.lessonReview
          ? html`<p class="field__help field__help--notice" role="status" data-review-notice>
              Use "Concluir revisão" para registrar o resultado deste conteúdo no Caderno.
            </p>`
          : ''
      }
      <div class="result__emoji" aria-hidden="true">${full ? '🎉' : '👏'}</div>
      <h2 class="result__title">${full ? 'Estudo concluído!' : 'Sessão encerrada'}</h2>
      <div class="stats">
        <div class="stat">
          <span class="stat__value">${seen.length}</span
          ><span class="stat__label">${screen.nome} estudadas</span>
        </div>
        <div class="stat">
          <span class="stat__value">${formatDuration(s.segundosAtivos)}</span
          ><span class="stat__label">de estudo</span>
        </div>
        <div class="stat">
          <span class="stat__value">${LANGUAGES[screen.config.idioma]?.flag || '🌐'}</span
          ><span class="stat__label">${LANGUAGES[screen.config.idioma]?.nome || ''}</span>
        </div>
      </div>
      ${
        screen.activeListening
          ? html`<p class="result__message">
              Entendi: <strong>${understood.length}</strong> · Para revisar:
              <strong>${review.length}</strong>
            </p>`
          : ''
      }
      ${
        screen.material?.revisao && full && !screen.lessonReview
          ? html`<p class="text-center">
            Baixe um novo PDF para guardar a próxima revisão:
            <strong>${formatDateBR(screen.material.revisao.revisarEm)}</strong>
          </p>`
          : ''
      }
      <div class="actions actions--center">
        ${
          missed
            ? html`<button type="button" class="btn btn--primary" id="btnRepeatMissed">
                🎯 Repetir só o que faltou (${missed})
              </button>`
            : ''
        }
        <button type="button" class="btn btn--success" id="btnAgain">🔄 Estudar de novo</button>
        <button
          type="button"
          class="btn btn--secondary"
          id="btnList"
          aria-expanded="false"
          aria-controls="itemList"
        >
          📋 Ver ${screen.nome}
        </button>
        ${
          screen.lessonReview
            ? ''
            : html`<button type="button" class="btn btn--secondary" id="btnNew">
                ✨ Novo estudo
              </button>`
        }
        <a class="btn btn--ghost" href="#/">🏠 Início</a>
      </div>
      ${missed ? html`<p class="field__help result__note">${ROUND_NOTICE}</p>` : ''}
      <ol class="item-list" id="itemList" hidden>
        ${seen.map(
          (item, i) => html`
            <li class="item-list__item">
              <span class="item-list__number">${i + 1}</span>
              <span class="item-list__text">${item}</span>
              ${screen.lessonReview ? '' : screen.favoriteButtonHtml(item, i)}
              <button
                type="button"
                class="btn btn--ghost btn--icon btn--small"
                data-listen="${i}"
                aria-label="Ouvir ${item}"
              >
                🔊
              </button>
              ${screen.lessonReview ? '' : screen.itemDetailsHtml(item, i)}
            </li>
          `
        )}
      </ol>
    </div>

    ${screen.lessonReview ? '' : screen.exportCardHtml({ understood, review, seen, suggestedStep, defaultTitle })}
  `;
}

/** Botão de favorito de um item da lista do resultado. */
export function favoriteButtonHtml(screen, item, i) {
  return html`<button
                type="button"
                class="btn btn--ghost btn--icon btn--small"
                data-favorite="${i}"
                aria-pressed="${screen.favoritesByItem.has(item)}"
                aria-label="${screen.favoritesByItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}"
                title="${screen.favoritesByItem.has(item) ? 'Remover dos favoritos' : 'Marcar como favorito'}"
              >
                ${screen.favoritesByItem.has(item) ? '★' : '☆'}
              </button>`;
}

/** Significado e nota de um item da lista do resultado. */
export function itemDetailsHtml(screen, item, i) {
  return html`<details class="item-list__details">
                <summary>Significado e nota</summary>
                <label>
                  <span class="field__label">Significado</span>
                  <input
                    class="input"
                    data-meaning="${i}"
                    value="${screen.meaningsByItem.get(item) || ''}"
                  />
                </label>
                <label>
                  <span class="field__label">Nota</span>
                  <input
                    class="input"
                    data-note="${i}"
                    value="${screen.notesByItem.get(item) || ''}"
                  />
                </label>
              </details>`;
}

export function bindResult(screen) {
  const r = screen.root;
  const seen = screen.sessao.seenItems;
  const understood = screen.listeningMarkedItems(LISTENING_MARKS.UNDERSTOOD);
  const review = screen.listeningMarkedItems(LISTENING_MARKS.REVISAR);

  $('#btnRepeatMissed', r)?.addEventListener('click', () =>
    startRound(screen, missedInSession(screen))
  );
  $('#btnAgain', r).addEventListener('click', () => {
    speaker.unlock();
    screen.startSession(shuffle(screen.sessao.itens));
  });
  $('#btnNew', r)?.addEventListener('click', () => {
    screen.material = null;
    screen.known = new Map();
    screen.titulo = '';
    screen.contextsByItem.clear();
    screen.favoritesByItem.clear();
    screen.availableItems = [];
    screen.goTo(0);
  });

  const listButton = $('#btnList', r);
  const list = $('#itemList', r);
  listButton.addEventListener('click', () => {
    list.hidden = !list.hidden;
    listButton.setAttribute('aria-expanded', String(!list.hidden));
    listButton.textContent = `${list.hidden ? '📋 Ver' : '📋 Ocultar'} ${screen.nome}`;
  });
  list.addEventListener('click', (e) => {
    const favorite = e.target.closest('[data-favorite]');
    if (favorite) {
      const item = seen[Number(favorite.dataset.favorite)];
      if (!item) return;
      if (screen.favoritesByItem.has(item)) screen.favoritesByItem.delete(item);
      else screen.favoritesByItem.add(item);
      screen.setPendingChanges(true);
      const marked = screen.favoritesByItem.has(item);
      favorite.setAttribute('aria-pressed', String(marked));
      favorite.setAttribute(
        'aria-label',
        `${marked ? 'Remover dos favoritos' : 'Marcar como favorito'}: ${item}`
      );
      favorite.title = marked ? 'Remover dos favoritos' : 'Marcar como favorito';
      favorite.textContent = marked ? '★' : '☆';
      return;
    }
    const button = e.target.closest('[data-listen]');
    if (button) screen.pronounce(seen[Number(button.dataset.listen)]);
  });
  // Na revisão da lição, não há exportação, favoritos, significados nem notas (Prompt 22).
  if (screen.lessonReview) return;
  list.addEventListener('input', (e) => {
    const input = e.target;
    if (!input.matches('[data-meaning], [data-note]')) return;
    const index = Number(input.dataset.meaning ?? input.dataset.note);
    const item = seen[index];
    if (!item) return;
    const target = input.hasAttribute('data-meaning') ? screen.meaningsByItem : screen.notesByItem;
    target.set(item, input.value);
    screen.setPendingChanges(true);
  });

  restoreFields(screen);
  bindExport(screen, { seen, understood, review });
}
