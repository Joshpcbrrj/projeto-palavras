/**
 * Envio do arquivo do Gerenciar Caderno: a área de arquivos, a leitura com as regras dos Prompts
 * 10 e 11, "Refazer o Caderno" e o começo da sessão com o Caderno enviado.
 */

import { $, html, render } from '../../core/dom.js';
import {
  UPLOAD_STATES,
  readUploadedNotebook,
  uploadState,
} from '../../services/uploaded-notebook.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../../study/open-notebooks.js';
import { hasPendingChanges, startManage } from '../../study/manage-session.js';
import { openedFileName } from '../../study/notebook-name.js';
import { confirmDialog } from '../../ui/dialog.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  rebuildUploadedJson,
  uploadStateHtml,
} from '../../ui/notebookActions.js';
import { toast } from '../../ui/toast.js';
import { fill } from './texts.js';

export function uploadHtml(screen) {
  const { state, errors } = screen.upload;
  const upload = uploadState(state);
  if (upload.state === UPLOAD_STATES.EMPTY && !errors.length && screen.session) return '';
  return uploadStateHtml(upload, errors, { withoutFile: screen.T.semArquivo });
}

export function renderUpload(screen) {
  render($('#manageUpload', screen.root), screen.uploadHtml());
}

export function bind(screen) {
  const r = screen.root;
  const area = $('#manageFileArea', r);
  const input = $('#manageFiles', r);
  input.addEventListener('change', () => {
    const files = Array.from(input.files || []);
    input.value = '';
    screen.open(files);
  });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      input.click();
    }
  });
  ['dragenter', 'dragover'].forEach((type) =>
    area.addEventListener(type, (e) => {
      e.preventDefault();
      area.classList.add('file-area--active');
    })
  );
  ['dragleave', 'drop'].forEach((type) =>
    area.addEventListener(type, () => area.classList.remove('file-area--active'))
  );
  area.addEventListener('drop', (e) => {
    e.preventDefault();
    screen.open(Array.from(e.dataTransfer?.files || []));
  });
  $('#manageUpload', r).addEventListener('click', (e) => {
    if (e.target.closest('[data-choose-json]')) input.click();
    const rebuild = e.target.closest('[data-rebuild-json]');
    if (rebuild) screen.rebuild(rebuild);
  });
  const workspace = $('#manageWorkspace', r);
  workspace.addEventListener('click', (e) => screen.onClick(e));
  workspace.addEventListener('change', (e) => screen.onChange(e));
}

/**
 * Lê os arquivos enviados. O arquivo do outro formato vai para a outra tela (o aviso diz
 * qual). Um Caderno pronto abre a sessão; o leve ou o quebrado sozinho fica aguardando o
 * JSON, e o envio seguinte se junta a ele.
 */
export async function open(screen, files) {
  if (!files.length) return;
  const wrong = files.filter((file) => screen.isWrongFormat(file));
  const others = files.filter((file) => !screen.isWrongFormat(file));
  const waiting = uploadState(screen.upload.state).state === UPLOAD_STATES.WAITING;
  let state = waiting ? screen.upload.state : emptyOpenNotebooksState();
  let errors = wrong.map((file) => fill(screen.outroFormato, { arquivo: file.name }));
  if (others.length) {
    render(
      $('#manageUpload', screen.root),
      html`<p class="field__help">${CREATE_NOTEBOOK_TEXTS.lendo}</p>`
    );
    const read = await readUploadedNotebook(others, {
      state,
      readPdf: screen.deps.readPdf,
      readEpub: screen.deps.readEpub,
      hoje: screen.deps.hoje(),
    });
    state = read.state;
    errors = [...errors, ...read.errors];
  }
  errors.forEach((message) => toast.erro(message));
  await screen.settle(state, errors);
}

/** Abre a sessão com o Caderno pronto ou mostra a situação do envio. */
export async function settle(screen, state, errors) {
  const upload = uploadState(state);
  if (upload.state === UPLOAD_STATES.READY) {
    const started = await screen.startSession(upload.openEntry, upload.completo);
    screen.upload = { state: emptyOpenNotebooksState(), errors: started ? [] : errors };
  } else {
    screen.upload = { state, errors };
  }
  screen.renderUpload();
}

/** "Refazer o Caderno a partir dos conteúdos" (Prompt 11), com o Caderno leve ou quebrado. */
export async function rebuild(screen, button) {
  const { leve: light } = uploadState(screen.upload.state);
  const entry = await rebuildUploadedJson(light, screen.deps.hoje(), button);
  if (!entry) return;
  await screen.settle(registerOpenNotebook(screen.upload.state, entry), []);
  // O botão saiu com o aviso do envio: o foco segue para a área de trabalho.
  $('[data-action="edit-notebook"]', screen.root)?.focus();
}

/**
 * Começa a sessão com o Caderno enviado. Com alterações não baixadas de outro Caderno,
 * pergunta antes.
 * @returns {Promise<boolean>} a sessão começou
 */
export async function startSession(screen, openEntry, fullWithoutJson) {
  if (screen.session && hasPendingChanges(screen.session)) {
    const ok = await confirmDialog({
      titulo: screen.T.trocarTitulo,
      message: screen.T.trocarMensagem,
      confirmDialog: screen.T.trocar,
      perigo: true,
    });
    if (!ok) return false;
  }
  screen.shared = openEntry === screen.selection.entry ? screen.selection : null;
  screen.session = startManage(openEntry.caderno, screen.shared?.entry);
  // O nome do arquivo enviado fica só nesta sessão da tela (E10), nunca no JSON.
  screen.openedName = openedFileName(openEntry);
  screen.fullWithoutJson = fullWithoutJson;
  screen.preview = null;
  screen.previewSeconds = 0;
  screen.resetLocation();
  screen.selected.clear();
  screen.renderWorkspace();
  screen.updatePreview();
  return true;
}
