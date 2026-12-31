/**
 * Visualizador do EPUB do Caderno (Prompt 26): desenha um capítulo por vez na própria página,
 * a partir do XHTML já limpo, com navegação por capítulo e pelos links do sumário. O EPUB de fora do
 * app é desenhado por `externalChapter.js`, com a mesma lista de elementos.
 *
 * Técnica (decisão do Prompt 26, aprovada com o dono do projeto): o `iframe` com `srcdoc` e
 * `sandbox` sem `allow-scripts` foi testado nos três motores, e no WebKit (Safari e todos os
 * navegadores do iPhone) o sandbox bloqueia também os ouvintes do app: cliques e seleção não
 * chegam, e um link troca o conteúdo do quadro. Por isso o capítulo é desenhado na página:
 *
 * - Só o EPUB gerado pelo app a partir do Caderno validado é desenhado, nunca o arquivo
 *   enviado (a mesma regra do PDF, Prompt 25).
 * - O XHTML é lido pelo `DOMParser` (que não executa nada) e reconstruído elemento a elemento
 *   por uma lista do que é permitido: `script`, `style`, `iframe`, `object`, formulários,
 *   atributos `on*`, `style` e `id` ficam de fora. A CSP do app (sem `'unsafe-inline'` nos
 *   scripts) é a segunda barreira.
 * - Imagens só do próprio pacote, como `data:`. Links para outros capítulos viram navegação
 *   no visualizador; links externos ficam só como texto, como no visualizador do PDF.
 * - O estilo do EPUB fica restrito ao visualizador (`scopeStylesheet`), e a página fica
 *   branca nos dois temas, como o papel.
 */

/** Elementos que o visualizador desenha; o resto sai junto com o conteúdo dele. */
export const ALLOWED_ELEMENTS = Object.freeze(
  new Set([
    'a',
    'abbr',
    'b',
    'br',
    'div',
    'em',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'i',
    'img',
    'li',
    'nav',
    'ol',
    'p',
    'rp',
    'rt',
    'ruby',
    'section',
    'small',
    'span',
    'strong',
    'sub',
    'sup',
    'table',
    'tbody',
    'td',
    'th',
    'thead',
    'tr',
    'ul',
  ])
);

/** Atributos que passam (além de `href` e `src`, tratados à parte). */
const ALLOWED_ATTRIBUTES = new Set([
  'class',
  'lang',
  'title',
  'alt',
  'colspan',
  'rowspan',
  'scope',
  'data-item',
  'data-paragrafo',
]);

/** Caminho de um capítulo dentro do pacote. */
const BASE = 'OEBPS/';
const CHAPTER_LINK = /^([\w.-]+\.xhtml)(#.*)?$/;
const LESSON_FILE = /^sessao-(\d+)\.xhtml$/;

/**
 * Restringe a folha de estilo do EPUB ao visualizador: cada seletor ganha o escopo na frente,
 * e `body` vira o próprio escopo. Regras com `@` (que o app não gera) saem, com o que estiver
 * dentro delas.
 * @param {string} css
 * @param {string} scope seletor do visualizador (por exemplo, `.epub-page`)
 */
export function scopeStylesheet(css, scope) {
  return String(css)
    .split('}')
    .map((rule) => rule.trim())
    .filter((rule) => rule.includes('{') && !rule.startsWith('@'))
    .map((rule) => {
      const [selectors, body] = rule.split('{');
      const scoped = selectors
        .split(',')
        .map((selector) => selector.trim())
        .map((selector) =>
          /^(html|body)\b/.test(selector)
            ? selector.replace(/^(html|body)\b/, scope)
            : `${scope} ${selector}`
        )
        .join(', ');
      return `${scoped} { ${body.trim()} }`;
    })
    .join('\n');
}

/** Bytes em `data:` (para as imagens do pacote, que a CSP do app aceita). */
export function dataUrl(bytes, mime) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

export const IMAGE_TYPES = Object.freeze({
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
});

/**
 * Reconstrói um nó do capítulo no documento da página, só com o que é permitido.
 * @returns {Node|null}
 */
function cleanNode(node, target, files) {
  if (node.nodeType === 3) return target.createTextNode(node.nodeValue);
  if (node.nodeType !== 1) return null;
  const name = node.localName.toLowerCase();
  if (!ALLOWED_ELEMENTS.has(name)) return null;
  const element = target.createElement(name);
  for (const { name: attribute, value } of [...node.attributes]) {
    const local = attribute.replace(/^xml:/, '');
    if (ALLOWED_ATTRIBUTES.has(local)) element.setAttribute(local, value);
  }
  if (name === 'a') {
    const link = CHAPTER_LINK.exec(node.getAttribute('href') || '');
    if (link && files[`${BASE}${link[1]}`] !== undefined) {
      // Sem `href`: o link não leva a outro endereço, só troca o capítulo.
      element.setAttribute('data-chapter', link[1]);
      element.setAttribute('role', 'link');
      element.setAttribute('tabindex', '0');
    }
  }
  if (name === 'img') {
    const src = node.getAttribute('src') || '';
    const bytes = files[`${BASE}${src}`];
    const mime = IMAGE_TYPES[src.split('.').pop().toLowerCase()];
    if (!(bytes instanceof Uint8Array) || !mime) return null;
    element.setAttribute('src', dataUrl(bytes, mime));
  }
  for (const child of node.childNodes) {
    const clean = cleanNode(child, target, files);
    if (clean) element.append(clean);
  }
  return element;
}

/**
 * Lê um capítulo (XHTML) e devolve o corpo limpo, pronto para a página.
 * @param {string} xhtml
 * @param {Record<string, string|Uint8Array>} files arquivos do pacote (para links e imagens)
 * @param {Document} [target] documento da página
 * @returns {{titulo: string, idioma: string, conteudo: DocumentFragment}}
 */
export function cleanChapter(xhtml, files, target = document) {
  const doc = new DOMParser().parseFromString(xhtml, 'application/xhtml+xml');
  const fragment = target.createDocumentFragment();
  const body = doc.querySelector('parsererror') ? null : doc.getElementsByTagName('body')[0];
  for (const child of body?.childNodes ?? []) {
    const clean = cleanNode(child, target, files);
    if (clean) fragment.append(clean);
  }
  const root = doc.documentElement;
  return {
    titulo: doc.getElementsByTagName('title')[0]?.textContent.trim() ?? '',
    idioma: root?.getAttribute('lang') || root?.getAttribute('xml:lang') || '',
    conteudo: fragment,
  };
}

/**
 * Capítulos do pacote, na ordem de leitura (`spine` do OPF).
 * @param {Record<string, string|Uint8Array>} files
 * @returns {{arquivo: string, titulo: string, licao: number|null}[]}
 */
export function epubChapters(files) {
  const opf = new DOMParser().parseFromString(files[`${BASE}content.opf`], 'application/xml');
  const hrefs = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [
      item.getAttribute('id'),
      item.getAttribute('href'),
    ])
  );
  return [...opf.getElementsByTagName('itemref')].map((ref) => {
    const file = hrefs.get(ref.getAttribute('idref'));
    const doc = new DOMParser().parseFromString(files[`${BASE}${file}`], 'application/xml');
    const lesson = LESSON_FILE.exec(file);
    return {
      arquivo: file,
      titulo: doc.getElementsByTagName('title')[0]?.textContent.trim() ?? file,
      licao: lesson ? Number(lesson[1]) : null,
    };
  });
}

/**
 * Cria o visualizador num elemento da página.
 * @param {HTMLElement} page onde o capítulo é desenhado
 * @param {object} [options]
 * @param {(file: string) => void} [options.onNavigate] link para outro capítulo
 * @param {(n: number) => string} [options.sectionLabel] texto da marca de cada seção
 */
export function createEpubViewer(page, { onNavigate = () => {}, sectionLabel = String } = {}) {
  let files = null;
  let chapters = [];
  let current = null;

  const follow = (e) => {
    const link = e.target.closest?.('[data-chapter]');
    if (link && page.contains(link)) {
      e.preventDefault();
      onNavigate(link.dataset.chapter);
      return;
    }
    // Links externos não levam a lugar nenhum no visualizador.
    if (e.target.closest?.('a')) e.preventDefault();
  };
  const onKey = (e) => {
    if (e.key === 'Enter' && e.target.closest?.('[data-chapter]')) follow(e);
  };
  page.addEventListener('click', follow);
  page.addEventListener('keydown', onKey);

  return {
    /** Abre os arquivos de um pacote e devolve os capítulos. */
    load(next) {
      files = next;
      chapters = epubChapters(files);
      current = null;
      return chapters;
    },

    get chapters() {
      return chapters;
    },

    get current() {
      return current;
    },

    /**
     * Desenha um capítulo. Nos capítulos de lição, cada seção ganha a marca "Seção N" antes do
     * primeiro item dela (`starts`, de `sectionStarts`).
     * @param {string} file capítulo (por exemplo, `sessao-2.xhtml`)
     * @param {{starts?: {pagina: number, item: number}[]}} [options]
     * @returns {boolean} false se o capítulo não existe
     */
    show(file, { starts = [] } = {}) {
      const chapter = chapters.find((c) => c.arquivo === file);
      if (!chapter) return false;
      const { idioma, conteudo } = cleanChapter(files[`${BASE}${file}`], files, page.ownerDocument);
      page.replaceChildren(conteudo);
      if (idioma) page.setAttribute('lang', idioma);
      for (const { pagina: section, item } of starts) {
        const first = page.querySelector(`[data-item="${item}"], [data-paragrafo="${item}"]`);
        if (!first) continue;
        const mark = page.ownerDocument.createElement('p');
        mark.className = 'epub-page__section';
        mark.dataset.section = String(section);
        mark.textContent = sectionLabel(section);
        // Na lista, a marca entra no começo do item: o <ol> só pode ter <li> como filhos.
        if (first.tagName === 'LI') first.prepend(mark);
        else first.before(mark);
      }
      current = chapter;
      return true;
    },

    /** Leva a marca de uma seção para a vista. */
    scrollToSection(section) {
      const mark = page.querySelector(`[data-section="${section}"]`);
      mark?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
      return Boolean(mark);
    },

    /** O texto selecionado dentro do capítulo (vazio se a seleção estiver fora dele). */
    selectedText() {
      const selection = page.ownerDocument.getSelection();
      if (!selection || selection.isCollapsed || !selection.rangeCount) return '';
      const range = selection.getRangeAt(0);
      if (!page.contains(range.commonAncestorContainer)) return '';
      return selection.toString();
    },

    destroy() {
      page.removeEventListener('click', follow);
      page.removeEventListener('keydown', onKey);
      page.replaceChildren();
      files = null;
      chapters = [];
      current = null;
    },
  };
}
