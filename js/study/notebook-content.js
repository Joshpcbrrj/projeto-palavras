/**
 * Montagem do conteúdo do Caderno para os arquivos visíveis (fase P4).
 *
 * Transforma o Caderno validado em dados prontos para desenhar: capa, painel de estudo
 * (P9b), sumário e uma entrada por sessão, com o cabeçalho de revisão e o pacote do material. O PDF
 * (`js/pdf/notebook.js`) e o EPUB (`js/epub/notebook.js`) usam esta mesma montagem, então
 * os dois mostram as mesmas informações na mesma ordem.
 */

import {
  REVIEW_STEPS,
  REVIEW_MODES,
  LANGUAGES,
  BASE_LANGUAGES,
  DEFAULT_UI_LANGUAGE,
} from '../config.js';
import { isKeepsake, reviewMode } from './review-mode.js';
import { formatShortDate, formatLongDate, parseDate, slug } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { NOTEBOOK_MESSAGES, notebookNotes, notesEnabled, validateNotebook } from './notebook.js';
import { parseMarkdown } from '../core/markdown.js';
import { LINK_STATES, resolveLink, resolvedTitle } from './internal-links.js';
import { NOTEBOOK_MODES, notebookIdentification, identificationText } from './notebook-copy.js';
import { repeatedNotice, repeatedWords } from './notebook-repeated.js';
import {
  TAGS_LABEL,
  TAG_SEPARATOR,
  TITLE_LABEL,
  TYPE_LABEL,
  lessonFieldLines,
  lessonTags,
  lessonType,
  lessonTypeName,
  notebookTypeLine,
} from './notebook-types.js';
import {
  REVIEW_MARKS,
  pendingReviewsNotice,
  studyCalendar,
  streakBrokenOn,
  reviewMarks,
  longestStreak,
  currentStreak,
  reviewSummary,
  notebookStatus,
  totalStudyDays,
} from './notebook-study.js';

/**
 * Endereço do site impresso na capa (igual ao `homepage` do package.json; um teste confere).
 * É só texto e link no arquivo: o app não faz requisição a ele.
 */
export const APP_SITE = 'https://joshpcbrrj.github.io/projeto-palavras/';

const COVER = /^data:image\/(png|jpeg|webp);base64,(.+)$/;

/**
 * Nome de um idioma no idioma da interface (Decisão 22): o idioma-base do Caderno ("Inglês")
 * ou a variante de uma lição ("Inglês (Reino Unido)").
 */
export function notebookLanguageName(code, uiLanguage) {
  const name = BASE_LANGUAGES[code]?.nome || LANGUAGES[code]?.nome || code;
  return translate(name, uiLanguage);
}

/**
 * Nome-base dos arquivos do Caderno novo ou renomeado no app: `caderno_<título>`, sem data nem
 * hora (Decisão 70b). O Caderno aberto de um arquivo usa o nome dele (`downloadBaseName`, em
 * `notebook-name.js`).
 */
export function notebookBaseName(notebook) {
  return `caderno_${slug(notebook.titulo, 30)}`;
}

/** Separa o tipo e os dados da imagem de capa (data URL já validada no Caderno). */
export function readCoverImage(coverImage) {
  const parts = typeof coverImage === 'string' && coverImage.match(COVER);
  if (!parts) return null;
  const format = parts[1] === 'jpeg' ? 'JPEG' : parts[1].toUpperCase();
  return { formato: format, mime: `image/${parts[1]}`, base64: parts[2], dataUrl: coverImage };
}

const SIGNATURES = {
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/webp': (b) =>
    String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...b.subarray(8, 12)) === 'WEBP',
};

/**
 * Bytes da imagem de capa, conferindo a assinatura do formato declarado.
 * Retorna null se o base64 for inválido ou se o conteúdo não for do formato declarado.
 */
export function coverBytes(cover) {
  if (!cover) return null;
  let binary;
  try {
    binary = atob(cover.base64);
  } catch {
    return null;
  }
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return bytes.length >= 12 && SIGNATURES[cover.mime]?.(bytes) ? bytes : null;
}

const dayCount = (n, t) => `${n} ${t(n === 1 ? 'dia' : 'dias')}`;
const lessonCount = (n, t) => (n === 1 ? t('1 conteúdo') : t(`${n} conteúdos`));

/** Marca do dia de estudo no calendário: texto Latin-1, legível impresso e sem cor. */
export const STUDY_MARK = 'x';

/** Marca da lição desmarcada de "Estudar este conteúdo" (E01), no sumário e no card. */
export const OUT_OF_STUDY_MARK = 'Fora do estudo';

/** Texto de cada marca do sumário (traduzido na montagem). */
const MARK_TEXTS = {
  [REVIEW_MARKS.atrasada]: 'Atrasada',
  [REVIEW_MARKS.hoje]: 'Para hoje',
  [REVIEW_MARKS.pendente]: 'Pendente',
  [REVIEW_MARKS.foraDoEstudo]: OUT_OF_STUDY_MARK,
};

/** Rótulo da linha do modo de revisão no painel (E01). */
export const REVIEW_MODE_LABEL = 'Modo de revisão';

/** Valor da linha do modo de revisão em cada modo (traduzido na montagem). */
export const REVIEW_MODE_TEXTS = Object.freeze({
  [REVIEW_MODES.LADDER]: 'Escada',
  [REVIEW_MODES.NONE]: 'Sem revisão',
  umDia: 'A cada 1 dia',
  varios: 'A cada {n} dias',
});

/** Textos da seção de notas (E02), traduzidos na montagem. */
export const NOTES_TEXTS = Object.freeze({
  secao: 'Notas',
  criadaEm: 'Criada em',
  ultimaEdicao: 'Última edição',
  edicoes: 'Edições',
  desligada: '{n} (seção desligada)',
});

/** Valor da linha "Notas" do painel: o total, com o aviso da seção desligada; sem notas, null. */
function notesLine(notebook, t) {
  const total = notebookNotes(notebook).length;
  if (!total) return null;
  const value = notesEnabled(notebook)
    ? String(total)
    : t(NOTES_TEXTS.desligada).replace('{n}', String(total));
  return [t(NOTES_TEXTS.secao), value];
}

/**
 * Blocos da nota com cada link interno resolvido (`resolveLink`): o link ganha o estado, o
 * destino atual e o rótulo "Lição 3 · Yesterday" no idioma da interface, que o PDF e o EPUB
 * mostram para a recuperação refazer o link. O link quebrado fica sem rótulo.
 */
export function resolvedNoteBlocks(notebook, markdown, uiLanguage) {
  const resolve = (span) => {
    if (!span.link) return span;
    const resolved = resolveLink(notebook, span.link);
    return {
      ...span,
      link: {
        ...resolved,
        ...(resolved.estado === LINK_STATES.BROKEN
          ? {}
          : { rotulo: resolvedTitle(resolved, uiLanguage) }),
      },
    };
  };
  return parseMarkdown(markdown).map((block) => {
    if (block.tipo === 'titulo') return { ...block, trechos: block.trechos.map(resolve) };
    if (block.tipo === 'paragrafo') {
      return { ...block, linhas: block.linhas.map((line) => line.map(resolve)) };
    }
    return {
      ...block,
      itens: block.itens.map((item) => ({ ...item, trechos: item.trechos.map(resolve) })),
    };
  });
}

/** Título da Nota de um conteúdo no livro (Prompt 3, parte 2b); a recuperação lê o mesmo. */
export const CONTENT_NOTE_TITLE = 'Nota';

/**
 * A Nota de um conteúdo pronta para desenhar (Prompt 3, parte 2b): o título e os blocos do
 * Markdown, com os links resolvidos no Caderno. Sem Nota, null, e nada aparece no livro.
 * @param {object} notebook só as `sessoes` e as `notas` contam, para os links
 */
export function contentNoteSection(notebook, markdown, uiLanguage) {
  if (!markdown) return null;
  return {
    titulo: translate(CONTENT_NOTE_TITLE, uiLanguage),
    blocos: resolvedNoteBlocks(notebook, markdown, uiLanguage),
  };
}

/**
 * Seção "Notas" pronta para desenhar (E02, Decisão 57e): só com a seção ligada e com notas.
 * Cada nota traz o número, o rótulo "Nota N", a linha "Criada em · Última edição · Edições"
 * e os blocos do Markdown com os links resolvidos.
 */
function notesSection(notebook, uiLanguage, t) {
  const notes = notebookNotes(notebook);
  if (!notesEnabled(notebook) || !notes.length) return null;
  const date = (value) => formatShortDate(value, uiLanguage);
  return {
    titulo: t(NOTES_TEXTS.secao),
    itens: notes.map((note, index) => ({
      number: index + 1,
      label: t(`Nota ${index + 1}`),
      id: note.id,
      titulo: note.titulo,
      meta: [
        `${t(NOTES_TEXTS.criadaEm)}: ${date(note.dataCriacao)}`,
        `${t(NOTES_TEXTS.ultimaEdicao)}: ${date(note.dataEdicao)}`,
        `${t(NOTES_TEXTS.edicoes)}: ${note.edicoes}`,
      ].join(' · '),
      blocos: resolvedNoteBlocks(notebook, note.markdown, uiLanguage),
    })),
  };
}

/**
 * Valor da linha "Modo de revisão" no idioma da interface: "Escada", "A cada N dias" ou
 * "Sem revisão". O app, o PDF e o EPUB mostram o mesmo texto.
 */
export function reviewModeText(notebook, uiLanguage) {
  const mode = reviewMode(notebook);
  if (mode.modo !== REVIEW_MODES.INTERVAL) {
    return translate(REVIEW_MODE_TEXTS[mode.modo], uiLanguage);
  }
  if (mode.dias === 1) return translate(REVIEW_MODE_TEXTS.umDia, uiLanguage);
  return translate(REVIEW_MODE_TEXTS.varios, uiLanguage).replace('{n}', String(mode.dias));
}

/**
 * Calendário de estudo pronto para desenhar (P9c), com os textos no idioma da interface:
 * o PDF, o EPUB e o app usam esta mesma montagem, então mostram o mesmo período. Cada
 * linha é uma semana; `mes` nomeia o mês na primeira linha e na linha em que um mês
 * começa, com o ano na primeira linha e em janeiro.
 * @param {object} notebook Caderno validado
 * @param {{hoje: Date, idiomaInterface: string}} options
 * @returns {{titulo: string, periodo: string, legenda: string, cabecalho: string[],
 *   semanas: {mes: string, dias: {data: string, numero: string, marca: string,
 *   estudou: boolean, hoje: boolean, futuro: boolean, rotulo: string}[]}[]}}
 */
export function buildCalendar(notebook, { hoje: today, idiomaInterface: uiLanguage }) {
  const t = (text) => translate(text, uiLanguage);
  const calendar = studyCalendar(notebook, { hoje: today, idiomaInterface: uiLanguage });
  const format = (options) => new Intl.DateTimeFormat(uiLanguage, options);
  const weekday = format({ weekday: 'short' });
  const month = format({ month: 'short' });
  const monthYear = format({ month: 'short', year: 'numeric' });

  const monthName = (days, i) => {
    const reference = i === 0 ? days[0] : days.find((d) => d.data.endsWith('-01'));
    if (!reference) return '';
    const withYear = i === 0 || reference.data.slice(5, 7) === '01';
    return (withYear ? monthYear : month).format(parseDate(reference.data));
  };
  const dayLabel = (day) => {
    const state = t(
      day.futuro ? 'dia que ainda não chegou' : day.estudou ? 'estudou' : 'não estudou'
    );
    const date = formatLongDate(day.data, uiLanguage);
    return day.hoje ? `${t('Hoje')}, ${date}: ${state}` : `${date}: ${state}`;
  };

  return {
    titulo: t('Calendário de estudo'),
    period: t('Período: de {inicio} a {fim}')
      .replace('{inicio}', formatShortDate(calendar.inicio, uiLanguage))
      .replace('{fim}', formatShortDate(calendar.fim, uiLanguage)),
    caption: t('x = dia de estudo · em destaque = hoje'),
    cabecalho: calendar.weeks[0].map((day) => weekday.format(parseDate(day.data))),
    weeks: calendar.weeks.map((days, i) => ({
      month: monthName(days, i),
      dias: days.map((day) => ({
        ...day,
        number: String(Number(day.data.slice(8))),
        mark: day.estudou ? STUDY_MARK : '',
        label: dayLabel(day),
      })),
    })),
  };
}

/** Textos da seção "Arquivos do Caderno" em cada modo (traduzidos na montagem). */
export const NOTEBOOK_FILE_TEXTS = Object.freeze({
  titulo: 'Arquivos do Caderno',
  separados:
    'Para mais segurança e arquivos menores, salve o Caderno em .shn e baixe o PDF ou o EPUB separado.',
  fullMain:
    'O .shn é o arquivo principal do Caderno. Este arquivo leva uma cópia dos dados para reabrir no app, mas é feito para ler e estudar.',
  doNotConvert: 'Para reabrir no app, não converta nem edite este arquivo em outros programas.',
  lightMain:
    'Este arquivo é para ler e estudar. O Caderno fica no .shn ou no JSON: guarde um deles junto com este arquivo.',
  reopenLight: 'Para revisar no app, abra o .shn ou o JSON deste Caderno.',
  brokenCopy: NOTEBOOK_MESSAGES.avisoCopiaQuebrada,
});

/**
 * Seção "Arquivos do Caderno" (Prompt 10): no Caderno completo, o aviso de baixar os
 * arquivos separados e a nota de não converter nem editar; no leve, a dependência do JSON.
 * Depois de uma cópia quebrada (Prompt 11), o aviso reforçado vem primeiro, enquanto o
 * Caderno tiver o campo `avisosCopiaQuebrada` (ver `consumeBrokenCopyNotice`).
 * A identificação visível vem no fim, sem rótulo traduzido, com o modo do arquivo.
 */
function filesSection(notebook, { hoje: today, t, copia: copy }) {
  const mode = copy?.modo || NOTEBOOK_MODES.LIGHT;
  const full = mode === NOTEBOOK_MODES.FULL;
  const texts = NOTEBOOK_FILE_TEXTS;
  const broken = notebook.avisosCopiaQuebrada !== undefined;
  return {
    id: 'arquivos',
    titulo: t(texts.titulo),
    lines: [],
    notices: [...(broken ? [t(texts.brokenCopy)] : []), ...(full ? [t(texts.separados)] : [])],
    notas: full
      ? [t(texts.fullMain), t(texts.doNotConvert)]
      : [t(texts.lightMain), t(texts.reopenLight)],
    identificacao: identificationText(
      copy?.identificacao || notebookIdentification(notebook, today),
      mode
    ),
  };
}

/**
 * Painel de estudo, a área de metadados antes do sumário (P9b). Tudo vale para `hoje`, a
 * data de geração do arquivo, porque o PDF e o EPUB são estáticos. Os textos já saem no
 * idioma da interface, então o PDF e o EPUB mostram as mesmas linhas na mesma ordem.
 *
 * As seções ficam numa lista para as próximas etapas acrescentarem as suas sem mudar o
 * desenho: o calendário de estudo (P9c) vem por último, logo antes do sumário, com a grade
 * em `calendario` (de `buildCalendar`); no PDF ele ocupa uma página própria. Antes
 * dele, no rodapé da área de metadados, a seção "Arquivos do Caderno" (Prompt 10) traz os
 * avisos do modo (leve ou completo) e a identificação visível, só com caracteres latinos.
 * @param {object} notebook Caderno validado
 * @param {{hoje: Date, idiomaInterface: string, evento?: string,
 *   copia?: {modo: string, identificacao: object}}} options `evento` (lição nova ou
 *   editada, de `STUDY_EVENTS`) é passado pelo fluxo que acabou de registrar o dia; sem
 *   ele, o aviso de revisões pendentes não aparece. `copia` diz o modo do arquivo e a
 *   identificação gravada no marcador; sem ela, o arquivo é leve, gerado em `hoje`.
 * @returns {{titulo: string, stateOn: string, nota: string,
 *   secoes: {id: string, titulo: string, linhas: [string, string][], notas: string[],
 *     avisos: string[], identificacao?: string, calendario?: object}[]}}
 */
export function buildDashboard(
  notebook,
  { hoje: today, idiomaInterface: uiLanguage, evento: event, copia: copy }
) {
  const t = (text) => translate(text, uiLanguage);
  const date = (value) => formatLongDate(value, uiLanguage);
  const state = reviewSummary(notebook, { hoje: today });
  const interrupted = streakBrokenOn(notebook, { hoje: today });
  const notice = event ? pendingReviewsNotice(notebook, event, { hoje: today }) : null;
  const calendar = buildCalendar(notebook, { hoje: today, idiomaInterface: uiLanguage });
  const keepsake = isKeepsake(notebook);

  const sections = [
    {
      id: 'caderno',
      titulo: t('Sobre o Caderno'),
      lines: [
        [t('Criado em'), date(notebook.dataCriacao)],
        [t('Atualizado em'), date(notebook.dataAtualizacao)],
        [t('Versão do conteúdo'), String(notebook.versaoConteudo)],
        notebook.criador ? [t('Criado por'), notebook.criador] : null,
        [t('Idioma'), notebookLanguageName(notebook.idioma, uiLanguage)],
        // Tipo do Caderno (E03), com a marca "Misto" calculada; a recuperação lê a linha.
        [t(TYPE_LABEL), notebookTypeLine(notebook, uiLanguage)],
        [t('Conteúdos'), String(notebook.sessoes.length)],
        notesLine(notebook, t),
      ].filter(Boolean),
      notas: [],
      notices: [],
    },
    {
      id: 'estudo',
      titulo: t('Estudo'),
      lines: [
        [
          t('Última revisão no app'),
          notebook.ultimaRevisao
            ? date(notebook.ultimaRevisao)
            : t('Nenhuma revisão concluída no app'),
        ],
        [t('Sequência atual'), dayCount(currentStreak(notebook, { hoje: today }), t)],
        [t('Recorde'), dayCount(longestStreak(notebook), t)],
        [t('Total de dias de estudo'), String(totalStudyDays(notebook))],
        interrupted ? [t('Estudo interrompido em'), date(interrupted)] : null,
      ].filter(Boolean),
      notas: [t('Aberturas do arquivo fora do app não são registradas.')],
      notices: [],
    },
    {
      id: 'revisoes',
      titulo: t('Revisões'),
      // O Caderno de recordação (E01) fica só com o status e o modo: sem fila nem próxima
      // revisão. A linha do modo vem sempre, por último, e a recuperação a lê de volta.
      lines: [
        [t('Status do caderno'), t(notebookStatus(notebook, { hoje: today }))],
        ...(keepsake
          ? []
          : [
              [t('Atrasadas'), lessonCount(state.overdue.length, t)],
              [t('Para hoje'), lessonCount(state.forToday.length, t)],
              // Fora do Caderno de recordação, sempre há uma lição na revisão.
              [t('Próxima revisão'), date(state.nextReview)],
            ]),
        [t(REVIEW_MODE_LABEL), reviewModeText(notebook, uiLanguage)],
      ],
      notas: [],
      notices: notice ? [t(notice)] : [],
    },
    filesSection(notebook, { hoje: today, t, copia: copy }),
    {
      id: 'calendario',
      titulo: calendar.titulo,
      lines: [],
      notas: [],
      notices: [],
      calendario: calendar,
    },
  ];

  return {
    titulo: t('Painel de estudo'),
    stateOn: t('Situação em {data}').replace('{data}', date(today)),
    nota: t('O arquivo não se atualiza sozinho: as informações valem para essa data.'),
    sections,
  };
}

/**
 * Palavras repetidas da lição (P5f), na ordem dos itens: `null` ou o aviso já traduzido e a
 * lição de origem. Só existe no pacote de desenho do PDF e do EPUB, nunca no JSON; lição
 * sem repetidas não ganha o campo.
 */
function repeatedField(session, list, uiLanguage) {
  if (!list.length) return {};
  const byIndex = new Map(list.map((entry) => [entry.indice, entry.origem]));
  return {
    repetidos: session.conteudo.itens.map((_, index) => {
      const origin = byIndex.get(index);
      return origin
        ? { aviso: repeatedNotice(session.modo, origin.numero, uiLanguage), origem: origin }
        : null;
    }),
  };
}

/**
 * Dados prontos para desenhar o Caderno.
 * @param {object} notebook Caderno (validado aqui)
 * @param {object} [options]
 * @param {string} [options.idiomaInterface] idioma dos rótulos
 * @param {Date} [options.hoje] data de geração, base do painel de estudo
 * @param {string} [options.evento] lição nova ou editada, para o aviso de pendentes
 * @param {{modo: string, identificacao: object}} [options.copia] modo e identificação do
 *   arquivo (`prepareNotebookCopy`); sem ela, Caderno leve gerado em `hoje`
 * @returns {{
 *   caderno: object, titulo: string, idioma: string, idiomaInterface: string, site: string,
 *   criador?: string, dataCriacao: string, dataAtualizacao: string, versaoConteudo: number,
 *   capa: null | {formato: string, mime: string, base64: string, dataUrl: string},
 *   painel: object,
 *   sessoes: {numero: number, rotulo: string, revisarEm: string,
 *     marcas: {id: string, texto: string}[], id: string, titulo: string, modo: string, dataCriacao: string,
 *     dataRevisao: string, etapaRevisao: number, totalSteps: number, intervaloDias: number,
 *     pacote: object}[]
 * }}
 */
export function buildNotebookContent(
  notebook,
  {
    idiomaInterface: uiLanguage = DEFAULT_UI_LANGUAGE,
    hoje: today = new Date(),
    evento: event,
    copia: copy,
  } = {}
) {
  const valid = validateNotebook(notebook);
  const t = (text) => translate(text, uiLanguage);
  const marks = reviewMarks(valid, { hoje: today });
  const repeated = repeatedWords(valid);
  const mode = reviewMode(valid);
  const interval = mode.modo === REVIEW_MODES.INTERVAL ? mode.dias : null;
  return {
    caderno: valid,
    titulo: valid.titulo,
    idioma: valid.idioma,
    idiomaInterface: uiLanguage,
    site: APP_SITE,
    ...(valid.criador ? { criador: valid.criador } : {}),
    dataCriacao: valid.dataCriacao,
    dataAtualizacao: valid.dataAtualizacao,
    versaoConteudo: valid.versaoConteudo,
    capa: readCoverImage(valid.imagemCapa),
    // Linha "Tipo" da capa (E03): o mesmo valor do painel.
    typeLabel: t(TYPE_LABEL),
    typeValue: notebookTypeLine(valid, uiLanguage),
    typeLine: `${t(TYPE_LABEL)}: ${notebookTypeLine(valid, uiLanguage)}`,
    painel: buildDashboard(valid, {
      hoje: today,
      idiomaInterface: uiLanguage,
      evento: event,
      copia: copy,
    }),
    sessoes: valid.sessoes.map((session, index) => ({
      number: index + 1,
      // Sumário (P9c): "Conteúdo {n}" na ordem de cada idioma, a data por extenso e as marcas.
      label: t(`Conteúdo ${index + 1}`),
      // Início do conteúdo no livro (Decisões 80a e 81c): a etiqueta "CONTEÚDO N" (o PDF e o
      // EPUB passam para maiúsculas) e as linhas "Título: …" e "Tipo: …", que a recuperação lê.
      titleLine: `${t(TITLE_LABEL)}: ${session.titulo}`,
      typeLine: `${t(TYPE_LABEL)}: ${lessonTypeName(lessonType(session), uiLanguage)}`,
      revisarEm: t('Revisar em {data}').replace(
        '{data}',
        formatLongDate(session.dataRevisao, uiLanguage)
      ),
      marks: marks.get(session.id).map((id) => ({ id, texto: t(MARK_TEXTS[id]) })),
      id: session.id,
      titulo: session.titulo,
      modo: session.modo,
      // Tipo da lição (E03): o nome entra no lugar do modo na etiqueta e no sumário (nos
      // tipos de hoje, é o próprio nome do modo).
      tipo: lessonType(session),
      typeName: lessonTypeName(lessonType(session), uiLanguage),
      // Campos preenchidos do tipo atual e etiquetas, no início da lição (E03).
      fieldLines: lessonFieldLines(session, uiLanguage),
      tagsLine: lessonTags(session).length
        ? { label: t(TAGS_LABEL), etiquetas: lessonTags(session), separator: TAG_SEPARATOR }
        : null,
      // Variante da lição (Decisão 22), no cabeçalho: "Idioma: Inglês (Reino Unido)".
      idioma: session.conteudo.idioma,
      languageLine: `${t('Idioma')}: ${notebookLanguageName(session.conteudo.idioma, uiLanguage)}`,
      dataCriacao: session.dataCriacao,
      dataRevisao: session.dataRevisao,
      etapaRevisao: session.etapaRevisao,
      totalSteps: REVIEW_STEPS.length,
      // No intervalo fixo (E01), o intervalo é o do Caderno; a etapa fica guardada.
      intervaloDias: interval ?? REVIEW_STEPS[session.etapaRevisao],
      // Os rótulos do material seguem o idioma escolhido para o Caderno.
      pacote: {
        ...session.conteudo,
        idiomaInterface: uiLanguage,
        ...repeatedField(session, repeated.get(session.id), uiLanguage),
      },
      // A última parte do conteúdo no livro, depois da tradução (Prompt 3, parte 2b).
      nota: contentNoteSection(valid, session.notaConteudo, uiLanguage),
    })),
    notas: notesSection(valid, uiLanguage, t),
  };
}
