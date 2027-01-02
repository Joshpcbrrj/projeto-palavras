/**
 * Pacote que as telas Estudo e Texto exportam (PDF, EPUB, kits, MP3, Caderno e "Salvar
 * progresso") a partir do estado da tela e das escolhas do cartão de exportação. Funções
 * puras: a tela lê o cartão e passa as escolhas.
 */

import { LESSON_TYPES, TYPES } from '../config.js';
import { createReview, defaultTitle } from '../contracts/package.js';
import { itemsProgress, selectionItems, sessionProgress, studyMode } from './study-result.js';

/** A Nota do conteúdo avulso aberto (Prompt 3, parte 2b) segue nos arquivos e no Marcador. */
const materialNote = (material) =>
  material?.notaConteudo ? { notaConteudo: material.notaConteudo } : {};

/**
 * Pacote da tela de estudo (Palavras ou Frases).
 * @param {object} study estado da tela: `tipo`, `material`, `availableItems`, `config`,
 *   `sessao.itens`, `marcacoesEscuta`, `progressByItem`, `contextsByItem`, `meaningsByItem`,
 *   `notesByItem`, `favoritesByItem`, `quizMode`, `quizDirection`, `dictationMode`,
 *   `activeListening` e `shadowingListening`
 * @param {object} choices escolhas do cartão
 * @param {number} choices.days dias até a próxima revisão (0: sem revisão)
 * @param {string} choices.selection itens escolhidos (`selectionItems`)
 * @param {string} choices.title título digitado (vazio: o título padrão)
 * @param {boolean} choices.includeFavorites "Minhas palavras importantes" marcado
 * @param {string} [choices.interfaceLanguage]
 * @param {string[]} choices.seen itens vistos na sessão
 * @param {string[]} choices.understood itens marcados com "Entendi"
 * @param {string[]} choices.review itens marcados com "Revisar"
 */
export function studyExportPackage(study, choices) {
  const { days, selection, title, includeFavorites, interfaceLanguage } = choices;
  const step = study.material?.revisao?.etapa ?? 0;
  const items = selectionItems(selection, {
    revisar: choices.review,
    understood: choices.understood,
    vistos: choices.seen,
    todos: study.availableItems,
  });
  const contexts = items.map((item) => study.contextsByItem.get(item) || '');
  const progress = itemsProgress(
    items,
    sessionProgress({
      anterior: study.progressByItem,
      marks: study.marcacoesEscuta,
      lessonItems: study.sessao.itens,
      dias: days,
    })
  );
  return {
    tipo: study.tipo,
    titulo: title.trim() || defaultTitle(study.tipo),
    idioma: study.config.idioma,
    idiomaInterface: interfaceLanguage,
    itens: items,
    ...(contexts.some(Boolean) ? { contextos: contexts } : {}),
    significados: items.map((item) => study.meaningsByItem.get(item) || ''),
    notas: items.map((item) => study.notesByItem.get(item) || ''),
    favoritos: items.map((item) => study.favoritesByItem.has(item)),
    preferenciasEstudo: {
      modo: studyMode({
        quiz: study.quizMode,
        ditado: study.dictationMode,
        activeListening: study.activeListening,
        shadowing: study.shadowingListening,
      }),
      repeticoes: study.config.repeticoes,
      repetitionPauseMs: study.config.repetitionPauseMs,
      pauseBetweenItemsSeconds: study.config.tempo,
      velocidade: study.config.velocidade,
      audioAutomatico: study.config.audioAutomatico,
      ...(study.quizMode ? { quizDirection: study.quizDirection } : {}),
    },
    incluirFavoritos: includeFavorites && items.some((item) => study.favoritesByItem.has(item)),
    ...(progress ? { progresso: progress } : {}),
    revisao: days
      ? createReview({
          etapa: step,
          intervaloDias: days,
          historico: study.material?.revisao?.historico,
        })
      : null,
    id: study.material?.id,
    ...materialNote(study.material),
  };
}

/**
 * Pacote da tela Texto.
 * @param {object} text estado da tela: `titulo`, `idioma`, `idiomaDestino`, `texto`,
 *   `material`, `fonte`, `nivel`, `marcacoesTexto`, `shadowingMode`, `velocidade`,
 *   `ladderSpeeds`, `reader.pauseBetweenPassagesMs`, `reader.repeatPassage` e
 *   `savedTranslation`
 * @param {object} choices
 * @param {number} choices.days dias até a próxima revisão (0: sem revisão)
 * @param {string[]} choices.alignedTranslation tradução alinhada aos trechos
 * @param {string} [choices.interfaceLanguage]
 */
export function textExportPackage(text, { days, alignedTranslation, interfaceLanguage }) {
  const previous = text.material?.revisao;
  return {
    tipo: TYPES.TEXT,
    titulo: text.titulo.trim() || defaultTitle(TYPES.TEXT),
    idioma: text.idioma,
    idiomaDestino: text.idiomaDestino,
    idiomaInterface: interfaceLanguage,
    texto: text.texto,
    id: text.material?.id,
    ...materialNote(text.material),
    fonte: text.fonte,
    nivel: text.nivel,
    marcacoesTexto: [...text.marcacoesTexto],
    traducaoAlinhada: alignedTranslation,
    // O "Texto com tradução" continua sendo o mesmo tipo depois do estudo (Decisão 125).
    ...(text.material?.tipoConteudo === LESSON_TYPES.TRANSLATED
      ? { tipoConteudo: LESSON_TYPES.TRANSLATED }
      : {}),
    preferenciasEstudo: {
      modo: text.shadowingMode ? 'shadowing' : 'leitura',
      velocidade: text.velocidade,
      ladderSpeeds: [...text.ladderSpeeds],
      pauseBetweenSentencesMs: text.reader.pauseBetweenPassagesMs,
      repetirFrase: text.reader.repeatPassage,
    },
    traducao:
      text.savedTranslation?.texto === text.texto ? text.savedTranslation.traducao : undefined,
    revisao: days
      ? createReview({
          etapa: previous?.etapa ?? 0,
          intervaloDias: days,
          historico: previous?.historico,
        })
      : null,
  };
}
