/**
 * Utilitários de DOM.
 *
 * `html` é uma template tag que escapa automaticamente todos os valores interpolados,
 * evitando injeção de HTML com textos vindos do usuário ou de arquivos importados.
 */

class SafeHtml {
  constructor(value) {
    this.value = value;
  }

  toString() {
    return this.value;
  }
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);
}

function serialize(value) {
  if (value === null || value === undefined || value === false) return '';
  if (value instanceof SafeHtml) return value.value;
  if (Array.isArray(value)) return value.map(serialize).join('');
  return escapeHtml(value);
}

export function html(strings, ...values) {
  let output = strings[0];
  for (let i = 0; i < values.length; i++) {
    output += serialize(values[i]) + strings[i + 1];
  }
  return new SafeHtml(output);
}

/** Substitui o conteúdo de um elemento por um template `html`. */
export function render(element, content) {
  element.innerHTML = String(content);
  return element;
}

/** Um elemento a partir de um template `html`. */
export function htmlElement(content) {
  const template = document.createElement('template');
  render(template, content);
  return template.content.firstElementChild;
}

/** Preserva os nós originais enquanto o botão mostra o progresso. */
export function saveChildren(element) {
  const children = Array.from(element.childNodes);
  return () => element.replaceChildren(...children);
}

export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

/**
 * Registra listeners e devolve uma função que remove todos de uma vez.
 * Útil para limpar eventos globais (teclado, etc.) quando a tela é desmontada.
 */
export function createEventScope() {
  const removals = [];
  return {
    on(target, event, handler, options) {
      if (!target) return;
      target.addEventListener(event, handler, options);
      removals.push(() => target.removeEventListener(event, handler, options));
    },
    clear() {
      while (removals.length) removals.pop()();
    },
  };
}

/** Baixa um Blob como arquivo. */
export function downloadFile(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Espera a tela mostrar o que acabou de mudar, antes de um trabalho que trava a página. Numa aba
 * escondida o navegador não desenha, e o prazo segue sem esperar.
 */
export function nextPaint() {
  return new Promise((resolve) => {
    const deadline = setTimeout(resolve, 100);
    requestAnimationFrame(() =>
      setTimeout(() => {
        clearTimeout(deadline);
        resolve();
      }, 0)
    );
  });
}

function readWithFileReader(file, method) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error(`Não foi possível ler ${file.name}.`));
    reader[method](file);
  });
}

/** Lê um arquivo como texto (com alternativa para navegadores sem Blob.text()). */
export function readFileText(file) {
  return typeof file.text === 'function' ? file.text() : readWithFileReader(file, 'readAsText');
}

/** Lê um arquivo como ArrayBuffer (com alternativa para navegadores antigos). */
export function readFileBytes(file) {
  return typeof file.arrayBuffer === 'function'
    ? file.arrayBuffer()
    : readWithFileReader(file, 'readAsArrayBuffer');
}

/**
 * Carrega um script uma única vez: clássico (UMD) ou, com `module`, um módulo ES que se
 * expõe numa variável global (o pdf.js). Com `integridade` (hash SRI), o navegador só
 * executa o arquivo se o conteúdo for exatamente o esperado; o `import()` não aceita
 * `integrity`, e o `<script type="module">` aceita.
 */
const loadedScripts = new Map();
export function loadScript(src, integrity, { module = false } = {}) {
  if (!loadedScripts.has(src)) {
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      if (module) script.type = 'module';
      script.src = src;
      script.async = true;
      script.crossOrigin = 'anonymous';
      if (integrity) script.setAttribute('integrity', integrity);
      script.onload = () => resolve();
      script.onerror = () => {
        loadedScripts.delete(src);
        script.remove();
        reject(new Error(`Não foi possível carregar ${src}. Verifique sua conexão.`));
      };
      document.head.appendChild(script);
    });
    loadedScripts.set(src, promise);
  }
  return loadedScripts.get(src);
}
