/**
 * "Guardar vocabulário com contexto" da tela Texto: a seleção no leitor, as palavras
 * capturadas com a frase e o destaque delas no texto.
 */

import { $, html, render } from '../../core/dom.js';
import { extractWords } from '../../text/extract.js';
import { ROUTES, navigate } from '../../core/nav.js';

export function getReaderTextSelection(screen) {
  const selection = window.getSelection();
  const box = $('#readerText', screen.root);
  if (!selection?.rangeCount || !box) return null;
  const range = selection.getRangeAt(0);
  if (!box.contains(range.startContainer) || !box.contains(range.endContainer)) return null;

  const findPassage = (node) => {
    const element = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    return element?.closest('[data-passage]');
  };
  const startEl = findPassage(range.startContainer);
  const endEl = findPassage(range.endContainer);
  if (!startEl || !endEl) return null;

  // A tela numera as frases em ordem, e um Range do DOM nunca termina antes de começar.
  const startIndex = Number(startEl.dataset.passage);
  const endIndex = Number(endEl.dataset.passage);

  const countCharacters = (element, node, offset) => {
    const partial = document.createRange();
    partial.selectNodeContents(element);
    partial.setEnd(node, offset);
    return partial.toString().length;
  };
  const start =
    screen.reader.passages[startIndex].inicio +
    countCharacters(startEl, range.startContainer, range.startOffset);
  const end =
    screen.reader.passages[endIndex].inicio +
    countCharacters(endEl, range.endContainer, range.endOffset);
  const text = screen.texto.slice(start, end).trim();
  if (!text || end <= start) return null;
  return { texto: text, indice: startIndex };
}

export function updateVocabularySelection(screen) {
  const selection = window.getSelection();
  if (!selection) return;
  if (selection.isCollapsed || !selection.rangeCount) {
    if (document.activeElement === $('#btnCaptureWord', screen.root)) return;
    screen.vocabularySelection = null;
    $('#btnCaptureWord', screen.root).disabled = true;
    return;
  }

  const area = $('#readerText', screen.root);
  const range = selection.getRangeAt(0);
  const element = (node) => (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement);
  const start = element(range.startContainer)?.closest('.reader__passage');
  const end = element(range.endContainer)?.closest('.reader__passage');
  const selectedText = selection.toString().trim().replace(/\s+/g, ' ');
  const words = extractWords(selectedText, {
    idioma: screen.idioma,
    ignorarComuns: false,
  });

  screen.vocabularySelection =
    area.contains(range.startContainer) &&
    area.contains(range.endContainer) &&
    start &&
    start === end &&
    words.length
      ? { palavra: selectedText, contexto: start.textContent.trim() }
      : null;

  const button = $('#btnCaptureWord', screen.root);
  button.disabled = !screen.vocabularySelection;
  if (!screen.vocabularySelection) {
    $('#vocabCaptureStatus', screen.root).textContent =
      'Selecione uma palavra ou expressão dentro de uma frase.';
  } else {
    $('#vocabCaptureStatus', screen.root).textContent =
      `Pronta para guardar: ${screen.vocabularySelection.palavra}`;
  }
}

export function captureSelectedWord(screen) {
  const selection = screen.vocabularySelection;
  if (!selection) return;
  const duplicate = screen.palavrasCapturadas.some(
    (word) =>
      word.toLocaleLowerCase(screen.idioma) === selection.palavra.toLocaleLowerCase(screen.idioma)
  );
  if (duplicate) {
    screen.captureStatus = `${selection.palavra} já foi capturada.`;
    $('#vocabCaptureStatus', screen.root).textContent = screen.captureStatus;
    return;
  }

  screen.palavrasCapturadas.push(selection.palavra);
  screen.capturedContexts.push(selection.contexto);
  screen.captureStatus = `${selection.palavra} adicionada com a frase de origem.`;
  $('#vocabCaptureStatus', screen.root).textContent = screen.captureStatus;
  screen.vocabularySelection = null;
  screen.updateCaptures();
  screen.highlightVocabulary();
  const study = $('#btnStudyCaptured', screen.root);
  study.hidden = false;
  study.textContent = `Estudar palavras capturadas (${screen.palavrasCapturadas.length})`;
  $('#btnCaptureWord', screen.root).disabled = true;
}

export function updateCaptures(screen) {
  const list = $('#vocabCaptures', screen.root);
  render(
    list,
    html`${screen.palavrasCapturadas.map(
      (word, i) => html`<li class="vocabulary-capture__item">
        <strong data-i18n-ignore>${word}</strong>
        <p class="text-soft text-small" data-i18n-ignore>${screen.capturedContexts[i]}</p>
        <div class="actions">
          <a
            class="btn btn--ghost btn--small"
            href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}"
            target="_blank"
            rel="noopener noreferrer"
          >Dicionário</a>
          <a
            class="btn btn--ghost btn--small"
            href="https://youglish.com/pronounce/${encodeURIComponent(word)}/english"
            target="_blank"
            rel="noopener noreferrer"
          >YouGlish</a>
          <button type="button" class="btn btn--secondary btn--small" data-cloze="${i}">
            Treinar cloze
          </button>
        </div>
      </li>`
    )}`
  );
}

export function highlightVocabulary(screen) {
  const area = $('#readerText', screen.root);
  if (!area || !screen.palavrasCapturadas.length) return;
  const terms = screen.palavrasCapturadas
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const fallback = new RegExp(`(${terms.join('|')})`, 'giu');
  const walker = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement.closest('mark')) nodes.push(walker.currentNode);
  }
  for (const node of nodes) {
    const text = node.nodeValue;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const correspondence of text.matchAll(fallback)) {
      const index = correspondence.index;
      if (index > cursor) fragment.append(text.slice(cursor, index));
      const mark = document.createElement('mark');
      mark.className = 'reader__vocabulary';
      mark.textContent = correspondence[0];
      fragment.append(mark);
      cursor = index + correspondence[0].length;
    }
    if (cursor) {
      if (cursor < text.length) fragment.append(text.slice(cursor));
      node.replaceWith(fragment);
    }
  }
}

/** Bloco "Guardar vocabulário com contexto" do leitor, com o exercício de lacuna. */
export function vocabularyHtml(screen) {
  return html`
    <div class="vocabulary-capture" ${screen.lessonReview ? html`hidden` : ''}>
      <h3 class="section__title">Guardar vocabulário com contexto</h3>
      <p class="text-soft">
        Selecione uma palavra ou expressão em uma frase. O contexto será incluído no estudo e
        no PDF.
      </p>
      <div class="actions">
        <button type="button" class="btn btn--secondary" id="btnCaptureWord" disabled>
          ➕ Adicionar seleção
        </button>
        <button
          type="button"
          class="btn btn--primary"
          id="btnStudyCaptured"
          ${screen.palavrasCapturadas.length ? '' : html`hidden`}
        >
          Estudar palavras capturadas (${screen.palavrasCapturadas.length})
        </button>
      </div>
      <p class="field__help" id="vocabCaptureStatus" aria-live="polite">
        ${screen.captureStatus}
      </p>
      <ol class="item-list" id="vocabCaptures">
        ${screen.palavrasCapturadas.map(
          (word, i) => html`<li class="vocabulary-capture__item">
            <strong data-i18n-ignore>${word}</strong>
            <p class="text-soft text-small" data-i18n-ignore>${screen.capturedContexts[i]}</p>
            <div class="actions">
              <a
                class="btn btn--ghost btn--small"
                href="https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word)}"
                target="_blank"
                rel="noopener noreferrer"
              >Dicionário</a>
              <a
                class="btn btn--ghost btn--small"
                href="https://youglish.com/pronounce/${encodeURIComponent(word)}/english"
                target="_blank"
                rel="noopener noreferrer"
              >YouGlish</a>
              <button type="button" class="btn btn--secondary btn--small" data-cloze="${i}">
                Treinar cloze
              </button>
            </div>
          </li>`
        )}
      </ol>
      <div class="cloze-practice" id="clozePractice" hidden>
        <h4 class="section__title">Complete a lacuna</h4>
        <p id="clozeSentence" class="cloze-practice__sentence" data-i18n-ignore></p>
        <div class="field">
          <label class="field__label" for="clozeAnswer">Sua resposta</label>
          <input id="clozeAnswer" class="input" autocomplete="off" />
        </div>
        <div class="actions">
          <button type="button" class="btn btn--ghost" id="clozeListen">🔊 Ouvir frase</button>
          <button type="button" class="btn btn--secondary" id="clozeCheck">Verificar</button>
          <button type="button" class="btn btn--ghost" id="clozeReveal">Revelar resposta</button>
          <button type="button" class="btn btn--ghost" id="clozeClose">Fechar exercício</button>
        </div>
        <p id="clozeFeedback" aria-live="polite"></p>
      </div>
    </div>
  `;
}

/** Liga o bloco do vocabulário: capturar, treinar a lacuna e estudar as palavras capturadas. */
export function bindVocabulary(screen) {
  const r = screen.root;
  $('#btnCaptureWord', r).addEventListener('click', () => screen.captureSelectedWord());
  $('#vocabCaptures', r).addEventListener('click', (e) => {
    const button = e.target.closest('[data-cloze]');
    if (button) screen.openCloze(Number(button.dataset.cloze));
  });
  $('#clozeListen', r).addEventListener('click', () => screen.listenCloze());
  $('#clozeCheck', r).addEventListener('click', () => screen.checkCloze());
  $('#clozeReveal', r).addEventListener('click', () => screen.revealCloze());
  $('#clozeClose', r).addEventListener('click', () => screen.closeCloze());
  $('#btnStudyCaptured', r).addEventListener('click', () => {
    navigate(ROUTES.WORDS, {
      itens: [...screen.palavrasCapturadas],
      contextos: [...screen.capturedContexts],
      idioma: screen.idioma,
      texto: screen.texto,
    });
  });
}
