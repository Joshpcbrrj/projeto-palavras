/**
 * Editor geral do conteúdo (Prompt 3, 1/2; Decisões 80e, 81f e 83): os tipos que ele edita, a
 * rota de cada um, o conteúdo novo com os campos já preenchidos, a prévia de como fica no livro,
 * a lição pronta para o Caderno e o "Adicionar ao caderno" (Caderno sugerido, "Onde entra").
 * Na parte 1b, o conteúdo avulso: o pacote v3 com `tipoConteudo` e `campos` ("Salvar avulso",
 * Decisão 81a), o conteúdo reaberto de um arquivo ("Abrir conteúdo salvo") e o de Idiomas,
 * com o corpo só para leitura (D8).
 *
 * Tudo sai do catálogo de `js/config.js` (`LESSON_TYPE_CATALOG`, `LESSON_FIELDS`): um tipo novo
 * do catálogo (ou, no Prompt 13a, um tipo criado pela pessoa) entra no editor sem mexer na
 * tela. Os tipos de Idiomas (Palavras, Frases e Texto) têm o editor próprio (Decisão 83) e
 * ficam fora. Funções puras: nenhuma altera o que recebe.
 */

import {
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  LESSON_TYPES,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
  TYPES,
} from '../config.js';
import { ROUTES } from '../core/nav.js';
import { fileTimestamp, isoDate, slug } from '../core/utils.js';
import { contentBodyText, contentNoteText } from '../contracts/fields.js';
import { createPackage, validatePackage } from '../contracts/package.js';
import { NOTEBOOK_FORMAT } from './notebook.js';
import { mergeFieldValues } from './lesson-details.js';
import { validateFields, validateLessonNote } from './notebook.js';
import { moveLesson } from './notebook-manage.js';
import { TITLE_LABEL, lessonFieldLines, lessonTypeName } from './notebook-types.js';
import { appendOpenLesson } from './open-notebooks.js';
import { alignedTranslations, hasTranslations, translationRows } from './passage-translations.js';
import { writtenLesson } from './written-lesson.js';

/** Textos do editor geral (traduzidos pelo catálogo, nos 8 idiomas). */
export const CONTENT_EDITOR_TEXTS = Object.freeze({
  inicio: 'Início',
  idiomas: 'Idiomas',
  novo: 'Novo conteúdo',
  tipo: 'Tipo',
  idioma: 'Idioma do conteúdo',
  titulo: 'Título',
  conteudo: 'Texto',
  ajudaTexto: 'Escreva como quiser: as quebras de linha ficam.',
  ajudaData: 'Vem com a data de hoje; dá para mudar.',
  previa: 'Como aparece no livro',
  editar: 'Editar',
  verNoLivro: 'Ver no livro',
  vistas: 'Editar ou ver no livro',
  adicionar: 'Adicionar ao caderno',
  sairTitulo: 'Sair sem salvar?',
  sairMensagem:
    'Este conteúdo existe só nesta página. Salve-o avulso ou adicione-o a um Caderno antes de sair, ou ele será perdido.',
  sairConfirmar: 'Sair sem salvar',
  continuar: 'Continuar editando',
  salvo: 'Conteúdo salvo',
  salvarAvulso: 'Salvar avulso',
  formatos: 'Formato do arquivo',
  editsDuringSave:
    'As novas alterações não entram neste download. Salve novamente para incluí-las.',
  estudar: 'Estudar agora',
  somenteLeitura:
    'Este conteúdo é de Idiomas: para mudar as palavras, as frases ou o texto, use Estudar agora.',
  // Parte 1c: editar um conteúdo do Caderno e o "Novo conteúdo" (Decisão 85).
  caderno: 'Caderno',
  editarConteudo: 'Editar conteúdo',
  licao: 'Conteúdo {n}',
  salvarNoCaderno: 'Salvar no Caderno',
  etiquetasAjuda: 'As etiquetas vão para o Caderno; o conteúdo salvo avulso ainda não as guarda.',
  editarNaoRevisa: 'Editar não é revisar: a etapa e a data de revisão do conteúdo não mudam.',
  faltaTitulo: 'Falta tradução',
  faltaUm:
    '1 trecho está sem tradução. Complete, ou salve sem a tradução alinhada (a tradução de todos os trechos sai).',
  faltaVarios:
    '{n} trechos estão sem tradução. Complete, ou salve sem a tradução alinhada (a tradução de todos os trechos sai).',
  salvarSemTraducao: 'Salvar sem a tradução alinhada',
  completar: 'Completar',
  fechado: 'Este Caderno não está mais aberto. Abra o arquivo dele de novo para editar.',
  editado: 'Conteúdo editado.',
});

/** Formatos do "Salvar avulso", na ordem do menu (Decisões 81a e 110): o `.shn` primeiro. */
export const SAVE_FORMATS = Object.freeze({ SHN: 'shn', JSON: 'json', PDF: 'pdf', EPUB: 'epub' });

/** Rótulo da linha do título na prévia ("Título: …", Decisão 80a). */
export const TITLE_LINE = TITLE_LABEL;

/** Tipos que o editor geral edita: os de corpo em texto, menos o Texto de Idiomas. */
export const editorTypes = (catalog = LESSON_TYPE_CATALOG) =>
  Object.keys(catalog).filter((type) => catalog[type].modo === TYPES.TEXT && type !== TYPES.TEXT);

/** O tipo é editado no editor geral. */
export const isEditorType = (type) => editorTypes().includes(type);

/** Tipos de Idiomas, que abrem no editor só com um arquivo, com o corpo só para leitura (D8). */
export const LANGUAGE_TYPES = Object.freeze([TYPES.WORDS, TYPES.SENTENCES, TYPES.TEXT]);

/**
 * Conteúdo de Idiomas aberto de um arquivo: só o título muda (D8, questão 4 da 1b). O conteúdo
 * do Caderno que passou a Texto no editor (D5 da parte 1c) não tem o arquivo e continua editável.
 */
export const isLanguageContent = (content) =>
  LANGUAGE_TYPES.includes(content.tipo) && Boolean(content.pacote);

/** Tela de estudo de um tipo de Idiomas (o endereço digitado sem arquivo vai para ela). */
const LANGUAGE_ROUTES = Object.freeze({
  [TYPES.WORDS]: ROUTES.WORDS,
  [TYPES.SENTENCES]: ROUTES.SENTENCES,
  [TYPES.TEXT]: ROUTES.TEXT,
});

/** A tela de estudo do tipo de Idiomas; nos outros tipos, null. */
export const languageRoute = (type) => LANGUAGE_ROUTES[type] ?? null;

/** Rota do editor de um tipo: `conteudo/<tipo>` (D15: uma rota por tipo, gerada do catálogo). */
export const contentRoute = (type) => `${ROUTES.CONTENT}/${type}`;

/** Rotas do editor: os tipos do editor geral e os de Idiomas (só com um arquivo aberto). */
export const contentRoutes = () => [...editorTypes(), ...LANGUAGE_TYPES].map(contentRoute);

/** Valor inicial de um campo ao criar: a data de hoje no formato de data (Decisão 81f). */
function initialFieldValue(key, today) {
  return LESSON_FIELDS[key].formato === FIELD_FORMATS.DATE ? isoDate(today) : undefined;
}

/** Campos de um tipo com os valores iniciais, sem perder os já escritos. */
function fieldsFor(type, fields, today) {
  const result = { ...fields };
  for (const key of LESSON_TYPE_CATALOG[type].campos) {
    if (result[key] === undefined) {
      const value = initialFieldValue(key, today);
      if (value !== undefined) result[key] = value;
    }
  }
  return result;
}

/**
 * Conteúdo novo de um tipo, com os campos já preenchidos (Decisão 81f): no Diário, a data de
 * hoje; nos outros, os campos do catálogo vazios.
 * @param {string} type
 * @param {{idioma: string, idiomaDestino?: string, hoje?: Date}} options `idiomaDestino`: o da
 *   tradução
 */
export function newContent(
  type,
  { idioma: language, idiomaDestino: target, hoje: today = new Date() }
) {
  return {
    tipo: type,
    idioma: language,
    titulo: '',
    texto: '',
    campos: fieldsFor(type, {}, today),
    notaConteudo: '',
    traducoes: {},
    ...(target ? { idiomaDestino: target } : {}),
  };
}

/**
 * Conteúdo novo com o trecho de um arquivo (Prompt 5, parte 2): o corpo com os espaços do original e
 * os campos que o arquivo informa. Os campos de outros tipos esperam a troca do tipo.
 * @param {string} type
 * @param {{titulo: string, texto: string, idioma: string, campos?: object}} excerpt
 * @param {{hoje?: Date}} [options]
 */
export function contentFromExcerpt(type, excerpt, { hoje: today } = {}) {
  const content = newContent(type, { idioma: excerpt.idioma, hoje: today });
  return {
    ...content,
    titulo: excerpt.titulo,
    texto: contentBodyText(excerpt.texto),
    campos: { ...excerpt.campos, ...content.campos },
  };
}

/**
 * Troca o tipo: os campos escritos ficam guardados (como a Decisão 55d) e voltam se o tipo
 * voltar; os campos do tipo novo ganham os valores iniciais.
 */
export function changeContentType(content, type, { hoje: today = new Date() } = {}) {
  return { ...content, tipo: type, campos: fieldsFor(type, content.campos, today) };
}

/**
 * Campos do tipo atual, na ordem do catálogo, como o formulário da E03 os grava
 * (`mergeFieldValues`): vazio sai, o ano em algarismos vira número.
 */
export function currentFields(content) {
  const values = {};
  for (const key of LESSON_TYPE_CATALOG[content.tipo].campos) {
    if (content.campos[key] !== undefined) values[key] = content.campos[key];
  }
  return mergeFieldValues({}, content.tipo, values) ?? {};
}

/**
 * O conteúdo do editor a partir de um pacote aberto ("Abrir conteúdo salvo"). O pacote fica
 * junto (`pacote`), para o próximo "Salvar avulso" manter o `id` e a data de criação e, no
 * Idiomas, as traduções e o progresso. O tipo é o `tipoConteudo`; sem ele, o modo (Idiomas).
 * @param {object} pkg pacote validado
 */
export function contentFromPackage(pkg) {
  const type = pkg.tipoConteudo ?? pkg.tipo;
  return {
    tipo: type,
    idioma: pkg.idiomaOrigem,
    titulo: pkg.titulo,
    texto: pkg.tipo === TYPES.TEXT ? pkg.texto : pkg.itens.join('\n'),
    campos: { ...pkg.campos },
    notaConteudo: pkg.notaConteudo ?? '',
    traducoes: {},
    idiomaDestino: pkg.idiomaDestino,
    pacote: pkg,
  };
}

/** O que conta como mudança: os campos do tipo atual e a tradução de cada trecho. */
const comparable = (content) =>
  JSON.stringify({
    ...content,
    campos: currentFields(content),
    traducoes: translationRows(content).map((row) => row.traducao.trim()),
  });

/** Houve mudança desde o conteúdo novo (para perguntar antes de sair). */
export const contentChanged = (content, initial) => comparable(content) !== comparable(initial);

/**
 * Prévia de como o conteúdo aparece no livro: "Título: …", "Tipo: …", os campos do tipo e o
 * corpo e, no fim, a Nota (vazia, não aparece). Os rótulos saem no idioma da interface.
 * @param {object} content
 * @param {string} uiLanguage
 */
export function contentPreview(content, uiLanguage) {
  const rows = translationRows(content);
  return {
    titulo: content.titulo.trim(),
    tipo: lessonTypeName(content.tipo, uiLanguage),
    campos: lessonFieldLines(
      { tipo: content.tipo, modo: TYPES.TEXT, campos: currentFields(content) },
      uiLanguage
    ),
    texto: contentBodyText(content.texto),
    // Com alguma tradução escrita, o livro traz os trechos, cada um com a dele.
    trechos: alignedTranslations(rows)?.map((traducao, i) => [rows[i].trecho, traducao]) ?? [],
    notaConteudo: contentNoteText(content.notaConteudo),
  };
}

/** A Nota do conteúdo, só quando escrita; acima do limite, recusada (`notaGrande`). */
function writtenNote(content) {
  const note = contentNoteText(content.notaConteudo);
  return note ? validateLessonNote({ notaConteudo: note }) : {};
}

/**
 * A tradução de cada trecho, quando há alguma escrita, o idioma dela, mesmo antes da primeira, e os
 * trechos marcados "Revisar" no estudo.
 */
function writtenTranslations(content) {
  if (!hasTranslations(content)) return {};
  const rows = translationRows(content);
  const marks = rows.flatMap((row, index) => (row.marcado ? [index] : []));
  return {
    traducaoAlinhada: alignedTranslations(rows),
    idiomaDestino: content.idiomaDestino,
    ...(marks.length ? { marcacoesTexto: marks } : {}),
  };
}

/** O que o estudo guardou no arquivo do "Texto com tradução": editar não apaga. */
function studyData({ tipo: type, pacote: pkg }) {
  if (type !== LESSON_TYPES.TRANSLATED || !pkg) return { revisao: null };
  const { revisao, fonte, nivel, preferenciasEstudo } = pkg;
  return { revisao, fonte, nivel, preferenciasEstudo };
}

/**
 * A lição pronta para o Caderno (`writtenLesson`), com os campos do tipo atual, já validados
 * (a data falsa é recusada aqui, antes de escolher o Caderno).
 * @throws {import('./notebook.js').NotebookError} conteúdo vazio ou campo inválido
 */
export function contentLesson(content) {
  const fields = currentFields(content);
  validateFields({ campos: fields });
  return writtenLesson({
    tipo: content.tipo,
    titulo: content.titulo,
    idioma: content.idioma,
    texto: content.texto,
    ...(Object.keys(fields).length ? { campos: fields } : {}),
    ...writtenNote(content),
    ...writtenTranslations(content),
  });
}

/**
 * O pacote do "Salvar avulso" (Decisão 81a): um pacote v3 de Texto com o tipo do conteúdo
 * (`tipoConteudo`) e os campos do tipo atual, sem revisão agendada. Reaberto, mantém o `id` e a
 * data de criação. No Idiomas, o pacote aberto inteiro, só com o título e a Nota novos (D8 e a
 * parte 2b).
 * @throws {import('./notebook.js').NotebookError} conteúdo vazio ou campo inválido
 */
export function contentPackage(content) {
  if (isLanguageContent(content)) {
    const { notaConteudo: _note, ...pkg } = content.pacote;
    return validatePackage({
      ...pkg,
      titulo: content.titulo.trim() || pkg.titulo,
      ...writtenNote(content),
    });
  }
  const lesson = contentLesson(content);
  const fields = currentFields(content);
  return createPackage({
    ...lesson.conteudo,
    ...studyData(content),
    // O Texto de Idiomas é o próprio modo do pacote, sem `tipoConteudo`.
    ...(LANGUAGE_TYPES.includes(content.tipo) ? {} : { tipoConteudo: content.tipo }),
    ...(Object.keys(fields).length ? { campos: fields } : {}),
    ...writtenNote(content),
    ...(content.pacote ? { id: content.pacote.id, criadoEm: content.pacote.criadoEm } : {}),
  });
}

/** Prefixo do arquivo baixado: o modo no Idiomas (como sempre), `conteudo` nos outros tipos. */
const FILE_PREFIX = Object.freeze({
  [TYPES.WORDS]: 'palavras',
  [TYPES.SENTENCES]: 'frases',
  [TYPES.TEXT]: 'texto',
});

/**
 * Nome do arquivo do conteúdo avulso: `conteudo_<título>_<AAAA-MM-DD>_<HHhMM>.<formato>` (questão
 * 2 da 1b); no Idiomas, o prefixo do modo, como o PDF e o EPUB de sempre.
 * @param {object} pkg
 * @param {string} format `SAVE_FORMATS`
 */
export function contentFileName(pkg, format, date = new Date()) {
  const prefix = pkg.tipoConteudo ? 'conteudo' : FILE_PREFIX[pkg.tipo];
  return `${prefix}_${slug(pkg.titulo, 30)}_${fileTimestamp(date)}.${format}`;
}

/** Recusas do "Abrir conteúdo salvo", com o caminho certo (questão 5 da 1b). */
export const SAVED_CONTENT_MESSAGES = Object.freeze({
  caderno: 'Este arquivo é um Caderno: use Abrir Caderno.',
  marcador: 'Este arquivo é um Marcador: use Abrir marcador.',
  fora: 'Este arquivo não é um conteúdo salvo pelo app. Para ler um arquivo de fora, use o cartão Ler.',
});

/** Erro do "Abrir conteúdo salvo", com a mensagem pronta para a pessoa. */
export class SavedContentError extends Error {
  constructor(key) {
    super(SAVED_CONTENT_MESSAGES[key]);
    this.name = 'SavedContentError';
    this.motivo = key;
  }
}

/**
 * Escolhe o conteúdo salvo entre o que o leitor de arquivos devolveu: só um pacote do app
 * (`origin: 'pacote'`). Caderno, Marcador e arquivo de fora são recusados com o caminho certo.
 * @param {object[]} results o retorno de `readFile` ou `readEpubFile`
 * @returns {object} o pacote, sem `fileName` e `origin`
 * @throws {SavedContentError}
 */
export function savedContentFrom(results) {
  const [first] = results;
  if (first?.formato === NOTEBOOK_FORMAT) throw new SavedContentError('caderno');
  if (results.length !== 1 || first?.origin !== 'pacote') throw new SavedContentError('fora');
  const { fileName: _name, origin: _origin, ...pkg } = first;
  return pkg;
}

/** Entrada da lição para `createWrittenNotebook` e `appendWrittenLesson` (sem o idioma). */
export function contentLessonInput(content) {
  // Idiomas: o pacote inteiro, com o título novo (`lessonFromMaterial`).
  if (isLanguageContent(content)) return { material: contentPackage(content) };
  const fields = currentFields(content);
  return {
    tipo: content.tipo,
    titulo: content.titulo,
    texto: content.texto,
    ...(Object.keys(fields).length ? { campos: fields } : {}),
    // As etiquetas do "Novo conteúdo" (D4 da parte 1c) vão para o Caderno; o avulso não as guarda.
    ...(content.etiquetas?.length ? { etiquetas: [...content.etiquetas] } : {}),
    ...writtenNote(content),
    ...writtenTranslations(content),
  };
}

/**
 * Tipo de Caderno sugerido para um conteúdo novo: o primeiro do catálogo que sugere o tipo do
 * conteúdo (Música para a Letra, Diário para o Diário); sem nenhum, o Misto (o Conteúdo livre,
 * D4).
 */
export function notebookTypeFor(type) {
  const found = Object.keys(NOTEBOOK_TYPE_CATALOG).find(
    (key) => key !== NOTEBOOK_TYPES.MIXED && NOTEBOOK_TYPE_CATALOG[key].licoes.includes(type)
  );
  return found ?? NOTEBOOK_TYPES.MIXED;
}

/** Onde o conteúdo entra no Caderno: o padrão é o fim. */
export const END_POSITION = 'fim';

/** Textos de "Onde entra" (traduzidos pelo catálogo; `{n}` é o número da lição). */
export const POSITION_TEXTS = Object.freeze({
  rotulo: 'Onde entra',
  fim: 'No fim do Caderno',
  inicio: 'No início do Caderno',
  depois: 'Depois do conteúdo {n}',
});

/**
 * Opções de "Onde entra" para um Caderno: no fim (o padrão), no início e depois de cada lição
 * (menos a última, que é o fim). `value` é a posição final da lição nova.
 * @param {object} notebook
 * @returns {{value: string, texto: string, n?: number}[]}
 */
export function positionOptions(notebook) {
  return [
    { value: END_POSITION, texto: POSITION_TEXTS.fim },
    { value: '0', texto: POSITION_TEXTS.inicio },
    ...notebook.sessoes.slice(0, -1).map((_, i) => ({
      value: String(i + 1),
      texto: POSITION_TEXTS.depois,
      n: i + 1,
    })),
  ];
}

/**
 * Acrescenta o conteúdo a um Caderno aberto (`appendOpenLesson`: dia de estudo, versão nova no
 * próximo download, "Tornar Misto" quando pedido) e o leva à posição escolhida.
 * @param {object} openEntry o Caderno aberto
 * @param {object} lesson a entrada de `contentLessonInput`, com o `idioma`
 * @param {{turnMixed?: boolean, posicao?: string, hoje?: Date}} [options]
 * @throws {import('./notebook.js').NotebookError}
 */
export function addContentToOpen(openEntry, lesson, { turnMixed, posicao, hoje } = {}) {
  const added = appendOpenLesson(openEntry, lesson, {
    turnMixed: Boolean(turnMixed),
    ...(hoje ? { hoje } : {}),
  });
  const lessons = added.caderno.sessoes;
  const target = posicao === undefined || posicao === END_POSITION ? null : Number(posicao);
  if (target === null || target >= lessons.length - 1) return added;
  return { ...added, caderno: moveLesson(added.caderno, lessons.at(-1).id, target) };
}
