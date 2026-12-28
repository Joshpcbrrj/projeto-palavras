/**
 * Criar, converter e incrementar um Caderno a partir de um material (fases P5a, P5b e P5c).
 *
 * - **Criar:** o material aberto para estudo, com o progresso, vira a primeira lição.
 * - **Converter:** um PDF ou EPUB de material avulso no formato atual (pacote v3) vira a
 *   primeira lição de um Caderno novo, com o progresso preservado.
 * - **Incrementar:** o material vira uma lição nova no fim de um Caderno enviado.
 *
 * Idioma (Decisão 22): o Caderno guarda só o idioma-base (`en`, `pt`), escolhido ao criar e
 * fixo depois; cada lição guarda a variante em `conteudo.idioma` (`en-GB`, `pt-PT`). A
 * variante vem do material e pode ser trocada pela pessoa, só entre as variantes do mesmo
 * idioma-base. Material de outro idioma-base é recusado ao incrementar.
 *
 * Funções puras: nenhuma altera o material nem o Caderno recebidos; o arquivo enviado nunca
 * é alterado (cada operação devolve um Caderno novo, para download).
 */

import { LANGUAGES, BASE_LANGUAGES, baseLanguage, languageVariants } from '../config.js';
import { translate } from '../services/i18n.js';
import { NotebookError, NOTEBOOK_MESSAGES, createNotebook, appendLesson } from './notebook.js';
import { notebookLanguageName } from './notebook-content.js';
import {
  STUDY_EVENTS,
  pendingReviewsNotice,
  pendingReviews,
  notebookStatus,
} from './notebook-study.js';
import { lessonRepeatedSummary } from './notebook-repeated.js';
import { lessonTags, lessonType } from './notebook-types.js';
import { lessonDetailsPatch, notebookChoices } from './lesson-details.js';
import { setReviewMode } from './notebook-manage.js';

/** Origem dos materiais no formato atual (a mesma de `ORIGENS.PACOTE` do importador). */
const PACKAGE_ORIGIN = 'pacote';

/**
 * Variantes que a pessoa pode escolher para um material: as do mesmo idioma-base. Só há
 * seletor quando a base tem mais de uma variante (inglês e português).
 * @param {string} variant idioma do material
 * @returns {string[]} lista vazia quando não há o que escolher
 */
export function selectableVariants(variant) {
  const options = languageVariants(baseLanguage(variant));
  return options.length > 1 ? options : [];
}

/**
 * Variante final da lição: a escolhida pela pessoa vale mais que a do material, desde que
 * seja do mesmo idioma-base; sem escolha válida, a do material.
 */
export function lessonVariant(material, chosen) {
  const fromMaterial = LANGUAGES[material?.idioma] ? material.idioma : null;
  if (chosen && LANGUAGES[chosen]) {
    if (!fromMaterial || baseLanguage(chosen) === baseLanguage(fromMaterial)) return chosen;
  }
  return fromMaterial;
}

/**
 * Lição (`{ titulo, conteudo }`) a partir dos campos de `createPackage` de um material, com a
 * variante final em `idioma` e `idiomaOrigem`. O progresso por item vai junto; a revisão do
 * material avulso não, porque a revisão do Caderno fica na lição.
 */
export function lessonFromMaterial(material, { variante: variant, licao: details } = {}) {
  const language = lessonVariant(material, variant);
  // O tipo, os campos (Prompt 3, 1b) e a Nota (2b) do conteúdo avulso vão para a lição, onde o
  // Caderno os guarda, e saem do corpo.
  const { tipoConteudo: contentType, campos: fields, notaConteudo, ...body } = material;
  const fromFile = contentType ? { tipo: contentType, ...(fields ? { campos: fields } : {}) } : {};
  return {
    titulo: material.titulo,
    // Tipo, campos e etiquetas escolhidos na tela (E03 2/2), só quando não são os padrões.
    ...lessonDetailsPatch({ ...(details ?? fromFile), notaConteudo }, material.tipo),
    conteudo: { ...body, idioma: language, idiomaOrigem: language, revisao: null },
  };
}

/** Material avulso no formato atual, que pode virar Caderno (P5b). */
export const isConvertibleMaterial = (material) =>
  Boolean(material) && material.origin === PACKAGE_ORIGIN && material.formato !== 'caderno';

/**
 * Cria um Caderno com o material como primeira lição (P5a e P5b). O idioma-base do Caderno
 * vem da variante da lição; o dia da criação já conta como dia de estudo. O tipo do Caderno,
 * o modo de revisão e os detalhes da primeira lição (`licao`: tipo, campos e etiquetas) vêm
 * da tela (E03 2/2); nos padrões (Idiomas, escada), o Caderno sai igual ao de antes.
 * @param {object} material campos de `createPackage`
 * @param {{titulo?: string, criador?: string, variante?: string, hoje?: Date, tipo?: string,
 *   revisao?: object, licao?: object}} [options]
 * @throws {NotebookError}
 */
export function createNotebookFromMaterial(
  material,
  {
    titulo: title,
    criador: creator,
    variante: variant,
    hoje: today,
    tipo: type,
    revisao: mode,
    licao: details,
  } = {}
) {
  const lesson = lessonFromMaterial(material, { variante: variant, licao: details });
  const created = createNotebook(
    {
      titulo: title?.trim() || material.titulo,
      idioma: baseLanguage(lesson.conteudo.idioma),
      ...(creator?.trim() ? { criador: creator } : {}),
      ...notebookChoices({ tipo: type }),
    },
    lesson,
    today ? { hoje: today } : {}
  );
  // O modo passa pela regra do Gerenciar (E01): a escada sai do arquivo, e um intervalo fora
  // de 1 a 360 dias tem a mensagem própria.
  return mode ? setReviewMode(created, mode) : created;
}

/**
 * Converte um material avulso aberto (PDF ou EPUB no formato atual) num Caderno novo (P5b).
 * Material de formato antigo, texto simples ou Caderno é recusado.
 * @throws {NotebookError}
 */
export function convertToNotebook(material, options = {}) {
  if (!isConvertibleMaterial(material)) {
    throw new NotebookError(MATERIAL_MESSAGES.naoConvertivel, 'naoConvertivel');
  }
  return createNotebookFromMaterial(material, options);
}

/**
 * Acrescenta o material como lição nova no fim do Caderno (P5c). Soma 1 em
 * `versaoConteudo`, atualiza `dataAtualizacao` e registra o dia de estudo
 * (`appendLesson`). Material de outro idioma-base: `NotebookError` `outroIdioma` (só no tipo
 * Idiomas, Decisão 64). `licao`: tipo, campos e etiquetas da lição nova (E03 2/2).
 * @throws {NotebookError}
 */
export function appendLessonFromMaterial(
  notebook,
  material,
  { variante: variant, hoje: today, licao: details } = {}
) {
  return appendLesson(
    notebook,
    lessonFromMaterial(material, { variante: variant, licao: details }),
    today ? { hoje: today } : {}
  );
}

/** Textos deste módulo (traduzidos pela tela). */
export const MATERIAL_MESSAGES = Object.freeze({
  naoConvertivel:
    'Só um PDF ou EPUB de material avulso no formato atual do app pode virar um Caderno.',
});

/** Nome do idioma-base dentro de uma frase: minúsculo nos idiomas que escrevem assim. */
function nameInSentence(base, uiLanguage) {
  const name = translate(BASE_LANGUAGES[base].nome, uiLanguage);
  return uiLanguage.startsWith('en') ? name : name.toLocaleLowerCase(uiLanguage);
}

/**
 * Mensagem de um erro do Caderno no idioma da interface. O `outroIdioma` é montado com os
 * nomes dos idiomas ("Este material está em espanhol; este Caderno é de inglês. …").
 */
export function notebookErrorMessage(error, uiLanguage) {
  if (error?.motivo === 'outroIdioma' && error.values) {
    return translate(NOTEBOOK_MESSAGES.outroIdioma, uiLanguage)
      .replace('{material}', nameInSentence(error.values.material, uiLanguage))
      .replace('{caderno}', nameInSentence(error.values.caderno, uiLanguage));
  }
  return translate(error?.message || '', uiLanguage);
}

/**
 * Situação da versão nova, para a tela (P5g): o status do caderno e, com lições atrasadas
 * ou para hoje, o aviso "Lição nova adicionada, mas falta revisar X lições" (ou "Lição
 * editada…", com `evento: STUDY_EVENTS.licaoEditada`, Prompt 13). O mesmo `evento` vai
 * para o PDF e o EPUB, que mostram o aviso no painel de estudo. Na lição nova (a última),
 * `repetidas` traz os itens dela já estudados em outras lições (P5f), ou null.
 */
export function newVersionState(
  notebook,
  { hoje: today = new Date(), evento: event = STUDY_EVENTS.licaoNova } = {}
) {
  return {
    evento: event,
    pending: pendingReviews(notebook, { hoje: today }),
    aviso: pendingReviewsNotice(notebook, event, { hoje: today }),
    status: notebookStatus(notebook, { hoje: today }),
    repetidas:
      event === STUDY_EVENTS.licaoNova
        ? lessonRepeatedSummary(notebook, notebook.sessoes.at(-1).id)
        : null,
  };
}

/**
 * Lições do Caderno para a lista do app, com a variante de cada uma (Decisão 22).
 * @returns {{id: string, numero: number, titulo: string, modo: string, dataCriacao: string,
 *   dataRevisao: string, foraDoEstudo: boolean, idioma: string, languageName: string}[]}
 *   `foraDoEstudo`: a lição foi desmarcada de "Estudar este conteúdo" (E01); `tipo` (o tipo
 *   efetivo) e `etiquetas` (E03)
 */
export function notebookLessons(notebook, uiLanguage) {
  return notebook.sessoes.map((session, i) => ({
    id: session.id,
    number: i + 1,
    dataCriacao: session.dataCriacao,
    dataRevisao: session.dataRevisao,
    foraDoEstudo: session.estudar === false,
    titulo: session.titulo,
    modo: session.modo,
    tipo: lessonType(session),
    etiquetas: lessonTags(session),
    idioma: session.conteudo.idioma,
    languageName: notebookLanguageName(session.conteudo.idioma, uiLanguage),
  }));
}
