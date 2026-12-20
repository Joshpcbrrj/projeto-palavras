import { describe, expect, it } from 'vitest';
import {
  SAVE_CONTEXTS,
  SAVE_STATES,
  SAVE_STATUS_TEXTS,
  saveStatus,
} from '../js/study/save-status.js';

const T = SAVE_STATUS_TEXTS;

describe('saveStatus (Estabilização 11)', () => {
  it('sem alterações: ícone e frase, sem detalhe', () => {
    expect(saveStatus(SAVE_STATES.CLEAN)).toEqual({
      state: 'clean',
      icon: '○',
      title: T.limpo,
      detail: '',
    });
  });

  it('pendente diz o caminho certo para cada lugar', () => {
    expect(saveStatus(SAVE_STATES.PENDING)).toMatchObject({
      icon: '✎',
      title: T.pendente,
      detail: T.pendenteEditor,
    });
    expect(saveStatus(SAVE_STATES.PENDING, { context: SAVE_CONTEXTS.EDIT }).detail).toBe(
      T.pendenteEdicao
    );
    expect(saveStatus(SAVE_STATES.PENDING, { context: SAVE_CONTEXTS.NOTEBOOK }).detail).toBe(
      T.pendenteCaderno
    );
  });

  it('preparando', () => {
    expect(saveStatus(SAVE_STATES.PREPARING)).toMatchObject({
      icon: '⏳',
      title: T.preparando,
      detail: '',
    });
  });

  it('arquivo gerado não afirma gravação: pede para conferir o download', () => {
    const status = saveStatus(SAVE_STATES.GENERATED, { nome: 'diario.epub' });
    expect(status).toMatchObject({ icon: '✓', title: 'Arquivo gerado: diario.epub.' });
    expect(status.detail).toBe(T.conferir);
    expect(`${status.title} ${status.detail}`).not.toMatch(/salvo|baixado|gravad/i);
  });

  it('o Caderno gerado diz "Caderno gerado"', () => {
    expect(
      saveStatus(SAVE_STATES.GENERATED, { nome: 'caderno_x.json', context: SAVE_CONTEXTS.NOTEBOOK })
        .title
    ).toBe('Caderno gerado: caderno_x.json.');
  });

  it('o nome com "$" fica como veio', () => {
    expect(saveStatus(SAVE_STATES.GENERATED, { nome: 'a$&b.pdf' }).title).toBe(
      'Arquivo gerado: a$&b.pdf.'
    );
  });

  it('na visita: as mudanças estão só no Caderno aberto', () => {
    expect(saveStatus(SAVE_STATES.IN_VISIT)).toMatchObject({
      state: 'in-visit',
      icon: '📓',
      title: T.visita,
      detail: T.visitaAjuda,
    });
  });

  it('na visita, depois de um arquivo que não guarda as mudanças', () => {
    expect(saveStatus(SAVE_STATES.IN_VISIT, { nome: 'caderno_x.pdf' })).toMatchObject({
      title: 'Arquivo gerado: caderno_x.pdf.',
      detail: T.soNoJson,
    });
  });

  it('estado desconhecido é recusado', () => {
    expect(() => saveStatus('outro')).toThrow(/desconhecido/);
  });
});
