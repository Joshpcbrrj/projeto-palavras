/**
 * Caderno de Música de teste (E03 1/2): letras em inglês e em coreano no mesmo Caderno, com
 * campos e etiquetas, um poema (Caderno misto) com um campo guardado de outro tipo e uma
 * lição de palavras sem tipo. Usado no modelo, nos arquivos, na recuperação e no exemplo de
 * EPUB do EPUBCheck.
 */
import { TYPES } from '../../js/config.js';
import { appendLesson, createNotebook, validateNotebook } from '../../js/study/notebook.js';

export const MUSIC_TODAY = new Date(2026, 11, 5, 10, 30);

const lyricsEn = {
  titulo: 'Yesterday',
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'en-GB',
    texto:
      'Yesterday, all my troubles seemed so far away.\nNow it looks as though they are here to stay.',
  },
};
const lyricsKo = {
  titulo: 'Spring Day',
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'ko-KR',
    texto: '보고 싶다. 이렇게 말하니까 더 보고 싶다.',
  },
};
const poem = {
  titulo: 'No meio do caminho',
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'pt-BR',
    texto: 'No meio do caminho tinha uma pedra.\nTinha uma pedra no meio do caminho.',
  },
};
const words = {
  titulo: 'Palavras da música',
  conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['trouble', 'yesterday'] },
};

/** O Caderno de Música, validado. */
export function musicNotebook(today = MUSIC_TODAY) {
  let notebook = createNotebook(
    { titulo: 'Minhas músicas', idioma: 'en', tipo: 'musica' },
    lyricsEn,
    { hoje: today }
  );
  for (const lesson of [lyricsKo, poem, words]) {
    notebook = appendLesson(notebook, lesson, { hoje: today });
  }
  const [en, ko, pt, w] = notebook.sessoes;
  return validateNotebook({
    ...notebook,
    sessoes: [
      {
        ...en,
        tipo: 'letra',
        etiquetas: ['violão', 'anos 60'],
        campos: { artista: 'The Beatles', musica: 'Yesterday', album: 'Help!', ano: 1965 },
      },
      {
        ...ko,
        tipo: 'letra',
        etiquetas: ['k-pop'],
        campos: { artista: 'BTS', musica: 'Spring Day', ano: 2017 },
      },
      {
        ...pt,
        tipo: 'poema',
        campos: { autor: 'Carlos Drummond de Andrade', ano: 1928, artista: 'guardado' },
      },
      w,
    ],
  });
}
