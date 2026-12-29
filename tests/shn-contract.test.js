// @vitest-environment node
/** Contrato do `.shn` (Prompt 4c, parte 1): limites, caminhos e manifesto, sem ZIP. */
import { describe, expect, test } from 'vitest';
import {
  SHN_KINDS,
  SHN_LIMITS,
  SHN_MESSAGES,
  ShnError,
  checkShnEntries,
  checkShnFileSize,
  createManifest,
  imagePath,
  imageType,
  parseManifest,
} from '../js/contracts/shn.js';

const MB = 1024 * 1024;
const SUM = 'a'.repeat(64);
const OTHER = 'b'.repeat(64);

/** Motivo da recusa; falha se nada for recusado. */
function reasonOf(action) {
  try {
    action();
  } catch (error) {
    expect(error).toBeInstanceOf(ShnError);
    expect(error.message).toBe(SHN_MESSAGES[error.motivo]);
    return error.motivo;
  }
  throw new Error('Nada foi recusado.');
}

const files = (...images) => [
  { caminho: 'caderno.json', tamanho: 10, sha256: OTHER },
  ...images.map((sum) => ({ caminho: `imagens/${sum}.png`, tamanho: 5, sha256: sum })),
];
const manifest = (changes = {}) => ({
  formato: 'shn',
  versao: 1,
  tipo: 'caderno',
  id: 'abc-123',
  versaoConteudo: 7,
  arquivos: files(SUM),
  ...changes,
});
const parse = (changes) => parseManifest(JSON.stringify(manifest(changes)));
const entries = (...sizes) =>
  sizes.map((tamanho, i) => ({
    caminho: `imagens/${i.toString(16).padStart(64, '0')}.webp`,
    tamanho,
  }));

test('os limites são os aprovados no quadro da parte 1', () => {
  expect(SHN_LIMITS).toEqual({
    arquivo: 120 * MB,
    descompactado: 120 * MB,
    imagens: 1000,
    imagem: 2 * MB,
    principal: 20 * MB,
    manifesto: MB,
  });
});

describe('limites no valor exato e um acima', () => {
  test('tamanho do arquivo', () => {
    expect(() => checkShnFileSize(SHN_LIMITS.arquivo)).not.toThrow();
    expect(reasonOf(() => checkShnFileSize(SHN_LIMITS.arquivo + 1))).toBe('grande');
  });

  test('tamanho de uma imagem', () => {
    expect(() => checkShnEntries(entries(SHN_LIMITS.imagem))).not.toThrow();
    expect(reasonOf(() => checkShnEntries(entries(SHN_LIMITS.imagem + 1)))).toBe('imagemGrande');
  });

  test('número de imagens', () => {
    const full = entries(...Array(SHN_LIMITS.imagens).fill(1));
    expect(() => checkShnEntries(full)).not.toThrow();
    expect(reasonOf(() => checkShnEntries(entries(...Array(1001).fill(1))))).toBe('muitasImagens');
  });

  test.each(['caderno.json', 'conteudo.json'])('texto em %s', (caminho) => {
    const at = (tamanho) => [{ caminho, tamanho }];
    expect(() => checkShnEntries(at(SHN_LIMITS.principal))).not.toThrow();
    expect(reasonOf(() => checkShnEntries(at(SHN_LIMITS.principal + 1)))).toBe('textoGrande');
  });

  test('manifesto', () => {
    const at = (tamanho) => [{ caminho: 'manifest.json', tamanho }];
    expect(() => checkShnEntries(at(SHN_LIMITS.manifesto))).not.toThrow();
    expect(reasonOf(() => checkShnEntries(at(SHN_LIMITS.manifesto + 1)))).toBe('manifesto');
  });

  test('total descompactado', () => {
    const full = entries(...Array(60).fill(SHN_LIMITS.imagem));
    expect(() => checkShnEntries(full)).not.toThrow();
    const over = [...full, { caminho: 'mimetype', tamanho: 1 }];
    expect(reasonOf(() => checkShnEntries(over))).toBe('grande');
  });
});

describe('caminhos', () => {
  test.each([
    ['../caderno.json', 'caminho'],
    ['imagens/../../x.png', 'caminho'],
    ['/caderno.json', 'caminho'],
    ['C:\\caderno.json', 'caminho'],
    [`imagens/${SUM}.svg`, 'tipoArquivo'],
    ['imagens/ferias.png', 'arquivoAMais'],
    ['imagens/', 'arquivoAMais'],
    ['leia-me.txt', 'arquivoAMais'],
    ['__proto__', 'arquivoAMais'],
  ])('%s é recusado (%s)', (caminho, motivo) => {
    expect(reasonOf(() => checkShnEntries([{ caminho, tamanho: 1 }]))).toBe(motivo);
  });

  test.each([
    ['image/png', 'png'],
    ['image/jpeg', 'jpg'],
    ['image/webp', 'webp'],
  ])('%s vira .%s, com o nome pela soma, e volta', (type, extension) => {
    const path = imagePath(SUM, type);
    expect(path).toBe(`imagens/${SUM}.${extension}`);
    expect(imageType(path)).toBe(type);
  });

  test('tipo de imagem não permitido', () => {
    expect(reasonOf(() => imagePath(SUM, 'image/svg+xml'))).toBe('tipoArquivo');
  });
});

describe('manifesto', () => {
  test('Caderno: ida e volta, com os campos na ordem do contrato', () => {
    const created = createManifest({
      tipo: SHN_KINDS.NOTEBOOK,
      id: 'abc-123',
      versaoConteudo: 7,
      arquivos: files(SUM),
    });
    expect(Object.keys(created)).toEqual([
      'formato',
      'versao',
      'tipo',
      'id',
      'versaoConteudo',
      'arquivos',
    ]);
    expect(parseManifest(JSON.stringify(created))).toEqual(manifest());
  });

  test('conteúdo avulso: sem versaoConteudo e com conteudo.json', () => {
    const created = createManifest({
      tipo: SHN_KINDS.CONTENT,
      id: 'x1',
      arquivos: [{ caminho: 'conteudo.json', tamanho: 3, sha256: SUM }],
    });
    expect(created).not.toHaveProperty('versaoConteudo');
    expect(parseManifest(JSON.stringify(created))).toEqual(created);
  });

  test('versão mais nova pede para atualizar, mesmo com campos desconhecidos', () => {
    expect(reasonOf(() => parse({ versao: 2, novidade: true }))).toBe('versaoNova');
    expect(SHN_MESSAGES.versaoNova).toMatch(/Atualize/);
  });

  test.each([
    ['texto que não é JSON', () => parseManifest('{')],
    ['não é objeto', () => parseManifest('[]')],
    ['nulo', () => parseManifest('null')],
    ['outro formato', () => parse({ formato: 'zip' })],
    ['versão zero', () => parse({ versao: 0 })],
    ['versão em texto', () => parse({ versao: '1' })],
    ['campo desconhecido', () => parse({ extra: 1 })],
    ['tipo desconhecido', () => parse({ tipo: 'marcador' })],
    ['tipo herdado do objeto', () => parse({ tipo: 'constructor' })],
    ['id vazio', () => parse({ id: '' })],
    ['id que não é texto', () => parse({ id: 3 })],
    ['Caderno sem versaoConteudo', () => parse({ versaoConteudo: undefined })],
    ['versaoConteudo zero', () => parse({ versaoConteudo: 0 })],
    [
      'versaoConteudo no conteúdo avulso',
      () =>
        parse({
          tipo: 'conteudo',
          arquivos: [{ caminho: 'conteudo.json', tamanho: 1, sha256: SUM }],
        }),
    ],
    ['lista ausente', () => parse({ arquivos: undefined })],
    ['item que não é objeto', () => parse({ arquivos: [null] })],
    ['item com campo a mais', () => parse({ arquivos: [{ ...files()[0], nome: 'ferias.png' }] })],
    ['caminho que não é texto', () => parse({ arquivos: [{ ...files()[0], caminho: 1 }] })],
    ['tamanho negativo', () => parse({ arquivos: [{ ...files()[0], tamanho: -1 }] })],
    ['soma fora do formato', () => parse({ arquivos: [{ ...files()[0], sha256: 'x' }] })],
    ['caminho repetido', () => parse({ arquivos: files(SUM, SUM) })],
    ['sem o arquivo principal', () => parse({ arquivos: files(SUM).slice(1) })],
    ['principal de outro tipo', () => parse({ tipo: 'conteudo', versaoConteudo: undefined })],
    [
      'nome da imagem diferente da soma',
      () => parse({ arquivos: [...files(), { ...files(SUM)[1], sha256: OTHER }] }),
    ],
    [
      'lista um arquivo do contêiner',
      () => parse({ arquivos: [...files(), { caminho: 'mimetype', tamanho: 1, sha256: SUM }] }),
    ],
  ])('recusa: %s', (_name, action) => {
    expect(reasonOf(action)).toBe('manifesto');
  });
});
