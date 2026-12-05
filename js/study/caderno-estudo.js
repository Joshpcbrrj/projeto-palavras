/**
 * Painel de estudo do Caderno (fase P9b): cálculos puros sobre o histórico de estudo e
 * as datas de revisão das lições.
 *
 * Todas as funções recebem um Caderno já validado (`validarCaderno`) e, quando dependem
 * do dia, a data `hoje`, para serem testáveis. No PDF e no EPUB, `hoje` é a data de
 * geração do arquivo; no app, a data do aparelho. Nada é salvo no site: a sequência
 * existe só dentro do arquivo que a pessoa baixa.
 *
 * `situacaoRevisoes` é a única classificação das revisões do app (atrasadas, para hoje e
 * futuras): o sumário com datas, a revisão e o Gerenciar a reutilizam.
 */

import { dataISO, lerData, somarDias } from '../core/utils.js';

/** Textos do status do Caderno (traduzidos na hora de exibir). */
export const STATUS_CADERNO = Object.freeze({
  estudouComAtrasadas: 'Dia de estudo adicionado, mas revisões em atraso',
  estudouComHoje: 'Dia de estudo adicionado, mas revisões para hoje',
  estudouSemPendentes: 'Dia de estudo adicionado e zero lições para revisar',
  semEstudoComAtrasadas: 'Sem estudo hoje e com revisões em atraso',
  semEstudoComHoje: 'Sem estudo hoje e com revisões para hoje',
  semEstudoSemPendentes: 'Sem estudo hoje e zero lições para revisar',
});

/** Eventos que registram um dia de estudo e podem deixar revisões pendentes. */
export const EVENTOS_ESTUDO = Object.freeze({
  licaoNova: 'licaoNova',
  licaoEditada: 'licaoEditada',
});

const AVISOS_PENDENTES = {
  [EVENTOS_ESTUDO.licaoNova]: {
    um: 'Lição nova adicionada, mas falta revisar 1 lição',
    varios: 'Lição nova adicionada, mas falta revisar {n} lições',
  },
  [EVENTOS_ESTUDO.licaoEditada]: {
    um: 'Lição editada, mas falta revisar 1 lição',
    varios: 'Lição editada, mas falta revisar {n} lições',
  },
};

const diaAnterior = (dia) => dataISO(somarDias(lerData(dia), -1));

/** Dias de estudo até `hoje` (um dia futuro, de relógio adiantado, não conta na sequência). */
const diasAte = (caderno, hoje) => {
  const limite = dataISO(hoje);
  return caderno.diasEstudo.filter((dia) => dia <= limite);
};

/** Tamanho do trecho de dias consecutivos que termina no índice `fim`. */
function trechoAte(dias, fim) {
  let tamanho = 1;
  for (let i = fim; i > 0 && diaAnterior(dias[i]) === dias[i - 1]; i--) tamanho++;
  return tamanho;
}

/**
 * Sequência atual: dias consecutivos de estudo terminando hoje ou ontem. Um dia inteiro
 * sem estudo (anteontem como último dia) zera a sequência.
 * @returns {number}
 */
export function sequenciaAtual(caderno, { hoje = new Date() } = {}) {
  const dias = diasAte(caderno, hoje);
  const ultimo = dias.at(-1);
  const dia = dataISO(hoje);
  if (!ultimo || (ultimo !== dia && ultimo !== diaAnterior(dia))) return 0;
  return trechoAte(dias, dias.length - 1);
}

/** Maior sequência de dias consecutivos de estudo do histórico. */
export function recordeSequencia(caderno) {
  const dias = caderno.diasEstudo;
  let recorde = 0;
  let atual = 0;
  dias.forEach((dia, i) => {
    atual = i > 0 && diaAnterior(dia) === dias[i - 1] ? atual + 1 : 1;
    recorde = Math.max(recorde, atual);
  });
  return recorde;
}

/** Total de dias de estudo guardados no histórico. */
export function totalDiasEstudo(caderno) {
  return caderno.diasEstudo.length;
}

/**
 * Com a sequência zerada, a data do último dia de estudo, para o aviso
 * "Estudo interrompido em <data>". Com a sequência ativa, `null`.
 * @returns {string|null} `AAAA-MM-DD`
 */
export function estudoInterrompidoEm(caderno, { hoje = new Date() } = {}) {
  if (sequenciaAtual(caderno, { hoje })) return null;
  return diasAte(caderno, hoje).at(-1) ?? null;
}

/**
 * Classifica a data de revisão de uma lição em relação a `hoje`.
 * @returns {'atrasada'|'hoje'|'futura'}
 */
export function classificarRevisao(dataRevisao, { hoje = new Date() } = {}) {
  const dia = dataISO(hoje);
  if (dataRevisao < dia) return 'atrasada';
  return dataRevisao === dia ? 'hoje' : 'futura';
}

/**
 * Situação das revisões: lições atrasadas (revisão antes de hoje), para hoje (igual) e
 * futuras (depois), na ordem do Caderno, e a próxima revisão futura.
 * @returns {{atrasadas: object[], paraHoje: object[], futuras: object[], proximaRevisao: string|null}}
 *   as listas trazem as próprias lições do Caderno
 */
export function situacaoRevisoes(caderno, { hoje = new Date() } = {}) {
  const grupos = { atrasada: [], hoje: [], futura: [] };
  for (const sessao of caderno.sessoes) {
    grupos[classificarRevisao(sessao.dataRevisao, { hoje })].push(sessao);
  }
  const proximaRevisao = grupos.futura.map((s) => s.dataRevisao).sort()[0] ?? null;
  return {
    atrasadas: grupos.atrasada,
    paraHoje: grupos.hoje,
    futuras: grupos.futura,
    proximaRevisao,
  };
}

/** Número de lições atrasadas ou para hoje. */
export function revisoesPendentes(caderno, { hoje = new Date() } = {}) {
  const { atrasadas, paraHoje } = situacaoRevisoes(caderno, { hoje });
  return atrasadas.length + paraHoje.length;
}

/** Se `hoje` está registrado como dia de estudo. */
export function estudouHoje(caderno, { hoje = new Date() } = {}) {
  return caderno.diasEstudo.includes(dataISO(hoje));
}

/**
 * Status do Caderno em `hoje`, com um dos textos de `STATUS_CADERNO`: com ou sem estudo
 * no dia, e com revisões atrasadas, para hoje ou nenhuma pendente. As atrasadas têm
 * prioridade sobre as de hoje.
 * @returns {string}
 */
export function statusCaderno(caderno, { hoje = new Date() } = {}) {
  const { atrasadas, paraHoje } = situacaoRevisoes(caderno, { hoje });
  const estudou = estudouHoje(caderno, { hoje });
  if (atrasadas.length) {
    return estudou ? STATUS_CADERNO.estudouComAtrasadas : STATUS_CADERNO.semEstudoComAtrasadas;
  }
  if (paraHoje.length) {
    return estudou ? STATUS_CADERNO.estudouComHoje : STATUS_CADERNO.semEstudoComHoje;
  }
  return estudou ? STATUS_CADERNO.estudouSemPendentes : STATUS_CADERNO.semEstudoSemPendentes;
}

/**
 * Aviso depois de acrescentar ou editar uma lição, quando ainda há lições atrasadas ou
 * para hoje (Prompts 12 e 13). Sem pendentes, `null`.
 * @param {object} caderno Caderno já com o dia registrado
 * @param {'licaoNova'|'licaoEditada'} evento um dos `EVENTOS_ESTUDO`
 * @returns {string|null}
 */
export function avisoRevisoesPendentes(caderno, evento, { hoje = new Date() } = {}) {
  const textos = AVISOS_PENDENTES[evento];
  if (!textos) throw new TypeError(`Evento de estudo desconhecido: ${evento}`);
  const pendentes = revisoesPendentes(caderno, { hoje });
  if (!pendentes) return null;
  return pendentes === 1 ? textos.um : textos.varios.replace('{n}', String(pendentes));
}

/**
 * Mensagem ao abrir o Caderno no app: quantas lições revisar hoje, com as atrasadas
 * incluídas, ou "Hoje não tem nada para revisar".
 * @returns {string}
 */
export function mensagemRevisoesHoje(caderno, { hoje = new Date() } = {}) {
  const { atrasadas } = situacaoRevisoes(caderno, { hoje });
  const total = revisoesPendentes(caderno, { hoje });
  if (!total) return 'Hoje não tem nada para revisar';
  if (total === 1) {
    return atrasadas.length
      ? 'Hoje você precisa revisar 1 lição, e ela está atrasada'
      : 'Hoje você precisa revisar 1 lição';
  }
  if (!atrasadas.length) return `Hoje você precisa revisar ${total} lições`;
  return atrasadas.length === 1
    ? `Hoje você precisa revisar ${total} lições, 1 delas atrasada`
    : `Hoje você precisa revisar ${total} lições, ${atrasadas.length} delas atrasadas`;
}
