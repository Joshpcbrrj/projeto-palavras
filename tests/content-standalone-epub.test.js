/**
 * O conteúdo avulso no EPUB (Prompt 3, 1b; questão 3 da parte), como o PDF em
 * content-standalone-files.test.js: o tipo no cabeçalho, os campos antes do texto, sem o
 * checklist, com a dica "Abrir conteúdo salvo", e a ida e volta idêntica.
 */
import { describe, expect, test } from 'vitest';
import { unzipSync, zipSync } from 'fflate';
import { generateEpub } from '../js/epub/exporter.js';
import { parseEpub } from '../js/epub/importer.js';
import { contentPackage, newContent } from '../js/study/content-editor.js';

const TODAY = new Date(2026, 11, 18);
const diary = () =>
  contentPackage({
    ...newContent('diario', { idioma: 'pt-BR', hoje: TODAY }),
    titulo: 'Meu dia',
    texto: 'Fui à praia.',
  });
const epubText = (bytes) => new TextDecoder().decode(unzipSync(bytes)['OEBPS/conteudo.xhtml']);

describe('EPUB do conteúdo avulso', () => {
  test('cabeçalho com o tipo, a data antes do texto, sem checklist e com a dica de abrir', () => {
    const chapter = epubText(generateEpub(diary(), { zipSync, hoje: TODAY }));
    expect(chapter).toContain('DIÁRIO · Português');
    expect(chapter).toContain('<p class="detalhe">Data: 2026-12-18</p>');
    expect(chapter.indexOf('Data: 2026-12-18')).toBeLessThan(chapter.indexOf('Fui à praia.'));
    expect(chapter).not.toContain('class="checklist"');
    expect(chapter).toContain('Como abrir este arquivo');
  });

  test('reabre com o mesmo pacote (ida e volta idêntica)', async () => {
    const pkg = diary();
    const bytes = generateEpub(pkg, { zipSync, hoje: TODAY });
    const { fileName: _f, origin, ...back } = await parseEpub(bytes, 'a.epub', { unzipSync });
    expect(origin).toBe('pacote');
    expect(back).toEqual(pkg);
  });

  test('sem campos, nenhuma linha de campo', () => {
    const pkg = { ...diary(), campos: undefined };
    delete pkg.campos;
    const chapter = epubText(generateEpub(pkg, { zipSync, hoje: TODAY }));
    expect(chapter).not.toContain('class="campos"');
  });
});
