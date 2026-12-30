/**
 * Refazer o Caderno a partir dos conteúdos (Prompt 11, P10b, Decisão 11; Prompt 4c, parte 3).
 *
 * O Caderno fica no `.shn` ou no JSON. Quem só tem o PDF ou o EPUB refaz o Caderno a partir do
 * que está visível nas páginas: é uma recuperação parcial, que mostra o que se perdeu e pede
 * confirmação.
 *
 * Este módulo é comum aos dois formatos e não depende do DOM nem do pdf.js:
 * - os rótulos de cada idioma da interface, iguais aos que o gerador escreve
 *   (`recoveryLabels`), e a detecção do idioma pelos rótulos encontrados;
 * - a leitura das datas localizadas, curtas e por extenso (`parseLocalDate`);
 * - a leitura das linhas de cada item ("Contexto: …", "Nível de dificuldade: Fraca");
 * - a montagem do Caderno a partir do que os leitores extraíram
 *   (`buildRecoveredNotebook`), com `recuperadoEm`, validado como qualquer JSON, e a lista
 *   exata do que se perdeu.
 *
 * Os leitores de cada formato ficam em `js/epub/notebook-recovery.js` (XHTML dos capítulos)
 * e `js/pdf/notebook-recovery.js` (texto das páginas, pelo pdf.js). Sem OCR.
 */

import {
  APP,
  REVIEW_STEPS,
  REVIEW_MODES,
  LANGUAGES,
  BASE_LANGUAGES,
  TYPES,
  NOTEBOOK_TYPES,
  baseLanguage,
  languageVariants,
} from '../config.js';
import { isoDate, generateId } from '../core/utils.js';
import { toMarkdown } from '../core/markdown.js';
import { refreshLinks, resolvedTitle } from './internal-links.js';
import { contentNoteText } from '../contracts/fields.js';
import { createPackage } from '../contracts/package.js';
import { splitForReading } from '../text/extract.js';
import { detectLanguage } from '../text/language.js';
import {
  NOTEBOOK_FORMAT,
  MAX_STUDY_DAYS,
  MAX_NOTES,
  MAX_NOTE_SIZE,
  NOTEBOOK_VERSION,
  recordBrokenCopy,
  validateNotebook,
} from './notebook.js';
import { translate as t } from '../services/i18n.js';
import { normalize, CONTENT_LABEL } from './recovery-labels.js';
import { splitNoteBlocks } from './recovery-note-split.js';

/** Idiomas da interface em que o PDF desenha os rótulos como imagem: sem recuperação pelo PDF. */
export const UI_LANGUAGES_WITHOUT_PDF_RECOVERY = Object.freeze(['ja-JP', 'zh-CN', 'ru-RU']);
/** Idiomas de material que o PDF desenha como imagem: as lições perdem o conteúdo no PDF. */
export const PDF_IMAGE_MATERIALS = Object.freeze(['ja-JP', 'ko-KR', 'zh-CN', 'ru-RU']);

export const RECOVERY_MESSAGES = Object.freeze({
  interfaceSemTexto:
    'Este PDF foi gerado com a interface em japonês, chinês ou russo: os rótulos saem como imagem, e não dá para refazer o Caderno por ele. Use o EPUB, o .shn ou o JSON.',
  semTexto:
    'Este PDF não tem texto selecionável (pode ser digitalizado ou só imagem). Não dá para refazer o Caderno por ele. Use o EPUB, o .shn ou o JSON.',
  semLicoes:
    'Nenhum conteúdo deste PDF pôde ser recuperado: o texto foi desenhado como imagem (japonês, coreano, chinês ou russo). Use o EPUB, o .shn ou o JSON.',
  epubCorrupt:
    'Não foi possível ler o EPUB. O arquivo pode estar incompleto ou corrompido. Use outra cópia, o .shn ou o JSON.',
  epubLarge: 'O texto e a estrutura do EPUB ultrapassam 120 MiB. Use o .shn ou o JSON do Caderno.',
  naoReconhecido:
    'Não foi possível reconhecer os conteúdos deste arquivo. Ele pode ter sido muito alterado fora do app. Use outra cópia, o .shn ou o JSON.',
});

/** Erro da recuperação, com a mensagem pronta e a chave em `motivo`. */
export class RecoveryError extends Error {
  constructor(reason) {
    super(RECOVERY_MESSAGES[reason]);
    this.name = 'RecoveryError';
    this.motivo = reason;
  }
}

/**
 * O que nunca aparece na página e por isso não volta (Decisão 11). A lista vale para os dois
 * formatos; as perdas de cada arquivo (lições desenhadas como imagem, dias anteriores ao
 * calendário, capa no PDF) são acrescentadas na montagem.
 */
export const ALWAYS_LOST = Object.freeze([
  'A hora de criação de cada conteúdo (fica 00:00).',
  'As preferências de estudo e de áudio de cada conteúdo (modo, velocidade, repetições e pausas).',
  'O nível do material (iniciante, intermediário ou fluente).',
  'As marcas de favorito dos conteúdos que não mostram a seção "Minhas palavras importantes".',
  'O idioma da tradução dos conteúdos sem tradução.',
  'As linhas em branco e os espaços extras dos textos.',
  'Os identificadores internos dos conteúdos (o app cria outros).',
  'A data e a hora internas de criação de cada conteúdo (o app usa as do momento em que refaz o Caderno).',
  'Os campos guardados de outros tipos de conteúdo (a página mostra só os do tipo atual).',
]);

/**
 * O que volta com diferença, em vez de se perder: a confirmação mostra esta parte separada.
 */
const COMES_BACK_CHANGED = new Set([
  'pdfCoverChanged',
  'pdfSignals',
  'markedParagraphs',
  'noteLink',
  'noteSplit',
  'contentNoteLink',
  'contentNoteSplit',
]);

/** Como a imagem de capa volta do arquivo. */
export const COVER_RESULTS = Object.freeze({
  SAME: 'same',
  CHANGED: 'changed',
  LOST: 'lost',
  NONE: 'none',
});

/** O resultado da capa, pela imagem lida e pelo que o leitor do formato registrou. */
function coverResult({ imagemCapa: image, losses }) {
  const noted = (text) => losses.some((loss) => loss.texto === text);
  if (image) return noted(LOSSES.pdfCoverChanged) ? COVER_RESULTS.CHANGED : COVER_RESULTS.SAME;
  const lost = noted(LOSSES.pdfCover) || noted(LOSSES.epubCover);
  return lost ? COVER_RESULTS.LOST : COVER_RESULTS.NONE;
}

/** Complemento do título das notas que continuam uma nota refeita longa demais. */
export const NOTE_CONTINUATION = 'continuação';

/** Perdas que dependem do arquivo, com os valores entre chaves. */
export const LOSSES = Object.freeze({
  epubCover: 'A imagem de capa do EPUB está ausente, em formato incompatível ou acima do limite.',
  epubChapter: 'Um ou mais capítulos do EPUB não puderam ser lidos.',
  pdfCover: 'A imagem de capa do PDF não pôde ser lida.',
  pdfCoverChanged: 'A imagem de capa, possivelmente recomprimida pelo PDF.',
  pdfSignals: 'Aspas curvas, travessões e reticências, que o PDF troca por sinais simples.',
  dias: 'Dias de estudo anteriores ao calendário: o Caderno tinha {total}; foram recuperados {n}.',
  imageLesson: 'Conteúdo {n}: o texto foi desenhado como imagem e não pôde ser lido.',
  unreadLesson:
    'Conteúdo {n}: o texto não pôde ser lido (o arquivo pode ter sido convertido ou editado fora do app).',
  imageItems: 'Conteúdo {n}: {itens} itens desenhados como imagem.',
  lessonTitle: 'Conteúdo {n}: o título foi desenhado como imagem.',
  notebookTitle: 'O título do Caderno foi desenhado como imagem.',
  lessonTranslation: 'Conteúdo {n}: a tradução foi desenhada como imagem.',
  markedParagraphs:
    'Conteúdo {n}: a divisão em parágrafos em volta dos trechos marcados "Revisar" (eles e os vizinhos viram um só parágrafo).',
  reviewMode: 'O modo de revisão do Caderno não pôde ser lido (fica a escada).',
  reviewDate: 'Conteúdo {n}: a data da próxima revisão não pôde ser lida (fica hoje).',
  reviewStep: 'Conteúdo {n}: a etapa de revisão não pôde ser lida (fica a primeira).',
  outOfStudy:
    'As marcas "Fora do estudo" do sumário não puderam ser lidas (todos os conteúdos ficam no estudo).',
  noteImages:
    'Nota {n}: {blocos} bloco(s) com escrita fora do alfabeto latino, desenhado(s) como imagem no PDF, não puderam ser lidos.',
  notesHidden:
    'A seção de notas estava desligada: as {n} notas guardadas não aparecem nas páginas e não voltam.',
  noteIds: 'Os identificadores internos das notas (o app cria outros).',
  noteUnread: 'Nota {n}: não pôde ser lida.',
  noteEdits: 'Nota {n}: a data da última edição e o número de edições não puderam ser lidos.',
  noteLink: 'Nota {n}: o link para "{destino}" virou texto (o destino não foi recuperado).',
  noteSplit:
    'Nota {n}: refeita, passou de 10.000 caracteres; o texto continua inteiro em {partes} nota(s) "(continuação)" logo depois dela.',
  noteCut:
    'Nota {n}: refeita, passou de 10.000 caracteres, e o Caderno já tem {max} notas: o fim do texto não coube.',
  contentNoteImages:
    'Conteúdo {n}: {blocos} bloco(s) da Nota com escrita fora do alfabeto latino, desenhado(s) como imagem no PDF, não puderam ser lidos.',
  contentNoteLost: 'Conteúdo {n}: a Nota não pôde ser recuperada.',
  contentNoteLink:
    'Conteúdo {n}: o link da Nota para "{destino}" virou texto (o destino não foi recuperado).',
  contentNoteSplit:
    'Conteúdo {n}: refeita, a Nota passou de 10.000 caracteres; o texto continua inteiro em {partes} nota(s) geral(is) "(continuação)".',
  contentNoteCut:
    'Conteúdo {n}: refeita, a Nota passou de 10.000 caracteres, e o Caderno já tem {max} notas: o fim do texto não coube.',
  notebookType: 'O tipo do Caderno não pôde ser lido (fica Idiomas).',
  lessonFieldsImage:
    'Conteúdo {n}: campos ou etiquetas com escrita fora do alfabeto latino, desenhados como imagem no PDF, não puderam ser lidos.',
});

// --- Montagem ------------------------------------------------------------------------

const format = (text, values, language) =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replace(`{${key}}`, String(value)),
    t(text, language)
  );

/** Marcações "Revisar" de um texto refeito: o índice de cada trecho marcado. */
function markedIndices(text, language, marked) {
  if (!marked.length) return [];
  const targets = new Set(marked.map(normalize));
  return splitForReading(text, { idioma: language }).flatMap((passage, index) =>
    targets.has(normalize(text.slice(passage.inicio, passage.fim))) ? [index] : []
  );
}

/**
 * Junta os blocos de um texto em parágrafos. Um trecho marcado "Revisar" foi destacado do
 * meio do seu parágrafo, então ele e os blocos vizinhos voltam a formar um só parágrafo.
 */
function textParagraphs(blocks) {
  const paragraphs = [];
  let join = false;
  for (const block of blocks) {
    const text = normalize(block.texto);
    if (!text) continue;
    if (paragraphs.length && (block.revisar || join)) {
      paragraphs[paragraphs.length - 1] += ` ${text}`;
    } else {
      paragraphs.push(text);
    }
    join = Boolean(block.revisar);
  }
  return paragraphs;
}

/** Conteúdo (pacote) de uma lição extraída. */
function lessonPackage(
  lesson,
  { idiomaCaderno: notebookLanguage, idiomaInterface: uiLanguage, porLicao: perLesson }
) {
  // A variante vem do cabeçalho "Idioma: …" (ou do xml:lang do EPUB); sem ela, a detecção no
  // texto. No tipo Idiomas, precisa ter a base do Caderno (Decisão 22): senão, vale a
  // primeira variante dela. Nos outros tipos, cada lição tem o próprio idioma (Decisão 64).
  const read =
    lesson.idiomaOrigem ||
    detectLanguage(
      (lesson.itens || []).map((i) => i.texto).join(' ') ||
        (lesson.blocks || lesson.aligned || []).map((b) => b.texto || b.original).join(' ')
    );
  const fits = perLesson ? LANGUAGES[read] : read && baseLanguage(read) === notebookLanguage;
  const sourceLanguage = fits ? read : languageVariants(notebookLanguage)[0];
  const base = {
    tipo: lesson.modo,
    titulo: lesson.titulo,
    idioma: sourceLanguage,
    idiomaOrigem: sourceLanguage,
    idiomaDestino: lesson.traducao?.idioma || undefined,
    idiomaInterface: uiLanguage,
    revisao: null,
    ...(lesson.fonte ? { fonte: lesson.fonte } : {}),
  };
  if (lesson.modo === TYPES.TEXT) {
    if (lesson.aligned?.length) {
      const text = lesson.aligned.map((pair) => normalize(pair.original)).join(' ');
      return createPackage({
        ...base,
        texto: text,
        traducaoAlinhada: lesson.aligned.map((pair) => normalize(pair.traducao)),
        marcacoesTexto: lesson.aligned.flatMap((pair, i) => (pair.revisar ? [i] : [])),
      });
    }
    const text = textParagraphs(lesson.blocks || []).join('\n');
    const marked = (lesson.blocks || []).filter((b) => b.revisar).map((b) => b.texto);
    return createPackage({
      ...base,
      texto: text,
      marcacoesTexto: markedIndices(text, sourceLanguage, marked),
      ...(lesson.traducao?.blocks
        ? { traducao: textParagraphs(lesson.traducao.blocks).join('\n') }
        : {}),
    });
  }
  const items = lesson.itens || [];
  const column = (field) => items.map((item) => item[field] || '');
  const favorites = new Set((lesson.favoritos || []).map(normalize));
  return createPackage({
    ...base,
    itens: column('texto'),
    contextos: lesson.modo === TYPES.WORDS ? column('contexto') : undefined,
    significados: column('significado'),
    notas: column('nota'),
    progresso: items.map((item) =>
      item.revisadoEm || item.revisarEm || item.nivel
        ? { revisadoEm: item.revisadoEm, revisarEm: item.revisarEm, nivel: item.nivel }
        : null
    ),
    ...(lesson.favoritos
      ? {
          incluirFavoritos: true,
          favoritos: items.map((item) => favorites.has(normalize(item.texto))),
        }
      : {}),
    ...(lesson.traducao?.itens && lesson.traducao.itens.length === items.length
      ? { traducao: lesson.traducao.itens.map((item) => (item === '—' ? '' : item)) }
      : {}),
  });
}

/** Aplica `change` a cada trecho dos blocos de Markdown de uma nota. */
function mapSpans(blocks, change) {
  return blocks.map((block) => {
    if (block.tipo === 'titulo') return { ...block, trechos: block.trechos.map(change) };
    if (block.tipo === 'paragrafo') {
      return { ...block, linhas: block.linhas.map((line) => line.map(change)) };
    }
    return {
      ...block,
      itens: block.itens.map((item) => ({ ...item, trechos: item.trechos.map(change) })),
    };
  });
}

/**
 * Os blocos com os links apontando para as lições e notas recuperadas (pelo número lido no
 * rótulo). O link cujo destino não voltou vira texto, e `onLost` recebe o título dele.
 */
const relinked = (blocks, { lessonIds, noteIds, uiLanguage, lossesLanguage }, onLost) =>
  mapSpans(blocks, (span) => {
    if (!span.link) return span;
    const { link, ...text } = span;
    const target = (link.destino === 'licao' ? lessonIds : noteIds).get(link.numero);
    if (target) {
      return { ...text, link: { ...link, id: target, titulo: resolvedTitle(link, uiLanguage) } };
    }
    onLost(resolvedTitle(link, lossesLanguage));
    return text;
  });

/**
 * Notas lidas → notas do Caderno, com ids novos (`noteIds`, pelo número) e os links refeitos.
 * @returns {{notes: object[], noteIds: Map<number, string>}}
 */
function recoveredNotes(read, { lessonIds, todayDate, uiLanguage, lossesLanguage, em, losses }) {
  const valid = [];
  for (const note of read) {
    const title = normalize(note.titulo).slice(0, 200);
    if (!title || !note.dataCriacao) losses.push(em(LOSSES.noteUnread, { n: note.number }));
    else valid.push({ note, title, id: generateId() });
  }
  const kept = valid.slice(0, MAX_NOTES);
  // Só cita as notas quando alguma volta: o id delas não aparece na página.
  if (kept.length) losses.push(em(LOSSES.noteIds));
  const noteIds = new Map(kept.map(({ note, id }) => [note.number, id]));
  let free = MAX_NOTES - kept.length;
  const notes = kept.flatMap(({ note, title, id }) => {
    const blocks = relinked(
      note.blocos,
      { lessonIds, noteIds, uiLanguage, lossesLanguage },
      (destino) => losses.push(em(LOSSES.noteLink, { n: note.number, destino }))
    );
    if (note.imagens) losses.push(em(LOSSES.noteImages, { n: note.number, blocos: note.imagens }));
    const created = note.dataCriacao <= todayDate ? note.dataCriacao : todayDate;
    const editsRead = Boolean(note.dataEdicao) && Number.isInteger(note.edicoes);
    if (!editsRead) losses.push(em(LOSSES.noteEdits, { n: note.number }));
    const edited = note.dataEdicao && note.dataEdicao >= created ? note.dataEdicao : created;
    const dates = {
      dataCriacao: created,
      dataEdicao: edited <= todayDate ? edited : todayDate,
      edicoes: Number.isInteger(note.edicoes) ? note.edicoes : 0,
    };
    // Refeita, a nota pode passar do limite (escapes e títulos dos links): o resto do texto
    // vai para notas "(continuação)" logo depois, sem cortar nada (escolha do dono). As
    // continuações só ocupam os lugares livres do limite de notas; as que não cabem saem, e
    // a perda é citada (as notas lidas sempre ficam, porque os links apontam para elas).
    const [first, ...rest] = splitNoteBlocks(blocks, MAX_NOTE_SIZE);
    const fit = rest.slice(0, free);
    free -= fit.length;
    if (fit.length) losses.push(em(LOSSES.noteSplit, { n: note.number, partes: fit.length }));
    if (fit.length < rest.length) {
      losses.push(em(LOSSES.noteCut, { n: note.number, max: MAX_NOTES }));
    }
    const continued = continuationTitle(title, uiLanguage);
    return [
      { id, titulo: title, markdown: toMarkdown(first), ...dates },
      ...fit.map((part) => ({
        id: generateId(),
        titulo: continued,
        markdown: toMarkdown(part),
        ...dates,
      })),
    ];
  });
  return { notes, noteIds };
}

/**
 * Põe nas lições recuperadas a Nota de cada conteúdo (Prompt 3, parte 2b), com os links
 * refeitos. Cada Nota volta inteira, em parte (blocos em imagem, link sem destino) ou se perde,
 * e as duas últimas entram nas perdas. O que passa do limite ao ser refeito continua em notas
 * gerais, no fim da lista e só nos lugares livres dela (escolha do dono).
 * @param {{lesson: object|null, number: number, nota: object}[]} read `lesson`: a lição do
 *   Caderno, que recebe o campo; null quando o conteúdo não voltou
 * @returns {object[]} as notas gerais, com as continuações
 */
function recoverContentNotes(read, notes, context) {
  const { todayDate, uiLanguage, em, losses } = context;
  const result = [...notes];
  for (const { lesson, number: n, nota } of read) {
    const blocks = relinked(nota.blocos, context, (destino) =>
      losses.push(em(LOSSES.contentNoteLink, { n, destino }))
    );
    const [first, ...rest] = splitNoteBlocks(blocks, MAX_NOTE_SIZE);
    const markdown = contentNoteText(toMarkdown(first));
    if (!lesson || !markdown) {
      losses.push(em(LOSSES.contentNoteLost, { n }));
      continue;
    }
    lesson.notaConteudo = markdown;
    if (nota.imagens) losses.push(em(LOSSES.contentNoteImages, { n, blocos: nota.imagens }));
    const fit = rest.slice(0, MAX_NOTES - result.length);
    for (const part of fit) {
      result.push({
        id: generateId(),
        titulo: continuationTitle(lesson.titulo, uiLanguage),
        markdown: toMarkdown(part),
        dataCriacao: todayDate,
        dataEdicao: todayDate,
        edicoes: 0,
      });
    }
    if (fit.length) losses.push(em(LOSSES.contentNoteSplit, { n, partes: fit.length }));
    if (fit.length < rest.length) losses.push(em(LOSSES.contentNoteCut, { n, max: MAX_NOTES }));
  }
  return result;
}

/** Título da continuação de uma nota ("Diário (continuação)"), no limite de 200 caracteres. */
function continuationTitle(title, language) {
  const suffix = ` (${t(NOTE_CONTINUATION, language)})`;
  return `${title.slice(0, 200 - suffix.length).trimEnd()}${suffix}`;
}

/** Etapa (índice em `REVIEW_STEPS`) a partir de "N/6"; sem leitura válida, null. */
function lessonStep(text) {
  const match = normalize(text).match(/^(\d+)\s*\/\s*(\d+)$/);
  const step = match ? Number(match[1]) - 1 : -1;
  return step >= 0 && step < REVIEW_STEPS.length ? step : null;
}

/**
 * Monta o Caderno a partir do que um leitor extraiu (EPUB ou PDF), como uma nova versão
 * marcada como recuperada. As lições que não puderam ser lidas ficam de fora e entram na
 * lista do que se perdeu.
 * @param {object} extracted estrutura dos leitores (ver `js/epub/notebook-recovery.js`)
 * @param {{hoje?: Date, brokenCopy?: boolean, idioma?: string}} [options] `brokenCopy`:
 *   a recuperação veio de uma cópia quebrada, então o Caderno também ganha o registro da
 *   quebra (no Caderno leve sozinho não há cópia quebrada); `idioma`: idioma da lista de
 *   perdas (padrão: o da interface em que o arquivo foi gerado)
 * @returns {{caderno: object, losses: string[], changed: string[], summary: {licoes: number,
 *   total: number, itens: number, dias: number, versao: number}}} `losses`: a lista inteira, já
 *   traduzida; `changed`: as que voltam com diferença; `cover`: um de `COVER_RESULTS`
 * @throws {RecoveryError|NotebookError}
 */
export function buildRecoveredNotebook(
  extracted,
  { hoje: today = new Date(), brokenCopy = false, idioma: language } = {}
) {
  const uiLanguage = extracted.idiomaInterface;
  const lossesLanguage = language || uiLanguage;
  const changedTexts = new Set([...COMES_BACK_CHANGED].map((key) => LOSSES[key]));
  const changed = [];
  const em = (text, values = {}) => {
    const loss = format(text, values, lossesLanguage);
    if (changedTexts.has(text)) changed.push(loss);
    return loss;
  };
  const losses = [...extracted.losses.map((p) => em(p.texto, p.values))];
  // Idioma-base da capa; sem ele, o da primeira lição com a variante lida; senão, inglês.
  const firstVariant = extracted.licoes.find((l) => LANGUAGES[l.idiomaOrigem])?.idiomaOrigem;
  const notebookLanguage = BASE_LANGUAGES[extracted.idioma]
    ? extracted.idioma
    : baseLanguage(firstVariant) || 'en';
  const todayDate = isoDate(today);
  // Modo de revisão (linha do painel) e lições fora do estudo (marcas do sumário), E01. Sem
  // leitura, valem os padrões (escada e estudar), e a perda fica registrada.
  const mode = extracted.reviewMode ?? null;
  const outOfStudy = extracted.outOfStudy ?? null;
  if (!mode) losses.push(em(LOSSES.reviewMode));
  if (!outOfStudy) losses.push(em(LOSSES.outOfStudy));
  // Tipo do Caderno (E03), pela linha "Tipo" da capa ou do painel; sem ela, Idiomas.
  const notebookType = extracted.tipoCaderno ?? null;
  if (!notebookType) losses.push(em(LOSSES.notebookType));
  const perLesson = Boolean(notebookType) && notebookType !== NOTEBOOK_TYPES.LANGUAGES;

  const lessons = [];
  const lessonIds = new Map();
  // A Nota de cada conteúdo, montada depois que todos os destinos dos links têm id.
  const contentNotes = [];
  let items = 0;
  let images = 0;
  for (const lesson of extracted.licoes) {
    // Sem a data de criação, o cabeçalho da lição não foi reconhecido: o que vier dela não
    // é confiável.
    // Na etiqueta nova, sem a linha "Tipo: …" o modo do corpo não é conhecido.
    const lost = lesson.lost || (lesson.dataCriacao && lesson.modo ? null : 'naoLida');
    if (lost) {
      if (lost === 'imagem') images++;
      losses.push(
        em(lost === 'imagem' ? LOSSES.imageLesson : LOSSES.unreadLesson, { n: lesson.number })
      );
      if (lesson.nota) contentNotes.push({ ...lesson, lesson: null });
      continue;
    }
    if (lesson.lostItems) {
      losses.push(em(LOSSES.imageItems, { n: lesson.number, itens: lesson.lostItems }));
    }
    if (lesson.lostTranslation) losses.push(em(LOSSES.lessonTranslation, { n: lesson.number }));
    if (lesson.extrasLost) losses.push(em(LOSSES.lessonFieldsImage, { n: lesson.number }));
    if (lesson.blocks?.some((block) => block.revisar)) {
      losses.push(em(LOSSES.markedParagraphs, { n: lesson.number }));
    }
    let title = normalize(lesson.titulo);
    if (!title) {
      title = t(CONTENT_LABEL.replace('{n}', lesson.number), uiLanguage);
      losses.push(em(LOSSES.lessonTitle, { n: lesson.number }));
    }
    const content = lessonPackage(
      { ...lesson, titulo: title },
      { idiomaCaderno: notebookLanguage, idiomaInterface: uiLanguage, porLicao: perLesson }
    );
    if (!content) {
      losses.push(em(LOSSES.unreadLesson, { n: lesson.number }));
      if (lesson.nota) contentNotes.push({ ...lesson, lesson: null });
      continue;
    }
    items += content.itens?.length || 0;
    // Data e etapa sempre aparecem na página; ilegíveis, valem hoje e a primeira etapa.
    const step = lessonStep(lesson.etapa);
    if (!lesson.dataRevisao) losses.push(em(LOSSES.reviewDate, { n: lesson.number }));
    if (step === null) losses.push(em(LOSSES.reviewStep, { n: lesson.number }));
    const id = generateId();
    lessonIds.set(lesson.number, id);
    lessons.push({
      id,
      modo: lesson.modo,
      titulo: title,
      dataCriacao: lesson.dataCriacao,
      horaCriacao: '00:00',
      dataRevisao: lesson.dataRevisao || todayDate,
      etapaRevisao: step ?? 0,
      // Tipo, etiquetas e campos (E03): o tipo igual ao modo fica sem o campo.
      ...(lesson.tipo && lesson.tipo !== lesson.modo ? { tipo: lesson.tipo } : {}),
      // Só a marca "Fora do estudo" vira campo; sem ela, vale o padrão (estudar).
      ...(outOfStudy?.includes(lesson.number) ? { estudar: false } : {}),
      ...(lesson.etiquetas?.length ? { etiquetas: lesson.etiquetas } : {}),
      ...(lesson.campos ? { campos: lesson.campos } : {}),
      conteudo: content,
    });
    if (lesson.nota) contentNotes.push({ ...lesson, lesson: lessons.at(-1) });
  }
  if (!lessons.length) {
    // Todas desenhadas como imagem: o material era japonês, coreano, chinês ou russo.
    const allImage = images > 0 && images === extracted.licoes.length;
    throw new RecoveryError(allImage ? 'semLicoes' : 'naoReconhecido');
  }

  // Dias de estudo: os do calendário e os que o próprio Caderno garante (o dia da criação,
  // o de cada lição e o da última revisão no app sempre contam como dia de estudo).
  const days = [
    ...new Set(
      [
        ...extracted.calendarDays,
        extracted.dataCriacao,
        extracted.ultimaRevisao,
        ...lessons.map((s) => s.dataCriacao),
      ].filter((day) => day && day <= todayDate)
    ),
  ]
    .sort()
    .slice(-MAX_STUDY_DAYS);
  if (!days.length) days.push(lessons[0].dataCriacao);
  if (extracted.totalDias > days.length) {
    losses.push(em(LOSSES.dias, { total: extracted.totalDias, n: days.length }));
  }

  let title = normalize(extracted.titulo);
  if (!title) {
    title = t('Caderno de Estudos', uiLanguage);
    losses.push(em(LOSSES.notebookTitle));
  }
  const dataCriacao = extracted.dataCriacao || days[0];
  // Notas (E02): as da seção desligada não aparecem nas páginas; só a escolha volta.
  const hidden = extracted.notasDesligadas ?? null;
  if (hidden) losses.push(em(LOSSES.notesHidden, { n: hidden }));
  const context = { lessonIds, todayDate, uiLanguage, lossesLanguage, em, losses };
  const general = recoveredNotes(extracted.notas ?? [], context);
  const notes = recoverContentNotes(contentNotes, general.notes, {
    ...context,
    noteIds: general.noteIds,
  });
  let notebook = validateNotebook({
    app: APP.id,
    formato: NOTEBOOK_FORMAT,
    versao: NOTEBOOK_VERSION,
    // O Caderno refeito é uma nova versão do Caderno.
    versaoConteudo: extracted.identificacao.versaoConteudo + 1,
    id: extracted.identificacao.id,
    titulo: title,
    idioma: notebookLanguage,
    ...(perLesson ? { tipo: notebookType } : {}),
    ...(extracted.criador ? { criador: extracted.criador } : {}),
    ...(extracted.imagemCapa ? { imagemCapa: extracted.imagemCapa } : {}),
    ...(mode && mode.modo !== REVIEW_MODES.LADDER ? { revisao: mode } : {}),
    dataCriacao: dataCriacao <= todayDate ? dataCriacao : todayDate,
    dataAtualizacao: todayDate,
    ultimaRevisao: extracted.ultimaRevisao || null,
    diasEstudo: days.filter((day) => day >= (dataCriacao <= todayDate ? dataCriacao : days[0])),
    recuperadoEm: todayDate,
    ...(hidden !== null ? { notasAtivas: false } : {}),
    ...(notes.length ? { notas: notes } : {}),
    sessoes: lessons,
  });
  // Os números dos links podem ter mudado (lição ou nota que não voltou).
  notebook = refreshLinks(notebook, uiLanguage);
  if (brokenCopy) notebook = recordBrokenCopy(notebook, { hoje: today });

  return {
    caderno: notebook,
    losses: [...ALWAYS_LOST.map((p) => t(p, lossesLanguage)), ...losses],
    changed,
    cover: coverResult(extracted),
    summary: {
      licoes: lessons.length,
      total: extracted.licoes.length,
      itens: items,
      dias: notebook.diasEstudo.length,
      versao: notebook.versaoConteudo,
    },
  };
}

export {
  normalize,
  LEGACY_LABELS,
  CONTENT_LABEL,
  recoveryLabels,
  detectUiLanguage,
} from './recovery-labels.js';
export { parseLocalDate } from './recovery-dates.js';
export {
  recoveredLesson,
  recoveryDraft,
  readCoverField,
  readLessonTag,
  readContentTitle,
  readContentType,
  readNotebookType,
  readLessonExtra,
  applyLessonExtra,
  labeledValue,
  languageByName,
  baseLanguageByName,
  readReviewMode,
  readOutOfStudy,
  readNoteTag,
  readNoteLink,
  splitNoteLink,
  readNoteMeta,
  readHiddenNotes,
  readItemDetails,
  readSource,
} from './recovery-reader.js';
