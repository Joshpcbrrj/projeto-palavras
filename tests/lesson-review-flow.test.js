/**
 * Fluxo da revisão de uma lição do Caderno pelas telas de estudo (Prompt 22): fila de
 * atrasadas e de hoje, parâmetros da tela, conteúdo depois do estudo, registro no Caderno
 * aberto e versão nova do download (`js/study/lesson-review-flow.js` e
 * `js/study/open-notebooks.js`).
 */
import { describe, expect, test } from 'vitest';
import { REVIEW_STEPS, TYPES, UI_LANGUAGES } from '../js/config.js';
import {
  NotebookError,
  appendLesson,
  createNotebook,
  recordBrokenCopy,
} from '../js/study/notebook.js';
import {
  LESSON_REVIEW_TEXTS,
  applyOpenReview,
  bannerText,
  itemInterval,
  lessonQueue,
  lessonStudyParams,
  studiedListContent,
  studiedTextContent,
} from '../js/study/lesson-review-flow.js';
import { downloadVersion, markDownloaded } from '../js/study/open-notebooks.js';
import { translate } from '../js/services/i18n.js';

const CREATED = new Date(2026, 11, 1, 9, 0);
const TODAY = new Date(2026, 11, 10, 15, 0);
const PROGRESS = { revisadoEm: '2026-12-01', revisarEm: '2026-12-02', nivel: 'fraca' };

/** Palavras (atrasada), Frases (atrasada), Texto (futura) e uma lição fora do estudo. */
function base() {
  let notebook = createNotebook(
    { titulo: 'Inglês', idioma: 'en-US' },
    {
      titulo: 'Na estação',
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-GB',
        itens: ['ticket', 'train'],
        significados: ['bilhete', 'trem'],
        progresso: [PROGRESS, null],
      },
    },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.'] } },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    { conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', texto: 'One cat. Two dogs.' } },
    { hoje: TODAY }
  );
  notebook = appendLesson(
    notebook,
    { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['dog'] } },
    { hoje: CREATED }
  );
  notebook.sessoes[3].estudar = false;
  return notebook;
}

describe('fila "Revisar atrasadas e de hoje"', () => {
  test('só as lições na revisão até hoje, na ordem do Caderno', () => {
    const notebook = base();
    expect(lessonQueue(notebook, { hoje: TODAY })).toEqual([
      { id: notebook.sessoes[0].id, number: 1 },
      { id: notebook.sessoes[1].id, number: 2 },
    ]);
  });

  test('a lição de hoje entra; o Caderno de recordação não tem fila', () => {
    const notebook = base();
    notebook.sessoes[2].dataRevisao = '2026-12-10';
    expect(lessonQueue(notebook, { hoje: TODAY }).map((l) => l.number)).toEqual([1, 2, 3]);
    expect(lessonQueue({ ...notebook, revisao: { modo: 'nenhum' } }, { hoje: TODAY })).toEqual([]);
  });

  test('usa a data de hoje por padrão', () => {
    expect(Array.isArray(lessonQueue(base()))).toBe(true);
  });
});

describe('intervalo dos itens marcados "Entendi"', () => {
  test('na escada, o da etapa da lição; no intervalo fixo, os dias do Caderno', () => {
    const notebook = base();
    const lesson = { ...notebook.sessoes[0], etapaRevisao: 2 };
    expect(itemInterval(notebook, lesson)).toBe(REVIEW_STEPS[2]);
    expect(itemInterval({ ...notebook, revisao: { modo: 'intervalo', dias: 10 } }, lesson)).toBe(
      10
    );
  });
});

describe('parâmetros da tela de estudo', () => {
  test('Palavras vai para a tela Estudo com a variante, os itens e o progresso', () => {
    const notebook = base();
    const { tipo, params } = lessonStudyParams(notebook, notebook.sessoes[0].id);
    expect(tipo).toBe(TYPES.WORDS);
    expect(params.idioma).toBe('en-GB');
    expect(params.itens).toEqual(['ticket', 'train']);
    expect(params.significados).toEqual(['bilhete', 'trem']);
    expect(params.progresso).toEqual([PROGRESS, null]);
    expect(params.material.idioma).toBe('en-GB');
    expect(params.lessonReview).toEqual({
      notebookId: notebook.id,
      notebookTitle: 'Inglês',
      lessonId: notebook.sessoes[0].id,
      number: 1,
      itemDays: REVIEW_STEPS[0],
      content: notebook.sessoes[0].conteudo,
    });
    // Cópias: a tela não mexe no Caderno aberto.
    params.material.itens.push('x');
    expect(notebook.sessoes[0].conteudo.itens).toHaveLength(2);
  });

  test('Frases vai para a tela Estudo e Texto para a tela Texto', () => {
    const notebook = base();
    expect(lessonStudyParams(notebook, notebook.sessoes[1].id).tipo).toBe(TYPES.SENTENCES);
    const text = lessonStudyParams(notebook, notebook.sessoes[2].id);
    expect(text.tipo).toBe(TYPES.TEXT);
    expect(text.params.material.texto).toBe('One cat. Two dogs.');
    expect(text.params.lessonReview.number).toBe(3);
  });

  test('recusa a lição ausente e a lição fora da revisão', () => {
    const notebook = base();
    expect(() => lessonStudyParams(notebook, 'nada')).toThrow(NotebookError);
    expect(() => lessonStudyParams(notebook, notebook.sessoes[3].id)).toThrow(
      'Este conteúdo não está na revisão.'
    );
  });
});

describe('conteúdo depois do estudo', () => {
  test('Palavras e Frases: o progresso de cada item, na ordem da lição', () => {
    const content = base().sessoes[0].conteudo;
    const fresh = { revisadoEm: '2026-12-10', revisarEm: '2026-12-11', nivel: 'forte' };
    const after = studiedListContent(content, new Map([['train', fresh]]));
    expect(after.progresso).toEqual([null, fresh]);
    expect(after.itens).toEqual(content.itens);
    expect(content.progresso).toEqual([PROGRESS, null]);
  });

  test('sem nenhum progresso, o conteúdo sai sem o campo', () => {
    const content = base().sessoes[0].conteudo;
    expect('progresso' in studiedListContent(content, new Map())).toBe(false);
  });

  test('Texto: as marcações "Revisar" dos trechos, em ordem', () => {
    const content = base().sessoes[2].conteudo;
    expect(studiedTextContent(content, new Set([1, 0])).marcacoesTexto).toEqual([0, 1]);
    expect(studiedTextContent(content, []).marcacoesTexto).toEqual([]);
  });
});

describe('registro no Caderno aberto', () => {
  const entry = (notebook) => ({ id: notebook.id, caderno: notebook, arquivos: [] });

  test('o Caderno da lista passa a ser o revisado, com a origem e o resultado', () => {
    const notebook = base();
    const [words, sentences] = notebook.sessoes;
    const first = applyOpenReview(entry(notebook), words.id, {
      remembered: true,
      content: words.conteudo,
      hoje: TODAY,
    });
    expect(first.caderno.sessoes[0].dataRevisao).toBe('2026-12-13');
    expect(first.origin).toBe(notebook);
    expect(first.reviewedBefore).toBe(notebook);
    expect(first.pendingDownload).toBe(true);
    expect([...first.reviewed]).toEqual([[words.id, true]]);

    const second = applyOpenReview(first, sentences.id, {
      remembered: false,
      content: sentences.conteudo,
      hoje: TODAY,
    });
    expect(second.origin).toBe(notebook);
    expect(second.reviewedBefore).toBe(notebook);
    expect([...second.reviewed]).toEqual([
      [words.id, true],
      [sentences.id, false],
    ]);
    expect(second.caderno.sessoes[1].dataRevisao).toBe('2026-12-11');
    // As lições não revisadas ficam como estavam.
    expect(second.caderno.sessoes[2]).toEqual(notebook.sessoes[2]);
    expect(second.caderno.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(first.reviewed.size).toBe(1);
  });

  test('sem `hoje`, usa a data do aparelho; erros de `recordLessonReview` passam', () => {
    const notebook = base();
    const words = notebook.sessoes[0];
    expect(
      applyOpenReview(entry(notebook), words.id, { remembered: true, content: words.conteudo })
        .pendingDownload
    ).toBe(true);
    expect(() => applyOpenReview(entry(notebook), words.id, { content: null })).toThrow(
      NotebookError
    );
  });
});

describe('versão nova do download (Decisão 21)', () => {
  test('o Caderno revisado sai com a versão do arquivo enviado + 1, uma vez', () => {
    const notebook = base();
    const words = notebook.sessoes[0];
    const reviewed = applyOpenReview(
      { id: notebook.id, caderno: notebook, arquivos: [] },
      words.id,
      { remembered: true, content: words.conteudo, hoje: TODAY }
    );
    const first = downloadVersion(new Map(), reviewed, { hoje: TODAY });
    expect(first.fresh).toBe(true);
    expect(first.versao.caderno.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(first.versao.caderno.dataAtualizacao).toBe('2026-12-10');
    const again = downloadVersion(first.moments, reviewed, { hoje: new Date(2026, 11, 12) });
    expect(again.fresh).toBe(false);
    expect(again.versao).toBe(first.versao);

    // Outra revisão: versão preparada de novo, com o mesmo momento e a mesma versão.
    const sentences = notebook.sessoes[1];
    const more = applyOpenReview(reviewed, sentences.id, {
      remembered: true,
      content: sentences.conteudo,
      hoje: TODAY,
    });
    const sameDay = new Date(TODAY.getTime() + 60_000);
    const third = downloadVersion(first.moments, more, { hoje: sameDay });
    expect(third.fresh).toBe(true);
    expect(third.versao.hoje).toBe(TODAY);
    expect(third.versao.caderno.versaoConteudo).toBe(notebook.versaoConteudo + 1);

    // Com a aba aberta desde outro dia, a mudança nova sai com a data de agora.
    const nextDay = downloadVersion(first.moments, more, { hoje: new Date(2026, 11, 12) });
    expect(nextDay.versao.caderno.dataAtualizacao).toBe('2026-12-12');
  });

  test('sem mudança em memória, a versão do arquivo; a cópia quebrada é descontada', () => {
    const notebook = recordBrokenCopy(base(), { hoje: CREATED });
    const { versao } = downloadVersion(new Map(), { id: notebook.id, caderno: notebook });
    expect(versao.caderno.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(versao.caderno.avisoCopiaQuebrada).toBeUndefined();
  });

  test('edição antes da revisão: a edição já somou, e a revisão soma mais uma', () => {
    const notebook = base();
    const edited = { ...notebook, versaoConteudo: notebook.versaoConteudo + 1 };
    const words = edited.sessoes[0];
    const reviewed = applyOpenReview({ id: notebook.id, caderno: edited, edited: true }, words.id, {
      remembered: true,
      content: words.conteudo,
      hoje: TODAY,
    });
    const { versao } = downloadVersion(new Map(), reviewed, { hoje: TODAY });
    expect(versao.caderno.versaoConteudo).toBe(notebook.versaoConteudo + 2);
  });

  test('baixar tira o pendente', () => {
    expect(markDownloaded({ id: 'x', pendingDownload: true })).toEqual({
      id: 'x',
      pendingDownload: false,
    });
  });
});

describe('textos', () => {
  test('a faixa leva o número da lição', () => {
    expect(bannerText(3)).toBe('Revisando o Conteúdo 3 do Caderno');
  });

  test('os textos da revisão existem nos 8 idiomas', () => {
    const keys = [
      ...Object.entries(LESSON_REVIEW_TEXTS)
        // Os que só aparecem com o número entram com ele, logo abaixo.
        .filter(([key]) => !['fila', 'faixa', 'revisadas', 'pendentes'].includes(key))
        .map(([, value]) => value),
      'Revisando o Conteúdo 2 do Caderno',
      'Revisar atrasadas e de hoje (2)',
      'Conteúdos revisados: 2',
      'Lembrei: 1',
      'Preciso rever: 1',
      'Conteúdos pendentes: 0',
      'Use "Concluir revisão" para registrar o resultado deste conteúdo no Caderno.',
      'O Caderno desta revisão não está mais aberto.',
    ];
    for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
      for (const key of keys) {
        expect(translate(key, language), `${language}: ${key}`).not.toBe(key);
      }
    }
  });

  test('"Lembrei" e "Preciso rever", sem "fácil" nem "difícil"', () => {
    expect(LESSON_REVIEW_TEXTS.lembrei).toBe('Lembrei');
    expect(LESSON_REVIEW_TEXTS.precisoRever).toBe('Preciso rever');
    expect(Object.values(LESSON_REVIEW_TEXTS).join(' ')).not.toMatch(/fácil|difícil/i);
  });
});
