/**
 * Refazer o Caderno a partir do EPUB: o texto escrito pela pessoa (no corpo de um conteúdo ou
 * numa nota) não decide o idioma, a estrutura nem os dados do Caderno. Os rótulos do app
 * ("NOTA 1", "CONTEÚDO 2", "Criado por: …", "Período: …", "ENTRY 3") só valem no lugar em que
 * o gerador os escreve: a primeira linha do capítulo, a abertura de cada nota, a capa e o
 * painel. Os EPUBs são gerados pelo próprio app, com esse texto escrito à mão.
 */
import * as fflate from 'fflate';
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { appendLesson } from '../js/study/notebook.js';
import { RecoveryError } from '../js/study/notebook-recovery.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

const filesOf = (notebook) =>
  fflate.unzipSync(
    generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY }).bytes
  );
const extract = (notebook) => extractNotebookFromEpub(filesOf(notebook));

/**
 * Troca trechos de um arquivo do EPUB, conferindo cada troca (uma troca que deixasse de
 * acontecer faria o teste passar sem o caso que ele diz testar).
 */
function change(files, name, ...pairs) {
  const path = `OEBPS/${name}`;
  let text = new TextDecoder().decode(files[path]);
  for (const [from, to] of pairs) {
    const next = text.replace(from, to);
    expect(next, `${name}: ${from}`).not.toBe(text);
    text = next;
  }
  files[path] = fflate.strToU8(text);
  return files;
}
/** Troca trechos em todos os capítulos dos conteúdos, conferindo cada troca em cada um. */
function changeLessons(files, ...pairs) {
  const names = Object.keys(files)
    .filter((path) => /^OEBPS\/sessao-\d+\.xhtml$/.test(path))
    .map((path) => path.slice('OEBPS/'.length));
  expect(names.length).toBeGreaterThan(0);
  for (const name of names) change(files, name, ...pairs);
  return files;
}
const lastText = (extracted) => extracted.licoes.at(-1).blocks.map((b) => b.texto);

const note = (markdown, extra = {}) => ({
  id: `n${Math.random().toString(36).slice(2, 8)}`,
  titulo: 'Para lembrar',
  markdown,
  dataCriacao: '2026-12-04',
  dataEdicao: '2026-12-04',
  edicoes: 0,
  ...extra,
});
const withNotes = (notebook, ...markdowns) => ({
  ...notebook,
  notas: markdowns.map((markdown) => note(markdown)),
});

/** Caderno de referência com um conteúdo de Texto a mais, com o texto dado. */
const withText = (text, titulo = 'Escala musical') =>
  appendLesson(
    fullNotebook(),
    { conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo, texto: text } },
    { hoje: RECOVERY_TODAY }
  );

const reference = extract(fullNotebook());
const numbers = (extracted) => extracted.licoes.map((l) => l.number);

describe('rótulos do app no corpo de um conteúdo', () => {
  test('um parágrafo "NOTA 1" no texto não leva o conteúdo para as notas', () => {
    const extracted = extract(withText('Nota\nNOTA 1\nÉ a unidade básica da escrita musical.'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.notas).toBeUndefined();
    expect(extracted.licoes[5].blocks.map((b) => b.texto)).toEqual([
      'Nota',
      'NOTA 1',
      'É a unidade básica da escrita musical.',
    ]);
  });

  test('um conteúdo chamado "Notas" com "NOTA 1" no texto continua um conteúdo', () => {
    const extracted = extract(withText('NOTA 1\nIntrodução à leitura musical.', 'Notas'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.licoes[5].titulo).toBe('Notas');
  });

  test('um parágrafo "CONTEÚDO 2" ou "LIÇÃO 2 · FRASES" no texto não abre outro conteúdo', () => {
    const extracted = extract(withText('Ver depois:\nCONTEÚDO 2\nLIÇÃO 2 · FRASES\nFim.'));
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(extracted.licoes[5].blocks.map((b) => b.texto)).toEqual([
      'Ver depois:',
      'CONTEÚDO 2',
      'LIÇÃO 2 · FRASES',
      'Fim.',
    ]);
  });

  test('os mesmos rótulos como parágrafos do material também não abrem outro conteúdo', () => {
    const notebook = withText('Ver depois:\nCONTEÚDO 2\nLIÇÃO 2 · FRASES\nFim.');
    const files = change(
      filesOf(notebook),
      'sessao-6.xhtml',
      ['<h2>CONTEÚDO 2</h2>', '<p>CONTEÚDO 2</p>'],
      ['<h2>LIÇÃO 2 · FRASES</h2>', '<p>LIÇÃO 2 · FRASES</p>']
    );
    const extracted = extractNotebookFromEpub(files);
    expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(lastText(extracted)).toEqual(['Ver depois:', 'CONTEÚDO 2', 'LIÇÃO 2 · FRASES', 'Fim.']);
  });

  test('"Fonte: …", "Etiquetas: …" e "Minhas palavras importantes" no texto ficam no texto', () => {
    const extracted = extract(
      withText('Etiquetas: exemplo.\nAntes.\nFonte: Fulano.\nMinhas palavras importantes\nDepois.')
    );
    const lesson = extracted.licoes.at(-1);
    expect(lesson.fonte).toBeNull();
    expect(lesson.etiquetas ?? null).toBeNull();
    expect(lesson.favoritos ?? null).toBeNull();
    expect(lastText(extracted)).toEqual([
      'Etiquetas: exemplo.',
      'Antes.',
      'Fonte: Fulano.',
      'Minhas palavras importantes',
      'Depois.',
    ]);
  });

  test('um conteúdo só com "Fonte: …" ou só com "Etiquetas: …" continua com o texto', () => {
    for (const text of ['Fonte: Fulano.', 'Etiquetas: exemplo.']) {
      const extracted = extract(withText(text));
      expect(numbers(extracted)).toEqual([1, 2, 3, 4, 5, 6]);
      expect(lastText(extracted)).toEqual([text]);
      expect(extracted.licoes.at(-1).lost).toBeUndefined();
    }
  });

  test('a etiqueta como texto solto no começo do capítulo ainda abre o conteúdo', () => {
    const files = change(filesOf(fullNotebook()), 'sessao-2.xhtml', [
      /<p class="etiqueta-caderno">([^<]*)<\/p>/,
      '<div class="c7">$1</div>',
    ]);
    const extracted = extractNotebookFromEpub(files);
    expect(numbers(extracted)).toEqual(numbers(reference));
    expect(extracted.licoes[1].itens).toEqual(reference.licoes[1].itens);
  });
});

describe('EPUB reorganizado por outro programa', () => {
  test('dois conteúdos juntados num arquivo continuam dois', () => {
    const files = filesOf(fullNotebook());
    const second = new TextDecoder()
      .decode(files['OEBPS/sessao-2.xhtml'])
      .match(/<section epub:type="chapter">[\s\S]*<\/section>/)[0];
    change(files, 'sessao-1.xhtml', ['</body>', `${second}</body>`]);
    change(files, 'content.opf', [/<itemref idref="sessao2"[^>]*\/>/, '']);
    const extracted = extractNotebookFromEpub(files);
    expect(numbers(extracted)).toEqual(numbers(reference));
    expect(extracted.licoes[1].itens).toEqual(reference.licoes[1].itens);
  });

  test('sem a capa e o painel na ordem de leitura, falta a identificação e o arquivo é recusado', () => {
    const files = change(
      filesOf(fullNotebook()),
      'content.opf',
      [/<itemref idref="capa"[^>]*\/>/, ''],
      [/<itemref idref="painel"[^>]*\/>/, '']
    );
    expect(() => extractNotebookFromEpub(files)).toThrow(RecoveryError);
  });

  test('um número de página antes da etiqueta, no bloco dela, não apaga o conteúdo', () => {
    // O número fica dentro da seção do capítulo, ao lado da etiqueta: fora dela, a etiqueta
    // continuaria abrindo o seu bloco e o teste não provaria nada.
    for (const mark of ['<p>2</p>', '2', '<span id="p2" epub:type="pagebreak">2</span>']) {
      const files = change(filesOf(fullNotebook()), 'sessao-2.xhtml', [
        '<section epub:type="chapter">',
        `<section epub:type="chapter">${mark}`,
      ]);
      const extracted = extractNotebookFromEpub(files);
      expect(numbers(extracted), mark).toEqual(numbers(reference));
      expect(extracted.licoes[1].itens, mark).toEqual(reference.licoes[1].itens);
    }
  });

  test('as seções trocadas por div (EPUB 2) não perdem favoritos, fonte nem tradução', () => {
    const files = changeLessons(
      filesOf(fullNotebook()),
      [/<section\b/g, '<div'],
      [/<\/section>/g, '</div>']
    );
    expect(extractNotebookFromEpub(files).licoes).toEqual(reference.licoes);
  });

  test('sem a seção do capítulo, o conteúdo volta igual', () => {
    const files = changeLessons(
      filesOf(fullNotebook()),
      [/<body>\s*<section epub:type="chapter">/, '<body>'],
      [/<\/section>\s*<\/body>/, '</body>']
    );
    expect(extractNotebookFromEpub(files).licoes).toEqual(reference.licoes);
  });

  test('com o capítulo dentro de outro div, o conteúdo volta igual', () => {
    const files = changeLessons(
      filesOf(fullNotebook()),
      ['<section epub:type="chapter">', '<section epub:type="chapter"><div class="c1">'],
      [/<\/section>\s*<\/body>/, '</div></section></body>']
    );
    expect(extractNotebookFromEpub(files).licoes).toEqual(reference.licoes);
  });

  test('com as seções trocadas por div, os rótulos no texto continuam no texto', () => {
    const text = 'Etiquetas: exemplo.\nFonte: Fulano.\nMinhas palavras importantes\nDepois.';
    const files = changeLessons(
      filesOf(withText(text)),
      [/<section\b/g, '<div'],
      [/<\/section>/g, '</div>']
    );
    const extracted = extractNotebookFromEpub(files);
    const lesson = extracted.licoes.at(-1);
    expect(lesson.fonte).toBeNull();
    expect(lesson.etiquetas ?? null).toBeNull();
    expect(lesson.favoritos ?? null).toBeNull();
    expect(lastText(extracted)).toEqual(text.split('\n'));
  });

  test('um conteúdo dividido em dois arquivos continua com os rótulos do texto no texto', () => {
    // A continuação, como o Calibre a divide: os elementos de cima copiados, sem a tabela.
    const files = filesOf(withText('Começo.'));
    const last = Object.keys(files)
      .filter((path) => /^OEBPS\/sessao-\d+\.xhtml$/.test(path))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
      .at(-1);
    const name = last.slice('OEBPS/'.length);
    const id = name.replace(/[-.]|xhtml/g, '');
    files['OEBPS/continuacao.xhtml'] = fflate.strToU8(
      new TextDecoder()
        .decode(files[last])
        .replace(
          /<body>[\s\S]*<\/body>/,
          '<body><section epub:type="chapter"><div class="material"><p>Fonte: Fulano.</p><p>Depois.</p></div></section></body>'
        )
    );
    change(
      files,
      'content.opf',
      [
        '</manifest>',
        '<item id="continuacao" href="continuacao.xhtml" media-type="application/xhtml+xml"/></manifest>',
      ],
      [new RegExp(`(<itemref idref="${id}"[^>]*/>)`), '$1<itemref idref="continuacao"/>']
    );
    const extracted = extractNotebookFromEpub(files);
    expect(extracted.licoes.at(-1).fonte).toBeNull();
    expect(lastText(extracted)).toEqual(['Começo.', 'Fonte: Fulano.', 'Depois.']);
  });

  test('uma nota com um número no título continua com o título', () => {
    const extracted = extract({ ...fullNotebook(), notas: [note('Metas.', { titulo: '2024' })] });
    expect(extracted.notas.map((n) => n.titulo)).toEqual(['2024']);
  });

  test('o título "Notas" trocado por um parágrafo não leva as notas para o último conteúdo', () => {
    const files = change(
      filesOf(withNotes(fullNotebook(), 'Primeira.', 'Segunda.')),
      'notas.xhtml',
      [/<h1>([^<]*)<\/h1>/, '<p>$1</p>']
    );
    const extracted = extractNotebookFromEpub(files);
    expect(extracted.notas).toHaveLength(2);
    expect(extracted.licoes.at(-1).itens).toEqual(reference.licoes.at(-1).itens);
  });

  test('uma âncora vazia antes da etiqueta não junta duas notas', () => {
    const files = change(
      filesOf(withNotes(fullNotebook(), 'Primeira.', 'Segunda.')),
      'notas.xhtml',
      ['<section id="nota-2">', '<section id="nota-2"><a id="ancora"></a>']
    );
    expect(extractNotebookFromEpub(files).notas.map((n) => n.number)).toEqual([1, 2]);
  });
});

describe('rótulos do app dentro de uma nota', () => {
  test('um parágrafo "NOTA 2" no meio da nota não abre outra nota', () => {
    const extracted = extract(withNotes(fullNotebook(), 'Antes\n\nNOTA 2\n\nDepois'));
    expect(extracted.notas).toHaveLength(1);
    expect(extracted.notas[0].blocos.flatMap((b) => b.linhas.flat().map((s) => s.texto))).toEqual([
      'Antes',
      'NOTA 2',
      'Depois',
    ]);
  });

  test('"NOTA 2" seguido de um título no meio da nota também não abre outra nota', () => {
    const extracted = extract(
      withNotes(fullNotebook(), 'Antes\n\nNOTA 2\n\n# Meu título\n\nDepois')
    );
    expect(extracted.notas).toHaveLength(1);
    expect(extracted.notas[0].blocos.map((b) => b.tipo)).toEqual([
      'paragrafo',
      'paragrafo',
      'titulo',
      'paragrafo',
    ]);
  });

  test('uma nota chamada "Fora do estudo" não tira o último conteúdo do estudo', () => {
    const notebook = { ...fullNotebook(), notas: [note('Texto.', { titulo: 'Fora do estudo' })] };
    expect(extract(notebook).outOfStudy).toEqual(reference.outOfStudy);
  });

  test('um título de Caderno igual a uma identificação não troca o Caderno', () => {
    const notebook = {
      ...fullNotebook(),
      titulo: 'aprendendo-palavras · outro · v77 · 2026-01-01',
    };
    const extracted = extract(notebook);
    expect(extracted.identificacao.id).toBe(notebook.id);
    expect(extracted.identificacao.versaoConteudo).toBe(notebook.versaoConteudo);
  });

  test('"CONTEÚDO 2" numa nota não cria conteúdo', () => {
    const extracted = extract(
      withNotes(fullNotebook(), 'CONTEÚDO 2\n\nRevisar os tempos verbais.')
    );
    expect(numbers(extracted)).toEqual(numbers(reference));
  });

  test('uma lista "Criado por: …" numa nota não troca o criador nem os dados do painel', () => {
    const extracted = extract(
      withNotes(
        fullNotebook(),
        '- Criado por: Bruno\n- Total de dias de estudo: 99\n- Última revisão no app: 1 de janeiro de 2020'
      )
    );
    expect(extracted.criador).toBe('Ana');
    expect(extracted.totalDias).toBe(reference.totalDias);
    expect(extracted.ultimaRevisao).toBe(reference.ultimaRevisao);
  });

  test('uma linha "Período: …" numa nota não muda o calendário', () => {
    const extracted = extract(
      withNotes(fullNotebook(), 'Período: de 1 de jan. de 2020 a 31 de jan. de 2020')
    );
    expect(extracted.calendarDays).toEqual(reference.calendarDays);
  });

  test('só abre uma nota a etiqueta "NOTA N" seguida do título, na abertura do bloco', () => {
    const files = change(
      filesOf(withNotes(fullNotebook(), 'Primeira.', 'Segunda.')),
      'notas.xhtml',
      ['NOTA 1</p>', 'ANOTAÇÃO</p>'],
      [
        /<\/section>\s*<\/section>(\s*<\/body>)/,
        '<div><p>NOTA 3</p></div><div><p>NOTA 4</p><p>texto</p></div></section></section>$1',
      ]
    );
    const extracted = extractNotebookFromEpub(files);
    expect(extracted.notas.map((n) => n.number)).toEqual([2]);
  });

  test('doze linhas "ENTRY N" numa nota não mudam o idioma do arquivo', () => {
    const entries = Array.from({ length: 12 }, (_, i) => `ENTRY ${i + 1}`).join('\n\n');
    const extracted = extract(withNotes(fullNotebook(), entries));
    expect(extracted.idiomaInterface).toBe(reference.idiomaInterface);
    expect(numbers(extracted)).toEqual(numbers(reference));
  });
});
