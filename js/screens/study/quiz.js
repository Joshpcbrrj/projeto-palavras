/**
 * Quiz de reconhecimento da tela de estudo: a pergunta, as opções e a resposta.
 */

import { $, html, render } from '../../core/dom.js';

export function quizQuestion(screen, item) {
  if (screen.quizDirection === 'palavra-significado') {
    return `Qual é o significado de ${item.toLocaleUpperCase(screen.config.idioma)}?`;
  }
  return `Qual palavra corresponde a “${screen.meaningsByItem.get(item)}”?`;
}

export function renderQuizOptions(screen) {
  const options = $('#quizOptions', screen.root);
  if (!options) return;
  render(
    options,
    html`${screen.quizOptions.map(
      (option, index) => html`
        <button type="button" class="btn btn--secondary" data-quiz-option="${index}" data-i18n-ignore>
          ${option.label}
        </button>
      `
    )}`
  );
}

export function answerQuiz(screen, index) {
  if (screen.quizSolved) return;
  const selected = screen.quizOptions[index];
  if (!selected) return;
  screen.quizSolved = true;
  screen.recordAnswer(selected.correta);
  screen.setPendingChanges(true);
  const buttons = $('#quizOptions', screen.root).querySelectorAll('[data-quiz-option]');
  buttons.forEach((button, i) => {
    button.disabled = true;
    if (screen.quizOptions[i].correta) button.classList.add('quiz-practice__correct');
    else if (i === index) button.classList.add('quiz-practice__incorrect');
  });
  $('#quizFeedback', screen.root).textContent = selected.correta
    ? 'Correto!'
    : `Resposta correta: ${screen.quizOptions.find((option) => option.correta).label}`;
  $('#btnNext', screen.root).disabled = false;
}
