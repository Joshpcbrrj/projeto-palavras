/**
 * Cópias do Caderno completo para os testes (P10): a do PDF compactada pelo fflate dos
 * testes, a do EPUB com o JSON em `OEBPS/caderno.json`.
 */
import { deflateSync } from 'fflate';
import { MODOS_CADERNO, prepararCopiaCaderno } from '../../js/study/notebook-copy.js';

export const copiaCompletaPdf = (caderno, hoje = new Date()) =>
  prepararCopiaCaderno(caderno, {
    modo: MODOS_CADERNO.COMPLETO,
    formato: 'pdf',
    hoje,
    deflateSync,
  });

export const copiaCompletaEpub = (caderno, hoje = new Date()) =>
  prepararCopiaCaderno(caderno, { modo: MODOS_CADERNO.COMPLETO, formato: 'epub', hoje });
