import { beforeEach, describe, expect, test, vi } from 'vitest';
import { settings } from '../js/services/settings.js';
import {
  UI_LANGUAGE_TEXTS,
  applyUiLanguage,
  catalogKeys,
  initUiLanguage,
  translate,
} from '../js/services/i18n.js';

beforeEach(() => {
  settings._reset();
  document.body.innerHTML = `
    <select id="uiLanguage">
      <option value="pt-BR">PT</option>
      <option value="en-US">EN</option>
      <option value="es-ES">ES</option>
    </select>
    <main>
      <p id="menu">Início</p>
      <p id="conteudo" data-i18n-ignore>Início</p>
      <p class="material__text">Início</p>
      <p class="item-list__text">Review</p>
      <button id="acao" aria-label="Alternar tema"></button>
    </main>
  `;
});

describe('idioma da interface', () => {
  test('traduz a interface sem alterar conteúdo marcado como material do usuário', () => {
    applyUiLanguage('en-US');

    expect(document.documentElement.lang).toBe('en-US');
    expect(document.querySelector('#uiLanguage').value).toBe('en-US');
    expect(document.querySelector('#menu').textContent).toBe('Home');
    expect(document.querySelector('#conteudo').textContent).toBe('Início');
    expect(document.querySelector('.material__text').textContent).toBe('Início');
    expect(document.querySelector('.item-list__text').textContent).toBe('Review');
    expect(document.querySelector('#acao').getAttribute('aria-label')).toBe('Toggle theme');
  });

  test('troca entre idiomas usando o texto de origem, sem acumular traduções', () => {
    applyUiLanguage('en-US');
    applyUiLanguage('es-ES');

    expect(document.querySelector('#menu').textContent).toBe('Inicio');
    expect(document.querySelector('#acao').getAttribute('aria-label')).toBe('Cambiar tema');
  });

  test('localiza nomes dos idiomas mesmo quando vêm acompanhados por bandeiras', () => {
    expect(translate('🇧🇷 Português (Brasil)', 'en-US')).toBe('🇧🇷 Portuguese (Brazil)');
  });

  test('localiza rótulos acessíveis do leitor sem traduzir o material do usuário', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<section id="readerText" aria-label="Texto. Clique em uma frase para ouvir a partir dela."><span>Learning by listening</span><button aria-label="Ouvir tradução da frase 2"></button></section>'
    );

    applyUiLanguage('zh-CN');

    const reader = document.querySelector('#readerText');
    expect(reader.getAttribute('aria-label')).toBe('文本。选择一个句子即可从此处开始聆听。');
    expect(reader.querySelector('button').getAttribute('aria-label')).toBe('聆听第 2 句的翻译');
    expect(reader.querySelector('span').textContent).toBe('Learning by listening');
  });

  test('localiza estados dinâmicos e instruções do leitor', () => {
    expect(translate('Frase 2 de 5', 'en-US')).toBe('Sentence 2 of 5');
    expect(translate('Testar voz', 'en-US')).toBe('Test voice');
    expect(translate('📖 Estudar as palavras', 'en-US')).toBe('📖 Study words');
    expect(translate('⚙️ Velocidade por etapa', 'en-US')).toBe('⚙️ Speed by stage');
    expect(translate('Palavra 3 de 12', 'ja-JP')).toBe('単語 3/12');
    expect(translate('Página 2 de 4', 'zh-CN')).toBe('第 2/4 页');
    expect(translate('Idioma da pronúncia', 'fr-FR')).toBe('Langue de prononciation');
  });

  test('aplica a escolha do seletor a telas renderizadas depois da troca', async () => {
    initUiLanguage();
    const selector = document.querySelector('#uiLanguage');
    selector.value = 'en-US';
    selector.dispatchEvent(new Event('change'));
    document.querySelector('main').insertAdjacentHTML('beforeend', '<p>Praticar este texto</p>');

    await vi.waitFor(() => {
      expect(document.querySelector('main p:last-child').textContent).toBe('Practise this text');
    });
    expect(settings.get('idiomaInterface')).toBe('en-US');
  });
});

describe('aviso de falha ao carregar um idioma', () => {
  test('está traduzido em todos os idiomas da interface', () => {
    for (const language of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      expect(translate(UI_LANGUAGE_TEXTS.falha, language)).not.toBe(UI_LANGUAGE_TEXTS.falha);
    }
  });
});

describe('bloco de apoio ao projeto', () => {
  test('traduz títulos, botões e textos alternativos em todos os idiomas da interface', () => {
    const texts = [
      'Apoie o projeto',
      'Pagar com Pix',
      'Copiar endereço',
      'Outras criptomoedas (HiddenSwap)',
      'QR code para apoiar com Pix',
      'Endereço copiado.',
    ];
    for (const language of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      for (const text of texts) expect(translate(text, language)).not.toBe(text);
    }
    expect(translate('💜 Apoie o projeto', 'en-US')).toBe('💜 Support the project');
  });
});

describe('textos dinâmicos e casos-limite', () => {
  test('traduz contadores de itens, frases, páginas e vozes com números', () => {
    expect(translate('Palavra 3 de 5', 'en-US')).toBe('Word 3 of 5');
    expect(translate('Frase 2 de 4', 'es-ES')).toMatch(/2.*4/);
    expect(translate('Página 1 de 2', 'fr-FR')).toMatch(/1.*2/);
    expect(
      translate(
        '3 voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.',
        'en-US'
      )
    ).toMatch(/^3 /);
    expect(translate('Texto sem tradução', 'xx-XX')).toBe('Texto sem tradução');
  });

  test('usa o português para idiomas desconhecidos e funciona sem o seletor na página', () => {
    expect(applyUiLanguage('xx-XX')).toBe('pt-BR');
    document.querySelector('#uiLanguage').remove();
    expect(applyUiLanguage('en-US')).toBe('en-US');
    expect(() => initUiLanguage()).not.toThrow();
  });

  test('traduz textos inseridos depois, inclusive nós de texto soltos e conteúdo alterado', async () => {
    initUiLanguage();
    document.querySelector('#uiLanguage').value = 'en-US';
    document.querySelector('#uiLanguage').dispatchEvent(new Event('change'));

    const newOne = document.createElement('p');
    newOne.textContent = 'Início';
    document.body.append(newOne);
    const loose = document.createElement('p');
    document.body.append(loose);
    await Promise.resolve();
    loose.append(document.createTextNode('Revisar'));
    await vi.waitFor(() => expect(newOne.textContent).toBe('Home'));
    await vi.waitFor(() => expect(loose.textContent).toBe('Review'));

    newOne.firstChild.nodeValue = 'Texto';
    await vi.waitFor(() => expect(newOne.textContent).toBe('Text'));
    newOne.setAttribute('title', 'Alternar tema');
    await vi.waitFor(() => expect(newOne.getAttribute('title')).toBe('Toggle theme'));
  });

  test('nós só com espaços não mudam, em português e nos outros idiomas', () => {
    const main = document.querySelector('main');
    main.innerHTML = '\n  <p>Início</p> \n\t<p>  Revisar \n</p>\n';
    const source = main.innerHTML;
    applyUiLanguage('pt-BR');
    expect(main.innerHTML).toBe(source);
    applyUiLanguage('en-US');
    expect(main.innerHTML).toBe('\n  <p>Home</p> \n\t<p>  Review \n</p>\n');
  });

  test('várias trocas de idioma e a volta devolvem os textos originais, sem mexer no da pessoa', () => {
    const main = document.querySelector('main');
    main.insertAdjacentHTML('beforeend', '\n  <p data-i18n-ignore> Revisar </p>\n  ');
    const source = main.innerHTML;
    for (const language of ['en-US', 'ja-JP', 'fr-FR', 'pt-BR', 'ru-RU', 'es-ES']) {
      applyUiLanguage(language);
      expect(main.querySelector('p:last-child').textContent).toBe(' Revisar ');
    }
    applyUiLanguage('pt-BR');
    expect(main.innerHTML).toBe(source);
  });

  test('uma tela inserida em português não regrava nenhum texto', async () => {
    initUiLanguage();
    const rewrites = [];
    const watcher = new MutationObserver((records) => rewrites.push(...records));
    watcher.observe(document.body, { subtree: true, characterData: true });
    document
      .querySelector('main')
      .insertAdjacentHTML('beforeend', '\n <section>\n  <p> Início </p>\n </section>\n');
    await new Promise((resolve) => setTimeout(resolve));
    watcher.disconnect();
    expect(rewrites).toEqual([]);
  });

  test('sem idioma nas preferências, o seletor começa no português', () => {
    settings.set('idiomaInterface', '');
    initUiLanguage();
    expect(document.querySelector('#uiLanguage').value).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  test('ignora comentários inseridos e texto alterado que saiu da página antes da tradução', async () => {
    applyUiLanguage('en-US');
    settings.set('idiomaInterface', 'en-US');
    initUiLanguage();
    const list = document.querySelector('main');
    list.append(document.createComment('Início'));
    const paragraph = document.createElement('p');
    paragraph.textContent = 'Início';
    list.append(paragraph);
    await Promise.resolve();
    // Alterado e removido na mesma tarefa: quando o observador roda, o texto não tem pai.
    const text = paragraph.firstChild;
    text.nodeValue = 'Revisar';
    text.remove();
    const marker = document.createElement('p');
    marker.textContent = 'Revisar';
    list.append(marker);
    await vi.waitFor(() => expect(marker.textContent).toBe('Review'));
    expect(list.lastChild.previousSibling.textContent).toBe('');
    expect(text.nodeValue).toBe('Revisar');
  });

  test('o português é a origem: não tem catálogo', () => {
    expect(catalogKeys('pt-BR')).toEqual([]);
    expect(catalogKeys('en-US').length).toBeGreaterThan(100);
  });
});
