/**
 * Cadernos abertos (P10): o Caderno leve espera o JSON do mesmo id, em qualquer ordem, e os
 * arquivos do mesmo Caderno ficam registrados com a versão de cada um.
 */
import { describe, expect, test } from 'vitest';
import { estadoCadernosVazio, registrarCadernoAberto } from '../js/study/cadernos-abertos.js';

const caderno = { id: 'c1', versaoConteudo: 3 };
const json = { formato: 'caderno', id: 'c1', caderno, nomeArquivo: 'c.json', arquivo: 'json' };
const leve = (nomeArquivo = 'c.pdf', versaoConteudo = 3) => ({
  formato: 'caderno',
  id: 'c1',
  caderno: null,
  nomeArquivo,
  arquivo: 'leve',
  identificacao: { id: 'c1', versaoConteudo, data: '2026-12-05' },
});

const registrar = (...entradas) => entradas.reduce(registrarCadernoAberto, estadoCadernosVazio());

describe('registrarCadernoAberto', () => {
  test('Caderno leve sozinho fica aguardando o JSON', () => {
    const estado = registrar(leve());
    expect(estado.cadernos).toEqual([]);
    expect(estado.leves).toEqual([leve()]);
  });

  test('o mesmo Caderno leve aberto de novo não se repete; outro arquivo leve se soma', () => {
    expect(registrar(leve(), leve()).leves).toHaveLength(1);
    expect(registrar(leve(), leve('c.epub')).leves).toHaveLength(2);
  });

  test('JSON depois do leve: o leve deixa de aguardar e entra nos arquivos do Caderno', () => {
    const estado = registrar(leve('c.pdf', 2), json);
    expect(estado.leves).toEqual([]);
    expect(estado.cadernos).toHaveLength(1);
    expect(estado.cadernos[0].arquivos).toEqual([
      { nomeArquivo: 'c.pdf', arquivo: 'leve', versaoConteudo: 2 },
      { nomeArquivo: 'c.json', arquivo: 'json', versaoConteudo: 3 },
    ]);
  });

  test('leve depois do JSON: não aguarda, entra nos arquivos do Caderno aberto', () => {
    const estado = registrar(json, leve());
    expect(estado.leves).toEqual([]);
    expect(estado.cadernos[0].caderno).toBe(caderno);
    expect(estado.cadernos[0].arquivos.map((a) => a.nomeArquivo)).toEqual(['c.json', 'c.pdf']);
  });

  test('abrir o mesmo Caderno de novo substitui o anterior e guarda os arquivos', () => {
    const completo = { ...json, nomeArquivo: 'c-completo.pdf', arquivo: 'completo' };
    const estado = registrar(json, completo, { ...json });
    expect(estado.cadernos).toHaveLength(1);
    expect(estado.cadernos[0].nomeArquivo).toBe('c.json');
    expect(estado.cadernos[0].arquivos.map((a) => a.nomeArquivo)).toEqual([
      'c-completo.pdf',
      'c.json',
    ]);
  });

  test('não altera o estado recebido', () => {
    const inicial = registrar(leve());
    const copia = structuredClone(inicial);
    registrarCadernoAberto(inicial, json);
    expect(inicial).toEqual(copia);
  });
});
