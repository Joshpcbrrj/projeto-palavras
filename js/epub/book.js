/**
 * Um EPUB de fora do app no visualizador de arquivos (Prompt 5): o sumário (EPUB 3 ou NCX), os
 * capítulos e as imagens de dentro do arquivo.
 */

import { bookDoc, chosenLevels } from '../study/page-parts.js';
import { chapterPieces, parseXml, resolvePath } from './importer.js';

const childrenNamed = (node, ...names) =>
  [...node.children].filter((child) => names.includes(child.localName.toLowerCase()));

const label = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** O arquivo e a âncora de um endereço do sumário. */
function place(base, address) {
  const [path, fragment] = address.split('#');
  let anchor = fragment || null;
  try {
    anchor &&= decodeURIComponent(anchor);
  } catch {
    // Mantém a âncora original quando o escape é inválido.
  }
  return { file: resolvePath(base, path), anchor };
}

/** Uma entrada sem endereço (só o nome de um grupo) fica com o lugar da primeira de dentro. */
const entry = (title, base, address, items) => ({
  title,
  ...(address ? place(base, address) : { file: items[0]?.file, anchor: items[0]?.anchor ?? null }),
  items,
});

const navItems = (list, base) =>
  (list ? childrenNamed(list, 'li') : []).map((item) => {
    const [name] = childrenNamed(item, 'a', 'span');
    return entry(
      label(name),
      base,
      name?.getAttribute('href'),
      navItems(childrenNamed(item, 'ol')[0], base)
    );
  });

const ncxItems = (node, base) =>
  childrenNamed(node, 'navpoint').map((point) =>
    entry(
      label(childrenNamed(point, 'navlabel')[0]),
      base,
      childrenNamed(point, 'content')[0]?.getAttribute('src'),
      ncxItems(point, base)
    )
  );

/** O sumário do livro, em árvore: o do EPUB 3 ou, sem ele, o NCX do EPUB 2. */
function tableOfContents({ opfPath, items, files }) {
  const open = (item, type) => {
    const path = item && resolvePath(opfPath, item.getAttribute('href'));
    return [path, files[path] ? parseXml(files[path], type) : null];
  };
  const [navPath, nav] = open(
    items.find((item) => /\bnav\b/.test(item.getAttribute('properties') || '')),
    'application/xhtml+xml'
  );
  const toc = [...(nav?.getElementsByTagName('nav') ?? [])].find((element) =>
    /\btoc\b/.test(element.getAttribute('epub:type'))
  );
  const found = toc ? navItems(childrenNamed(toc, 'ol')[0], navPath) : [];
  if (found.length) return found;
  const [ncxPath, ncx] = open(
    items.find((item) => item.getAttribute('media-type') === 'application/x-dtbncx+xml'),
    'application/xml'
  );
  const map = ncx?.getElementsByTagName('navMap')[0];
  return map ? ncxItems(map, ncxPath) : [];
}

/**
 * Prepara o livro para o visualizador.
 * @param {{opfPath: string, items: Element[], files: Record<string, string>, chapters: string[],
 *   extract: (path: string) => Uint8Array|undefined}} source o que o leitor de EPUB já abriu
 */
export function openBook(source) {
  const { files, chapters, extract } = source;
  const entries = chosenLevels(tableOfContents(source)).filter(({ title }) => title);
  const anchors = new Map(chapters.map((path) => [path, new Set()]));
  for (const { file, anchor } of entries) if (anchor) anchors.get(file)?.add(anchor);
  const pieces = chapters.flatMap((file) =>
    chapterPieces(files[file], anchors.get(file)).map((piece) => ({ file, ...piece }))
  );
  return {
    doc: bookDoc(pieces, entries),
    chapter: (path) => files[path],
    /** As âncoras em que o arquivo se divide de fato: uma que não existe não conta. */
    anchors: (path) =>
      new Set(pieces.flatMap(({ file, anchor }) => (file === path && anchor ? [anchor] : []))),
    /** Os bytes de uma imagem do próprio arquivo; null para um endereço externo ou que falta. */
    image(base, address) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(address)) return null;
      try {
        return extract(resolvePath(base, address)) ?? null;
      } catch {
        // Uma imagem quebrada não derruba o capítulo dela.
        return null;
      }
    },
  };
}
