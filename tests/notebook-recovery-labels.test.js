// @vitest-environment node
/**
 * Rótulos antigos e novos na recuperação (Prompt 3, 2a; Decisão 81c): os arquivos de
 * `tests/fixtures/recovery/label-*` foram gerados com o rótulo "LIÇÃO N · TIPO", antes da troca
 * por "Conteúdo". Até o Prompt 33, eles e os gerados agora voltam com o mesmo resultado, nos 8
 * idiomas (o PDF só nos de alfabeto latino, como a recuperação do PDF).
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { validateNotebook } from '../js/study/notebook.js';
import {
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  readContentTitle,
  readContentType,
  readLessonTag,
  readOutOfStudy,
  recoveryLabels,
  splitNoteLink,
} from '../js/study/notebook-recovery.js';
import { TITLE_LABEL, TYPE_LABEL, lessonTypeName } from '../js/study/notebook-types.js';
import { translate } from '../js/services/i18n.js';
import { RECOVERY_TODAY } from './helpers/notebook-recovery.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
vi.setConfig({ testTimeout: 30000 });

const fixture = (name) => readFileSync(new URL(`./fixtures/recovery/${name}`, import.meta.url));
const notebook = validateNotebook(JSON.parse(fixture('label-notebook.json').toString('utf8')));
const LANGUAGES = Object.keys(UI_LANGUAGES);
const LATIN = LANGUAGES.filter((l) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(l));

const newEpub = (language) =>
  generateNotebookEpub(notebook, {
    zipSync: fflate.zipSync,
    hoje: RECOVERY_TODAY,
    idiomaInterface: language,
  }).bytes;
const newPdf = (language) =>
  new Uint8Array(
    generateNotebookDocument(notebook, {
      jsPDF,
      rasterize: null,
      hoje: RECOVERY_TODAY,
      idiomaInterface: language,
    }).doc.output('arraybuffer')
  );
const fromEpub = (bytes) =>
  recoverNotebookFromEpub(new Uint8Array(bytes), {
    unzipSync: fflate.unzipSync,
    hoje: RECOVERY_TODAY,
  });
const fromPdf = (bytes) =>
  recoverNotebookFromPdf(new Uint8Array(bytes), { pdfjsLib, hoje: RECOVERY_TODAY });

/** Os ids que a recuperação cria (lições e notas) viram a posição, para comparar. */
function stable(result) {
  let text = JSON.stringify(result);
  result.caderno.sessoes.forEach((lesson, i) => {
    text = text.replaceAll(lesson.id, `L${i + 1}`);
  });
  (result.caderno.notas ?? []).forEach((note, i) => {
    text = text.replaceAll(note.id, `N${i + 1}`);
  });
  const data = JSON.parse(text);
  for (const lesson of data.caderno.sessoes) {
    delete lesson.conteudo.id;
    delete lesson.conteudo.criadoEm;
  }
  return data;
}

/** O que importa da recuperação: tipo, campos e etiquetas de cada lição e as notas. */
const essentials = ({ caderno }) => ({
  titulos: caderno.sessoes.map((s) => s.titulo),
  extras: caderno.sessoes.map(({ tipo, campos, etiquetas }) => ({ tipo, campos, etiquetas })),
  notas: caderno.notas?.length ?? 0,
});

const EXPECTED = {
  titulos: ['Bichos', 'Help', 'Na serra', 'Ideias'],
  extras: [
    { tipo: undefined, campos: undefined, etiquetas: undefined },
    {
      tipo: 'letra',
      campos: { artista: 'The Beatles', ano: 1965 },
      etiquetas: ['rock', 'anos 60'],
    },
    { tipo: 'diario', campos: { data: '2026-12-02' }, etiquetas: ['viagem'] },
    { tipo: 'livre', campos: undefined, etiquetas: undefined },
  ],
  notas: 1,
};

describe('EPUB: o rótulo antigo e o novo voltam iguais', () => {
  test.each(LANGUAGES)('%s', (language) => {
    const legacy = fromEpub(fixture(`label-${language}.epub`));
    const current = fromEpub(newEpub(language));
    expect(essentials(legacy)).toEqual(EXPECTED);
    expect(stable(current)).toEqual(stable(legacy));
  });
});

describe('PDF: o rótulo antigo e o novo voltam iguais', () => {
  test.each(LATIN)('%s', async (language) => {
    const legacy = await fromPdf(fixture(`label-${language}.pdf`));
    const current = await fromPdf(newPdf(language));
    expect(essentials(legacy)).toEqual(EXPECTED);
    expect(stable(current)).toEqual(stable(legacy));
  });
});

describe('leitura dos rótulos, o antigo e o novo', () => {
  test.each(LANGUAGES)('%s', (language) => {
    const r = recoveryLabels(language);
    const t = (text) => translate(text, language);
    const current = t('Conteúdo {n}').replace('{n}', '4');
    const legacy = t('Lição {n}').replace('{n}', '4');
    const diary = lessonTypeName('diario', language);

    expect(readLessonTag(current.toLocaleUpperCase(), r)).toEqual({
      number: 4,
      modo: null,
      tipo: null,
      novo: true,
    });
    expect(readLessonTag(`${legacy} · ${diary}`.toLocaleUpperCase(), r)).toMatchObject({
      number: 4,
      tipo: 'diario',
    });

    expect(readContentTitle(`${t(TITLE_LABEL)}: Na serra`, r)).toBe('Na serra');
    expect(readContentTitle('Na serra', r)).toBe('Na serra');
    expect(readContentType(`${t(TYPE_LABEL)}: ${diary}`, r)).toEqual({
      tipo: 'diario',
      modo: expect.any(String),
    });
    expect(readContentType(`${t(TYPE_LABEL)}: ???`, r)).toEqual({ tipo: null, modo: null });
    expect(readContentType(diary, r)).toBeNull();

    for (const label of [current, legacy]) {
      expect(splitNoteLink(`a letra (${label} · Help!)`, r)).toEqual({
        texto: 'a letra',
        link: { destino: 'licao', numero: 4, titulo: 'Help!' },
      });
      expect(readOutOfStudy([`${label} · ${diary} · Help!`, r.outOfStudy], r)).toEqual([4]);
    }
  });
});
