/**
 * Volta do Calendário e da Fila do dia à tela de origem (Prompt 6, parte 1): o destino do link, o
 * foco na volta e quando a origem deixa de valer.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { ROUTES, setNavigator } from '../js/core/nav.js';
import {
  NOTEBOOKS_ORIGIN,
  backLinkHtml,
  backOrigin,
  buttonWith,
  finishBack,
  forgetOrigin,
  openFrom,
} from '../js/ui/backLink.js';

let root;
let navigations;

beforeEach(() => {
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
  document.body.innerHTML =
    '<main><button id="calendar"></button><button id="queue"></button></main>';
  root = document.querySelector('main');
  finishBack(ROUTES.MENU, root);
});
afterEach(() => setNavigator(() => {}));

function link(route) {
  const host = document.createElement('div');
  host.innerHTML = String(backLinkHtml(route, 'pt-BR'));
  const a = host.querySelector('a');
  return [a.getAttribute('href'), a.textContent.replace(/\s+/g, ' ').trim()];
}

const HOME = ['#/', '← Voltar ao início'];
const NOTEBOOKS = ['#/revisar?area=cadernos', '← Voltar aos Cadernos abertos'];
const fromCard = () =>
  openFrom(ROUTES.CALENDAR, {
    from: NOTEBOOKS_ORIGIN,
    focus: '#calendar',
    params: { caderno: 'a' },
  });
const fromCalendar = () => openFrom(ROUTES.QUEUE, { from: ROUTES.CALENDAR, focus: '#queue' });

describe('volta à origem', () => {
  test('pelo endereço direto, a volta é para o início e nada recebe o foco', () => {
    expect(link(ROUTES.CALENDAR)).toEqual(HOME);
    finishBack(ROUTES.CALENDAR, root);
    finishBack(ROUTES.MENU, root);
    expect(document.activeElement).toBe(document.body);
  });

  test('o calendário aberto pelo card volta ao card, com o foco no botão', () => {
    fromCard();
    expect(navigations).toEqual([{ route: 'calendario', params: { caderno: 'a' } }]);
    finishBack(ROUTES.CALENDAR, root);
    expect(link(ROUTES.CALENDAR)).toEqual(NOTEBOOKS);
    finishBack(ROUTES.REVISAR, root);
    expect(document.activeElement.id).toBe('calendar');
    // A origem não vale para a próxima visita à tela.
    expect(link(ROUTES.CALENDAR)).toEqual(HOME);
  });

  test('card → calendário → fila → uma revisão → fila: cada volta leva à tela anterior', () => {
    fromCard();
    finishBack(ROUTES.CALENDAR, root);
    fromCalendar();
    finishBack(ROUTES.QUEUE, root);
    finishBack(ROUTES.WORDS, root);
    finishBack(ROUTES.QUEUE, root);
    expect(document.activeElement).toBe(document.body);
    expect(link(ROUTES.QUEUE)).toEqual(['#/calendario', '← Calendário de revisões']);
    finishBack(ROUTES.CALENDAR, root);
    expect(document.activeElement.id).toBe('queue');
    expect(link(ROUTES.CALENDAR)).toEqual(NOTEBOOKS);
  });

  test('ir a outra tela esquece a origem; o botão que saiu da tela não quebra a volta', () => {
    fromCard();
    finishBack(ROUTES.CALENDAR, root);
    finishBack(ROUTES.MENU, root);
    expect(link(ROUTES.CALENDAR)).toEqual(HOME);
    fromCard();
    finishBack(ROUTES.CALENDAR, root);
    root.replaceChildren();
    expect(() => finishBack(ROUTES.REVISAR, root)).not.toThrow();
  });
});

describe('volta das telas de estudo (Prompt 6, parte 3)', () => {
  const LANGUAGES = ['#/idiomas', '← Voltar a Idiomas'];
  const fromQueue = () => openFrom(ROUTES.WORDS, { from: ROUTES.QUEUE, focus: '#queue' });

  test('pelo endereço direto e por um link comum, a volta é para Idiomas, no modo usado', () => {
    for (const route of [ROUTES.TEXT, ROUTES.SENTENCES, ROUTES.WORDS]) {
      expect(link(route)).toEqual(LANGUAGES);
    }
    root.innerHTML = '<a href="#/palavras">Palavras</a>';
    finishBack(ROUTES.WORDS, root);
    finishBack(ROUTES.LANGUAGES, root);
    expect(document.activeElement.textContent).toBe('Palavras');
  });

  test('cada origem dá o nome da volta', () => {
    const labels = [NOTEBOOKS_ORIGIN, ROUTES.QUEUE, ROUTES.REVISAR, ROUTES.MENU].map((from) => {
      openFrom(ROUTES.SENTENCES, { from, focus: '#queue' });
      return link(ROUTES.SENTENCES);
    });
    expect(labels).toEqual([
      NOTEBOOKS,
      ['#/fila', '← Voltar à Fila do dia'],
      ['#/revisar', '← Voltar aos arquivos abertos'],
      HOME,
    ]);
  });

  test('volta à fila com o foco no botão; o estudo seguinte não herda a origem', () => {
    fromQueue();
    finishBack(ROUTES.WORDS, root);
    expect(backOrigin(ROUTES.WORDS)).toBe(ROUTES.QUEUE);
    finishBack(ROUTES.QUEUE, root);
    expect(document.activeElement.id).toBe('queue');
    expect(link(ROUTES.WORDS)).toEqual(LANGUAGES);

    fromQueue();
    finishBack(ROUTES.WORDS, root);
    finishBack(ROUTES.TEXT, root);
    expect(link(ROUTES.WORDS)).toEqual(LANGUAGES);
  });

  test('com a revisão concluída, a fila cuida do próprio foco', () => {
    fromQueue();
    finishBack(ROUTES.WORDS, root);
    forgetOrigin();
    finishBack(ROUTES.QUEUE, root);
    expect(document.activeElement).toBe(document.body);
  });

  test('acha o botão por dados com qualquer caractere e abre a parte recolhida em que ele está', () => {
    root.innerHTML = `<details><summary>Conteúdos</summary>
      <button data-lesson="x" data-notebook-id="1">A</button>
      <button data-lesson="x" data-notebook-id="2">B</button></details>`;
    const [, second] = root.querySelectorAll('button');
    second.dataset.lesson = 'x"]\\';
    const focus = buttonWith({ lesson: 'x"]\\', notebookId: 2 });
    openFrom(ROUTES.WORDS, { from: NOTEBOOKS_ORIGIN, focus });
    finishBack(ROUTES.WORDS, root);
    finishBack(ROUTES.REVISAR, root);
    expect(root.querySelector('details').open).toBe(true);
    expect(document.activeElement).toBe(second);

    openFrom(ROUTES.WORDS, { from: NOTEBOOKS_ORIGIN, focus });
    finishBack(ROUTES.WORDS, root);
    root.replaceChildren();
    expect(() => finishBack(ROUTES.REVISAR, root)).not.toThrow();
  });
});
