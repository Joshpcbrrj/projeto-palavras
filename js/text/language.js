/**
 * Detecção leve do idioma de um texto, feita no navegador e sem serviços externos.
 *
 * Usada ao abrir arquivos de outras fontes (PDF, EPUB, TXT), cujo idioma declarado
 * pode faltar ou estar errado. Primeiro olha o sistema de escrita (japonês, coreano,
 * chinês, russo); para o alfabeto latino, conta palavras funcionais típicas de cada
 * idioma. Só responde quando a diferença é clara; caso contrário, devolve ''.
 */

/** Palavras funcionais frequentes e próprias de cada idioma (sem as compartilhadas). */
const FUNCIONAIS = {
  'pt-BR': `não você uma um os ele ela eles isso também muito mais com são foi pelo pela do da
    dos das ao às nos nas seu sua seus suas quando ou eu é já então ainda até depois num numa
    lhe há está estão sem pode ser ter tem nós meu minha`,
  'en-US': `the and of to is that it was for with you he she they this have are be not at by
    from his her which would there their what will an or had has been were we my your`,
  'es-ES': `el los del y pero muy más fue yo ella ellos hay sus su con sin cuando qué esto eso
    aquí también entonces tiene puede ser están nosotros mi era hasta desde`,
  'fr-FR': `le les des et est une du dans pour pas qui sur au ce elle nous vous je avec sont
    cette être ont aux était leur tout plus ces fait`,
  'it-IT': `il della che di è non sono gli nel alla anche più questo questa ma ho delle degli
    nella perché era hanno essere loro molto sul cosa`,
  'de-DE': `der die das und ist nicht ein eine zu den mit sich des auf für im dem von ich sie
    auch wird sind oder aber nach wenn noch bei kann`,
};

const LISTAS = Object.fromEntries(
  Object.entries(FUNCIONAIS).map(([idioma, palavras]) => [
    idioma,
    new Set(palavras.split(/\s+/).filter(Boolean)),
  ])
);

/** Escritas próprias, na ordem de verificação (o japonês mistura kanji com kana). */
const ESCRITAS = [
  ['ja-JP', /[\p{Script=Hiragana}\p{Script=Katakana}]/gu],
  ['ko-KR', /\p{Script=Hangul}/gu],
  ['zh-CN', /\p{Script=Han}/gu],
  ['ru-RU', /\p{Script=Cyrillic}/gu],
];

const AMOSTRA = 60000;
const MINIMO_PALAVRAS = 20;

function contar(texto, regex) {
  return (texto.match(regex) || []).length;
}

/**
 * Idioma provável do texto, entre os idiomas do app, ou '' quando não há certeza.
 * @param {string} texto
 * @returns {string} código como 'pt-BR', 'en-US' ou ''
 */
export function detectLanguage(texto) {
  const amostra = String(texto || '').slice(0, AMOSTRA);
  const letras = contar(amostra, /\p{L}/gu);
  if (!letras) return '';

  for (const [idioma, regex] of ESCRITAS) {
    if (contar(amostra, regex) / letras >= 0.2) return idioma;
  }

  const palavras = amostra.toLowerCase().match(/\p{L}+/gu) || [];
  if (palavras.length < MINIMO_PALAVRAS) return '';
  const pontos = Object.entries(LISTAS)
    .map(([idioma, lista]) => [idioma, palavras.filter((p) => lista.has(p)).length])
    .sort((a, b) => b[1] - a[1]);
  const [[melhor, acertos], [, segundo]] = pontos;
  const claro = acertos / palavras.length >= 0.05 && acertos >= segundo * 1.5;
  return claro ? melhor : '';
}

const base = (codigo) => String(codigo || '').split('-')[0];

/**
 * Junta o idioma declarado pelo arquivo com o detectado no texto.
 * Mesmo idioma: vale o declarado (preserva variantes como pt-PT e en-GB).
 * Idiomas diferentes: vale o detectado, pois a declaração costuma estar errada.
 * Sem detecção: vale o declarado.
 */
export function combineLanguages(declarado, detectado) {
  if (!detectado) return declarado || '';
  if (declarado && base(declarado) === base(detectado)) return declarado;
  return detectado;
}
