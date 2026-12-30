/**
 * Estados de salvamento (Estabilização 11, Decisões 87 e 95, achado 12.3): o que a linha de
 * estado do editor, do card "Cadernos abertos" e do Gerenciar mostra. Gerar um arquivo,
 * incorporar o conteúdo num Caderno aberto (em memória) e guardar o Caderno são coisas
 * diferentes, e o app nunca afirma que o aparelho gravou o arquivo: o navegador só recebeu o
 * pedido de download. Cada estado tem ícone e frase próprios (a cor só reforça). Funções puras;
 * nada é guardado no navegador.
 */

/** Os estados. */
export const SAVE_STATES = Object.freeze({
  CLEAN: 'clean',
  PENDING: 'pending',
  PREPARING: 'preparing',
  GENERATED: 'generated',
  IN_VISIT: 'in-visit',
});

/** Onde a linha aparece: o editor (avulso ou novo), a edição de um conteúdo do Caderno ou o Caderno. */
export const SAVE_CONTEXTS = Object.freeze({
  EDITOR: 'editor',
  EDIT: 'edit',
  NOTEBOOK: 'notebook',
});

export const SAVE_STATUS_TEXTS = Object.freeze({
  limpo: 'Sem alterações para salvar.',
  pendente: 'Alterações ainda não guardadas.',
  pendenteEditor: 'Existem só nesta página: salve avulso ou adicione a um Caderno.',
  pendenteEdicao: 'Existem só nesta página: use "Salvar no Caderno".',
  pendenteCaderno: 'Use "Salvar meu Caderno" para guardar a versão nova.',
  preparando: 'Preparando o arquivo…',
  preparandoCaderno: 'Um Caderno grande pode levar alguns segundos.',
  gerado: 'Arquivo gerado: {nome}.',
  cadernoGerado: 'Caderno gerado: {nome}.',
  conferir: 'Confira se o download terminou.',
  // O aviso (toast) de cada arquivo gerado: no editor, no card e no Gerenciar.
  avisoGerado: 'Arquivo gerado: {nome}. Confira se o download terminou.',
  visita: 'As mudanças estão só neste Caderno aberto.',
  visitaAjuda: 'Use "Salvar meu Caderno" para guardar a versão nova num arquivo.',
  soNoJson: 'As mudanças só ficam guardadas no .shn ou no JSON: use "Salvar meu Caderno".',
  // O aviso único da Estabilização 01, no download do Caderno (card e Gerenciar).
  editsDuringDownload:
    'As novas alterações não entram neste download. Baixe o Caderno novamente para incluí-las.',
});

const ICONS = Object.freeze({
  [SAVE_STATES.CLEAN]: '○',
  [SAVE_STATES.PENDING]: '✎',
  [SAVE_STATES.PREPARING]: '⏳',
  [SAVE_STATES.GENERATED]: '✓',
  [SAVE_STATES.IN_VISIT]: '📓',
});

const PENDING_DETAIL = Object.freeze({
  [SAVE_CONTEXTS.EDITOR]: SAVE_STATUS_TEXTS.pendenteEditor,
  [SAVE_CONTEXTS.EDIT]: SAVE_STATUS_TEXTS.pendenteEdicao,
  [SAVE_CONTEXTS.NOTEBOOK]: SAVE_STATUS_TEXTS.pendenteCaderno,
});

const fillName = (text, nome) => text.replace('{nome}', () => nome);

function texts(state, { nome, context }) {
  const t = SAVE_STATUS_TEXTS;
  switch (state) {
    case SAVE_STATES.CLEAN:
      return { title: t.limpo, detail: '' };
    case SAVE_STATES.PENDING:
      return { title: t.pendente, detail: PENDING_DETAIL[context] };
    case SAVE_STATES.PREPARING:
      return {
        title: t.preparando,
        detail: context === SAVE_CONTEXTS.NOTEBOOK ? t.preparandoCaderno : '',
      };
    case SAVE_STATES.GENERATED: {
      const title = context === SAVE_CONTEXTS.NOTEBOOK ? t.cadernoGerado : t.gerado;
      return { title: fillName(title, nome), detail: t.conferir };
    }
    case SAVE_STATES.IN_VISIT:
      // Com `nome`: acabou de sair um arquivo que não quita a pendência (o PDF ou o EPUB).
      return nome
        ? { title: fillName(t.gerado, nome), detail: t.soNoJson }
        : { title: t.visita, detail: t.visitaAjuda };
    default:
      throw new Error(`Estado de salvamento desconhecido: ${state}`);
  }
}

/**
 * A linha de estado, em português (a tela traduz).
 * @param {string} state um de `SAVE_STATES`
 * @param {{nome?: string, context?: string}} [options] `nome`: o arquivo gerado; `context`: um de
 *   `SAVE_CONTEXTS` (o editor, por padrão)
 * @returns {{state: string, icon: string, title: string, detail: string}}
 */
export function saveStatus(state, { nome = '', context = SAVE_CONTEXTS.EDITOR } = {}) {
  return { state, icon: ICONS[state], ...texts(state, { nome, context }) };
}
