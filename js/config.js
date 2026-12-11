/**
 * Configurações globais do aplicativo.
 * Centraliza valores que podem ser ajustados em um só lugar.
 */

export const APP = Object.freeze({
  nome: 'Aprendendo Palavras',
  id: 'aprendendo-palavras',
  versao: '3.34.0',
});

export const TYPES = Object.freeze({
  WORDS: 'palavras',
  SENTENCES: 'frases',
  TEXT: 'texto',
});

export const LIMITS = Object.freeze({
  [TYPES.WORDS]: 100,
  [TYPES.SENTENCES]: 30,
});

/** Tempo padrão (segundos) de pausa entre um item e outro no flashcard. */
export const DEFAULT_PAUSE = Object.freeze({
  [TYPES.WORDS]: 2,
  [TYPES.SENTENCES]: 3,
});

export const MIN_PAUSE = 0.5;
export const MAX_PAUSE = 30;

export const SPEECH_RATE = Object.freeze({ min: 0.5, max: 1.5, stepValue: 0.05, padrao: 0.9 });

/**
 * Intervalos (em dias) da revisão espaçada. Cada revisão concluída avança uma etapa.
 * Ex.: estudou hoje → revisa em 1 dia → depois em 3 → 7 → 14 → 30 → 60.
 */
export const REVIEW_STEPS = Object.freeze([1, 3, 7, 14, 30, 60]);

/**
 * Modos de revisão de um Caderno (Decisão 53): a escada `REVIEW_STEPS` (o padrão), um
 * intervalo fixo de N dias, sempre o mesmo (não é outra escada), ou nenhum (Caderno de
 * recordação). Campo opcional `revisao` do Caderno: `{ modo }`, com `dias` no intervalo.
 */
export const REVIEW_MODES = Object.freeze({
  LADDER: 'escada',
  INTERVAL: 'intervalo',
  NONE: 'nenhum',
});

/** Limites do intervalo fixo, em dias inteiros. */
export const REVIEW_INTERVAL_DAYS = Object.freeze({ min: 1, max: 360 });

export const LANGUAGES = Object.freeze({
  'pt-BR': { nome: 'Português (Brasil)', flag: '🇧🇷', sample: 'Olá! Esta é a minha voz.' },
  'pt-PT': { nome: 'Português (Portugal)', flag: '🇵🇹', sample: 'Olá! Esta é a minha voz.' },
  'en-US': { nome: 'Inglês (EUA)', flag: '🇺🇸', sample: 'Hello! This is my voice.' },
  'en-GB': { nome: 'Inglês (Reino Unido)', flag: '🇬🇧', sample: 'Hello! This is my voice.' },
  'es-ES': { nome: 'Espanhol', flag: '🇪🇸', sample: '¡Hola! Esta es mi voz.' },
  'fr-FR': { nome: 'Francês', flag: '🇫🇷', sample: 'Bonjour ! Voici ma voix.' },
  'de-DE': { nome: 'Alemão', flag: '🇩🇪', sample: 'Hallo! Das ist meine Stimme.' },
  'it-IT': { nome: 'Italiano', flag: '🇮🇹', sample: 'Ciao! Questa è la mia voce.' },
  'ja-JP': { nome: 'Japonês', flag: '🇯🇵', sample: 'こんにちは。これは私の声です。' },
  'ko-KR': { nome: 'Coreano', flag: '🇰🇷', sample: '안녕하세요. 제 목소리입니다.' },
  'zh-CN': { nome: 'Chinês (Mandarim)', flag: '🇨🇳', sample: '你好！这是我的声音。' },
  'ru-RU': { nome: 'Russo', flag: '🇷🇺', sample: 'Привет! Это мой голос.' },
});

/**
 * Idiomas-base (Decisão 22): o Caderno guarda só o idioma-base, e cada lição guarda a
 * variante de `IDIOMAS` em `conteudo.idioma`. A base de uma variante é o código antes do
 * hífen (`en-GB` → `en`).
 */
export const BASE_LANGUAGES = Object.freeze({
  pt: { nome: 'Português' },
  en: { nome: 'Inglês' },
  es: { nome: 'Espanhol' },
  fr: { nome: 'Francês' },
  de: { nome: 'Alemão' },
  it: { nome: 'Italiano' },
  ja: { nome: 'Japonês' },
  ko: { nome: 'Coreano' },
  zh: { nome: 'Chinês' },
  ru: { nome: 'Russo' },
});

/** Idioma-base de uma variante (`en-GB` → `en`); de uma base, ela mesma. */
export const baseLanguage = (code) => String(code || '').split('-')[0];

/** Variantes de `IDIOMAS` de um idioma-base, na ordem de `IDIOMAS`. */
export const languageVariants = (base) =>
  Object.keys(LANGUAGES).filter((code) => baseLanguage(code) === base);

/** O app é voltado ao estudo de inglês: este é o idioma de estudo padrão. */
export const DEFAULT_LANGUAGE = 'en-US';
export const DEFAULT_UI_LANGUAGE = 'pt-BR';
export const DEFAULT_TARGET_LANGUAGE = 'pt-BR';
export const UI_LANGUAGES = Object.freeze({
  'pt-BR': { nome: 'Português', code: 'PT' },
  'en-US': { nome: 'English', code: 'EN' },
  'es-ES': { nome: 'Español', code: 'ES' },
  'fr-FR': { nome: 'Français', code: 'FR' },
  'ja-JP': { nome: '日本語', code: 'JA' },
  'zh-CN': { nome: '简体中文', code: 'ZH' },
  'ru-RU': { nome: 'Русский', code: 'RU' },
  'it-IT': { nome: 'Italiano', code: 'IT' },
});

/** Bibliotecas carregadas sob demanda (somente quando o recurso é usado). */
export const CDN = Object.freeze({
  // Mesma versão de `devDependencies` (conferida em tests/project.test.js).
  jsPDF: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js',
  // pdf.js 4.10.38, build legacy: a versão mais nova que ainda atende Chrome 103, Firefox
  // ESR e Safari 16.4 (a 5.0 pede Chrome 110, e a 6.x, Safari 18). Ver o piso no README e
  // o item S1 do plano. O cdnjs não tem o build legacy em módulo; o jsDelivr serve o pacote npm.
  pdfjs: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.min.mjs',
  pdfjsWorker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.min.mjs',
  kokoro: 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm',
  lame: 'https://cdn.jsdelivr.net/npm/@breezystack/lamejs@1.2.7/+esm',
  fflate: 'https://cdn.jsdelivr.net/npm/fflate@0.8.3/esm/browser.js',
});

/**
 * Integridade (SRI) das bibliotecas carregadas por `<script>` (o pdf.js, por
 * `<script type="module">`): o navegador recusa o arquivo se a CDN entregar outro conteúdo.
 * O worker do pdf.js não aceita `integrity`: o app baixa o arquivo, confere o hash e o abre
 * por uma URL `blob:` (`js/pdf/libs.js`). Os módulos ES carregados por `import()` não aceitam
 * `integrity`. Os hashes são conferidos contra os pacotes npm em tests/project.test.js; ao
 * trocar a versão de uma biblioteca, trocar o hash junto.
 */
export const CDN_INTEGRITY = Object.freeze({
  jsPDF: 'sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3',
  pdfjs: 'sha384-z/XbAtvhBXJoK+yvYimnFuTCF6/2wTCDSIFD09/HtIfwFtvDKOMdAe5Z3wOChkmW',
  pdfjsWorker: 'sha384-vbNBYP03jHFPlgtK4qSXtazEmGfmpTWlSsfq9OiU20MroW/Q9TbaEXiM7PpeWg+6',
});

/** Níveis de compreensão usados na criação de textos (com o equivalente no QECR/CEFR). */
export const LEVELS = Object.freeze({
  iniciante: { nome: 'Iniciante', cefr: 'A1–A2' },
  intermediate: { nome: 'Intermediário', cefr: 'B1–B2' },
  fluent: { nome: 'Fluente', cefr: 'C1–C2' },
});

/** Vozes do Kokoro (inglês) com melhor qualidade, para exportar MP3 grátis. */
export const KOKORO_VOICES = Object.freeze([
  { id: 'af_heart', nome: 'Heart — feminina (EUA)' },
  { id: 'af_bella', nome: 'Bella — feminina (EUA)' },
  { id: 'am_michael', nome: 'Michael — masculina (EUA)' },
  { id: 'am_puck', nome: 'Puck — masculina (EUA)' },
  { id: 'bf_emma', nome: 'Emma — feminina (Reino Unido)' },
  { id: 'bm_george', nome: 'George — masculina (Reino Unido)' },
]);

export function typeName(type, { plural = true, uppercase = false } = {}) {
  const names = {
    [TYPES.WORDS]: ['palavra', 'palavras'],
    [TYPES.SENTENCES]: ['frase', 'frases'],
    [TYPES.TEXT]: ['texto', 'textos'],
  };
  const [singular, pluralName] = names[type] || ['item', 'itens'];
  const name = plural ? pluralName : singular;
  return uppercase ? name.charAt(0).toUpperCase() + name.slice(1) : name;
}
