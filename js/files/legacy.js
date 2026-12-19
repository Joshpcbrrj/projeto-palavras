/**
 * Leitura dos formatos gerados pelas versões anteriores do app (v1/v2).
 *
 * Esses PDFs não tinham o pacote de dados embutido, então os itens são
 * reconstruídos a partir do texto extraído:
 * - listas numeradas ("1. casa  2. carro ...") com o bloco "=== METADADOS DO ESTUDO ===";
 * - textos personalizados entre "=== CONTEUDO ===" e "=== FIM CONTEUDO ===".
 */

import { LANGUAGES, TYPES } from '../config.js';
import { createReview, defaultTitle } from '../contracts/package.js';
import { parseDate } from '../core/utils.js';

const METADATA_BLOCK = /=== METADADOS DO ESTUDO ===([\s\S]*?)=== FIM METADADOS ===/i;
const REVIEW_BLOCK = /=== REVIS[AÃ]O \(offline\) ===([\s\S]*?)=== FIM REVIS[AÃ]O ===/i;

const HEADER_LINES = [
  /^(minhas\s+)?(palavras|frases)\s+estudadas$/i,
  /^relat[oó]rio de (palavras|frases) estudadas$/i,
  /^data:\s/i,
  /^total( de \w+)?:\s/i,
  /^tempo( total| por \w+)?:\s/i,
  /^total de arquivos analisados:/i,
  /^p[aá]gina \d+( de \d+)?$/i,
  /^aprendendo palavras\b.*$/i,
];

/** Lê os campos "CHAVE: valor" de um bloco de texto. */
export function readFields(text) {
  const fields = {};
  for (const line of String(text || '').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+):\s*(.*)$/);
    if (m) fields[m[1]] = m[2].trim();
  }
  return fields;
}

/** Junta linhas quebradas pela largura da página, preservando fins de frase e parágrafos. */
export function reflowText(text) {
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim());
  const paragraphs = [];
  let current = '';
  for (const line of lines) {
    if (!line) {
      if (current) paragraphs.push(current);
      current = '';
      continue;
    }
    current = current ? `${current} ${line}` : line;
    if (/[.!?:。！？]["'”’»)]*$/u.test(line) && line.length < 60) {
      // Linha curta terminando em pontuação costuma ser fim de parágrafo/título.
      paragraphs.push(current);
      current = '';
    }
  }
  if (current) paragraphs.push(current);
  return paragraphs.join('\n');
}

/**
 * Extrai itens de uma lista numerada sequencial (1., 2., 3., ...).
 * Exige numeração sequencial para não confundir "em 2020. Depois" com um item.
 */
export function extractNumberedItems(text) {
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !HEADER_LINES.some((r) => r.test(l)));
  const body = lines.join(' ');

  const regex = /(?:^|\s)(\d{1,4})\.\s+/g;
  const milestones = [];
  let expected = 1;
  let m;
  while ((m = regex.exec(body)) !== null) {
    if (Number(m[1]) === expected) {
      milestones.push({ marcador: m.index, conteudo: m.index + m[0].length });
      expected++;
    }
  }

  return milestones
    .map((milestone, i) =>
      body.slice(milestone.conteudo, milestones[i + 1]?.marcador ?? body.length)
    )
    .map((item) =>
      item
        .replace(/\s+/g, ' ')
        .replace(/[.;]+$/, '')
        .trim()
    )
    .filter(Boolean);
}

function validLanguage(code) {
  return LANGUAGES[code] ? code : undefined;
}

function legacyReview(dateBR) {
  const date = parseDate(dateBR);
  return date ? createReview({ revisarEm: date }) : null;
}

/**
 * Interpreta o texto extraído de um arquivo antigo.
 * @returns {object|null} dados no formato de pacote (sem `app`), ou null se não reconhecer.
 */
export function parseLegacy(extractedText) {
  const text = String(extractedText || '').replace(/\r/g, '');

  // Texto personalizado (v2)
  const contentStart = text.indexOf('=== CONTEUDO ===');
  if (contentStart !== -1) {
    const header = text.slice(0, contentStart);
    const fields = readFields(header);
    const end = text.indexOf('=== FIM CONTEUDO ===', contentStart);
    const content = text
      .slice(contentStart + '=== CONTEUDO ==='.length, end === -1 ? undefined : end)
      .trim();
    const review = text.match(REVIEW_BLOCK);
    return {
      tipo: TYPES.TEXT,
      titulo: fields.TITULO || defaultTitle(TYPES.TEXT),
      idioma: validLanguage(fields.IDIOMA),
      texto: reflowText(content),
      revisao: review ? legacyReview(readFields(review[1]).DATA_REVISAR) : null,
      criadoEm: fields.CRIADO_EM || undefined,
    };
  }

  // Lista de palavras/frases (v1/v2)
  const metadata = text.match(METADATA_BLOCK);
  const fields = metadata ? readFields(metadata[1]) : {};
  let type = fields.TIPO === TYPES.SENTENCES || fields.TIPO === TYPES.WORDS ? fields.TIPO : null;
  if (!type) {
    const title = text.match(/(palavras|frases)\s+estudadas/i);
    if (!title) return null;
    type = title[1].toLowerCase() === 'frases' ? TYPES.SENTENCES : TYPES.WORDS;
  }

  const body = metadata ? text.replace(METADATA_BLOCK, '') : text;
  const items = extractNumberedItems(body);
  if (!items.length) return null;

  return {
    tipo: type,
    titulo: defaultTitle(type),
    idioma: validLanguage(fields.IDIOMA),
    itens: items,
    revisao: null,
    criadoEm: fields.DATA || undefined,
  };
}
