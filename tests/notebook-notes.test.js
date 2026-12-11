import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  MAX_NOTES,
  MAX_NOTE_SIZE,
  NOTEBOOK_MESSAGES,
  NotebookError,
  createNotebook,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';

const TODAY = new Date(2026, 11, 3, 15, 30);

const notebook = () =>
  createNotebook(
    { titulo: 'Inglês', idioma: 'en-US' },
    { conteudo: { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] } },
    { hoje: TODAY }
  );

const note = (fields = {}) => ({
  id: 'n1',
  titulo: 'Acordes difíceis',
  markdown: '# Título\n\nTexto com **negrito**.',
  dataCriacao: '2026-12-03',
  dataEdicao: '2026-12-04',
  edicoes: 2,
  ...fields,
});

function expectError(fn, key) {
  let error;
  try {
    fn();
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(NotebookError);
  expect(error.message).toBe(NOTEBOOK_MESSAGES[key]);
}

describe('validador: campos opcionais das notas (E02)', () => {
  test('sem os campos, o Caderno de hoje continua igual (nenhum campo novo aparece)', () => {
    const valid = validateNotebook(notebook());
    expect(valid).not.toHaveProperty('notasAtivas');
    expect(valid).not.toHaveProperty('notas');
    expect(validateNotebook(JSON.parse(serializeNotebook(valid)))).toEqual(valid);
  });

  test('com os campos, a ida e volta pelo JSON é idêntica', () => {
    const data = { ...notebook(), notasAtivas: false, notas: [note(), note({ id: 'n2' })] };
    const valid = validateNotebook(data);
    expect(valid.notasAtivas).toBe(false);
    expect(valid.notas).toEqual([note(), note({ id: 'n2' })]);
    expect(validateNotebook(serializeNotebook(valid))).toEqual(valid);
  });

  test('os campos vêm antes das lições, nesta ordem', () => {
    const keys = Object.keys(validateNotebook({ ...notebook(), notasAtivas: true, notas: [] }));
    expect(keys.slice(-3)).toEqual(['notasAtivas', 'notas', 'sessoes']);
  });

  test('seção desligada com notas guarda as notas', () => {
    const valid = validateNotebook({ ...notebook(), notasAtivas: false, notas: [note()] });
    expect(valid.notas).toHaveLength(1);
  });

  test('a nota é normalizada com os campos na ordem e o título aparado', () => {
    const [valid] = validateNotebook({
      ...notebook(),
      notas: [{ edicoes: 0, ...note({ titulo: '  Diário  ' }), extra: 'sai' }],
    }).notas;
    expect(Object.keys(valid)).toEqual([
      'id',
      'titulo',
      'markdown',
      'dataCriacao',
      'dataEdicao',
      'edicoes',
    ]);
    expect(valid.titulo).toBe('Diário');
  });

  test('markdown vazio é aceito', () => {
    expect(
      validateNotebook({ ...notebook(), notas: [note({ markdown: '' })] }).notas[0].markdown
    ).toBe('');
  });

  test.each([
    ['notasAtivas não booleano', { notasAtivas: 'sim' }],
    ['notas que não é lista', { notas: {} }],
    ['nota que não é objeto', { notas: ['x'] }],
    ['id inválido', { notas: [note({ id: 'com espaço' })] }],
    ['id vazio', { notas: [note({ id: '' })] }],
    ['id repetido', { notas: [note(), note()] }],
    ['título vazio', { notas: [note({ titulo: '  ' })] }],
    ['título que não é texto', { notas: [note({ titulo: 7 })] }],
    ['título longo demais', { notas: [note({ titulo: 'a'.repeat(201) })] }],
    ['markdown não texto', { notas: [note({ markdown: null })] }],
    ['data de criação inválida', { notas: [note({ dataCriacao: '2026-13-01' })] }],
    ['data de edição inválida', { notas: [note({ dataEdicao: 'ontem' })] }],
    ['edição antes da criação', { notas: [note({ dataEdicao: '2026-12-02' })] }],
    ['edições negativas', { notas: [note({ edicoes: -1 })] }],
    ['edições não inteiras', { notas: [note({ edicoes: 1.5 })] }],
  ])('recusa %s como nota inválida', (_, fields) => {
    expectError(() => validateNotebook({ ...notebook(), ...fields }), 'nota');
  });

  test('limite de tamanho da nota: no limite aceita, acima recusa', () => {
    const atLimit = 'a'.repeat(MAX_NOTE_SIZE);
    expect(
      validateNotebook({ ...notebook(), notas: [note({ markdown: atLimit })] }).notas[0].markdown
    ).toHaveLength(MAX_NOTE_SIZE);
    expectError(
      () => validateNotebook({ ...notebook(), notas: [note({ markdown: `${atLimit}a` })] }),
      'notaGrande'
    );
  });

  test('limite de quantidade: no limite aceita, acima recusa', () => {
    const many = (n) => Array.from({ length: n }, (_, i) => note({ id: `n${i}` }));
    expect(validateNotebook({ ...notebook(), notas: many(MAX_NOTES) }).notas).toHaveLength(
      MAX_NOTES
    );
    expectError(
      () => validateNotebook({ ...notebook(), notas: many(MAX_NOTES + 1) }),
      'muitasNotas'
    );
  });

  test('o Caderno continua exigindo uma lição, mesmo com notas', () => {
    expectError(
      () => validateNotebook({ ...notebook(), notas: [note()], sessoes: [] }),
      'semSessoes'
    );
  });

  test('200 notas no tamanho máximo cabem no JSON de 20 MB', () => {
    const notes = Array.from({ length: MAX_NOTES }, (_, i) =>
      note({ id: `n${i}`, markdown: 'ã'.repeat(MAX_NOTE_SIZE) })
    );
    const json = serializeNotebook({ ...notebook(), notas: notes });
    // 200 × 10.000 caracteres de 2 bytes: cerca de 4 MB.
    expect(new TextEncoder().encode(json).length).toBeLessThan(5 * 1024 * 1024);
  });
});
