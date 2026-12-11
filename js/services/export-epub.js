/**
 * Exportação de materiais de estudo em EPUB, no mesmo fluxo do PDF: monta o pacote
 * com `prepareExportPackage` (a mesma origem de dados), acrescenta a tradução
 * quando pedida e gera o arquivo para download, sem enviar nada a serviços externos.
 */

import { exportEpub } from '../epub/exporter.js';
import { kitBaseName, prepareExportPackage } from './export.js';

/**
 * Gera e baixa o EPUB de um material.
 * @param {object} data campos de createPackage
 * @param {object} [options] as mesmas de exportMaterialPdf, mais injeções para testes
 * @param {string} [options.nomeArquivo]
 * @param {(etapa: string) => void} [options.aoEtapa]
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportMaterialEpub(
  data,
  { fileName, onStep, loadZip, baixar: download, hoje: today = new Date(), ...options } = {}
) {
  const { pacote: pkg, aviso: notice } = await prepareExportPackage(data, {
    ...options,
    onStep,
    formato: 'EPUB',
  });
  onStep?.('Gerando EPUB…');
  const name = await exportEpub(pkg, {
    fileName: fileName || `${kitBaseName(pkg, today)}.epub`,
    hoje: today,
    ...(loadZip ? { loadZip } : {}),
    ...(download ? { baixar: download } : {}),
  });
  return { pacote: pkg, nome: name, aviso: notice };
}
