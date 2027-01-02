import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { LanguagesScreen } from '../js/screens/LanguagesScreen.js';
import { SupportScreen } from '../js/screens/SupportScreen.js';
import { finishBack } from '../js/ui/backLink.js';
import { toast } from '../js/ui/toast.js';

let root;

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  delete navigator.clipboard;
  vi.restoreAllMocks();
});

const setClipboard = (value) =>
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value });

const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();

describe('subpágina Idiomas (E13)', () => {
  test('título, "Voltar ao início" e os quatro modos, cada um com a sua rota', () => {
    mountScreen(new LanguagesScreen(), root);
    expect(text(root.querySelector('h1'))).toBe('Idiomas');
    expect(root.querySelector('a[href="#/"]').textContent).toContain('Voltar ao início');
    const modes = [...root.querySelectorAll('.mode-grid .mode')];
    expect(
      modes.map((m) => [m.getAttribute('href'), text(m.querySelector('.mode__title'))])
    ).toEqual([
      ['#/texto', 'Textos'],
      ['#/frases', 'Frases'],
      ['#/palavras', 'Palavras'],
      ['#/conteudo/traduzido', 'Texto com tradução'],
    ]);
    expect(text(modes[0])).toContain('Cole um texto para ouvir frase a frase');
  });

  test('"Criar Caderno de Idiomas" abre o "Criar Caderno" com o tipo Idiomas', async () => {
    const created = { id: 'c1' };
    const create = vi.fn(async () => ({ notebook: created }));
    const open = vi.fn();
    const go = vi.fn();
    mountScreen(new LanguagesScreen({ create, open, go }), root);
    const button = root.querySelector('#btnCreateLanguagesNotebook');
    expect(text(button)).toBe('📓 Criar Caderno de Idiomas');
    button.click();
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('revisar?area=cadernos'));
    expect(create).toHaveBeenCalledWith({ tipo: 'idiomas' });
    expect(open).toHaveBeenCalledWith(created, { previousType: undefined });
    // Pelo "voltar" do navegador, o foco volta ao botão.
    finishBack('revisar', root);
    finishBack('idiomas', root);
    expect(document.activeElement).toBe(button);
  });

  test('"Abrir marcador" também fica na subpágina, num grupo separado do Caderno', () => {
    mountScreen(new LanguagesScreen(), root);
    const groups = [...root.querySelectorAll('.languages__groups section')];
    expect(groups.map((group) => text(group.querySelector('h2')))).toEqual([
      'Caderno',
      'Continuar',
    ]);
    expect(groups[0].querySelector('#btnCreateLanguagesNotebook')).not.toBeNull();
    expect(groups[1].querySelector('#btnOpenProgress')).not.toBeNull();
    const click = vi.spyOn(root.querySelector('#progressFile'), 'click');
    root.querySelector('#btnOpenProgress').click();
    expect(click).toHaveBeenCalled();
  });
});

describe('página "Apoie o projeto" (E13)', () => {
  test('os três QR codes, os links e a cópia do endereço de Bitcoin de hoje', () => {
    mountScreen(new SupportScreen(), root);
    expect(text(root.querySelector('h1'))).toBe('💜 Apoie o projeto');
    expect(root.querySelector('a[href="#/"]').textContent).toContain('Voltar ao início');
    expect(
      [...root.querySelectorAll('.support__qr img')].map((img) => img.getAttribute('src'))
    ).toEqual([
      'docs/img/donate-pix.png',
      'docs/img/donate-bitcoin.png',
      'docs/img/donate-hiddenswap.png',
    ]);
    expect([...root.querySelectorAll('.support__name')].map(text)).toEqual([
      'Pix',
      'Bitcoin (BlueWallet)',
      'Outras criptomoedas (HiddenSwap)',
    ]);
    for (const link of root.querySelectorAll('a[target="_blank"]')) {
      expect(link.getAttribute('rel')).toBe('noopener');
    }
  });

  test('copia o endereço de Bitcoin e avisa', async () => {
    const writeText = vi.fn(async () => {});
    setClipboard({ writeText });
    const success = vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
    mountScreen(new SupportScreen(), root);
    root.querySelector('#btnCopyBitcoin').click();
    await vi.waitFor(() => expect(success).toHaveBeenCalledWith('Endereço copiado.'));
    expect(writeText).toHaveBeenCalledWith('bc1qpavyz63u90f5y8mawj0lydn55hr3f9l9kum7mq');
  });

  test('o navegador recusa a cópia: pede para copiar à mão', async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('negado')) });
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    mountScreen(new SupportScreen(), root);
    root.querySelector('#btnCopyBitcoin').click();
    await vi.waitFor(() =>
      expect(error).toHaveBeenCalledWith(
        'Não foi possível copiar. Selecione o endereço e copie manualmente.'
      )
    );
  });
});
