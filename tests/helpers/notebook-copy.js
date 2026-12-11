/**
 * Cópias do Caderno completo para os testes (P10): a do PDF compactada pelo fflate dos
 * testes, a do EPUB com o JSON em `OEBPS/caderno.json`.
 */
import { deflateSync } from 'fflate';
import { NOTEBOOK_MODES, prepareNotebookCopy } from '../../js/study/notebook-copy.js';

export const fullPdfCopy = (caderno, hoje = new Date()) =>
  prepareNotebookCopy(caderno, {
    modo: NOTEBOOK_MODES.COMPLETO,
    formato: 'pdf',
    hoje,
    deflateSync,
  });

export const fullEpubCopy = (caderno, hoje = new Date()) =>
  prepareNotebookCopy(caderno, { modo: NOTEBOOK_MODES.COMPLETO, formato: 'epub', hoje });
