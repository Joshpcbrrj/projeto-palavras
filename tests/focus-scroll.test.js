import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { initFocusScroll, keepFocusInPlace } from '../js/ui/focusScroll.js';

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

/** Muda a página com o botão em foco: `tops` são as posições dele antes e depois. */
function changePage(tops, change = () => {}) {
  const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
  const button = document.querySelector('button');
  button.getBoundingClientRect = () => ({ top: tops.shift() });
  button.focus();
  keepFocusInPlace(change);
  const calls = [...scrollBy.mock.calls];
  scrollBy.mockRestore();
  return calls;
}

test('quando algo entra acima, a página rola o quanto o controle em foco desceu', () => {
  expect(changePage([500, 745])).toEqual([[{ top: 245, behavior: 'instant' }]]);
});

test('sem deslocamento, ou se o controle em foco saiu da página, nada rola', () => {
  expect(changePage([500, 500])).toEqual([]);
  expect(changePage([500, 0], () => document.querySelector('button').remove())).toEqual([]);
});
