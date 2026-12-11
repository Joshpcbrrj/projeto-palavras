/**
 * Validação estrutural de EPUBs gerados nos testes, como um leitor faria:
 * OCF (mimetype primeiro e sem compressão), container, OPF com os metadados
 * obrigatórios, manifesto, spine, sumário (nav) e XHTML bem formado.
 */
import { unzipSync } from 'fflate';
import { expect } from 'vitest';

export const NS_DC = 'http://purl.org/dc/elements/1.1/';
const MIME = 'application/epub+zip';

/** Lê o documento XML/XHTML e falha se ele não for bem formado. */
export function parseXml(content, type = 'application/xhtml+xml') {
  const doc = new DOMParser().parseFromString(content, type);
  const error = doc.getElementsByTagName('parsererror')[0];
  if (error) throw new Error(`XML inválido: ${error.textContent}`);
  return doc;
}

export const texts = (doc, selector) =>
  [...doc.querySelectorAll(selector)].map((node) => node.textContent);

/** Descompacta o EPUB em { caminho: texto }. */
export function openZip(bytes) {
  const decoder = new TextDecoder();
  return Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([path, data]) => [path, decoder.decode(data)])
  );
}

/**
 * @param {Uint8Array} bytes
 * @returns {{ arquivos: Record<string, string>, opf: Document, capitulos: Document[], navDoc: Document, dc: (nome: string) => string }}
 */
export function validateEpub(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(view.getUint32(0, true)).toBe(0x04034b50); // cabeçalho local do ZIP
  expect(view.getUint16(8, true)).toBe(0); // método 0 = sem compressão
  const nameSize = view.getUint16(26, true);
  expect(view.getUint16(28, true)).toBe(0); // sem campo extra
  const decode = (part) => new TextDecoder().decode(part);
  expect(decode(bytes.subarray(30, 30 + nameSize))).toBe('mimetype');
  const start = 30 + nameSize;
  expect(decode(bytes.subarray(start, start + MIME.length))).toBe(MIME);

  const files = openZip(bytes);
  expect(Object.keys(files)[0]).toBe('mimetype');

  const container = parseXml(files['META-INF/container.xml'], 'application/xml');
  const opfPath = container.getElementsByTagName('rootfile')[0].getAttribute('full-path');
  const opf = parseXml(files[opfPath], 'application/xml');
  const packageXml = opf.documentElement;
  expect(packageXml.getAttribute('version')).toBe('3.0');

  const dc = (name) => opf.getElementsByTagNameNS(NS_DC, name)[0]?.textContent;
  const identifier = opf.getElementById(packageXml.getAttribute('unique-identifier'));
  expect(identifier?.textContent).toMatch(/^urn:aprendendo-palavras:/);
  expect(dc('title')).toBeTruthy();
  expect(dc('language')).toBeTruthy();
  const modified = [...opf.getElementsByTagName('meta')].find(
    (meta) => meta.getAttribute('property') === 'dcterms:modified'
  );
  expect(modified?.textContent).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

  const manifest = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  for (const item of manifest.values()) {
    expect(files).toHaveProperty(`OEBPS/${item.getAttribute('href')}`);
  }
  const nav = [...manifest.values()].filter((item) => item.getAttribute('properties') === 'nav');
  expect(nav).toHaveLength(1);
  const navDoc = parseXml(files[`OEBPS/${nav[0].getAttribute('href')}`]);
  const links = [...navDoc.getElementsByTagName('a')].map((a) => a.getAttribute('href'));

  const chapters = [...opf.getElementsByTagName('itemref')].map((ref) => {
    const item = manifest.get(ref.getAttribute('idref'));
    expect(item).toBeDefined();
    expect(links).toContain(item.getAttribute('href'));
    return parseXml(files[`OEBPS/${item.getAttribute('href')}`]);
  });
  expect(chapters.length).toBeGreaterThan(0);
  return { arquivos: files, opf, chapters, navDoc, dc };
}
