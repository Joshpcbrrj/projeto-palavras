/**
 * Caderno criado na tela inicial e lições escritas no card "Cadernos abertos" (E11): a entrada
 * em memória, a versão nova uma vez por download e o selo "Editado" até o download.
 */
import { describe, expect, test } from 'vitest';
import { saveLessonEdit } from '../js/study/lesson-details.js';
import {
  appendOpenLesson,
  applyOpenNotebookEdit,
  applyOpenEdit,
  downloadVersion,
  emptyOpenNotebooksState,
  markDownloaded,
  registerCreatedNotebook,
  registerOpenNotebook,
  showsEditedBadge,
} from '../js/study/open-notebooks.js';
import { notebookEntry } from '../js/pdf/importer.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const LATER = new Date(2026, 11, 14, 9, 0);

const created = () =>
  createWrittenNotebook(
    {
      titulo: 'Meu misto',
      idioma: 'pt-BR',
      tipo: 'misto',
      licao: { tipo: 'anotacao', texto: 'Primeira nota' },
    },
    { hoje: TODAY }
  );
const words = { tipo: 'palavras', idioma: 'en-US', texto: 'apple\nbanana' };
const lyrics = { tipo: 'letra', idioma: 'es-ES', texto: 'Solo voy con mi pena' };

describe('Caderno criado na tela inicial, no card', () => {
  test('entra aberto, com o nome caderno_<título>, criado e com o download pendente', () => {
    const notebook = created();
    const state = registerCreatedNotebook(emptyOpenNotebooksState(), notebook);
    expect(state.notebooks).toHaveLength(1);
    const [entry] = state.notebooks;
    expect(entry).toMatchObject({
      id: notebook.id,
      caderno: notebook,
      fileName: 'caderno_meu-misto.json',
      arquivo: 'json',
      created: true,
      pendingDownload: true,
    });
    expect(showsEditedBadge(entry)).toBe(true);
  });

  test('outros Cadernos abertos continuam', () => {
    const other = created();
    let state = registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(other, 'a.json'));
    state = registerCreatedNotebook(state, created());
    expect(state.notebooks).toHaveLength(2);
  });

  test('"Novo conteúdo" e editar antes do primeiro download: a versão continua 1', () => {
    let [entry] = registerCreatedNotebook(emptyOpenNotebooksState(), created()).notebooks;
    entry = appendOpenLesson(entry, words, { hoje: LATER });
    entry = appendOpenLesson(entry, lyrics, { hoje: LATER });
    expect(entry.caderno.sessoes.map((s) => s.tipo ?? s.modo)).toEqual([
      'anotacao',
      'palavras',
      'letra',
    ]);
    expect(entry.caderno.versaoConteudo).toBe(1);
    expect(entry.caderno.diasEstudo).toEqual(['2026-12-12', '2026-12-14']);
    const edited = saveLessonEdit(
      entry.caderno,
      entry.caderno.sessoes[0].id,
      { detalhes: { etiquetas: ['x'] } },
      { hoje: LATER }
    );
    entry = applyOpenEdit(entry, edited);
    expect(entry.caderno.versaoConteudo).toBe(1);
    expect(entry.edited).toBe(true);
    const { versao } = downloadVersion(new Map(), entry, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(1);
    expect(versao.caderno.sessoes).toHaveLength(3);
  });

  test('depois do download do JSON, a próxima lição gera a versão 2, uma vez', () => {
    let [entry] = registerCreatedNotebook(emptyOpenNotebooksState(), created()).notebooks;
    entry = markDownloaded(entry);
    expect(entry).not.toHaveProperty('created');
    expect(entry.pendingDownload).toBe(false);
    expect(showsEditedBadge(entry)).toBe(false);
    entry = appendOpenLesson(entry, words, { hoje: LATER });
    entry = appendOpenLesson(entry, lyrics, { hoje: LATER });
    expect(showsEditedBadge(entry)).toBe(true);
    const { versao } = downloadVersion(new Map(), entry, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(2);
    expect(versao.caderno.dataAtualizacao).toBe('2026-12-14');
  });
});

describe('"Novo conteúdo" num Caderno aberto de um arquivo', () => {
  const opened = () =>
    registerOpenNotebook(emptyOpenNotebooksState(), notebookEntry(created(), 'meu.json'))
      .notebooks[0];

  test('a versão nova sai uma vez no download, a partir do arquivo aberto', () => {
    const entry = opened();
    let next = appendOpenLesson(entry, words, { hoje: LATER });
    next = appendOpenLesson(next, lyrics, { hoje: LATER });
    expect(next.caderno.versaoConteudo).toBe(1);
    expect(next.origin).toBe(entry.caderno);
    expect(next.pendingDownload).toBe(true);
    expect(next.caderno.diasEstudo).toContain('2026-12-14');
    const { versao } = downloadVersion(new Map(), next, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(2);
  });

  test('depois de editar (a edição já soma a versão), a lição nova não soma de novo', () => {
    const entry = opened();
    const edited = saveLessonEdit(
      entry.caderno,
      entry.caderno.sessoes[0].id,
      { detalhes: { etiquetas: ['x'] } },
      { hoje: LATER }
    );
    let next = applyOpenEdit(entry, edited);
    expect(next.caderno.versaoConteudo).toBe(2);
    next = appendOpenLesson(next, words, { hoje: LATER });
    const { versao } = downloadVersion(new Map(), next, { hoje: LATER });
    expect(versao.caderno.versaoConteudo).toBe(2);
  });

  test('tipo recusado: o erro, e a entrada não muda', () => {
    const entry = registerOpenNotebook(
      emptyOpenNotebooksState(),
      notebookEntry(
        createWrittenNotebook(
          { titulo: 'I', idioma: 'en-US', licao: { tipo: 'palavras', texto: 'a' } },
          { hoje: TODAY }
        ),
        'i.json'
      )
    ).notebooks[0];
    expect(() => appendOpenLesson(entry, { ...lyrics, idioma: 'en-US' })).toThrow(
      expect.objectContaining({ motivo: 'tipoRecusado' })
    );
  });

  test('o selo "Editado" de um arquivo aberto sem mudança: não', () => {
    expect(showsEditedBadge(opened())).toBe(false);
    const renamed = applyOpenNotebookEdit(opened(), { titulo: 'Outro' });
    expect(showsEditedBadge(renamed)).toBe(true);
    expect(showsEditedBadge(markDownloaded(renamed))).toBe(false);
  });
});

test('reabrir o arquivo não substitui o título pendente', () => {
  const book = created();
  const file = notebookEntry(book, 'a.json');
  const state = registerOpenNotebook(emptyOpenNotebooksState(), file);
  const changed = applyOpenNotebookEdit(state.notebooks[0], { titulo: 'Em edição' });
  const next = registerOpenNotebook({ ...state, notebooks: [changed] }, file);
  expect(next.notebooks[0].caderno).toBe(changed.caderno);
  expect(next.notebooks[0].pendingDownload).toBe(true);
});
