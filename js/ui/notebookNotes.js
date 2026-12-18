/**
 * Notas pessoais do Caderno no app (E02, Decisão 57): o painel aberto pelo botão "Notas" de
 * cada Caderno no card "Cadernos abertos".
 *
 * - A lista das notas, com "Editar" e "Apagar" (com confirmação), "Nova nota" e a caixa que
 *   liga e desliga a seção "Notas" no PDF e no EPUB (desligada, as notas continuam guardadas).
 * - O editor: o título, a barra de formatação (negrito, itálico, títulos, listas, checkbox e
 *   link para uma lição ou nota do Caderno) e a visualização. Na tela larga, o texto fica à
 *   esquerda e a visualização à direita; na estreita, os botões "Editar" e "Ver" alternam.
 * - Na visualização, o link para uma lição leva a ela na lista do Caderno; o link para uma
 *   nota abre a nota; o link quebrado aparece como texto, com o aviso.
 *
 * As operações são as funções puras de `study/notebook-notes.js`; o card guarda o Caderno
 * novo em memória, e a versão nova sai no próximo download. Nada é salvo no navegador.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html, render } from '../core/dom.js';
import { FORMATS, formatSelection, markdownHtml } from '../core/markdown.js';
import { formatShortDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { BROKEN_LINK_NOTICE, linkTargets } from '../study/internal-links.js';
import { MAX_NOTE_SIZE, notebookNotes, notesEnabled } from '../study/notebook.js';
import { NOTES_TEXTS, resolvedNoteBlocks } from '../study/notebook-content.js';
import { createNote, deleteNote, editNote, setNotesEnabled } from '../study/notebook-notes.js';
import { confirmDialog, openDialog } from './dialog.js';
import { toast } from './toast.js';

/** Textos do painel (traduzidos pelo catálogo, nos 8 idiomas). */
export const NOTES_UI_TEXTS = Object.freeze({
  botao: 'Notas',
  desligadas: 'Notas desligadas · {n} guardadas',
  vazio:
    'Nenhuma nota ainda. As notas guardam o que você quiser lembrar, com links para os conteúdos.',
  ativas: 'Mostrar a seção "Notas" no PDF e no EPUB',
  ativasAjuda: 'Desligada, as notas continuam guardadas no Caderno.',
  nova: 'Nova nota',
  editar: 'Editar',
  apagar: 'Apagar',
  fechar: 'Fechar',
  titulo: 'Título',
  texto: 'Texto',
  barra: 'Formatação',
  negrito: 'Negrito',
  italico: 'Itálico',
  titulo1: 'Título 1',
  titulo2: 'Título 2',
  titulo3: 'Título 3',
  lista: 'Lista',
  numerada: 'Lista numerada',
  tarefas: 'Checkbox',
  linkPara: 'Link para',
  inserirLink: 'Inserir link',
  visualizacao: 'Visualização',
  modoEditar: 'Editar',
  modoVer: 'Ver',
  salvar: 'Salvar nota',
  voltar: 'Voltar às notas',
  salva: 'Nota salva.',
  apagada: 'Nota apagada.',
  apagarTitulo: 'Apagar a nota?',
  apagarMensagem:
    'A nota "{titulo}" sai do Caderno na versão nova. O arquivo que você já tem continua com ela.',
  descartarTitulo: 'Descartar as mudanças?',
  descartarMensagem: 'A nota tem mudanças que ainda não foram salvas.',
  descartar: 'Descartar',
  ajuda:
    'Markdown simples: # título, **negrito**, *itálico*, - lista, 1. lista, - [ ] checkbox. Links só para conteúdos e notas deste Caderno.',
});

const t = NOTES_UI_TEXTS;
const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Botões da barra: formato, texto (lido pelo leitor de tela) e o rótulo visível. */
const TOOLBAR = [
  [FORMATS.BOLD, t.negrito, html`<strong>B</strong>`],
  [FORMATS.ITALIC, t.italico, html`<em>I</em>`],
  [FORMATS.H1, t.titulo1, 'H1'],
  [FORMATS.H2, t.titulo2, 'H2'],
  [FORMATS.H3, t.titulo3, 'H3'],
  [FORMATS.BULLETS, t.lista, '•'],
  [FORMATS.NUMBERED, t.numerada, '1.'],
  [FORMATS.TASKS, t.tarefas, '☐'],
];

/**
 * Linha do botão "Notas" de um Caderno no card: o total e, com a seção desligada, o aviso
 * de quantas estão guardadas.
 * @param {object} notebook
 * @param {number} index Caderno na lista
 */
export function notesButtonHtml(notebook, index) {
  const total = notebookNotes(notebook).length;
  return html`<div class="actions notebook-notes__actions">
    <button type="button" class="btn btn--secondary btn--small" data-notebook-notes="${index}">
      📝 <span>${t.botao}</span> (${total})
    </button>
    ${
      notesEnabled(notebook)
        ? ''
        : html`<span class="badge badge--neutral" data-notes-off
            >${t.desligadas.replace('{n}', String(total))}</span
          >`
    }
  </div>`;
}

/** Visualização de uma nota: o Markdown com os links resolvidos. */
export function notePreviewHtml(notebook, markdown, language = currentLanguage()) {
  return markdownHtml(resolvedNoteBlocks(notebook, markdown, language), {
    tituloBase: 3,
    link: (span, inner) =>
      span.link.rotulo
        ? html`<a
            href="#${span.link.destino}:${span.link.id}"
            data-preview-link="${span.link.destino}"
            data-target="${span.link.id}"
            title="${span.link.rotulo}"
            >${inner}</a
          >`
        : html`<span class="note-link--broken" data-broken-link title="${translate(BROKEN_LINK_NOTICE, language)}"
            >${inner}<span class="sr-only"> (${translate(BROKEN_LINK_NOTICE, language)})</span></span
          >`,
    checkbox: (marked) =>
      html`<input type="checkbox" disabled ${marked ? html`checked` : ''} aria-label="${translate(t.tarefas, language)}" /> `,
  });
}

/** Lista das notas, com a caixa da seção e "Nova nota". */
function listHtml(notebook) {
  const language = currentLanguage();
  const notes = notebookNotes(notebook);
  return html`<label class="checkbox notebook-notes__toggle">
      <input type="checkbox" data-notes-enabled ${notesEnabled(notebook) ? html`checked` : ''} />
      <span>${t.ativas}</span>
    </label>
    <p class="field__help">${t.ativasAjuda}</p>
    ${
      notes.length
        ? html`<ol class="notebook-notes__list" data-notes-list>
            ${notes.map(
              (note, i) => html`<li class="notebook-notes__item" data-note="${note.id}">
                <p class="notebook-notes__title">
                  <strong>${translate(`Nota ${i + 1}`, language)}</strong> ·
                  <span data-i18n-ignore>${note.titulo}</span>
                </p>
                <p class="material__meta" data-i18n-ignore>
                  ${translate(NOTES_TEXTS.ultimaEdicao, language)}:
                  ${formatShortDate(note.dataEdicao, language)} ·
                  ${translate(NOTES_TEXTS.edicoes, language)}: ${note.edicoes}
                </p>
                <div class="actions">
                  <button type="button" class="btn btn--secondary btn--small" data-edit-note="${note.id}">
                    ${t.editar}
                  </button>
                  <button type="button" class="btn btn--ghost btn--small" data-delete-note="${note.id}">
                    ${t.apagar}
                  </button>
                </div>
              </li>`
            )}
          </ol>`
        : html`<p class="field__help" data-notes-empty>${t.vazio}</p>`
    }
    <p class="notebook-notice" data-notes-status data-i18n-ignore role="alert"></p>
    <div class="dialog__actions">
      <button type="button" class="btn btn--ghost" data-close>${t.fechar}</button>
      <button type="button" class="btn btn--primary" data-new-note>${t.nova}</button>
    </div>`;
}

/** Editor de uma nota (nova, sem `note`): título, barra, texto e visualização. */
function editorHtml(notebook, note) {
  const language = currentLanguage();
  const targets = linkTargets(notebook, language).filter((target) => target.id !== note?.id);
  return html`<label class="field">
      <span class="field__label">${t.titulo}</span>
      <input class="input" data-note-title maxlength="200" value="${note?.titulo ?? ''}" />
    </label>
    <div class="notes-toolbar" role="toolbar" aria-label="${t.barra}" data-notes-toolbar>
      ${TOOLBAR.map(
        ([format, label, face]) => html`<button
          type="button"
          class="btn btn--ghost btn--small"
          data-format="${format}"
          title="${label}"
        >
          <span aria-hidden="true">${face}</span><span class="sr-only">${label}</span>
        </button>`
      )}
      <label class="notes-toolbar__link">
        <span class="sr-only">${t.linkPara}</span>
        <select class="input" data-link-target>
          ${targets.map(
            (target, i) => html`<option value="${i}" data-i18n-ignore>${target.titulo}</option>`
          )}
        </select>
      </label>
      <button type="button" class="btn btn--ghost btn--small" data-format="${FORMATS.LINK}">
        🔗 ${t.inserirLink}
      </button>
    </div>
    <div class="notes-editor__modes" role="group" aria-label="${t.visualizacao}">
      <button type="button" class="btn btn--ghost btn--small" data-editor-mode="editar" aria-pressed="true">
        ${t.modoEditar}
      </button>
      <button type="button" class="btn btn--ghost btn--small" data-editor-mode="ver" aria-pressed="false">
        ${t.modoVer}
      </button>
    </div>
    <div class="notes-editor" data-notes-editor>
      <label class="field notes-editor__text">
        <span class="field__label">${t.texto}</span>
        <textarea class="input" rows="14" maxlength="${MAX_NOTE_SIZE}" data-note-markdown>${note?.markdown ?? ''}</textarea>
        <span class="field__help">${t.ajuda}</span>
      </label>
      <section class="notes-editor__preview" aria-label="${t.visualizacao}">
        <p class="field__label">${t.visualizacao}</p>
        <div class="note-preview" data-note-preview data-i18n-ignore>
          ${notePreviewHtml(notebook, note?.markdown ?? '', language)}
        </div>
      </section>
    </div>
    <p class="notebook-notice" data-notes-status data-i18n-ignore role="alert"></p>
    <div class="dialog__actions">
      <button type="button" class="btn btn--ghost" data-notes-back>${t.voltar}</button>
      <button type="button" class="btn btn--primary" data-save-note>${t.salvar}</button>
    </div>`;
}

/**
 * Abre o painel de notas de um Caderno aberto.
 * @param {object} notebook Caderno aberto (validado)
 * @param {object} [options]
 * @param {(caderno: object) => void} [options.onChange] recebe o Caderno depois de cada
 *   operação (nova nota, edição, apagar, ligar ou desligar a seção)
 * @param {(lessonId: string) => void} [options.onLesson] link da visualização para uma lição
 * @param {() => Date} [options.hoje]
 * @returns {{closed: Promise<string|null>}}
 */
export function openNotesPanel(
  notebook,
  { onChange, onLesson, hoje: today = () => new Date() } = {}
) {
  let current = notebook;
  // Nota aberta no editor: `null` na lista, `{id: null}` numa nota nova.
  let editing = null;
  let saved = { titulo: '', markdown: '' };

  const change = (next) => {
    if (next === current) return;
    current = next;
    onChange?.(next);
  };
  const status = (dialog, error) => {
    dialog.querySelector('[data-notes-status]').textContent = translate(
      error.message,
      currentLanguage()
    );
  };
  const typed = (dialog) => ({
    titulo: dialog.querySelector('[data-note-title]').value,
    markdown: dialog.querySelector('[data-note-markdown]').value,
  });
  const unsaved = (dialog) => {
    const now = typed(dialog);
    return now.titulo.trim() !== saved.titulo.trim() || now.markdown !== saved.markdown;
  };
  const confirmDiscard = (dialog) =>
    !unsaved(dialog) ||
    confirmDialog({
      titulo: t.descartarTitulo,
      message: t.descartarMensagem,
      confirmDialog: t.descartar,
      perigo: true,
    });

  const showList = () => {
    editing = null;
    panel.update({ titulo: t.botao, body: listHtml(current), focus: '[data-new-note]' });
    panel.dialogo.querySelector('[data-new-note]').focus();
  };
  const showEditor = (id) => {
    const note = id ? notebookNotes(current).find((n) => n.id === id) : null;
    editing = { id: note?.id ?? null };
    saved = { titulo: note?.titulo ?? '', markdown: note?.markdown ?? '' };
    panel.update({ titulo: note ? t.editar : t.nova, body: editorHtml(current, note) });
    panel.dialogo.querySelector('[data-note-title]').focus();
  };

  const bindList = (dialog) => {
    dialog.querySelector('[data-notes-enabled]').addEventListener('change', (e) => {
      change(setNotesEnabled(current, e.target.checked));
    });
    dialog.querySelector('[data-new-note]').addEventListener('click', () => showEditor(null));
    dialog.querySelector('[data-notes-list]')?.addEventListener('click', async (e) => {
      const edit = e.target.closest('[data-edit-note]');
      if (edit) {
        showEditor(edit.dataset.editNote);
        return;
      }
      const remove = e.target.closest('[data-delete-note]');
      if (!remove) return;
      const note = notebookNotes(current).find((n) => n.id === remove.dataset.deleteNote);
      const ok = await confirmDialog({
        titulo: t.apagarTitulo,
        message: translate(t.apagarMensagem, currentLanguage()).replace('{titulo}', note.titulo),
        confirmDialog: t.apagar,
        perigo: true,
      });
      if (!ok) return;
      change(deleteNote(current, note.id));
      toast.sucesso(t.apagada);
      showList();
    });
  };

  const bindEditor = (dialog) => {
    const textarea = dialog.querySelector('[data-note-markdown]');
    const preview = dialog.querySelector('[data-note-preview]');
    const editor = dialog.querySelector('[data-notes-editor]');
    const redraw = () => {
      // A visualização usa o mesmo Markdown que o PDF e o EPUB.
      render(preview, notePreviewHtml(current, textarea.value));
    };
    textarea.addEventListener('input', redraw);
    dialog.querySelector('[data-notes-toolbar]').addEventListener('click', (e) => {
      const button = e.target.closest('[data-format]');
      if (!button) return;
      const { format } = button.dataset;
      const targets = linkTargets(current, currentLanguage()).filter((x) => x.id !== editing.id);
      const target =
        format === FORMATS.LINK
          ? targets[Number(dialog.querySelector('[data-link-target]').value)]
          : undefined;
      const result = formatSelection(
        textarea.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        format,
        target
      );
      textarea.value = result.texto.slice(0, MAX_NOTE_SIZE);
      textarea.focus();
      textarea.setSelectionRange(result.inicio, result.fim);
      redraw();
    });
    for (const mode of dialog.querySelectorAll('[data-editor-mode]')) {
      mode.addEventListener('click', () => {
        const view = mode.dataset.editorMode === 'ver';
        editor.classList.toggle('notes-editor--view', view);
        for (const other of dialog.querySelectorAll('[data-editor-mode]')) {
          other.setAttribute('aria-pressed', String(other === mode));
        }
      });
    }
    preview.addEventListener('click', async (e) => {
      const link = e.target.closest('[data-preview-link]');
      if (!link) return;
      e.preventDefault();
      if (!(await confirmDiscard(dialog))) return;
      if (link.dataset.previewLink === 'nota') {
        showEditor(link.dataset.target);
        return;
      }
      panel.fechar();
      onLesson?.(link.dataset.target);
    });
    dialog.querySelector('[data-notes-back]').addEventListener('click', async () => {
      if (await confirmDiscard(dialog)) showList();
    });
    dialog.querySelector('[data-save-note]').addEventListener('click', () => {
      const values = typed(dialog);
      const moment = today();
      try {
        change(
          editing.id
            ? editNote(current, editing.id, values, { hoje: moment })
            : createNote(current, values, { hoje: moment }).caderno
        );
      } catch (error) {
        status(dialog, error);
        return;
      }
      toast.sucesso(t.salva);
      showList();
    });
  };

  const panel = openDialog({
    wide: true,
    titulo: t.botao,
    body: listHtml(current),
    focus: '[data-new-note]',
    bind(dialog) {
      if (editing) bindEditor(dialog);
      else bindList(dialog);
    },
  });
  return { closed: panel.closed };
}
