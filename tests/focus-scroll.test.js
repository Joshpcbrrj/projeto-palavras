import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { initFocusScroll } from '../js/ui/focusScroll.js';

const original = Element.prototype.scrollIntoView;
const scroll = vi.fn();
const press = (type, key) =>
  document.body.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));

beforeAll(() => {
  Element.prototype.scrollIntoView = scroll;
  initFocusScroll();
});

afterAll(() => {
  Element.prototype.scrollIntoView = original;
});

beforeEach(() => {
  document.body.innerHTML = '<button>Um</button><textarea></textarea>';
  press('keyup', 'Tab');
  scroll.mockClear();
});

test('o Tab mostra inteiro o controle que recebe o foco', () => {
  press('keydown', 'Tab');
  document.querySelector('button').focus();
  expect(scroll).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
  expect(scroll.mock.contexts[0]).toBe(document.querySelector('button'));
});

test('o foco por clique, por outra tecla ou pelo próprio app não rola a página', () => {
  document.querySelector('button').focus();
  document.activeElement.blur();
  press('keydown', 'Enter');
  document.querySelector('button').focus();
  document.activeElement.blur();
  press('keydown', 'Tab');
  press('keyup', 'Tab');
  document.querySelector('button').focus();
  expect(scroll).not.toHaveBeenCalled();
});

test('a área de texto fica com a rolagem do navegador, que segue o cursor', () => {
  press('keydown', 'Tab');
  document.querySelector('textarea').focus();
  expect(scroll).not.toHaveBeenCalled();
});
