/**
 * Caderno de Estudos em JSON (fase P3 do plano).
 *
 * O Caderno reúne várias sessões de estudo de um mesmo assunto. O JSON é a fonte dos
 * dados: o PDF e o EPUB do Caderno (Prompts 5 e 6) vão embutir este mesmo objeto.
 * O `conteudo` de cada sessão é o pacote de `js/pdf/format.js`, sem um segundo modelo
 * de material. A revisão espaçada é feita por sessão, com a escada `ETAPAS_REVISAO`.
 *
 * A ordem das lições é a ordem do array `sessoes`, e o nível de cada item (fácil ou
 * difícil) fica em `conteudo.progresso[].nivel` (`forte` ou `fraca`). Com isso, o
 * Gerenciar Caderno (fase P8) apaga, reordena e muda datas e níveis sem mudar o formato.
 *
 * O histórico de estudo fica no próprio Caderno (fase P9b): `diasEstudo` (dias com lição
 * nova, edição de lição ou revisão concluída), `ultimaRevisao` (última revisão concluída no
 * app) e a `horaCriacao` de cada lição. Os cálculos sobre ele estão em `caderno-estudo.js`.
 * Nada disso é salvo no site: existe só nos arquivos que a pessoa baixa.
 *
 * Funções puras: nenhuma altera os objetos recebidos. Sem compatibilidade com outras
 * versões do formato: um Caderno com `versao` diferente da atual é recusado, sem migração.
 * Formato descrito em `docs/FORMATO-CADERNO.md`.
 */

import { APP, ETAPAS_REVISAO, IDIOMAS, TIPOS } from '../config.js';
import { dataISO, gerarId, lerData, somarDias } from '../core/utils.js';
import {
  VERSAO_PACOTE,
  base64ParaUtf8,
  criarPacote,
  utf8ParaBase64,
  validarPacote,
} from '../pdf/format.js';

export const FORMATO_CADERNO = 'caderno';
export const VERSAO_CADERNO = 1;
/** Limite do arquivo JSON: 20 MB. */
export const TAMANHO_MAXIMO_CADERNO = 20 * 1024 * 1024;
/** Limite da imagem de capa (data URL): 2 MB. */
export const TAMANHO_MAXIMO_CAPA = 2 * 1024 * 1024;
export const MAXIMO_SESSOES = 500;
/**
 * Limite do histórico `diasEstudo` (cerca de 10 anos de estudo diário). Ao passar dele,
 * o dia mais antigo sai: o total e o recorde passam a contar só os dias guardados.
 */
export const MAXIMO_DIAS_ESTUDO = 3650;
const MAXIMO_TEXTO_CURTO = 200;
const TIPOS_VALIDOS = new Set(Object.values(TIPOS));
const CAPA_VALIDA = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const DATA_VALIDA = /^\d{4}-\d{2}-\d{2}$/;
const HORA_VALIDA = /^([01]\d|2[0-3]):[0-5]\d$/;
/** Marcador do Caderno embutido no PDF e no EPUB. Diferente do marcador dos materiais. */
export const MARCADOR_CADERNO = `${APP.id}:caderno:v${VERSAO_CADERNO}:`;
const MARCADOR_QUALQUER_VERSAO = new RegExp(String.raw`${APP.id}:caderno:v(\d+):([A-Za-z0-9+/=]*)`);

export const MENSAGENS_CADERNO = Object.freeze({
  grande: 'O arquivo do Caderno é grande demais (limite de 20 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.',
  versao: 'Este Caderno foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O Caderno está incompleto ou corrompido.',
  titulo: 'O Caderno precisa de um título.',
  idioma: 'O idioma do Caderno não é suportado.',
  capa: 'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.',
  semSessoes: 'O Caderno precisa ter pelo menos uma lição.',
  muitasSessoes: 'O Caderno chegou ao limite de 500 lições.',
  sessao: 'A lição do Caderno está incompleta ou corrompida.',
  conteudo: 'O conteúdo da lição está vazio ou corrompido.',
  data: 'Data inválida. Use o formato AAAA-MM-DD.',
  hora: 'Hora inválida. Use o formato HH:MM.',
  diasEstudo: 'O histórico de dias de estudo está incompleto ou corrompido.',
  etapa: 'Etapa de revisão inválida.',
  acertou: 'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).',
});

/** Erro com uma mensagem pronta para a pessoa. */
export class ErroCaderno extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroCaderno';
  }
}

const falhar = (chave) => {
  throw new ErroCaderno(MENSAGENS_CADERNO[chave]);
};

const ehObjeto = (valor) => Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);

/** Lê uma data em texto estrito `AAAA-MM-DD`. Retorna null se inválida. */
function lerDataTexto(valor) {
  if (typeof valor !== 'string' || !DATA_VALIDA.test(valor)) return null;
  return lerData(valor);
}

function exigirData(valor) {
  const data =
    valor instanceof Date ? (Number.isNaN(valor.getTime()) ? null : valor) : lerDataTexto(valor);
  if (!data) falhar('data');
  return data;
}

/** Hora local `HH:MM` de uma data. */
function horaLocal(data) {
  const d = new Date(data);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Data de hoje (`Date` válido) em `AAAA-MM-DD`; recusa datas inválidas. */
function diaDeHoje(hoje) {
  return dataISO(exigirData(hoje));
}

/**
 * Acrescenta um dia ao histórico, sem repetir e mantendo a ordem. Acima do limite,
 * descarta os dias mais antigos.
 */
function acrescentarDia(diasEstudo, dia) {
  if (diasEstudo.includes(dia)) return [...diasEstudo];
  return [...diasEstudo, dia].sort().slice(-MAXIMO_DIAS_ESTUDO);
}

/** Valida `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição. */
function validarDiasEstudo(diasEstudo) {
  if (!Array.isArray(diasEstudo) || !diasEstudo.length || diasEstudo.length > MAXIMO_DIAS_ESTUDO) {
    falhar('diasEstudo');
  }
  diasEstudo.forEach((dia, i) => {
    if (!lerDataTexto(dia) || (i > 0 && dia <= diasEstudo[i - 1])) falhar('diasEstudo');
  });
  return [...diasEstudo];
}

function exigirEtapa(etapa) {
  if (!Number.isInteger(etapa) || etapa < 0 || etapa >= ETAPAS_REVISAO.length) falhar('etapa');
  return etapa;
}

function textoCurto(valor, chave) {
  if (typeof valor !== 'string' || !valor.trim()) falhar(chave);
  return valor.trim().slice(0, MAXIMO_TEXTO_CURTO);
}

/**
 * Próxima revisão de uma sessão, calculada a partir da data da revisão realizada.
 * Acerto avança uma etapa (no último intervalo, permanece nele). Erro volta à etapa 0,
 * com revisão em 1 dia.
 * @param {number} etapaAtual índice em `ETAPAS_REVISAO`
 * @param {boolean} acertou
 * @param {string|Date} dataRevisao data em que a revisão foi feita (`AAAA-MM-DD`)
 * @returns {{etapaRevisao: number, dataRevisao: string}}
 * @throws {ErroCaderno}
 */
export function calcularProximaRevisao(etapaAtual, acertou, dataRevisao) {
  exigirEtapa(etapaAtual);
  if (typeof acertou !== 'boolean') falhar('acertou');
  const base = exigirData(dataRevisao);
  const etapaRevisao = acertou ? Math.min(etapaAtual + 1, ETAPAS_REVISAO.length - 1) : 0;
  return {
    etapaRevisao,
    dataRevisao: dataISO(somarDias(base, ETAPAS_REVISAO[etapaRevisao])),
  };
}

/**
 * Monta uma sessão nova na etapa 0, com a primeira revisão em 1 dia.
 * O conteúdo passa por `criarPacote`; a revisão fica na sessão, não no pacote.
 */
function novaSessao(sessaoAtual, hoje) {
  if (!ehObjeto(sessaoAtual) || !ehObjeto(sessaoAtual.conteudo)) falhar('conteudo');
  const conteudo = criarPacote({ ...structuredClone(sessaoAtual.conteudo), revisao: null });
  if (!conteudo) falhar('conteudo');
  const titulo =
    typeof sessaoAtual.titulo === 'string' && sessaoAtual.titulo.trim()
      ? sessaoAtual.titulo.trim().slice(0, MAXIMO_TEXTO_CURTO)
      : conteudo.titulo;
  return {
    id: gerarId(),
    modo: conteudo.tipo,
    titulo,
    dataCriacao: dataISO(hoje),
    horaCriacao: horaLocal(hoje),
    dataRevisao: dataISO(somarDias(hoje, ETAPAS_REVISAO[0])),
    etapaRevisao: 0,
    conteudo,
  };
}

function validarMetadados(metadados) {
  if (!ehObjeto(metadados)) falhar('titulo');
  const resultado = {
    titulo: textoCurto(metadados.titulo, 'titulo'),
    idioma: IDIOMAS[metadados.idioma] ? metadados.idioma : falhar('idioma'),
  };
  if (metadados.criador !== undefined && metadados.criador !== null) {
    if (typeof metadados.criador !== 'string') falhar('corrompido');
    const criador = metadados.criador.trim().slice(0, MAXIMO_TEXTO_CURTO);
    if (criador) resultado.criador = criador;
  }
  if (metadados.imagemCapa !== undefined && metadados.imagemCapa !== null) {
    const capa = metadados.imagemCapa;
    if (typeof capa !== 'string' || capa.length > TAMANHO_MAXIMO_CAPA || !CAPA_VALIDA.test(capa)) {
      falhar('capa');
    }
    resultado.imagemCapa = capa;
  }
  return resultado;
}

/**
 * Cria um Caderno com a primeira sessão. O dia da criação já conta como dia de estudo.
 * @param {{titulo: string, idioma: string, criador?: string, imagemCapa?: string}} metadados
 * @param {{titulo?: string, conteudo: object}} sessaoAtual `conteudo` com os campos de `criarPacote`
 * @param {{hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function criarNovoCaderno(metadados, sessaoAtual, { hoje = new Date() } = {}) {
  const dados = validarMetadados(metadados);
  const data = diaDeHoje(hoje);
  return {
    app: APP.id,
    formato: FORMATO_CADERNO,
    versao: VERSAO_CADERNO,
    versaoConteudo: 1,
    id: gerarId(),
    ...dados,
    dataCriacao: data,
    dataAtualizacao: data,
    ultimaRevisao: null,
    diasEstudo: [data],
    sessoes: [novaSessao(sessaoAtual, hoje)],
  };
}

/**
 * Acrescenta uma sessão nova no fim do Caderno e devolve um Caderno novo.
 * Não altera o original nem sobrescreve sessões. Soma 1 em `versaoConteudo` e registra
 * o dia como dia de estudo.
 * @throws {ErroCaderno}
 */
export function incrementarSessao(caderno, sessaoAtual, { hoje = new Date() } = {}) {
  const atual = validarCaderno(caderno);
  if (atual.sessoes.length >= MAXIMO_SESSOES) falhar('muitasSessoes');
  const dia = diaDeHoje(hoje);
  return {
    ...atual,
    versaoConteudo: atual.versaoConteudo + 1,
    dataAtualizacao: dia,
    diasEstudo: acrescentarDia(atual.diasEstudo, dia),
    sessoes: [...atual.sessoes, novaSessao(sessaoAtual, hoje)],
  };
}

/**
 * Registra o dia como dia de estudo e devolve um Caderno novo (Decisão 9).
 * Contam: revisão concluída de ao menos uma lição, lição nova e edição do conteúdo de uma
 * lição. As operações do Gerenciar não contam. Um dia já registrado não se repete, e
 * `versaoConteudo` e `dataAtualizacao` não mudam.
 * @param {object} caderno
 * @param {{hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function registrarDiaEstudo(caderno, { hoje = new Date() } = {}) {
  const atual = validarCaderno(caderno);
  return { ...atual, diasEstudo: acrescentarDia(atual.diasEstudo, diaDeHoje(hoje)) };
}

function validarSessao(sessao, ids) {
  if (!ehObjeto(sessao)) falhar('sessao');
  if (typeof sessao.id !== 'string' || !sessao.id || ids.has(sessao.id)) falhar('sessao');
  ids.add(sessao.id);
  if (!TIPOS_VALIDOS.has(sessao.modo)) falhar('sessao');
  if (typeof sessao.titulo !== 'string' || !sessao.titulo.trim()) falhar('sessao');
  if (!lerDataTexto(sessao.dataCriacao) || !lerDataTexto(sessao.dataRevisao)) falhar('data');
  if (typeof sessao.horaCriacao !== 'string' || !HORA_VALIDA.test(sessao.horaCriacao)) {
    falhar('hora');
  }
  exigirEtapa(sessao.etapaRevisao);

  const bruto = sessao.conteudo;
  if (!ehObjeto(bruto) || bruto.app !== APP.id || bruto.tipo !== sessao.modo) falhar('conteudo');
  if (bruto.versao !== VERSAO_PACOTE) falhar('versao');
  const conteudo = validarPacote(structuredClone(bruto));
  if (!conteudo) falhar('conteudo');

  return {
    id: sessao.id,
    modo: sessao.modo,
    titulo: sessao.titulo.trim().slice(0, MAXIMO_TEXTO_CURTO),
    dataCriacao: sessao.dataCriacao,
    horaCriacao: sessao.horaCriacao,
    dataRevisao: sessao.dataRevisao,
    etapaRevisao: sessao.etapaRevisao,
    conteudo: { ...conteudo, revisao: null },
  };
}

/**
 * Valida um Caderno (objeto ou texto JSON) e devolve uma cópia normalizada.
 * Ordem: tamanho, JSON, identificação, versão, metadados, datas, histórico e sessões.
 * Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio.
 * @param {object|string} entrada
 * @throws {ErroCaderno}
 */
export function validarCaderno(entrada) {
  let dados = entrada;
  if (typeof entrada === 'string') {
    if (new TextEncoder().encode(entrada).length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
    try {
      dados = JSON.parse(entrada);
    } catch {
      falhar('json');
    }
  }
  if (!ehObjeto(dados) || dados.app !== APP.id || dados.formato !== FORMATO_CADERNO) {
    falhar('outroArquivo');
  }
  if (dados.versao !== VERSAO_CADERNO) falhar('versao');
  if (!Number.isInteger(dados.versaoConteudo) || dados.versaoConteudo < 1) falhar('corrompido');
  if (typeof dados.id !== 'string' || !dados.id) falhar('corrompido');
  const metadados = validarMetadados(dados);
  if (!lerDataTexto(dados.dataCriacao) || !lerDataTexto(dados.dataAtualizacao)) {
    falhar('data');
  }
  if (dados.ultimaRevisao !== null && !lerDataTexto(dados.ultimaRevisao)) falhar('data');
  const diasEstudo = validarDiasEstudo(dados.diasEstudo);
  if (!Array.isArray(dados.sessoes)) falhar('corrompido');
  if (!dados.sessoes.length) falhar('semSessoes');
  if (dados.sessoes.length > MAXIMO_SESSOES) falhar('muitasSessoes');

  const ids = new Set();
  return {
    app: APP.id,
    formato: FORMATO_CADERNO,
    versao: VERSAO_CADERNO,
    versaoConteudo: dados.versaoConteudo,
    id: dados.id,
    ...metadados,
    dataCriacao: dados.dataCriacao,
    dataAtualizacao: dados.dataAtualizacao,
    ultimaRevisao: dados.ultimaRevisao,
    diasEstudo,
    sessoes: dados.sessoes.map((sessao) => validarSessao(sessao, ids)),
  };
}

/** JSON compacto do Caderno validado, recusado se passar do limite do arquivo. */
function jsonDentroDoLimite(caderno, espacos) {
  const json = JSON.stringify(validarCaderno(caderno), null, espacos);
  if (new TextEncoder().encode(json).length > TAMANHO_MAXIMO_CADERNO) falhar('grande');
  return json;
}

/**
 * Serializa o Caderno para download. Recusa um Caderno acima do limite, para que todo
 * arquivo gerado pelo app possa ser reaberto.
 */
export function serializarCaderno(caderno) {
  return jsonDentroDoLimite(caderno, 2);
}

/** Codifica o Caderno validado em texto ASCII, com o marcador, para o PDF e o EPUB (até 20 MB de JSON). */
export function codificarCaderno(caderno) {
  return MARCADOR_CADERNO + utf8ParaBase64(jsonDentroDoLimite(caderno));
}

/**
 * Procura um Caderno embutido num texto (propriedades do PDF ou OPF do EPUB).
 * Retorna null se não houver marcador de Caderno. Um marcador de outra versão do
 * formato ou um conteúdo inválido recusam o arquivo com `ErroCaderno`, sem migração.
 * @param {string} texto
 * @returns {object|null}
 * @throws {ErroCaderno}
 */
export function decodificarCaderno(texto) {
  if (!texto) return null;
  const encontrado = String(texto).match(MARCADOR_QUALQUER_VERSAO);
  if (!encontrado) return null;
  if (Number(encontrado[1]) !== VERSAO_CADERNO) falhar('versao');
  let json;
  try {
    json = base64ParaUtf8(encontrado[2]);
  } catch {
    falhar('corrompido');
  }
  return validarCaderno(json);
}
