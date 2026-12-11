/**
 * Formato de dados embutido nos PDFs (e arquivos JSON) gerados pelo app.
 *
 * Todo PDF exportado guarda, nas propriedades do documento (campo "Keywords"),
 * um pacote com os dados exatos do estudo. Assim o app consegue reabrir o
 * arquivo com fidelidade total — sem depender da extração de texto do PDF,
 * que pode quebrar linhas, acentos ou a ordem dos itens.
 *
 * Pacote (versão 3):
 * {
 *   app: 'aprendendo-palavras', versao: 3, id, tipo: 'palavras'|'frases'|'texto',
 *   titulo, idioma (compatibilidade), idiomaOrigem, idiomaDestino, idiomaInterface, criadoEm,
 *   itens?: string[], texto?: string[],
 *   traducao?: string (textos) | string[] (palavras/frases, na ordem dos itens),
 *   traducaoAlinhada?: string[] (texto, uma tradução por trecho de leitura),
 *   contextos?: string[] (palavras, na ordem dos itens),
 *   favoritos?: boolean[] (opcional, na ordem dos itens),
 *   incluirFavoritos?: boolean (opcional, controla a seção visual de favoritos no PDF),
 *   marcacoesTexto?: number[] (índices de trechos do texto marcados para revisar),
 *   significados?: string[] (opcional, na ordem dos itens),
 *   notas?: string[] (opcional, na ordem dos itens),
 *   progresso?: { revisadoEm, revisarEm, nivel }[] (opcional, na ordem dos itens),
 *   preferenciasEstudo?: object (opcional; controles validados para retomar o material),
 *   revisao: { etapa, intervaloDias, revisarEm: 'AAAA-MM-DD', historico: string[] }
 * }
 */

import {
  APP,
  REVIEW_STEPS,
  LANGUAGES,
  DEFAULT_TARGET_LANGUAGE,
  DEFAULT_UI_LANGUAGE,
  DEFAULT_LANGUAGE,
  UI_LANGUAGES,
  LEVELS,
  MAX_PAUSE,
  MIN_PAUSE,
  TYPES,
  SPEECH_RATE,
} from '../config.js';
import { isoDate, daysBetween, generateId, parseDate, addDays } from '../core/utils.js';
import { splitForReading } from '../text/extract.js';

export const PACKAGE_VERSION = 3;
export const MARKER = `${APP.id}:v${PACKAGE_VERSION}:`;

const TIPOS_VALIDOS = new Set(Object.values(TYPES));
const MODOS_ESTUDO_VALIDOS = new Set([
  'leitura',
  'shadowing',
  'flashcards',
  'escuta-ativa',
  'ditado',
  'quiz',
]);
const PAUSAS_REPETICAO_VALIDAS = new Set([0, 450, 1000, 2000]);

function validarPreferenciasEstudo(preferencias) {
  if (!preferencias || typeof preferencias !== 'object' || Array.isArray(preferencias)) return null;
  const validas = {};
  if (MODOS_ESTUDO_VALIDOS.has(preferencias.modo)) validas.modo = preferencias.modo;
  if (
    Number.isInteger(preferencias.repeticoes) &&
    preferencias.repeticoes >= 1 &&
    preferencias.repeticoes <= 3
  ) {
    validas.repeticoes = preferencias.repeticoes;
  }
  if (PAUSAS_REPETICAO_VALIDAS.has(preferencias.pausaRepeticaoMs)) {
    validas.pausaRepeticaoMs = preferencias.pausaRepeticaoMs;
  }
  if (
    Number.isFinite(preferencias.pausaEntreItensSegundos) &&
    preferencias.pausaEntreItensSegundos >= MIN_PAUSE &&
    preferencias.pausaEntreItensSegundos <= MAX_PAUSE
  ) {
    validas.pausaEntreItensSegundos = preferencias.pausaEntreItensSegundos;
  }
  if (
    Number.isFinite(preferencias.velocidade) &&
    preferencias.velocidade >= SPEECH_RATE.min &&
    preferencias.velocidade <= SPEECH_RATE.max
  ) {
    validas.velocidade = preferencias.velocidade;
  }
  if (
    Array.isArray(preferencias.velocidadesEscada) &&
    preferencias.velocidadesEscada.length === 3 &&
    preferencias.velocidadesEscada.every(
      (velocidade) =>
        Number.isFinite(velocidade) &&
        velocidade >= SPEECH_RATE.min &&
        velocidade <= SPEECH_RATE.max
    )
  ) {
    validas.velocidadesEscada = [...preferencias.velocidadesEscada];
  }
  for (const campo of ['audioAutomatico', 'repetirFrase']) {
    if (typeof preferencias[campo] === 'boolean') validas[campo] = preferencias[campo];
  }
  if (
    Number.isInteger(preferencias.pausaEntreFrasesMs) &&
    [0, 1000, 2500, 5000].includes(preferencias.pausaEntreFrasesMs)
  ) {
    validas.pausaEntreFrasesMs = preferencias.pausaEntreFrasesMs;
  }
  if (['palavra-significado', 'significado-palavra'].includes(preferencias.direcaoQuiz)) {
    validas.direcaoQuiz = preferencias.direcaoQuiz;
  }
  return Object.keys(validas).length ? validas : null;
}

/** Cria a informação de revisão para uma etapa (0 = primeiro estudo). */
export function createReview({
  etapa = 0,
  intervaloDias,
  revisarEm,
  historico = [],
  hoje = new Date(),
} = {}) {
  const etapaValida = Math.max(0, Math.min(Number(etapa) || 0, REVIEW_STEPS.length - 1));
  const intervalo =
    Number(intervaloDias) > 0 ? Math.round(intervaloDias) : REVIEW_STEPS[etapaValida];
  const data = parseDate(revisarEm) || addDays(hoje, intervalo);
  return {
    etapa: etapaValida,
    intervaloDias: intervalo,
    revisarEm: isoDate(data),
    historico: historico.filter(Boolean).slice(-20),
  };
}

/**
 * Calcula a próxima revisão depois de concluir uma revisão hoje.
 * Avança uma etapa no calendário de revisão espaçada.
 */
export function nextReview(revisaoAtual, hoje = new Date()) {
  if (!revisaoAtual) return createReview({ hoje });
  const etapa = Math.min((revisaoAtual.etapa ?? 0) + 1, REVIEW_STEPS.length - 1);
  return createReview({
    etapa,
    historico: [...(revisaoAtual.historico || []), isoDate(hoje)],
    hoje,
  });
}

/**
 * Situação de uma revisão em relação a hoje.
 * @returns {{situacao: 'sem-data'|'futura'|'hoje'|'atrasada', dias: number, texto: string}}
 */
export function reviewStatus(revisao, hoje = new Date()) {
  const data = parseDate(revisao?.revisarEm);
  if (!data) return { situacao: 'sem-data', dias: 0, texto: 'Sem data de revisão' };
  const dias = daysBetween(hoje, data);
  if (dias > 0) {
    return {
      situacao: 'futura',
      dias,
      texto: dias === 1 ? 'Revisar amanhã' : `Revisar em ${dias} dias`,
    };
  }

  if (dias === 0) return { situacao: 'hoje', dias: 0, texto: 'Revisar hoje' };
  const atraso = -dias;
  return {
    situacao: 'atrasada',
    dias: atraso,
    texto: atraso === 1 ? 'Revisão atrasada há 1 dia' : `Revisão atrasada há ${atraso} dias`,
  };
}

/** Normaliza e valida um pacote. Retorna null se for inválido. */
export function validatePackage(dados) {
  if (!dados || typeof dados !== 'object') return null;
  if (dados.app !== APP.id) return null;
  if (!TIPOS_VALIDOS.has(dados.tipo)) return null;

  const idiomaOrigem = LANGUAGES[dados.idiomaOrigem]
    ? dados.idiomaOrigem
    : LANGUAGES[dados.idioma]
      ? dados.idioma
      : DEFAULT_LANGUAGE;
  const pacote = {
    app: APP.id,
    versao: Number(dados.versao) || PACKAGE_VERSION,
    id: typeof dados.id === 'string' && dados.id ? dados.id : generateId(),
    tipo: dados.tipo,
    titulo: String(dados.titulo || defaultTitle(dados.tipo)).slice(0, 200),
    idioma: idiomaOrigem,
    idiomaOrigem,
    idiomaDestino: LANGUAGES[dados.idiomaDestino] ? dados.idiomaDestino : DEFAULT_TARGET_LANGUAGE,
    idiomaInterface: UI_LANGUAGES[dados.idiomaInterface]
      ? dados.idiomaInterface
      : DEFAULT_UI_LANGUAGE,
    criadoEm: typeof dados.criadoEm === 'string' ? dados.criadoEm : new Date().toISOString(),
    revisao: dados.revisao ? createReview(dados.revisao) : null,
  };
  if (typeof dados.incluirFavoritos === 'boolean') {
    pacote.incluirFavoritos = dados.incluirFavoritos;
  }
  const preferenciasEstudo = validarPreferenciasEstudo(dados.preferenciasEstudo);
  if (preferenciasEstudo) pacote.preferenciasEstudo = preferenciasEstudo;

  const fonte = validarFonte(dados.fonte);
  if (fonte) pacote.fonte = fonte;
  if (LEVELS[dados.nivel]) pacote.nivel = dados.nivel;

  if (pacote.tipo === TYPES.TEXTO) {
    pacote.texto = String(dados.texto || '');
    if (!pacote.texto.trim()) return null;
    if (Array.isArray(dados.marcacoesTexto)) {
      const totalTrechos = splitForReading(pacote.texto, { idioma: pacote.idioma }).length;
      const marcacoes = [
        ...new Set(
          dados.marcacoesTexto.filter(
            (indice) => Number.isInteger(indice) && indice >= 0 && indice < totalTrechos
          )
        ),
      ];
      if (marcacoes.length) pacote.marcacoesTexto = marcacoes;
    }
    if (typeof dados.traducao === 'string' && dados.traducao.trim()) {
      pacote.traducao = dados.traducao.slice(0, 100000);
    }
    if (Array.isArray(dados.traducaoAlinhada)) {
      const totalTrechos = splitForReading(pacote.texto, { idioma: pacote.idioma }).length;
      const traducoes = dados.traducaoAlinhada.map((linha) =>
        String(linha ?? '')
          .trim()
          .slice(0, 1000)
      );
      if (traducoes.length === totalTrechos && traducoes.every(Boolean)) {
        pacote.traducaoAlinhada = traducoes;
      }
    }
  } else {
    const brutos = Array.isArray(dados.itens) ? dados.itens.map((i) => String(i).trim()) : [];
    pacote.itens = brutos.filter(Boolean);
    if (!pacote.itens.length) return null;
    // A tradução de cada item, na mesma ordem (só vale se corresponder item a item).
    if (Array.isArray(dados.traducao) && dados.traducao.length === brutos.length) {
      const traducao = brutos.flatMap((item, k) =>
        item
          ? [
              String(dados.traducao[k] ?? '')
                .trim()
                .slice(0, 500),
            ]
          : []
      );
      if (traducao.some(Boolean)) pacote.traducao = traducao;
    }
    if (pacote.tipo === TYPES.PALAVRAS && Array.isArray(dados.contextos)) {
      if (dados.contextos.length === brutos.length) {
        const contextos = brutos.flatMap((item, k) =>
          item
            ? [
                String(dados.contextos[k] ?? '')
                  .trim()
                  .slice(0, 500),
              ]
            : []
        );
        if (contextos.some(Boolean)) pacote.contextos = contextos;
      }
    }
    for (const campo of ['significados', 'notas']) {
      if (Array.isArray(dados[campo]) && dados[campo].length === brutos.length) {
        const valores = brutos.flatMap((item, k) =>
          item
            ? [
                String(dados[campo][k] ?? '')
                  .trim()
                  .slice(0, 1000),
              ]
            : []
        );
        if (valores.some(Boolean)) pacote[campo] = valores;
      }
    }
    if (Array.isArray(dados.progresso) && dados.progresso.length === brutos.length) {
      const progresso = brutos.flatMap((item, k) => {
        if (!item || !dados.progresso[k] || typeof dados.progresso[k] !== 'object')
          return item ? [null] : [];
        const registro = dados.progresso[k];
        const revisadoEm =
          typeof registro.revisadoEm === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(registro.revisadoEm) &&
          parseDate(registro.revisadoEm)
            ? registro.revisadoEm
            : '';
        const revisarEm =
          typeof registro.revisarEm === 'string' &&
          /^\d{4}-\d{2}-\d{2}$/.test(registro.revisarEm) &&
          parseDate(registro.revisarEm)
            ? registro.revisarEm
            : '';
        const nivel = ['fraca', 'forte'].includes(registro.nivel) ? registro.nivel : '';
        return revisadoEm || revisarEm || nivel ? [{ revisadoEm, revisarEm, nivel }] : [null];
      });
      if (progresso.some(Boolean)) pacote.progresso = progresso;
    }
    if (Array.isArray(dados.favoritos) && dados.favoritos.length === brutos.length) {
      const favoritos = brutos.flatMap((item, k) => (item ? [Boolean(dados.favoritos[k])] : []));
      if (favoritos.some(Boolean)) pacote.favoritos = favoritos;
    }
  }
  return pacote;
}

/** Fonte do conteúdo (ex.: artigo da Wikipédia), necessária para a atribuição exigida pela licença. */
function validarFonte(fonte) {
  if (!fonte || typeof fonte !== 'object') return null;
  const url = String(fonte.url || '');
  if (url && !/^https:\/\//.test(url)) return null;
  const limpo = {
    nome: String(fonte.nome || '').slice(0, 80),
    titulo: String(fonte.titulo || '').slice(0, 200),
    url: url.slice(0, 500),
    licenca: String(fonte.licenca || '').slice(0, 40),
  };
  return limpo.nome || limpo.url ? limpo : null;
}

export function defaultTitle(tipo) {
  if (tipo === TYPES.FRASES) return 'Frases estudadas';
  if (tipo === TYPES.TEXTO) return 'Texto de estudo';
  return 'Palavras estudadas';
}

/** Cria um pacote novo a partir dos dados de um estudo. */
export function createPackage({
  tipo,
  titulo,
  idioma,
  idiomaOrigem = idioma,
  idiomaDestino,
  idiomaInterface = DEFAULT_UI_LANGUAGE,
  itens,
  texto,
  revisao,
  id,
  criadoEm,
  fonte,
  nivel,
  traducao,
  traducaoAlinhada,
  contextos,
  significados,
  notas,
  progresso,
  favoritos,
  incluirFavoritos,
  marcacoesTexto,
  preferenciasEstudo,
}) {
  return validatePackage({
    app: APP.id,
    versao: PACKAGE_VERSION,
    id: id || generateId(),
    tipo,
    titulo: titulo || defaultTitle(tipo),
    idioma,
    idiomaOrigem,
    idiomaDestino,
    idiomaInterface,
    criadoEm: criadoEm || new Date().toISOString(),
    itens,
    texto,
    fonte,
    nivel,
    traducao,
    traducaoAlinhada,
    contextos,
    significados,
    notas,
    progresso,
    favoritos,
    incluirFavoritos,
    marcacoesTexto,
    preferenciasEstudo,
    // `null` significa "não agendar"; sem o campo, agenda a primeira revisão.
    revisao: revisao === undefined ? createReview() : revisao,
  });
}

/** Texto UTF-8 em base64 (ASCII seguro para as propriedades do PDF e o OPF do EPUB). */
export function utf8ToBase64(texto) {
  const bytes = new TextEncoder().encode(texto);
  let binario = '';
  const bloco = 0x8000;
  for (let i = 0; i < bytes.length; i += bloco) {
    binario += String.fromCharCode(...bytes.subarray(i, i + bloco));
  }
  return btoa(binario);
}

/** Inverso de `utf8ParaBase64`. Lança erro se o base64 for inválido. */
export function base64ToUtf8(base64) {
  const binario = atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Codifica o pacote em texto ASCII seguro para as propriedades do PDF. */
export function encodePackage(pacote) {
  return MARKER + utf8ToBase64(JSON.stringify(pacote));
}

/** Procura e decodifica um pacote dentro de um texto qualquer. Retorna null se não houver. */
export function decodePackage(texto) {
  if (!texto) return null;
  const conteudo = String(texto);
  const inicio = conteudo.indexOf(MARKER);
  if (inicio === -1) return null;
  const base64 = conteudo.slice(inicio + MARKER.length).match(/^[A-Za-z0-9+/=]+/)?.[0];
  if (!base64) return null;
  try {
    return validatePackage(JSON.parse(base64ToUtf8(base64)));
  } catch {
    return null;
  }
}
