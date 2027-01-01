/**
 * Prévia do Gerenciar Caderno: a geração depois de uma pausa ou sob demanda, a navegação e o
 * painel dos itens da página ou seção mostrada.
 */

import { TYPES } from '../../config.js';
import { $, html, render } from '../../core/dom.js';
import { ITEM_LEVELS, MANAGE_MESSAGES } from '../../study/notebook-manage.js';
import { lessonItems } from '../../study/manage-session.js';
import { toast } from '../../ui/toast.js';
import { fill } from './texts.js';

/**
 * Prévia depois de uma pausa nas alterações, se a última geração foi rápida; senão, só sob
 * demanda, com o aviso. Se a prévia já mostra o Caderno atual (o "Desfazer" voltou a ele), não
 * gera outra: a geração apagaria a seleção da pessoa, e a que estiver em andamento é descartada.
 */
export function schedulePreview(screen) {
  clearTimeout(screen.previewTimer);
  if (screen.previewCurrent) {
    screen.previewTurn++;
    $('#managePreviewStatus', screen.root).textContent = fill(screen.T.atualizada, {
      v: screen.previewSeconds.toFixed(1),
    });
    screen.root.querySelector('[data-action="preview"]').disabled = false;
    return;
  }
  if (screen.previewSeconds > screen.deps.autoPreviewLimit) {
    $('#managePreviewStatus', screen.root).textContent = screen.T.soSobDemanda;
    return;
  }
  screen.previewTimer = setTimeout(() => screen.updatePreview(), screen.deps.previewDelay);
}

/**
 * Gera a prévia do Caderno atual e a mostra na vista escolhida, medindo o tempo. Depois do "Ver
 * como", abre no lugar que a outra vista mostrava (`screen.place`), que vale até uma prévia aparecer:
 * outra troca, uma alteração ou uma falha no meio da geração não o perdem.
 */
export async function updatePreview(screen) {
  clearTimeout(screen.previewTimer);
  const T = screen.T;
  const notebook = screen.notebook;
  const turn = ++screen.previewTurn;
  const status = $('#managePreviewStatus', screen.root);
  const button = screen.root.querySelector('[data-action="preview"]');
  status.textContent = T.gerando;
  button.disabled = true;
  const start = performance.now();
  try {
    const preview = await screen.view.buildPreview(notebook, () => turn === screen.previewTurn);
    if (turn !== screen.previewTurn) return;
    screen.preview = { notebook, ...preview };
    screen.previewSeconds = (performance.now() - start) / 1000;
    status.textContent = fill(T.atualizada, { v: screen.previewSeconds.toFixed(1) });
    screen.selected.clear();
    const { place } = screen;
    screen.place = null;
    await screen.view.showPreview(place);
  } catch (error) {
    if (turn !== screen.previewTurn) return;
    console.error(error);
    status.textContent = T.falhou;
    toast.erro(T.falhou);
  } finally {
    if (turn === screen.previewTurn) button.disabled = false;
  }
}

/** Redesenha a navegação e o painel dos itens da página ou seção mostrada. */
export function renderLocation(screen) {
  render($('#manageNav', screen.root), screen.view.navHtml());
  render($('#managePagePanel', screen.root), screen.pagePanelHtml());
  screen.view.describeLocation();
}

export function pagePanelHtml(screen) {
  const T = screen.T;
  if (!screen.preview) return screen.view.emptyPanelHtml();
  if (!screen.previewCurrent) {
    return html`<p class="notebook-notice" data-stale-preview role="note">${T.desatualizada}</p>`;
  }
  const located = screen.view.located();
  if (!located) return html`<p class="field__help" data-page-info>${T.semLicao}</p>`;
  const heading = html`<p class="field__label" data-page-info>
    ${fill(T.paginaDaLicao, { n: located.numero, total: located.pagina })}
  </p>`;
  if (!located.itens.length) {
    return html`${heading}
      <p class="field__help">${T.semItens}</p>`;
  }
  const items = lessonItems(screen.notebook, located.id, located.itens);
  const lesson = screen.notebook.sessoes.find((l) => l.id === located.id);
  const isText = lesson.modo === TYPES.TEXT;
  const levels = screen.levelTexts;
  return html`${heading}
    <fieldset class="manage-items">
      <legend class="field__label">${T.itensDaPagina}</legend>
      <ul class="manage-items__list">
        ${items.map(({ indice: index, texto: text, nivel: level }) =>
          isText
            ? html`<li><span data-i18n-ignore>${text}</span></li>`
            : html`<li>
                <label class="manage-items__item">
                  <input
                    type="checkbox"
                    data-item="${index}"
                    ${screen.selected.has(index) ? html`checked` : ''}
                  />
                  <span data-i18n-ignore>${text}</span>
                  ${
                    level
                      ? html`<span
                          class="badge ${level === ITEM_LEVELS.UNDERSTOOD ? 'badge--success' : 'badge--notice'}"
                          >${levels[level]}</span
                        >`
                      : ''
                  }
                </label>
              </li>`
        )}
      </ul>
    </fieldset>
    ${isText ? html`<p class="field__help">${MANAGE_MESSAGES.nivelTexto}</p>` : ''}
    <div class="actions">
      ${
        isText
          ? ''
          : html`<button
                type="button"
                class="btn btn--ghost btn--small"
                data-action="select-all"
              >
                ${T.selecionarTodos}
              </button>
              <button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="level"
                data-level="${ITEM_LEVELS.UNDERSTOOD}"
              >
                ${T.entendi}
              </button>
              <button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="level"
                data-level="${ITEM_LEVELS.REVIEW}"
              >
                ${T.revisar}
              </button>`
      }
      <button type="button" class="btn btn--danger-soft btn--small" data-action="remove-page">
        ${T.apagarPagina}
      </button>
    </div>`;
}

/**
 * "Ver como": troca a vista da prévia, sem mexer no Caderno, nas alterações nem no "Desfazer". A
 * vista nova abre no conteúdo e na página (ou seção) que a outra mostrava.
 */
export function setView(screen, format) {
  if (screen.preview) screen.place = screen.view.located();
  screen.view.destroy();
  screen.preview = null;
  screen.selected.clear();
  screen.useView(format);
  render($('#manageViewer', screen.root), screen.view.viewerHtml());
  screen.view.mount();
  screen.renderLocation();
  return screen.updatePreview();
}
