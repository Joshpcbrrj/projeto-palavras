/**
 * Exportação de materiais de estudo em EPUB, no mesmo fluxo do PDF: monta o pacote
 * com `prepararPacoteExportacao` (a mesma origem de dados), acrescenta a tradução
 * quando pedida e gera o arquivo para download, sem enviar nada a serviços externos.
 */

import { exportEpub } from '../epub/exporter.js';
import { kitBaseName, prepareExportPackage } from './export.js';

/**
 * Gera e baixa o EPUB de um material.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] as mesmas de exportarMaterialPdf, mais injeções para testes
 * @param {string} [opcoes.nomeArquivo]
 * @param {(etapa: string) => void} [opcoes.aoEtapa]
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportMaterialEpub(
  dados,
  { nomeArquivo, aoEtapa, carregarZip, baixar, hoje = new Date(), ...opcoes } = {}
) {
  const { pacote, aviso } = await prepareExportPackage(dados, {
    ...opcoes,
    aoEtapa,
    formato: 'EPUB',
  });
  aoEtapa?.('Gerando EPUB…');
  const nome = await exportEpub(pacote, {
    nomeArquivo: nomeArquivo || `${kitBaseName(pacote, hoje)}.epub`,
    hoje,
    ...(carregarZip ? { carregarZip } : {}),
    ...(baixar ? { baixar } : {}),
  });
  return { pacote, nome, aviso };
}
