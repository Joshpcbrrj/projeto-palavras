/**
 * Pronúncia dos itens e escuta ativa (com o shadowing) da tela de estudo.
 */

import { LANGUAGES } from '../../config.js';
import { $ } from '../../core/dom.js';
import { wait } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import { markedItems, listeningMarkValue } from '../../study/study-result.js';
import { toast } from '../../ui/toast.js';

export async function pronounce(screen, item, signal) {
  const c = screen.config;
  for (let i = 0; i < c.repeticoes; i++) {
    if (signal?.aborted) return false;
    const spoke = await speaker.speak(item, {
      idioma: c.idioma,
      velocidade: c.velocidade,
      signal,
    });
    if (spoke === null) {
      if (signal && !signal.aborted && !screen.activeListening && !speaker.choice)
        screen.sessao.pause();
      return false;
    }
    if (!spoke) {
      if (!signal?.aborted && !screen.voiceNoticeShown) {
        screen.voiceNoticeShown = true;
        toast.aviso('Não há uma voz compatível com este idioma neste dispositivo.');
      }
      return false;
    }
    if (i < c.repeticoes - 1 && !(await wait(c.repetitionPauseMs, signal))) return false;
  }
  return true;
}

export async function listenActiveSentence(screen) {
  if (!screen.activeListening || !screen.sessao) return;
  const button = $('#btnListen', screen.root);
  button.disabled = true;
  screen.listeningControl?.abort();
  const control = new AbortController();
  screen.listeningControl = control;
  try {
    speaker.unlock();
    const heard = await screen.pronounce(screen.sessao.currentItem, control.signal);
    if (!button.isConnected || control.signal.aborted) return;
    screen.listeningReadyToReveal = true;
    $('#btnReveal', screen.root).disabled = false;
    $('#activeListeningStatus', screen.root).textContent = heard
      ? screen.shadowingListening
        ? 'Áudio concluído. Repita em voz alta ou revele a frase quando quiser.'
        : 'Áudio concluído. Revele a frase quando quiser.'
      : 'Não foi possível reproduzir o áudio. Você pode revelar a frase ou verificar a voz selecionada.';
  } catch (error) {
    if (!control.signal.aborted) {
      toast.erro(`Não foi possível reproduzir a frase: ${error.message}`);
    }
  } finally {
    if (button.isConnected) {
      button.disabled = false;
      if (screen.listeningReadyToReveal) {
        button.textContent = `🔁 Ouvir novamente ${LANGUAGES[screen.config.idioma]?.flag || ''}`;
      }
    }
    if (screen.listeningControl === control) screen.listeningControl = null;
  }
}

export function markListening(screen, mark) {
  if (!screen.activeListening || !screen.listeningRevealed || !screen.sessao) return;
  screen.marcacoesEscuta.set(screen.sessao.indice, listeningMarkValue(mark));
  screen.setPendingChanges(true);
  screen.sessao.proximo();
}

export function listeningMarkedItems(screen, mark) {
  if (!screen.sessao) return [];
  return markedItems(screen.sessao.itens, screen.marcacoesEscuta, mark);
}
