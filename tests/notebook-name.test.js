import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import { notebookBaseName } from '../js/study/notebook-content.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { applyOpenNotebookEdit, downloadVersion } from '../js/study/open-notebooks.js';
import { NotebookError } from '../js/study/notebook.js';
import {
  RENAME_TEXTS,
  downloadBaseName,
  isRenamed,
  openedBaseName,
  openedFileName,
} from '../js/study/notebook-name.js';

const TODAY = new Date(2026, 11, 12, 10, 30);

const notebook = (titulo = 'Inglês para viagem') =>
  createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Casa', idioma: 'en-US', itens: ['water', 'bread'] },
    { titulo, hoje: new Date(2026, 11, 1, 9, 0) }
  );

describe('nome-base do Caderno novo (Decisão 70b)', () => {
  test('caderno_<título>, sem data nem hora, com o saneamento de sempre', () => {
    expect(notebookBaseName({ titulo: 'Inglês básico!' })).toBe('caderno_ingles-basico');
    expect(notebookBaseName({ titulo: 'Um título bem comprido que passa de trinta letras' })).toBe(
      'caderno_um-titulo-bem-comprido-que-pas'
    );
    // Título só em escrita não latina: o saneamento cai no nome genérico, como antes.
    expect(notebookBaseName({ titulo: '日本語' })).toBe('caderno_estudo');
  });
});

describe('nome do arquivo aberto (Decisão 70a)', () => {
  test.each([
    ['meu-ingles.shn', 'meu-ingles'],
    ['meu-ingles.json', 'meu-ingles'],
    ['Meu Inglês.PDF', 'Meu Inglês'],
    ['caderno.epub', 'caderno'],
    ['  espaços.json  ', 'espaços'],
    ['meu-ingles (1).json', 'meu-ingles'],
    ['meu-ingles(12).json', 'meu-ingles'],
    ['versao.2.json', 'versao.2'],
    ['nome terminado em ponto..json', 'nome terminado em ponto'],
  ])('%s → %s', (name, expected) => {
    expect(openedBaseName(name)).toBe(expected);
  });

  test.each([
    ['sem nome', undefined],
    ['vazio', ''],
    ['só a extensão', '.json'],
    ['só o sufixo de cópia', ' (1).json'],
    ['sem extensão (seletor de alguns celulares)', '1000012345'],
    ['extensão de outro arquivo', 'notas.txt'],
    ['caractere que o sistema recusa', 'a:b.json'],
    ['barra', 'pasta/arquivo.json'],
    ['caractere de controle', 'a\u0007b.json'],
    ['nome reservado do Windows', 'CON.json'],
    ['nome longo demais', `${'a'.repeat(201)}.json`],
  ])('%s: sem nome aproveitável', (_case, name) => {
    expect(openedBaseName(name)).toBeNull();
  });

  test('downloadBaseName: o nome aberto, sem renomear', () => {
    expect(downloadBaseName(notebook(), { openedName: 'meu-ingles.json' })).toBe('meu-ingles');
    expect(downloadBaseName(notebook(), { openedName: 'meu-ingles (3).pdf' })).toBe('meu-ingles');
  });

  test('downloadBaseName: Caderno novo, renomeado ou nome inválido caem em caderno_<título>', () => {
    const base = 'caderno_ingles-para-viagem';
    expect(downloadBaseName(notebook())).toBe(base);
    expect(downloadBaseName(notebook(), { openedName: 'meu-ingles.json', renamed: true })).toBe(
      base
    );
    expect(downloadBaseName(notebook(), { openedName: 'a|b.json' })).toBe(base);
    expect(downloadBaseName(notebook(), { openedName: '1000012345' })).toBe(base);
  });

  test('openedFileName: o JSON aberto é o nome', () => {
    const openEntry = {
      caderno: notebook(),
      fileName: 'meu-ingles.json',
      arquivo: 'json',
      arquivos: [{ fileName: 'meu-ingles.json', arquivo: 'json', versaoConteudo: 1 }],
    };
    expect(openedFileName(openEntry)).toBe('meu-ingles.json');
  });

  test('openedFileName: o .shn vale como o JSON, também ao lado do PDF completo', () => {
    const shn = { fileName: 'guardado.shn', arquivo: 'shn', versaoConteudo: 3 };
    expect(openedFileName({ ...shn, arquivos: [shn] })).toBe('guardado.shn');
    const pdf = { fileName: 'livro.pdf', arquivo: 'completo', versaoConteudo: 3 };
    expect(openedFileName({ ...pdf, arquivos: [shn, pdf] })).toBe('guardado.shn');
  });

  test('openedFileName: com o PDF ou o EPUB completo aberto junto, vale o JSON da mesma versão', () => {
    const files = [
      { fileName: 'meu-ingles.json', arquivo: 'json', versaoConteudo: 3 },
      { fileName: 'leitura.pdf', arquivo: 'completo', versaoConteudo: 3 },
    ];
    const openEntry = { caderno: notebook(), fileName: 'leitura.pdf', arquivo: 'completo' };
    expect(openedFileName({ ...openEntry, arquivos: files })).toBe('meu-ingles.json');
    // Um JSON de outra versão não conta: vale o arquivo mostrado.
    const older = [{ ...files[0], versaoConteudo: 2 }, files[1]];
    expect(openedFileName({ ...openEntry, arquivos: older })).toBe('leitura.pdf');
    // Sem a lista de arquivos (entrada montada à mão), o próprio arquivo.
    expect(openedFileName(openEntry)).toBe('leitura.pdf');
  });

  test('isRenamed compara o título com o do arquivo enviado', () => {
    expect(isRenamed(notebook('A'), notebook('A'))).toBe(false);
    expect(isRenamed(notebook('B'), notebook('A'))).toBe(true);
  });
});

describe('"Renomear" no Caderno aberto (Decisão 70c)', () => {
  const openEntry = () => ({
    id: 'x',
    caderno: notebook(),
    fileName: 'meu-ingles.json',
    arquivo: 'json',
    arquivos: [{ fileName: 'meu-ingles.json', arquivo: 'json', versaoConteudo: 1 }],
  });

  test('troca o título, marca o Caderno como renomeado e com download pendente', () => {
    const entry = openEntry();
    const renamed = applyOpenNotebookEdit(entry, { titulo: '  Inglês — Trabalho  ' });
    expect(renamed.caderno.titulo).toBe('Inglês — Trabalho');
    expect(renamed.renamed).toBe(true);
    expect(renamed.pendingDownload).toBe(true);
    expect(renamed.origin).toBe(entry.caderno);
    // Não conta como dia de estudo e não muda a versão em memória.
    expect(renamed.caderno.diasEstudo).toEqual(entry.caderno.diasEstudo);
    expect(renamed.caderno.versaoConteudo).toBe(entry.caderno.versaoConteudo);
    expect(renamed.caderno.dataAtualizacao).toBe(entry.caderno.dataAtualizacao);
    // O arquivo enviado não muda.
    expect(entry.caderno.titulo).toBe('Inglês para viagem');
  });

  test('o mesmo título devolve a mesma entrada', () => {
    const entry = openEntry();
    expect(applyOpenNotebookEdit(entry, { titulo: ' Inglês para viagem ' })).toBe(entry);
  });

  test('título vazio ou longo é recusado com a mensagem do validador', () => {
    const entry = openEntry();
    expect(() => applyOpenNotebookEdit(entry, { titulo: '   ' })).toThrow(NotebookError);
    expect(() => applyOpenNotebookEdit(entry, { titulo: '   ' })).toThrow(
      'O Caderno precisa de um título.'
    );
    expect(() => applyOpenNotebookEdit(entry, { titulo: 'a'.repeat(201) })).toThrow(
      'O título do Caderno pode ter até 200 caracteres.'
    );
    expect(applyOpenNotebookEdit(entry, { titulo: 'a'.repeat(200) }).caderno.titulo).toHaveLength(
      200
    );
  });

  test('a versão nova sai uma vez por download, mesmo renomeando de novo', () => {
    let entry = applyOpenNotebookEdit(openEntry(), { titulo: 'Primeiro' });
    let moments = new Map();
    let version;
    ({ moments, versao: version } = downloadVersion(moments, entry, { hoje: TODAY }));
    expect(version.caderno.versaoConteudo).toBe(2);
    expect(version.caderno.titulo).toBe('Primeiro');
    ({ versao: version } = downloadVersion(moments, entry, { hoje: TODAY }));
    expect(version.caderno.versaoConteudo).toBe(2);
    entry = applyOpenNotebookEdit(entry, { titulo: 'Segundo' });
    ({ versao: version } = downloadVersion(moments, entry, { hoje: TODAY }));
    expect(version.caderno.versaoConteudo).toBe(2);
    expect(version.caderno.titulo).toBe('Segundo');
    // Depois de renomear, o nome do arquivo segue o título novo.
    expect(
      downloadBaseName(version.caderno, { openedName: 'meu-ingles.json', renamed: true })
    ).toBe('caderno_segundo');
  });

  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))(
    '%s: textos do "Renomear" traduzidos',
    (language) => {
      for (const text of Object.values(RENAME_TEXTS)) {
        expect(translate(text, language), text).not.toBe(text);
      }
      expect(translate('Renomear · Meu Caderno', language)).toContain('Meu Caderno');
      expect(translate('Caderno renomeado: Meu Caderno', language)).toContain('Meu Caderno');
      expect(translate('Renomear · Meu Caderno', language)).not.toBe('Renomear · Meu Caderno');
      expect(translate('Caderno renomeado: Meu Caderno', language)).not.toBe(
        'Caderno renomeado: Meu Caderno'
      );
    }
  );
});
