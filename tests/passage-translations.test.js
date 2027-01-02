// @vitest-environment node
/**
 * A tradução de cada trecho do "Texto com tradução" (Decisão 125): os trechos desde o zero, a
 * tradução que falta, a correção de um trecho e o caminho até o pacote e o Caderno.
 */
import { describe, expect, test } from 'vitest';
import { createPackage } from '../js/contracts/package.js';
import {
  contentFromLesson,
  missingTranslations,
  saveContentEdit,
} from '../js/study/content-edit.js';
import {
  contentChanged,
  contentFromPackage,
  contentLessonInput,
  contentPackage,
  newContent,
  notebookTypeFor,
} from '../js/study/content-editor.js';
import { sessionPool } from '../js/study/error-session.js';
import { receivedTypes } from '../js/study/notebook-types.js';
import {
  PENDING_TRANSLATION,
  alignedTranslations,
  carriedTranslation,
  hasTranslations,
  passageRows,
  translationRows,
} from '../js/study/passage-translations.js';
import { textExportPackage } from '../js/study/study-export.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const DAY = new Date(2027, 0, 2, 9, 0);
const draft = (extra = {}) => ({
  ...newContent('traduzido', { idioma: 'en-US', idiomaDestino: 'pt-BR', hoje: DAY }),
  titulo: 'My apartment',
  texto: 'I live here. The rent went up.',
  ...extra,
});
const DONE = { 'I live here.': 'Moro aqui.', 'The rent went up.': 'O aluguel subiu.' };

describe('os trechos desde o zero', () => {
  test('sem nada antes, cada trecho pede a tradução; outro tipo não tem trechos', () => {
    expect(translationRows(draft()).map((row) => [row.trecho, row.traducao])).toEqual([
      ['I live here.', ''],
      ['The rent went up.', ''],
    ]);
    expect(missingTranslations(draft())).toBe(2);
    expect(hasTranslations(draft({ tipo: 'livre' }))).toBe(false);
    expect(translationRows(draft({ tipo: 'livre' }))).toEqual([]);
  });

  test('trechos iguais têm traduções separadas', () => {
    const [first, second] = passageRows(undefined, 'Right. Right.', 'en-US');
    expect(first.chave).not.toBe(second.chave);
    const rows = passageRows(undefined, 'Right. Right.', 'en-US', {
      [first.chave]: 'Certo.',
      [second.chave]: 'Direita.',
    });
    expect(rows.map((row) => row.traducao)).toEqual(['Certo.', 'Direita.']);
  });

  test('corrigir um trecho leva a tradução dele; mudar dois ou o total de trechos, não', () => {
    const rows = (texto, traducoes = DONE) => translationRows(draft({ texto, traducoes }));
    const before = rows('I live here. The rent went up.');
    expect(carriedTranslation(before, rows('I live here. The rent rose.'))).toEqual({
      'The rent rose.': 'O aluguel subiu.',
    });
    expect(carriedTranslation(before, before)).toEqual({});
    expect(carriedTranslation(before, rows('We live here. The rent rose.'))).toEqual({});
    expect(carriedTranslation(before, rows('I live here.'))).toEqual({});
    // Sem tradução antes, ou com uma já escrita para o trecho novo, nada passa.
    expect(carriedTranslation(rows('A. B.', {}), rows('A. C.', {}))).toEqual({});
    const typed = { ...DONE, 'The rent rose.': 'Aumentou.' };
    expect(carriedTranslation(before, rows('I live here. The rent rose.', typed))).toEqual({});
  });
});

describe('do editor ao arquivo', () => {
  test('completa: o pacote, a lição e o idioma da tradução', () => {
    const content = draft({ traducoes: DONE, idiomaDestino: 'es-ES' });
    expect(contentPackage(content)).toMatchObject({
      tipo: 'texto',
      tipoConteudo: 'traduzido',
      traducaoAlinhada: ['Moro aqui.', 'O aluguel subiu.'],
      idiomaDestino: 'es-ES',
    });
    expect(contentLessonInput(content)).toMatchObject({
      tipo: 'traduzido',
      traducaoAlinhada: ['Moro aqui.', 'O aluguel subiu.'],
      idiomaDestino: 'es-ES',
    });
  });

  test('pela metade: guarda o que já foi escrito, e o que falta volta vazio', () => {
    const content = draft({ traducoes: { 'I live here.': 'Moro aqui.' } });
    const pkg = contentPackage(content);
    expect(pkg.traducaoAlinhada).toEqual(['Moro aqui.', PENDING_TRANSLATION]);
    const reopened = contentFromPackage(pkg);
    expect(translationRows(reopened).map((row) => row.traducao)).toEqual(['Moro aqui.', '']);
    expect(contentChanged(reopened, contentFromPackage(pkg))).toBe(false);
    expect(contentChanged({ ...reopened, traducoes: DONE }, reopened)).toBe(true);
    // Passar pelos campos sem mudar nada não conta como mudança.
    const read = { 'I live here.': 'Moro aqui.', 'The rent went up.': '' };
    expect(contentChanged({ ...reopened, traducoes: read }, reopened)).toBe(false);
  });

  test('sem nenhuma tradução: o texto é salvo sem a lista', () => {
    expect(alignedTranslations(translationRows(draft()))).toBeUndefined();
    expect(contentPackage(draft())).not.toHaveProperty('traducaoAlinhada');
  });

  test('depois do estudo, o arquivo continua sendo um Texto com tradução', () => {
    const screen = (material) => ({
      titulo: 'T',
      idioma: 'en-US',
      idiomaDestino: 'pt-BR',
      texto: 'One.',
      material,
      marcacoesTexto: [],
      ladderSpeeds: [],
      reader: {},
    });
    const options = { days: 0, alignedTranslation: ['Um.'] };
    expect(textExportPackage(screen({ tipoConteudo: 'traduzido' }), options).tipoConteudo).toBe(
      'traduzido'
    );
    expect(textExportPackage(screen(undefined), options)).not.toHaveProperty('tipoConteudo');
  });
});

describe('no Caderno', () => {
  const notebook = (content = draft({ traducoes: { 'I live here.': 'Moro aqui.' } })) =>
    createWrittenNotebook(
      { titulo: 'Meu inglês', idioma: 'en-US', licao: contentLessonInput(content) },
      { hoje: DAY }
    );

  test('o Caderno sugerido é o de Idiomas, e o conteúdo entra no estudo', () => {
    expect(notebookTypeFor('traduzido')).toBe('idiomas');
    expect(notebook().sessoes[0]).toMatchObject({ tipo: 'traduzido', modo: 'texto' });
    expect(notebook().sessoes[0].dataRevisao).toBe('2027-01-03');
  });

  test('editar pela metade guarda o que já foi escrito, sem pedir o resto', () => {
    const nb = notebook();
    const [lesson] = nb.sessoes;
    const content = contentFromLesson(nb, lesson.id);
    const saved = saveContentEdit(
      nb,
      lesson.id,
      { ...content, texto: `${content.texto} I might move.`, traducoes: DONE },
      { hoje: DAY }
    );
    expect(saved.sessoes[0].conteudo.traducaoAlinhada).toEqual([
      'Moro aqui.',
      'O aluguel subiu.',
      PENDING_TRANSLATION,
    ]);
  });

  test('a sessão de erros não usa a marca do que falta como resposta', () => {
    const conteudo = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'One. Two.',
      traducaoAlinhada: ['Um.', PENDING_TRANSLATION],
      marcacoesTexto: [0, 1],
    });
    const nb = notebook();
    const caderno = { ...nb, sessoes: [{ ...nb.sessoes[0], conteudo }] };
    const { review } = sessionPool([{ id: nb.id, caderno }], { hoje: DAY });
    expect(review.map((item) => item.answers)).toEqual([['Um.'], []]);
  });

  test('os tipos que o Caderno recebe, com quantos já tem; no Misto, só os que tem', () => {
    expect(receivedTypes(notebook())).toEqual({
      todos: false,
      tipos: [
        { tipo: 'palavras', total: 0 },
        { tipo: 'frases', total: 0 },
        { tipo: 'texto', total: 0 },
        { tipo: 'traduzido', total: 1 },
      ],
    });
    expect(receivedTypes({ tipo: 'misto' })).toEqual({ todos: true, tipos: [] });
    expect(receivedTypes({ ...notebook(), tipo: 'misto' })).toEqual({
      todos: true,
      tipos: [{ tipo: 'traduzido', total: 1 }],
    });
  });
});
