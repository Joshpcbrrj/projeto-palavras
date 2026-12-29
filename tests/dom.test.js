import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  $$,
  $,
  downloadFile,
  loadScript,
  createEventScope,
  escapeHtml,
  html,
  htmlElement,
  saveChildren,
  readFileBytes,
  readFileText,
  render,
} from '../js/core/dom.js';

let urlDescriptors;

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  for (const [name, descriptor] of Object.entries(urlDescriptors || {})) {
    if (descriptor) Object.defineProperty(URL, name, descriptor);
    else delete URL[name];
  }
  urlDescriptors = null;
  document.body.innerHTML = '';
});

describe('utilitários do DOM', () => {
  test('escapa valores por padrão e preserva templates html aninhados', () => {
    const template = html`<p>${`<script>&"'`}</p><div>${[null, false, '<b>']}</div>${html`<i>ok</i>`}`;
    const root = document.createElement('main');
    render(root, template);

    expect(root.querySelector('p').textContent).toBe(`<script>&"'`);
    expect(String(template)).toContain('&lt;script&gt;&amp;&quot;&#39;');
    expect(root.querySelector('div').innerHTML).toBe('&lt;b&gt;');
    expect(root.querySelector('i').textContent).toBe('ok');
    expect(escapeHtml(null)).toBe('');
  });

  test('seleciona elementos e remove todos os listeners de um escopo', () => {
    const root = document.createElement('div');
    root.innerHTML = '<button></button><button></button>';
    expect($('button', root)).toBe(root.firstElementChild);
    expect($$('button', root)).toHaveLength(2);

    const events = createEventScope();
    const handler = vi.fn();
    events.on(root.firstElementChild, 'click', handler);
    events.on(null, 'click', handler);
    root.firstElementChild.click();
    events.clear();
    events.clear();
    root.firstElementChild.click();
    expect(handler).toHaveBeenCalledOnce();
  });

  test('baixa um Blob e revoga a URL temporária', () => {
    vi.useFakeTimers();
    const url = 'blob:estudo';
    urlDescriptors = {
      createObjectURL: Object.getOwnPropertyDescriptor(URL, 'createObjectURL'),
      revokeObjectURL: Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL'),
    };
    URL.createObjectURL = vi.fn().mockReturnValue(url);
    URL.revokeObjectURL = vi.fn();
    const createUrl = vi.spyOn(URL, 'createObjectURL');
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadFile(new Blob(['conteúdo']), 'estudo.pdf');

    expect(createUrl).toHaveBeenCalledOnce();
    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('a[download]')).toBeNull();
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(revoke).toHaveBeenCalledWith(url);
  });

  test('usa os métodos nativos de leitura disponíveis', async () => {
    const textFile = { text: vi.fn().mockResolvedValue('conteúdo') };
    const binaryFile = { arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(4)) };
    await expect(readFileText(textFile)).resolves.toBe('conteúdo');
    await expect(readFileBytes(binaryFile)).resolves.toHaveProperty('byteLength', 4);
    expect(textFile.text).toHaveBeenCalledOnce();
    expect(binaryFile.arrayBuffer).toHaveBeenCalledOnce();
  });

  test('usa FileReader como alternativa quando Blob não oferece leitura direta', async () => {
    const file = new File(['linha'], 'nota.txt', { type: 'text/plain' });
    await expect(readFileText(file)).resolves.toBe('linha');
    await expect(readFileBytes(file)).resolves.toEqual(new TextEncoder().encode('linha').buffer);
  });

  test('carrega um script uma vez e permite tentar novamente após falha', async () => {
    const attach = vi.spyOn(document.head, 'appendChild');
    const url = 'https://cdn.example.test/lib.js';
    const first = loadScript(url);
    const repeated = loadScript(url);
    expect(repeated).toBe(first);
    expect(attach).toHaveBeenCalledOnce();
    const firstScript = attach.mock.calls[0][0];
    firstScript.onload();
    await expect(first).resolves.toBeUndefined();

    const secondUrl = `${url}?retry`;
    const failure = loadScript(secondUrl);
    const failingScript = attach.mock.calls[1][0];
    failingScript.onerror();
    await expect(failure).rejects.toThrow('Verifique sua conexão');
    expect(failingScript.isConnected).toBe(false);

    const retry = loadScript(secondUrl);
    const newScript = attach.mock.calls[2][0];
    newScript.onload();
    await expect(retry).resolves.toBeUndefined();
  });

  test('aplica a integridade (SRI) só quando ela é informada', async () => {
    const attach = vi.spyOn(document.head, 'appendChild');
    const withHash = loadScript('https://cdn.example.test/sri.js', 'sha384-abc');
    const withoutHash = loadScript('https://cdn.example.test/sem-sri.js');
    const [scriptWithHash, scriptWithoutHash] = attach.mock.calls.map(([script]) => script);
    expect(scriptWithHash.getAttribute('integrity')).toBe('sha384-abc');
    expect(scriptWithHash.crossOrigin).toBe('anonymous');
    expect(scriptWithoutHash.hasAttribute('integrity')).toBe(false);
    expect(scriptWithHash.type).toBe('');
    scriptWithHash.onload();
    scriptWithoutHash.onload();
    await expect(Promise.all([withHash, withoutHash])).resolves.toEqual([undefined, undefined]);
  });

  test('carrega um módulo ES por <script type="module">, que aceita a integridade', async () => {
    const attach = vi.spyOn(document.head, 'appendChild');
    const loading = loadScript('https://cdn.example.test/lib.mjs', 'sha384-def', { module: true });
    const [script] = attach.mock.calls.at(-1);
    expect(script.type).toBe('module');
    expect(script.getAttribute('integrity')).toBe('sha384-def');
    script.onload();
    await expect(loading).resolves.toBeUndefined();
  });
});

test('preserva os nós do rótulo e trata a interpolação como texto', () => {
  const button = htmlElement(html`<button><span>${'<img>'}</span></button>`);
  const label = button.firstElementChild;
  const restore = saveChildren(button);
  render(button, html`Gerando…`);
  restore();
  expect(button.firstElementChild).toBe(label);
  expect(label.textContent).toBe('<img>');
  expect(button.querySelector('img')).toBeNull();
});
