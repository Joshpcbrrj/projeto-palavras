/**
 * Regra única dos arquivos do Caderno (Prompt 4c, parte 2a): quais guardam o Caderno, quais
 * trazem os dados dele e o que cada seletor de arquivos aceita. Funções puras.
 */

import { SHN_MIMETYPE } from '../contracts/shn.js';

/** Arquivos baixados que guardam o Caderno editável inteiro; o ZIP leva o `.shn`. */
const KEEPS_NOTEBOOK = new Set(['shn', 'json', 'zip']);

/** Baixar este arquivo guarda as mudanças do Caderno. */
export const keepsNotebookFile = (file) => KEEPS_NOTEBOOK.has(file);

/** Arquivos abertos que são o próprio Caderno, e não um PDF ou EPUB. */
const DATA_FILES = new Set(['shn', 'json']);

/** Este arquivo aberto (o campo `arquivo` da entrada) é o `.shn` ou o JSON. */
export const isNotebookDataFile = (type) => DATA_FILES.has(type);

/** Entre os arquivos abertos do Caderno, há o `.shn` ou o JSON. */
export const hasNotebookData = (files) => files.some((file) => isNotebookDataFile(file.arquivo));

/**
 * O seletor do iPhone e do iPad não conhece a extensão `.shn`: o tipo genérico deixa escolher o
 * arquivo, e o app decide pelo conteúdo.
 */
const ACCEPT = Object.freeze({
  shn: ['.shn', SHN_MIMETYPE, 'application/octet-stream'],
  json: ['.json', 'application/json'],
  pdf: ['.pdf', 'application/pdf'],
  epub: ['.epub', 'application/epub+zip'],
});

/** Valor do `accept` de um campo de arquivo, pelos formatos. */
export const acceptFor = (...formats) => formats.flatMap((format) => ACCEPT[format]).join(',');

/** Tudo o que abre um Caderno ou um conteúdo salvo. */
export const NOTEBOOK_ACCEPT = acceptFor('shn', 'json', 'pdf', 'epub');

/** Os arquivos de fora do app que o visualizador abre (Prompt 5). */
export const EXTERNAL_ACCEPT =
  '.pdf,.epub,.txt,.md,.srt,.vtt,application/pdf,application/epub+zip,text/plain,text/markdown,text/vtt';
