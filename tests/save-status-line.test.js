/**
 * A linha de estado do salvamento (Estabilização 11): o `role="status"` desde o desenho, a troca
 * só quando o estado muda (para não repetir o anúncio) e a linha vazia sem estado.
 */
import { describe, expect, test } from 'vitest';
import { SAVE_STATES, saveStatus } from '../js/study/save-status.js';
import { saveStatusHtml, showSaveStatus } from '../js/ui/saveStatus.js';

const mount = (status) => {
  const div = document.createElement('div');
  div.innerHTML = String(saveStatusHtml(status));
  return div.firstElementChild;
};

describe('linha de estado', () => {
  test('vazia: role="status", sem texto, e o CSS a esconde', () => {
    const line = mount();
    expect(line.getAttribute('role')).toBe('status');
    expect(line.innerHTML).toBe('');
    expect(line.className).toBe('save-status');
  });

  test('o ícone fica fora do texto lido; o detalhe vem embaixo', () => {
    const line = mount(saveStatus(SAVE_STATES.PENDING));
    expect(line.className).toBe('save-status save-status--pending');
    expect(line.querySelector('.save-status__icon').getAttribute('aria-hidden')).toBe('true');
    expect(line.querySelector('strong').textContent).toBe('Alterações ainda não guardadas.');
    expect(line.querySelector('small')).not.toBeNull();
    expect(mount(saveStatus(SAVE_STATES.PREPARING)).querySelector('small')).toBeNull();
  });

  test('o mesmo estado não mexe no DOM; outro troca; null esvazia', () => {
    const line = mount(saveStatus(SAVE_STATES.PENDING));
    const strong = line.querySelector('strong');
    showSaveStatus(line, saveStatus(SAVE_STATES.PENDING));
    expect(line.querySelector('strong')).toBe(strong);
    showSaveStatus(line, saveStatus(SAVE_STATES.PREPARING));
    expect(line.dataset.saveState).toBe('preparing');
    expect(line.className).toBe('save-status save-status--preparing');
    showSaveStatus(line, null);
    expect(line.innerHTML).toBe('');
    expect(line.dataset.saveState).toBe('');
  });

  test('sem a linha (a tela saiu), nada acontece', () => {
    expect(() => showSaveStatus(null, saveStatus(SAVE_STATES.CLEAN))).not.toThrow();
  });
});
