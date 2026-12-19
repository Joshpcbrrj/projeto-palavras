/**
 * Campos opcionais do conteúdo avulso no pacote v3 (Prompt 3, 1b; Decisões 81a e 83f):
 * `tipoConteudo` e `campos`. Um campo inválido é descartado e o pacote abre.
 */
import { describe, expect, test } from 'vitest';
import {
  createPackage,
  decodePackage,
  encodePackage,
  validatePackage,
} from '../js/contracts/package.js';

const diary = {
  tipo: 'texto',
  titulo: 'Meu dia',
  idioma: 'pt-BR',
  texto: 'Fui à praia.',
  revisao: null,
  tipoConteudo: 'diario',
  campos: { data: '2026-12-18' },
};

describe('conteúdo avulso no pacote v3', () => {
  test('guarda o tipo e os campos e faz a ida e volta idêntica', () => {
    const pkg = createPackage(diary);
    expect(pkg.tipoConteudo).toBe('diario');
    expect(pkg.campos).toEqual({ data: '2026-12-18' });
    expect(decodePackage(encodePackage(pkg))).toEqual(pkg);
    expect(validatePackage(JSON.parse(JSON.stringify(pkg)))).toEqual(pkg);
  });

  test('um pacote sem os campos novos sai igual ao de antes', () => {
    const pkg = createPackage({ ...diary, tipoConteudo: undefined, campos: undefined });
    expect(pkg).not.toHaveProperty('tipoConteudo');
    expect(pkg).not.toHaveProperty('campos');
  });

  test.each([
    ['fora do catálogo', 'noticia'],
    ['de outro modo', 'palavras'],
    ['igual ao modo', 'texto'],
    ['que não é texto', 7],
  ])('descarta o tipo %s e vale o modo', (_, tipoConteudo) => {
    const pkg = validatePackage({ ...createPackage(diary), tipoConteudo });
    expect(pkg).not.toBeNull();
    expect(pkg).not.toHaveProperty('tipoConteudo');
  });

  test('descarta só o campo inválido, na ordem do catálogo', () => {
    const pkg = validatePackage({
      ...createPackage(diary),
      tipoConteudo: 'receita',
      campos: {
        tempo: '  40 min  ',
        cozinha: 'Mineira',
        rendimento: '',
        autor: 'x'.repeat(201),
        data: '2026-02-30',
        ano: 1999,
        inventado: 'sim',
      },
    });
    expect(pkg.tipoConteudo).toBe('receita');
    expect(pkg.campos).toEqual({ ano: 1999, cozinha: 'Mineira', tempo: '40 min' });
    expect(Object.keys(pkg.campos)).toEqual(['ano', 'cozinha', 'tempo']);
  });

  test.each([
    ['ano fracionado', { ano: 19.5 }],
    ['ano fora do limite', { ano: 10000 }],
    ['data em outro formato', { data: '18/12/2026' }],
    ['data que não é texto', { data: 20261218 }],
    ['texto que não é texto', { autor: 5 }],
  ])('sem nenhum campo válido (%s), o campo some', (_, campos) => {
    expect(validatePackage({ ...createPackage(diary), campos })).not.toHaveProperty('campos');
  });

  test.each([null, 'data', ['2026-12-18']])('campos que não são objeto (%s) somem', (campos) => {
    const pkg = validatePackage({ ...createPackage(diary), campos });
    expect(pkg).not.toBeNull();
    expect(pkg).not.toHaveProperty('campos');
  });
});
