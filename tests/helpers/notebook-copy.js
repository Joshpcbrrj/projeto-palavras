/**
 * Cópias do Caderno completo para os testes (P10): a do PDF compactada pelo fflate dos
 * testes, a do EPUB com o JSON em `OEBPS/caderno.json`.
 */
import { deflateSync } from 'fflate';
import { NOTEBOOK_MODES, prepareNotebookCopy } from '../../js/study/notebook-copy.js';

export const fullPdfCopy = (notebook, today = new Date()) =>
  prepareNotebookCopy(notebook, {
    modo: NOTEBOOK_MODES.FULL,
    formato: 'pdf',
    hoje: today,
    deflateSync,
  });

export const fullEpubCopy = (notebook, today = new Date()) =>
  prepareNotebookCopy(notebook, { modo: NOTEBOOK_MODES.FULL, formato: 'epub', hoje: today });
