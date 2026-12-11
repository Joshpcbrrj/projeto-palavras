/**
 * EPUB do Caderno de Estudos: estrutura, JSON embutido no OPF, reabertura e equivalência
 * com o PDF (os dois reabrem com o mesmo JSON).
 */
import * as fflate from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { APP, TIPOS } from '../js/config.js';
import {
  FORMATO_CADERNO,
  MENSAGENS_CADERNO,
  criarNovoCaderno,
  incrementarSessao,
} from '../js/study/notebook.js';
import { MODOS_CADERNO, decodificarCaderno } from '../js/study/notebook-copy.js';
import { copiaCompletaEpub } from './helpers/notebook-copy.js';
import { SITE_APP } from '../js/study/notebook-content.js';
import {
  ARQUIVO_COPIA_CADERNO,
  AVISOS_CADERNO_EPUB,
  PROPRIEDADE_CADERNO,
  exportarEpubCaderno,
  gerarEpubCaderno,
  montarArquivosEpubCaderno,
} from '../js/epub/notebook.js';
import { interpretarEpub, lerArquivoEpub } from '../js/epub/importer.js';

const { zipSync, unzipSync } = fflate;
const HOJE = new Date(Date.UTC(2026, 11, 5, 12));
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const CAPA_CORROMPIDA = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

const meta = { titulo: 'Inglês & viagem <básico>', idioma: 'en-US', criador: 'Ana' };
const palavras = {
  conteudo: {
    tipo: TIPOS.PALAVRAS,
    idioma: 'en-US',
    titulo: 'Viagem',
    itens: ['ticket', 'station'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }],
  },
};
const frases = {
  titulo: 'No hotel',
  conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.', 'Where is my room?'] },
};
const texto = {
  conteudo: {
    tipo: TIPOS.TEXTO,
    idioma: 'en-US',
    titulo: 'Notícia',
    texto: Array.from({ length: 200 }, (_, i) => `Paragraph ${i + 1}. The train left early.`).join(
      '\n'
    ),
    traducao: 'O trem partiu cedo.',
  },
};

function cadernoCom(...sessoes) {
  let caderno = criarNovoCaderno(meta, sessoes[0], { hoje: new Date(2026, 11, 3) });
  for (const sessao of sessoes.slice(1)) caderno = incrementarSessao(caderno, sessao);
  return caderno;
}

const montar = (caderno, opcoes) => montarArquivosEpubCaderno(caderno, { hoje: HOJE, ...opcoes });
/** Gera o EPUB do Caderno completo e o reabre como o app. */
async function reabrir(caderno, nome = 'caderno.epub') {
  const copia = await copiaCompletaEpub(caderno, HOJE);
  const { bytes } = gerarEpubCaderno(caderno, { zipSync, hoje: HOJE, copia });
  return interpretarEpub(bytes, nome, { unzipSync });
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
      `href="${SITE_APP}"`,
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
    const caderno = criarNovoCaderno(
      { titulo: '日本語のノート', idioma: 'ja-JP' },
      {
        conteudo: { tipo: TIPOS.FRASES, idioma: 'ja-JP', itens: ['こんにちは。', 'Привет & <ok>'] },
      }
    );
    const { arquivos } = montar(caderno);
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('こんにちは。');
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('Привет &amp; &lt;ok&gt;');
    expect(arquivos['OEBPS/sessao-1.xhtml']).toContain('xml:lang="ja-JP"');
    expect((await reabrir(caderno)).caderno).toEqual(caderno);
  });

  test('imagem de capa válida vira cover-image; corrompida gera aviso e capa padrão', () => {
    const valida = montar(criarNovoCaderno({ ...meta, imagemCapa: PIXEL }, palavras));
    expect(valida.avisos).toEqual([]);
    expect(valida.arquivos['OEBPS/capa.png']).toBeInstanceOf(Uint8Array);
    expect(valida.arquivos['OEBPS/content.opf']).toContain(
      '<item id="capa-imagem" href="capa.png" media-type="image/png" properties="cover-image"/>'
    );
    expect(valida.arquivos['OEBPS/capa.xhtml']).toContain('<img src="capa.png"');

    const corrompida = montar(criarNovoCaderno({ ...meta, imagemCapa: CAPA_CORROMPIDA }, palavras));
    expect(corrompida.avisos).toEqual([AVISOS_CADERNO_EPUB.capa]);
    expect(corrompida.arquivos['OEBPS/capa.png']).toBeUndefined();
    expect(corrompida.arquivos['OEBPS/capa.xhtml']).toContain('class="capa-padrao"');
  });

  test('o EPUB leve leva só a identificação no OPF, sem a cópia', async () => {
    const caderno = cadernoCom(palavras, frases);
    const { arquivos } = montar(caderno);
    const opf = arquivos['OEBPS/content.opf'];
    expect(opf).toContain(
      `<meta property="${PROPRIEDADE_CADERNO}">${APP.id}:caderno:v1:leve:${caderno.id}:2:2026-12-05</meta>`
    );
    expect(arquivos[ARQUIVO_COPIA_CADERNO]).toBeUndefined();
    expect(await decodificarCaderno(opf)).toEqual({
      modo: MODOS_CADERNO.LEVE,
      identificacao: { id: caderno.id, versaoConteudo: 2, data: '2026-12-05' },
      caderno: null,
    });
  });

  test('ida e volta: JSON → EPUB completo → reabrir com o Caderno idêntico', async () => {
    const caderno = cadernoCom(palavras, frases, texto);
    expect(await reabrir(caderno)).toEqual({
      formato: FORMATO_CADERNO,
      id: caderno.id,
      caderno,
      nomeArquivo: 'caderno.epub',
      arquivo: MODOS_CADERNO.COMPLETO,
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
    await expect(interpretarEpub(zipSync(entradas), 'velho.epub', { unzipSync })).rejects.toThrow(
      MENSAGENS_CADERNO.versao
    );
  });

  test('a área de EPUB reabre o arquivo escolhido', async () => {
    const caderno = cadernoCom(palavras);
    const copia = await copiaCompletaEpub(caderno);
    const { bytes } = gerarEpubCaderno(caderno, { zipSync, copia });
    const arquivo = new File([bytes], 'c.epub', { type: 'application/epub+zip' });
    const [aberto] = await lerArquivoEpub(arquivo, { carregarZip: async () => fflate });
    expect(aberto.caderno).toEqual(caderno);
  });

  test('exportar baixa o EPUB com o nome-base do Caderno', async () => {
    const baixar = vi.fn();
    const resultado = await exportarEpubCaderno(cadernoCom(palavras), {
      hoje: new Date(2026, 11, 3, 18, 56),
      carregarZip: async () => fflate,
      baixar,
    });
    expect(resultado.nome).toBe('caderno_ingles-viagem-basico_2026-12-03_18h56.epub');
    expect(baixar).toHaveBeenCalledWith(expect.any(Blob), resultado.nome);
  });

  test('falha no download vira erro claro', async () => {
    await expect(
      exportarEpubCaderno(cadernoCom(palavras), {
        carregarZip: async () => fflate,
        baixar: () => {
          throw new Error('x');
        },
      })
    ).rejects.toThrow('Não foi possível baixar o EPUB.');
  });
});
