/**
 * Fila do dia nas telas (Prompt 4b): as entradas na tela inicial e no calendário, a lista, o
 * limite, seguir para o próximo, parar e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { UI_LANGUAGES } from '../js/config.js';
import { REVIEW_AREAS, ROUTES, setNavigator } from '../js/core/nav.js';
import { NOTEBOOK_FILES } from '../js/files/importer.js';
import { CalendarScreen } from '../js/screens/CalendarScreen.js';
import { DailyQueueScreen, resetDailyQueue } from '../js/screens/DailyQueueScreen.js';
import { MenuScreen } from '../js/screens/MenuScreen.js';
import { applyUiLanguage, catalogKeys } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { QUEUE_TEXTS } from '../js/study/daily-queue-texts.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { finishBack } from '../js/ui/backLink.js';
import { finishLessonReview } from '../js/ui/lessonReview.js';
import {
  clearNotebooks,
  openNotebookEntries,
  recordOpenLessonReview,
  registerNotebookFile,
  startOpenReview,
} from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';

const TODAY = new Date(2026, 11, 30, 9, 0);

let root;
let navigations;

const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const last = () => navigations.at(-1);
const names = (section) => $$(`[data-queue-${section}] [data-queue-item] strong`).map(text);
const mountQueue = (params) => mountScreen(new DailyQueueScreen(params), root);

function openNotebook(titulo, dates, { revisao } = {}) {
  const base = createWrittenNotebook(
    { titulo, idioma: 'en-US', tipo: 'musica', licao: { tipo: 'letra', texto: 'la la' } },
    { hoje: new Date(2026, 11, 1, 9) }
  );
  const [lesson] = base.sessoes;
  const caderno = {
    ...base,
    ...(revisao ? { revisao } : {}),
    sessoes: dates.map((dataRevisao, i) => ({
      ...lesson,
      id: `${titulo}-${i + 1}`,
      titulo: `Música ${titulo}${i + 1}`,
      dataRevisao,
      estudar: true,
    })),
  };
  const fileName = `${titulo}.json`;
  registerNotebookFile(
    { caderno, id: caderno.id, fileName, arquivo: NOTEBOOK_FILES.JSON },
    new File(['{}'], fileName)
  );
  return caderno;
}

/** Conclui um conteúdo como a tela de estudo faz e abre a fila com o resultado. */
function conclude(notebook, number, remembered = true) {
  const lesson = notebook.sessoes[number - 1];
  recordOpenLessonReview(notebook.id, lesson.id, { remembered, content: lesson.conteudo });
  return mountQueue({ concluded: lesson.titulo });
}

function choose(value) {
  const select = $('[data-queue-limit]');
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
}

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

describe('entradas da fila', () => {
  test('na faixa da tela inicial, só com conteúdo para hoje', () => {
    openNotebook('A', ['2026-12-31']);
    mountScreen(new MenuScreen(), root).unmount();
    expect($('[data-open-queue]')).toBeNull();
    openNotebook('B', ['2026-12-30']);
    mountScreen(new MenuScreen(), root);
    $('[data-open-queue]').click();
    expect(last()).toEqual({ route: ROUTES.QUEUE, params: undefined });
    $('[data-open-calendar]').click();
    expect(last().route).toBe(ROUTES.CALENDAR);
  });

  test('no calendário aberto pelo card, com um só Caderno em revisão', () => {
    const a = openNotebook('A', ['2026-12-30']);
    mountScreen(new CalendarScreen({ caderno: a.id }), root);
    // Sem outro Caderno, não há seletor para tirar o filtro: a entrada precisa aparecer.
    expect($('[data-calendar-filter]')).toBeNull();
    expect($$('[data-open-queue]')).toHaveLength(1);
  });

  test('no dia de hoje do calendário, sem o filtro de um Caderno', () => {
    const a = openNotebook('A', ['2026-12-30', '2026-12-31']);
    openNotebook('B', ['2026-12-30']);
    const screen = mountScreen(new CalendarScreen({}, { compact: () => true }), root);
    expect($$('[data-open-queue]')).toHaveLength(1);
    $('[data-day-card="2026-12-30"] [data-open-queue]').click();
    expect(last().route).toBe(ROUTES.QUEUE);
    screen.unmount();
    mountScreen(new CalendarScreen({ caderno: a.id }, { compact: () => true }), root);
    expect($('[data-open-queue]')).toBeNull();
  });
});

describe('a lista', () => {
  test('sem Caderno aberto, o convite; só recordação, nada para revisar', () => {
    mountQueue().unmount();
    expect(text($('[data-queue-empty]'))).toBe('Abra um Caderno para ver as revisões.');
    openNotebook('R', ['2026-12-30'], { revisao: { modo: 'nenhum' } });
    mountQueue();
    expect(text($('[data-queue-empty]'))).toBe('Hoje não tem nada para revisar');
  });

  test('só com um Caderno à espera do JSON, o aviso do calendário e nenhum número', () => {
    registerNotebookFile(
      {
        caderno: null,
        id: 'leve',
        fileName: 'leve.pdf',
        arquivo: NOTEBOOK_FILES.LIGHT,
        identificacao: { id: 'leve', versaoConteudo: 1 },
      },
      new File(['x'], 'leve.pdf')
    );
    mountQueue();
    expect($('[data-calendar-notices] a')).not.toBeNull();
    expect($('[data-queue-empty]')).toBeNull();
    expect($('[data-queue-now]')).toBeNull();
  });

  test('o Caderno, o conteúdo e o atraso, com o resumo', () => {
    openNotebook('A', ['2026-12-30', '2026-12-28']);
    openNotebook('B', ['2026-12-24']);
    mountQueue();
    expect(text($('[data-queue-summary]'))).toBe('3 conteúdos, 2 atrasados · Cadernos: 2');
    expect(names('now')).toEqual(['1. Música B1', '2. Música A2', '1. Música A1']);
    const rows = $$('[data-queue-item]').map(text);
    expect(rows[0]).toContain('B · ');
    expect(rows[0]).toContain('Atrasado há 6 dias');
    expect(rows[2]).toContain('Para hoje');
    expect($('[data-queue-later]')).toBeNull();
    expect(text(root)).toContain(QUEUE_TEXTS.note);
  });

  test('o limite separa "Agora" de "Para depois" e anuncia as quantidades', () => {
    openNotebook('A', Array(3).fill('2026-12-30'));
    mountQueue();
    expect($('[data-queue-limit]').value).toBe('5');
    choose('2');
    expect(names('now')).toEqual(['1. Música A1', '2. Música A2']);
    expect(names('later')).toEqual(['3. Música A3']);
    expect($$('[data-queue-later] button')).toHaveLength(0);
    expect(text($('[data-queue-status]'))).toBe('Agora: 2 conteúdos · Para depois: 1 conteúdo');
    expect(document.activeElement).toBe($('[data-queue-limit]'));
    choose('');
    expect(names('now')).toHaveLength(3);
    expect(text($('[data-queue-status]'))).toBe('Agora: 3 conteúdos');
  });

  test('"Revisar" abre a revisão marcada para voltar à fila', () => {
    const a = openNotebook('A', ['2026-12-30']);
    mountQueue();
    const button = $('[data-queue-review]');
    expect(button.getAttribute('aria-label')).toBe('Revisar · 1. Música A1 · A');
    button.click();
    expect(last().params.lessonReview).toMatchObject({
      notebookId: a.id,
      lessonId: 'A-1',
      returnTo: ROUTES.QUEUE,
    });
  });

  test('o conteúdo que saiu da revisão com a tela aberta: aviso, e a fila segue', () => {
    openNotebook('A', ['2026-12-30']);
    mountQueue();
    const warn = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    clearNotebooks();
    openNotebook('B', ['2026-12-30']);
    $('[data-queue-review]').click();
    expect(warn).toHaveBeenCalledWith('Este conteúdo não está mais na revisão de hoje.');
    expect(navigations).toHaveLength(0);
    expect(names('now')).toEqual(['1. Música B1']);
  });

  test('na virada do dia e na troca de idioma, a fila se refaz', () => {
    openNotebook('A', ['2026-12-31']);
    mountQueue();
    expect($('[data-queue-empty]')).not.toBeNull();
    vi.setSystemTime(new Date(2026, 11, 31, 0, 5));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(names('now')).toHaveLength(1);
    settings.set('idiomaInterface', 'en-US');
    applyUiLanguage('en-US');
    expect(text($('h1'))).toBe("Today's queue");
    settings.set('idiomaInterface', 'pt-BR');
    applyUiLanguage('pt-BR');
  });
});

describe('seguir ou parar', () => {
  test('ao concluir, mostra o próximo com o foco nele, e segue', () => {
    const a = openNotebook('A', ['2026-12-20', '2026-12-28', '2026-12-29', '2026-12-30']);
    mountQueue();
    choose('5');
    conclude(a, 1);
    expect(text($('[data-queue-recorded]'))).toBe('✓ Revisão registrada: Música A1');
    expect(text($('[data-queue-progress]'))).toBe('Concluídos: 1 de 4');
    const heading = $('[data-queue-next] h2');
    expect(text(heading)).toBe('Próximo: 2. Música A2');
    expect(document.activeElement).toBe(heading);
    expect(text($('[data-queue-status]'))).toBe('Revisão registrada: Música A1');
    // O próximo não se repete na lista.
    expect(names('now')).toEqual(['3. Música A3', '4. Música A4']);
    expect(text($('[data-queue-now] h2'))).toContain('Em seguida');
    $('[data-queue-next] [data-queue-review]').click();
    expect(last().params.lessonReview).toMatchObject({ lessonId: 'A-2', returnTo: ROUTES.QUEUE });
  });

  test('parar leva aos Cadernos abertos, e a próxima fila começa de novo', () => {
    const a = openNotebook('A', ['2026-12-28', '2026-12-29']);
    conclude(a, 1).unmount();
    mountQueue();
    // Voltar à fila sem parar continua de onde estava, sem repetir o aviso do registro.
    expect($('[data-queue-recorded]')).toBeNull();
    expect(text($('[data-queue-progress]'))).toBe('Concluídos: 1 de 2');
    $('[data-queue-stop]').click();
    expect(last().route).toBe(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
    mountQueue();
    expect($('[data-queue-next]')).toBeNull();
    expect(names('now')).toEqual(['2. Música A2']);
  });

  test('no fim do limite, o convite a baixar os Cadernos revisados e a revisar mais', () => {
    const a = openNotebook('A', ['2026-12-20', '2026-12-30', '2026-12-30']);
    const b = openNotebook('B', ['2026-12-21']);
    mountQueue();
    choose('2');
    conclude(a, 1).unmount();
    conclude(b, 1);
    expect(text($('[data-queue-end] h2'))).toBe('Você concluiu os 2 conteúdos que escolheu.');
    expect(document.activeElement).toBe($('[data-queue-end] h2'));
    expect(text($('[data-queue-save]'))).toContain('A, B');
    expect(names('later')).toEqual(['2. Música A2', '3. Música A3']);
    expect(text($('[data-queue-more]'))).toBe('Revisar mais 2');
    $('[data-queue-more]').click();
    expect($('[data-queue-end]')).toBeNull();
    expect(names('now')).toEqual(['2. Música A2', '3. Música A3']);
    expect(document.activeElement).toBe($('[data-queue-now] h2'));
  });

  test('sem mais nada, a fila de hoje acabou; o Caderno já baixado não pede download', () => {
    const a = openNotebook('A', ['2026-12-30']);
    conclude(a, 1).unmount();
    openNotebookEntries()[0].pendingDownload = false;
    mountQueue();
    expect(text($('[data-queue-end] h2'))).toBe('Você concluiu a fila de hoje.');
    expect($('[data-queue-save]')).toBeNull();
    expect($('[data-queue-more]')).toBeNull();
  });

  test('com "Todos", a rodada vai até o fim da fila, e parar guarda a escolha', () => {
    const a = openNotebook('A', ['2026-12-20', '2026-12-30']);
    mountQueue();
    choose('');
    conclude(a, 1).unmount();
    mountQueue();
    expect(text($('[data-queue-progress]'))).toBe('Concluídos: 1 de 2');
    conclude(a, 2);
    expect(text($('[data-queue-end] h2'))).toBe('Você concluiu a fila de hoje.');
    expect($('[data-queue-more]')).toBeNull();
    // Um toque fora dos botões não faz nada.
    $('h1').click();
    expect($('[data-queue-end]')).not.toBeNull();
    $('[data-queue-stop]').click();
    openNotebook('B', ['2026-12-30']);
    mountQueue();
    expect($('[data-queue-limit]').value).toBe('');
  });

  test('um Caderno fechado no meio sai da lista, e a fila segue', () => {
    const a = openNotebook('A', ['2026-12-20', '2026-12-21']);
    conclude(a, 1).unmount();
    clearNotebooks();
    openNotebook('B', ['2026-12-30']);
    mountQueue();
    expect(text($('[data-queue-next] h2'))).toBe('Próximo: 1. Música B1');
    expect(text($('[data-queue-progress]'))).toBe('Concluídos: 1 de 2');
  });

  test('no dia seguinte, a rodada recomeça', () => {
    const a = openNotebook('A', ['2026-12-20', '2026-12-31']);
    conclude(a, 1);
    vi.setSystemTime(new Date(2026, 11, 31, 8, 0));
    document.dispatchEvent(new Event('visibilitychange'));
    expect($('[data-queue-end]')).toBeNull();
    expect(names('now')).toEqual(['2. Música A2']);
  });
});

describe('a volta de "Concluir revisão"', () => {
  async function finish(options) {
    const a = openNotebook('A', ['2026-12-30']);
    startOpenReview(a.id, 'A-1', { from: ROUTES.MENU, focus: '#nada', ...options });
    const { lessonReview } = last().params;
    const finished = finishLessonReview(lessonReview, lessonReview.content);
    await Promise.resolve();
    const dialog = [...document.querySelectorAll('dialog')].at(-1);
    dialog.returnValue = 'lembrei';
    dialog.dispatchEvent(new Event('close'));
    expect(await finished).toBe(true);
  }

  test('à fila, só quando a revisão começou nela', async () => {
    const success = vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
    await finish({ returnTo: ROUTES.QUEUE });
    // A própria fila mostra o registro: o aviso flutuante cobriria os botões no celular.
    expect(success).not.toHaveBeenCalled();
    expect(last()).toEqual({ route: ROUTES.QUEUE, params: { concluded: 'Música A1' } });
  });

  test('aos Cadernos abertos, nas outras', async () => {
    await finish();
    expect(last()).toEqual({ route: ROUTES.REVISAR, params: undefined });
  });
});

test('os textos existem nos 8 idiomas', () => {
  for (const language of Object.keys(UI_LANGUAGES).filter((code) => code !== 'pt-BR')) {
    const keys = new Set(catalogKeys(language));
    for (const key of Object.values(QUEUE_TEXTS)) {
      expect(keys.has(key), `${language}: ${key}`).toBe(true);
    }
  }
});

describe('volta à fila (Prompt 6)', () => {
  test('com o mesmo id em dois Cadernos, o foco volta ao botão do Caderno certo', () => {
    openNotebook('A', ['2026-12-30']);
    openNotebook('B', ['2026-12-30']);
    for (const { caderno } of openNotebookEntries()) caderno.sessoes[0].id = 'licao-1';
    const before = mountQueue();
    finishBack(ROUTES.QUEUE, root);
    const second = () => $$('[data-queue-review]')[1];
    expect(second().dataset.queueReview).toBe($('[data-queue-review]').dataset.queueReview);
    second().click();
    before.unmount();
    finishBack(last().route, document.createElement('div'));
    mountQueue();
    finishBack(ROUTES.QUEUE, root);
    expect(document.activeElement).toBe(second());
  });
});
