/**
 * Cadernos abertos na tela Revisar (fase P10): junta os arquivos do mesmo Caderno.
 *
 * O JSON é o arquivo principal. Um Caderno completo também traz os dados; um Caderno leve
 * só traz a identificação e fica "aguardando o JSON" até o JSON do mesmo `id` ser aberto,
 * em qualquer ordem. Os arquivos do mesmo Caderno ficam registrados em `arquivos`, para
 * comparar as versões (`versaoConteudo`) de cada um e avisar qual é o mais recente.
 *
 * Um arquivo com a cópia do JSON quebrada (Prompt 11) espera como o leve. Quando ele e os
 * dados do mesmo `id` se encontram, em qualquer ordem, o Caderno ganha o registro da quebra
 * (`registrarCopiaQuebrada`). Um Caderno completo íntegro aberto sem arquivo quebrado
 * encerra o aviso (`encerrarAvisoCopiaQuebrada`).
 *
 * Funções puras: nenhuma altera o estado recebido. Nada é salvo no navegador.
 */

import {
  consumirAvisoCopiaQuebrada,
  encerrarAvisoCopiaQuebrada,
  registrarCopiaQuebrada,
} from './notebook.js';
import {
  mensagemRevisoesHoje,
  recordeSequencia,
  sequenciaAtual,
  statusCaderno,
} from './notebook-study.js';

/** Valores de `arquivo` usados aqui (os mesmos de `ARQUIVOS_CADERNO` do importador). */
const QUEBRADO = 'quebrado';
const COMPLETO = 'completo';

/** Estado inicial: Cadernos com dados e Cadernos leves (ou quebrados) aguardando o JSON. */
export const estadoCadernosVazio = () => ({ cadernos: [], leves: [] });

/** Resumo de um arquivo aberto do Caderno. */
function resumoArquivo(entrada) {
  return {
    nomeArquivo: entrada.nomeArquivo,
    arquivo: entrada.arquivo,
    ...(entrada.motivo ? { motivo: entrada.motivo } : {}),
    versaoConteudo: entrada.caderno
      ? entrada.caderno.versaoConteudo
      : entrada.identificacao.versaoConteudo,
  };
}

/** Junta listas de arquivos; o mesmo nome de arquivo aberto de novo substitui o anterior. */
function juntarArquivos(...listas) {
  const porNome = new Map();
  for (const arquivo of listas.flat()) {
    porNome.delete(arquivo.nomeArquivo);
    porNome.set(arquivo.nomeArquivo, arquivo);
  }
  return [...porNome.values()];
}

/** Algum dos arquivos é uma cópia quebrada. */
const temQuebrado = (arquivos) => arquivos.some((a) => a.arquivo === QUEBRADO);

/**
 * Registra um Caderno aberto (entrada de `entradaCaderno`) e devolve o estado novo.
 * - Caderno leve ou quebrado com o Caderno já aberto: entra na lista de arquivos dele; o
 *   quebrado também grava o registro da quebra no Caderno.
 * - Caderno leve ou quebrado sem o Caderno: fica aguardando o JSON.
 * - JSON ou Caderno completo: passa a ser o Caderno mostrado (abrir o mesmo `id` de novo
 *   substitui o anterior, como antes) e recolhe os arquivos que aguardavam por ele. Se o
 *   Caderno já mostrado tiver versão mais nova, ele continua sendo o mostrado, e o arquivo
 *   novo só entra na lista de arquivos (o aviso de versões diz qual é o mais recente). Com
 *   um arquivo quebrado entre os do Caderno, grava o registro da quebra; sem nenhum, um
 *   Caderno completo íntegro encerra o aviso da quebra anterior.
 * @param {{cadernos: object[], leves: object[]}} estado
 * @param {object} entrada
 * @param {{hoje?: Date}} [opcoes] data do registro da quebra
 */
export function registrarCadernoAberto(estado, entrada, { hoje = new Date() } = {}) {
  const { cadernos, leves } = estado;
  if (!entrada.caderno) {
    const aberto = cadernos.find((c) => c.id === entrada.id);
    if (aberto) {
      const atualizado = {
        ...aberto,
        ...(entrada.arquivo === QUEBRADO
          ? { caderno: registrarCopiaQuebrada(aberto.caderno, { hoje }) }
          : {}),
        arquivos: juntarArquivos(aberto.arquivos, resumoArquivo(entrada)),
      };
      return { cadernos: cadernos.map((c) => (c === aberto ? atualizado : c)), leves };
    }
    const outros = leves.filter(
      (l) => !(l.id === entrada.id && l.nomeArquivo === entrada.nomeArquivo)
    );
    return { cadernos, leves: [...outros, entrada] };
  }

  const anterior = cadernos.find((c) => c.id === entrada.id);
  const esperando = leves.filter((l) => l.id === entrada.id);
  const maisNovo =
    anterior && anterior.caderno.versaoConteudo > entrada.caderno.versaoConteudo
      ? anterior
      : entrada;
  const arquivos = juntarArquivos(
    anterior?.arquivos || [],
    esperando.map(resumoArquivo),
    resumoArquivo(entrada)
  );
  let { caderno } = maisNovo;
  if (temQuebrado(arquivos)) caderno = registrarCopiaQuebrada(caderno, { hoje });
  else if (entrada.arquivo === COMPLETO) caderno = encerrarAvisoCopiaQuebrada(caderno);
  return {
    cadernos: [...cadernos.filter((c) => c.id !== entrada.id), { ...maisNovo, caderno, arquivos }],
    leves: leves.filter((l) => l.id !== entrada.id),
  };
}

/**
 * Versões diferentes entre os arquivos abertos do mesmo Caderno (Prompt 10).
 * @param {{arquivos: object[]}} aberto Caderno registrado
 * @returns {null | {maisRecente: object, semDados: boolean}} `maisRecente` é o arquivo de
 *   maior `versaoConteudo`; `semDados` diz que ele é um Caderno leve ou quebrado (o JSON
 *   daquela versão não está aberto). Sem diferença de versão, `null`.
 */
export function compararVersoes(aberto) {
  const versoes = new Set(aberto.arquivos.map((a) => a.versaoConteudo));
  if (versoes.size < 2) return null;
  const maior = Math.max(...versoes);
  const recentes = aberto.arquivos.filter((a) => a.versaoConteudo === maior);
  // Na mesma versão, vale um arquivo com os dados (JSON ou completo) antes do leve ou do
  // quebrado, que não trazem os dados.
  const semDados = (a) => a.arquivo === 'leve' || a.arquivo === QUEBRADO;
  const maisRecente = recentes.find((a) => !semDados(a)) || recentes[0];
  return { maisRecente, semDados: semDados(maisRecente) };
}

/**
 * Dados do card de um Caderno aberto, calculados com a data de hoje e não com a data em que
 * o arquivo foi gerado: lições, a revisão mais próxima, as revisões de hoje, a sequência, o
 * recorde e o status.
 * @param {object} caderno
 * @param {{hoje?: Date}} [opcoes]
 */
export function resumoCadernoAberto(caderno, { hoje = new Date() } = {}) {
  return {
    licoes: caderno.sessoes.length,
    proximaRevisao: caderno.sessoes.map((s) => s.dataRevisao).sort()[0],
    revisoesHoje: mensagemRevisoesHoje(caderno, { hoje }),
    sequencia: sequenciaAtual(caderno, { hoje }),
    recorde: recordeSequencia(caderno),
    status: statusCaderno(caderno, { hoje }),
  };
}

/**
 * Versão para download de um Caderno aberto (Prompt 11): o mesmo momento (nome-base) a cada
 * arquivo e o mesmo Caderno, com um aviso de cópia quebrada descontado uma vez por versão.
 * Se o Caderno aberto mudar (outro arquivo do mesmo id ou uma edição), a versão é preparada
 * de novo, com o mesmo momento.
 * @param {Map<string, object>} momentos versões já preparadas, por id do Caderno
 * @param {{id: string, caderno: object}} aberto
 * @param {{hoje?: Date}} [opcoes] momento do primeiro download
 * @returns {{momentos: Map<string, object>, versao: {hoje: Date, origem: object, caderno: object}}}
 */
export function versaoParaDownload(momentos, aberto, { hoje = new Date() } = {}) {
  const anterior = momentos.get(aberto.id);
  if (anterior?.origem === aberto.caderno) return { momentos, versao: anterior };
  const versao = {
    hoje: anterior?.hoje || hoje,
    origem: aberto.caderno,
    caderno: consumirAvisoCopiaQuebrada(aberto.caderno),
  };
  return { momentos: new Map(momentos).set(aberto.id, versao), versao };
}

/** Nome do JSON refeito a partir das lições: o nome do arquivo aberto, com `.json`. */
export const nomeJsonRefeito = (nomeArquivo) => `${nomeArquivo.replace(/\.[^.]+$/, '')}.json`;
