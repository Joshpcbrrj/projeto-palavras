/**
 * Ações do card "Cadernos abertos" que mudam os Cadernos da visita: a versão para download, o
 * download pelo painel e o "Baixar separados", "Refazer o JSON", as notas, o "Editar Caderno",
 * a "Novo conteúdo" e o "Editar conteúdo" (fora de Idiomas, os dois levam ao editor geral, parte 1c do
 * Prompt 3). Cada função recebe `visit` como primeiro parâmetro (Prompt
 * 2, Q2): o objeto de `openNotebooks.js` que lê e troca o estado da visita (`visit.state` e
 * `visit.moments`).
 */

import { html } from '../../core/dom.js';
import { LANGUAGE_TYPES, contentRoute } from '../../study/content-editor.js';
import { newLessonTypes, opensInEditor } from '../../study/content-edit.js';
import { suggestedLessonTypes, notebookType } from '../../study/notebook-types.js';
import { navigate } from '../../core/nav.js';
import { NOTEBOOK_FILES, notebookEntry } from '../../files/importer.js';
import {
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  zipMissingNotice,
  downloadNotebookZip,
} from '../../services/notebook-files.js';
import {
  RECOVERY_TEXTS,
  formatText,
  rebuildNotebookJson,
} from '../../services/notebook-recovery.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import { downloadBaseName, openedFileName } from '../../study/notebook-name.js';
import { LESSON_REVIEW_TEXTS } from '../../study/lesson-review-flow.js';
import {
  appendOpenLesson,
  applyOpenNotebookEdit,
  undoOpenMixed,
  applyOpenEdit,
  markDownloaded,
  openNotebookSaveStatus,
  rebuiltJsonName,
  registerOpenNotebook,
  downloadVersion,
} from '../../study/open-notebooks.js';
import { applyOpenNotes } from '../../study/notebook-notes.js';
import { manageHref } from '../../study/home-actions.js';
import { SAVE_STATES, SAVE_STATUS_TEXTS, saveStatus } from '../../study/save-status.js';
import { downloadFromPanel, keepsNotebook } from '../notebookDownload.js';
import { showSaveStatus } from '../saveStatus.js';
import { openEditLesson } from '../notebookEdit.js';
import { openNotesPanel } from '../notebookNotes.js';
import { openEditNotebook } from '../editNotebook.js';
import { chooseLesson } from '../chooseNotebook.js';
import { openNewLesson } from '../writtenLesson.js';
import { chooseNewLessonType } from '../newLessonType.js';
import { confirmDialog } from '../dialog.js';
import { toast } from '../toast.js';
import { currentLanguage, editedBadgeHtml } from './card.js';

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */

/** Formato do arquivo do Caderno pelo nome (para oferecer o leve no mesmo formato). */
const fileFormat = (name) => (/\.epub$/i.test(name) ? NOTEBOOK_FORMATS.EPUB : NOTEBOOK_FORMATS.PDF);

/**
 * Versão para download de um Caderno aberto, com as opções dos arquivos gerados. O Caderno
 * revisado ganha a versão nova antes de qualquer arquivo, e o app avisa que o JSON foi
 * atualizado: o PDF e o EPUB saem desse mesmo JSON (Prompt 22). Os arquivos saem com o nome do
 * arquivo aberto, ou como `caderno_<título>` depois de renomear (E10).
 */
export function versionToDownload(visit, openEntry) {
  let version;
  let fresh;
  ({
    moments: visit.moments,
    versao: version,
    fresh,
  } = downloadVersion(visit.moments, openEntry, { idioma: currentLanguage() }));
  if (fresh && openEntry.reviewed) toast.info(LESSON_REVIEW_TEXTS.jsonAtualizado);
  return {
    caderno: version.caderno,
    options: {
      hoje: version.hoje,
      idiomaInterface: settings.get('idiomaInterface'),
      nomeBase: downloadBaseName(version.caderno, {
        openedName: openedFileName(openEntry),
        renamed: openEntry.renamed,
      }),
    },
  };
}

/** Passa para o jeito separado: o JSON e o Caderno leve no formato do arquivo aberto. */
export async function downloadSeparately(visit, button, openEntry) {
  button.disabled = true;
  try {
    const choice = {
      option: SAVE_OPTIONS.SEPARATE,
      formats: [fileFormat(openEntry.fileName)],
    };
    const { caderno: notebook, options } = versionToDownload(visit, openEntry);
    const result = await downloadNotebookZip(notebook, choice, options);
    result.notices.forEach((notice) => toast.aviso(notice));
    toast.sucesso(SAVE_STATUS_TEXTS.avisoGerado.replace('{nome}', () => result.nome));
    result.missing.forEach(({ arquivo: file }) => toast.erro(zipMissingNotice(file)));
  } catch (error) {
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
  } finally {
    button.disabled = false;
  }
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado (Prompt 11): mostra o que
 * foi recuperado e a lista exata das perdas e, com a confirmação, abre o Caderno refeito.
 * Só o arquivo com a cópia quebrada ganha o registro da quebra (`copiaQuebradaEm`).
 */
export async function rebuildJson(visit, button, light, onChange) {
  const language = currentLanguage();
  button.disabled = true;
  let result;
  try {
    result = await rebuildNotebookJson(light.originalFile, {
      brokenCopy: light.arquivo === NOTEBOOK_FILES.BROKEN,
      idioma: language,
    });
  } catch (error) {
    console.error(error);
    if (button.isConnected) toast.erro(error.message);
    return;
  } finally {
    button.disabled = false;
  }
  if (!button.isConnected) return;
  const { caderno: notebook, losses, summary } = result;
  const ok = await confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    message: formatText(RECOVERY_TEXTS.summary, summary, language),
    details: html`<div data-i18n-ignore data-recovery-losses>
      <p>${translate(RECOVERY_TEXTS.losses, language)}</p>
      <ul>
        ${losses.map((loss) => html`<li>${loss}</li>`)}
      </ul>
    </div>`,
    confirmDialog: RECOVERY_TEXTS.confirmDialog,
  });
  if (!ok || !button.isConnected) return;
  visit.state = registerOpenNotebook(
    visit.state,
    notebookEntry(notebook, rebuiltJsonName(light.fileName))
  );
  onChange();
  toast.sucesso(RECOVERY_TEXTS.sucesso);
}

/**
 * Painel de notas de um Caderno aberto (E02): cada operação passa a ser o Caderno da lista,
 * com a versão nova no próximo download. O link de uma nota para uma lição leva a ela na
 * lista de lições do Caderno.
 */
export function openNotes(visit, index, onChange) {
  const { id } = visit.state.notebooks[index];
  openNotesPanel(visit.state.notebooks[index].caderno, {
    onChange: (notebook) => {
      visit.state = {
        ...visit.state,
        notebooks: visit.state.notebooks.map((c) =>
          c.id === id ? { ...applyOpenNotes(c, notebook), notesChanged: true } : c
        ),
      };
      onChange();
    },
    onLesson: (lessonId) => {
      const position = visit.state.notebooks.findIndex((c) => c.id === id);
      const list = document.querySelector(`[data-notebook-list="${position}"]`);
      list.closest('details').open = true;
      [...list.querySelectorAll('[data-lesson]')]
        .find((lesson) => lesson.dataset.lesson === lessonId)
        ?.focus();
    },
  });
}

/**
 * "Editar Caderno" (E12, no lugar do "Renomear" da E10): título, criador e tipo, com a versão
 * nova no próximo download (que sai como `caderno_<título>` depois de trocar o título) e, depois
 * do "Tornar Misto", o "Desfazer". O foco volta para o botão redesenhado. "Editar um conteúdo"
 * (Prompt 3, Decisão 83) salva o que mudou, pede o conteúdo e abre o "Editar conteúdo" dele.
 */
export async function editOpenNotebook(visit, index, onChange) {
  const entry = visit.state.notebooks[index];
  const { id } = entry;
  const update = (change) => {
    visit.state = {
      ...visit.state,
      notebooks: visit.state.notebooks.map((c) => (c.id === id ? change(c) : c)),
    };
  };
  const outcome = await openEditNotebook(entry.caderno, {
    save: (info) => update((c) => applyOpenNotebookEdit(c, info)),
    undoType: entry.previousType,
    undo: () => update(undoOpenMixed),
    manageHref: manageHref(entry),
    lessons: true,
    manage: () => {
      let selected = visit.state.notebooks.find((c) => c.id === id);
      navigate(manageHref(selected).slice(2), {
        entry: selected,
        fullWithoutJson: !selected.arquivos.some((a) => a.arquivo === NOTEBOOK_FILES.JSON),
        onSaved(version) {
          // Uma geração antiga não pode sobrescrever outra edição da visita.
          if (!visit.state.notebooks.includes(selected)) return;
          const saved = markDownloaded({
            ...selected,
            caderno: version,
            origin: undefined,
            renamed: selected.renamed || version.titulo !== selected.caderno.titulo,
          });
          visit.state = {
            ...visit.state,
            notebooks: visit.state.notebooks.map((c) => (c === selected ? saved : c)),
          };
          selected = saved;
        },
      });
    },
  });
  if (outcome) onChange();
  const position = visit.state.notebooks.findIndex((c) => c.id === id);
  if (outcome === 'lesson') {
    const lessonId = await chooseLesson(visit.state.notebooks[position].caderno);
    const edited = lessonId ? await editOpenLesson(visit, position, lessonId, onChange) : false;
    return edited || visit.state.notebooks[position] !== entry;
  }
  document.querySelector(`[data-edit-notebook="${position}"]`)?.focus();
  return Boolean(outcome);
}

/**
 * "Novo conteúdo" (E11; parte 1c do Prompt 3, D3): primeiro o tipo. Os tipos do editor geral abrem o
 * editor, com este Caderno já escolhido em "Adicionar ao caderno" (`destino`); os de Idiomas, o
 * diálogo de sempre, em que a lição entra no fim do Caderno da lista, com o dia de estudo e a
 * versão nova no próximo download. Num Caderno sem tipo do editor aceito (o de Idiomas), o
 * diálogo abre direto. A lista de lições abre, e o foco volta para o botão redesenhado.
 * @param {object} [deps] injetáveis para testes: `choose` (a escolha do tipo) e `go` (a navegação)
 */
export async function newOpenLesson(
  visit,
  index,
  onChange,
  { choose = chooseNewLessonType, go = navigate } = {}
) {
  const entry = visit.state.notebooks[index];
  const { id } = entry;
  const types = newLessonTypes(entry.caderno);
  let tipo;
  if (types.editor.length) {
    tipo = await choose(entry.caderno, types, suggestedLessonTypes(notebookType(entry.caderno)));
    if (tipo && !LANGUAGE_TYPES.includes(tipo)) {
      go(contentRoute(tipo), { destino: id });
      return false;
    }
  }
  const added =
    tipo === null
      ? false
      : await openNewLesson(entry.caderno, {
          only: LANGUAGE_TYPES,
          tipo,
          add: (lesson, options) => {
            visit.state = {
              ...visit.state,
              notebooks: visit.state.notebooks.map((c) =>
                c.id === id ? appendOpenLesson(c, lesson, options) : c
              ),
            };
          },
        });
  if (added) onChange();
  const position = visit.state.notebooks.findIndex((c) => c.id === id);
  document.querySelector(`[data-new-lesson="${position}"]`)?.focus();
  return added;
}

/**
 * "Editar conteúdo" (Prompt 13, P5d e P5e): a lição editada vira uma versão nova; o Caderno da
 * lista passa a ser ela, para as próximas edições partirem dela. O arquivo enviado não muda.
 * Fora de Idiomas (Decisão 83a), a lição abre no editor geral (`edicao`), que salva no Caderno
 * e volta ao card.
 * @param {object} [deps] injetável para testes: `go` (a navegação)
 */
export async function editOpenLesson(visit, index, lessonId, onChange, { go = navigate } = {}) {
  const openEntry = visit.state.notebooks[index];
  const lesson = openEntry.caderno.sessoes.find((session) => session.id === lessonId);
  if (lesson && opensInEditor(lesson)) {
    go(contentRoute(lesson.tipo), { edicao: { caderno: openEntry.id, licao: lessonId } });
    return false;
  }
  const edited = await openEditLesson(openEntry.caderno, lessonId, {
    onSave: (notebook) => {
      visit.state = {
        ...visit.state,
        notebooks: visit.state.notebooks.map((c, i) =>
          i === index ? applyOpenEdit(openEntry, notebook) : c
        ),
      };
      onChange();
    },
  });
  return Boolean(edited);
}

/**
 * Baixa um arquivo pelo painel de download de um Caderno do card. O JSON (sozinho ou no ZIP)
 * guarda a revisão: sai o selo e o aviso ao sair da tela. A linha de estado (Estabilização 11)
 * diz o que ficou: o Caderno gerado, ou as mudanças ainda só na visita depois do PDF e do EPUB.
 * Uma mudança durante a geração não entra no arquivo: o aviso único da Estabilização 01 diz
 * isso, e a pendência continua.
 * @param {HTMLElement} downloadPanel o painel (`data-notebook-download`)
 * @param {HTMLButtonElement} button o botão do arquivo
 */
export function downloadFromCard(visit, downloadPanel, button) {
  const index = Number(downloadPanel.dataset.notebookDownload);
  const openEntry = visit.state.notebooks[index];
  const { caderno: notebook, options } = versionToDownload(visit, openEntry);
  downloadFromPanel(downloadPanel, button, notebook, options).then((result) => {
    const current = visit.state.notebooks.find((c) => c.id === openEntry.id);
    if (current !== openEntry) {
      if (result && current) toast.info(SAVE_STATUS_TEXTS.editsDuringDownload);
      return;
    }
    const line = downloadPanel.querySelector('[data-save-status]');
    if (!result) {
      showSaveStatus(line, openNotebookSaveStatus(openEntry));
      return;
    }
    if (!keepsNotebook(button)) {
      // O PDF e o EPUB não guardam as mudanças: elas continuam só na visita.
      if (openEntry.pendingDownload) {
        showSaveStatus(line, saveStatus(SAVE_STATES.IN_VISIT, { nome: result.nome }));
      }
      return;
    }
    // O JSON (sozinho ou no ZIP) guarda a revisão: sai o selo e o aviso ao sair da tela.
    visit.state = {
      ...visit.state,
      notebooks: visit.state.notebooks.map((c) =>
        c === openEntry ? markDownloaded(c, result.nome) : c
      ),
    };
    const entry = downloadPanel.closest('.material');
    entry?.querySelector('[data-reviewed-badge]')?.remove();
    entry?.querySelector('[data-combined-badge]')?.remove();
    // A lição editada continua marcada, sem o "ainda não baixado"; renomeado ou com as notas
    // mudadas (sem lição editada), o selo sai com o download.
    const edited = entry?.querySelector('[data-edited-badge]');
    if (openEntry.edited) edited?.replaceWith(htmlElement(editedBadgeHtml(false)));
    else edited?.remove();
    entry?.querySelector('[data-created-notice]')?.remove();
  });
}

/** Um elemento a partir de um template `html`. */
function htmlElement(content) {
  const template = document.createElement('template');
  template.innerHTML = String(content);
  return template.content.firstElementChild;
}
