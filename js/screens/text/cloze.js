/**
 * Exercício de lacuna (cloze) da tela Texto: com uma palavra capturada ou com a frase atual.
 */

import { $ } from '../../core/dom.js';
import { speaker } from '../../audio/index.js';
import { extractWords } from '../../text/extract.js';
import { toast } from '../../ui/toast.js';

export function openCloze(screen, index) {
  if (index < 0 || index >= screen.palavrasCapturadas.length) return;
  const word = screen.palavrasCapturadas[index];
  const context = screen.capturedContexts[index];
  screen.prepareCloze(context, word);
}

export function openSentenceCloze(screen, index) {
  const sentence = screen.reader.passages[index]?.texto;
  if (!sentence) {
    toast.aviso('Selecione uma frase válida para treinar.');
    return;
  }
  const mainWords = extractWords(sentence, {
    idioma: screen.idioma,
    ignorarComuns: true,
  });
  const words = mainWords.length
    ? mainWords
    : extractWords(sentence, { idioma: screen.idioma, ignorarComuns: false });
  if (!words.length) {
    toast.aviso('Não há uma palavra adequada nesta frase para criar a lacuna.');
    return;
  }
  const answer = words[Math.floor(Math.random() * words.length)];
  screen.prepareCloze(sentence, answer, index);
}

export function prepareCloze(screen, sentence, answer, hiddenIndex = null) {
  if (screen.hiddenClozeIndex !== null) {
    const previous = $(`[data-passage="${screen.hiddenClozeIndex}"]`, screen.root);
    previous?.classList.remove('reader__passage--cloze-hidden');
    previous?.removeAttribute('aria-hidden');
    screen.hiddenClozeIndex = null;
  }
  const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const fallback = new RegExp(
    `(^|[^\\p{L}\\p{N}])${escapeRegex(answer)}(?=$|[^\\p{L}\\p{N}])`,
    'iu'
  );
  const sentenceWithGap = sentence.replace(fallback, (_, prefix) => `${prefix}＿＿＿`);
  if (sentenceWithGap === sentence) {
    toast.aviso('Não foi possível ocultar a palavra selecionada nesta frase.');
    return;
  }
  screen.clozeSession = { frase: sentence, answer };
  screen.hiddenClozeIndex = hiddenIndex;
  if (hiddenIndex !== null) {
    const passage = $(`[data-passage="${hiddenIndex}"]`, screen.root);
    passage?.classList.add('reader__passage--cloze-hidden');
    passage?.setAttribute('aria-hidden', 'true');
  }
  $('#clozeSentence', screen.root).textContent = sentenceWithGap;
  $('#clozeAnswer', screen.root).value = '';
  $('#clozeFeedback', screen.root).textContent = '';
  $('#clozePractice', screen.root).hidden = false;
  $('#clozeAnswer', screen.root).focus();
}

export async function listenCloze(screen) {
  if (!screen.clozeSession) return;
  const speech = speaker.speak(screen.clozeSession.frase, {
    idioma: screen.idioma,
  });
  const turn = speaker.turn;
  const success = await speech;
  // Sair da aba ou da tela, ou começar outra fala, interrompe a frase: não é falha.
  if (success === false && speaker.turn === turn)
    toast.aviso('Não foi possível reproduzir a frase neste dispositivo.');
}

export function checkCloze(screen) {
  if (!screen.clozeSession) return;
  const clear = (value) =>
    value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase(screen.idioma)
      .trim();
  const answer = clear($('#clozeAnswer', screen.root).value);
  const expected = clear(screen.clozeSession.answer);
  $('#clozeFeedback', screen.root).textContent =
    answer === expected
      ? 'Correto!'
      : answer
        ? 'Ainda não. Tente de novo ou revele a resposta.'
        : 'Digite uma resposta antes de verificar.';
}

export function revealCloze(screen) {
  if (!screen.clozeSession) return;
  $('#clozeFeedback', screen.root).textContent = `Resposta: ${screen.clozeSession.answer}`;
}

export function closeCloze(screen) {
  if (screen.hiddenClozeIndex !== null) {
    const passage = $(`[data-passage="${screen.hiddenClozeIndex}"]`, screen.root);
    passage?.classList.remove('reader__passage--cloze-hidden');
    passage?.removeAttribute('aria-hidden');
  }
  screen.clozeSession = null;
  screen.hiddenClozeIndex = null;
  $('#clozePractice', screen.root).hidden = true;
  $('#btnClozeSentence', screen.root).focus();
}
