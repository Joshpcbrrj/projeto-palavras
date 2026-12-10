import { beforeEach, describe, expect, test, vi } from 'vitest';
import { settings } from '../js/services/settings.js';
import {
  aplicarIdiomaInterface,
  chavesDoCatalogo,
  iniciarIdiomaInterface,
  traduzir,
} from '../js/services/i18n.js';

beforeEach(() => {
  settings._resetar();
  document.body.innerHTML = `
    <select id="idiomaInterface">
      <option value="pt-BR">PT</option>
      <option value="en-US">EN</option>
      <option value="es-ES">ES</option>
    </select>
    <main>
      <p id="menu">Início</p>
      <p id="conteudo" data-i18n-ignore>Início</p>
      <p class="material__texto">Início</p>
      <p class="lista-itens__texto">Review</p>
      <button id="acao" aria-label="Alternar tema"></button>
    </main>
  `;
});

describe('idioma da interface', () => {
  test('traduz a interface sem alterar conteúdo marcado como material do usuário', () => {
    aplicarIdiomaInterface('en-US');

    expect(document.documentElement.lang).toBe('en-US');
    expect(document.querySelector('#idiomaInterface').value).toBe('en-US');
    expect(document.querySelector('#menu').textContent).toBe('Home');
    expect(document.querySelector('#conteudo').textContent).toBe('Início');
    expect(document.querySelector('.material__texto').textContent).toBe('Início');
    expect(document.querySelector('.lista-itens__texto').textContent).toBe('Review');
    expect(document.querySelector('#acao').getAttribute('aria-label')).toBe('Toggle theme');
  });

  test('troca entre idiomas usando o texto de origem, sem acumular traduções', () => {
    aplicarIdiomaInterface('en-US');
    aplicarIdiomaInterface('es-ES');

    expect(document.querySelector('#menu').textContent).toBe('Inicio');
    expect(document.querySelector('#acao').getAttribute('aria-label')).toBe('Cambiar tema');
  });

  test('localiza nomes dos idiomas mesmo quando vêm acompanhados por bandeiras', () => {
    expect(traduzir('🇧🇷 Português (Brasil)', 'en-US')).toBe('🇧🇷 Portuguese (Brazil)');
  });

  test('localiza rótulos acessíveis do leitor sem traduzir o material do usuário', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<section id="leitorTexto" aria-label="Texto. Clique em uma frase para ouvir a partir dela."><span>Learning by listening</span><button aria-label="Ouvir tradução da frase 2"></button></section>'
    );

    aplicarIdiomaInterface('zh-CN');

    const leitor = document.querySelector('#leitorTexto');
    expect(leitor.getAttribute('aria-label')).toBe('文本。选择一个句子即可从此处开始聆听。');
    expect(leitor.querySelector('button').getAttribute('aria-label')).toBe('聆听第 2 句的翻译');
    expect(leitor.querySelector('span').textContent).toBe('Learning by listening');
  });

  test('localiza estados dinâmicos e instruções do leitor', () => {
    expect(traduzir('Frase 2 de 5', 'en-US')).toBe('Sentence 2 of 5');
    expect(traduzir('Testar voz', 'en-US')).toBe('Test voice');
    expect(traduzir('📖 Estudar as palavras', 'en-US')).toBe('📖 Study words');
    expect(traduzir('⚙️ Velocidade por etapa', 'en-US')).toBe('⚙️ Speed by stage');
    expect(traduzir('Palavra 3 de 12', 'ja-JP')).toBe('単語 3/12');
    expect(traduzir('Página 2 de 4', 'zh-CN')).toBe('第 2/4 页');
    expect(traduzir('Idioma da pronúncia', 'fr-FR')).toBe('Langue de prononciation');
  });

  test('aplica a escolha do seletor a telas renderizadas depois da troca', async () => {
    iniciarIdiomaInterface();
    const seletor = document.querySelector('#idiomaInterface');
    seletor.value = 'en-US';
    seletor.dispatchEvent(new Event('change'));
    document.querySelector('main').insertAdjacentHTML('beforeend', '<p>Seu material</p>');

    await vi.waitFor(() => {
      expect(document.querySelector('main p:last-child').textContent).toBe('Your material');
    });
    expect(settings.get('idiomaInterface')).toBe('en-US');
  });
});

describe('bloco de apoio ao projeto', () => {
  test('traduz títulos, botões e textos alternativos em todos os idiomas da interface', () => {
    const textos = [
      'Apoie o projeto',
      'Pagar com Pix',
      'Copiar endereço',
      'Outras criptomoedas (HiddenSwap)',
      'QR code para apoiar com Pix',
      'Endereço copiado.',
    ];
    for (const idioma of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      for (const texto of textos) expect(traduzir(texto, idioma)).not.toBe(texto);
    }
    expect(traduzir('💜 Apoie o projeto', 'en-US')).toBe('💜 Support the project');
  });
});

describe('textos dinâmicos e casos-limite', () => {
  test('traduz contadores de itens, frases, páginas e vozes com números', () => {
    expect(traduzir('Palavra 3 de 5', 'en-US')).toBe('Word 3 of 5');
    expect(traduzir('Frase 2 de 4', 'es-ES')).toMatch(/2.*4/);
    expect(traduzir('Página 1 de 2', 'fr-FR')).toMatch(/1.*2/);
    expect(
      traduzir(
        '3 voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.',
        'en-US'
      )
    ).toMatch(/^3 /);
    expect(traduzir('Texto sem tradução', 'xx-XX')).toBe('Texto sem tradução');
  });

  test('usa o português para idiomas desconhecidos e funciona sem o seletor na página', () => {
    expect(aplicarIdiomaInterface('xx-XX')).toBe('pt-BR');
    document.querySelector('#idiomaInterface').remove();
    expect(aplicarIdiomaInterface('en-US')).toBe('en-US');
    expect(() => iniciarIdiomaInterface()).not.toThrow();
  });

  test('traduz textos inseridos depois, inclusive nós de texto soltos e conteúdo alterado', async () => {
    iniciarIdiomaInterface();
    document.querySelector('#idiomaInterface').value = 'en-US';
    document.querySelector('#idiomaInterface').dispatchEvent(new Event('change'));

    const novo = document.createElement('p');
    novo.textContent = 'Início';
    document.body.append(novo);
    const solto = document.createElement('p');
    document.body.append(solto);
    await Promise.resolve();
    solto.append(document.createTextNode('Revisar'));
    await vi.waitFor(() => expect(novo.textContent).toBe('Home'));
    await vi.waitFor(() => expect(solto.textContent).toBe('Review'));

    novo.firstChild.nodeValue = 'Texto';
    await vi.waitFor(() => expect(novo.textContent).toBe('Text'));
    novo.setAttribute('title', 'Alternar tema');
    await vi.waitFor(() => expect(novo.getAttribute('title')).toBe('Toggle theme'));
  });

  test('sem idioma nas preferências, o seletor começa no português', () => {
    settings.set('idiomaInterface', '');
    iniciarIdiomaInterface();
    expect(document.querySelector('#idiomaInterface').value).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  test('ignora comentários inseridos e texto alterado que saiu da página antes da tradução', async () => {
    aplicarIdiomaInterface('en-US');
    settings.set('idiomaInterface', 'en-US');
    iniciarIdiomaInterface();
    const lista = document.querySelector('main');
    lista.append(document.createComment('Início'));
    const paragrafo = document.createElement('p');
    paragrafo.textContent = 'Início';
    lista.append(paragrafo);
    await Promise.resolve();
    // Alterado e removido na mesma tarefa: quando o observador roda, o texto não tem pai.
    const texto = paragrafo.firstChild;
    texto.nodeValue = 'Revisar';
    texto.remove();
    const marcador = document.createElement('p');
    marcador.textContent = 'Revisar';
    lista.append(marcador);
    await vi.waitFor(() => expect(marcador.textContent).toBe('Review'));
    expect(lista.lastChild.previousSibling.textContent).toBe('');
    expect(texto.nodeValue).toBe('Revisar');
  });

  test('o português é a origem: não tem catálogo', () => {
    expect(chavesDoCatalogo('pt-BR')).toEqual([]);
    expect(chavesDoCatalogo('en-US').length).toBeGreaterThan(100);
  });
});
