// @vitest-environment node
/** Escrever e ler o `.shn` (Prompt 4c, parte 1): ida e volta e arquivos adulterados. */
import { randomBytes } from 'node:crypto';
import * as fflate from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { NOTEBOOK_TYPE_CATALOG, TYPES } from '../js/config.js';
import { SHN_LIMITS, SHN_MIMETYPE, imagePath } from '../js/contracts/shn.js';
import { createPackage } from '../js/contracts/package.js';
import {
  addShnImage,
  contentToShn,
  notebookToShn,
  packShn,
  readShn,
  unpackShn,
} from '../js/files/shn.js';
import { sha256Hex } from '../js/study/notebook-copy.js';
import { serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { fullNotebook, labelNotebook } from './helpers/notebook-recovery.js';

const { zipSync, unzipSync, strToU8, strFromU8 } = fflate;
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

/** Caderno com cada campo opcional do v1 preenchido. */
function everythingNotebook() {
  const c = fullNotebook();
  return validateNotebook({
    ...c,
    imagemCapa: PIXEL,
    versaoConteudo: 9,
    ultimaRevisao: '2026-12-05',
    revisao: { modo: 'intervalo', dias: 3 },
    recuperadoEm: '2026-12-02',
    copiaQuebradaEm: '2026-12-03',
    avisosCopiaQuebrada: 2,
    notasAtivas: true,
    notas: [
      {
        id: 'n1',
        titulo: 'Lembrar',
        markdown: '**Oi** 日本語',
        dataCriacao: '2026-12-01',
        dataEdicao: '2026-12-02',
        edicoes: 1,
      },
    ],
    sessoes: c.sessoes.map((s, i) =>
      i ? s : { ...s, estudar: true, etapaRevisao: 2, etiquetas: ['viagem'], notaConteudo: 'Nota.' }
    ),
  });
}

const write = (notebook = everythingNotebook()) => notebookToShn(notebook, { zipSync });
const read = (bytes) => readShn(bytes, { unzipSync });
const rejects = (bytes, motivo) => expect(read(bytes)).rejects.toMatchObject({ motivo });

/** Reescreve o ZIP com os arquivos trocados, mantendo o mimetype primeiro e sem compressão. */
function rezip(bytes, change) {
  const { mimetype, ...rest } = unzipSync(bytes);
  const changed = change(rest) || rest;
  return zipSync({ mimetype: [mimetype, { level: 0 }], ...changed });
}
/** Troca o manifesto sem tocar nos outros arquivos. */
const withManifest = (bytes, change) =>
  rezip(bytes, (files) => {
    const manifest = JSON.parse(strFromU8(files['manifest.json']));
    files['manifest.json'] = strToU8(JSON.stringify(change(manifest) || manifest));
  });
/** Troca o arquivo principal e acerta a soma, como faria quem edita de propósito. */
async function withMain(bytes, change, path = 'caderno.json') {
  const text = change(strFromU8(unzipSync(bytes)[path]));
  const data = strToU8(text);
  const sha256 = await sha256Hex(data);
  const changed = withManifest(bytes, (m) => {
    Object.assign(
      m.arquivos.find((a) => a.caminho === path),
      { tamanho: data.length, sha256 }
    );
  });
  return rezip(changed, (files) => {
    files[path] = data;
  });
}
const editJson = (change) => (text) => {
  const data = JSON.parse(text);
  change(data);
  return JSON.stringify(data);
};

describe('estrutura do arquivo', () => {
  test('mimetype primeiro e sem compressão; a capa vira arquivo com o nome pela soma', async () => {
    const bytes = await write();
    expect(strFromU8(bytes.subarray(30, 38))).toBe('mimetype');
    expect(strFromU8(bytes.subarray(38, 38 + SHN_MIMETYPE.length))).toBe(SHN_MIMETYPE);
    const files = unzipSync(bytes);
    const cover = Uint8Array.from(Buffer.from(PIXEL.split(',')[1], 'base64'));
    const path = `imagens/${await sha256Hex(cover)}.png`;
    expect(Object.keys(files)).toEqual(['mimetype', 'manifest.json', 'caderno.json', path]);
    expect(files[path]).toEqual(cover);
    expect(JSON.parse(strFromU8(files['caderno.json'])).imagemCapa).toBe(path);
    expect(strFromU8(files['caderno.json'])).not.toContain('data:image');
  });

  test('o mesmo Caderno gera sempre os mesmos bytes', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 1) });
    const notebook = everythingNotebook();
    const first = await write(notebook);
    vi.setSystemTime(new Date(2027, 5, 1));
    const second = await write(notebook);
    vi.useRealTimers();
    expect(Buffer.from(second).equals(Buffer.from(first))).toBe(true);
  });

  test('imagem repetida é guardada uma vez', async () => {
    const images = new Map();
    const image = new Uint8Array([1, 2, 3]);
    const a = await addShnImage(images, image, 'image/webp');
    const b = await addShnImage(images, image.slice(), 'image/webp');
    const c = await addShnImage(images, new Uint8Array([4]), 'image/webp');
    expect(a).toBe(b);
    expect(c).not.toBe(a);
    expect([...images.keys()]).toEqual([a, c]);
  });

  test('várias imagens vão e voltam iguais', async () => {
    const images = new Map();
    for (let i = 0; i < 5; i++) {
      await addShnImage(images, new Uint8Array(1000).fill(i), 'image/jpeg');
    }
    const bytes = await packShn(
      { tipo: 'caderno', id: 'c1', versaoConteudo: 1, dados: { a: 1 }, imagens: images },
      { zipSync }
    );
    const out = await unpackShn(bytes, { unzipSync });
    expect(out.dados).toEqual({ a: 1 });
    expect([...out.imagens]).toEqual([...images]);
  });
});

describe('ida e volta', () => {
  test('Caderno com todos os campos e a capa volta igual, campo a campo', async () => {
    const notebook = everythingNotebook();
    const before = structuredClone(notebook);
    const out = await read(await write(notebook));
    expect(out.tipo).toBe('caderno');
    expect(out.caderno).toEqual(notebook);
    expect(JSON.stringify(out.caderno)).toBe(JSON.stringify(notebook));
    expect(notebook).toEqual(before);
  });

  test('sem capa, o arquivo não tem imagens, e o JSON do Caderno continua o de hoje', async () => {
    const notebook = validateNotebook(fullNotebook());
    const bytes = await write(notebook);
    expect(Object.keys(unzipSync(bytes)).some((p) => p.startsWith('imagens/'))).toBe(false);
    const { caderno } = await read(bytes);
    expect(serializeNotebook(caderno)).toBe(serializeNotebook(notebook));
  });

  test.each(['png', 'jpeg', 'webp'])('capa %s volta com o mesmo tipo', async (type) => {
    const notebook = { ...fullNotebook(), imagemCapa: `data:image/${type};base64,AAEC` };
    expect((await read(await write(notebook))).caderno.imagemCapa).toBe(notebook.imagemCapa);
  });

  test('campos, etiquetas e notas de um Caderno Misto', async () => {
    const notebook = validateNotebook(labelNotebook());
    expect((await read(await write(notebook))).caderno).toEqual(notebook);
  });

  test.each(Object.keys(NOTEBOOK_TYPE_CATALOG))('Caderno do tipo %s', async (tipo) => {
    const notebook = validateNotebook({ ...fullNotebook(), tipo });
    expect((await read(await write(notebook))).caderno).toEqual(notebook);
  });

  test('a comparação acusa cada tipo de dado apagado do arquivo', async () => {
    const notebook = everythingNotebook();
    const bytes = await write(notebook);
    const removals = [
      (c) => delete c.imagemCapa,
      (c) => delete c.notas,
      (c) => delete c.revisao,
      (c) => delete c.criador,
      (c) => c.diasEstudo.pop(),
      (c) => delete c.sessoes[0].etiquetas,
      (c) => delete c.sessoes[0].notaConteudo,
      (c) => delete c.sessoes[0].estudar,
      (c) => (c.sessoes[0].etapaRevisao = 0),
      (c) => delete c.sessoes[0].conteudo.progresso,
      (c) => delete c.sessoes[0].conteudo.significados,
      (c) => delete c.sessoes[0].conteudo.favoritos,
      (c) => delete c.sessoes[2].conteudo.marcacoesTexto,
      (c) => c.sessoes.pop(),
    ];
    for (const remove of removals) {
      const changed = await withMain(bytes, editJson(remove));
      // A capa apagada deixa a imagem dela sem uso, e o arquivo é recusado.
      const out = await read(changed).catch((error) => ({ caderno: error.motivo }));
      expect(out.caderno, String(remove)).not.toEqual(notebook);
    }
  });

  test('conteúdo avulso de texto, com tipo, campos, Nota e progresso', async () => {
    const pkg = createPackage({
      tipo: TYPES.TEXT,
      idioma: 'pt-BR',
      titulo: 'Na serra',
      texto: 'Dia de chuva.',
      tipoConteudo: 'diario',
      campos: { data: '2026-12-02' },
      notaConteudo: 'Voltar lá.',
    });
    const bytes = await contentToShn(pkg, { zipSync });
    const out = await read(bytes);
    expect(out.tipo).toBe('conteudo');
    expect(out.conteudo).toEqual(pkg);
    expect(out.manifesto).not.toHaveProperty('versaoConteudo');
  });

  test('conteúdo avulso de palavras com progresso', async () => {
    const pkg = createPackage({
      tipo: TYPES.WORDS,
      idioma: 'en-US',
      itens: ['cat', 'dog'],
      progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' }, null],
    });
    expect((await read(await contentToShn(pkg, { zipSync }))).conteudo).toEqual(pkg);
  });
});

describe('escrita recusada', () => {
  test('Caderno e conteúdo inválidos', async () => {
    await expect(write({})).rejects.toMatchObject({ motivo: 'outroArquivo' });
    await expect(contentToShn({}, { zipSync })).rejects.toMatchObject({ motivo: 'corrompido' });
  });

  test('capa com base64 quebrado', async () => {
    const notebook = { ...fullNotebook(), imagemCapa: 'data:image/png;base64,A' };
    await expect(write(notebook)).rejects.toMatchObject({ motivo: 'capa' });
  });

  test('imagem acima do limite', async () => {
    const images = new Map();
    await addShnImage(images, new Uint8Array(SHN_LIMITS.imagem + 1), 'image/png');
    const input = { tipo: 'caderno', id: 'c', versaoConteudo: 1, dados: {}, imagens: images };
    await expect(packShn(input, { zipSync })).rejects.toMatchObject({ motivo: 'imagemGrande' });
  });
});

describe('leitura recusada', () => {
  test('não é ZIP, está vazio ou tem outro mimetype', async () => {
    await rejects(new Uint8Array(), 'outroArquivo');
    await rejects(strToU8('{"app":"aprendendo-palavras"}'.repeat(5)), 'outroArquivo');
    await rejects(
      zipSync({ mimetype: [strToU8('application/epub+zip'), { level: 0 }] }),
      'outroArquivo'
    );
    await rejects(
      zipSync({ mimetype: [strToU8(`${SHN_MIMETYPE}2`), { level: 0 }] }),
      'outroArquivo'
    );
  });

  test('mimetype comprimido ou fora do começo', async () => {
    const { mimetype, ...rest } = unzipSync(await write());
    await rejects(zipSync({ mimetype: [mimetype, { level: 6 }], ...rest }), 'outroArquivo');
    await rejects(zipSync({ ...rest, mimetype: [mimetype, { level: 0 }] }), 'outroArquivo');
  });

  test('mimetype declarado como comprimido, com o texto certo', async () => {
    const bytes = await write();
    bytes[8] = 8;
    await rejects(bytes, 'outroArquivo');
  });

  test('acima do limite do arquivo, sem abrir o ZIP', async () => {
    const unzip = vi.fn();
    const huge = { length: SHN_LIMITS.arquivo + 1 };
    await expect(readShn(huge, { unzipSync: unzip })).rejects.toMatchObject({ motivo: 'grande' });
    expect(unzip).not.toHaveBeenCalled();
  });

  test('arquivo cortado', async () => {
    const bytes = await write();
    await rejects(bytes.subarray(0, bytes.length - 40), 'corrompido');
  });

  test('sem manifesto', async () => {
    await rejects(
      rezip(await write(), ({ 'manifest.json': _gone, ...rest }) => rest),
      'manifesto'
    );
  });

  test('versão mais nova é recusada antes de conferir os outros arquivos', async () => {
    const newer = withManifest(await write(), (m) => ({ ...m, versao: 2 }));
    await rejects(
      rezip(newer, (files) => ({ ...files, 'audio/a.mp3': new Uint8Array(3) })),
      'versaoNova'
    );
  });

  test('arquivo a mais, a menos, fora da pasta ou de tipo não permitido', async () => {
    const bytes = await write();
    const add = (path) => rezip(bytes, (files) => ({ ...files, [path]: new Uint8Array(1) }));
    await rejects(add('leia-me.txt'), 'arquivoAMais');
    await rejects(add(imagePath('c'.repeat(64), 'image/png')), 'arquivoAMais');
    await rejects(add('../fora.json'), 'caminho');
    await rejects(add(`imagens/${'c'.repeat(64)}.svg`), 'tipoArquivo');
    await rejects(
      rezip(bytes, (files) =>
        Object.fromEntries(Object.entries(files).filter(([p]) => !p.startsWith('imagens/')))
      ),
      'arquivoAMenos'
    );
  });

  test('nome repetido no ZIP', async () => {
    const bytes = rezip(await write(), (files) => ({
      ...files,
      'cadernX.json': files['caderno.json'],
    }));
    // Os nomes têm o mesmo tamanho: trocar os bytes cria a segunda entrada com o mesmo nome.
    const text = Buffer.from(bytes);
    for (let at = text.indexOf('cadernX'); at >= 0; at = text.indexOf('cadernX')) {
      text.write('caderno', at);
    }
    await rejects(new Uint8Array(text), 'corrompido');
  });

  test('conteúdo trocado: a soma não bate', async () => {
    const bytes = await write();
    await rejects(
      rezip(bytes, (files) => {
        files['caderno.json'][20] ^= 1;
      }),
      'alterado'
    );
    await rejects(
      rezip(bytes, (files) => {
        files[Object.keys(files).find((p) => p.startsWith('imagens/'))][40] ^= 1;
      }),
      'alterado'
    );
  });

  test('tamanho diferente do manifesto', async () => {
    await rejects(
      withManifest(await write(), (m) => {
        m.arquivos[0].tamanho += 1;
      }),
      'alterado'
    );
  });

  /** Declara no diretório do ZIP outro tamanho descompactado para um arquivo. */
  function declareSize(bytes, path, size) {
    const out = Buffer.from(bytes);
    const at = out.lastIndexOf(path);
    out.writeUInt32LE(size, at - 46 + 24);
    return new Uint8Array(out);
  }

  /**
   * Troca um arquivo por bytes que não comprimem. Desde a 0.8.4, o fflate recusa sozinho um
   * tamanho declarado acima de 1032 vezes o compactado; com estes bytes, o tamanho falso é
   * possível, e quem recusa são os limites do app.
   */
  const withDenseFile = (bytes, path) =>
    rezip(bytes, (files) => {
      files[path] = new Uint8Array(randomBytes(32 * 1024));
    });

  test('tamanho declarado enorme é recusado sem descompactar o arquivo', async () => {
    const extracted = [];
    const spy = (data, options) => {
      const files = unzipSync(data, options);
      extracted.push(...Object.keys(files));
      return files;
    };
    const dense = withDenseFile(await write(), 'caderno.json');
    const forged = declareSize(dense, 'caderno.json', SHN_LIMITS.principal + 1);
    await expect(readShn(forged, { unzipSync: spy })).rejects.toMatchObject({
      motivo: 'textoGrande',
    });
    expect(extracted).toEqual(['manifest.json']);
  });

  test('manifesto com tamanho declarado acima do limite não é descompactado', async () => {
    await rejects(
      declareSize(
        withDenseFile(await write(), 'manifest.json'),
        'manifest.json',
        SHN_LIMITS.manifesto + 1
      ),
      'manifesto'
    );
  });

  test('tamanho declarado diferente do real', async () => {
    const bytes = await write();
    const real = unzipSync(bytes)['caderno.json'].length;
    await rejects(declareSize(bytes, 'caderno.json', real + 1), 'corrompido');
    await rejects(declareSize(bytes, 'caderno.json', real - 1), 'alterado');
  });

  test('tamanho declarado impossível para o compactado', async () => {
    await rejects(declareSize(await write(), 'caderno.json', SHN_LIMITS.principal), 'corrompido');
  });

  test('imagem que nada usa: feita por uma versão que guarda mais do que esta', async () => {
    const bytes = await write();
    await rejects(
      await withMain(
        bytes,
        editJson((c) => delete c.imagemCapa)
      ),
      'imagemSemUso'
    );
  });

  test('conteúdo avulso com imagem que nada usa', async () => {
    const images = new Map();
    await addShnImage(images, new Uint8Array([1]), 'image/png');
    const dados = createPackage({ tipo: TYPES.WORDS, idioma: 'en-US', itens: ['cat'] });
    const bytes = await packShn(
      { tipo: 'conteudo', id: dados.id, dados, imagens: images },
      { zipSync }
    );
    await rejects(bytes, 'imagemSemUso');
  });

  test('capa apontando para imagem que não veio, ou em data:', async () => {
    const bytes = await write({ ...everythingNotebook(), imagemCapa: undefined });
    const cover = (value) =>
      withMain(
        bytes,
        editJson((c) => (c.imagemCapa = value))
      );
    await rejects(await cover(imagePath('d'.repeat(64), 'image/png')), 'corrompido');
    await rejects(await cover(PIXEL), 'corrompido');
  });

  test('arquivo principal que não é um objeto JSON', async () => {
    const bytes = await write(fullNotebook());
    await rejects(await withMain(bytes, () => '{'), 'corrompido');
    await rejects(await withMain(bytes, () => 'null'), 'corrompido');
  });

  test('Caderno inválido ou de outra versão usa a recusa do próprio Caderno', async () => {
    const bytes = await write(fullNotebook());
    await rejects(
      await withMain(
        bytes,
        editJson((c) => (c.sessoes = []))
      ),
      'semSessoes'
    );
    await rejects(
      await withMain(
        bytes,
        editJson((c) => (c.versao = 2))
      ),
      'versao'
    );
  });

  test('manifesto de outro Caderno ou de outra versão do conteúdo', async () => {
    const bytes = await write();
    await rejects(
      withManifest(bytes, (m) => ({ ...m, id: 'outro' })),
      'alterado'
    );
    await rejects(
      withManifest(bytes, (m) => ({ ...m, versaoConteudo: m.versaoConteudo + 1 })),
      'alterado'
    );
  });

  test('conteúdo avulso inválido, de outra versão ou com outro id', async () => {
    const pkg = createPackage({ tipo: TYPES.WORDS, idioma: 'en-US', itens: ['cat'] });
    const bytes = await contentToShn(pkg, { zipSync });
    const main = (change) => withMain(bytes, editJson(change), 'conteudo.json');
    await rejects(await main((p) => (p.itens = [])), 'corrompido');
    await rejects(await main((p) => (p.versao = 2)), 'corrompido');
    await rejects(await main((p) => (p.id = 'outro')), 'alterado');
  });
});
