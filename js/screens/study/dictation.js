/**
 * Modo ditado da tela de estudo: comparar, revelar e mostrar a comparação palavra a palavra.
 */

import { $ } from '../../core/dom.js';
import { compareDictation } from '../../study/dictation-compare.js';
import { toast } from '../../ui/toast.js';

export function checkDictation(screen) {
  if (screen.dictationSolved) return;
  const answer = $('#dictationAnswer', screen.root).value.trim();
  if (!answer) {
    toast.aviso('Digite o que você ouviu antes de comparar.');
    return;
  }
  screen.dictationSolved = true;
  screen.setPendingChanges(true);
  screen.showDictationComparison(answer);
  $('#btnNext', screen.root).disabled = false;
}

export function revealDictation(screen) {
  if (screen.dictationSolved) return;
  screen.dictationSolved = true;
  screen.setPendingChanges(true);
  screen.showDictationComparison($('#dictationAnswer', screen.root).value.trim(), true);
  $('#btnNext', screen.root).disabled = false;
}

export function showDictationComparison(screen, answer, revealed = false) {
  const expected = screen.sessao.currentItem;
  const { expectedWords, typedWords, expectedStates, typedStates, correct, missing, incorrect } =
    compareDictation(expected, answer, screen.config.idioma);
  const result = $('#dictationFeedback', screen.root);
  result.replaceChildren();

  const addLine = (label, words, states) => {
    const line = document.createElement('p');
    line.className = 'dictation-practice__line';
    const title = document.createElement('strong');
    title.textContent = `${label}: `;
    line.append(title);
    if (!words.length) {
      line.append(document.createTextNode('—'));
    } else {
      words.forEach((word, index) => {
        if (index) line.append(document.createTextNode(' '));
        const passage = document.createElement('span');
        passage.className = `dictation-practice__word dictation-practice__word--${states[index]}`;
        passage.dataset.i18nIgnore = '';
        passage.textContent = word;
        line.append(passage);
      });
    }
    result.append(line);
  };

  addLine('Original', expectedWords, expectedStates);
  addLine('Sua resposta', typedWords, typedStates);
  const summary = document.createElement('p');
  summary.textContent = revealed
    ? 'Resposta revelada.'
    : `Corretas: ${correct} · Ausentes: ${missing} · Incorretas: ${incorrect}`;
  result.append(summary);
  screen.recordAnswer(!revealed && missing === 0 && incorrect === 0);
}
