/**
 * O conteúdo avulso no PDF e no EPUB (Prompt 3, 1b; questão 3 da parte): o nome do tipo no
 * cabeçalho ("Diário"), os campos antes do corpo e a dica de como reabrir o arquivo. Um pacote
 * sem `tipoConteudo` (o material de Idiomas) sai como sempre. Funções puras, usadas pelos dois
 * formatos, que andam juntos.
 */

import { contentNoteSection } from './notebook-content.js';
import { lessonFieldLines, lessonTypeName } from './notebook-types.js';

const uiLanguageOf = (pkg) => pkg.idiomaInterface || 'pt-BR';

/** Nome do tipo do conteúdo avulso no idioma do arquivo; sem `tipoConteudo`, null. */
export const contentTypeName = (pkg) =>
  pkg.tipoConteudo ? lessonTypeName(pkg.tipoConteudo, uiLanguageOf(pkg)) : null;

/** Linhas "Campo: valor" do conteúdo avulso, na ordem do catálogo. */
export function contentFieldLines(pkg) {
  if (!pkg.tipoConteudo) return [];
  return lessonFieldLines(
    { tipo: pkg.tipoConteudo, modo: pkg.tipo, campos: pkg.campos },
    uiLanguageOf(pkg)
  );
}

/** Fora de um Caderno, um link para um conteúdo ou uma nota não leva a nada: fica o texto. */
const NO_NOTEBOOK = Object.freeze({ sessoes: Object.freeze([]) });

/** A Nota do conteúdo avulso pronta para desenhar (Prompt 3, parte 2b); sem Nota, null. */
export const standaloneNote = (pkg) =>
  contentNoteSection(NO_NOTEBOOK, pkg.notaConteudo, uiLanguageOf(pkg));

/**
 * A dica do pé do material: no estudo, "Ler" e o formato; no conteúdo avulso (Diário,
 * Receita…), "Abrir conteúdo salvo", sem checklist nem revisão (Decisões 50 e 53).
 * @param {object} pkg
 * @param {'PDF'|'EPUB'} format
 */
export function reopenTip(pkg, format) {
  return pkg.tipoConteudo
    ? {
        titulo: 'Como abrir este arquivo',
        texto:
          'Abra o Aprendendo Palavras, escolha "Abrir conteúdo salvo" e selecione este arquivo.',
      }
    : {
        titulo: 'Como revisar este arquivo',
        texto: `Abra o Aprendendo Palavras, escolha "Ler" > "${format}" e selecione este arquivo.`,
      };
}
