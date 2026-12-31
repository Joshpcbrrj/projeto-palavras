/**
 * Áreas de arquivos da tela Revisar: a escolha por clique, teclado ou arrastar e soltar, e a
 * leitura dos arquivos no leitor de cada área (PDF e outros formatos, e EPUB).
 */

import { ShnError } from '../../contracts/shn.js';
import { $ } from '../../core/dom.js';
import { ROUTES } from '../../core/nav.js';
import { NOTEBOOK_FILES } from '../../files/importer.js';
import { isAudioFile, readFile } from '../../pdf/importer.js';
import { isEpubFile, readEpubFile } from '../../epub/importer.js';
import { isAppFile } from '../../services/external-file.js';
import { viewerFormat } from '../../study/file-parts.js';
import { NOTEBOOK_FORMAT } from '../../study/notebook.js';
import { openInViewer } from '../../ui/fileViewerLink.js';
import { notifyOpenNotebooks, registerNotebookFile } from '../../ui/openNotebooks.js';
import { toast } from '../../ui/toast.js';
import { addMaterial } from './state.js';

/** Textos e leitores de cada área de arquivos: PDF e outros formatos, e EPUB. */
const FORMATS = {
  PDF: {
    read: readFile,
    audio: 'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.`,
  },
  EPUB: {
    read: readEpubFile,
    audio: 'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.`,
  },
};

export function bind(screen) {
  const r = screen.root;
  screen.bindArea($('#fileArea', r), $('#filesInput', r), 'PDF');
  screen.bindArea($('#epubArea', r), $('#epubInput', r), 'EPUB');
  screen.bindMaterials();
}

/** Seleção por clique, teclado ou arrastar e soltar numa área de arquivos. */
export function bindArea(screen, area, input, format) {
  // Um arquivo de fora, escolhido sozinho, abre no visualizador; vários seguem para a lista, onde
  // se combinam (D4 do Prompt 5). O PDF e o EPUB do app abrem aqui mesmo, sem passar por ele.
  const choose = async (files) => {
    const [file] = files;
    const turn = (screen.choosing = {});
    const kind = files.length === 1 && viewerFormat(file);
    if (!kind) {
      screen.open(files, format);
      return;
    }
    if (kind === 'pdf' || kind === 'epub') {
      const status = $('#filesStatus', screen.root);
      status.textContent = `Lendo ${file.name} (1 de 1)…`;
      const own = await isAppFile(file);
      // A pessoa escolheu outro arquivo ou saiu da tela enquanto este era conferido.
      if (screen.choosing !== turn || !area.isConnected) return;
      status.textContent = '';
      if (own) {
        screen.open(files, format);
        return;
      }
    }
    openInViewer({ file, route: ROUTES.REVISAR, focus: `#${area.id}` });
  };
  input.addEventListener('change', () => {
    choose(Array.from(input.files || []));
    input.value = '';
  });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      input.click();
    }
  });
  ['dragenter', 'dragover'].forEach((ev) =>
    area.addEventListener(ev, (e) => {
      e.preventDefault();
      area.classList.add('file-area--active');
    })
  );
  ['dragleave', 'drop'].forEach((ev) =>
    area.addEventListener(ev, () => area.classList.remove('file-area--active'))
  );
  area.addEventListener('drop', (e) => {
    e.preventDefault();
    choose(Array.from(e.dataTransfer?.files || []));
  });
}

/**
 * Abre os arquivos escolhidos numa das áreas.
 * @param {File[]} selected
 * @param {'PDF'|'EPUB'} [format] área de origem: define o leitor usado
 */
export async function open(screen, selected, format = 'PDF') {
  const { read, audio, audios: audiosText } = FORMATS[format];
  // O MP3 do kit costuma estar na mesma pasta do PDF/EPUB: é ignorado, pois o arquivo
  // já guarda todo o conteúdo e a data de revisão.
  const files = selected.filter((a) => !isAudioFile(a));
  const audios = selected.length - files.length;
  if (audios) toast.info(audios === 1 ? audio : audiosText(audios));
  if (!files.length) return;
  const status = $('#filesStatus', screen.root);
  const errors = [];
  let openedCount = 0;
  let openedFull = false;
  let openedBroken = false;

  for (const [n, file] of files.entries()) {
    status.textContent = `Lendo ${file.name} (${n + 1} de ${files.length})…`;
    try {
      if (format === 'PDF' && isEpubFile(file)) {
        throw new Error(`"${file.name}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.`);
      }
      const materials = await read(file);
      for (const material of materials) {
        openedCount++;
        if (material.formato === NOTEBOOK_FORMAT) {
          if (material.arquivo === NOTEBOOK_FILES.FULL) openedFull = true;
          if (material.arquivo === NOTEBOOK_FILES.BROKEN) openedBroken = true;
          registerNotebookFile(material, file);
          if (material.caderno) screen.openedIds.push(material.caderno.id);
          continue;
        }
        addMaterial(material);
      }
    } catch (error) {
      // Um `.shn` recusado é resposta ao arquivo, e não defeito do app.
      if (!(error instanceof ShnError)) console.error(error);
      errors.push(error.message || `Falha ao ler ${file.name}.`);
    }
  }

  status.textContent = '';
  screen.updateList();
  if (openedCount)
    toast.sucesso(openedCount === 1 ? 'Arquivo aberto.' : `${openedCount} arquivos abertos.`);
  notifyOpenNotebooks({ openedFull, openedBroken });
  errors.forEach((message) => toast.erro(message));
}
