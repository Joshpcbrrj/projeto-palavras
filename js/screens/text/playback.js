/**
 * Estado da leitura em voz alta da tela Texto: a frase atual, o texto no shadowing e o fim
 * da leitura (que agenda a próxima revisão).
 */

import { $ } from '../../core/dom.js';
import { formatDateBR } from '../../core/utils.js';
import { READER_STATES } from '../../audio/reader.js';
import { nextReview } from '../../contracts/package.js';
import { toast } from '../../ui/toast.js';

export function onReaderChange(screen, { state, indice: index, total, temporarySpeed }) {
  const r = screen.root;
  if (!r || screen.modo !== 'ouvir') return;
  const button = $('#btnPlay', r);
  if (!button) return;

  r.querySelectorAll('.reader__passage--current').forEach((el) =>
    el.classList.remove('reader__passage--current')
  );
  const current = r.querySelector(`[data-passage="${index}"]`);
  if (current && state !== READER_STATES.STOPPED) {
    current.classList.add('reader__passage--current');
    const box = $('#readerText', r);
    const top = current.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 40) {
      box.scrollTo({ top: Math.max(0, top - box.clientHeight / 3), behavior: 'smooth' });
    }
  }
  r.querySelectorAll('[data-passage-translation]').forEach((el) => {
    const active =
      Number(el.dataset.passageTranslation) === index && state !== READER_STATES.STOPPED;
    el.classList.toggle('reader__translation--current', active);
    if (active) el.setAttribute('aria-current', 'true');
    else el.removeAttribute('aria-current');
  });

  const playing = state === READER_STATES.PLAYING;
  if (index >= 0) {
    const activePassage = r.querySelector(`[data-passage="${index}"]`);
    activePassage?.setAttribute('aria-current', 'true');
    r.querySelectorAll('[data-passage]').forEach((passage) => {
      if (passage !== activePassage) passage.removeAttribute('aria-current');
    });
    const marked = screen.marcacoesTexto.has(index);
    // O modo ouvir (único que chega aqui) sempre tem o botão de marcar a frase.
    const reviewButton = $('#btnMarkPassage', r);
    reviewButton.disabled = index >= total;
    reviewButton.setAttribute('aria-pressed', String(marked));
    reviewButton.textContent = marked
      ? 'Remover marcação para revisar'
      : 'Marcar frase para revisar';
  }
  if (screen.shadowingMode && screen.shadowingIndex !== index) {
    screen.shadowingIndex = index;
    screen.textRevealed = false;
  }
  screen.updateTextVisibility();
  button.textContent = playing ? '⏸' : '▶';
  button.setAttribute('aria-label', playing ? 'Pausar' : 'Ouvir');
  $('#readerPosition', r).textContent = `Frase ${Math.min(index + 1, total || 1)} de ${total}`;
  $('#readerBar', r).style.width = total
    ? `${((state === READER_STATES.FINISHED ? total : index) / total) * 100}%`
    : '0';

  const badge = $('#readerState', r);
  if ($('#readerLoopStatus', r) && screen.reader.loopAB) {
    $('#readerLoopStatus', r).textContent =
      `Repetindo frases ${screen.reader.loopAB.inicio + 1}–${screen.reader.loopAB.fim + 1}. Use Escape ou desative para sair.`;
  }
  const labels = {
    [READER_STATES.STOPPED]: ['Pronto para ouvir', 'badge--neutral'],
    [READER_STATES.PLAYING]: ['Lendo…', 'badge--success'],
    [READER_STATES.PAUSED]: ['Pausado', 'badge--notice'],
    [READER_STATES.FINISHED]: ['Leitura concluída', 'badge--success'],
    [READER_STATES.ERROR]: ['Não foi possível reproduzir o áudio', 'badge--danger'],
  };
  const [text, className] = labels[state];
  badge.textContent = temporarySpeed ? `Escada · ${temporarySpeed}×` : text;
  badge.className = `badge ${className}`;

  if (state === READER_STATES.FINISHED) screen.onReadingFinish();
  if (state === READER_STATES.ERROR) {
    toast.erro(
      'O navegador não conseguiu reproduzir a voz. Verifique se há vozes instaladas para este idioma.'
    );
  }
}

export function updateTextVisibility(screen) {
  const text = $('#readerText', screen.root);
  const button = $('#btnRevealText', screen.root);
  if (!text || !button) return;
  const hidden = screen.shadowingMode && !screen.textRevealed;
  text.classList.toggle('reader__text--hidden', hidden);
  button.hidden = !screen.shadowingMode;
  button.textContent = screen.textRevealed ? 'Ocultar texto' : 'Mostrar texto';
}

export function onReadingFinish(screen) {
  if (screen.material?.revisao && !screen.advancedReview) {
    screen.advancedReview = true;
    screen.material = { ...screen.material, revisao: nextReview(screen.material.revisao) };
    screen.setPendingChanges(true);
    toast.sucesso(
      `Leitura concluída. Ao baixar um novo PDF, a próxima revisão será ${formatDateBR(screen.material.revisao.revisarEm)}.`
    );
  }
}
