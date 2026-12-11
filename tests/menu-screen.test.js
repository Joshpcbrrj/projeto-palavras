import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test } from 'vitest';
import { MenuScreen } from '../js/screens/MenuScreen.js';

let root;

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

describe('entrada do aplicativo', () => {
  test('apresenta os três modos de estudo e a revisão de PDF, sem gerador de textos', () => {
    mountScreen(new MenuScreen(), root);
    expect(root.querySelector('h1').textContent).toBe('O que você quer estudar?');
    expect(root.querySelectorAll('.grade-modos .modo')).toHaveLength(3);
    expect(root.querySelector('a[href="#/texto"]').textContent).toContain('Textos');
    expect(root.querySelector('a[href="#/frases"]').textContent).toContain('Frases');
    expect(root.querySelector('a[href="#/palavras"]').textContent).toContain('Palavras');
    expect(root.querySelector('a[href="#/revisar"]').textContent).toContain(
      'Abrir PDF ou arquivo para estudar/revisar'
    );
    expect(root.querySelector('#criarTema')).toBeNull();
  });
});
