/**
 * EPUB do Caderno de Estudos: estrutura, JSON embutido no OPF, reabertura e equivalência
 * com o PDF (os dois reabrem com o mesmo JSON).
 */
import * as fflate from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { APP, TYPES } from '../js/config.js';
import {
  NOTEBOOK_FORMAT,
  NOTEBOOK_MESSAGES,
  createNotebook,
  appendLesson,
} from '../js/study/notebook.js';
import { NOTEBOOK_MODES, decodeNotebook } from '../js/study/notebook-copy.js';
import { fullEpubCopy } from './helpers/notebook-copy.js';
import { APP_SITE } from '../js/study/notebook-content.js';
import {
  NOTEBOOK_COPY_FILE,
  EPUB_NOTEBOOK_NOTICES,
  NOTEBOOK_PROPERTY,
  exportNotebookEpub,
  generateNotebookEpub,
  buildNotebookEpubFiles,
} from '../js/epub/notebook.js';
import { parseEpub, readEpubFile } from '../js/epub/importer.js';

const { zipSync, unzipSync } = fflate;
const TODAY = new Date(Date.UTC(2026, 11, 5, 12));
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const CORRUPT_COVER = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

const meta = { titulo: 'Inglês & viagem <básico>', idioma: 'en-US', criador: 'Ana' };
const words = {
  conteudo: {
    tipo: TYPES.WORDS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }],
  },
};
const sentences = {
  titulo: 'No hotel',
  conteudo: {
    tipo: TYPES.SENTENCES,
    idioma: 'en-US',
    itens: ['Good morning.', 'Where is my room?'],
  },
};
const text = {
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: 200 }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
    traducao: 'O trem partiu cedo.',
  },
};

function notebookWith(...lessons) {
  let notebook = createNotebook(meta, lessons[0], { hoje: new Date(2026, 11, 3) });
  for (const session of lessons.slice(1)) notebook = appendLesson(notebook, session);
  return notebook;
}

const build = (notebook, options) => buildNotebookEpubFiles(notebook, { hoje: TODAY, ...options });
/** Gera o EPUB do Caderno completo e o reabre como o app. */
async function reopen(notebook, name = 'caderno.epub') {
  const copy = await fullEpubCopy(notebook, TODAY);
  const { bytes } = generateNotebookEpub(notebook, { zipSync, hoje: TODAY, copia: copy });
  return parseEpub(bytes, name, { unzipSync });
}

describe('EPUB do Caderno', () => {
  test('capa, painel, sumário e um capítulo por sessão, na ordem de leitura', () => {
    const { arquivos: files, notices } = build(notebookWith(words, sentences, text));
    expect(notices).toEqual([]);
    expect(Object.keys(files)[0]).toBe('mimetype');
    expect(Object.keys(files)).toEqual(
      expect.arrayContaining([
        'OEBPS/capa.xhtml',
        'OEBPS/painel.xhtml',
        'OEBPS/nav.xhtml',
        'OEBPS/sessao-1.xhtml',
        'OEBPS/sessao-2.xhtml',
        'OEBPS/sessao-3.xhtml',
      ])
    );
    const opf = files['OEBPS/content.opf'];
    expect(opf.match(/<itemref idref="([^"]+)"/g)).toEqual([
      '<itemref idref="capa"',
      '<itemref idref="painel"',
      '<itemref idref="nav"',
      '<itemref idref="sessao1"',
      '<itemref idref="sessao2"',
      '<itemref idref="sessao3"',
    ]);
    expect(opf).toContain(`<dc:identifier id="id-livro">urn:${APP.id}:caderno:`);
    expect(opf).toContain('<dc:language>en</dc:language>');
    expect(opf).toContain('<dc:creator>Ana</dc:creator>');
    expect(opf).toContain('<dc:title>Inglês &amp; viagem &lt;básico&gt;</dc:title>');
  });

  test('capa com as mesmas informações do PDF', () => {
    const cover = build(notebookWith(words, sentences)).arquivos['OEBPS/capa.xhtml'];
    for (const passage of [
      'CADERNO DE ESTUDOS',
      'Criado por: Ana',
      'Versão do conteúdo: 2',
      'Lições: 2',
      `href="${APP_SITE}"`,
      'class="capa-padrao"',
    ]) {
      expect(cover).toContain(passage);
    }
  });

  test('sumário com rótulo, modo, título e data, e sessão com cabeçalho de revisão', () => {
    const { arquivos: files } = build(notebookWith(words, text));
    const nav = files['OEBPS/nav.xhtml'];
    expect(nav).toContain(
      '<a href="sessao-1.xhtml"><span class="titulo-sessao">Lição 1 · Palavras · Viagem</span> <span class="detalhe">Revisar em sexta-feira, 4 de dezembro de 2026</span>'
    );
    expect(nav).toContain('Lição 2 · Texto · Notícia');
    const session = files['OEBPS/sessao-1.xhtml'];
    for (const passage of [
      'LIÇÃO 1 · PALAVRAS',
      'CRIADO EM',
      'REVISAR EM',
      'ETAPA',
      '1/6',
      'station',
    ]) {
      expect(session).toContain(passage);
    }
    expect(session).toContain('class="revisar"');
    const long = files['OEBPS/sessao-2.xhtml'];
    expect(long).toContain('Paragraph 200.');
    expect(long).toContain('O trem partiu cedo.');
  });

  test('intervalo de um dia no singular e de mais dias no plural', () => {
    const notebook = notebookWith(words, text);
    notebook.sessoes[1].etapaRevisao = 1;
    const { arquivos: files } = build(notebook);
    expect(files['OEBPS/sessao-1.xhtml']).toContain('1 dia<');
    expect(files['OEBPS/sessao-2.xhtml']).toContain('3 dias<');
  });

  test('caracteres especiais e não latinos são preservados', async () => {
    const notebook = createNotebook(
      { titulo: '日本語のノート', idioma: 'ja-JP' },
      {
        conteudo: {
          tipo: TYPES.SENTENCES,
          idioma: 'ja-JP',
          itens: ['こんにちは。', 'Привет & <ok>'],
        },
      }
    );
    const { arquivos: files } = build(notebook);
    expect(files['OEBPS/sessao-1.xhtml']).toContain('こんにちは。');
    expect(files['OEBPS/sessao-1.xhtml']).toContain('Привет &amp; &lt;ok&gt;');
    expect(files['OEBPS/sessao-1.xhtml']).toContain('xml:lang="ja-JP"');
    expect((await reopen(notebook)).caderno).toEqual(notebook);
  });

  test('imagem de capa válida vira cover-image; corrompida gera aviso e capa padrão', () => {
    const valid = build(createNotebook({ ...meta, imagemCapa: PIXEL }, words));
    expect(valid.notices).toEqual([]);
    expect(valid.arquivos['OEBPS/capa.png']).toBeInstanceOf(Uint8Array);
    expect(valid.arquivos['OEBPS/content.opf']).toContain(
      '<item id="capa-imagem" href="capa.png" media-type="image/png" properties="cover-image"/>'
    );
    expect(valid.arquivos['OEBPS/capa.xhtml']).toContain('<img src="capa.png"');

    const corrupted = build(createNotebook({ ...meta, imagemCapa: CORRUPT_COVER }, words));
    expect(corrupted.notices).toEqual([EPUB_NOTEBOOK_NOTICES.capa]);
    expect(corrupted.arquivos['OEBPS/capa.png']).toBeUndefined();
    expect(corrupted.arquivos['OEBPS/capa.xhtml']).toContain('class="capa-padrao"');
  });

  test('o EPUB leve leva só a identificação no OPF, sem a cópia', async () => {
    const notebook = notebookWith(words, sentences);
    const { arquivos: files } = build(notebook);
    const opf = files['OEBPS/content.opf'];
    expect(opf).toContain(
      `<meta property="${NOTEBOOK_PROPERTY}">${APP.id}:caderno:v1:leve:${notebook.id}:2:2026-12-05</meta>`
    );
    expect(files[NOTEBOOK_COPY_FILE]).toBeUndefined();
    expect(await decodeNotebook(opf)).toEqual({
      modo: NOTEBOOK_MODES.LIGHT,
      identificacao: { id: notebook.id, versaoConteudo: 2, data: '2026-12-05' },
      caderno: null,
    });
  });

  test('ida e volta: JSON → EPUB completo → reabrir com o Caderno idêntico', async () => {
    const notebook = notebookWith(words, sentences, text);
    expect(await reopen(notebook)).toEqual({
      formato: NOTEBOOK_FORMAT,
      id: notebook.id,
      caderno: notebook,
      fileName: 'caderno.epub',
      arquivo: NOTEBOOK_MODES.FULL,
      identificacao: { id: notebook.id, versaoConteudo: 3, data: '2026-12-05' },
    });
  });

  test('EPUB com Caderno de outra versão é recusado', async () => {
    const { arquivos: files } = build(notebookWith(words));
    files['OEBPS/content.opf'] = files['OEBPS/content.opf'].replace(
      /caderno:v1:[A-Za-z0-9+/=:._-]+/,
      'caderno:v2:e30='
    );
    const inputs = Object.fromEntries(
      Object.entries(files).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
    );
    await expect(parseEpub(zipSync(inputs), 'velho.epub', { unzipSync })).rejects.toThrow(
      NOTEBOOK_MESSAGES.versao
    );
  });

  test('a área de EPUB reabre o arquivo escolhido', async () => {
    const notebook = notebookWith(words);
    const copy = await fullEpubCopy(notebook);
    const { bytes } = generateNotebookEpub(notebook, { zipSync, copia: copy });
    const file = new File([bytes], 'c.epub', { type: 'application/epub+zip' });
    const [openEntry] = await readEpubFile(file, { loadZip: async () => fflate });
    expect(openEntry.caderno).toEqual(notebook);
  });

  test('exportar baixa o EPUB com o nome-base do Caderno', async () => {
    const download = vi.fn();
    const result = await exportNotebookEpub(notebookWith(words), {
      hoje: new Date(2026, 11, 3, 18, 56),
      loadZip: async () => fflate,
      baixar: download,
    });
    expect(result.nome).toBe('caderno_ingles-viagem-basico_2026-12-03_18h56.epub');
    expect(download).toHaveBeenCalledWith(expect.any(Blob), result.nome);
  });

  test('falha no download vira erro claro', async () => {
    await expect(
      exportNotebookEpub(notebookWith(words), {
        loadZip: async () => fflate,
        baixar: () => {
          throw new Error('x');
        },
      })
    ).rejects.toThrow('Não foi possível baixar o EPUB.');
  });
});
