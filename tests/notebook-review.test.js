/**
 * Tela "Revisar arquivo": o Caderno aberto pelo JSON, pelo PDF ou pelo EPUB aparece numa
 * lista própria, separada dos materiais avulsos.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// pdf.js de mentira: devolve só as propriedades do PDF, onde fica o JSON do Caderno (a
// leitura do PDF de verdade tem testes em notebook-pdf.test.js).
const fakePdf = vi.hoisted(() => ({ keywords: '' }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: fakePdf.keywords } }),
      }),
    }),
  }),
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { TYPES } = await import('../js/config.js');
const { NOTEBOOK_MESSAGES, createNotebook, appendLesson } = await import('../js/study/notebook.js');
const { fullEpubBytes, fullPdfCopy } = await import('./helpers/notebook-copy.js');
const { settings } = await import('../js/services/settings.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { createPackage } = await import('../js/contracts/package.js');
const { toast } = await import('../js/ui/toast.js');
const { UI_LANGUAGES } = await import('../js/config.js');
const { applyUiLanguage, translate } = await import('../js/services/i18n.js');
const { OLD_WORD } = await import('./helpers/lesson.js');
const { NOTEBOOK_STATUS } = await import('../js/study/notebook-study.js');

let root;

const notebook = appendLesson(
  createNotebook(
    { titulo: 'Inglês básico', idioma: 'en-US' },
    { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket', 'train'] } },
    { hoje: new Date(2026, 11, 3) }
  ),
  { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.'] } },
  { hoje: new Date(2026, 11, 4) }
);
const jsonFile = (data, name = 'caderno.json') =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });

function choose(selector, files) {
  const input = root.querySelector(selector);
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

const waitForList = () =>
  vi.waitFor(() => {
    if (root.querySelector('#filesStatus').textContent) throw new Error('lendo');
  });

beforeEach(() => {
  _clearOpenMaterials();
  vi.spyOn(toast, 'info').mockImplementation(() => {});
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  vi.spyOn(toast, 'aviso').mockImplementation(() => {});
  root = document.createElement('div');
  document.body.append(root);
  mountScreen(new ReviewScreen(), root);
});

afterEach(() => {
  root.remove();
  vi.restoreAllMocks();
});

describe('Cadernos abertos', () => {
  test('o JSON do Caderno aparece na lista de cadernos, não na de materiais', async () => {
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#filesInput', [jsonFile(notebook), jsonFile(material, 'm.json')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalled());
    const text = root.querySelector('#materialsArea').textContent;
    expect(text).toContain('Cadernos abertos (1)');
    expect(text).toContain('Inglês básico');
    expect(text).toContain('2 conteúdos');
    expect(text).toContain('Versão 2');
    expect(text).toContain('Arquivos abertos (1)');
    expect(root.querySelectorAll('.material--notebook')).toHaveLength(1);
  });

  test('abrir o mesmo Caderno de novo substitui o anterior', async () => {
    choose('#filesInput', [jsonFile(notebook)]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(1));
    choose('#filesInput', [jsonFile(notebook, 'outro.json')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(2));
    expect(root.querySelectorAll('.material--notebook')).toHaveLength(1);
    expect(root.querySelector('#materialsArea').textContent).toContain('outro.json');
  });

  test('a área de EPUB reconhece o EPUB do Caderno', async () => {
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    choose('#filesInput', [new File([bytes], 'c.epub', { type: 'application/epub+zip' })]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalled());
    expect(root.querySelector('#materialsArea').textContent).toContain('Cadernos abertos (1)');
  });

  test('Caderno leve sozinho pede o .shn ou o JSON; com o JSON, deixa de aguardar', async () => {
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    choose('#filesInput', [new File([bytes], 'leve.epub', { type: 'application/epub+zip' })]);
    await vi.waitFor(() =>
      expect(toast.aviso).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.dependsOnJson)
    );
    const light = root.querySelector('[data-light-notebook]');
    expect(light.textContent).toContain('Aguardando o Caderno');
    expect(light.textContent).toContain(NOTEBOOK_MESSAGES.dependsOnJson);
    expect(light.textContent).toContain('leve.epub');
    expect(light.textContent).toContain(notebook.id);

    choose('#filesInput', [jsonFile(notebook)]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(2));
    expect(root.querySelector('[data-light-notebook]')).toBeNull();
    expect(root.querySelector('#materialsArea').textContent).toContain('Cadernos abertos (1)');
    expect(toast.aviso).toHaveBeenCalledTimes(1);
  });

  test('PDF com a cópia alterada aparece como cópia quebrada e pede o JSON', async () => {
    const copy = await fullPdfCopy(notebook);
    fakePdf.keywords = copy.marcador.replace(/:([0-9a-f]{64}):/, `:${'0'.repeat(64)}:`);
    choose('#filesInput', [new File([new Uint8Array(8)], 'x.pdf', { type: 'application/pdf' })]);
    await vi.waitFor(() => expect(toast.aviso).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.brokenCopy));
    expect(toast.erro).not.toHaveBeenCalled();
    const broken = root.querySelector('[data-broken-notebook]');
    expect(broken.textContent).toContain('Cópia do JSON quebrada');
    expect(broken.textContent).toContain(NOTEBOOK_MESSAGES.brokenCopy);
    expect(broken.textContent).toContain(notebook.id);
  });

  test('Caderno de outra versão é recusado com mensagem', async () => {
    choose('#filesInput', [jsonFile({ ...notebook, versao: 2 })]);
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.versao));
    await waitForList();
    expect(root.querySelector('.material--notebook')).toBeNull();
  });

  test('a lista mostra "conteúdos" nos oito idiomas, sem a palavra antiga', async () => {
    const oneLesson = createNotebook(
      { titulo: 'Outro', idioma: 'en-US' },
      { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] } }
    );
    choose('#filesInput', [jsonFile(notebook), jsonFile(oneLesson, 'outro.json')]);
    await vi.waitFor(() => expect(root.querySelectorAll('.material--notebook')).toHaveLength(2));
    try {
      for (const language of Object.keys(UI_LANGUAGES)) {
        applyUiLanguage(language);
        const text = root.querySelector('#materialsArea').textContent;
        expect(text, language).toContain(translate('2 conteúdos', language));
        expect(text, language).toContain(translate('1 conteúdo', language));
        expect(text, language).not.toMatch(OLD_WORD[language]);
      }
      expect(translate('2 conteúdos', 'en-US')).toBe('2 entries');
      expect(translate('1 conteúdo', 'it-IT')).toBe('1 contenuto');
    } finally {
      applyUiLanguage('pt-BR');
    }
  });

  describe('painel ao abrir o Caderno, com a data de hoje', () => {
    // Estudo em 3 e 4 de dezembro; lições com revisão em 4 e 5 de dezembro.
    const openIn = async (today) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(today);
      choose('#filesInput', [jsonFile(notebook)]);
      await vi.waitFor(() => expect(root.querySelector('[data-notebook-panel]')).not.toBeNull());
      return root.querySelector('[data-notebook-panel]').textContent.replace(/\s+/g, ' ');
    };
    afterEach(() => vi.useRealTimers());

    test('sem revisões para hoje', async () => {
      const text = await openIn(new Date(2026, 11, 3, 10));
      expect(text).toContain('Hoje não tem nada para revisar');
      expect(text).toContain('Sequência atual: 1 dia');
      expect(text).toContain('Recorde: 2 dias');
      expect(text).toContain(NOTEBOOK_STATUS.estudouSemPendentes);
    });

    test('com uma revisão para hoje e a sequência ao vivo', async () => {
      const text = await openIn(new Date(2026, 11, 5, 10));
      expect(text).toContain('Hoje você precisa revisar 2 conteúdos, 1 deles atrasado');
      expect(text).toContain('Sequência atual: 2 dias');
      expect(text).toContain(NOTEBOOK_STATUS.semEstudoComAtrasadas);
    });

    test('com atrasadas e a sequência zerada', async () => {
      const text = await openIn(new Date(2026, 11, 9, 10));
      expect(text).toContain('Hoje você precisa revisar 2 conteúdos, 2 deles atrasados');
      expect(text).toContain('Sequência atual: 0 dias');
      expect(text).toContain('Recorde: 2 dias');
    });

    test('o painel é traduzido nos oito idiomas', async () => {
      await openIn(new Date(2026, 11, 5, 10));
      try {
        for (const language of Object.keys(UI_LANGUAGES)) {
          applyUiLanguage(language);
          const text = root.querySelector('[data-notebook-panel]').textContent;
          for (const original of [
            'Hoje você precisa revisar 2 conteúdos, 1 deles atrasado',
            'Sequência atual: 2 dias',
            'Recorde: 2 dias',
            NOTEBOOK_STATUS.semEstudoComAtrasadas,
          ]) {
            expect(text, language).toContain(translate(original, language));
          }
        }
      } finally {
        applyUiLanguage('pt-BR');
      }
    });
  });

  describe('calendário de estudo do Caderno aberto', () => {
    // Estudo em 3 e 4 de dezembro; aberto no sábado, 5 de dezembro de 2026.
    const TODAY = new Date(2026, 11, 5, 10);
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(TODAY);
    });
    afterEach(() => vi.useRealTimers());

    const calendar = () => root.querySelector('[data-notebook-calendar]');
    const waitForCalendar = () => vi.waitFor(() => expect(calendar()).not.toBeNull());

    const check = () => {
      const block = calendar();
      // Recolhido, com a sequência e o recorde à vista (Prompt 6, parte 1).
      const panel = block.closest('details');
      expect(panel.open).toBe(false);
      expect(panel.querySelector('summary').textContent.replace(/\s+/g, ' ').trim()).toMatch(
        /^Calendário de estudo · Sequência atual: \d+ dias? · Recorde: \d+ dias?$/
      );
      expect(block.hasAttribute('data-i18n-ignore')).toBe(true);
      const days = block.querySelectorAll('td.study-calendar__day');
      expect(days).toHaveLength(84);
      expect(block.querySelectorAll('th[scope="col"]')).toHaveLength(7);
      const studied = block.querySelectorAll('.study-calendar__day--studied');
      expect([...studied].map((td) => td.querySelector('.sr-only').textContent)).toEqual([
        'quinta-feira, 3 de dezembro de 2026: estudou',
        'sexta-feira, 4 de dezembro de 2026: estudou',
      ]);
      const today = block.querySelectorAll('[aria-current="date"]');
      expect(today).toHaveLength(1);
      expect(today[0].querySelector('.sr-only').textContent).toBe(
        'Hoje, sábado, 5 de dezembro de 2026: não estudou'
      );
      // Cada dia tem um rótulo completo para leitores de tela; o número e o "x" ficam ocultos.
      for (const td of days) {
        expect(td.querySelector('.sr-only').textContent).toMatch(
          /: (estudou|não estudou|dia que ainda não chegou)$/
        );
        for (const visible of td.querySelectorAll(':scope > span:not(.sr-only)')) {
          expect(visible.getAttribute('aria-hidden')).toBe('true');
        }
      }
      // As revisões de 4/12 (atrasada) e 5/12 (hoje) já venceram: a próxima é a atrasada
      // (Prompt 20), e não "nenhuma".
      expect(block.textContent.replace(/\s+/g, ' ')).toContain(
        'Próxima revisão: sexta-feira, 4 de dezembro de 2026'
      );
    };

    test('mostra a próxima revisão por extenso: a de hoje, e só futuras', async () => {
      vi.setSystemTime(new Date(2026, 11, 4, 10));
      choose('#filesInput', [jsonFile(notebook)]);
      await waitForCalendar();
      expect(calendar().textContent.replace(/\s+/g, ' ')).toContain(
        'Próxima revisão: sexta-feira, 4 de dezembro de 2026'
      );
    });

    test('só revisões futuras: a mais próxima', async () => {
      vi.setSystemTime(new Date(2026, 11, 3, 10));
      choose('#filesInput', [jsonFile(notebook)]);
      await waitForCalendar();
      expect(calendar().textContent.replace(/\s+/g, ' ')).toContain(
        'Próxima revisão: sexta-feira, 4 de dezembro de 2026'
      );
    });

    test('depois de abrir o JSON', async () => {
      choose('#filesInput', [jsonFile(notebook)]);
      await waitForCalendar();
      check();
    });

    test('depois de abrir o PDF', async () => {
      fakePdf.keywords = (await fullPdfCopy(notebook)).marcador;
      choose('#filesInput', [new File([new Uint8Array(8)], 'c.pdf', { type: 'application/pdf' })]);
      await waitForCalendar();
      check();
    });

    test('depois de abrir o EPUB', async () => {
      const bytes = await fullEpubBytes(notebook);
      choose('#filesInput', [new File([bytes], 'c.epub', { type: 'application/epub+zip' })]);
      await waitForCalendar();
      check();
    });

    test('continua visível ao sair e voltar para a tela', async () => {
      choose('#filesInput', [jsonFile(notebook)]);
      await waitForCalendar();
      root.remove();
      root = document.createElement('div');
      document.body.append(root);
      mountScreen(new ReviewScreen(), root);
      check();
    });

    test('é redesenhado no idioma da interface, com o primeiro dia da semana do idioma', async () => {
      choose('#filesInput', [jsonFile(notebook)]);
      await waitForCalendar();
      try {
        settings.set('idiomaInterface', 'fr-FR');
        applyUiLanguage('fr-FR');
        expect(calendar().textContent).toContain('Période');
        expect(calendar().querySelector('th').textContent).toMatch(/^lun/);
        expect(calendar().textContent).toContain('Prochaine révision');
        settings.set('idiomaInterface', 'ja-JP');
        applyUiLanguage('ja-JP');
        expect(calendar().textContent).toContain('次回の復習');
        expect(calendar().querySelector('th').textContent).toBe('日');
      } finally {
        settings.set('idiomaInterface', 'pt-BR');
        applyUiLanguage('pt-BR');
      }
      expect(calendar().textContent).toContain('Próxima revisão');
      expect(calendar().closest('details').querySelector('summary').textContent).toContain(
        'Calendário de estudo'
      );
    });
  });

  test('limpar cadernos esvazia só a lista de cadernos', async () => {
    choose('#filesInput', [jsonFile(notebook)]);
    await vi.waitFor(() => expect(root.querySelector('#btnClearNotebooks')).not.toBeNull());
    root.querySelector('#btnClearNotebooks').click();
    expect(root.querySelector('.material--notebook')).toBeNull();
    expect(root.querySelector('#materialsArea').textContent.trim()).toBe('');
    expect(root.querySelector('#reviewIntro').hidden).toBe(false);
  });
});
