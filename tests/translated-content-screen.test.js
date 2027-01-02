/**
 * "Texto com tradução" nas telas (Decisão 125): o editor com a tradução de cada trecho desde o zero,
 * "Estudar agora", o "Criar Caderno" que começa por ele e "Este Caderno recebe:" ao criar e no Caderno
 * aberto. Nada é guardado no navegador.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

const { ContentEditorScreen } = await import('../js/screens/ContentEditorScreen.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { clearNotebooks, openCreatedNotebook, openNotebookEntries } =
  await import('../js/ui/openNotebooks.js');
const { openCreateWrittenNotebook } = await import('../js/ui/writtenLesson.js');
const { openCreateNotebook } = await import('../js/ui/notebookActions.js');
const { openAppendLesson } = await import('../js/ui/addToNotebook.js');
const { PASSAGE_TEXTS } = await import('../js/ui/passageTranslations.js');
const { RECEIVED_TYPES_TEXTS } = await import('../js/ui/receivedTypes.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { finishBack, rememberOpener } = await import('../js/ui/backLink.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { UI_LANGUAGES } = await import('../js/config.js');

const DAY = new Date(2027, 0, 2, 9, 0);
let root;
let screen;
const $ = (selector, host = root) => host.querySelector(selector);
const $$ = (selector, host = root) => [...host.querySelectorAll(selector)];
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const dialog = () => [...document.querySelectorAll('dialog')].at(-1);
function fill(target, value, event = 'input') {
  const field = typeof target === 'string' ? $(target) : target;
  field.value = value;
  field.dispatchEvent(new Event(event, { bubbles: true }));
}
const inputs = (host = root) => $$('[data-content-translation]', host);
const pending = () => $$('.content-passage--new').length;

function mount(type = 'traduzido', params = {}, deps = {}) {
  screen = new ContentEditorScreen(type, params, { hoje: () => DAY, ...deps });
  mountScreen(screen, root);
  return screen;
}

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  _clearOpenMaterials();
  clearNotebooks();
  root = document.createElement('div');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  screen?.unmount();
  screen = undefined;
  root.remove();
});

describe('editor', () => {
  test('sem texto, a ajuda; com texto, um campo por trecho e a contagem', () => {
    mount();
    expect(text($('[data-content-translations]'))).toContain(PASSAGE_TEXTS.vazio);
    fill('[data-content-text]', 'I live here. The rent went up.');
    expect(inputs()).toHaveLength(2);
    expect(text($('[data-translation-count]'))).toBe('Tradução de cada trecho · 0 de 2');
    const [first] = inputs();
    fill(first, 'Moro aqui.');
    // O campo continua o mesmo, para não perder o foco.
    expect(inputs()[0]).toBe(first);
    expect(text($('[data-translation-count]'))).toBe('Tradução de cada trecho · 1 de 2');
    expect(pending()).toBe(1);
    // A prévia do livro acompanha: cada trecho com a tradução dele.
    expect($$('[data-preview-passage]').map(text)).toEqual([
      'I live here.Moro aqui.',
      'The rent went up.…',
    ]);
  });

  test('corrigir um trecho e escrever outro mantêm as traduções', () => {
    mount();
    fill('[data-content-text]', 'I live here. The rent went up.');
    fill(inputs()[0], 'Moro aqui.');
    fill(inputs()[1], 'O aluguel subiu.');
    fill('[data-content-text]', 'I live here. The rent rose.');
    expect(inputs().map((i) => i.value)).toEqual(['Moro aqui.', 'O aluguel subiu.']);
    fill('[data-content-text]', 'Hello. I live here. The rent rose.');
    expect(inputs().map((i) => i.value)).toEqual(['', 'Moro aqui.', 'O aluguel subiu.']);
  });

  test('"Estudar agora" leva o texto com as traduções e o idioma delas', () => {
    const study = vi.fn();
    mount('traduzido', {}, { study });
    fill('[data-content-text]', 'I live here.');
    fill(inputs()[0], 'Vivo aquí.');
    fill('#contentTargetLanguage', 'es-ES', 'change');
    $('[data-content-study]').click();
    expect(study).toHaveBeenCalledWith(
      expect.objectContaining({
        tipoConteudo: 'traduzido',
        traducaoAlinhada: ['Vivo aquí.'],
        idiomaDestino: 'es-ES',
      }),
      true
    );
    // Um toque ao lado do botão não faz nada.
    $('[data-content-study-slot]').click();
    expect(study).toHaveBeenCalledTimes(1);
  });

  test('trocar o tipo tira e devolve os trechos, com o que já foi escrito', () => {
    mount();
    fill('[data-content-text]', 'I live here.');
    fill(inputs()[0], 'Moro aqui.');
    fill('[data-content-type]', 'livre', 'change');
    expect($('[data-content-translations]')).toBeNull();
    expect($('[data-content-study]')).toBeNull();
    fill('[data-content-type]', 'traduzido', 'change');
    expect(inputs().map((i) => i.value)).toEqual(['Moro aqui.']);
    expect($('[data-content-study]')).not.toBeNull();
  });

  test('trocar o idioma do texto redesenha os trechos', () => {
    mount();
    fill('[data-content-text]', 'I live here.');
    const [before] = inputs();
    fill('[data-content-language]', 'en-GB', 'change');
    expect(inputs()[0]).not.toBe(before);
  });

  test('a volta: Idiomas pelo cartão, com o foco nele; o início, pelo arquivo aberto lá', () => {
    mount();
    expect($('.content-bar__back a').getAttribute('href')).toBe('#/idiomas');
    finishBack('conteudo/traduzido', root);
    const languages = document.createElement('div');
    languages.innerHTML = '<a href="#/conteudo/traduzido">x</a>';
    document.body.append(languages);
    finishBack('idiomas', languages);
    expect(document.activeElement).toBe(languages.firstChild);
    languages.remove();
    screen.unmount();
    rememberOpener('conteudo/traduzido', { from: '', focus: '#btnOpenSaved' });
    mount();
    expect($('.content-bar__back a').getAttribute('href')).toBe('#/');
  });

  test('editar no Caderno: salva pela metade, sem o aviso da falta', async () => {
    openCreatedNotebook(
      createWrittenNotebook(
        {
          titulo: 'Meu inglês',
          idioma: 'en-US',
          licao: { tipo: 'traduzido', texto: 'One. Two.', traducaoAlinhada: ['Um.', '…'] },
        },
        { hoje: DAY }
      )
    );
    const { id, caderno } = openNotebookEntries()[0];
    const confirmMissing = vi.fn();
    const back = vi.fn();
    const edicao = { caderno: id, licao: caderno.sessoes[0].id };
    mount('traduzido', { edicao }, { confirmMissing, back });
    // No Caderno, estuda-se pela revisão.
    expect($('[data-content-study]')).toBeNull();
    expect(inputs().map((i) => i.value)).toEqual(['Um.', '']);
    fill('[data-content-text]', 'One. Two. Three.');
    await screen.saveToNotebook();
    expect(confirmMissing).not.toHaveBeenCalled();
    expect(back).toHaveBeenCalled();
    expect(openNotebookEntries()[0].caderno.sessoes[0].conteudo.traducaoAlinhada).toEqual([
      'Um.',
      '…',
      '…',
    ]);
  });

  test('"Novo conteúdo" de um Caderno de Idiomas vem no idioma dele', () => {
    for (const [titulo, idioma, tipo] of [
      ['Francês', 'fr-FR', 'idiomas'],
      ['Tudo', 'fr-FR', 'misto'],
    ]) {
      openCreatedNotebook(
        createWrittenNotebook(
          { titulo, idioma, tipo, licao: { tipo: 'palavras', texto: 'pomme' } },
          { hoje: DAY }
        )
      );
    }
    const [french, mixed] = openNotebookEntries();
    mount('traduzido', { destino: french.id });
    expect($('[data-content-language]').value).toBe('fr-FR');
    // O conteúdo entra no Caderno, com as etiquetas, e se estuda no card.
    expect($('[data-content-study]')).toBeNull();
    screen.unmount();
    mount('traduzido', { destino: mixed.id });
    expect($('[data-content-language]').value).toBe('en-US');
  });
});

describe('"Este Caderno recebe:"', () => {
  const types = (host) => $$('[data-received-type]', host).map(text);

  test('ao criar: os quatro tipos de Idiomas; no Misto, todos', () => {
    openCreateWrittenNotebook();
    const d = dialog();
    expect(types(d)).toEqual(['📖 Palavras', '💬 Frases', '🎧 Texto', '🔁 Texto com tradução']);
    expect(text(d)).toContain('Por qual conteúdo você quer começar?');
    fill($('#notebookType', d), 'misto', 'change');
    expect(types(d)).toEqual([]);
    expect(text($('[data-received-types]', d))).toContain(RECEIVED_TYPES_TEXTS.todos);
    fill($('#notebookType', d), 'musica', 'change');
    expect(types(d)[0]).toBe('Letra');
  });

  test('no Caderno aberto: quantos conteúdos de cada tipo', () => {
    openCreatedNotebook(
      createWrittenNotebook(
        { titulo: 'Meu inglês', idioma: 'en-US', licao: { tipo: 'palavras', texto: 'apple' } },
        { hoje: DAY }
      )
    );
    screen = new ReviewScreen({ area: 'cadernos' });
    mountScreen(screen, root);
    expect(types(root)).toEqual([
      '📖 Palavras 1',
      '💬 Frases nenhum ainda',
      '🎧 Texto nenhum ainda',
      '🔁 Texto com tradução nenhum ainda',
    ]);
    screen = undefined;
  });
});

describe('"Criar Caderno" que começa por um Texto com tradução', () => {
  test('a tradução de cada trecho é escrita ali e entra no Caderno', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => DAY });
    const d = dialog();
    expect($('[data-written-translations]', d).hidden).toBe(true);
    fill($('[data-lesson-type-select]', d), 'traduzido', 'change');
    fill($('#writtenLessonText', d), 'I live here. The rent went up.');
    fill(inputs(d)[1], 'O aluguel subiu.');
    expect(text($('[data-translation-count]', d))).toBe('Tradução de cada trecho · 1 de 2');
    fill($('#writtenLanguage', d), 'en-GB', 'change');
    expect(inputs(d)[1].value).toBe('O aluguel subiu.');
    $('[data-create-notebook]', d).click();
    const { notebook } = await closed;
    expect(notebook.sessoes[0]).toMatchObject({
      tipo: 'traduzido',
      conteudo: { traducaoAlinhada: ['…', 'O aluguel subiu.'] },
    });
  });

  test('corrigir o texto mantém a tradução, e o idioma dela é escolhido ali', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => DAY });
    const d = dialog();
    expect($('[data-written-target]', d).hidden).toBe(true);
    fill($('[data-lesson-type-select]', d), 'traduzido', 'change');
    expect($('[data-written-target]', d).hidden).toBe(false);
    fill($('#writtenTargetLanguage', d), 'es-ES', 'change');
    fill($('#writtenLessonText', d), 'I live hre.');
    fill(inputs(d)[0], 'Vivo aquí.');
    fill($('#writtenLessonText', d), 'I live here.');
    expect(inputs(d)[0].value).toBe('Vivo aquí.');
    $('[data-create-notebook]', d).click();
    const { notebook } = await closed;
    expect(notebook.sessoes[0].conteudo).toMatchObject({
      traducaoAlinhada: ['Vivo aquí.'],
      idiomaDestino: 'es-ES',
    });
  });
});

describe('do estudo para o Caderno', () => {
  const studied = () => ({
    ...createWrittenNotebook(
      {
        idioma: 'en-US',
        licao: { tipo: 'texto', texto: 'I live here.', traducaoAlinhada: ['…'] },
      },
      { hoje: DAY }
    ).sessoes[0].conteudo,
    tipoConteudo: 'traduzido',
  });

  test('"Criar Caderno" mantém o tipo, também ao trocar o tipo do Caderno', async () => {
    const closed = openCreateNotebook(studied(), { hoje: () => DAY, onCreated: () => {} });
    const d = dialog();
    expect($('[data-lesson-type-select]', d).value).toBe('traduzido');
    fill($('#notebookType', d), 'anotacoes', 'change');
    expect($('[data-lesson-type-select]', d).value).toBe('traduzido');
    $('[data-create-notebook]', d).click();
    expect((await closed).sessoes[0].tipo).toBe('traduzido');
  });

  test('"Adicionar ao caderno" mantém o tipo', () => {
    const notebook = createWrittenNotebook(
      { idioma: 'en-US', titulo: 'English', licao: { tipo: 'palavras', texto: 'rent' } },
      { hoje: DAY }
    );
    openCreatedNotebook(notebook);
    openAppendLesson(studied(), { hoje: () => DAY });
    expect($('[data-lesson-type-select]', dialog()).value).toBe('traduzido');
  });
});

test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('textos em %s', async (code) => {
  const { default: catalog } = await import(`../js/i18n/${code}.js`);
  for (const key of [...Object.values(PASSAGE_TEXTS), ...Object.values(RECEIVED_TYPES_TEXTS)]) {
    expect(Object.hasOwn(catalog, key), `${code}: ${key}`).toBe(true);
  }
});
