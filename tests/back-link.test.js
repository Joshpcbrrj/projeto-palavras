/**
 * Volta do Calendário e da Fila do dia à tela de origem (Prompt 6, parte 1): o destino do link, o
 * foco na volta e quando a origem deixa de valer.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { ROUTES, setNavigator } from '../js/core/nav.js';
import { NOTEBOOKS_ORIGIN, backLinkHtml, finishBack, openFrom } from '../js/ui/backLink.js';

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
