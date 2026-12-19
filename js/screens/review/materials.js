/**
 * Lista da tela Revisar: o lembrete do Caderno e o aviso da versão 3, os arquivos abertos, as
 * listas para combinar e a fila de hoje.
 */

import { LANGUAGES, TYPES, typeName } from '../../config.js';
import { $, html, render } from '../../core/dom.js';
import { reviewStatus } from '../../contracts/package.js';
import { ORIGINS } from '../../files/importer.js';
import { combinableGroups, dueItems, todayQueue, weakItems } from '../../study/open-materials.js';
import { isConvertibleMaterial } from '../../study/notebook-material.js';
import { countWords } from '../../text/extract.js';
import { emptyState, reviewBadge } from '../../ui/components.js';
import { CREATE_NOTEBOOK_TEXTS } from '../../ui/notebookActions.js';
import { hasNotebookInUse, notebooksCardHtml } from '../../ui/openNotebooks.js';
import { hasStandaloneFromApp, openMaterialsList } from './state.js';
import { NOTEBOOK_REMINDER, VERSION_3_FILES_NOTICE } from './texts.js';

const ICONS = { [TYPES.WORDS]: '📖', [TYPES.SENTENCES]: '💬', [TYPES.TEXT]: '🎧' };

/**
 * Topo da tela: o lembrete, só quando um Caderno está em uso, e o aviso da versão 3, só
 * quando um arquivo avulso do app está aberto.
 */
export function reminderHtml(_screen) {
  return html`${
    hasNotebookInUse()
      ? html`<p class="notebook-reminder" role="note">📓 ${NOTEBOOK_REMINDER}</p>`
      : ''
  }${
    hasStandaloneFromApp()
      ? html`<p class="version-3-notice" role="note" data-version-3-notice>
        ⚠️ ${VERSION_3_FILES_NOTICE}
      </p>`
      : ''
  }`;
}

export function materialsHtml(screen) {
  if (!openMaterialsList().length && !hasNotebookInUse()) {
    return html`<div class="card">
      ${emptyState({
        icon: '🗂️',
        titulo: 'Nenhum arquivo aberto',
        texto:
          'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.',
      })}
    </div>`;
  }

  return html`${notebooksCardHtml()}${openMaterialsList().length ? screen.materialListHtml() : ''}`;
}

export function materialListHtml(screen) {
  // Só combina arquivos do mesmo tipo e do mesmo idioma (a pronúncia depende do idioma).
  const combinable = combinableGroups(openMaterialsList());

  return html`
    <div class="card">
      <div class="section__header">
        <h3 class="section__title">Arquivos abertos (${openMaterialsList().length})</h3>
        <div class="actions">
          <button type="button" class="btn btn--ghost btn--small" id="btnClearList">
            ✕ Limpar lista
          </button>
        </div>
      </div>
      <ul class="materials">
        ${openMaterialsList().map((m, i) => screen.materialHtml(m, i))}
      </ul>
    </div>
    ${combinable.map(
      (c) => html`
        <div class="card card--info">
          <h3 class="section__title">
            🔗 Combinar ${typeName(c.tipo)} · ${LANGUAGES[c.idioma]?.flag || ''}
            ${LANGUAGES[c.idioma]?.nome || c.idioma}
          </h3>
          <p>
            <strong>${c.itens.length}</strong> ${typeName(c.tipo)} únicas em ${c.arquivos}
            arquivos.
          </p>
          <div class="actions">
            <button
              type="button"
              class="btn btn--primary"
              data-combine="${c.tipo}"
              data-language="${c.idioma}"
            >
              ▶ Estudar todas
            </button>
            <button
              type="button"
              class="btn btn--secondary"
              data-combine-pdf="${c.tipo}"
              data-language="${c.idioma}"
            >
              📄 Exportar PDF combinado
            </button>
            <button
              type="button"
              class="btn btn--secondary"
              data-combine-epub="${c.tipo}"
              data-language="${c.idioma}"
            >
              📚 Exportar EPUB combinado
            </button>
          </div>
        </div>
      `
    )}
    ${screen.todayQueueHtml()}
  `;
}

export function todayQueueHtml(_screen) {
  const queue = todayQueue(openMaterialsList());
  if (!queue.length) return '';
  return html`
    <div class="card card--info" aria-labelledby="todayQueueTitle">
      <h3 class="section__title" id="todayQueueTitle">📅 Para hoje nesta visita</h3>
      <p>Fila temporária calculada somente a partir dos arquivos abertos agora.</p>
      <ul class="item-list">
        ${queue.map(
          ({ material, indice: index, status }) => html`<li class="item-list__item">
            <span class="item-list__text">${material.titulo}</span>
            <span class="badge badge--notice">${status.texto}</span>
            <button
              type="button"
              class="btn btn--primary btn--small"
              data-queue-i="${index}"
              data-action="${material.tipo === TYPES.TEXT ? 'ouvir' : 'estudar'}"
            >${material.tipo === TYPES.TEXT ? 'Ouvir' : 'Estudar'}</button>
          </li>`
        )}
      </ul>
    </div>
  `;
}

export function materialHtml(_screen, m, i) {
  const review = m.revisao;
  const language = LANGUAGES[m.idioma];
  const amount =
    m.tipo === TYPES.TEXT
      ? `${countWords(m.texto)} palavras`
      : `${m.itens.length} ${typeName(m.tipo)}`;
  const origin = {
    [ORIGINS.LEGACY]: html`<span
      class="badge badge--neutral"
      title="Gerado por uma versão anterior do app"
      >formato antigo</span
    >`,
    [ORIGINS.FREE_TEXT]: html`<span class="badge badge--neutral">texto simples</span>`,
  }[m.origin];
  const weak = weakItems(m);
  const due = dueItems(m);

  return html`
    <li class="material">
      <div class="material__icon" aria-hidden="true">${ICONS[m.tipo]}</div>
      <div class="material__info">
        <p class="material__title">${m.titulo}</p>
        <p class="material__meta">
          ${amount} · ${language?.flag || ''} ${language?.nome || m.idioma} · ${m.fileName}
        </p>
        <p class="material__badges">
          ${review ? reviewBadge(reviewStatus(review)) : ''} ${origin || ''}
        </p>
      </div>
      <div class="material__actions">
        ${
          m.tipo === TYPES.TEXT
            ? html`
              <button
                type="button"
                class="btn btn--primary btn--small"
                data-action="ouvir"
                data-i="${i}"
              >
                🎧 Ouvir
              </button>
              <button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="palavras"
                data-i="${i}"
              >
                📖 Palavras
              </button>
              <button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="frases"
                data-i="${i}"
              >
                💬 Frases
              </button>
            `
            : html`<button
              type="button"
              class="btn btn--primary btn--small"
              data-action="estudar"
              data-i="${i}"
            >
              ▶ Estudar
            </button>`
        }
        ${
          m.tipo !== TYPES.TEXT && weak.length
            ? html`<button
              type="button"
              class="btn btn--secondary btn--small"
              data-action="fracas"
              data-i="${i}"
            >Revisar fracas (${weak.length})</button>`
            : ''
        }
        ${
          m.tipo !== TYPES.TEXT && due.length
            ? html`<button
              type="button"
              class="btn btn--secondary btn--small"
              data-action="vencidas"
              data-i="${i}"
            >Revisar vencidas (${due.length})</button>`
            : ''
        }
        ${
          isConvertibleMaterial(m)
            ? html`<button
              type="button"
              class="btn btn--secondary btn--small"
              data-action="converter"
              data-i="${i}"
            >${CREATE_NOTEBOOK_TEXTS.converter}</button>`
            : ''
        }
        ${
          m.tipo !== TYPES.TEXT
            ? html`<button
              type="button"
              class="btn btn--ghost btn--small"
              data-action="tsv"
              data-i="${i}"
            >Exportar TSV</button>`
            : ''
        }
        <button
          type="button"
          class="btn btn--ghost btn--small"
          data-action="ver"
          data-i="${i}"
          aria-expanded="false"
        >
          👁 Ver
        </button>
        <button
          type="button"
          class="btn btn--ghost btn--icon btn--small"
          data-action="remover"
          data-i="${i}"
          aria-label="Remover ${m.titulo} da lista"
        >
          ✕
        </button>
      </div>
      <div class="material__preview" id="previa${i}" hidden>
        ${
          m.tipo === TYPES.TEXT
            ? html`<p class="material__text">${m.texto}</p>`
            : html`<ol class="material__items">
              ${m.itens.map(
                (item, index) => html`<li>
                  <span data-i18n-ignore>${item}</span>
                  ${
                    m.contextos?.[index]
                      ? html`<p class="text-soft text-small">
                        Contexto: ${m.contextos[index]}
                      </p>`
                      : ''
                  }
                  ${m.significados?.[index] ? html`<p>Significado: ${m.significados[index]}</p>` : ''}
                  ${m.notas?.[index] ? html`<p>Nota: ${m.notas[index]}</p>` : ''}
                  ${
                    m.progresso?.[index]
                      ? html`<p class="text-soft text-small">
                        Revisado: ${m.progresso[index].revisadoEm || '—'} · Revisar:
                        ${m.progresso[index].revisarEm || '—'} · Nível:
                        ${m.progresso[index].nivel || '—'}
                      </p>`
                      : ''
                  }
                </li>`
              )}
            </ol>`
        }
      </div>
    </li>
  `;
}

export function updateList(screen) {
  render($('#reminderNotebook', screen.root), screen.reminderHtml());
  render($('#materialsArea', screen.root), screen.materialsHtml());
}
