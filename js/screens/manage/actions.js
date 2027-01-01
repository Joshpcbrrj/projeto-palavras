/**
 * Ações do Gerenciar Caderno: as operações do Prompt 24 (mover, apagar, níveis, datas, estudo e
 * modo de revisão), o "Editar Caderno", o "Desfazer" e o download da versão nova.
 */

import { html, render, $ } from '../../core/dom.js';
import { downloadManagedNotebook } from '../../application/manage-download.js';
import {
  moveLesson,
  removeLesson as removeNotebookLesson,
  removePage as removeNotebookPage,
  reviewDateNotice,
  setItemLevel,
  setLessonStudy,
  setReviewDate,
  setReviewMode,
} from '../../study/notebook-manage.js';
import { notebookErrorMessage } from '../../study/notebook-material.js';
import {
  changeNotebookType,
  editNotebookInfo,
  mixedUndoType,
} from '../../study/notebook-type-change.js';
import { reviewModeText } from '../../study/notebook-content.js';
import {
  applyChange,
  chosenReviewMode,
  describeChange,
  hasPendingChanges,
  levelChangeKey,
  lessonItems,
  notebookEditChange,
  undoChange,
} from '../../study/manage-session.js';
import { SAVE_STATES, SAVE_STATUS_TEXTS, saveStatus } from '../../study/save-status.js';
import { confirmDialog } from '../../ui/dialog.js';
import { openEditNotebook } from '../../ui/editNotebook.js';
import { showSaveStatus } from '../../ui/saveStatus.js';
import { toast } from '../../ui/toast.js';
import { fill, uiLanguage } from './texts.js';

/** Aplica uma operação do Prompt 24 e guarda a alteração; um erro vira aviso. */
export function apply(screen, operation, description) {
  let notebook;
  try {
    notebook = operation(screen.notebook);
  } catch (error) {
    toast.erro(notebookErrorMessage(error, uiLanguage()));
    return false;
  }
  screen.session = applyChange(screen.session, notebook, description);
  screen.selected.clear();
  screen.refresh();
  screen.schedulePreview();
  return true;
}

export function lessonNumber(screen, lessonId) {
  return screen.notebook.sessoes.findIndex((l) => l.id === lessonId) + 1;
}

export function onClick(screen, e) {
  const panel = e.target.closest('[data-notebook-download]');
  const download = e.target.closest('[data-download]');
  if (panel && download) {
    screen.download(panel, download);
    return;
  }
  const button = e.target.closest('button[data-action]');
  if (!button) return;
  const id = button.dataset.lessonId;
  const actions = {
    preview: () => screen.updatePreview(),
    goto: () => screen.view.gotoLesson(id),
    up: () => screen.move(id, -1),
    down: () => screen.move(id, 1),
    'remove-lesson': () => screen.removeLesson(id),
    'remove-page': () => screen.removePage(),
    'select-all': () => screen.selectAll(),
    'edit-notebook': () => screen.editNotebook(),
    level: () => screen.setLevel(button.dataset.level),
    undo: () => screen.undo(),
    ...screen.view.viewerActions(button),
  };
  actions[button.dataset.action]?.();
}

export function onChange(screen, e) {
  const field = e.target;
  if (field.name === 'manageView') {
    screen.setView(field.value);
    return;
  }
  if (screen.view.onViewerChange(field)) return;
  if (field.dataset.item !== undefined) {
    const index = Number(field.dataset.item);
    if (field.checked) screen.selected.add(index);
    else screen.selected.delete(index);
  } else if (field.dataset.reviewDate !== undefined) {
    screen.changeDate(field.dataset.reviewDate, field.value);
  } else if (field.dataset.study !== undefined) {
    screen.changeStudy(field.dataset.study, field.checked);
  } else if (field.id === 'manageReviewMode' || field.id === 'manageReviewDays') {
    screen.changeMode();
  }
}

export function move(screen, lessonId, step) {
  const n = screen.lessonNumber(lessonId);
  screen.apply(
    (notebook) => moveLesson(notebook, lessonId, n - 1 + step),
    describeChange('moverLicao', { n, total: n + step })
  );
}

export async function removeLesson(screen, lessonId) {
  const T = screen.T;
  const n = screen.lessonNumber(lessonId);
  const ok = await confirmDialog({
    titulo: fill(T.apagarLicaoTitulo, { n }),
    message: T.apagarLicaoMensagem,
    confirmDialog: T.apagar,
    perigo: true,
  });
  if (!ok) return;
  screen.apply(
    (notebook) => removeNotebookLesson(notebook, lessonId),
    describeChange('apagarLicao', { n })
  );
}

/** Apaga a página (ou seção) mostrada, com a lista dos itens antes da confirmação. */
export async function removePage(screen) {
  const T = screen.T;
  if (!screen.previewCurrent) return;
  const { pages } = screen.preview;
  const located = screen.view.located();
  const items = lessonItems(screen.notebook, located.id, located.itens);
  const ok = await confirmDialog({
    titulo: T.apagarPaginaTitulo,
    message: T.apagarPaginaMensagem,
    details: html`<ul data-i18n-ignore data-page-items>
      ${items.map(({ texto: text }) => html`<li>${text}</li>`)}
    </ul>`,
    confirmDialog: T.apagar,
    perigo: true,
  });
  if (!ok) return;
  screen.apply(
    (notebook) => removeNotebookPage(notebook, pages, located.id, located.pagina),
    describeChange(screen.view.pageChangeKey, { n: located.numero, total: located.pagina })
  );
}

export function selectAll(screen) {
  const boxes = [...screen.root.querySelectorAll('input[data-item]')];
  const all = boxes.every((box) => box.checked);
  for (const box of boxes) {
    box.checked = !all;
    if (box.checked) screen.selected.add(Number(box.dataset.item));
    else screen.selected.delete(Number(box.dataset.item));
  }
}

export function setLevel(screen, level) {
  if (!screen.previewCurrent) return;
  const indices = [...screen.selected].sort((a, b) => a - b);
  if (!indices.length) {
    toast.aviso(screen.T.escolhaItem);
    return;
  }
  const located = screen.view.located();
  // O nível muda o desenho do item ("Revisar" ganha destaque): a prévia é gerada de novo,
  // como nas outras alterações.
  screen.apply(
    (notebook) => setItemLevel(notebook, located.id, indices, level),
    describeChange(levelChangeKey(level, indices.length), {
      n: located.numero,
      total: indices.length,
    })
  );
}

export function changeDate(screen, lessonId, date) {
  const n = screen.lessonNumber(lessonId);
  const applied = screen.apply(
    (notebook) => setReviewDate(notebook, lessonId, date),
    describeChange('dataRevisao', { n, data: date })
  );
  const notice = applied && reviewDateNotice(date, { hoje: screen.deps.hoje() });
  if (notice) toast.aviso(notice);
}

export function changeStudy(screen, lessonId, study) {
  const n = screen.lessonNumber(lessonId);
  screen.apply(
    (notebook) => setLessonStudy(notebook, lessonId, study),
    describeChange(study ? 'estudar' : 'naoEstudar', { n })
  );
}

export function changeMode(screen) {
  const mode = chosenReviewMode(
    $('#manageReviewMode', screen.root).value,
    $('#manageReviewDays', screen.root).value
  );
  let notebook;
  try {
    notebook = setReviewMode(screen.notebook, mode);
  } catch (error) {
    toast.erro(notebookErrorMessage(error, uiLanguage()));
    // Os campos voltam ao modo que o Caderno tem.
    render($('#manageData', screen.root), screen.dataHtml());
    return;
  }
  // A descrição usa o texto do painel, em português (traduzido pelo modelo na tela).
  screen.apply(
    () => notebook,
    describeChange('modoRevisao', { t: reviewModeText(notebook, 'pt-BR') })
  );
}

/**
 * "Editar Caderno" (E12, no lugar do "Renomear" da E10): título, criador e tipo entram como
 * uma alteração, com o "Desfazer" da sessão. Depois do "Tornar Misto" (o Caderno enviado não
 * era Misto), o diálogo também volta ao tipo anterior. O erro do validador fica no diálogo. A
 * alteração é aplicada depois que o diálogo fecha, como no card: redesenhar com o modal aberto
 * cria o botão na parte inerte da página, e o WebKit recusa o foco nele. O foco volta para o
 * botão redesenhado.
 */
export async function editNotebook(screen) {
  const current = screen.notebook;
  const undoType = mixedUndoType(current, screen.session.origin);
  let edited = null;
  await openEditNotebook(current, {
    save: (info) => {
      edited = editNotebookInfo(current, info);
    },
    undoType: undoType ?? undefined,
    undo: () => {
      edited = changeNotebookType(current, undoType);
    },
  });
  const description = notebookEditChange(current, edited);
  if (description) {
    const notebook = edited;
    screen.apply(() => notebook, description);
  }
  screen.root.querySelector('[data-action="edit-notebook"]')?.focus();
}

export function undo(screen) {
  screen.session = undoChange(screen.session);
  screen.selected.clear();
  screen.refresh();
  screen.schedulePreview();
  toast.info(screen.T.desfeita);
}

/**
 * Baixa a versão nova: a do arquivo enviado + 1, com o mesmo momento para todos os
 * arquivos do mesmo Caderno. O JSON (sozinho ou no ZIP) guarda as alterações.
 */
export async function download(screen, panel, button) {
  const notebook = screen.notebook;
  if (screen.momentFor !== notebook) {
    screen.moment = screen.deps.hoje();
    screen.momentFor = notebook;
  }
  const { session, visit, moment, shared, deps } = screen;
  // A tela continua (recebe os avisos do arquivo) e, além disso, sem alteração nova (quita a
  // pendência). Uma alteração durante a geração não entra no arquivo (Estabilização 11).
  const alive = () => screen.visit === visit;
  const isCurrent = () => alive() && screen.session === session;
  let sent = null;
  let saved;
  try {
    saved = await downloadManagedNotebook(
      {
        session,
        moment,
        file: button.dataset.download,
        openedName: screen.openedName,
        renamed: shared?.entry.renamed,
      },
      {
        prepare: deps.prepareDownload,
        isCurrent,
        send: async (version, nomeBase) => {
          sent = await deps.downloadFromPanel(
            panel,
            button,
            version,
            {
              hoje: moment,
              idiomaInterface: uiLanguage(),
              nomeBase,
              ...deps.downloadOptions,
            },
            alive
          );
          return sent;
        },
      }
    );
  } catch (error) {
    if (isCurrent()) toast.erro(notebookErrorMessage(error, uiLanguage()));
    return;
  }
  if (!alive()) return;
  if (sent && screen.session !== session) toast.info(SAVE_STATUS_TEXTS.editsDuringDownload);
  if (!saved) {
    // O PDF e o EPUB não guardam as alterações: a linha do painel diz isso.
    if (sent && hasPendingChanges(screen.session)) {
      showSaveStatus(
        panel.querySelector('[data-save-status]'),
        saveStatus(SAVE_STATES.IN_VISIT, { nome: sent.nome })
      );
    }
    return;
  }
  shared?.onSaved(saved.version);
  screen.session = saved.session;
  render($('#managePending', screen.root), screen.pendingHtml());
}
