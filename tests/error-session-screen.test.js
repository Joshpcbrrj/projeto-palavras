/**
 * Sessão de erros nas telas (Prompt 4b, parte 2): a entrada na fila do dia e no calendário, o
 * cartão, a marca gravada no Caderno aberto, a voz, o fim e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { speaker } from '../js/audio/index.js';
import { UI_LANGUAGES } from '../js/config.js';
import { REVIEW_AREAS, ROUTES, setNavigator } from '../js/core/nav.js';
import { NOTEBOOK_FILES } from '../js/files/importer.js';
import { CalendarScreen } from '../js/screens/CalendarScreen.js';
import { DailyQueueScreen, resetDailyQueue } from '../js/screens/DailyQueueScreen.js';
import { ErrorSessionScreen } from '../js/screens/ErrorSessionScreen.js';
import { applyUiLanguage, catalogKeys } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { ERROR_SESSION_TEXTS } from '../js/study/error-session-texts.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  clearNotebooks,
  openNotebookEntries,
  registerNotebookFile,
} from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';

const TODAY = new Date(2026, 11, 30, 9, 0);
const DUE = '2026-12-28';
const LATER = '2027-01-20';
const WEAK = { revisadoEm: '2026-12-20', revisarEm: '2026-12-21', nivel: 'fraca' };

let root;
let navigations;

const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const last = () => navigations.at(-1);
const mountQueue = () => mountScreen(new DailyQueueScreen(), root);
const mountSession = (params) => mountScreen(new ErrorSessionScreen(params), root);
const word = () => text($('[data-session-text]'));

function openNotebook(titulo, { dataRevisao = DUE, revisao, ...material }) {
  const base = createNotebookFromMaterial(
    { tipo: 'palavras', titulo: `Conteúdo ${titulo}`, idioma: 'en-US', ...material },
    { titulo, hoje: new Date(2026, 11, 1, 9) }
  );
  const caderno = {
    ...base,
    ...(revisao ? { revisao } : {}),
    sessoes: base.sessoes.map((lesson) => ({ ...lesson, dataRevisao })),
  };
  const fileName = `${titulo}.json`;
  registerNotebookFile(
    { caderno, id: caderno.id, fileName, arquivo: NOTEBOOK_FILES.JSON },
    new File(['{}'], fileName)
  );
  return caderno;
}

const answer = (mark) => {
  $('[data-session-reveal]').click();
  $(`[data-session-mark="${mark}"]`).click();
};
const levels = (index = 0) =>
  openNotebookEntries()[index].caderno.sessoes[0].conteudo.progresso?.map((p) => p?.nivel);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(TODAY);
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  navigations = [];
  setNavigator((route, params) => navigations.push({ route, params }));
  settings.set('idiomaInterface', 'pt-BR');
  clearNotebooks();
  resetDailyQueue();
});

afterEach(() => {
  clearNotebooks();
  settings.set('idiomaInterface', 'pt-BR');
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('a entrada', () => {
  test('na fila do dia, com a quantidade e a mistura', () => {
    const itens = Array.from({ length: 12 }, (_, i) => `w${i}`);
    openNotebook('A', { itens, progresso: itens.map((_, i) => (i < 6 ? WEAK : null)) });
    mountQueue();
    expect(text($('[data-session-marked]'))).toBe(
      '6 itens marcados "Revisar" nos Cadernos abertos.'
    );
    expect(text($('[data-session-mix]'))).toContain('"Revisar": 6 · de conteúdos vencidos: 4');
    const select = $('[data-session-size]');
    expect(select.value).toBe('10');
    select.value = '5';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(text($('[data-session-mix]'))).toContain('"Revisar": 4 · de conteúdos vencidos: 1');
    expect(text($('[data-queue-status]'))).toContain('"Revisar": 4');
    expect(document.activeElement).toBe($('[data-session-size]'));
    $('[data-session-start]').click();
    expect(last()).toEqual({ route: ROUTES.ERRORS, params: { size: 5 } });
  });

  test('um item marcado; só vencidos, sem a linha dos marcados', () => {
    openNotebook('A', { itens: ['a'], progresso: [WEAK] });
    mountQueue().unmount();
    expect(text($('[data-session-marked]'))).toBe('1 item marcado "Revisar" nos Cadernos abertos.');
    clearNotebooks();
    openNotebook('B', { itens: ['a'] });
    mountQueue();
    expect($('[data-session-marked]')).toBeNull();
    expect($('[data-session-start]')).not.toBeNull();
  });

  test('sem nada para praticar, explica; só com recordação, não aparece', () => {
    openNotebook('A', { itens: ['a'], dataRevisao: LATER });
    mountQueue().unmount();
    expect(text($('[data-session-none]'))).toBe('Nenhum item para praticar agora.');
    expect($('[data-session-start]')).toBeNull();
    clearNotebooks();
    openNotebook('R', { itens: ['a'], revisao: { modo: 'nenhum' } });
    mountQueue();
    expect($('[data-queue-session]')).toBeNull();
  });

  test('no calendário, em hoje vazio, só com itens marcados e sem o filtro', () => {
    const mount = (params) =>
      mountScreen(new CalendarScreen(params, { compact: () => true }), root);
    const a = openNotebook('A', { itens: ['a'], dataRevisao: LATER });
    mount({}).unmount();
    expect($('[data-open-queue]')).toBeNull();
    openNotebook('B', { itens: ['b'], progresso: [WEAK], dataRevisao: LATER });
    mount({}).unmount();
    expect($$('[data-open-queue]')).toHaveLength(1);
    expect(text($('[data-day-card="2026-12-30"] [data-open-queue]'))).toBe('Sessão de erros');
    mount({ caderno: a.id }).unmount();
    expect($('[data-open-queue]')).toBeNull();
    mount({});
    $('[data-open-queue]').click();
    expect(last().route).toBe(ROUTES.QUEUE);
  });
});

describe('o cartão', () => {
  test('mostra o item, a resposta só quando a pessoa pede, e o foco acompanha', () => {
    openNotebook('A', {
      itens: ['water'],
      progresso: [WEAK],
      significados: ['água'],
      contextos: ['a glass of water'],
      notas: ['sem plural'],
    });
    mountSession();
    expect(word()).toBe('water');
    expect($('[data-session-text]').lang).toBe('en-US');
    expect(document.activeElement).toBe($('[data-session-text]'));
    expect(text($('[data-session-origin]'))).toBe('Marcado "Revisar" · A · 1. Conteúdo A');
    expect(text($('.study__counter'))).toBe('Item 1 de 1');
    expect($('[data-session-answer]')).toBeNull();
    expect($('[data-session-mark]')).toBeNull();
    $('[data-session-reveal]').click();
    expect($$('[data-session-answer] p').map(text)).toEqual([
      'água',
      'Contexto: a glass of water',
      'Nota: sem plural',
    ]);
    expect(text($('[data-session-status]'))).toContain('água. Contexto');
    expect(document.activeElement).toBe($('[data-session-mark="entendi"]'));
  });

  test('sem tradução nem significado, diz isso', () => {
    openNotebook('A', { itens: ['a'] });
    mountSession();
    expect(text($('[data-session-origin]'))).toContain('De um conteúdo vencido');
    $('[data-session-reveal]').click();
    expect(text($('[data-session-answer]'))).toBe('Sem tradução nem significado guardados.');
  });

  test.each([
    ['curta', 'g'],
    ['uma frase de tamanho médio', 'm'],
    ['frase '.repeat(14).trim(), 'p'],
    ['frase '.repeat(24).trim(), 'pp'],
  ])('a letra acompanha o tamanho: %s', (item, size) => {
    openNotebook('A', { tipo: 'frases', itens: [item] });
    mountSession();
    expect($('[data-session-text]').dataset.tamanho).toBe(size);
  });

  test('o conteúdo da pessoa aparece como texto', () => {
    openNotebook('A', { itens: ['<b>x</b>'], significados: ['<i>y</i>'] });
    mountSession();
    $('[data-session-reveal]').click();
    expect($('[data-session-card] b, [data-session-card] i')).toBeNull();
    expect(word()).toBe('<b>x</b>');
  });

  test('sem nada para praticar, o aviso e a volta à fila', () => {
    mountSession();
    expect(text($('[data-session-empty]'))).toBe('Nenhum item para praticar agora.');
    expect($('.back-link a').getAttribute('href')).toBe('#/fila');
  });

  test('troca de idioma no meio mantém o item e a resposta', async () => {
    openNotebook('A', { itens: ['a'] });
    mountSession();
    $('[data-session-reveal]').click();
    settings.set('idiomaInterface', 'en-US');
    await applyUiLanguage('en-US');
    document.dispatchEvent(new CustomEvent('idioma-interface-alterado', { detail: {} }));
    expect(text($('h1'))).toBe('Mistakes session');
    expect(text($('[data-session-mark="revisar"]'))).toBe('Review');
    settings.set('idiomaInterface', 'pt-BR');
    await applyUiLanguage('pt-BR');
  });
});

describe('a marca e o fim', () => {
  test('grava no Caderno aberto, resume e convida a baixar', () => {
    const a = openNotebook('A', { itens: ['a', 'b'], progresso: [WEAK, null] });
    mountSession();
    const first = word();
    answer(first === 'a' ? 'entendi' : 'revisar');
    expect(document.activeElement).toBe($('[data-session-text]'));
    expect(text($('.study__counter'))).toBe('Item 2 de 2');
    answer(word() === 'a' ? 'entendi' : 'revisar');
    expect(levels()).toEqual(['forte', 'fraca']);
    const [entry] = openNotebookEntries();
    expect(entry.pendingDownload).toBe(true);
    expect(entry.caderno.sessoes[0].dataRevisao).toBe(DUE);
    expect(entry.caderno.sessoes[0].etapaRevisao).toBe(a.sessoes[0].etapaRevisao);
    expect(entry.caderno.diasEstudo).toEqual(a.diasEstudo);
    expect(text($('[data-session-summary] h2'))).toBe('Sessão concluída. Itens praticados: 2');
    expect(document.activeElement).toBe($('[data-session-summary] h2'));
    expect(text($('[data-session-result]'))).toBe('"Entendi": 1 · "Revisar": 1');
    expect(text($('[data-session-save]'))).toBe('Baixe os Cadernos para guardar as marcas: A');
    expect($$('[data-session-remaining] strong').map(text)).toEqual(['b']);
    $('[data-session-open]').click();
    expect(last().route).toBe(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
  });

  test('com dois Cadernos, a marca vai só para o do item', () => {
    openNotebook('A', { itens: ['a'], progresso: [WEAK] });
    openNotebook('B', { itens: ['b'], dataRevisao: LATER });
    const [, other] = openNotebookEntries();
    mountSession();
    answer('entendi');
    expect(levels(0)).toEqual(['forte']);
    expect(openNotebookEntries()[1]).toBe(other);
    expect(text($('[data-session-save]'))).toBe('Baixe os Cadernos para guardar as marcas: A');
  });

  test('sem marca nova, nada para baixar; "Outra sessão" sorteia de novo', () => {
    openNotebook('A', { itens: ['a'], progresso: [WEAK] });
    mountSession();
    answer('revisar');
    expect($('[data-session-save]')).toBeNull();
    expect(openNotebookEntries()[0].pendingDownload).toBeFalsy();
    $('[data-session-again]').click();
    expect(word()).toBe('a');
    answer('entendi');
    expect($('[data-session-remaining]')).toBeNull();
  });

  test('"Encerrar" no meio mantém as marcas; antes da primeira, volta à fila', () => {
    openNotebook('A', { itens: ['a', 'b'] });
    mountSession();
    $('[data-session-end]').click();
    expect(last().route).toBe(ROUTES.QUEUE);
    answer('entendi');
    $('[data-session-end]').click();
    expect(text($('[data-session-summary] h2'))).toBe('Sessão encerrada. Itens praticados: 1');
    expect(levels().filter(Boolean)).toEqual(['forte']);
  });

  test('um Caderno fechado no meio: os itens dele saem, e a sessão segue', () => {
    const warning = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    openNotebook('A', { itens: ['a', 'b'] });
    mountSession();
    answer('entendi');
    clearNotebooks();
    answer('entendi');
    expect(warning).toHaveBeenCalledWith(ERROR_SESSION_TEXTS.gone);
    expect(text($('[data-session-summary] h2'))).toBe('Sessão concluída. Itens praticados: 1');
    // Um toque fora dos botões não faz nada.
    $('h1').click();
    expect($('[data-session-summary]')).not.toBeNull();
  });
});

describe('a voz', () => {
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  test('só fala pelo botão, no idioma do item', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    openNotebook('A', { itens: ['a'], idioma: 'en-GB' });
    mountSession();
    expect(speak).not.toHaveBeenCalled();
    $('[data-session-listen]').click();
    expect(speak).toHaveBeenCalledWith('a', expect.objectContaining({ idioma: 'en-GB' }));
  });

  test('avisa quando não há voz, mas não na recusa nem depois de sair do item', async () => {
    const warning = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(null);
    openNotebook('A', { itens: ['a', 'b'] });
    const screen = mountSession();
    $('[data-session-listen]').click();
    await settle();
    speak.mockResolvedValue(false);
    $('[data-session-listen]').click();
    answer('entendi');
    await settle();
    expect(warning).not.toHaveBeenCalled();
    $('[data-session-listen]').click();
    await settle();
    expect(warning).toHaveBeenCalledWith(ERROR_SESSION_TEXTS.noVoice);
    const cancel = vi.spyOn(speaker, 'cancel');
    screen.unmount();
    expect(cancel).toHaveBeenCalled();
  });
});

test('os textos existem nos 8 idiomas', () => {
  for (const language of Object.keys(UI_LANGUAGES).filter((code) => code !== 'pt-BR')) {
    const keys = new Set(catalogKeys(language));
    for (const key of Object.values(ERROR_SESSION_TEXTS)) {
      expect(keys.has(key), `${language}: ${key}`).toBe(true);
    }
  }
});
