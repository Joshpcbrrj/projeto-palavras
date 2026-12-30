// @vitest-environment node
/** Abrir um `.shn` pelo leitor comum de arquivos (Prompt 4c, parte 2a). */
import * as fflate from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import { createPackage } from '../js/contracts/package.js';
import { SHN_LIMITS, SHN_MESSAGES } from '../js/contracts/shn.js';
import { contentToShn, notebookToShn } from '../js/files/shn.js';
import { isShnFile, readShnFile } from '../js/files/shn-importer.js';
import { NOTEBOOK_FILES } from '../js/files/importer.js';
import { readFile } from '../js/pdf/importer.js';
import { fullNotebook } from './helpers/notebook-recovery.js';

const notebook = fullNotebook();
const loadZip = async () => fflate;
const shn = await notebookToShn(notebook, fflate);
const file = (bytes, name, type = '') => new File([bytes], name, { type });

describe('reconhecer o .shn', () => {
  test('pela extensão, pelo tipo ou, com outro nome, pelo conteúdo', async () => {
    expect(await isShnFile(file(shn, 'Meu.SHN'))).toBe(true);
    expect(await isShnFile(file('x', 'sem', 'application/vnd.skillhnotes+zip'))).toBe(true);
    expect(await isShnFile(file(shn, 'documento'))).toBe(true);
    expect(await isShnFile(file(shn, 'caderno.zip', 'application/zip'))).toBe(true);
    expect(await isShnFile(file('PK', 'fotos.zip'))).toBe(false);
  });
});

describe('abrir o .shn', () => {
  test('o Caderno volta igual, com a origem do arquivo', async () => {
    const [entry] = await readFile(file(shn, 'ingles.shn'), { loadZip });
    expect(entry).toMatchObject({
      formato: 'caderno',
      id: notebook.id,
      fileName: 'ingles.shn',
      arquivo: NOTEBOOK_FILES.SHN,
      identificacao: null,
    });
    expect(entry.caderno).toEqual(notebook);
  });

  test('sem a extensão, abre pelo conteúdo', async () => {
    const [entry] = await readFile(file(shn, 'documento'), { loadZip });
    expect(entry.caderno).toEqual(notebook);
  });

  test('o conteúdo avulso abre como material', async () => {
    const pkg = createPackage({
      tipo: TYPES.TEXT,
      titulo: 'Aula',
      texto: 'Hello.',
      idioma: 'en-US',
    });
    const bytes = await contentToShn(pkg, fflate);
    const [material] = await readShnFile(file(bytes, 'aula.shn'), { loadZip });
    expect(material).toMatchObject({ titulo: 'Aula', fileName: 'aula.shn', origin: 'pacote' });
  });

  test('acima do limite, recusa sem ler o arquivo', async () => {
    const arrayBuffer = vi.fn();
    const huge = { name: 'a.shn', type: '', size: SHN_LIMITS.arquivo + 1, arrayBuffer };
    await expect(readShnFile(huge, { loadZip })).rejects.toThrow(SHN_MESSAGES.grande);
    expect(arrayBuffer).not.toHaveBeenCalled();
  });

  test('outro ZIP com a extensão .shn é recusado com o motivo', async () => {
    const zip = fflate.zipSync({ 'a.txt': fflate.strToU8('oi') });
    await expect(readFile(file(zip, 'a.shn'), { loadZip })).rejects.toThrow(
      SHN_MESSAGES.outroArquivo
    );
  });

  test('um formato desconhecido continua recusado, com o .shn na lista dos aceitos', async () => {
    await expect(readFile(file('x', 'a.docx'))).rejects.toThrow(/Use .*SHN.*JSON/);
  });
});
