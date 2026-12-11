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

/** Origem dos materiais no formato atual (a mesma de `ORIGENS.PACOTE` do importador). */
const ORIGEM_PACOTE = 'pacote';

/**
 * Variantes que a pessoa pode escolher para um material: as do mesmo idioma-base. Só há
 * seletor quando a base tem mais de uma variante (inglês e português).
 * @param {string} variante idioma do material
 * @returns {string[]} lista vazia quando não há o que escolher
 */
export function selectableVariants(variante) {
  const opcoes = languageVariants(baseLanguage(variante));
  return opcoes.length > 1 ? opcoes : [];
}

/**
 * Variante final da lição: a escolhida pela pessoa vale mais que a do material, desde que
 * seja do mesmo idioma-base; sem escolha válida, a do material.
 */
export function lessonVariant(material, escolhida) {
  const doMaterial = LANGUAGES[material?.idioma] ? material.idioma : null;
  if (escolhida && LANGUAGES[escolhida]) {
    if (!doMaterial || baseLanguage(escolhida) === baseLanguage(doMaterial)) return escolhida;
  }
  return doMaterial;
}

/**
 * Lição (`{ titulo, conteudo }`) a partir dos campos de `criarPacote` de um material, com a
 * variante final em `idioma` e `idiomaOrigem`. O progresso por item vai junto; a revisão do
 * material avulso não, porque a revisão do Caderno fica na lição.
 */
export function lessonFromMaterial(material, { variante } = {}) {
  const idioma = lessonVariant(material, variante);
  return {
    titulo: material.titulo,
    conteudo: { ...material, idioma, idiomaOrigem: idioma, revisao: null },
  };
}

/** Material avulso no formato atual, que pode virar Caderno (P5b). */
export const isConvertibleMaterial = (material) =>
  Boolean(material) && material.origem === ORIGEM_PACOTE && material.formato !== 'caderno';

/**
 * Cria um Caderno com o material como primeira lição (P5a e P5b). O idioma-base do Caderno
 * vem da variante da lição; o dia da criação já conta como dia de estudo.
 * @param {object} material campos de `criarPacote`
 * @param {{titulo?: string, criador?: string, variante?: string, hoje?: Date}} [opcoes]
 * @throws {ErroCaderno}
 */
export function createNotebookFromMaterial(material, { titulo, criador, variante, hoje } = {}) {
  const licao = lessonFromMaterial(material, { variante });
  return createNotebook(
    {
      titulo: titulo?.trim() || material.titulo,
      idioma: baseLanguage(licao.conteudo.idioma),
      ...(criador?.trim() ? { criador } : {}),
    },
    licao,
    hoje ? { hoje } : {}
  );
}

/**
 * Converte um material avulso aberto (PDF ou EPUB no formato atual) num Caderno novo (P5b).
 * Material de formato antigo, texto simples ou Caderno é recusado.
 * @throws {ErroCaderno}
 */
export function convertToNotebook(material, opcoes = {}) {
  if (!isConvertibleMaterial(material)) {
    throw new NotebookError(MATERIAL_MESSAGES.naoConvertivel, 'naoConvertivel');
  }
  return createNotebookFromMaterial(material, opcoes);
}

/**
 * Acrescenta o material como lição nova no fim do Caderno (P5c). Soma 1 em
 * `versaoConteudo`, atualiza `dataAtualizacao` e registra o dia de estudo
 * (`incrementarSessao`). Material de outro idioma-base: `ErroCaderno` `outroIdioma`.
 * @throws {ErroCaderno}
 */
export function appendLessonFromMaterial(caderno, material, { variante, hoje } = {}) {
  return appendLesson(caderno, lessonFromMaterial(material, { variante }), hoje ? { hoje } : {});
}

/** Textos deste módulo (traduzidos pela tela). */
export const MATERIAL_MESSAGES = Object.freeze({
  naoConvertivel:
    'Só um PDF ou EPUB de material avulso no formato atual do app pode virar um Caderno.',
});

/** Nome do idioma-base dentro de uma frase: minúsculo nos idiomas que escrevem assim. */
function nomeNaFrase(base, idiomaInterface) {
  const nome = translate(BASE_LANGUAGES[base].nome, idiomaInterface);
  return idiomaInterface.startsWith('en') ? nome : nome.toLocaleLowerCase(idiomaInterface);
}

/**
 * Mensagem de um erro do Caderno no idioma da interface. O `outroIdioma` é montado com os
 * nomes dos idiomas ("Este material está em espanhol; este Caderno é de inglês. …").
 */
export function notebookErrorMessage(erro, idiomaInterface) {
  if (erro?.motivo === 'outroIdioma' && erro.valores) {
    return translate(NOTEBOOK_MESSAGES.outroIdioma, idiomaInterface)
      .replace('{material}', nomeNaFrase(erro.valores.material, idiomaInterface))
      .replace('{caderno}', nomeNaFrase(erro.valores.caderno, idiomaInterface));
  }
  return translate(erro?.message || '', idiomaInterface);
}

/**
 * Situação da versão nova, para a tela (P5g): o status do caderno e, com lições atrasadas
 * ou para hoje, o aviso "Lição nova adicionada, mas falta revisar X lições" (ou "Lição
 * editada…", com `evento: EVENTOS_ESTUDO.licaoEditada`, Prompt 13). O mesmo `evento` vai
 * para o PDF e o EPUB, que mostram o aviso no painel de estudo.
 */
export function newVersionState(
  caderno,
  { hoje = new Date(), evento = STUDY_EVENTS.licaoNova } = {}
) {
  return {
    evento,
    pendentes: pendingReviews(caderno, { hoje }),
    aviso: pendingReviewsNotice(caderno, evento, { hoje }),
    status: notebookStatus(caderno, { hoje }),
  };
}

/**
 * Lições do Caderno para a lista do app, com a variante de cada uma (Decisão 22).
 * @returns {{id: string, numero: number, titulo: string, modo: string, dataCriacao: string,
 *   dataRevisao: string, idioma: string, nomeIdioma: string}[]}
 */
export function notebookLessons(caderno, idiomaInterface) {
  return caderno.sessoes.map((sessao, i) => ({
    id: sessao.id,
    numero: i + 1,
    dataCriacao: sessao.dataCriacao,
    dataRevisao: sessao.dataRevisao,
    titulo: sessao.titulo,
    modo: sessao.modo,
    idioma: sessao.conteudo.idioma,
    nomeIdioma: notebookLanguageName(sessao.conteudo.idioma, idiomaInterface),
  }));
}
