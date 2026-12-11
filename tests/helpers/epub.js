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
export function parseXml(conteudo, tipo = 'application/xhtml+xml') {
  const doc = new DOMParser().parseFromString(conteudo, tipo);
  const erro = doc.getElementsByTagName('parsererror')[0];
  if (erro) throw new Error(`XML inválido: ${erro.textContent}`);
  return doc;
}

export const texts = (doc, seletor) =>
  [...doc.querySelectorAll(seletor)].map((no) => no.textContent);

/** Descompacta o EPUB em { caminho: texto }. */
export function openZip(bytes) {
  const decodificador = new TextDecoder();
  return Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([caminho, dados]) => [
      caminho,
      decodificador.decode(dados),
    ])
  );
}

/**
 * @param {Uint8Array} bytes
 * @returns {{ arquivos: Record<string, string>, opf: Document, capitulos: Document[], docNav: Document, dc: (nome: string) => string }}
 */
export function validateEpub(bytes) {
  const visao = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(visao.getUint32(0, true)).toBe(0x04034b50); // cabeçalho local do ZIP
  expect(visao.getUint16(8, true)).toBe(0); // método 0 = sem compressão
  const tamanhoNome = visao.getUint16(26, true);
  expect(visao.getUint16(28, true)).toBe(0); // sem campo extra
  const decodificar = (parte) => new TextDecoder().decode(parte);
  expect(decodificar(bytes.subarray(30, 30 + tamanhoNome))).toBe('mimetype');
  const inicio = 30 + tamanhoNome;
  expect(decodificar(bytes.subarray(inicio, inicio + MIME.length))).toBe(MIME);

  const arquivos = openZip(bytes);
  expect(Object.keys(arquivos)[0]).toBe('mimetype');

  const container = parseXml(arquivos['META-INF/container.xml'], 'application/xml');
  const caminhoOpf = container.getElementsByTagName('rootfile')[0].getAttribute('full-path');
  const opf = parseXml(arquivos[caminhoOpf], 'application/xml');
  const pacoteXml = opf.documentElement;
  expect(pacoteXml.getAttribute('version')).toBe('3.0');

  const dc = (nome) => opf.getElementsByTagNameNS(NS_DC, nome)[0]?.textContent;
  const identificador = opf.getElementById(pacoteXml.getAttribute('unique-identifier'));
  expect(identificador?.textContent).toMatch(/^urn:aprendendo-palavras:/);
  expect(dc('title')).toBeTruthy();
  expect(dc('language')).toBeTruthy();
  const modificado = [...opf.getElementsByTagName('meta')].find(
    (meta) => meta.getAttribute('property') === 'dcterms:modified'
  );
  expect(modificado?.textContent).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

  const manifesto = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  for (const item of manifesto.values()) {
    expect(arquivos).toHaveProperty(`OEBPS/${item.getAttribute('href')}`);
  }
  const nav = [...manifesto.values()].filter((item) => item.getAttribute('properties') === 'nav');
  expect(nav).toHaveLength(1);
  const docNav = parseXml(arquivos[`OEBPS/${nav[0].getAttribute('href')}`]);
  const links = [...docNav.getElementsByTagName('a')].map((a) => a.getAttribute('href'));

  const capitulos = [...opf.getElementsByTagName('itemref')].map((ref) => {
    const item = manifesto.get(ref.getAttribute('idref'));
    expect(item).toBeDefined();
    expect(links).toContain(item.getAttribute('href'));
    return parseXml(arquivos[`OEBPS/${item.getAttribute('href')}`]);
  });
  expect(capitulos.length).toBeGreaterThan(0);
  return { arquivos, opf, capitulos, docNav, dc };
}
