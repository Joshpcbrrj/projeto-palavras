/**
 * Exportação de materiais de estudo em EPUB, no mesmo fluxo do PDF: monta o pacote
 * com `prepararPacoteExportacao` (a mesma origem de dados), acrescenta a tradução
 * quando pedida e gera o arquivo para download, sem enviar nada a serviços externos.
 */

import { exportarEpub } from '../epub/exporter.js';
import { nomeBaseKit, prepararPacoteExportacao } from './export.js';

/**
 * Gera e baixa o EPUB de um material.
 * @param {object} dados campos de criarPacote
 * @param {object} [opcoes] as mesmas de exportarMaterialPdf, mais injeções para testes
 * @param {string} [opcoes.nomeArquivo]
 * @param {(etapa: string) => void} [opcoes.aoEtapa]
 * @returns {Promise<{pacote: object, nome: string, aviso: string}>}
 */
export async function exportarMaterialEpub(
  dados,
  { nomeArquivo, aoEtapa, carregarZip, baixar, hoje = new Date(), ...opcoes } = {}
) {
  const { pacote, aviso } = await prepararPacoteExportacao(dados, {
    ...opcoes,
    aoEtapa,
    formato: 'EPUB',
  });
  aoEtapa?.('Gerando EPUB…');
  const nome = await exportarEpub(pacote, {
    nomeArquivo: nomeArquivo || `${nomeBaseKit(pacote, hoje)}.epub`,
    hoje,
    ...(carregarZip ? { carregarZip } : {}),
    ...(baixar ? { baixar } : {}),
  });
  return { pacote, nome, aviso };
}
