/**
 * Diálogo "Editar lição" do Caderno (fases P5d e P5e), aberto pelo botão "Editar" de cada
 * lição na lista "Cadernos abertos" da tela Revisar.
 *
 * - Palavras e Frases: editar significado, nota e contexto (só Palavras), remover itens (com
 *   confirmação) e acrescentar itens, um por linha.
 * - Texto: acrescentar parágrafos no fim; com tradução alinhada, uma tradução por trecho novo.
 * - A variante da lição (Decisão 22), só nos idiomas com mais de uma variante.
 *
 * Ao salvar, a versão nova abre para download com o evento "lição editada" (aviso de
 * revisões pendentes na tela, no PDF e no EPUB). O arquivo enviado nunca é alterado.
 */

import { TYPES } from '../config.js';
import { html } from '../core/dom.js';
import { EDIT_MESSAGES, editLesson, filledLines, newPassages } from '../study/notebook-edit.js';
import { STUDY_EVENTS } from '../study/notebook-study.js';
import { selectableVariants } from '../study/notebook-material.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  variantSelectHtml,
  showNotebookError,
  showNewVersion,
} from './notebookActions.js';
import { openDialog, confirmDialog } from './dialog.js';
import { toast } from './toast.js';

/** Textos fixos do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const EDIT_LESSON_TEXTS = Object.freeze({
  titulo: 'Editar lição',
  itens: 'Itens da lição',
  significado: 'Significado',
  nota: 'Nota',
  contexto: 'Contexto',
  remover: 'Remover',
  acrescentar: 'Acrescentar itens (um por linha)',
  addHelp: 'Os itens novos entram sem progresso. Um item que já está na lição não entra de novo.',
  paragrafos: 'Acrescentar parágrafos no fim',
  paragraphsHelp: 'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.',
  traducaoNovos: 'Tradução dos trechos novos (uma por linha)',
  passages: 'Trechos novos: {n}',
  variantHelp: 'Trocar a variante mantém o progresso. O idioma do Caderno não muda.',
  reviewHelp: 'Editar não é revisar: a etapa e a data de revisão da lição não mudam.',
  salvar: 'Salvar edição',
  removeTitle: 'Remover itens?',
  confirmRemove: 'Remover itens',
  removeOne:
    'O item marcado será apagado desta lição na versão nova. O arquivo que você já tem continua com ele.',
  removeMany:
    'Os {n} itens marcados serão apagados desta lição na versão nova. O arquivo que você já tem continua com eles.',
  edited: 'Lição editada.',
  seloEditado: 'Editado no app, ainda não baixado',
});

/** Campo editável → lista do pacote, na ordem dos itens. */
const LISTS = Object.freeze({ significado: 'significados', nota: 'notas', contexto: 'contextos' });

const originalValue = (content, field, index) => content[LISTS[field]]?.[index] ?? '';

/** Itens da lição, com os campos editáveis e a caixa "Remover". */
function itemsEditHtml(content) {
  const t = EDIT_LESSON_TEXTS;
  const fields = ['significado', 'nota', ...(content.tipo === TYPES.WORDS ? ['contexto'] : [])];
  return html`<p class="campo__rotulo">${t.itens}</p>
    <ol class="licao-itens" data-itens-licao>
      ${content.itens.map(
        (item, index) => html`<li class="licao-item" data-item-licao="${index}">
          <span class="licao-item__texto" data-i18n-ignore>${item}</span>
          ${fields.map(
            (field) => html`<label class="campo">
              <span class="campo__rotulo">${t[field]}</span>
              <input
                class="input"
                data-campo="${field}"
                maxlength="1000"
                value="${originalValue(content, field, index)}"
              />
            </label>`
          )}
          <label class="licao-item__remover"
            ><input type="checkbox" data-remover /> <span>${t.remover}</span></label
          >
        </li>`
      )}
    </ol>
    <label class="campo">
      <span class="campo__rotulo">${t.acrescentar}</span>
      <textarea class="input" rows="3" data-novos-itens></textarea>
      <span class="campo__ajuda">${t.addHelp}</span>
    </label>`;
}

/** Parágrafos novos de uma lição de Texto e, com tradução alinhada, a tradução deles. */
function textEditHtml(content) {
  const t = EDIT_LESSON_TEXTS;
  return html`<label class="campo">
      <span class="campo__rotulo">${t.paragrafos}</span>
      <textarea class="input" rows="6" data-novos-paragrafos></textarea>
      <span class="campo__ajuda">${t.paragraphsHelp}</span>
    </label>
    ${
      content.traducaoAlinhada
        ? html`<label class="campo">
            <span class="campo__rotulo">${t.traducaoNovos}</span>
            <textarea class="input" rows="4" data-traducao-novos></textarea>
            <span class="campo__ajuda" data-contagem-trechos aria-live="polite"
              >${t.passages.replace('{n}', '0')}</span
            >
          </label>`
        : ''
    }`;
}

/** Edição montada a partir do diálogo: só o que mudou. */
function readEdit(dialog, content) {
  // Sem a caixa (tradução, num Texto sem tradução alinhada), o valor fica indefinido.
  const value = (selector) => dialog.querySelector(selector)?.value;
  const variant = dialog.querySelector('#cadernoVariante')?.value;
  const edit = variant ? { variante: variant } : {};
  if (content.tipo === TYPES.TEXT) {
    return {
      ...edit,
      paragrafos: value('[data-novos-paragrafos]'),
      traducaoParagrafos: value('[data-traducao-novos]'),
    };
  }
  const fields = [];
  const remove = [];
  for (const line of dialog.querySelectorAll('[data-item-licao]')) {
    const index = Number(line.dataset.itemLicao);
    if (line.querySelector('[data-remover]').checked) {
      remove.push(index);
      continue;
    }
    const changed = {};
    for (const input of line.querySelectorAll('[data-campo]')) {
      const { campo: field } = input.dataset;
      if (input.value.trim() !== originalValue(content, field, index)) {
        changed[field] = input.value;
      }
    }
    if (Object.keys(changed).length) fields.push({ indice: index, ...changed });
  }
  return {
    ...edit,
    campos: fields,
    remover: remove,
    acrescentar: filledLines(value('[data-novos-itens]')),
  };
}

/** Confirmação antes de apagar itens. */
function confirmRemoval(total) {
  const t = EDIT_LESSON_TEXTS;
  return confirmDialog({
    titulo: t.removeTitle,
    message: total === 1 ? t.removeOne : t.removeMany.replace('{n}', String(total)),
    confirmDialog: t.confirmRemove,
    perigo: true,
  });
}

/**
 * Abre o diálogo "Editar lição".
 * @param {object} caderno Caderno aberto (validado)
 * @param {string} lessonId `id` da lição
 * @param {object} [opcoes]
 * @param {() => Date} [opcoes.hoje]
 * @param {(caderno: object) => void} [opcoes.aoSalvar] recebe o Caderno editado
 * @param {object} [opcoes.opcoesDownload] repassadas a `showNewVersion` (testes)
 * @returns {Promise<object|null>} o Caderno editado, ou null se cancelado
 */
export function openEditLesson(
  notebook,
  lessonId,
  { hoje: today = () => new Date(), onSave, downloadOptions } = {}
) {
  const t = EDIT_LESSON_TEXTS;
  const position = notebook.sessoes.findIndex((session) => session.id === lessonId);
  if (position < 0) {
    toast.erro(EDIT_MESSAGES.semLicao);
    return Promise.resolve(null);
  }
  const session = notebook.sessoes[position];
  const { conteudo: content } = session;
  let edited = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.titulo,
    body: html`<p class="campo__ajuda">
        <strong>Lição ${position + 1}</strong> ·
        <span data-i18n-ignore>${session.titulo}</span>
      </p>
      ${variantSelectHtml(content)}
      ${
        selectableVariants(content.idioma).length
          ? html`<p class="campo__ajuda">${t.variantHelp}</p>`
          : ''
      }
      ${content.tipo === TYPES.TEXT ? textEditHtml(content) : itemsEditHtml(content)}
      <p class="campo__ajuda">${t.reviewHelp}</p>
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>
          ${CREATE_NOTEBOOK_TEXTS.cancel}
        </button>
        <button type="button" class="btn btn--primario" data-salvar-edicao>${t.salvar}</button>
      </div>`,
    bind(dialog, close) {
      // Com tradução alinhada, a contagem diz quantas traduções os parágrafos novos pedem.
      const count = dialog.querySelector('[data-contagem-trechos]');
      if (count) {
        dialog.querySelector('[data-novos-paragrafos]').addEventListener('input', (e) => {
          const total = newPassages(content, e.target.value);
          count.textContent = t.passages.replace('{n}', String(total));
        });
      }
      dialog.querySelector('[data-salvar-edicao]').addEventListener('click', async () => {
        const edit = readEdit(dialog, content);
        if (edit.remover?.length && !(await confirmRemoval(edit.remover.length))) return;
        const moment = today();
        try {
          edited = editLesson(notebook, lessonId, edit, { hoje: moment });
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        close();
        toast.sucesso(t.edited);
        onSave?.(edited);
        showNewVersion(edited, {
          hoje: moment,
          evento: STUDY_EVENTS.licaoEditada,
          downloadOptions,
        });
      });
    },
  });
  return closed.then(() => edited);
}
