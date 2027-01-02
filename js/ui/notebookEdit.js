/**
 * Diálogo "Editar conteúdo" do Caderno (fases P5d e P5e), aberto pelo botão "Editar" de cada
 * lição na lista "Cadernos abertos" da tela Revisar.
 *
 * - Palavras e Frases: editar significado, nota e contexto (só Palavras), remover itens (com
 *   confirmação) e acrescentar itens, um por linha.
 * - Texto: acrescentar parágrafos no fim; com tradução alinhada, uma tradução por trecho novo.
 * - A Nota do conteúdo (Prompt 3, parte 2b), abaixo dos itens ou dos parágrafos.
 * - Em "Mais opções" (Prompt 6, Decisão 124c): a variante da lição (Decisão 22), só nos idiomas com
 *   mais de uma, o tipo, os campos e as etiquetas.
 *
 * Ao salvar, a versão nova abre para download com o evento "lição editada" (aviso de
 * revisões pendentes na tela, no PDF e no EPUB). O arquivo enviado nunca é alterado.
 */

import { LANGUAGES, TYPES } from '../config.js';
import { html } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { EDIT_MESSAGES, filledLines, newPassages } from '../study/notebook-edit.js';
import { lessonDetails, saveLessonEdit } from '../study/lesson-details.js';
import { lessonType, notebookType } from '../study/notebook-types.js';
import { needsMixed, turnMixed } from '../study/notebook-type-change.js';
import { NO_CHANGE, askTurnMixed } from './restrictedType.js';
import { lessonDetailsEditor } from './lessonDetailsForm.js';
import { MORE_OPTIONS_TEXTS, bindMoreOptions, moreOptionsHtml } from './moreOptions.js';
import { STUDY_EVENTS } from '../study/notebook-study.js';
import { selectableVariants } from '../study/notebook-material.js';
import { repeatedNotice, repeatedWords } from '../study/notebook-repeated.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  variantSelectHtml,
  showNotebookError,
  showNewVersion,
} from './notebookActions.js';
import { openDialog, confirmDialog } from './dialog.js';
import { CONTENT_NOTE_TEXTS, bindContentNote, contentNoteFieldHtml } from './noteToolbar.js';
import { toast } from './toast.js';

/** Textos fixos do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const EDIT_LESSON_TEXTS = Object.freeze({
  titulo: 'Editar conteúdo',
  itens: 'Itens do conteúdo',
  significado: 'Significado',
  nota: 'Nota',
  contexto: 'Contexto',
  remover: 'Remover',
  acrescentar: 'Acrescentar itens (um por linha)',
  addHelp:
    'Os itens novos entram sem progresso. Um item que já está no conteúdo não entra de novo.',
  paragrafos: 'Acrescentar parágrafos no fim',
  paragraphsHelp: 'As marcações "Revisar" e a tradução dos trechos antigos continuam valendo.',
  traducaoNovos: 'Tradução dos trechos novos (uma por linha)',
  passages: 'Trechos novos: {n}',
  variantHelp: 'Trocar a variante mantém o progresso. O idioma do Caderno não muda.',
  reviewHelp: 'Editar não é revisar: a etapa e a data de revisão do conteúdo não mudam.',
  salvar: 'Salvar edição',
  removeTitle: 'Remover itens?',
  confirmRemove: 'Remover itens',
  removeOne:
    'O item marcado será apagado deste conteúdo na versão nova. O arquivo que você já tem continua com ele.',
  removeMany:
    'Os {n} itens marcados serão apagados deste conteúdo na versão nova. O arquivo que você já tem continua com eles.',
  edited: 'Conteúdo editado.',
  seloEditado: 'Editado no app, ainda não baixado',
  seloEditadoVisita: 'Editado nesta visita',
});

/** Campo editável → lista do pacote, na ordem dos itens. */
const LISTS = Object.freeze({ significado: 'significados', nota: 'notas', contexto: 'contextos' });

const originalValue = (content, field, index) => content[LISTS[field]]?.[index] ?? '';

/**
 * Itens da lição, com os campos editáveis e a caixa "Remover". O item já estudado numa
 * lição anterior (P5f) leva outra cor e o aviso escrito, traduzido pela tela.
 * @param {object} content pacote da lição
 * @param {Map<number, {numero: number}>} repeated índice do item → lição de origem
 */
function itemsEditHtml(content, repeated) {
  const t = EDIT_LESSON_TEXTS;
  const fields = ['significado', 'nota', ...(content.tipo === TYPES.WORDS ? ['contexto'] : [])];
  const notice = (index) =>
    repeated.has(index)
      ? html`<p class="notebook-repeated__notice" data-repeated-notice>
          <span aria-hidden="true">↺</span>
          ${repeatedNotice(content.tipo, repeated.get(index).numero, 'pt-BR')}
        </p>`
      : '';
  return html`<p class="field__label">${t.itens}</p>
    <ol class="lesson-items" data-lesson-items>
      ${content.itens.map(
        (item, index) => html`<li
          class="lesson-item${repeated.has(index) ? ' lesson-item--repeated' : ''}"
          data-lesson-item="${index}"
        >
          <span class="lesson-item__text" data-i18n-ignore>${item}</span>
          ${notice(index)}
          ${fields.map(
            (field) => html`<label class="field">
              <span class="field__label">${t[field]}</span>
              <input
                class="input"
                data-field="${field}"
                maxlength="1000"
                value="${originalValue(content, field, index)}"
              />
            </label>`
          )}
          <label class="lesson-item__remove"
            ><input type="checkbox" data-remove /> <span>${t.remover}</span></label
          >
        </li>`
      )}
    </ol>
    <label class="field">
      <span class="field__label">${t.acrescentar}</span>
      <textarea class="input" rows="3" data-new-items></textarea>
      <span class="field__help">${t.addHelp}</span>
    </label>`;
}

/** Parágrafos novos de uma lição de Texto e, com tradução alinhada, a tradução deles. */
function textEditHtml(content) {
  const t = EDIT_LESSON_TEXTS;
  return html`<label class="field">
      <span class="field__label">${t.paragrafos}</span>
      <textarea class="input" rows="6" data-new-paragraphs></textarea>
      <span class="field__help">${t.paragraphsHelp}</span>
    </label>
    ${
      content.traducaoAlinhada
        ? html`<label class="field">
            <span class="field__label">${t.traducaoNovos}</span>
            <textarea class="input" rows="4" data-new-translation></textarea>
            <span class="field__help" data-passage-count aria-live="polite"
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
  const variant = dialog.querySelector('#notebookVariant')?.value;
  const edit = variant ? { variante: variant } : {};
  if (content.tipo === TYPES.TEXT) {
    return {
      ...edit,
      paragrafos: value('[data-new-paragraphs]'),
      traducaoParagrafos: value('[data-new-translation]'),
    };
  }
  const fields = [];
  const remove = [];
  for (const line of dialog.querySelectorAll('[data-lesson-item]')) {
    const index = Number(line.dataset.lessonItem);
    if (line.querySelector('[data-remove]').checked) {
      remove.push(index);
      continue;
    }
    const changed = {};
    for (const input of line.querySelectorAll('[data-field]')) {
      const { field } = input.dataset;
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
    acrescentar: filledLines(value('[data-new-items]')),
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
 * Abre o diálogo "Editar conteúdo".
 * @param {object} notebook Caderno aberto (validado)
 * @param {string} lessonId `id` da lição
 * @param {object} [options]
 * @param {() => Date} [options.hoje]
 * @param {(caderno: object) => void} [options.aoSalvar] recebe o Caderno editado
 * @param {object} [options.opcoesDownload] repassadas a `showNewVersion` (testes)
 * @param {typeof showNewVersion} [options.showVersion] quem mostra a versão para baixar
 * @returns {Promise<object|null>} o Caderno editado, ou null se cancelado
 */
export function openEditLesson(
  notebook,
  lessonId,
  { hoje: today = () => new Date(), onSave, downloadOptions, showVersion = showNewVersion } = {}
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
    body: html`<p class="field__help">
        <strong>Conteúdo ${position + 1}</strong> ·
        <span data-i18n-ignore>${session.titulo}</span>
      </p>
      ${
        content.tipo === TYPES.TEXT
          ? textEditHtml(content)
          : itemsEditHtml(
              content,
              new Map(
                repeatedWords(notebook)
                  .get(lessonId)
                  .map(({ indice, origem }) => [indice, origem])
              )
            )
      }
      ${contentNoteFieldHtml(session.notaConteudo ?? '', {
        rotulo: CONTENT_NOTE_TEXTS.rotuloConteudo,
        ajuda: CONTENT_NOTE_TEXTS.ajudaCurta,
      })}
      ${moreOptionsHtml(
        html`${variantSelectHtml(content)}
          ${
            selectableVariants(content.idioma).length
              ? html`<p class="field__help">${t.variantHelp}</p>`
              : ''
          }
          <div data-lesson-details-host></div>`
      )}
      <p class="field__help">${t.reviewHelp}</p>
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>
          ${CREATE_NOTEBOOK_TEXTS.cancel}
        </button>
        <button type="button" class="btn btn--primary" data-save-edit>${t.salvar}</button>
      </div>`,
    bind(dialog, close) {
      bindContentNote(dialog);
      // Tipo, campos e etiquetas (E03 2/2): não contam como dia de estudo.
      const details = lessonDetailsEditor(dialog.querySelector('[data-lesson-details-host]'), {
        notebookType: notebookType(notebook),
        mode: session.modo,
        details: lessonDetails(session),
        notebook,
        help: true,
        plain: true,
      });
      const more = bindMoreOptions(dialog, () => {
        const variant = dialog.querySelector('#notebookVariant')?.value;
        const language = settings.get('idiomaInterface');
        return [
          ...(variant
            ? [
                {
                  rotulo: MORE_OPTIONS_TEXTS.variante,
                  // "Inglês EUA": sem parênteses dentro dos do resumo.
                  valor: translate(LANGUAGES[variant].nome, language).replace(/[()（）]/g, ''),
                },
              ]
            : []),
          ...details.summary(),
        ];
      });
      // Com tradução alinhada, a contagem diz quantas traduções os parágrafos novos pedem.
      const count = dialog.querySelector('[data-passage-count]');
      if (count) {
        dialog.querySelector('[data-new-paragraphs]').addEventListener('input', (e) => {
          const total = newPassages(content, e.target.value);
          count.textContent = t.passages.replace('{n}', String(total));
        });
      }
      dialog.querySelector('[data-save-edit]').addEventListener('click', async () => {
        const edit = readEdit(dialog, content);
        const notaConteudo = dialog.querySelector('[data-content-note]').value;
        let chosen;
        try {
          chosen = details.read();
        } catch (error) {
          showNotebookError(dialog, error);
          more.reveal(error);
          return;
        }
        // Outro tipo que o Caderno não aceita: o aviso e "Tornar Misto" (E12). A lição de um
        // arquivo antigo, fora da regra, que fica com o tipo dela, não pede o aviso.
        const answer =
          chosen.tipo !== lessonType(session) && needsMixed(notebook, chosen.tipo)
            ? await askTurnMixed(notebookType(notebook), chosen.tipo)
            : NO_CHANGE;
        if (!answer) return;
        if (edit.remover?.length && !(await confirmRemoval(edit.remover.length))) return;
        const moment = today();
        try {
          edited = saveLessonEdit(
            answer.turnMixed ? turnMixed(notebook) : notebook,
            lessonId,
            { conteudo: edit, detalhes: { ...chosen, notaConteudo } },
            { hoje: moment }
          );
        } catch (error) {
          showNotebookError(dialog, error);
          more.reveal(error);
          return;
        }
        close();
        toast.sucesso(t.edited);
        onSave?.(edited);
        showVersion(edited, {
          hoje: moment,
          evento: STUDY_EVENTS.licaoEditada,
          downloadOptions,
        });
      });
    },
  });
  return closed.then(() => edited);
}
