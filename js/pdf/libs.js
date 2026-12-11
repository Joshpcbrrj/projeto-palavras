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

let workerUrl;

/**
 * Worker do pdf.js, conferido pelo hash. O `new Worker` não aceita `integrity`, e o pdf.js
 * abriria um worker de outra origem por um `import()` sem conferência. O `fetch` com
 * `integrity` recusa outro conteúdo, e a URL `blob:` é da mesma origem do app (a CSP
 * permite `worker-src blob:`). Uma falha de rede pode ser tentada de novo.
 */
function verifiedWorkerUrl() {
  workerUrl ??= (async () => {
    let response;
    try {
      response = await fetch(CDN.pdfjsWorker, { integrity: CDN_INTEGRITY.pdfjsWorker });
    } catch {
      response = null;
    }
    if (!response?.ok) {
      throw new Error(`Não foi possível carregar ${CDN.pdfjsWorker}. Verifique sua conexão.`);
    }
    const blob = new Blob([await response.arrayBuffer()], { type: 'text/javascript' });
    return URL.createObjectURL(blob);
  })().catch((error) => {
    workerUrl = undefined;
    throw error;
  });
  return workerUrl;
}

/**
 * pdf.js 4.10 (build legacy), carregado como módulo ES por `<script type="module">`, que
 * aceita a integridade (SRI). O módulo se expõe em `globalThis.pdfjsLib`.
 */
export async function getPdfJs() {
  if (!globalThis.pdfjsLib) {
    await loadScript(CDN.pdfjs, CDN_INTEGRITY.pdfjs, { module: true });
  }
  const pdfjsLib = globalThis.pdfjsLib;
  if (!pdfjsLib) throw new Error('A biblioteca de leitura de PDF não está disponível.');
  const options = pdfjsLib.GlobalWorkerOptions;
  if (options && !options.workerSrc) options.workerSrc = await verifiedWorkerUrl();
  return pdfjsLib;
}
