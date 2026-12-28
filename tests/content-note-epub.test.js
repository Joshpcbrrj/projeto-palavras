/**
 * A Nota de cada conteúdo no EPUB (Prompt 3, parte 2b), como no PDF em
 * content-note-pdf.test.js: a última parte do conteúdo, no Caderno e no avulso; sem Nota, os
 * arquivos não mudam; e a volta dela quando o JSON é refeito pelos capítulos.
 */
import * as fflate from 'fflate';
import { describe, expect, test } from 'vitest';
import { createPackage } from '../js/contracts/package.js';
import { buildEpubFiles } from '../js/epub/exporter.js';
import { buildNotebookEpubFiles, generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { buildRecoveredNotebook } from '../js/study/notebook-recovery.js';
import {
  RICH,
  contentNoteRecoveryTests,
  generalNote,
  withContentNotes,
} from './helpers/content-note-files.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

const filesOf = (notebook, options = {}) =>
  fflate.unzipSync(
    generateNotebookEpub(notebook, {
      zipSync: fflate.zipSync,
      hoje: RECOVERY_TODAY,
      ...options,
    }).bytes
  );
const read = (notebook) => extractNotebookFromEpub(filesOf(notebook));
/** Muda os capítulos dos conteúdos, como outro programa faria, conferindo que algo mudou. */
function changed(notebook, change) {
  const files = filesOf(notebook);
  let touched = 0;
  for (const path of Object.keys(files).filter((p) => /sessao-\d+/.test(p))) {
    const before = new TextDecoder().decode(files[path]);
    const after = change(before);
    if (after !== before) touched++;
    files[path] = fflate.strToU8(after);
  }
  expect(touched).toBeGreaterThan(0);
  return buildRecoveredNotebook(extractNotebookFromEpub(files), { hoje: RECOVERY_TODAY }).caderno;
}

describe('recuperação pelo EPUB', () => {
  contentNoteRecoveryTests(read);

  test('escrita não latina e interface em outro idioma voltam inteiras', () => {
    const files = filesOf(withContentNotes({ 1: '# メモ\n\n日本語' }), {
      idiomaInterface: 'ja-JP',
    });
    const { caderno } = buildRecoveredNotebook(extractNotebookFromEpub(files), {
      hoje: RECOVERY_TODAY,
    });
    expect(caderno.sessoes[0].notaConteudo).toBe('# メモ\n\n日本語');
  });

  test('sem as classes, com div no lugar das seções e com o título noutro nível', () => {
    const notebook = withContentNotes({ 1: RICH, 2: 'Dois.', 3: RICH });
    const bare = changed(notebook, (xml) => xml.replace(/ class="[^"]*"/g, ' class="calibre1"'));
    expect(bare.sessoes[2].notaConteudo).toBe(RICH);
    const divs = changed(notebook, (xml) =>
      xml.replace(/<section[^>]*>/g, '<div>').replace(/<\/section>/g, '</div>')
    );
    expect(divs.sessoes.map((l) => l.notaConteudo)).toEqual([
      RICH,
      'Dois.',
      RICH,
      undefined,
      undefined,
    ]);
    const lower = changed(withContentNotes({ 2: 'Dois.' }), (xml) =>
      xml.replace(/<h1([^>]*)>Nota<\/h1>/, '<h2$1>Nota</h2>')
    );
    expect(lower.sessoes[1].notaConteudo).toBe('Dois.');
  });

  test('um texto solto que outro programa tirou do parágrafo não some; o número de página, sim', () => {
    const caderno = changed(withContentNotes({ 2: 'Dois.' }), (xml) =>
      xml.replace('<p>Dois.</p>', '<span>Dois.</span><span>12</span>')
    );
    expect(caderno.sessoes[1].notaConteudo).toBe('Dois.');
  });

  test('uma imagem que outro programa pôs na Nota não derruba o resto dela', () => {
    const caderno = changed(withContentNotes({ 2: 'Dois.' }), (xml) =>
      xml.replace('<p>Dois.</p>', '<img src="x.png" alt=""/><p>Dois.</p>')
    );
    expect(caderno.sessoes[1].notaConteudo).toBe('Dois.');
  });
});

describe('Caderno', () => {
  const build = (notebook) => buildNotebookEpubFiles(notebook, { hoje: RECOVERY_TODAY }).arquivos;

  test('a Nota é a última seção do capítulo, com o Markdown e o link do Caderno', () => {
    const base = fullNotebook();
    const files = build(
      withContentNotes({ 3: `**Ver** [Frases](#licao:${base.sessoes[1].id})\n\n- [x] feito` }, base)
    );
    const chapter = files['OEBPS/sessao-3.xhtml'];
    expect(chapter.indexOf('>Nota</h1>')).toBeGreaterThan(chapter.indexOf('A viagem foi longa'));
    expect(chapter).toContain('<strong>Ver</strong> <a href="sessao-2.xhtml">Frases');
    expect(chapter).toContain('<span class="tarefa">[x]</span> feito');
    expect(files['OEBPS/estilo.css']).toContain('.nota-conteudo');
    expect(files['OEBPS/estilo.css']).toContain('.tarefa');
  });

  test('com a seção "Notas" desligada, o link para uma nota geral fica só como texto', () => {
    const notebook = {
      ...withContentNotes({ 3: 'Ver [a geral](#nota:n1).' }),
      notas: [generalNote('n1')],
    };
    expect(build(notebook)['OEBPS/sessao-3.xhtml']).toContain('href="notas.xhtml#nota-1"');
    const files = build({ ...notebook, notasAtivas: false });
    expect(files).not.toHaveProperty('OEBPS/notas.xhtml');
    expect(files['OEBPS/sessao-3.xhtml']).not.toContain('notas.xhtml');
    expect(files['OEBPS/sessao-3.xhtml']).toContain('Ver a geral (Nota 1 · Geral n1).');
  });

  test('sem Nota, nada muda nos capítulos nem no estilo', () => {
    const files = build(fullNotebook());
    expect(files['OEBPS/sessao-3.xhtml']).not.toContain('Nota<');
    expect(files['OEBPS/estilo.css']).not.toContain('nota-conteudo');
  });
});

describe('avulso', () => {
  const pkg = (extra) =>
    createPackage({
      tipo: 'texto',
      tipoConteudo: 'poema',
      titulo: 'Mar',
      idioma: 'pt-BR',
      texto: 'O mar vai e vem.',
      ...extra,
    });

  test('a Nota vem depois do texto e antes da dica; com tradução, depois dela', () => {
    const simple = buildEpubFiles(pkg({ notaConteudo: RICH }))['OEBPS/conteudo.xhtml'];
    expect(simple.indexOf('avental')).toBeGreaterThan(simple.indexOf('O mar vai'));
    expect(simple.indexOf('avental')).toBeLessThan(simple.indexOf('Como abrir este arquivo'));
    const files = buildEpubFiles(
      pkg({ notaConteudo: 'Ver [a letra](#licao:l1 "Conteúdo 1 · X").', traducao: 'The sea.' })
    );
    expect(files['OEBPS/conteudo.xhtml']).not.toContain('a letra');
    const translation = files['OEBPS/traducao.xhtml'];
    expect(translation.indexOf('Ver a letra.')).toBeGreaterThan(translation.indexOf('The sea.'));
  });

  test('o texto da pessoa sai escapado', () => {
    const files = buildEpubFiles(pkg({ notaConteudo: '<script>alert(1)</script>' }));
    expect(files['OEBPS/conteudo.xhtml']).toContain('&lt;script&gt;');
    expect(files['OEBPS/estilo.css']).toContain('.nota-conteudo');
  });

  test('sem Nota, o estilo e os capítulos não mudam', () => {
    const files = buildEpubFiles(pkg({}));
    expect(files['OEBPS/conteudo.xhtml']).not.toContain('Nota');
    expect(files['OEBPS/estilo.css']).not.toContain('nota-conteudo');
  });
});
