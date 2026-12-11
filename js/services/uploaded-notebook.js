/**
 * Leitura do Caderno enviado para incrementar (fase P5c).
 *
 * A pessoa envia o JSON, o PDF ou o EPUB do Caderno (um ou mais arquivos do mesmo Caderno).
 * Cada arquivo é validado pelos importadores antes de qualquer alteração: arquivo de outra
 * versão é recusado com a mensagem de versão, e arquivo que não é um Caderno é recusado.
 * Os arquivos do mesmo `id` se juntam como na tela Revisar (`registrarCadernoAberto`):
 *
 * - JSON ou Caderno completo íntegro: pronto para receber a lição nova; o completo enviado
 *   sem o JSON leva o aviso da Decisão 11, com a oferta de passar para o JSON separado.
 * - Caderno leve sozinho: aguarda o JSON correspondente, com a oferta de refazer o JSON a
 *   partir das lições (Prompt 11).
 * - Cópia quebrada sozinha: o tratamento do Prompt 11 (aviso, pedir o JSON ou refazer); com
 *   os dados do mesmo `id`, o Caderno ganha o registro da quebra.
 *
 * O arquivo enviado nunca é alterado: o incremento gera uma versão nova para download.
 */

import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { NOTEBOOK_FILES, readFile } from '../pdf/importer.js';
import { NOTEBOOK_FORMAT, NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../study/open-notebooks.js';

/** Situações do envio. */
export const UPLOAD_STATES = Object.freeze({
  VAZIO: 'vazio',
  PRONTO: 'pronto',
  AGUARDANDO: 'aguardando',
  VARIOS: 'varios',
});

export const UPLOAD_MESSAGES = Object.freeze({
  varios: 'Envie os arquivos de um só Caderno.',
});

/**
 * Lê os arquivos enviados e junta os do mesmo Caderno ao estado anterior (a pessoa pode
 * enviar o leve e depois o JSON).
 * @param {File[]} arquivos
 * @param {object} [opcoes]
 * @param {{cadernos: object[], leves: object[]}} [opcoes.estado] envio anterior
 * @param {Function} [opcoes.lerPdf] leitor de PDF e JSON (injetável para testes)
 * @param {Function} [opcoes.lerEpub] leitor de EPUB (injetável para testes)
 * @param {Date} [opcoes.hoje] data do registro da cópia quebrada
 * @returns {Promise<{estado: {cadernos: object[], leves: object[]}, erros: string[]}>}
 */
export async function readUploadedNotebook(
  arquivos,
  {
    estado = emptyOpenNotebooksState(),
    lerPdf = readFile,
    lerEpub = readEpubFile,
    hoje = new Date(),
  } = {}
) {
  let atual = estado;
  const erros = [];
  for (const arquivo of arquivos) {
    try {
      const entradas = await (isEpubFile(arquivo) ? lerEpub : lerPdf)(arquivo);
      const cadernos = entradas.filter((e) => e.formato === NOTEBOOK_FORMAT);
      if (!cadernos.length) throw new Error(NOTEBOOK_MESSAGES.outroArquivo);
      for (const entrada of cadernos) {
        // Sem os dados, o arquivo fica guardado para refazer o JSON a partir das lições.
        atual = registerOpenNotebook(
          atual,
          entrada.caderno ? entrada : { ...entrada, arquivoOriginal: arquivo },
          { hoje }
        );
      }
    } catch (erro) {
      erros.push(erro.message || NOTEBOOK_MESSAGES.outroArquivo);
    }
  }
  return { estado: atual, erros };
}

/**
 * Situação do envio: pronto (um Caderno com os dados), aguardando o JSON (leve ou quebrado
 * sozinho), vários Cadernos diferentes ou nada enviado.
 * @param {{cadernos: object[], leves: object[]}} estado
 * @returns {{situacao: string, aberto?: object, leve?: object, completo?: boolean,
 *   quebrado?: boolean}}
 */
export function uploadState({ cadernos, leves }) {
  const ids = new Set([...cadernos, ...leves].map((c) => c.id));
  if (ids.size > 1) return { situacao: UPLOAD_STATES.VARIOS };
  if (cadernos.length) {
    const [aberto] = cadernos;
    return {
      situacao: UPLOAD_STATES.PRONTO,
      aberto,
      // Caderno completo enviado sem o JSON: o aviso da Decisão 11.
      completo: !aberto.arquivos.some((a) => a.arquivo === NOTEBOOK_FILES.JSON),
    };
  }
  if (leves.length) {
    const leve = leves.find((l) => l.arquivo === NOTEBOOK_FILES.QUEBRADO) || leves[0];
    return {
      situacao: UPLOAD_STATES.AGUARDANDO,
      leve,
      quebrado: leve.arquivo === NOTEBOOK_FILES.QUEBRADO,
    };
  }
  return { situacao: UPLOAD_STATES.VAZIO };
}
