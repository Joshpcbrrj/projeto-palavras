/**
 * Calendário de revisões nas telas (Prompt 4): a faixa em "Continuar", a tela `#/calendario`, o
 * atalho do card "Cadernos abertos" e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { UI_LANGUAGES } from '../js/config.js';
import { ROUTES, setNavigator } from '../js/core/nav.js';
import { NOTEBOOK_FILES } from '../js/files/importer.js';
import { CalendarScreen } from '../js/screens/CalendarScreen.js';
import { MenuScreen } from '../js/screens/MenuScreen.js';
import { applyUiLanguage, catalogKeys } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import {
  CALENDAR_TEXTS,
  dayButtonLabel,
  dayTitle,
  summaryText,
} from '../js/study/review-calendar-texts.js';
import { finishBack } from '../js/ui/backLink.js';
import {
  clearNotebooks,
  notebookClick,
  notebooksCardHtml,
  openNotebookEntries,
  recordOpenLessonReview,
  registerNotebookFile,
} from '../js/ui/openNotebooks.js';
import { toast } from '../js/ui/toast.js';

// Quarta-feira, 30 de dezembro de 2026: a semana seguinte vira o mês e o ano.
const TODAY = new Date(2026, 11, 30, 9, 0);

let root;
let navigations;

const $ = (selector) => root.querySelector(selector);
const $$ = (selector) => [...root.querySelectorAll(selector)];
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
/** O nome do dia para o leitor de tela; o resto do botão fica escondido dele. */
const dayName = (button) => {
  for (const child of button.children)
    expect(child.matches('.sr-only') || child.getAttribute('aria-hidden') === 'true').toBe(true);
  return text(button.querySelector('.sr-only'));
};
const last = () => navigations.at(-1);

/** Abre um Caderno de Música com um conteúdo por data de revisão. */
function openNotebook(
  titulo,
  dates,
  { revisao, fileName = `${titulo}.json`, estudar = true } = {}
) {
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
      estudar,
    })),
  };
  registerNotebookFile(
    { caderno, id: caderno.id, fileName, arquivo: NOTEBOOK_FILES.JSON },
    new File(['{}'], fileName)
  );
  return caderno;
}

function openLight() {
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
}

const mountMenu = () => mountScreen(new MenuScreen(), root);
const mountCalendar = (params, deps) => mountScreen(new CalendarScreen(params, deps), root);
const wide = { compact: () => false };
const narrow = { compact: () => true };

function press(element, key) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  element.dispatchEvent(event);
  return event;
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
});

afterEach(() => {
  clearNotebooks();
  settings.set('idiomaInterface', 'pt-BR');
  vi.useRealTimers();
});

describe('faixa em "Continuar"', () => {
  test('sem Caderno aberto, não aparece', () => {
    mountMenu();
    expect(text($('[data-home-calendar]'))).toBe('');
  });

  test('o resumo e os 7 dias, com hoje marcado', () => {
    openNotebook('A', ['2026-12-28', '2026-12-30', '2026-12-31', '2027-01-05', '2027-02-01']);
    mountMenu();
    const strip = $('[data-calendar-strip]');
    expect(text(strip)).toContain('Calendário de revisões');
    expect(text(strip.querySelector('[data-calendar-summary]'))).toBe(
      'Hoje: 2 conteúdos (1 atrasado) · Amanhã: 1 · Próximos 7 dias: 4'
    );
    const days = [...strip.querySelectorAll('[data-calendar-day]')];
    expect(days.map((d) => text(d.querySelector('[data-count]')))).toEqual([
      '2',
      '1',
      '0',
      '0',
      '0',
      '0',
      '1',
    ]);
    expect(text(days[0].children[0])).toBe('Hoje');
    expect(days.map((d) => d.getAttribute('aria-current'))).toEqual([
      'date',
      ...Array(6).fill(null),
    ]);
    expect(dayName(days[0])).toBe('Hoje, 30 de dezembro, 2 conteúdos, 1 atrasado');
    expect(dayName(days[2])).toBe('sex., 1 de janeiro, Sem revisões');
  });

  test('um dia abre o calendário naquele dia, e "Abrir calendário" abre em hoje', () => {
    openNotebook('A', ['2026-12-31']);
    mountMenu();
    $('[data-calendar-day="2026-12-31"]').click();
    expect(last()).toEqual({ route: ROUTES.CALENDAR, params: { data: '2026-12-31' } });
    $('[data-open-calendar]').click();
    expect(last()).toEqual({ route: ROUTES.CALENDAR, params: {} });
  });

  test('nada nos 7 dias: diz isso e mostra a próxima data', () => {
    openNotebook('A', ['2027-02-01']);
    mountMenu();
    expect(text($('[data-calendar-summary]'))).toBe(
      'Nada para revisar nos próximos 7 dias. Próxima revisão: segunda-feira, 1 de fevereiro de 2027'
    );
    expect($$('[data-calendar-day]')).toEqual([]);
  });

  test('só Caderno de recordação: sem próxima data', () => {
    openNotebook('A', ['2026-12-30'], { revisao: { modo: 'nenhum' } });
    mountMenu();
    expect(text($('[data-calendar-summary]'))).toBe('Nada para revisar nos próximos 7 dias.');
  });

  test('só um Caderno à espera do JSON: o aviso, sem números', () => {
    openLight();
    mountMenu();
    expect($('[data-calendar-summary]')).toBeNull();
    expect(text($('[data-calendar-notices]'))).toBe(
      'Cadernos fora do calendário, à espera do .shn ou do JSON: 1. Ver os Cadernos abertos'
    );
  });

  test('muda com o idioma da interface e com a virada do dia', () => {
    openNotebook('A', ['2026-12-31']);
    mountMenu();
    applyUiLanguage('en-US');
    settings.set('idiomaInterface', 'en-US');
    document.dispatchEvent(new CustomEvent('idioma-interface-alterado'));
    expect(text($('[data-calendar-summary]'))).toMatch(/^Today: nothing · Tomorrow: 1/);
    vi.setSystemTime(new Date(2026, 11, 31, 0, 5));
    document.dispatchEvent(new Event('visibilitychange'));
    expect(text($('[data-calendar-summary]'))).toMatch(/^Today: 1 entry · Tomorrow: 0/);
  });
});

describe('tela do calendário', () => {
  test('um clique fora dos botões não muda nada, na faixa nem na tela', () => {
    openNotebook('A', ['2026-12-30']);
    mountMenu();
    $('[data-calendar-summary]').click();
    expect(navigations).toEqual([]);

    mountCalendar({ data: '2027-01-05' }, wide);
    const before = root.innerHTML;
    $('#calendarTitle').click();
    expect(root.innerHTML).toBe(before);
    expect(navigations).toEqual([]);
  });

  test('sem idioma da interface escolhido, os textos saem em português', () => {
    settings.set('idiomaInterface', '');
    openNotebook('A', ['2026-12-30']);
    mountCalendar({}, wide);
    expect(text($('#calendarTitle'))).toBe('Calendário de revisões');
    expect(text($('[data-month-title]')).toLowerCase()).toContain('dezembro');
  });

  test('sem Caderno aberto, pede para abrir um', () => {
    mountCalendar({}, wide);
    expect(text($('h1'))).toBe('Calendário de revisões');
    expect($('a[href="#/"]').textContent).toContain('Voltar ao início');
    expect(text($('[data-calendar-empty]'))).toContain('Abra um Caderno para ver as revisões.');
    expect($('[data-calendar-view]')).toBeNull();
  });

  test('no celular, "Próximos dias": os 7 dias, com "Revisar" só em hoje', () => {
    openNotebook('A', ['2026-12-28', '2026-12-30', '2026-12-31']);
    openNotebook('B', ['2027-01-02'], { fileName: 'b.epub' });
    mountCalendar({}, narrow);
    expect($('input[value="dias"]').checked).toBe(true);
    expect($$('[data-day-card]')).toHaveLength(7);
    expect(text($('[data-day-card="2026-12-30"] h2'))).toBe(
      'Hoje, quarta-feira, 30 de dezembro 2 conteúdos, 1 atrasado'
    );
    expect(text($('[data-day-card="2026-12-31"] h2'))).toBe(
      'Amanhã, quinta-feira, 31 de dezembro 1 conteúdo'
    );
    expect(text($('[data-day-card="2027-01-01"]'))).toBe('sexta-feira, 1 de janeiro Sem revisões');
    expect(text($('[data-day-card="2027-01-02"]'))).toContain('B Música · EPUB');
    const rows = $$('[data-day-card="2026-12-30"] [data-calendar-lesson]');
    expect(rows.map(text)).toEqual([
      '1. Música A1 Letra ⚠ Atrasado há 2 dias Revisar',
      '2. Música A2 Letra Revisar',
    ]);
    expect($$('[data-calendar-review]')).toHaveLength(2);
    expect($$('[data-calendar-review]')[0].getAttribute('aria-label')).toBe(
      'Revisar · 1. Música A1 · A'
    );
  });

  test('no computador, abre em "Mês"; a tabela tem os dias da semana e as quantidades', () => {
    openNotebook('A', ['2026-12-29', '2026-12-30', '2026-12-31']);
    mountCalendar({}, wide);
    expect($('input[value="mes"]').checked).toBe(true);
    expect($$('table th[scope="col"]').map(text)).toEqual([
      'dom.',
      'seg.',
      'ter.',
      'qua.',
      'qui.',
      'sex.',
      'sáb.',
    ]);
    expect(text($('[data-month-title]'))).toBe('dezembro de 2026');
    const today = $('[data-grid-day="2026-12-30"]');
    expect(today.getAttribute('aria-current')).toBe('date');
    expect(today.getAttribute('aria-pressed')).toBe('true');
    expect(dayName(today)).toBe('30 de dezembro, 2 conteúdos, 1 atrasado');
    expect(dayName($('[data-grid-day="2026-12-31"]'))).toBe('31 de dezembro, 1 conteúdo');
    expect($$('[data-day-card]').map((c) => c.dataset.dayCard)).toEqual(['2026-12-30']);
  });

  test('tocar num dia do mês mostra a lista dele, sem "Revisar" no futuro', () => {
    openNotebook('A', ['2026-12-31']);
    mountCalendar({}, wide);
    $('[data-grid-day="2026-12-31"]').click();
    expect($('[data-grid-day="2026-12-31"]').getAttribute('aria-pressed')).toBe('true');
    expect(document.activeElement).toBe($('[data-grid-day="2026-12-31"]'));
    expect(text($('[data-day-card]'))).toContain('1. Música A1');
    expect($('[data-calendar-review]')).toBeNull();
  });

  test('os meses: seguinte, anterior e "Hoje", com o foco no botão', () => {
    openNotebook('A', ['2027-01-03']);
    mountCalendar({}, wide);
    $('[data-month-step="1"]').click();
    expect(text($('[data-month-title]'))).toBe('janeiro de 2027');
    expect(document.activeElement).toBe($('[data-month-step="1"]'));
    expect(text($('[data-grid-day="2027-01-03"] [data-count]'))).toBe('1');
    // Um dia do mês mostrado recebe o Tab, mesmo sem o dia escolhido nele.
    expect($$('[data-grid-day][tabindex="0"]').map((b) => b.dataset.gridDay)).toEqual([
      '2027-01-01',
    ]);
    $('[data-month-step="-1"]').click();
    $('[data-month-step="-1"]').click();
    expect(text($('[data-month-title]'))).toBe('novembro de 2026');
    $('[data-month-today]').click();
    expect(text($('[data-month-title]'))).toBe('dezembro de 2026');
    expect($('[data-grid-day="2026-12-30"]').getAttribute('aria-pressed')).toBe('true');
  });

  test('as setas andam entre os dias, passam de mês, e as outras teclas não', () => {
    openNotebook('A', ['2026-12-30']);
    mountCalendar({}, wide);
    const focused = () => document.activeElement.dataset.gridDay;
    $('[data-grid-day="2026-12-30"]').focus();
    expect(press(document.activeElement, 'ArrowLeft').defaultPrevented).toBe(true);
    expect(focused()).toBe('2026-12-29');
    press(document.activeElement, 'ArrowUp');
    expect(focused()).toBe('2026-12-22');
    press(document.activeElement, 'ArrowRight');
    expect(focused()).toBe('2026-12-23');
    press(document.activeElement, 'ArrowDown');
    press(document.activeElement, 'ArrowDown');
    expect(focused()).toBe('2027-01-06');
    expect(text($('[data-month-title]'))).toBe('janeiro de 2027');
    // Andar não troca o dia escolhido.
    expect($$('[data-day-card]')[0].dataset.dayCard).toBe('2026-12-30');
    expect(press(document.activeElement, 'a').defaultPrevented).toBe(false);
    expect(focused()).toBe('2027-01-06');
    expect(press($('[data-month-step="1"]'), 'ArrowRight').defaultPrevented).toBe(false);
  });

  test('trocar de vista mantém o foco na opção', () => {
    openNotebook('A', ['2026-12-30']);
    mountCalendar({}, wide);
    const frame = $('.screen');
    const days = $('input[value="dias"]');
    days.checked = true;
    days.dispatchEvent(new Event('change', { bubbles: true }));
    expect($$('[data-day-card]')).toHaveLength(7);
    expect(document.activeElement).toBe($('input[value="dias"]'));
    // A moldura é a mesma: a animação de entrada não se repete.
    expect($('.screen')).toBe(frame);
  });

  test('aberta num dia: a lista do dia no computador e o foco nele no celular', () => {
    openNotebook('A', ['2027-01-02']);
    const screen = mountCalendar({ data: '2027-01-02' }, wide);
    expect(text($('[data-month-title]'))).toBe('janeiro de 2027');
    expect($('[data-day-card]').dataset.dayCard).toBe('2027-01-02');
    screen.unmount();
    mountCalendar({ data: '2027-01-02' }, narrow);
    expect(document.activeElement).toBe($('[data-day-card="2027-01-02"] h2'));
  });

  test('"Mostrar mais" abre o resto do dia ali mesmo e leva o foco ao primeiro novo', () => {
    // Títulos e números iguais em dois Cadernos: o foco segue os ids, não o texto.
    openNotebook('A', Array(5).fill('2026-12-31'));
    openNotebook('B', Array(2).fill('2026-12-31'));
    for (const { caderno } of openNotebookEntries())
      for (const lesson of caderno.sessoes) lesson.titulo = 'Igual';
    mountCalendar({}, narrow);
    const rows = () => $$('[data-day-card="2026-12-31"] [data-calendar-lesson]');
    expect(rows()).toHaveLength(5);
    expect(text($('[data-show-more="2026-12-31"]'))).toBe('Mostrar mais 2');
    $('[data-show-more="2026-12-31"]').click();
    expect(rows()).toHaveLength(7);
    expect($('[data-show-more]')).toBeNull();
    expect(document.activeElement).toBe(rows()[5]);
  });

  test('o filtro só aparece com mais de um Caderno e deixa um deles', () => {
    const a = openNotebook('A', ['2026-12-30']);
    const screen = mountCalendar({}, narrow);
    expect($('[data-calendar-filter]')).toBeNull();
    screen.unmount();
    openNotebook('B', ['2026-12-30']);
    mountCalendar({ caderno: a.id }, narrow);
    const filter = () => $('[data-calendar-filter]');
    expect([...filter().options].map(text)).toEqual(['Todos os Cadernos', 'A', 'B']);
    expect(filter().value).toBe(a.id);
    expect($$('[data-calendar-lesson]').map(text)).toEqual(['1. Música A1 Letra Revisar']);
    filter().value = '';
    filter().dispatchEvent(new Event('change', { bubbles: true }));
    expect($$('[data-calendar-lesson]')).toHaveLength(2);
    expect(document.activeElement).toBe(filter());
  });

  test('o Caderno de recordação não está no filtro, que some quando sobra um só', () => {
    const keepsake = openNotebook('R', ['2026-12-30'], { revisao: { modo: 'nenhum' } });
    openNotebook('A', ['2026-12-30']);
    const screen = mountCalendar({ caderno: keepsake.id }, narrow);
    expect($('[data-calendar-filter]')).toBeNull();
    expect($$('[data-calendar-lesson]').map(text)).toEqual(['1. Música A1 Letra Revisar']);
    screen.unmount();
    openNotebook('B', ['2026-12-30']);
    mountCalendar({ caderno: keepsake.id }, narrow);
    const filter = $('[data-calendar-filter]');
    expect([...filter.options].map(text)).toEqual(['Todos os Cadernos', 'A', 'B']);
    expect(filter.value).toBe('');
    expect($$('[data-calendar-lesson]')).toHaveLength(2);
  });

  test('só Caderno de recordação: o calendário aparece, sem revisões', () => {
    openNotebook('R', ['2026-12-30'], { revisao: { modo: 'nenhum' } });
    mountCalendar({}, narrow);
    expect($('[data-calendar-summary]')).not.toBeNull();
    expect($$('[data-day-card]')).toHaveLength(7);
    expect($$('[data-calendar-lesson]')).toEqual([]);
    expect($('[data-calendar-empty]')).toBeNull();
  });

  test('o Caderno do filtro foi fechado: volta a "todos"; todos fechados: a tela vazia', () => {
    openNotebook('A', ['2026-12-30']);
    openNotebook('B', ['2026-12-30']);
    const screen = mountCalendar({ caderno: 'fechado' }, narrow);
    expect($('[data-calendar-filter]').value).toBe('');
    expect($$('[data-calendar-lesson]')).toHaveLength(2);
    clearNotebooks();
    screen.draw();
    expect($('[data-calendar-empty]')).not.toBeNull();
  });

  test('"Revisar" abre a revisão do conteúdo certo; depois dela, a data nova aparece', () => {
    openNotebook('A', ['2027-01-20']);
    const b = openNotebook('B', ['2026-12-30']);
    const screen = mountCalendar({}, narrow);
    $('[data-calendar-review]').click();
    expect(last().route).toBe(ROUTES.TEXT);
    expect(last().params.lessonReview).toMatchObject({ notebookId: b.id, lessonId: 'B-1' });
    recordOpenLessonReview(b.id, 'B-1', {
      remembered: false,
      content: b.sessoes[0].conteudo,
      hoje: TODAY,
    });
    screen.draw();
    expect($('[data-calendar-review]')).toBeNull();
    expect(text($('[data-day-card="2026-12-31"]'))).toContain('Música B1');
  });

  test('um conteúdo que saiu da revisão de hoje não abre: aviso e tela atualizada', () => {
    const a = openNotebook('A', ['2026-12-30']);
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const screen = mountCalendar({}, narrow);
    const button = $('[data-calendar-review]');
    recordOpenLessonReview(a.id, 'A-1', {
      remembered: true,
      content: a.sessoes[0].conteudo,
      hoje: TODAY,
    });
    button.click();
    expect(navigations).toEqual([]);
    expect(notice).toHaveBeenCalledWith('Este conteúdo não está mais na revisão de hoje.');
    expect($('[data-calendar-review]')).toBeNull();
    screen.draw();
  });

  test.each([
    ['Caderno fechado', () => clearNotebooks()],
    [
      'conteúdo apagado',
      () => {
        openNotebookEntries()[0].caderno = { ...openNotebookEntries()[0].caderno, sessoes: [] };
      },
    ],
    [
      'fora do estudo',
      () => {
        openNotebookEntries()[0].caderno.sessoes[0].estudar = false;
      },
    ],
    [
      'em conflito',
      () => {
        openNotebookEntries()[0].conflict = { a: {}, b: {} };
      },
    ],
  ])('%s antes do toque: nada abre', (_name, change) => {
    openNotebook('A', ['2026-12-30']);
    vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    mountCalendar({}, narrow);
    const button = $('[data-calendar-review]');
    change();
    button.click();
    expect(navigations).toEqual([]);
    expect(toast.aviso).toHaveBeenCalledOnce();
  });

  test('os Cadernos fora do calendário são avisados, com o caminho para resolver', () => {
    openNotebook('A', ['2026-12-30']);
    openNotebook('B', ['2026-12-30']);
    openNotebookEntries()[1].conflict = { a: {}, b: {} };
    openLight();
    mountCalendar({}, narrow);
    expect(text($('[data-calendar-notices]'))).toBe(
      'Cadernos fora do calendário, com duas cópias diferentes: 1. Cadernos fora do calendário, à espera do .shn ou do JSON: 1. Ver os Cadernos abertos'
    );
    expect($('[data-calendar-notices] a').getAttribute('href')).toBe('#/revisar?area=cadernos');
    expect($$('[data-calendar-lesson]')).toHaveLength(1);
  });

  test('a virada do dia refaz a tela só quando o dia muda', () => {
    openNotebook('A', ['2026-12-31']);
    const screen = mountCalendar({}, narrow);
    const before = $('[data-day-card]');
    document.dispatchEvent(new Event('visibilitychange'));
    expect($('[data-day-card]')).toBe(before);
    vi.setSystemTime(new Date(2026, 11, 31, 0, 1));
    document.dispatchEvent(new Event('visibilitychange'));
    expect($$('[data-day-card]')[0].dataset.dayCard).toBe('2026-12-31');
    expect($('[data-calendar-review]')).not.toBeNull();
    const now = $('[data-day-card]');
    screen.unmount();
    vi.setSystemTime(new Date(2027, 0, 1, 0, 1));
    document.dispatchEvent(new Event('visibilitychange'));
    expect($('[data-day-card]')).toBe(now);
  });

  test('os dias e os meses seguem o idioma da interface', () => {
    openNotebook('A', ['2026-12-30']);
    mountCalendar({}, wide);
    settings.set('idiomaInterface', 'es-ES');
    document.dispatchEvent(new CustomEvent('idioma-interface-alterado'));
    expect(text($('h1'))).toBe('Calendario de repasos');
    expect(text($('[data-month-title]'))).toBe('diciembre de 2026');
    expect(text($('table th'))).toBe('lun');
  });

  test('sem o tamanho da janela (matchMedia), vale a vista do computador', () => {
    openNotebook('A', ['2026-12-30']);
    mountCalendar();
    expect($('input[value="mes"]').checked).toBe(true);
  });
});

describe('card "Cadernos abertos"', () => {
  const card = () => {
    root.innerHTML = String(notebooksCardHtml());
    return $$('[data-notebook-calendar-open]');
  };

  test('"Calendário de revisões" abre o calendário filtrado pelo Caderno', () => {
    openNotebook('A', ['2026-12-30']);
    const b = openNotebook('B', ['2027-03-01']);
    const buttons = card();
    expect(buttons).toHaveLength(2);
    expect(text(buttons[1])).toBe('📅 Calendário de revisões');
    expect(notebookClick(buttons[1], () => {})).toBe(true);
    expect(last()).toEqual({ route: ROUTES.CALENDAR, params: { caderno: b.id } });
  });

  test('o Caderno de recordação não tem o atalho', () => {
    openNotebook('A', ['2026-12-30'], { revisao: { modo: 'nenhum' } });
    expect(card()).toEqual([]);
  });
});

describe('textos', () => {
  test('todos os textos do calendário estão nos catálogos', () => {
    for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
      const keys = new Set(catalogKeys(language));
      expect(Object.values(CALENDAR_TEXTS).filter((key) => !keys.has(key))).toEqual([]);
    }
  });

  test('singular e plural em português, inglês e russo', () => {
    const totals = (today, overdue) => ({ today, overdue, tomorrow: 0, week: today });
    expect(summaryText(totals(0, 0), 'pt-BR')).toBe('Hoje: nada · Amanhã: 0 · Próximos 7 dias: 0');
    expect(summaryText(totals(1, 1), 'pt-BR')).toContain('Hoje: 1 conteúdo (1 atrasado)');
    expect(summaryText(totals(3, 2), 'pt-BR')).toContain('Hoje: 3 conteúdos (2 atrasados)');
    expect(summaryText(totals(3, 2), 'en-US')).toContain('Today: 3 entries (2 overdue)');
    // Em russo, a forma "Записей: N" serve para qualquer número (2, 5, 21).
    expect(summaryText(totals(21, 5), 'ru-RU')).toContain('Записей: 21 (просрочено: 5)');
  });

  test('a data e a quantidade por extenso', () => {
    const day = { data: '2026-12-12', total: 3, overdue: 1 };
    expect(dayButtonLabel(day, 'pt-BR')).toBe('12 de dezembro, 3 conteúdos, 1 atrasado');
    expect(dayButtonLabel({ ...day, total: 0, overdue: 0 }, 'pt-BR')).toBe(
      '12 de dezembro, Sem revisões'
    );
    expect(dayTitle('2026-12-12', '2026-12-30', 'pt-BR')).toBe('sábado, 12 de dezembro');
  });
});

describe('volta ao calendário (Prompt 6)', () => {
  test('um conteúdo depois de "Mostrar mais" volta à vista, com o foco no botão dele', () => {
    openNotebook('A', Array(8).fill('2026-12-30'));
    const before = mountCalendar({}, narrow);
    finishBack(ROUTES.CALENDAR, root);
    const seventh = () => $('[data-calendar-review="A-7"]');
    expect(seventh()).toBeNull();
    $('[data-show-more]').click();
    seventh().click();
    before.unmount();
    finishBack(last().route, document.createElement('div'));
    mountCalendar({}, narrow);
    expect(seventh()).toBeNull();
    finishBack(ROUTES.CALENDAR, root);
    expect(document.activeElement).toBe(seventh());
  });

  test('um conteúdo à vista recebe o foco direto; o que saiu de hoje não quebra a volta', () => {
    const a = openNotebook('A', ['2026-12-30']);
    const review = () => $('[data-calendar-review]');
    const leave = () => {
      const before = mountCalendar({}, narrow);
      finishBack(ROUTES.CALENDAR, root);
      review().click();
      before.unmount();
      finishBack(last().route, document.createElement('div'));
    };
    leave();
    mountCalendar({}, narrow).unmount();
    finishBack(ROUTES.CALENDAR, root);
    expect(document.activeElement).toBe(review());

    leave();
    recordOpenLessonReview(a.id, 'A-1', {
      remembered: true,
      content: a.sessoes[0].conteudo,
      hoje: TODAY,
    });
    mountCalendar({}, narrow);
    expect(() => finishBack(ROUTES.CALENDAR, root)).not.toThrow();
    expect(review()).toBeNull();
  });
});
