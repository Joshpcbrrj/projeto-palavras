import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  bindVoiceSelect,
  bindSpeed,
  speedControl,
  emptyState,
  reviewSelect,
  voiceSelect,
  segmented,
  reviewBadge,
  segmentedValue,
} from '../js/ui/components.js';
import { settings } from '../js/services/settings.js';
import { speaker, voices } from '../js/audio/index.js';

let root;
let originalVoice;

beforeEach(() => {
  settings._reset();
  originalVoice = voices.vozes;
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  voices.vozes = originalVoice;
  settings._reset();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('componentes reutilizáveis', () => {
  test('conecta seletor de voz, preferência, aviso e teste de pronúncia', async () => {
    root.innerHTML = String(voiceSelect({ id: 'voice' }));
    const natural = {
      name: 'Aria Natural',
      lang: 'en-US',
      voiceURI: 'aria-en',
    };
    const list = vi.spyOn(voices, 'list').mockReturnValue([natural]);
    vi.spyOn(voices, 'carregar').mockResolvedValue([natural]);
    vi.spyOn(voices, 'onChange').mockReturnValue(() => {});
    vi.spyOn(speaker, 'available', 'get').mockReturnValue(true);
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    voices.vozes = [natural];

    const selector = bindVoiceSelect(
      root,
      'voice',
      () => 'en-US',
      () => 0.8
    );
    expect(root.querySelector('#voiceNotice').textContent).toContain('mais naturais');
    expect(root.querySelector('#voice option[value="aria-en"]').textContent).toContain(
      'Aria Natural'
    );

    root.querySelector('#voice').value = 'aria-en';
    root.querySelector('#voice').dispatchEvent(new Event('change'));
    expect(settings.getVoice('en-US')).toBe('aria-en');
    root.querySelector('#voiceTest').click();
    expect(speak).toHaveBeenCalledWith('Hello! This is my voice.', {
      idioma: 'en-US',
      velocidade: 0.8,
    });

    list.mockReturnValue([]);
    selector.update();
    expect(root.querySelector('#voiceNotice').textContent).toContain('Nenhuma voz de Inglês');
    selector.destroy();
  });

  test('exibe mensagens diferentes para voz indisponível, carregamento e voz sem qualidade alta', () => {
    root.innerHTML = String(voiceSelect({ id: 'voice' }));
    const list = vi.spyOn(voices, 'list').mockReturnValue([]);
    vi.spyOn(voices, 'carregar').mockResolvedValue([]);
    vi.spyOn(voices, 'onChange').mockReturnValue(() => {});
    const available = vi.spyOn(speaker, 'available', 'get').mockReturnValue(false);
    let selector = bindVoiceSelect(root, 'voice', () => 'fr-FR');
    expect(root.querySelector('#voiceNotice').textContent).toContain('não oferece síntese');
    selector.destroy();

    available.mockReturnValue(true);
    const settled = vi.spyOn(voices, 'settled', 'get').mockReturnValue(false);
    selector = bindVoiceSelect(root, 'voice', () => 'fr-FR');
    expect(root.querySelector('#voiceNotice').textContent).toContain('Carregando vozes');
    // Achado do Prompt 18: terminada a espera sem nenhuma voz, deixa de dizer "Carregando".
    settled.mockReturnValue(true);
    selector.update();
    const notice = root.querySelector('#voiceNotice');
    // Curto e sem destaque: o aviso completo fica em `voiceStatusBox`.
    expect(notice.textContent).toBe('Nenhuma voz de Francês neste dispositivo.');
    expect(notice.classList.contains('field__help--notice')).toBe(false);
    const plain = { name: 'Plain voice', lang: 'fr-FR', voiceURI: 'plain' };
    voices.vozes = [plain];
    list.mockReturnValue([plain]);
    selector.update();
    expect(root.querySelector('#voiceNotice').textContent).toContain('Dica: no Edge');
    selector.destroy();
  });

  test('limita velocidade, conecta opções segmentadas e mantém valores acessíveis', () => {
    root.innerHTML = `
      ${String(speedControl({ id: 'speed', value: 1 }))}
      ${String(
        segmented({
          nome: 'repeat',
          label: 'Repetir',
          value: 2,
          options: [
            { value: 1, label: '1x' },
            { value: 2, label: '2x' },
          ],
        })
      )}
    `;
    const changes = [];
    bindSpeed(root, 'speed', (value) => changes.push(value));
    const track = root.querySelector('#speed');
    track.value = '0.5';
    root.querySelector('[data-speed="-"]').click();
    expect(track.value).toBe('0.5');
    track.value = '1.5';
    root.querySelector('[data-speed="+"]').click();
    expect(track.value).toBe('1.5');
    expect(changes).toEqual([0.5, 1.5]);
    expect(segmentedValue(root, 'repeat')).toBe('2');
    expect(segmentedValue(root, 'ausente')).toBeUndefined();
  });

  test('renderiza opções de revisão, selos e estado vazio sem descrição', () => {
    root.innerHTML = String(reviewSelect({ id: 'review', suggestedStep: 20 }));
    expect(root.querySelector('#review').value).toBe('60');
    expect(root.querySelector('#review option:checked').textContent).toContain('recomendado');
    root.innerHTML = String(reviewBadge({ state: 'atrasada', texto: 'Revisar agora' }));
    expect(root.querySelector('.badge').classList.contains('badge--danger')).toBe(true);
    root.innerHTML = String(emptyState({ icon: '📄', titulo: 'Vazio' }));
    expect(root.querySelector('.empty__text')).toBeNull();
  });
});

describe('caminho de volta para Idiomas (E13)', () => {
  test('as telas dos três modos voltam para a subpágina Idiomas', async () => {
    const { languagesBackLink } = await import('../js/ui/components.js');
    const { render } = await import('../js/core/dom.js');
    const host = document.createElement('div');
    render(host, languagesBackLink());
    const link = host.querySelector('a');
    expect(link.getAttribute('href')).toBe('#/idiomas');
    expect(link.textContent.replace(/\s+/g, ' ').trim()).toBe('← Idiomas');
    expect(link.querySelector('[aria-hidden="true"]').textContent).toBe('←');
  });
});
