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
import { prepareExportPackage } from '../js/services/export.js';
import { sessionPool } from '../js/study/error-session.js';
import { receivedTypes } from '../js/study/notebook-types.js';
import {
  PENDING_TRANSLATION,
  alignedTranslations,
  carriedTranslations,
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

  test('o trecho pode ser qualquer palavra, até uma que todo objeto tem', () => {
    const rows = translationRows(draft({ texto: 'constructor\ntoString' }));
    expect(rows.map((row) => row.traducao)).toEqual(['', '']);
  });

  describe('mudar o texto não troca nem apaga as traduções', () => {
    const rows = (texto, traducoes = {}) => translationRows(draft({ texto, traducoes }));
    /** As traduções depois de o texto passar por cada uma das versões, como numa digitação. */
    const after = (start, traducoes, ...versions) => {
      let before = rows(start).map((row, index) => ({ ...row, traducao: traducoes[index] }));
      let typed = Object.fromEntries(before.map((row) => [row.chave, row.traducao]));
      for (const version of versions) {
        typed = { ...typed, ...carriedTranslations(before, rows(version, typed)) };
        before = rows(version, typed);
      }
      return before.map((row) => row.traducao);
    };
    const TWO = 'I live here. The rent went up.';

    test.each([
      ['corrigir um', TWO, ['A', 'B'], ['I live here. The rent rose.'], ['A', 'B']],
      ['nada mudou', TWO, ['A', 'B'], [TWO], ['A', 'B']],
      ['mudar dois de uma vez', TWO, ['A', 'B'], ['We left. It rose.'], ['', '']],
      ['tirar um', TWO, ['A', 'B'], ['I live here.'], ['A']],
      ['apagar tudo e colar de novo', TWO, ['A', 'B'], ['', TWO], ['A', 'B']],
      ['um novo no começo', TWO, ['A', 'B'], [`Hi. ${TWO}`], ['', 'A', 'B']],
      [
        'corrigir o primeiro de dois iguais',
        'Right. Right. Go.',
        ['A', 'B', 'C'],
        ['Wrong. Right. Go.'],
        ['A', 'B', 'C'],
      ],
      [
        'corrigir o segundo de dois iguais',
        'Right. Right. Go.',
        ['A', 'B', 'C'],
        ['Right. Wrong. Go.'],
        ['A', 'B', 'C'],
      ],
      [
        'trocar de lugar',
        'One. Two. Three.',
        ['A', 'B', 'C'],
        ['Two. Three. One.'],
        ['B', 'C', 'A'],
      ],
      [
        'escrever antes, letra a letra',
        'I live.',
        ['A'],
        ['H I live.', 'Hi I live.', 'Hi. I live.'],
        ['', 'A'],
      ],
      ['dividir', 'I live here And work.', ['A'], ['I live here. And work.'], ['A', '']],
      ['colar outro texto sobre o único trecho', 'I live here.', ['A'], ['One. Two.'], ['', '']],
      ['sem tradução antes', 'I live.', [''], ['I left.'], ['']],
    ])('%s', (_name, start, traducoes, versions, expected) => {
      expect(after(start, traducoes, ...versions)).toEqual(expected);
    });

    test('a tradução mais nova vale sobre a que ficou de um texto intermediário', () => {
      const typed = { 'I live here': 'antiga', 'I live': 'nova' };
      const carried = carriedTranslations(rows('I live', typed), rows('I live here', typed));
      expect(carried).toEqual({ 'I live here': 'nova' });
    });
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

describe('reabrir um arquivo', () => {
  const studied = () =>
    createPackage({
      ...contentPackage(draft({ traducoes: DONE })),
      marcacoesTexto: [1],
      fonte: { titulo: 'Blog', url: 'https://example.com/a' },
      nivel: 'intermediate',
      revisao: { etapa: 2, intervaloDias: 7, proxima: '2027-01-09', historico: [] },
    });

  test('o que o estudo guardou continua: trechos "Revisar", revisão, fonte e nível', () => {
    const before = studied();
    const content = { ...contentFromPackage(before), texto: 'Hi. I live here. The rent went up.' };
    const saved = contentPackage(content);
    expect(saved).toMatchObject({ marcacoesTexto: [2], fonte: before.fonte, nivel: before.nivel });
    expect(saved.revisao).toEqual(before.revisao);
    expect([before.revisao, before.fonte, before.nivel].every(Boolean)).toBe(true);
    expect(saved.preferenciasEstudo).toEqual(before.preferenciasEstudo);
    expect(contentLessonInput(content).marcacoesTexto).toEqual([2]);
    const notebook = createWrittenNotebook(
      { idioma: 'en-US', licao: contentLessonInput(content) },
      { hoje: DAY }
    );
    expect(notebook.sessoes[0].conteudo.marcacoesTexto).toEqual([2]);
  });

  test('o idioma da tradução fica, mesmo antes da primeira tradução', () => {
    const saved = contentPackage(draft({ idiomaDestino: 'fr-FR' }));
    expect(saved.traducaoAlinhada).toBeUndefined();
    expect(saved.idiomaDestino).toBe('fr-FR');
    expect(contentLessonInput(draft({ idiomaDestino: 'fr-FR' })).idiomaDestino).toBe('fr-FR');
  });

  test('o PDF e o EPUB levam o idioma da tradução escrita, e não o das telas de estudo', async () => {
    const pkg = contentPackage(draft({ traducoes: DONE, idiomaDestino: 'fr-FR' }));
    const { pacote } = await prepareExportPackage(pkg, { translate: false });
    expect(pacote.idiomaDestino).toBe('fr-FR');
  });

  test('o Texto de Idiomas não oferece traduções que não seriam salvas', () => {
    const { tipoConteudo: _type, ...pkg } = studied();
    const content = contentFromPackage(createPackage(pkg));
    expect(content.tipo).toBe('texto');
    expect(hasTranslations(content)).toBe(false);
    expect(contentPackage(content).traducaoAlinhada).toEqual(Object.values(DONE));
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
