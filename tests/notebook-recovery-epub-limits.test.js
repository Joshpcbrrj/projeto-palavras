/**
 * Refazer o JSON a partir do EPUB (Prompt 11): casos-limite do leitor, com o EPUB do app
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

const arquivosDo = (caderno = fullNotebook()) =>
  fflate.unzipSync(
    generateNotebookEpub(caderno, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY }).bytes
  );
const original = extractNotebookFromEpub(arquivosDo());

/** Extrai o EPUB do app depois de trocar o texto dos arquivos indicados. */
function extrairAlterado(trocas, arquivos = arquivosDo()) {
  for (const [nome, trocar] of Object.entries(trocas)) {
    const caminho = `OEBPS/${nome}`;
    const texto = new TextDecoder().decode(arquivos[caminho]);
    const novo = trocar(texto);
    expect(novo, nome).not.toBe(texto);
    arquivos[caminho] = fflate.strToU8(novo);
  }
  return extractNotebookFromEpub(arquivos);
}

const licao = (extraido, numero) => extraido.licoes.find((l) => l.numero === numero);

describe('conteúdo fora do desenho do app', () => {
  test('texto solto, comentário, imagem sem endereço, spans e lista a mais são ignorados', () => {
    const extraido = extrairAlterado({
      'sessao-1.xhtml': (t) =>
        t
          .replace(
            '<div class="material">',
            '<div class="material">solto <!-- nota --><img alt=""/><span></span><span>OUTRA</span>'
          )
          .replace('</ol>\n</div>', '</ol>\n<ol><li><p>extra</p></li></ol>\n</div>'),
    });
    expect(licao(extraido, 1).itens).toEqual(licao(original, 1).itens);
  });

  test('item escrito como "—" volta sem texto', () => {
    const extraido = extrairAlterado({
      'sessao-1.xhtml': (t) => t.replace('<p class="item">train</p>', '<p class="item">—</p>'),
    });
    expect(licao(extraido, 1).itens[1].texto).toBe('');
  });

  test('tabela do cabeçalho sem os últimos valores: a etapa fica vazia', () => {
    const extraido = extrairAlterado({
      'sessao-5.xhtml': (t) => t.replace('<td>1/6</td><td>1 dia</td></tr>', '</tr>'),
    });
    expect(licao(extraido, 5)).toMatchObject({ etapa: '', dataCriacao: '2026-12-05' });
  });

  test('idioma desconhecido no capítulo e sem a linha do idioma: lição sem idioma', () => {
    const extraido = extrairAlterado({
      'sessao-5.xhtml': (t) =>
        t
          .replace('xml:lang="en-US" lang="en-US"', 'xml:lang="xx" lang="xx"')
          .replace(/<p class="idioma-licao">[^<]*<\/p>/, ''),
    });
    expect(licao(extraido, 5).idiomaOrigem).toBeNull();
    expect(licao(original, 5).idiomaOrigem).toBe('en-US');
  });

  test('tradução lado a lado sem o idioma marcado continua no par', () => {
    const extraido = extrairAlterado({
      'sessao-4.xhtml': (t) =>
        t.replace(
          '<p xml:lang="pt-BR" lang="pt-BR">Eles são rápidos.</p>',
          '<p>Eles são rápidos.</p>'
        ),
    });
    expect(licao(extraido, 4).alinhado).toEqual(licao(original, 4).alinhado);
  });

  test('lição de texto sem nenhum trecho fica como não lida', () => {
    const extraido = extrairAlterado({
      'sessao-3.xhtml': (t) =>
        t.replace(/<div class="material">[\s\S]*<\/section>\s*<\/section>/, '</section>'),
    });
    expect(licao(extraido, 3).perdida).toBe('naoLida');
    expect(licao(original, 3).perdida).toBeUndefined();
  });
});

describe('capa e painel', () => {
  test('sem a capa na ordem de leitura: título vazio e a data de criação vem do painel', () => {
    const extraido = extrairAlterado({
      'content.opf': (t) => t.replace(/<itemref idref="capa"[^>]*\/>/, ''),
    });
    expect(extraido.titulo).toBe('');
    expect(extraido.dataCriacao).toBe(original.dataCriacao);
    expect(original.dataCriacao).toBe('2026-12-01');
  });

  test('capa sem título', () => {
    const extraido = extrairAlterado({
      'capa.xhtml': (t) => t.replace(/<h1>[^<]*<\/h1>/, ''),
    });
    expect(extraido.titulo).toBe('');
    expect(original.titulo).toBe('Inglês para viagens');
  });

  test('imagem de capa acima do limite fica de fora', () => {
    const arquivos = arquivosDo(
      createNotebook(
        { titulo: 'Com capa', idioma: 'en-US', imagemCapa: PIXEL },
        { conteudo: { tipo: TYPES.PALAVRAS, idioma: 'en-US', itens: ['cat'] } },
        { hoje: new Date(2026, 11, 1) }
      )
    );
    const imagem = Object.keys(arquivos).find((c) => /\.png$/.test(c));
    expect(extractNotebookFromEpub(arquivos).imagemCapa).toBe(PIXEL);
    arquivos[imagem] = new Uint8Array(MAX_COVER_SIZE);
    expect(extractNotebookFromEpub(arquivos).imagemCapa).toBeNull();
  });

  test('total de dias ilegível vira zero', () => {
    const extraido = extrairAlterado({
      'painel.xhtml': (t) => t.replace('Total de dias de estudo: 4', 'Total de dias de estudo: ?'),
    });
    expect(extraido.totalDias).toBe(0);
    expect(original.totalDias).toBe(4);
  });

  test('célula do calendário fora da posição não conta como dia', () => {
    const extraido = extrairAlterado({
      'painel.xhtml': (t) => t.replace(/(estudou">)1( <span class="marca-estudo">)/, '$12$2'),
    });
    expect(original.diasCalendario).toContain('2026-12-01');
    expect(extraido.diasCalendario).not.toContain('2026-12-01');
  });
});

describe('estrutura do EPUB', () => {
  test('sem o container, o arquivo não é reconhecido', () => {
    const arquivos = arquivosDo();
    delete arquivos['META-INF/container.xml'];
    expect(() => extractNotebookFromEpub(arquivos)).toThrow(RecoveryError);
  });

  test('capítulo ausente do arquivo e capítulo sem corpo são pulados', () => {
    const arquivos = arquivosDo();
    arquivos['OEBPS/sessao-5.xhtml'] = fflate.strToU8(
      '<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head/></html>'
    );
    const extraido = extrairAlterado(
      {
        'content.opf': (t) =>
          t
            .replace('</manifest>', '<item id="falta" href="falta.xhtml"/></manifest>')
            .replace('</spine>', '<itemref idref="falta"/></spine>'),
      },
      arquivos
    );
    expect(extraido.licoes.map((l) => l.numero)).toEqual([1, 2, 3, 4]);
  });
});
