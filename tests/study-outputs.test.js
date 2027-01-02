/** "Guardar este estudo" e a volta das telas de estudo (Prompt 6, parte 3). */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { createPackage } from '../js/contracts/package.js';
import { ROUTES, setNavigator } from '../js/core/nav.js';
import { StudyScreen } from '../js/screens/StudyScreen.js';
import { TextScreen } from '../js/screens/TextScreen.js';
import { catalogKeys } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { finishBack, openFrom } from '../js/ui/backLink.js';
import { STUDY_OUTPUT_TEXTS } from '../js/ui/studyOutputs.js';
import { clearNotebooks, hasPendingReviewDownload } from '../js/ui/openNotebooks.js';

let root;
let screen;

beforeEach(() => {
  settings._reset();
  settings.set('audioAutomatico', false);
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  clearNotebooks();
  screen?.unmount();
  screen = null;
  setNavigator(() => {});
  vi.restoreAllMocks();
});

const $ = (selector) => root.querySelector(selector);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const summary = () => $('[data-more-summary]').textContent;

function mount(created) {
  screen = created;
  mountScreen(screen, root);
}

/** Uma sessão de Palavras encerrada no primeiro item. */
function endWords(params = {}) {
  mount(new StudyScreen('palavras', { itens: ['apple', 'house'], idioma: 'en-US', ...params }));
  $('#btnStart').click();
  $('#btnEnd').click();
}

describe('fim do estudo de Palavras e Frases', () => {
  test('o título, o resultado com as ações dele e, embaixo, o que dá para guardar', () => {
    endWords();
    expect(text($('h1'))).toBe('Idiomas · Palavras');
    const cards = [...root.querySelectorAll('.card')];
    const result = cards.findIndex((card) => card.matches('.result'));
    const outputs = cards.findIndex((card) => card.matches('[data-study-outputs]'));
    expect(result).toBeLessThan(outputs);
    for (const id of ['btnAgain', 'btnList', 'btnNew', 'itemList']) {
      expect(cards[result].querySelector(`#${id}`), id).not.toBeNull();
    }
    expect([...cards[outputs].querySelectorAll('h2, h3')].map(text)).toEqual([
      'Guardar este estudo',
      'Guardar no Caderno',
      'Baixar',
      'Continuar depois',
    ]);
    expect($('#studyChangesNotice').hidden).toBe(false);
  });

  test('"Opções dos arquivos" começa recolhida e diz os valores de agora', () => {
    endWords();
    const options = $('[data-more-options]');
    expect(options.open).toBe(false);
    expect(summary()).toBe(
      'Itens (Estudadas: 1), palavras importantes (não) e tradução no final (sim)'
    );
    $('input[name="pdfItens"][value="todos"]').click();
    $('#pdfIncludeFavorites').click();
    $('#includeTranslation').click();
    expect(summary()).toBe(
      'Itens (Todas: 2), palavras importantes (sim) e tradução no final (não)'
    );
  });

  test('o resumo acompanha a troca do idioma da interface, sem mudar as escolhas', () => {
    endWords();
    document.dispatchEvent(
      new CustomEvent('idioma-interface-alterado', { detail: { idioma: 'en-US' } })
    );
    expect(summary()).toBe(
      'Items (Studied: 1), important words (no), and translation at the end (yes)'
    );
  });

  test('o material em português não fala em tradução', () => {
    endWords({ idioma: 'pt-BR' });
    expect(summary()).toBe('Itens (Estudadas: 1) e palavras importantes (não)');
  });
});

describe('o aviso depois de guardar num Caderno', () => {
  const dialog = () => [...document.querySelectorAll('dialog')].at(-1);

  /** Cria o Caderno e baixa um arquivo dele. */
  async function createAndDownload(format) {
    $('#btnCreateNotebook').click();
    dialog().querySelector('[data-create-notebook]').click();
    const panel = dialog();
    const button = panel.querySelector(`[data-download="${format}"]`);
    button.click();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
  }

  beforeEach(() => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    URL.createObjectURL ??= () => 'blob:teste';
    URL.revokeObjectURL ??= () => {};
  });
  afterEach(() => document.querySelectorAll('dialog').forEach((d) => d.remove()));

  test('em Palavras, sai quando o estudo entra no Caderno, que passa a avisar até o download', async () => {
    endWords();
    $('#btnCreateNotebook').click();
    expect($('#studyChangesNotice').hidden).toBe(false);
    dialog().querySelector('[data-create-notebook]').click();
    expect($('#studyChangesNotice').hidden).toBe(true);
    expect(screen.canLeave()).toBe(true);
    expect(hasPendingReviewDownload()).toBe(true);
    const button = dialog().querySelector('[data-download="json"]');
    button.click();
    await vi.waitFor(() => expect(hasPendingReviewDownload()).toBe(false));
  });

  test('em Palavras, um estudo novo começado antes do fim do download continua com o aviso', async () => {
    endWords();
    $('#btnCreateNotebook').click();
    dialog().querySelector('[data-create-notebook]').click();
    const button = dialog().querySelector('[data-download="json"]');
    button.click();
    $('#btnAgain').click();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(screen.pendingChanges).toBe(true);
  });

  test('em Textos, só sai se o texto ainda é o que foi guardado', async () => {
    mount(new TextScreen());
    const write = (value) => {
      $('#textContent').value = value;
      $('#textContent').dispatchEvent(new Event('input'));
    };
    write('Good morning.');
    $('#btnCreateNotebook').click();
    dialog().querySelector('[data-create-notebook]').click();
    const button = dialog().querySelector('[data-download="json"]');
    write('Good evening.');
    button.click();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect($('#textChangesNotice').hidden).toBe(false);
    await createAndDownload('json');
    expect($('#textChangesNotice').hidden).toBe(true);
  });
});

describe('Textos', () => {
  test('praticar vem antes de guardar, e o aviso só aparece com alterações', () => {
    mount(new TextScreen());
    expect(text($('h1'))).toBe('Idiomas · Textos');
    const titles = [...root.querySelectorAll('h2')].map(text);
    expect(titles.slice(-2)).toEqual(['Praticar este texto', 'Guardar este estudo']);
    expect($('#textChangesNotice').hidden).toBe(true);
    $('#textContent').value = 'Good morning.';
    $('#textContent').dispatchEvent(new Event('input'));
    expect($('#textChangesNotice').hidden).toBe(false);
  });

  test('"Opções dos arquivos" só existe quando há tradução para incluir', () => {
    mount(new TextScreen());
    const area = $('.translation-area');
    expect(area.querySelector('[data-more-options]')).not.toBeNull();
    const choose = (language) => {
      $('#textLanguage').value = language;
      $('#textLanguage').dispatchEvent(new Event('change'));
    };
    choose('pt-BR');
    expect(area.hidden).toBe(true);
    choose('en-US');
    expect(area.hidden).toBe(false);
    expect(summary()).toBe('Tradução no final (sim)');
    $('#includeTranslation').click();
    expect(summary()).toBe('Tradução no final (não)');
  });
});

describe('"← Voltar" da configuração', () => {
  const material = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['a'] });

  test('com um material, leva à tela de origem; sem origem, aos arquivos abertos', () => {
    const routes = [];
    setNavigator((route) => routes.push(route));
    mount(new StudyScreen('palavras', { itens: ['a'], material }));
    $('#btnBackText').click();
    openFrom(ROUTES.WORDS, { from: ROUTES.QUEUE, focus: '#nada' });
    finishBack(ROUTES.WORDS, root);
    $('#btnBackText').click();
    expect(routes).toEqual([ROUTES.REVISAR, ROUTES.WORDS, ROUTES.QUEUE]);
  });
});

test('os textos existem nos 8 idiomas', () => {
  for (const language of Object.keys(UI_LANGUAGES).filter((code) => code !== 'pt-BR')) {
    const keys = new Set(catalogKeys(language));
    for (const key of Object.values(STUDY_OUTPUT_TEXTS)) {
      expect(keys.has(key), `${language}: ${key}`).toBe(true);
    }
  }
});
