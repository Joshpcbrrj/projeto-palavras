/**
 * Palavras repetidas entre lições do Caderno (Prompt 14, fases P5f e P5h, Decisões 19 e
 * 22): a regra (`repeatedWords`), o aviso de cada item e o resumo da lição nova.
 */
import { describe, expect, test } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import {
  createNotebookFromMaterial,
  appendLessonFromMaterial,
} from '../js/study/notebook-material.js';
import {
  REPEATED_TEXTS,
  repeatedWords,
  repeatedNotice,
  lessonRepeatedSummary,
} from '../js/study/notebook-repeated.js';
import { translate, catalogKeys } from '../js/services/i18n.js';

const DAY_1 = new Date(2026, 11, 1, 9, 0);

const material = (itens, data = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Lição',
  idioma: 'en-US',
  itens,
  ...data,
});

/** Caderno com uma lição por material, cada uma num dia. */
function notebookOf(...materials) {
  const [first, ...rest] = materials;
  let notebook = createNotebookFromMaterial(first, { hoje: DAY_1 });
  rest.forEach((m, i) => {
    notebook = appendLessonFromMaterial(notebook, m, {
      hoje: new Date(2026, 11, 2 + i, 9, 0),
    });
  });
  return notebook;
}

/** Itens repetidos de cada lição, na ordem do Caderno, como `item → número da origem`. */
const summary = (notebook) =>
  notebook.sessoes.map((lesson) =>
    repeatedWords(notebook)
      .get(lesson.id)
      .map(({ item, origem }) => `${item}→${origem.numero}`)
  );

describe('repeatedWords: a regra (Decisão 19)', () => {
  test('repetida entre duas lições: a primeira ocorrência não leva marca', () => {
    const notebook = notebookOf(material(['water', 'bread']), material(['milk', 'water']));
    expect(summary(notebook)).toEqual([[], ['water→1']]);
    const [first, second] = notebook.sessoes;
    expect(repeatedWords(notebook).get(second.id)).toEqual([
      { indice: 1, item: 'water', origem: { id: first.id, numero: 1 } },
    ]);
  });

  test('entre três lições, todas apontam para a mais antiga', () => {
    const notebook = notebookOf(
      material(['water']),
      material(['water', 'tea']),
      material(['tea', 'water'])
    );
    expect(summary(notebook)).toEqual([[], ['water→1'], ['tea→2', 'water→1']]);
  });

  test('maiúsculas, espaços das pontas e forma Unicode não diferenciam; acentos sim', () => {
    const nfd = 'Café'.normalize('NFD');
    const created = notebookOf(material(['Café', 'resume']), material(['tea']));
    // Os espaços das pontas: o pacote já apara, então o teste monta a lição diretamente.
    const notebook = {
      ...created,
      sessoes: [
        created.sessoes[0],
        {
          ...created.sessoes[1],
          conteudo: { ...created.sessoes[1].conteudo, itens: ['  CAFÉ ', nfd, 'résumé'] },
        },
      ],
    };
    expect(summary(notebook)[1]).toEqual(['  CAFÉ →1', `${nfd}→1`]);
  });

  test('variantes do mesmo idioma contam como repetidas (Decisão 22)', () => {
    const notebook = notebookOf(
      material(['water'], { idioma: 'en-US' }),
      material(['water'], { idioma: 'en-GB' })
    );
    expect(notebook.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
    expect(summary(notebook)).toEqual([[], ['water→1']]);
  });

  test('modos diferentes não se comparam, e o Texto fica de fora', () => {
    const notebook = notebookOf(
      material(['Good morning']),
      material(['Good morning'], { tipo: TYPES.SENTENCES }),
      { tipo: TYPES.TEXT, titulo: 'Texto', idioma: 'en-US', texto: 'Good morning' },
      { tipo: TYPES.TEXT, titulo: 'Texto 2', idioma: 'en-US', texto: 'Good morning' },
      material(['Good morning'], { tipo: TYPES.SENTENCES })
    );
    expect(summary(notebook)).toEqual([[], [], [], [], ['Good morning→2']]);
  });

  test('desempate pela hora e, com a mesma data e hora, pela posição no Caderno', () => {
    const base = notebookOf(material(['water']), material(['water']), material(['water']));
    const at = (notebook, times) => ({
      ...notebook,
      sessoes: notebook.sessoes.map((s, i) => ({
        ...s,
        dataCriacao: '2026-12-01',
        horaCriacao: times[i],
      })),
    });
    // A terceira é a mais antiga pela hora: as outras apontam para ela, que vem depois.
    expect(summary(at(base, ['10:00', '09:30', '08:15']))).toEqual([['water→3'], ['water→3'], []]);
    // Mesma data e hora: vale a posição.
    expect(summary(at(base, ['10:00', '10:00', '10:00']))).toEqual([[], ['water→1'], ['water→1']]);
  });

  test('a origem pela data, mesmo quando a lição mais antiga vem depois na ordem', () => {
    const notebook = notebookOf(material(['water']), material(['water']));
    const reordered = { ...notebook, sessoes: [...notebook.sessoes].reverse() };
    expect(summary(reordered)).toEqual([['water→2'], []]);
  });

  test('lição de origem apagada: o cálculo seguinte aponta para a próxima mais antiga', () => {
    const notebook = notebookOf(material(['water']), material(['water']), material(['water']));
    expect(summary(notebook)).toEqual([[], ['water→1'], ['water→1']]);
    const without = { ...notebook, sessoes: notebook.sessoes.slice(1) };
    expect(summary(without)).toEqual([[], ['water→1']]);
    expect(repeatedWords(without).get(without.sessoes[1].id)[0].origem.id).toBe(
      notebook.sessoes[1].id
    );
  });

  test('a repetição dentro da mesma lição não leva marca', () => {
    const notebook = notebookOf(material(['water', 'Water']));
    expect(summary(notebook)).toEqual([[]]);
  });

  test('o Caderno recebido não muda', () => {
    const notebook = notebookOf(material(['water']), material(['water']));
    const copy = structuredClone(notebook);
    repeatedWords(notebook);
    expect(notebook).toEqual(copy);
  });
});

describe('avisos', () => {
  test('o aviso de cada item, por modo e no idioma da interface', () => {
    expect(repeatedNotice(TYPES.WORDS, 2, 'pt-BR')).toBe('Palavra já estudada no Conteúdo 2');
    expect(repeatedNotice(TYPES.SENTENCES, 3, 'pt-BR')).toBe('Frase já estudada no Conteúdo 3');
    expect(repeatedNotice(TYPES.WORDS, 2, 'en-US')).toBe('Word already studied in Entry 2');
    expect(repeatedNotice(TYPES.SENTENCES, 12, 'en-US')).toBe(
      'Sentence already studied in Entry 12'
    );
  });

  test('resumo da lição: singular, plural e sem repetidas', () => {
    const notebook = notebookOf(
      material(['water', 'tea']),
      material(['water', 'tea', 'milk']),
      material(['tea', 'juice'])
    );
    const [first, second, third] = notebook.sessoes;
    expect(lessonRepeatedSummary(notebook, first.id)).toBeNull();
    expect(lessonRepeatedSummary(notebook, second.id)).toEqual({
      aviso: '2 palavras deste conteúdo já foram estudadas em outros conteúdos.',
      itens: [
        { item: 'water', origem: { id: first.id, numero: 1 } },
        { item: 'tea', origem: { id: first.id, numero: 1 } },
      ],
    });
    expect(lessonRepeatedSummary(notebook, third.id).aviso).toBe(
      '1 palavra deste conteúdo já foi estudada em outro conteúdo.'
    );
    expect(lessonRepeatedSummary(notebook, 'nao-existe')).toBeNull();
  });

  test('resumo de Frases', () => {
    const notebook = notebookOf(
      material(['Hi.', 'Bye.'], { tipo: TYPES.SENTENCES }),
      material(['Hi.', 'Bye.'], { tipo: TYPES.SENTENCES })
    );
    expect(lessonRepeatedSummary(notebook, notebook.sessoes[1].id).aviso).toBe(
      '2 frases deste conteúdo já foram estudadas em outros conteúdos.'
    );
    const one = notebookOf(
      material(['Hi.'], { tipo: TYPES.SENTENCES }),
      material(['Hi.', 'Yes.'], { tipo: TYPES.SENTENCES })
    );
    expect(lessonRepeatedSummary(one, one.sessoes[1].id).aviso).toBe(
      '1 frase deste conteúdo já foi estudada em outro conteúdo.'
    );
  });

  test('textos nos 8 idiomas da interface', () => {
    const keys = [
      REPEATED_TEXTS[TYPES.WORDS],
      REPEATED_TEXTS[TYPES.SENTENCES],
      ...Object.values(REPEATED_TEXTS.summary).flatMap(Object.values),
    ];
    for (const language of Object.keys(UI_LANGUAGES)) {
      if (language === 'pt-BR') continue;
      const catalog = catalogKeys(language);
      for (const key of keys) expect(catalog, `${language}: ${key}`).toContain(key);
      expect(translate('Palavra já estudada no Conteúdo 7', language)).toContain('7');
      expect(translate('Palavra já estudada no Conteúdo 7', language)).not.toBe(
        'Palavra já estudada no Conteúdo 7'
      );
      expect(
        translate('5 frases deste conteúdo já foram estudadas em outros conteúdos.', language)
      ).toContain('5');
    }
  });
});
