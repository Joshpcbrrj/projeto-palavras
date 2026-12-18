/**
 * Caderno de Estudos em JSON (fase P3 do plano).
 *
 * O Caderno reúne várias sessões de estudo de um mesmo assunto. O JSON é a fonte dos
 * dados: o PDF e o EPUB do Caderno (Prompts 5 e 6) vão embutir este mesmo objeto.
 * O `conteudo` de cada sessão é o pacote de `js/pdf/format.js`, sem um segundo modelo
 * de material. A revisão espaçada é feita por sessão, com a escada `REVIEW_STEPS`.
 *
 * A ordem das lições é a ordem do array `sessoes`, e o nível de cada item ("Entendi" ou
 * "Revisar") fica em `conteudo.progresso[].nivel` (`forte` ou `fraca`). Com isso, o
 * Gerenciar Caderno (fase P8) apaga, reordena e muda datas e níveis sem mudar o formato.
 *
 * O histórico de estudo fica no próprio Caderno (fase P9b): `diasEstudo` (dias com lição
 * nova, edição de lição ou revisão concluída), `ultimaRevisao` (última revisão concluída no
 * app) e a `horaCriacao` de cada lição. Os cálculos sobre ele estão em `notebook-study.js`.
 * Nada disso é salvo no site: existe só nos arquivos que a pessoa baixa.
 *
 * Funções puras: nenhuma altera os objetos recebidos. Sem compatibilidade com outras
 * versões do formato: um Caderno com `versao` diferente da atual é recusado, sem migração.
 * A cópia do JSON dentro do PDF e do EPUB (Caderno leve ou completo, fase P10) fica em
 * `notebook-copy.js`. Formato descrito em `docs/FORMATO-CADERNO.md`.
 */

import {
  APP,
  REVIEW_STEPS,
  REVIEW_MODES,
  REVIEW_INTERVAL_DAYS,
  BASE_LANGUAGES,
  FIELD_FORMATS,
  LESSON_FIELDS,
  NOTEBOOK_TYPE_CATALOG,
  TYPES,
  baseLanguage,
} from '../config.js';
import {
  MAX_FIELD_LENGTH,
  MAX_TAGS,
  MAX_TAG_LENGTH,
  TAG_SEPARATOR,
  YEAR_LIMITS,
  acceptsLessonType,
  initialStudy,
  perLessonLanguage,
  tagKey,
  typeFitsMode,
} from './notebook-types.js';
import { isoDate, generateId, parseDate, addDays } from '../core/utils.js';
import { PACKAGE_VERSION, createPackage, validatePackage } from '../pdf/format.js';

export const NOTEBOOK_FORMAT = 'caderno';
export const NOTEBOOK_VERSION = 1;
/** Limite do arquivo JSON: 20 MB. */
export const MAX_NOTEBOOK_SIZE = 20 * 1024 * 1024;
/** Limite da imagem de capa (data URL): 2 MB. */
export const MAX_COVER_SIZE = 2 * 1024 * 1024;
export const MAX_LESSONS = 500;
/**
 * Limite do histórico `diasEstudo` (cerca de 10 anos de estudo diário). Ao passar dele,
 * o dia mais antigo sai: o total e o recorde passam a contar só os dias guardados.
 */
export const MAX_STUDY_DAYS = 3650;
/**
 * Downloads que repetem o aviso de cópia quebrada (Prompt 11, P10b). O aviso some antes se
 * a pessoa reabrir um Caderno completo íntegro do mesmo id.
 */
export const BROKEN_COPY_NOTICES = 3;
/**
 * Notas pessoais (E02, Decisão 57): até 200 notas de até 10.000 caracteres cada. No pior
 * caso (escrita de 3 bytes por caractere), cerca de 6 MB dos 20 MB do arquivo.
 */
export const MAX_NOTES = 200;
export const MAX_NOTE_SIZE = 10000;
const MAX_SHORT_TEXT = 200;
const VALID_TYPES = new Set(Object.values(TYPES));
const VALID_COVER = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const VALID_DATE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
/**
 * Identificador do Caderno: só letras latinas sem acento, números, ponto, hífen e
 * sublinhado, até 100 caracteres (o `crypto.randomUUID` e o `generateId` cabem). Ele aparece
 * como texto visível no PDF e no EPUB, que precisa continuar texto em qualquer idioma.
 */
export const VALID_NOTEBOOK_ID = /^[A-Za-z0-9._-]{1,100}$/;

export const NOTEBOOK_MESSAGES = Object.freeze({
  grande: 'O arquivo do Caderno é grande demais (limite de 20 MB).',
  json: 'O arquivo não é um JSON válido.',
  outroArquivo: 'Este arquivo não é um Caderno de Estudos do Aprendendo Palavras.',
  versao: 'Este Caderno foi salvo por outra versão do app e não pode ser aberto.',
  corrompido: 'O Caderno está incompleto ou corrompido.',
  titulo: 'O Caderno precisa de um título.',
  idioma: 'O idioma do Caderno não é suportado.',
  idiomaLicao: 'O idioma de um conteúdo não é o idioma do Caderno.',
  outroIdioma:
    'Este material está em {material}; este Caderno é de {caderno}. Crie outro Caderno para ele.',
  capa: 'A imagem de capa precisa ser PNG, JPEG ou WebP com até 2 MB.',
  semSessoes: 'O Caderno precisa ter pelo menos um conteúdo.',
  muitasSessoes: 'O Caderno chegou ao limite de 500 conteúdos.',
  nota: 'Uma nota do Caderno está incompleta ou corrompida.',
  notaGrande: 'A nota passou do limite de 10.000 caracteres.',
  muitasNotas: 'O Caderno chegou ao limite de 200 notas.',
  tipo: 'O tipo do Caderno ou de um conteúdo não existe ou não combina com o texto do conteúdo.',
  tipoRecusado:
    'Este tipo de Caderno não aceita conteúdos deste tipo. Para juntar conteúdos de outros temas, use um Caderno Misto.',
  campo: 'Um campo de um conteúdo não existe, está vazio ou passou de 200 caracteres.',
  ano: 'Ano inválido. Use um número inteiro de 1 a 9999.',
  etiqueta: 'Cada etiqueta precisa ter de 1 a 40 caracteres, sem quebra de linha e sem " · ".',
  etiquetaRepetida: 'Este conteúdo já tem essa etiqueta.',
  muitasEtiquetas: 'O conteúdo chegou ao limite de 20 etiquetas.',
  sessao: 'O conteúdo do Caderno está incompleto ou corrompido.',
  conteudo: 'O texto do conteúdo está vazio ou corrompido.',
  data: 'Data inválida. Use o formato AAAA-MM-DD.',
  hora: 'Hora inválida. Use o formato HH:MM.',
  diasEstudo: 'O histórico de dias de estudo está incompleto ou corrompido.',
  etapa: 'Etapa de revisão inválida.',
  acertou: 'Informe se a revisão foi concluída com acerto (verdadeiro ou falso).',
  copiaAlterada:
    'A cópia dos dados deste Caderno foi alterada fora do app e não pode ser usada. Abra o JSON do Caderno.',
  copiaAusente:
    'Este Caderno está sem a cópia dos dados: o arquivo pode ter sido convertido ou editado em outro programa. Abra o JSON do Caderno.',
  dependsOnJson:
    'Este é um Caderno leve: ele depende do JSON. Abra também o JSON deste Caderno para revisar.',
  brokenCopy:
    'A cópia do JSON deste Caderno foi quebrada: provavelmente o arquivo foi convertido ou editado fora do app. Abra o JSON separado ou outro Caderno íntegro com o mesmo id.',
  avisoCopiaQuebrada:
    'Na última vez, a cópia do JSON do seu Caderno foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.',
});

/**
 * Erro com uma mensagem pronta para a pessoa. `motivo` é a chave de `NOTEBOOK_MESSAGES`,
 * para quem chama distinguir os casos (por exemplo, a cópia quebrada) sem comparar textos.
 */
export class NotebookError extends Error {
  constructor(message, reason = null, values = null) {
    super(message);
    this.name = 'NotebookError';
    this.motivo = reason;
    /** Valores da mensagem (os idiomas-base de `outroIdioma`), para traduzi-la. */
    this.values = values;
  }
}

/** Nome do idioma-base em minúsculas, como entra na frase em português. */
// As duas bases já foram validadas: a do Caderno e a do pacote (`createPackage`).
const lowercaseBaseName = (base) => BASE_LANGUAGES[base].nome.toLocaleLowerCase('pt-BR');

/**
 * Recusa um material cujo idioma-base não é o do Caderno (Decisão 22). `valores` leva as
 * bases, para a tela montar a mensagem no idioma da interface.
 */
function requireSameLanguage(content, base) {
  const material = baseLanguage(content.idioma);
  if (material === base) return;
  throw new NotebookError(
    NOTEBOOK_MESSAGES.outroIdioma
      .replace('{material}', lowercaseBaseName(material))
      .replace('{caderno}', lowercaseBaseName(base)),
    'outroIdioma',
    { material, caderno: base }
  );
}

const fail = (key) => {
  throw new NotebookError(NOTEBOOK_MESSAGES[key], key);
};

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** Lê uma data em texto estrito `AAAA-MM-DD`. Retorna null se inválida. */
function parseDateText(value) {
  if (typeof value !== 'string' || !VALID_DATE.test(value)) return null;
  return parseDate(value);
}

function requireDate(value) {
  const date =
    value instanceof Date ? (Number.isNaN(value.getTime()) ? null : value) : parseDateText(value);
  if (!date) fail('data');
  return date;
}

/** Hora local `HH:MM` de uma data. */
function localTime(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Data de hoje (`Date` válido) em `AAAA-MM-DD`; recusa datas inválidas. */
function todayIso(today) {
  return isoDate(requireDate(today));
}

/**
 * Acrescenta um dia ao histórico, sem repetir e mantendo a ordem. Acima do limite,
 * descarta os dias mais antigos.
 */
function addDay(studyDays, day) {
  if (studyDays.includes(day)) return [...studyDays];
  return [...studyDays, day].sort().slice(-MAX_STUDY_DAYS);
}

/** Valida `diasEstudo`: de 1 a 3650 datas válidas, em ordem crescente e sem repetição. */
function validateStudyDays(studyDays) {
  if (!Array.isArray(studyDays) || !studyDays.length || studyDays.length > MAX_STUDY_DAYS) {
    fail('diasEstudo');
  }
  studyDays.forEach((day, i) => {
    if (!parseDateText(day) || (i > 0 && day <= studyDays[i - 1])) fail('diasEstudo');
  });
  return [...studyDays];
}

function requireStep(step) {
  if (!Number.isInteger(step) || step < 0 || step >= REVIEW_STEPS.length) fail('etapa');
  return step;
}

function shortText(value, key) {
  if (typeof value !== 'string' || !value.trim()) fail(key);
  return value.trim().slice(0, MAX_SHORT_TEXT);
}

/**
 * Próxima revisão de uma sessão, calculada a partir da data da revisão realizada.
 * Acerto avança uma etapa (no último intervalo, permanece nele). Erro volta à etapa 0,
 * com revisão em 1 dia.
 * @param {number} currentStep índice em `REVIEW_STEPS`
 * @param {boolean} gotRight
 * @param {string|Date} dataRevisao data em que a revisão foi feita (`AAAA-MM-DD`)
 * @returns {{etapaRevisao: number, dataRevisao: string}}
 * @throws {NotebookError}
 */
export function computeNextReview(currentStep, gotRight, dataRevisao) {
  requireStep(currentStep);
  if (typeof gotRight !== 'boolean') fail('acertou');
  const base = requireDate(dataRevisao);
  const reviewStep = gotRight ? Math.min(currentStep + 1, REVIEW_STEPS.length - 1) : 0;
  return {
    etapaRevisao: reviewStep,
    dataRevisao: isoDate(addDays(base, REVIEW_STEPS[reviewStep])),
  };
}

/**
 * Monta uma sessão nova na etapa 0, com a primeira revisão em 1 dia.
 * O conteúdo passa por `createPackage`; a revisão fica na sessão, não no pacote.
 * O tipo do Caderno (E03) decide a regra de idioma (Decisão 64: só o tipo Idiomas recusa
 * outro idioma-base) e o "Estudar" inicial (Decisão 53b: sem o campo em Idiomas, `false` nos
 * outros tipos). O tipo, os campos e as etiquetas da lição (E03 2/2) vêm da tela, validados;
 * sem eles, a lição fica sem os campos (o tipo igual ao modo).
 * @param {{idioma: string, tipo?: string}} notebook metadados do Caderno já validados
 */
function newLesson(currentSession, today, notebook) {
  if (!isObject(currentSession) || !isObject(currentSession.conteudo)) fail('conteudo');
  const content = createPackage({ ...structuredClone(currentSession.conteudo), revisao: null });
  if (!content) fail('conteudo');
  if (!perLessonLanguage(notebook)) requireSameLanguage(content, notebook.idioma);
  const details = validateLessonType({ tipo: currentSession.tipo, modo: content.tipo });
  // O que cada tipo de Caderno aceita (E11, Decisão 71): só nas operações, não no validador.
  if (!acceptsLessonType(notebook.tipo, details.tipo ?? content.tipo)) fail('tipoRecusado');
  const title =
    typeof currentSession.titulo === 'string' && currentSession.titulo.trim()
      ? currentSession.titulo.trim().slice(0, MAX_SHORT_TEXT)
      : content.titulo;
  return {
    id: generateId(),
    modo: content.tipo,
    titulo: title,
    dataCriacao: isoDate(today),
    horaCriacao: localTime(today),
    dataRevisao: isoDate(addDays(today, REVIEW_STEPS[0])),
    etapaRevisao: 0,
    ...details,
    ...(initialStudy(notebook.tipo) ? {} : { estudar: false }),
    ...validateTags(currentSession),
    ...validateFields(currentSession),
    conteudo: content,
  };
}

/** Campo opcional `tipo` do Caderno (E03): presente só quando existe, do catálogo. */
function validateNotebookType(data) {
  if (data.tipo === undefined) return {};
  if (!Object.hasOwn(NOTEBOOK_TYPE_CATALOG, data.tipo)) fail('tipo');
  return { tipo: data.tipo };
}

/** Campo opcional `tipo` da lição (E03): do catálogo e compatível com o modo do corpo. */
function validateLessonType(session) {
  if (session.tipo === undefined) return {};
  if (!typeFitsMode(session.tipo, session.modo)) fail('tipo');
  return { tipo: session.tipo };
}

/**
 * Campo opcional `etiquetas` da lição (E03, Decisão 55e): até 20 textos de 1 a 40
 * caracteres, sem quebra de linha nem o separador " · ", sem repetição (maiúsculas,
 * minúsculas e a forma Unicode não contam). Cada etiqueta sai sem os espaços das pontas.
 */
function validateTags(session) {
  if (session.etiquetas === undefined) return {};
  const tags = session.etiquetas;
  if (!Array.isArray(tags)) fail('etiqueta');
  if (tags.length > MAX_TAGS) fail('muitasEtiquetas');
  const seen = new Set();
  const result = tags.map((tag) => {
    if (typeof tag !== 'string') fail('etiqueta');
    const clean = tag.trim();
    if (!clean || clean.length > MAX_TAG_LENGTH || /[\r\n]/.test(clean)) fail('etiqueta');
    if (clean.includes(TAG_SEPARATOR)) fail('etiqueta');
    const key = tagKey(clean);
    if (seen.has(key)) fail('etiquetaRepetida');
    seen.add(key);
    return clean;
  });
  return { etiquetas: result };
}

/** Etiquetas de uma lição, validadas e sem os espaços das pontas (para as telas, E03 2/2). */
export const checkTags = (tags) => validateTags({ etiquetas: tags }).etiquetas;

/**
 * Campo opcional `campos` da lição (E03): qualquer campo do catálogo, de qualquer tipo
 * (Decisão 55d: ao trocar o tipo, os campos ficam guardados), na ordem do catálogo. Texto
 * curto de 1 a 200 caracteres (sem os espaços das pontas), ano inteiro de 1 a 9999 ou data
 * real em `AAAA-MM-DD` (Prompt 3). Exportado para o editor geral recusar antes do Caderno.
 */
export function validateFields(session) {
  if (session.campos === undefined) return {};
  const fields = session.campos;
  if (!isObject(fields)) fail('campo');
  if (Object.keys(fields).some((key) => !Object.hasOwn(LESSON_FIELDS, key))) fail('campo');
  const result = {};
  for (const [key, field] of Object.entries(LESSON_FIELDS)) {
    if (!Object.hasOwn(fields, key)) continue;
    const value = fields[key];
    if (field.formato === FIELD_FORMATS.YEAR) {
      const { min, max } = YEAR_LIMITS;
      if (!Number.isInteger(value) || value < min || value > max) fail('ano');
      result[key] = value;
    } else if (field.formato === FIELD_FORMATS.DATE) {
      if (!parseDateText(value)) fail('data');
      result[key] = value;
    } else {
      const clean = typeof value === 'string' ? value.trim() : '';
      if (!clean || clean.length > MAX_FIELD_LENGTH) fail('campo');
      result[key] = clean;
    }
  }
  return { campos: result };
}

function validateMetadata(metadata) {
  if (!isObject(metadata)) fail('titulo');
  const result = {
    titulo: shortText(metadata.titulo, 'titulo'),
    idioma: BASE_LANGUAGES[metadata.idioma] ? metadata.idioma : fail('idioma'),
  };
  if (metadata.criador !== undefined && metadata.criador !== null) {
    if (typeof metadata.criador !== 'string') fail('corrompido');
    const creator = metadata.criador.trim().slice(0, MAX_SHORT_TEXT);
    if (creator) result.criador = creator;
  }
  if (metadata.imagemCapa !== undefined && metadata.imagemCapa !== null) {
    const cover = metadata.imagemCapa;
    if (typeof cover !== 'string' || cover.length > MAX_COVER_SIZE || !VALID_COVER.test(cover)) {
      fail('capa');
    }
    result.imagemCapa = cover;
  }
  return result;
}

/**
 * Cria um Caderno com a primeira sessão. O dia da criação já conta como dia de estudo.
 * O `idioma` do Caderno é o idioma-base (`en`, `pt`), que não muda depois (Decisão 22); uma
 * variante (`en-GB`) também é aceita aqui e vira a base. A variante fica em cada lição
 * (`conteudo.idioma`), que precisa ter a mesma base.
 * O `tipo` e a `revisao` (E03 2/2) são os campos opcionais, gravados como vierem.
 * @param {{titulo: string, idioma: string, criador?: string, imagemCapa?: string,
 *   tipo?: string, revisao?: object}} metadata
 * @param {{titulo?: string, conteudo: object, tipo?: string, campos?: object,
 *   etiquetas?: string[]}} currentSession `conteudo` com os campos de `createPackage`
 * @param {{hoje?: Date}} [options]
 * @throws {NotebookError}
 */
export function createNotebook(metadata, currentSession, { hoje: today = new Date() } = {}) {
  const data = validateMetadata(
    isObject(metadata) ? { ...metadata, idioma: baseLanguage(metadata.idioma) } : metadata
  );
  // validateMetadata já recusou o que não é objeto.
  const type = validateNotebookType(metadata);
  const reviewMode = validateReviewMode(metadata);
  const date = todayIso(today);
  const { idioma: language, ...rest } = data;
  return {
    app: APP.id,
    formato: NOTEBOOK_FORMAT,
    versao: NOTEBOOK_VERSION,
    versaoConteudo: 1,
    id: generateId(),
    titulo: rest.titulo,
    idioma: language,
    ...type,
    ...rest,
    ...reviewMode,
    dataCriacao: date,
    dataAtualizacao: date,
    ultimaRevisao: null,
    diasEstudo: [date],
    sessoes: [newLesson(currentSession, today, { ...data, ...type })],
  };
}

/**
 * Acrescenta uma sessão nova no fim do Caderno e devolve um Caderno novo.
 * Não altera o original nem sobrescreve sessões. Soma 1 em `versaoConteudo` e registra
 * o dia como dia de estudo. Material de outro idioma-base é recusado (`outroIdioma`).
 * @throws {NotebookError}
 */
export function appendLesson(notebook, currentSession, { hoje: today = new Date() } = {}) {
  const current = validateNotebook(notebook);
  if (current.sessoes.length >= MAX_LESSONS) fail('muitasSessoes');
  const day = todayIso(today);
  return {
    ...current,
    versaoConteudo: current.versaoConteudo + 1,
    dataAtualizacao: day,
    diasEstudo: addDay(current.diasEstudo, day),
    sessoes: [...current.sessoes, newLesson(currentSession, today, current)],
  };
}

/**
 * Registra o dia como dia de estudo e devolve um Caderno novo (Decisão 9).
 * Contam: revisão concluída de ao menos uma lição, lição nova e edição do conteúdo de uma
 * lição. As operações do Gerenciar não contam. Um dia já registrado não se repete, e
 * `versaoConteudo` e `dataAtualizacao` não mudam.
 * @param {object} notebook
 * @param {{hoje?: Date}} [options]
 * @throws {NotebookError}
 */
export function recordStudyDay(notebook, { hoje: today = new Date() } = {}) {
  const current = validateNotebook(notebook);
  return { ...current, diasEstudo: addDay(current.diasEstudo, todayIso(today)) };
}

/**
 * Registra que a cópia do JSON embutida num arquivo deste Caderno foi quebrada (convertida
 * ou editada fora do app) e devolve um Caderno novo (Prompt 11). Grava `copiaQuebradaEm` com
 * a data e liga o aviso pelos próximos `BROKEN_COPY_NOTICES` downloads. Não muda
 * `versaoConteudo` nem `dataAtualizacao`: é um registro, não uma edição.
 * @param {object} notebook Caderno validado
 * @param {{hoje?: Date}} [options]
 */
export function recordBrokenCopy(notebook, { hoje: today = new Date() } = {}) {
  return {
    ...notebook,
    copiaQuebradaEm: todayIso(today),
    avisosCopiaQuebrada: BROKEN_COPY_NOTICES,
  };
}

/** O aviso de cópia quebrada ainda deve aparecer antes do próximo download. */
export const pendingBrokenCopyNotice = (notebook) => (notebook?.avisosCopiaQuebrada ?? 0) > 0;

/**
 * Prepara o Caderno de um download (cada versão baixada conta uma vez): com o aviso
 * pendente, desconta um, e o arquivo baixado traz o aviso; com o contador em zero, o campo
 * sai, e o arquivo baixado já não traz o aviso. `copiaQuebradaEm` fica como registro.
 */
export function consumeBrokenCopyNotice(notebook) {
  if (notebook.avisosCopiaQuebrada === undefined) return notebook;
  if (notebook.avisosCopiaQuebrada > 0) {
    return { ...notebook, avisosCopiaQuebrada: notebook.avisosCopiaQuebrada - 1 };
  }
  const { avisosCopiaQuebrada: _removed, ...rest } = notebook;
  return rest;
}

/** Reabrir um Caderno completo íntegro encerra o aviso; `copiaQuebradaEm` fica como registro. */
export function dismissBrokenCopyNotice(notebook) {
  if (notebook.avisosCopiaQuebrada === undefined) return notebook;
  const { avisosCopiaQuebrada: _removed, ...rest } = notebook;
  return rest;
}

/**
 * Campos opcionais da cópia quebrada e da recuperação (Prompt 11), validados e só presentes
 * quando existem. `recuperadoEm` marca um JSON refeito a partir das lições.
 */
function validateBrokenCopy(data) {
  const result = {};
  if (data.recuperadoEm !== undefined) {
    if (!parseDateText(data.recuperadoEm)) fail('data');
    result.recuperadoEm = data.recuperadoEm;
  }
  if (data.copiaQuebradaEm !== undefined) {
    if (!parseDateText(data.copiaQuebradaEm)) fail('data');
    result.copiaQuebradaEm = data.copiaQuebradaEm;
  }
  if (data.avisosCopiaQuebrada !== undefined) {
    const notices = data.avisosCopiaQuebrada;
    if (
      !result.copiaQuebradaEm ||
      !Number.isInteger(notices) ||
      notices < 0 ||
      notices > BROKEN_COPY_NOTICES
    ) {
      fail('corrompido');
    }
    result.avisosCopiaQuebrada = notices;
  }
  return result;
}

const VALID_REVIEW_MODES = new Set(Object.values(REVIEW_MODES));

/**
 * Campo opcional `revisao` do Caderno (E01, Decisão 53): presente só quando existe, com os
 * campos na ordem `modo`, `dias`. Valor inválido recusa o Caderno como corrompido.
 */
function validateReviewMode(data) {
  if (data.revisao === undefined) return {};
  const mode = data.revisao;
  if (!isObject(mode) || !VALID_REVIEW_MODES.has(mode.modo)) fail('corrompido');
  const interval = mode.modo === REVIEW_MODES.INTERVAL;
  const keys = Object.keys(mode).length;
  if (keys !== (interval ? 2 : 1)) fail('corrompido');
  if (!interval) return { revisao: { modo: mode.modo } };
  const { min, max } = REVIEW_INTERVAL_DAYS;
  if (!Number.isInteger(mode.dias) || mode.dias < min || mode.dias > max) fail('corrompido');
  return { revisao: { modo: mode.modo, dias: mode.dias } };
}

/** Campo opcional `estudar` da lição (E01): presente só quando existe, sempre booleano. */
function validateStudyFlag(session) {
  if (session.estudar === undefined) return {};
  if (typeof session.estudar !== 'boolean') fail('corrompido');
  return { estudar: session.estudar };
}

/**
 * Uma nota pessoal (E02): campos na ordem `id`, `titulo`, `markdown`, `dataCriacao`,
 * `dataEdicao`, `edicoes`. O `id` segue o padrão do id do Caderno, porque vai nos links
 * (`#nota:ID`).
 */
export function validateNote(note, ids = new Set()) {
  if (!isObject(note)) fail('nota');
  if (typeof note.id !== 'string' || !VALID_NOTEBOOK_ID.test(note.id) || ids.has(note.id)) {
    fail('nota');
  }
  ids.add(note.id);
  const title = typeof note.titulo === 'string' ? note.titulo.trim() : '';
  if (!title || title.length > MAX_SHORT_TEXT) fail('nota');
  if (typeof note.markdown !== 'string') fail('nota');
  if (note.markdown.length > MAX_NOTE_SIZE) fail('notaGrande');
  if (!parseDateText(note.dataCriacao) || !parseDateText(note.dataEdicao)) fail('nota');
  if (note.dataEdicao < note.dataCriacao) fail('nota');
  if (!Number.isInteger(note.edicoes) || note.edicoes < 0) fail('nota');
  return {
    id: note.id,
    titulo: title,
    markdown: note.markdown,
    dataCriacao: note.dataCriacao,
    dataEdicao: note.dataEdicao,
    edicoes: note.edicoes,
  };
}

/**
 * Campos opcionais `notasAtivas` e `notas` do Caderno (E02): presentes só quando existem.
 * Sem eles, a seção está ligada e vazia (`notesEnabled` e `notebookNotes`).
 */
function validateNotes(data) {
  const result = {};
  if (data.notasAtivas !== undefined) {
    if (typeof data.notasAtivas !== 'boolean') fail('nota');
    result.notasAtivas = data.notasAtivas;
  }
  if (data.notas !== undefined) {
    if (!Array.isArray(data.notas)) fail('nota');
    if (data.notas.length > MAX_NOTES) fail('muitasNotas');
    const ids = new Set();
    result.notas = data.notas.map((note) => validateNote(note, ids));
  }
  return result;
}

/** A seção de notas está ligada (sem o campo, ligada). */
export const notesEnabled = (notebook) => notebook.notasAtivas !== false;

/** Notas do Caderno, na ordem de criação (sem o campo, nenhuma). */
export const notebookNotes = (notebook) => notebook.notas ?? [];

/**
 * @param {{idioma: string, tipo?: string}} notebook metadados já validados: o idioma-base e o
 *   tipo, que decide se a lição precisa ter a base do Caderno (Decisão 64)
 */
function validateSession(session, ids, notebook) {
  if (!isObject(session)) fail('sessao');
  if (typeof session.id !== 'string' || !session.id || ids.has(session.id)) fail('sessao');
  ids.add(session.id);
  if (!VALID_TYPES.has(session.modo)) fail('sessao');
  if (typeof session.titulo !== 'string' || !session.titulo.trim()) fail('sessao');
  if (!parseDateText(session.dataCriacao) || !parseDateText(session.dataRevisao)) fail('data');
  if (typeof session.horaCriacao !== 'string' || !VALID_TIME.test(session.horaCriacao)) {
    fail('hora');
  }
  requireStep(session.etapaRevisao);

  const raw = session.conteudo;
  if (!isObject(raw) || raw.app !== APP.id || raw.tipo !== session.modo) fail('conteudo');
  if (raw.versao !== PACKAGE_VERSION) fail('versao');
  const content = validatePackage(structuredClone(raw));
  if (!content) fail('conteudo');
  if (!perLessonLanguage(notebook) && baseLanguage(content.idioma) !== notebook.idioma) {
    fail('idiomaLicao');
  }

  return {
    id: session.id,
    modo: session.modo,
    titulo: session.titulo.trim().slice(0, MAX_SHORT_TEXT),
    dataCriacao: session.dataCriacao,
    horaCriacao: session.horaCriacao,
    dataRevisao: session.dataRevisao,
    etapaRevisao: session.etapaRevisao,
    ...validateLessonType(session),
    ...validateStudyFlag(session),
    ...validateTags(session),
    ...validateFields(session),
    conteudo: { ...content, revisao: null },
  };
}

/**
 * Valida um Caderno (objeto ou texto JSON) e devolve uma cópia normalizada.
 * Ordem: tamanho, JSON, identificação, versão, metadados, datas, histórico e sessões.
 * Qualquer falha recusa o Caderno inteiro, sem corrigir dados em silêncio.
 * @param {object|string} input
 * @throws {NotebookError}
 */
export function validateNotebook(input) {
  let data = input;
  if (typeof input === 'string') {
    if (new TextEncoder().encode(input).length > MAX_NOTEBOOK_SIZE) fail('grande');
    try {
      data = JSON.parse(input);
    } catch {
      fail('json');
    }
  }
  if (!isObject(data) || data.app !== APP.id || data.formato !== NOTEBOOK_FORMAT) {
    fail('outroArquivo');
  }
  if (data.versao !== NOTEBOOK_VERSION) fail('versao');
  if (!Number.isInteger(data.versaoConteudo) || data.versaoConteudo < 1) fail('corrompido');
  if (typeof data.id !== 'string' || !VALID_NOTEBOOK_ID.test(data.id)) fail('corrompido');
  const metadata = validateMetadata(data);
  const type = validateNotebookType(data);
  const reviewMode = validateReviewMode(data);
  if (!parseDateText(data.dataCriacao) || !parseDateText(data.dataAtualizacao)) {
    fail('data');
  }
  if (data.ultimaRevisao !== null && !parseDateText(data.ultimaRevisao)) fail('data');
  const studyDays = validateStudyDays(data.diasEstudo);
  const brokenCopy = validateBrokenCopy(data);
  const notes = validateNotes(data);
  if (!Array.isArray(data.sessoes)) fail('corrompido');
  if (!data.sessoes.length) fail('semSessoes');
  if (data.sessoes.length > MAX_LESSONS) fail('muitasSessoes');

  const ids = new Set();
  return {
    app: APP.id,
    formato: NOTEBOOK_FORMAT,
    versao: NOTEBOOK_VERSION,
    versaoConteudo: data.versaoConteudo,
    id: data.id,
    titulo: metadata.titulo,
    idioma: metadata.idioma,
    ...type,
    ...metadata,
    ...reviewMode,
    dataCriacao: data.dataCriacao,
    dataAtualizacao: data.dataAtualizacao,
    ultimaRevisao: data.ultimaRevisao,
    diasEstudo: studyDays,
    ...brokenCopy,
    ...notes,
    sessoes: data.sessoes.map((session) => validateSession(session, ids, { ...metadata, ...type })),
  };
}

/** JSON do Caderno validado, recusado se passar do limite do arquivo. */
function jsonWithinLimit(notebook, spaces) {
  const json = JSON.stringify(validateNotebook(notebook), null, spaces);
  if (new TextEncoder().encode(json).length > MAX_NOTEBOOK_SIZE) fail('grande');
  return json;
}

/**
 * Serializa o Caderno para download. Recusa um Caderno acima do limite, para que todo
 * arquivo gerado pelo app possa ser reaberto.
 */
export function serializeNotebook(notebook) {
  return jsonWithinLimit(notebook, 2);
}

/** JSON compacto do Caderno validado (até 20 MB), para a cópia embutida no PDF e no EPUB. */
export function compactNotebookJson(notebook) {
  return jsonWithinLimit(notebook);
}
