/**
 * Pacote de estudo compartilhado por PDF, EPUB, Caderno e progresso em JSON.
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
 *   tipoConteudo?: string (opcional; o tipo do catálogo do conteúdo avulso, Prompt 3 1b),
 *   campos?: object (opcional; os campos do tipo, com as regras da lição do Caderno),
 *   notaConteudo?: string (opcional; a Nota do conteúdo avulso, em Markdown simples, Prompt 3 2b),
 *   revisao: { etapa, intervaloDias, revisarEm: 'AAAA-MM-DD', historico: string[] }
 * }
 */

import { APP, DEFAULT_UI_LANGUAGE } from '../config.js';
import { generateId } from '../core/utils.js';
import { createReview } from './review.js';
import { PACKAGE_VERSION, validatePackage, defaultTitle } from './validation.js';

/** Cria um pacote novo a partir dos dados de um estudo. */
export function createPackage({
  tipo: type,
  titulo: title,
  idioma: language,
  idiomaOrigem: sourceLanguage = language,
  idiomaDestino: targetLanguage,
  idiomaInterface: uiLanguage = DEFAULT_UI_LANGUAGE,
  itens: items,
  texto: text,
  revisao: review,
  id,
  criadoEm: createdAt,
  fonte: source,
  nivel: level,
  traducao: translation,
  traducaoAlinhada: alignedTranslation,
  contextos: contexts,
  significados: meanings,
  notas: notes,
  progresso: progress,
  favoritos: favorites,
  incluirFavoritos: includeFavorites,
  marcacoesTexto: textMarks,
  preferenciasEstudo: studyPreferences,
  tipoConteudo: contentType,
  campos: fields,
  notaConteudo: contentNote,
}) {
  return validatePackage({
    app: APP.id,
    versao: PACKAGE_VERSION,
    id: id || generateId(),
    tipo: type,
    titulo: title || defaultTitle(type),
    idioma: language,
    idiomaOrigem: sourceLanguage,
    idiomaDestino: targetLanguage,
    idiomaInterface: uiLanguage,
    criadoEm: createdAt || new Date().toISOString(),
    itens: items,
    texto: text,
    fonte: source,
    nivel: level,
    traducao: translation,
    traducaoAlinhada: alignedTranslation,
    contextos: contexts,
    significados: meanings,
    notas: notes,
    progresso: progress,
    favoritos: favorites,
    incluirFavoritos: includeFavorites,
    marcacoesTexto: textMarks,
    preferenciasEstudo: studyPreferences,
    tipoConteudo: contentType,
    campos: fields,
    notaConteudo: contentNote,
    // `null` significa "não agendar"; sem o campo, agenda a primeira revisão.
    revisao: review === undefined ? createReview() : review,
  });
}

export { ITEM_FIELDS } from './fields.js';
export { createReview, nextReview, reviewStatus } from './review.js';
export { PACKAGE_VERSION, MARKER, validatePackage, defaultTitle } from './validation.js';
export { utf8ToBase64, base64ToUtf8, encodePackage, decodePackage } from './codec.js';
