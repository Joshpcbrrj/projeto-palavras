/**
 * Carrega as bibliotecas de PDF somente quando necessário,
 * deixando a abertura do app mais rápida.
 */

import { CDN, CDN_INTEGRITY } from '../config.js';
import { loadScript } from '../core/dom.js';

export async function getJsPdf() {
  if (!globalThis.jspdf?.jsPDF) await loadScript(CDN.jsPDF, CDN_INTEGRITY.jsPDF);
  const jsPDF = globalThis.jspdf?.jsPDF;
  if (!jsPDF) throw new Error('A biblioteca de geração de PDF não está disponível.');
  return jsPDF;
}

export async function getPdfJs() {
  if (!globalThis.pdfjsLib) await loadScript(CDN.pdfjs, CDN_INTEGRITY.pdfjs);
  const pdfjsLib = globalThis.pdfjsLib;
  if (!pdfjsLib) throw new Error('A biblioteca de leitura de PDF não está disponível.');
  if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfjsWorker;
  }
  return pdfjsLib;
}
