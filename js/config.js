/**
 * Configurações globais do aplicativo.
 * Centraliza valores que podem ser ajustados em um só lugar.
 */

export const APP = Object.freeze({
  nome: 'Aprendendo Palavras',
  id: 'aprendendo-palavras',
  versao: '3.25.2',
});

export const TIPOS = Object.freeze({
  PALAVRAS: 'palavras',
  FRASES: 'frases',
  TEXTO: 'texto',
});

export const LIMITES = Object.freeze({
  [TIPOS.PALAVRAS]: 100,
  [TIPOS.FRASES]: 30,
});

/** Tempo padrão (segundos) de pausa entre um item e outro no flashcard. */
export const TEMPO_PADRAO = Object.freeze({
  [TIPOS.PALAVRAS]: 2,
  [TIPOS.FRASES]: 3,
});

export const TEMPO_MINIMO = 0.5;
export const TEMPO_MAXIMO = 30;

export const VELOCIDADE_FALA = Object.freeze({ min: 0.5, max: 1.5, passo: 0.05, padrao: 0.9 });

/**
 * Intervalos (em dias) da revisão espaçada. Cada revisão concluída avança uma etapa.
 * Ex.: estudou hoje → revisa em 1 dia → depois em 3 → 7 → 14 → 30 → 60.
 */
export const ETAPAS_REVISAO = Object.freeze([1, 3, 7, 14, 30, 60]);

export const IDIOMAS = Object.freeze({
  'pt-BR': { nome: 'Português (Brasil)', bandeira: '🇧🇷', amostra: 'Olá! Esta é a minha voz.' },
  'pt-PT': { nome: 'Português (Portugal)', bandeira: '🇵🇹', amostra: 'Olá! Esta é a minha voz.' },
  'en-US': { nome: 'Inglês (EUA)', bandeira: '🇺🇸', amostra: 'Hello! This is my voice.' },
  'en-GB': { nome: 'Inglês (Reino Unido)', bandeira: '🇬🇧', amostra: 'Hello! This is my voice.' },
  'es-ES': { nome: 'Espanhol', bandeira: '🇪🇸', amostra: '¡Hola! Esta es mi voz.' },
  'fr-FR': { nome: 'Francês', bandeira: '🇫🇷', amostra: 'Bonjour ! Voici ma voix.' },
  'de-DE': { nome: 'Alemão', bandeira: '🇩🇪', amostra: 'Hallo! Das ist meine Stimme.' },
  'it-IT': { nome: 'Italiano', bandeira: '🇮🇹', amostra: 'Ciao! Questa è la mia voce.' },
  'ja-JP': { nome: 'Japonês', bandeira: '🇯🇵', amostra: 'こんにちは。これは私の声です。' },
  'ko-KR': { nome: 'Coreano', bandeira: '🇰🇷', amostra: '안녕하세요. 제 목소리입니다.' },
  'zh-CN': { nome: 'Chinês (Mandarim)', bandeira: '🇨🇳', amostra: '你好！这是我的声音。' },
  'ru-RU': { nome: 'Russo', bandeira: '🇷🇺', amostra: 'Привет! Это мой голос.' },
});

/**
 * Idiomas-base (Decisão 22): o Caderno guarda só o idioma-base, e cada lição guarda a
 * variante de `IDIOMAS` em `conteudo.idioma`. A base de uma variante é o código antes do
 * hífen (`en-GB` → `en`).
 */
export const IDIOMAS_BASE = Object.freeze({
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
export const idiomaBase = (codigo) => String(codigo || '').split('-')[0];

/** Variantes de `IDIOMAS` de um idioma-base, na ordem de `IDIOMAS`. */
export const variantesDoIdioma = (base) =>
  Object.keys(IDIOMAS).filter((codigo) => idiomaBase(codigo) === base);

/** O app é voltado ao estudo de inglês: este é o idioma de estudo padrão. */
export const IDIOMA_PADRAO = 'en-US';
export const IDIOMA_INTERFACE_PADRAO = 'pt-BR';
export const IDIOMA_DESTINO_PADRAO = 'pt-BR';
export const IDIOMAS_INTERFACE = Object.freeze({
  'pt-BR': { nome: 'Português', codigo: 'PT' },
  'en-US': { nome: 'English', codigo: 'EN' },
  'es-ES': { nome: 'Español', codigo: 'ES' },
  'fr-FR': { nome: 'Français', codigo: 'FR' },
  'ja-JP': { nome: '日本語', codigo: 'JA' },
  'zh-CN': { nome: '简体中文', codigo: 'ZH' },
  'ru-RU': { nome: 'Русский', codigo: 'RU' },
  'it-IT': { nome: 'Italiano', codigo: 'IT' },
});

/** Bibliotecas carregadas sob demanda (somente quando o recurso é usado). */
export const CDN = Object.freeze({
  // Mesma versão de `devDependencies` (conferida em tests/project.test.js).
  jsPDF: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/4.2.1/jspdf.umd.min.js',
  // O pdf.js fica na 2.16: as versões 4+ exigem Chrome 125+ e Safari 18+ (ver o plano,
  // item S1). Os testes usam o pdfjs-dist 6.x só como leitor de referência.
  pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js',
  pdfjsWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js',
  kokoro: 'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm',
  lame: 'https://cdn.jsdelivr.net/npm/@breezystack/lamejs@1.2.7/+esm',
  fflate: 'https://cdn.jsdelivr.net/npm/fflate@0.8.3/esm/browser.js',
});

/**
 * Integridade (SRI) das bibliotecas carregadas por `<script>`: o navegador recusa o arquivo
 * se a CDN entregar outro conteúdo. O worker do pdf.js e os módulos ES (`import()`) não
 * aceitam `integrity`. O hash do jsPDF é conferido contra o pacote npm em
 * tests/project.test.js; ao trocar a versão de uma biblioteca, trocar o hash junto.
 */
export const CDN_INTEGRIDADE = Object.freeze({
  jsPDF: 'sha384-qovJwSBbRDPP5cEjCp8S0UP66wrvnjaa60XMOGzTNanrThcrGfXfnZkvgY8N1KT3',
  pdfjs: 'sha384-uLiAv4VcjM5H2Jsqzl8EajEaxPugj1CIzQaCjQ8c5//vC+elhxO5pZfXGxoLQi1W',
});

/** Níveis de compreensão usados na criação de textos (com o equivalente no QECR/CEFR). */
export const NIVEIS = Object.freeze({
  iniciante: { nome: 'Iniciante', cefr: 'A1–A2' },
  intermediario: { nome: 'Intermediário', cefr: 'B1–B2' },
  fluente: { nome: 'Fluente', cefr: 'C1–C2' },
});

/** Vozes do Kokoro (inglês) com melhor qualidade, para exportar MP3 grátis. */
export const VOZES_KOKORO = Object.freeze([
  { id: 'af_heart', nome: 'Heart — feminina (EUA)' },
  { id: 'af_bella', nome: 'Bella — feminina (EUA)' },
  { id: 'am_michael', nome: 'Michael — masculina (EUA)' },
  { id: 'am_puck', nome: 'Puck — masculina (EUA)' },
  { id: 'bf_emma', nome: 'Emma — feminina (Reino Unido)' },
  { id: 'bm_george', nome: 'George — masculina (Reino Unido)' },
]);

export function nomeTipo(tipo, { plural = true, maiuscula = false } = {}) {
  const nomes = {
    [TIPOS.PALAVRAS]: ['palavra', 'palavras'],
    [TIPOS.FRASES]: ['frase', 'frases'],
    [TIPOS.TEXTO]: ['texto', 'textos'],
  };
  const [singular, pluralNome] = nomes[tipo] || ['item', 'itens'];
  const nome = plural ? pluralNome : singular;
  return maiuscula ? nome.charAt(0).toUpperCase() + nome.slice(1) : nome;
}
