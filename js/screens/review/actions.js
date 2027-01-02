/**
 * Ações da lista da tela Revisar: estudar, revisar as fracas e as vencidas, converter em
 * Caderno, ouvir, extrair palavras e frases, ver, remover, exportar o TSV e as listas
 * combinadas.
 */

import { TYPES, typeName } from '../../config.js';
import { $, downloadFile } from '../../core/dom.js';
import { ROUTES } from '../../core/nav.js';
import { formatDateBR, slug } from '../../core/utils.js';
import {
  combinedContexts,
  combinedItems,
  combinedMetadata,
  dueItems,
  groupMaterials,
  studyParams,
  textStudyItems,
  weakItems,
} from '../../study/open-materials.js';
import { settings } from '../../services/settings.js';
import { knownTranslations } from '../../services/export.js';
import { generateAnkiTsv } from '../../services/tsv.js';
import { openFrom } from '../../ui/backLink.js';
import { confirmDialog } from '../../ui/dialog.js';
import { exportEpubFromButton, exportPdfFromButton } from '../../ui/exportActions.js';
import { openCreateNotebook } from '../../ui/notebookActions.js';
import { notebookClick } from '../../ui/openNotebooks.js';
import { toast } from '../../ui/toast.js';
import { clearMaterials, openMaterialsList, removeMaterial } from './state.js';

export function bindMaterials(screen) {
  const r = screen.root;
  const materialsArea = $('#materialsArea', r);

  materialsArea.onclick = (e) => {
    const button = e.target.closest('button');
    if (!button) return;

    if (button.id === 'btnClearList') {
      clearMaterials();
      screen.updateList();
      screen.showFileArea();
      return;
    }
    if (notebookClick(button, () => screen.updateList())) {
      // O botão sai junto com a lista: a área de abrir arquivo, que fica, recebe o foco.
      if (button.id === 'btnClearNotebooks') screen.showFileArea();
      return;
    }
    const { combine, combinePdf, combineEpub, language } = button.dataset;
    if (combine) {
      const focus = `[data-combine="${combine}"][data-language="${language}"]`;
      return screen.studyCombined(combine, language, focus);
    }
    if (combinePdf) return screen.exportCombined(button, combinePdf, language, 'PDF');
    if (combineEpub) return screen.exportCombined(button, combineEpub, language, 'EPUB');

    // Um botão de uma lista já redesenhada não tem mais o seu material.
    const material = openMaterialsList()[Number(button.dataset.i ?? button.dataset.queueI)];
    if (!material) return;

    const { action, i, queueI } = button.dataset;
    const position = i === undefined ? `[data-queue-i="${queueI}"]` : `[data-i="${i}"]`;
    const focus = `${position}[data-action="${action}"]`;
    switch (action) {
      case 'estudar':
        screen.navigateStudy(material, material.itens, focus);
        break;
      case 'fracas':
        screen.navigateStudy(material, weakItems(material), focus);
        break;
      case 'vencidas':
        screen.navigateStudy(material, dueItems(material), focus);
        break;
      case 'tsv':
        screen.exportTsv(material);
        break;
      case 'converter':
        // P5b: o material avulso vira a primeira lição de um Caderno novo, com o progresso.
        openCreateNotebook(material, { converter: true });
        break;
      case 'ouvir':
        openFrom(ROUTES.TEXT, { from: ROUTES.REVISAR, focus, params: { material } });
        break;
      case 'palavras':
      case 'frases': {
        const items = textStudyItems(
          material,
          action === 'frases' ? TYPES.SENTENCES : TYPES.WORDS,
          { skipCommonWords: settings.get('ignorarComuns') }
        );
        if (!items.length) return toast.aviso('Nada encontrado neste texto.');
        openFrom(action === 'frases' ? ROUTES.SENTENCES : ROUTES.WORDS, {
          from: ROUTES.REVISAR,
          focus,
          params: { itens: items, idioma: material.idioma },
        });
        break;
      }
      case 'ver': {
        const preview = $(`#previa${button.dataset.i}`, r);
        preview.hidden = !preview.hidden;
        button.setAttribute('aria-expanded', String(!preview.hidden));
        break;
      }
      case 'remover':
        removeMaterial(Number(button.dataset.i));
        screen.updateList();
        break;
    }
  };
}

/** `focus`: o botão usado, que recebe o foco na volta. */
export function navigateStudy(screen, material, items, focus) {
  openFrom(material.tipo === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
    from: ROUTES.REVISAR,
    focus,
    params: studyParams(material, items),
  });
}

export function exportTsv(screen, material) {
  const file = generateAnkiTsv({
    itens: material.itens,
    traducao: material.traducao || [],
    contextos: material.contextos || [],
  });
  downloadFile(
    new Blob([file], { type: 'text/tab-separated-values;charset=utf-8' }),
    `anki_${slug(material.titulo, 30)}.tsv`
  );
}

export function studyCombined(screen, type, language, focus) {
  const items = combinedItems(openMaterialsList(), type, language);
  openFrom(type === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
    from: ROUTES.REVISAR,
    focus,
    params: {
      itens: items,
      contextos: combinedContexts(openMaterialsList(), type, language, items),
      ...combinedMetadata(openMaterialsList(), type, language, items),
      idioma: language,
      // As traduções dos PDFs originais são reaproveitadas no PDF combinado.
      known: knownTranslations(...groupMaterials(openMaterialsList(), type, language)),
    },
  });
}

export async function exportCombined(screen, button, type, language, format = 'PDF') {
  const list = groupMaterials(openMaterialsList(), type, language);
  const items = combinedItems(openMaterialsList(), type, language);
  const ok = await confirmDialog({
    titulo: `Exportar ${format} combinado`,
    message: `Gerar um único ${format} com ${items.length} ${typeName(type)} de ${list.length} arquivos?`,
    confirmDialog: `Gerar ${format}`,
  });
  if (!ok) return;
  const exportFile = format === 'EPUB' ? exportEpubFromButton : exportPdfFromButton;
  await exportFile(
    button,
    {
      tipo: type,
      titulo: `${typeName(type, { uppercase: true })} combinadas (${formatDateBR(new Date())})`,
      idioma: language,
      itens: items,
      contextos: combinedContexts(openMaterialsList(), type, language, items),
      ...combinedMetadata(openMaterialsList(), type, language, items),
      idiomaInterface: settings.get('idiomaInterface'),
    },
    { known: knownTranslations(...list) }
  );
}
