/**
 * "Lição" no lugar de "Sessão" nos textos do Caderno (Decisão 10): a palavra antiga de
 * cada idioma, que não pode aparecer, e o cabeçalho esperado da primeira lição.
 */
export const PALAVRA_ANTIGA = {
  'pt-BR': /sess(ão|ões)/i,
  'en-US': /session/i,
  'es-ES': /sesi(ón|ones)/i,
  'fr-FR': /séance|session/i,
  'ja-JP': /セッション/,
  'zh-CN': /学习次数|次学习|学习时段|学习 \d/,
  'ru-RU': /заняти/i,
  'it-IT': /session/i,
};

export const CABECALHO_LICAO_1 = {
  'pt-BR': 'LIÇÃO 1',
  'en-US': 'LESSON 1',
  'es-ES': 'LECCIÓN 1',
  'fr-FR': 'LEÇON 1',
  'ja-JP': 'レッスン 1',
  'zh-CN': '第 1 课',
  'ru-RU': 'УРОК 1',
  'it-IT': 'LEZIONE 1',
};
