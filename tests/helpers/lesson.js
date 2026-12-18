/**
 * "Conteúdo" no lugar de "Lição" (Decisão 80), que já tinha substituído "Sessão" (Decisão 10)
 * nos textos do Caderno: as palavras antigas de cada idioma, que não podem aparecer, e o
 * cabeçalho esperado do primeiro conteúdo.
 */
export const OLD_WORD = {
  'pt-BR': /sess(ão|ões)|liç(ão|ões)/i,
  'en-US': /session|lesson/i,
  'es-ES': /sesi(ón|ones)|lecci(ón|ones)/i,
  'fr-FR': /séance|session|leçon/i,
  'ja-JP': /セッション|レッスン/,
  'zh-CN': /学习次数|次学习|学习时段|学习 \d|课/,
  'ru-RU': /заняти|урок/i,
  'it-IT': /session|lezion/i,
};

export const LESSON_1_HEADER = {
  'pt-BR': 'CONTEÚDO 1',
  'en-US': 'ENTRY 1',
  'es-ES': 'CONTENIDO 1',
  'fr-FR': 'CONTENU 1',
  'ja-JP': 'コンテンツ 1',
  'zh-CN': '内容 1',
  'ru-RU': 'ЗАПИСЬ 1',
  'it-IT': 'CONTENUTO 1',
};
