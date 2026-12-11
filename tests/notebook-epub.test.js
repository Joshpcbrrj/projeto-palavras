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
const HOJE = new Date(Date.UTC(2026, 11, 5, 12));
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const CAPA_CORROMPIDA = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

const meta = { titulo: 'Inglês & viagem <básico>', idioma: 'en-US', criador: 'Ana' };
const palavras = {
  conteudo: {
    tipo: TYPES.PALAVRAS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }],
  },
};
const frases = {
  titulo: 'No hotel',
  conteudo: { tipo: TYPES.FRASES, idioma: 'en-US', itens: ['Good morning.', 'Where is my room?'] },
};
const texto = {
  conteudo: {
    tipo: TYPES.TEXTO,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: 200 }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
    traducao: 'O trem partiu cedo.',
  },
};

function cadernoCom(...sessoes) {
  let caderno = createNotebook(meta, sessoes[0], { hoje: new Date(2026, 11, 3) });
  for (const sessao of sessoes.slice(1)) caderno = appendLesson(caderno, sessao);
  return caderno;
}

const montar = (caderno, opcoes) => buildNotebookEpubFiles(caderno, { hoje: HOJE, ...opcoes });
/** Gera o EPUB do Caderno completo e o reabre como o app. */
async function reabrir(caderno, nome = 'caderno.epub') {
  const copia = await fullEpubCopy(caderno, HOJE);
  const { bytes } = generateNotebookEpub(caderno, { zipSync, hoje: HOJE, copia });
  return parseEpub(bytes, nome, { unzipSync });
}

describe('EPUB do Caderno', () => {
  test('capa, painel, sumário e um capítulo por sessão, na ordem de leitura', () => {
    const { arquivos, avisos } = montar(cadernoCom(palavras, frases, texto));
    expect(avisos).toEqual([]);
    expect(Object.keys(arquivos)[0]).toBe('mimetype');
    expect(Object.keys(arquivos)).toEqual(
      expect.arrayContaining([
        'OEBPS/capa.xhtml',
        'OEBPS/painel.xhtml',
        'OEBPS/nav.xhtml',
        'OEBPS/sessao-1.xhtml',
        'OEBPS/sessao-2.xhtml',
        'OEBPS/sessao-3.xhtml',
      ])
    );
    const opf = arquivos['OEBPS/content.opf'];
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
    const capa = montar(cadernoCom(palavras, frases)).arquivos['OEBPS/capa.xhtml'];
    for (const trecho of [
      'CADERNO DE ESTUDOS',
      'Criado por: Ana',
      'Versão do conteúdo: 2',
      'Lições: 2',
      `href="${APP_SITE}"`,
      'class="capa-padrao"',
    ]) {
      expect(capa).toContain(trecho);
    }
  });

  test('sumário com rótulo, modo, título e data, e sessão com cabeçalho de revisão', () => {
    const { arquivos } = montar(cadernoCom(palavras, texto));
    const nav = arquivos['OEBPS/nav.xhtml'];
    expect(nav).toContain(
      '<a href="sessao-1.xhtml"><span class="titulo-sessao">Lição 1 · Palavras · Viagem</span> <span class="detalhe">Revisar em sexta-feira, 4 de dezembro de 2026</span>'
    );
    expect(nav).toContain('Lição 2 · Texto · Notícia');
    const sessao = arquivos['OEBPS/sessao-1.xhtml'];
    for (const trecho of [
      'LIÇÃO 1 · PALAVRAS',
      'CRIADO EM',
      'REVISAR EM',
      'ETAPA',
      '1/6',
      'station',
    ]) {
      expect(sessao).toContain(trecho);
    }
    expect(sessao).toContain('class="revisar"');
    const longo = arquivos['OEBPS/sessao-2.xhtml'];
    expect(longo).toContain('Paragraph 200.');
    expect(longo).toContain('O trem partiu cedo.');
  });

  test('intervalo de um dia no singular e de mais dias no plural', () => {
    const caderno = cadernoCom(palavras, texto);
    caderno.sessoes[1].etapaRevisao = 1;
    const { arquivos } = montar(caderno);
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('1 dia<');
    expect(arquivos['OEBPS/sessao-2.xhtml']).toContain('3 dias<');
  });

  test('caracteres especiais e não latinos são preservados', async () => {
    const caderno = createNotebook(
      { titulo: '日本語のノート', idioma: 'ja-JP' },
      {
        conteudo: { tipo: TYPES.FRASES, idioma: 'ja-JP', itens: ['こんにちは。', 'Привет & <ok>'] },
      }
    );
    const { arquivos } = montar(caderno);
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('こんにちは。');
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('Привет &amp; &lt;ok&gt;');
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('xml:lang="ja-JP"');
    expect((await reabrir(caderno)).caderno).toEqual(caderno);
  });

  test('imagem de capa válida vira cover-image; corrompida gera aviso e capa padrão', () => {
    const valida = montar(createNotebook({ ...meta, imagemCapa: PIXEL }, palavras));
    expect(valida.avisos).toEqual([]);
    expect(valida.arquivos['OEBPS/capa.png']).toBeInstanceOf(Uint8Array);
    expect(valida.arquivos['OEBPS/content.opf']).toContain(
      '<item id="capa-imagem" href="capa.png" media-type="image/png" properties="cover-image"/>'
    );
    expect(valida.arquivos['OEBPS/capa.xhtml']).toContain('<img src="capa.png"');

    const corrompida = montar(createNotebook({ ...meta, imagemCapa: CAPA_CORROMPIDA }, palavras));
    expect(corrompida.avisos).toEqual([EPUB_NOTEBOOK_NOTICES.capa]);
    expect(corrompida.arquivos['OEBPS/capa.png']).toBeUndefined();
    expect(corrompida.arquivos['OEBPS/capa.xhtml']).toContain('class="capa-padrao"');
  });

  test('o EPUB leve leva só a identificação no OPF, sem a cópia', async () => {
    const caderno = cadernoCom(palavras, frases);
    const { arquivos } = montar(caderno);
    const opf = arquivos['OEBPS/content.opf'];
    expect(opf).toContain(
      `<meta property="${NOTEBOOK_PROPERTY}">${APP.id}:caderno:v1:leve:${caderno.id}:2:2026-12-05</meta>`
    );
    expect(arquivos[NOTEBOOK_COPY_FILE]).toBeUndefined();
    expect(await decodeNotebook(opf)).toEqual({
      modo: NOTEBOOK_MODES.LEVE,
      identificacao: { id: caderno.id, versaoConteudo: 2, data: '2026-12-05' },
      caderno: null,
    });
  });

  test('ida e volta: JSON → EPUB completo → reabrir com o Caderno idêntico', async () => {
    const caderno = cadernoCom(palavras, frases, texto);
    expect(await reabrir(caderno)).toEqual({
      formato: NOTEBOOK_FORMAT,
      id: caderno.id,
      caderno,
      nomeArquivo: 'caderno.epub',
      arquivo: NOTEBOOK_MODES.COMPLETO,
      identificacao: { id: caderno.id, versaoConteudo: 3, data: '2026-12-05' },
    });
  });

  test('EPUB com Caderno de outra versão é recusado', async () => {
    const { arquivos } = montar(cadernoCom(palavras));
    arquivos['OEBPS/content.opf'] = arquivos['OEBPS/content.opf'].replace(
      /caderno:v1:[A-Za-z0-9+/=:._-]+/,
      'caderno:v2:e30='
    );
    const entradas = Object.fromEntries(
      Object.entries(arquivos).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
    );
    await expect(parseEpub(zipSync(entradas), 'velho.epub', { unzipSync })).rejects.toThrow(
      NOTEBOOK_MESSAGES.versao
    );
  });

  test('a área de EPUB reabre o arquivo escolhido', async () => {
    const caderno = cadernoCom(palavras);
    const copia = await fullEpubCopy(caderno);
    const { bytes } = generateNotebookEpub(caderno, { zipSync, copia });
    const arquivo = new File([bytes], 'c.epub', { type: 'application/epub+zip' });
    const [aberto] = await readEpubFile(arquivo, { carregarZip: async () => fflate });
    expect(aberto.caderno).toEqual(caderno);
  });

  test('exportar baixa o EPUB com o nome-base do Caderno', async () => {
    const baixar = vi.fn();
    const resultado = await exportNotebookEpub(cadernoCom(palavras), {
      hoje: new Date(2026, 11, 3, 18, 56),
      carregarZip: async () => fflate,
      baixar,
    });
    expect(resultado.nome).toBe('caderno_ingles-viagem-basico_2026-12-03_18h56.epub');
    expect(baixar).toHaveBeenCalledWith(expect.any(Blob), resultado.nome);
  });

  test('falha no download vira erro claro', async () => {
    await expect(
      exportNotebookEpub(cadernoCom(palavras), {
        carregarZip: async () => fflate,
        baixar: () => {
          throw new Error('x');
        },
      })
    ).rejects.toThrow('Não foi possível baixar o EPUB.');
  });
});
