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

let raiz;
let vozOriginal;

beforeEach(() => {
  settings._resetar();
  vozOriginal = voices.vozes;
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  voices.vozes = vozOriginal;
  settings._resetar();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('componentes reutilizáveis', () => {
  test('conecta seletor de voz, preferência, aviso e teste de pronúncia', async () => {
    raiz.innerHTML = String(voiceSelect({ id: 'voice' }));
    const natural = {
      name: 'Aria Natural',
      lang: 'en-US',
      voiceURI: 'aria-en',
    };
    const listar = vi.spyOn(voices, 'listar').mockReturnValue([natural]);
    vi.spyOn(voices, 'carregar').mockResolvedValue([natural]);
    vi.spyOn(voices, 'aoMudar').mockReturnValue(() => {});
    vi.spyOn(speaker, 'disponivel', 'get').mockReturnValue(true);
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    voices.vozes = [natural];

    const seletor = bindVoiceSelect(
      raiz,
      'voice',
      () => 'en-US',
      () => 0.8
    );
    expect(raiz.querySelector('#voiceAviso').textContent).toContain('mais naturais');
    expect(raiz.querySelector('#voice option[value="aria-en"]').textContent).toContain(
      'Aria Natural'
    );

    raiz.querySelector('#voice').value = 'aria-en';
    raiz.querySelector('#voice').dispatchEvent(new Event('change'));
    expect(settings.getVoz('en-US')).toBe('aria-en');
    raiz.querySelector('#voiceTestar').click();
    expect(falar).toHaveBeenCalledWith('Hello! This is my voice.', {
      idioma: 'en-US',
      velocidade: 0.8,
    });

    listar.mockReturnValue([]);
    seletor.atualizar();
    expect(raiz.querySelector('#voiceAviso').textContent).toContain('Nenhuma voz de Inglês');
    seletor.destruir();
  });

  test('exibe mensagens diferentes para voz indisponível, carregamento e voz sem qualidade alta', () => {
    raiz.innerHTML = String(voiceSelect({ id: 'voice' }));
    const listar = vi.spyOn(voices, 'listar').mockReturnValue([]);
    vi.spyOn(voices, 'carregar').mockResolvedValue([]);
    vi.spyOn(voices, 'aoMudar').mockReturnValue(() => {});
    const disponivel = vi.spyOn(speaker, 'disponivel', 'get').mockReturnValue(false);
    let seletor = bindVoiceSelect(raiz, 'voice', () => 'fr-FR');
    expect(raiz.querySelector('#voiceAviso').textContent).toContain('não oferece síntese');
    seletor.destruir();

    disponivel.mockReturnValue(true);
    seletor = bindVoiceSelect(raiz, 'voice', () => 'fr-FR');
    expect(raiz.querySelector('#voiceAviso').textContent).toContain('Carregando vozes');
    const plain = { name: 'Plain voice', lang: 'fr-FR', voiceURI: 'plain' };
    voices.vozes = [plain];
    listar.mockReturnValue([plain]);
    seletor.atualizar();
    expect(raiz.querySelector('#voiceAviso').textContent).toContain('Dica: no Edge');
    seletor.destruir();
  });

  test('limita velocidade, conecta opções segmentadas e mantém valores acessíveis', () => {
    raiz.innerHTML = `
      ${String(speedControl({ id: 'speed', valor: 1 }))}
      ${String(
        segmented({
          nome: 'repeat',
          rotulo: 'Repetir',
          valor: 2,
          opcoes: [
            { valor: 1, rotulo: '1x' },
            { valor: 2, rotulo: '2x' },
          ],
        })
      )}
    `;
    const mudancas = [];
    bindSpeed(raiz, 'speed', (valor) => mudancas.push(valor));
    const faixa = raiz.querySelector('#speed');
    faixa.value = '0.5';
    raiz.querySelector('[data-velocidade="-"]').click();
    expect(faixa.value).toBe('0.5');
    faixa.value = '1.5';
    raiz.querySelector('[data-velocidade="+"]').click();
    expect(faixa.value).toBe('1.5');
    expect(mudancas).toEqual([0.5, 1.5]);
    expect(segmentedValue(raiz, 'repeat')).toBe('2');
    expect(segmentedValue(raiz, 'ausente')).toBeUndefined();
  });

  test('renderiza opções de revisão, selos e estado vazio sem descrição', () => {
    raiz.innerHTML = String(reviewSelect({ id: 'review', etapaSugerida: 20 }));
    expect(raiz.querySelector('#review').value).toBe('60');
    expect(raiz.querySelector('#review option:checked').textContent).toContain('recomendado');
    raiz.innerHTML = String(reviewBadge({ situacao: 'atrasada', texto: 'Revisar agora' }));
    expect(raiz.querySelector('.selo').classList.contains('selo--perigo')).toBe(true);
    raiz.innerHTML = String(emptyState({ icone: '📄', titulo: 'Vazio' }));
    expect(raiz.querySelector('.vazio__texto')).toBeNull();
  });
});
