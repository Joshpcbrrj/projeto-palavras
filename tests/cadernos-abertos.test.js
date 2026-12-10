/**
 * Cadernos abertos (P10): o Caderno leve espera o JSON do mesmo id, em qualquer ordem, e os
 * arquivos do mesmo Caderno ficam registrados com a versão de cada um.
 */
import { describe, expect, test } from 'vitest';
import { consumirAvisoCopiaQuebrada } from '../js/study/caderno.js';
import { mensagemRevisoesHoje, statusCaderno } from '../js/study/caderno-estudo.js';
import {
  estadoCadernosVazio,
  nomeJsonRefeito,
  registrarCadernoAberto,
  resumoCadernoAberto,
  versaoParaDownload,
} from '../js/study/cadernos-abertos.js';
import { mudancaCaderno } from '../js/ui/cadernosAbertos.js';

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

describe('resumoCadernoAberto', () => {
  const dia = (ano, mes, d) => new Date(ano, mes - 1, d, 12, 0);
  const cadernoComLicoes = {
    diasEstudo: ['2026-12-08', '2026-12-09', '2026-12-10'],
    sessoes: [
      { id: 's1', dataRevisao: '2026-12-12' },
      { id: 's2', dataRevisao: '2026-12-09' },
    ],
  };

  test('conta as lições, acha a revisão mais próxima e calcula com a data de hoje', () => {
    const resumo = resumoCadernoAberto(cadernoComLicoes, { hoje: dia(2026, 12, 10) });
    expect(resumo).toEqual({
      licoes: 2,
      proximaRevisao: '2026-12-09',
      revisoesHoje: mensagemRevisoesHoje(cadernoComLicoes, { hoje: dia(2026, 12, 10) }),
      sequencia: 3,
      recorde: 3,
      status: statusCaderno(cadernoComLicoes, { hoje: dia(2026, 12, 10) }),
    });
  });

  test('a sequência depende de hoje; o recorde, não', () => {
    const resumo = resumoCadernoAberto(cadernoComLicoes, { hoje: dia(2026, 12, 20) });
    expect(resumo.sequencia).toBe(0);
    expect(resumo.recorde).toBe(3);
  });
});

describe('versaoParaDownload', () => {
  const hoje = new Date(2026, 11, 10, 9, 30);
  const quebrado = { id: 'c1', versaoConteudo: 3, avisosCopiaQuebrada: 2 };

  test('primeiro download: guarda o momento e desconta um aviso de cópia quebrada', () => {
    const momentos = new Map();
    const { momentos: novos, versao } = versaoParaDownload(
      momentos,
      { id: 'c1', caderno: quebrado },
      { hoje }
    );
    expect(momentos.size).toBe(0);
    expect(versao).toEqual({
      hoje,
      origem: quebrado,
      caderno: consumirAvisoCopiaQuebrada(quebrado),
    });
    expect(novos.get('c1')).toBe(versao);
  });

  test('o mesmo Caderno aberto reaproveita a versão: um desconto por versão', () => {
    const { momentos } = versaoParaDownload(new Map(), { id: 'c1', caderno: quebrado }, { hoje });
    const depois = versaoParaDownload(
      momentos,
      { id: 'c1', caderno: quebrado },
      { hoje: new Date() }
    );
    expect(depois.momentos).toBe(momentos);
    expect(depois.versao).toBe(momentos.get('c1'));
  });

  test('Caderno aberto trocado (edição): versão nova, com o mesmo momento', () => {
    const { momentos } = versaoParaDownload(new Map(), { id: 'c1', caderno: quebrado }, { hoje });
    const editado = { ...quebrado, versaoConteudo: 4 };
    const { versao } = versaoParaDownload(
      momentos,
      { id: 'c1', caderno: editado },
      { hoje: new Date(2030, 0, 1) }
    );
    expect(versao.hoje).toBe(hoje);
    expect(versao.origem).toBe(editado);
  });

  test('sem data, usa a de agora', () => {
    const { versao } = versaoParaDownload(new Map(), { id: 'c1', caderno: quebrado });
    expect(versao.hoje).toBeInstanceOf(Date);
  });
});

test('nomeJsonRefeito troca a extensão do arquivo aberto por .json', () => {
  expect(nomeJsonRefeito('Meu Caderno.pdf')).toBe('Meu Caderno.json');
  expect(nomeJsonRefeito('a.b.epub')).toBe('a.b.json');
});

describe('registrarCadernoAberto: dois Cadernos abertos', () => {
  test('o arquivo leve de um Caderno não mexe no outro', () => {
    const outro = { ...json, id: 'c2', caderno: { id: 'c2', versaoConteudo: 1 } };
    const antes = registrar(json, outro);
    const depois = registrarCadernoAberto(antes, leve());
    expect(depois.cadernos[0].arquivos.map((a) => a.nomeArquivo)).toContain('c.pdf');
    expect(depois.cadernos[1]).toBe(antes.cadernos[1]);
  });
});

describe('mudancaCaderno', () => {
  test('mudança fora do painel de download não mexe em nada', () => {
    document.body.innerHTML = '<label><input type="checkbox" id="fora"></label>';
    const antes = document.body.innerHTML;
    mudancaCaderno(document.getElementById('fora'));
    expect(document.body.innerHTML).toBe(antes);
  });
});
