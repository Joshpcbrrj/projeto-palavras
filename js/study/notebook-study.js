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
 * futuras): o sumário com datas (`marcasRevisao`, P9c), a revisão e o Gerenciar a
 * reutilizam. `calendarioEstudo` (P9c) monta as últimas semanas a partir de `diasEstudo`.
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

/** Marcas de uma lição no sumário (P9c). */
export const MARCAS_REVISAO = Object.freeze({
  atrasada: 'atrasada',
  hoje: 'hoje',
  pendente: 'pendente',
});

/**
 * Marcas de cada lição no sumário, na data `hoje`: `atrasada` ou `hoje`, pela
 * classificação de `situacaoRevisoes`, e `pendente` nas atrasadas ou de hoje quando há
 * dia de estudo registrado hoje sem revisão concluída hoje (o dia veio de uma lição nova
 * ou editada). Lições futuras ficam sem marca.
 * @returns {Map<string, string[]>} id da lição → marcas, na ordem de exibição
 */
export function marcasRevisao(caderno, { hoje = new Date() } = {}) {
  const { atrasadas, paraHoje } = situacaoRevisoes(caderno, { hoje });
  const pendente = estudouHoje(caderno, { hoje }) && caderno.ultimaRevisao !== dataISO(hoje);
  const comPendente = (marca) => (pendente ? [marca, MARCAS_REVISAO.pendente] : [marca]);
  const marcas = new Map(caderno.sessoes.map((sessao) => [sessao.id, []]));
  for (const sessao of atrasadas) marcas.set(sessao.id, comPendente(MARCAS_REVISAO.atrasada));
  for (const sessao of paraHoje) marcas.set(sessao.id, comPendente(MARCAS_REVISAO.hoje));
  return marcas;
}

/** Semanas do calendário de estudo no PDF, no EPUB e no app. */
export const SEMANAS_CALENDARIO = 12;

/**
 * Primeiro dia da semana de cada idioma da interface (0 = domingo, 1 = segunda-feira).
 * Tabela fixa porque `Intl.Locale#weekInfo` não existe em todos os navegadores.
 */
export const PRIMEIRO_DIA_SEMANA = Object.freeze({
  'pt-BR': 0,
  'en-US': 0,
  'ja-JP': 0,
  'es-ES': 1,
  'fr-FR': 1,
  'zh-CN': 1,
  'ru-RU': 1,
  'it-IT': 1,
});

/**
 * Calendário das últimas semanas completas, a última com `hoje`. Cada dia diz se houve
 * estudo; os dias depois de `hoje` saem como futuros e nunca como estudados.
 * @param {object} caderno Caderno validado
 * @param {{hoje?: Date, semanas?: number, idiomaInterface?: string}} [opcoes]
 * @returns {{inicio: string, fim: string, hoje: string, primeiroDiaSemana: number,
 *   semanas: {data: string, estudou: boolean, hoje: boolean, futuro: boolean}[][]}}
 */
export function calendarioEstudo(
  caderno,
  { hoje = new Date(), semanas = SEMANAS_CALENDARIO, idiomaInterface } = {}
) {
  const primeiroDiaSemana = PRIMEIRO_DIA_SEMANA[idiomaInterface] ?? 0;
  const diaHoje = lerData(dataISO(hoje));
  const recuo = (diaHoje.getDay() - primeiroDiaSemana + 7) % 7;
  const inicio = somarDias(diaHoje, -recuo - 7 * (semanas - 1));
  const estudados = new Set(caderno.diasEstudo);
  const textoHoje = dataISO(diaHoje);

  const grade = Array.from({ length: semanas }, (_, s) =>
    Array.from({ length: 7 }, (__, d) => {
      const data = dataISO(somarDias(inicio, s * 7 + d));
      const futuro = data > textoHoje;
      return { data, estudou: !futuro && estudados.has(data), hoje: data === textoHoje, futuro };
    })
  );
  return {
    inicio: grade[0][0].data,
    fim: grade.at(-1)[6].data,
    hoje: textoHoje,
    primeiroDiaSemana,
    semanas: grade,
  };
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
