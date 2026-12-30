/**
 * Refazer o Caderno a partir do EPUB (Prompt 11): casos-limite do leitor, com o EPUB do app
 * alterado à mão, como fazem outros programas (texto solto, tabela incompleta, capa sem
 * título, capítulos faltando, idioma desconhecido).
 */
import * as fflate from 'fflate';
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { extractNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { MAX_COVER_SIZE, createNotebook } from '../js/study/notebook.js';
import { RecoveryError } from '../js/study/notebook-recovery.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

const filesOf = (notebook = fullNotebook()) =>
  fflate.unzipSync(
    generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY }).bytes
  );
const original = extractNotebookFromEpub(filesOf());

/** Extrai o EPUB do app depois de trocar o texto dos arquivos indicados. */
function extractChanged(changes, files = filesOf()) {
  for (const [name, change] of Object.entries(changes)) {
    const path = `OEBPS/${name}`;
    const text = new TextDecoder().decode(files[path]);
    const newOne = change(text);
    expect(newOne, name).not.toBe(text);
    files[path] = fflate.strToU8(newOne);
  }
  return extractNotebookFromEpub(files);
}

const lesson = (extracted, number) => extracted.licoes.find((l) => l.number === number);

describe('conteúdo fora do desenho do app', () => {
  test('texto solto, comentário, imagem sem endereço, spans e lista a mais são ignorados', () => {
    const extracted = extractChanged({
      'sessao-1.xhtml': (t) =>
        t
          .replace(
            '<div class="material">',
            '<div class="material">solto <!-- nota --><img alt=""/><span></span><span>OUTRA</span>'
          )
          .replace('</ol>\n</div>', '</ol>\n<ol><li><p>extra</p></li></ol>\n</div>'),
    });
    expect(lesson(extracted, 1).itens).toEqual(lesson(original, 1).itens);
  });

  test('item escrito como "—" volta sem texto', () => {
    const extracted = extractChanged({
      'sessao-1.xhtml': (t) => t.replace('<p class="item">train</p>', '<p class="item">—</p>'),
    });
    expect(lesson(extracted, 1).itens[1].texto).toBe('');
  });

  test('tabela do cabeçalho sem os últimos valores: a etapa fica vazia', () => {
    const extracted = extractChanged({
      'sessao-5.xhtml': (t) => t.replace('<td>1/6</td><td>1 dia</td></tr>', '</tr>'),
    });
    expect(lesson(extracted, 5)).toMatchObject({ etapa: '', dataCriacao: '2026-12-05' });
  });

  test('idioma desconhecido no capítulo e sem a linha do idioma: lição sem idioma', () => {
    const extracted = extractChanged({
      'sessao-5.xhtml': (t) =>
        t
          .replace('xml:lang="en-US" lang="en-US"', 'xml:lang="xx" lang="xx"')
          .replace(/<p class="idioma-licao">[^<]*<\/p>/, ''),
    });
    expect(lesson(extracted, 5).idiomaOrigem).toBeNull();
    expect(lesson(original, 5).idiomaOrigem).toBe('en-US');
  });

  test('tradução lado a lado sem o idioma marcado continua no par', () => {
    const extracted = extractChanged({
      'sessao-4.xhtml': (t) =>
        t.replace(
          '<p xml:lang="pt-BR" lang="pt-BR">Eles são rápidos.</p>',
          '<p>Eles são rápidos.</p>'
        ),
    });
    expect(lesson(extracted, 4).aligned).toEqual(lesson(original, 4).aligned);
  });

  test('lição de texto sem nenhum trecho fica como não lida', () => {
    const extracted = extractChanged({
      'sessao-3.xhtml': (t) =>
        t.replace(/<div class="material">[\s\S]*<\/section>\s*<\/section>/, '</section>'),
    });
    expect(lesson(extracted, 3).lost).toBe('naoLida');
    expect(lesson(original, 3).lost).toBeUndefined();
  });
});

describe('capa e painel', () => {
  test('sem a capa na ordem de leitura: título vazio e a data de criação vem do painel', () => {
    const extracted = extractChanged({
      'content.opf': (t) => t.replace(/<itemref idref="capa"[^>]*\/>/, ''),
    });
    expect(extracted.titulo).toBe('');
    expect(extracted.dataCriacao).toBe(original.dataCriacao);
    expect(original.dataCriacao).toBe('2026-12-01');
  });

  test('capa sem título', () => {
    const extracted = extractChanged({
      'capa.xhtml': (t) => t.replace(/<h1>[^<]*<\/h1>/, ''),
    });
    expect(extracted.titulo).toBe('');
    expect(original.titulo).toBe('Inglês para viagens');
  });

  test('imagem de capa acima do limite fica de fora', () => {
    const files = filesOf(
      createNotebook(
        { titulo: 'Com capa', idioma: 'en-US', imagemCapa: PIXEL },
        { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['cat'] } },
        { hoje: new Date(2026, 11, 1) }
      )
    );
    const image = Object.keys(files).find((c) => /\.png$/.test(c));
    expect(extractNotebookFromEpub(files).imagemCapa).toBe(PIXEL);
    files[image] = new Uint8Array(MAX_COVER_SIZE);
    expect(extractNotebookFromEpub(files).imagemCapa).toBeNull();
  });

  test('total de dias ilegível vira zero', () => {
    const extracted = extractChanged({
      'painel.xhtml': (t) => t.replace('Total de dias de estudo: 4', 'Total de dias de estudo: ?'),
    });
    expect(extracted.totalDias).toBe(0);
    expect(original.totalDias).toBe(4);
  });

  test('célula do calendário fora da posição não conta como dia', () => {
    const extracted = extractChanged({
      'painel.xhtml': (t) => t.replace(/(estudou">)1( <span class="marca-estudo">)/, '$12$2'),
    });
    expect(original.calendarDays).toContain('2026-12-01');
    expect(extracted.calendarDays).not.toContain('2026-12-01');
  });
});

describe('estrutura do EPUB', () => {
  test('sem o container, o arquivo não é reconhecido', () => {
    const files = filesOf();
    delete files['META-INF/container.xml'];
    expect(() => extractNotebookFromEpub(files)).toThrow(RecoveryError);
  });

  test('capítulo ausente do arquivo e capítulo sem corpo são pulados', () => {
    const files = filesOf();
    files['OEBPS/sessao-5.xhtml'] = fflate.strToU8(
      '<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head/></html>'
    );
    const extracted = extractChanged(
      {
        'content.opf': (t) =>
          t
            .replace('</manifest>', '<item id="falta" href="falta.xhtml"/></manifest>')
            .replace('</spine>', '<itemref idref="falta"/></spine>'),
      },
      files
    );
    expect(extracted.licoes.map((l) => l.number)).toEqual([1, 2, 3, 4]);
  });
});
