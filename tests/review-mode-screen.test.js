/**
 * Modo de revisão e "Estudar este conteúdo" no card "Cadernos abertos" (E01): a marca "Fora do
 * estudo" na lista de lições, a linha do modo e, no Caderno de recordação, nenhuma cobrança.
 * Só leitura: nesta etapa não há controle para mudar os campos (Decisão 53e).
 */
import fixtureJson from './fixtures/notebook-review-modes.json';
import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { settings } from '../js/services/settings.js';
import { validateNotebook } from '../js/study/notebook.js';
import { lessonListHtml } from '../js/ui/notebookActions.js';
import { notebookCalendarHtml } from '../js/ui/notebookCalendar.js';
import { toast } from '../js/ui/toast.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';

const TODAY = new Date(2026, 11, 5, 9, 0);
const fixture = validateNotebook(fixtureJson);
const keepsake = validateNotebook({ ...fixture, revisao: { modo: 'nenhum' } });
const mount = (template) => {
  const div = document.createElement('div');
  div.innerHTML = String(template);
  document.body.append(div);
  return div;
};

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
  document.body.innerHTML = '';
});

describe('lista de lições', () => {
  test('"Fora do estudo" em texto nas lições desmarcadas, com as datas guardadas', () => {
    const list = mount(lessonListHtml(fixture, 'pt-BR'));
    const items = [...list.querySelectorAll('[data-lesson]')];
    expect(items.map((li) => Boolean(li.querySelector('[data-out-of-study]')))).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(items[1].querySelector('[data-out-of-study]').textContent.trim()).toBe('Fora do estudo');
    expect(items[1].querySelector('[data-lesson-dates]').textContent).toContain('Revisar em');
  });

  test('traduzida no idioma da interface', () => {
    const list = mount(lessonListHtml(fixture, 'en-US'));
    expect(list.querySelector('[data-out-of-study]').textContent.trim()).toBe('Not studied');
  });
});

describe('painel do card', () => {
  test('linha do modo e próxima revisão só das lições marcadas', () => {
    const block = mount(notebookCalendarHtml(fixture, { hoje: TODAY, idioma: 'pt-BR' }));
    expect(block.querySelector('[data-review-mode]').textContent).toMatch(
      /Modo de revisão:\s+A cada 7 dias/
    );
    expect(block.textContent).toContain('Próxima revisão');
  });

  test('Caderno de recordação: sem "Próxima revisão", com "Sem revisão"', () => {
    const block = mount(notebookCalendarHtml(keepsake, { hoje: TODAY, idioma: 'pt-BR' }));
    expect(block.textContent).not.toContain('Próxima revisão');
    expect(block.querySelector('[data-review-mode]').textContent).toContain('Sem revisão');
  });

  test.each([
    ['Caderno de teste', fixture, true],
    ['Caderno de recordação', keepsake, false],
  ])('card aberto na tela Revisar: %s', async (_, notebook, charges) => {
    _clearOpenMaterials();
    const root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
    const input = root.querySelector('#filesInput');
    const file = new File([JSON.stringify(notebook)], 'caderno.json', {
      type: 'application/json',
    });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(root.querySelector('[data-notebook-panel]')).not.toBeNull());
    const panel = root.querySelector('[data-notebook-panel]');
    expect(Boolean(panel.querySelector('.material__reviews'))).toBe(charges);
    expect(root.querySelectorAll('[data-out-of-study]')).toHaveLength(2);
    expect(panel.textContent.includes('Caderno de recordação: sem revisões programadas')).toBe(
      !charges
    );
    const badges = root.querySelector('.material__badges').textContent;
    expect(/Revisão|Revisar/.test(badges)).toBe(charges);
  });
});
