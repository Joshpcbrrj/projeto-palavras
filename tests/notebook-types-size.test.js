/**
 * Tamanho do JSON com os campos guardados (E03 1/2, Decisão 55d): ao trocar o tipo, os campos
 * que o tipo novo não usa ficam guardados. Medido com o Caderno de 500 lições (o limite) e
 * registrado em docs/FORMATO-CADERNO.md ("Tamanho com os campos guardados").
 */
import { describe, expect, test } from 'vitest';
import { FIELD_FORMATS, LESSON_FIELDS } from '../js/config.js';
import {
  MAX_LESSONS,
  MAX_NOTEBOOK_SIZE,
  createNotebook,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';
import { MAX_TAGS, MAX_TAG_LENGTH, MAX_FIELD_LENGTH } from '../js/study/notebook-types.js';

const base = createNotebook(
  { titulo: 'Grande', idioma: 'en', tipo: 'misto' },
  { conteudo: { tipo: 'texto', idioma: 'en-US', texto: 'Short lesson text. Another one.' } },
  { hoje: new Date(2026, 11, 5) }
);
const bytes = (notebook) => new TextEncoder().encode(serializeNotebook(notebook)).length;

/** Valor de um campo pelo formato: o ano e a data têm forma fixa; o texto vem de `value`. */
function fieldValue(field, value) {
  if (field.formato === FIELD_FORMATS.YEAR) return 1999;
  return field.formato === FIELD_FORMATS.DATE ? '2026-12-17' : value();
}

/** Caderno de 500 lições; cada uma com todos os campos do catálogo e as etiquetas dadas. */
function big(value, tag) {
  const lesson = base.sessoes[0];
  return validateNotebook({
    ...base,
    sessoes: Array.from({ length: MAX_LESSONS }, (_, i) => ({
      ...lesson,
      id: `l${i}`,
      ...(value
        ? {
            tipo: 'letra',
            campos: Object.fromEntries(
              Object.entries(LESSON_FIELDS).map(([key, field]) => [
                key,
                fieldValue(field, () => value(key)),
              ])
            ),
            etiquetas: Array.from({ length: MAX_TAGS }, (_, j) => tag(j)),
          }
        : {}),
    })),
  });
}

describe('tamanho do JSON com todos os campos guardados (500 lições)', () => {
  const empty = bytes(big(null));
  const perLesson = (notebook) => (bytes(notebook) - empty) / MAX_LESSONS;

  test('valores típicos: cerca de 1 KB por lição (0,5 MB no Caderno inteiro)', () => {
    const typical = big(
      (key) => `Valor típico de ${key}`.slice(0, 25),
      (j) => `etiqueta ${j}`
    );
    expect(perLesson(typical)).toBeLessThan(1200);
  });

  test('pior caso, escrita de 3 bytes: menos de 5 MB, e o Caderno continua abaixo de 20 MB', () => {
    const worst = big(
      () => '字'.repeat(MAX_FIELD_LENGTH),
      (j) => `${j}`.padEnd(MAX_TAG_LENGTH, '字')
    );
    expect(perLesson(worst) * MAX_LESSONS).toBeLessThan(5 * 1024 * 1024);
    expect(bytes(worst)).toBeLessThan(MAX_NOTEBOOK_SIZE);
  });
});
