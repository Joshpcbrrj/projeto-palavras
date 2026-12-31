import { afterEach, beforeEach, expect, test } from 'vitest';
import { setNavigator } from '../js/core/nav.js';
import { finishReturn, openInViewer, pendingDraft, withDraft } from '../js/ui/fileViewerLink.js';

let navigations;
beforeEach(() => {
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
  document.body.innerHTML = '<button id="a">a</button>';
});
afterEach(() => finishReturn('', document.body));

test('abre o arquivo na rota do visualizador, com a tela de origem', () => {
  const file = new File(['x'], 'a.txt');
  openInViewer({ file, route: 'palavras' });
  expect(navigations).toEqual([{ route: 'arquivo', params: { file, from: 'palavras' } }]);
});

test('a volta devolve o rascunho e o foco a quem abriu, uma vez só', () => {
  openInViewer({ route: 'texto', focus: '#a', draft: { texto: 'oi', pending: true } });
  finishReturn('arquivo', document.body);
  expect(pendingDraft()).toBe(true);
  expect(withDraft('texto', {})).toEqual({ draft: { texto: 'oi', pending: true } });
  expect(withDraft('frases', { itens: ['a'] })).toEqual({ itens: ['a'] });
  finishReturn('texto', document.body);
  expect(document.activeElement.id).toBe('a');
  expect(pendingDraft()).toBe(false);
  expect(withDraft('texto', {})).toEqual({});
});

test('o rascunho entregue pelo visualizador vale mais; ir a outra tela descarta o guardado', () => {
  openInViewer({ route: 'texto', focus: '#a', draft: { texto: 'oi' } });
  expect(withDraft('texto', { draft: { texto: 'novo' } })).toEqual({ draft: { texto: 'novo' } });
  finishReturn('', document.body);
  expect(document.activeElement.id).not.toBe('a');
  expect(withDraft('texto', {})).toEqual({});
});
