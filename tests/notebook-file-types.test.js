// @vitest-environment node
/** Regra única dos arquivos do Caderno (Prompt 4c, parte 2a): o que guarda e o que abre. */
import { describe, expect, test } from 'vitest';
import {
  NOTEBOOK_ACCEPT,
  acceptFor,
  hasNotebookData,
  keepsNotebookFile,
} from '../js/study/notebook-file-types.js';
import { SHN_MIMETYPE } from '../js/contracts/shn.js';

describe('arquivos do Caderno', () => {
  test('o .shn, o JSON e o ZIP guardam o Caderno; o PDF e o EPUB, não', () => {
    expect(['shn', 'json', 'zip'].every(keepsNotebookFile)).toBe(true);
    expect(['pdf', 'epub', undefined].some(keepsNotebookFile)).toBe(false);
  });

  test('o .shn e o JSON trazem os dados do Caderno; o leve, o completo e o quebrado, não', () => {
    const files = (...types) => types.map((arquivo) => ({ arquivo }));
    expect(hasNotebookData(files('leve', 'shn'))).toBe(true);
    expect(hasNotebookData(files('json'))).toBe(true);
    expect(hasNotebookData(files('leve', 'completo', 'quebrado'))).toBe(false);
  });

  test('o seletor aceita os quatro formatos e o tipo genérico, para o iPhone e o iPad', () => {
    const accepted = NOTEBOOK_ACCEPT.split(',');
    for (const type of ['.shn', '.json', '.pdf', '.epub', SHN_MIMETYPE, 'application/pdf']) {
      expect(accepted).toContain(type);
    }
    expect(accepted).toContain('application/octet-stream');
    expect(new Set(accepted).size).toBe(accepted.length);
  });

  test('cada Gerenciar aceita o seu formato, o .shn e o JSON', () => {
    const accepted = acceptFor('shn', 'json', 'pdf').split(',');
    expect(accepted).toContain('.pdf');
    expect(accepted).toContain('.shn');
    expect(accepted).not.toContain('.epub');
    expect(accepted).not.toContain('application/epub+zip');
    expect(acceptFor('pdf')).toBe('.pdf,application/pdf');
  });
});
