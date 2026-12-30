/**
 * "Verificar arquivo" (12.2; Prompt 4c, parte 3): o que a conferência de um arquivo mostra, antes
 * de abrir. Funções puras: a leitura fica em `js/services/file-check.js`, e o diálogo, em
 * `js/ui/fileCheck.js`.
 */

import { formatLongDate, parseDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { COVER_RESULTS } from './notebook-recovery.js';

export const FILE_KINDS_CHECKED = Object.freeze({
  /** Guarda o Caderno inteiro: `.shn`, JSON, ou um PDF ou EPUB completo já baixado. */
  NOTEBOOK: 'notebook',
  /** PDF ou EPUB do Caderno sem os dados dele: só para ler, ou para refazer. */
  READ_ONLY: 'read-only',
  CONTENT: 'content',
  BOOKMARK: 'bookmark',
  FOREIGN: 'foreign',
  REFUSED: 'refused',
});

/** O que o botão principal faz. */
export const CHECK_ACTIONS = Object.freeze({
  OPEN: 'open',
  REBUILD: 'rebuild',
  ANOTHER: 'another',
});

export const FILE_CHECK_TEXTS = Object.freeze({
  titulo: 'Verificar arquivo',
  ajuda: 'Mostra o que há num .shn, JSON, PDF ou EPUB do app, sem abrir.',
  seletor: 'Arquivo para verificar',
  conferindo: 'Conferindo o arquivo…',
  conferindoAjuda: 'Um arquivo grande pode levar alguns segundos. Nada é enviado.',
  falha: 'Não foi possível conferir o arquivo',
  integro: 'Arquivo íntegro',
  integroShn: 'A soma de todos os arquivos de dentro confere.',
  integroCopia: 'A soma da cópia do Caderno confere.',
  valido: 'Arquivo válido',
  validoJson: 'O JSON não tem soma: o app não sabe dizer se ele foi editado fora daqui.',
  validoPacote: 'O conteúdo guardado no arquivo foi lido.',
  soLerRefaz: 'Só para ler, mas pode ser refeito',
  epub: 'Este EPUB não guarda o Caderno. O app pode refazê-lo pelo que as páginas mostram.',
  pdf: 'Este PDF não guarda o Caderno. O app pode refazê-lo pelo que as páginas mostram. O EPUB, se você tiver, recupera mais.',
  quebrado:
    'A cópia do Caderno dentro deste arquivo está quebrada. O app pode refazê-lo pelo que as páginas mostram.',
  soLer: 'Só para ler',
  recusado: 'Este arquivo não abre',
  recusadoAjuda:
    'Use outra cópia: um .shn, um JSON, ou o PDF ou EPUB do Caderno, que podem ser refeitos.',
  fora: 'Este arquivo não é do app',
  foraAjuda: 'Para ler ou estudar o texto dele, use "Ler", na tela inicial.',
  caderno: 'Caderno de Estudos',
  conteudo: 'Conteúdo avulso',
  conteudoAjuda: 'Para abrir, use "Abrir conteúdo salvo", na tela inicial.',
  conteudosAjuda: 'Para abrir, use "Abrir Caderno", na tela inicial.',
  marcador: 'Marcador',
  marcadorAjuda: 'Para continuar o estudo, use "Abrir marcador", na tela inicial.',
  tipo: 'Tipo',
  tituloLinha: 'Título',
  versao: 'Versão do conteúdo',
  versaoFormato: 'Versão do formato',
  geradoEm: 'Gerado em',
  dentro: 'Tem dentro',
  refazer: 'Dá para refazer',
  volta: 'Volta ao abrir',
  voltaTudo: 'Tudo: textos, notas, imagens e progresso.',
  imagens: 'Imagens',
  capaIgual: 'A capa volta igual.',
  capaMudou: 'A capa volta, possivelmente recomprimida.',
  capaPerdida: 'A capa não pôde ser lida.',
  semImagem: 'Não há',
  perdas: 'Não volta igual',
  perdasTotal: '{n} pontos, mostrados antes de refazer.',
  limites: 'Limites',
  limiteMarcador: 'O ponto em que você parou no estudo fica só no Marcador.',
  limiteVersao: 'Este arquivo não abre na versão 4.0.0.',
  oQueFazer: 'O que fazer',
  conteudos: 'Conteúdos',
  itens: 'Itens',
  notas: 'Notas',
  dias: 'Dias de estudo',
  abrir: 'Abrir Caderno',
  refazerBotao: 'Refazer o Caderno',
  outro: 'Verificar outro',
  fechar: 'Fechar',
  cancelar: 'Cancelar',
});

const T = FILE_CHECK_TEXTS;
const COVER_TEXTS = Object.freeze({
  [COVER_RESULTS.SAME]: T.capaIgual,
  [COVER_RESULTS.CHANGED]: T.capaMudou,
  [COVER_RESULTS.LOST]: T.capaPerdida,
  [COVER_RESULTS.NONE]: T.semImagem,
});

/** Quanto há num Caderno: as mesmas contas do resumo de exportação. */
export function notebookCounts(notebook) {
  const lessons = notebook.sessoes;
  return {
    conteudos: lessons.length,
    itens: lessons.reduce((total, { conteudo }) => total + (conteudo.itens?.length ?? 0), 0),
    notas: (notebook.notas?.length ?? 0) + lessons.filter((l) => l.notaConteudo).length,
    imagens: notebook.imagemCapa ? 1 : 0,
    dias: notebook.diasEstudo.length,
  };
}

/**
 * O resultado da conferência, já no idioma pedido.
 * @param {object} outcome de `checkFile` (`js/services/file-check.js`)
 * @param {string} language
 * @returns {{state: 'ok'|'warning'|'error', title: string, detail: string, action: string,
 *   rows: {key: string, label: string, value: string}[]}}
 */
export function fileReport(outcome, language) {
  const t = (text) => translate(text, language);
  const row = (key, label, value) => ({ key, label: t(label), value });
  const typeRow = (name) => row('type', T.tipo, `${t(name)} (${FORMAT_NAMES[outcome.format]})`);
  const join = (...texts) => row('limits', T.limites, texts.map(t).join(' '));
  const counts = (values) =>
    Object.entries(values)
      .map(([key, value]) => `${t(T[key])}: ${value}`)
      .join(' · ');
  const report = (state, title, detail, action, rows = []) => ({
    state,
    title: t(title),
    detail: t(detail),
    action,
    rows,
  });
  const { OPEN, REBUILD, ANOTHER } = CHECK_ACTIONS;

  switch (outcome.kind) {
    case FILE_KINDS_CHECKED.NOTEBOOK: {
      const { notebook, format } = outcome;
      const json = format === 'json';
      const detail = { json: T.validoJson, shn: T.integroShn }[format] ?? T.integroCopia;
      return report('ok', json ? T.valido : T.integro, detail, OPEN, [
        typeRow(T.caderno),
        row('title', T.tituloLinha, notebook.titulo),
        row('version', T.versao, String(notebook.versaoConteudo)),
        row('format', T.versaoFormato, String(outcome.formatVersion)),
        row('inside', T.dentro, counts(notebookCounts(notebook))),
        row('back', T.volta, t(T.voltaTudo)),
        join(T.limiteMarcador, T.limiteVersao),
      ]);
    }
    case FILE_KINDS_CHECKED.READ_ONLY: {
      const { identification, recovery, error, broken, format } = outcome;
      const known = [
        row('version', T.versao, String(identification.versaoConteudo)),
        row('generated', T.geradoEm, formatLongDate(parseDate(identification.data), language)),
      ];
      if (!recovery) {
        return report('warning', T.soLer, error.message, ANOTHER, [typeRow(T.caderno), ...known]);
      }
      const { caderno: notebook, summary, losses, cover } = recovery;
      const { conteudos: _lessons, imagens: _images, ...others } = notebookCounts(notebook);
      const read = `${t(T.conteudos)}: ${summary.licoes}/${summary.total}`;
      return report('warning', T.soLerRefaz, broken ? T.quebrado : T[format], REBUILD, [
        typeRow(T.caderno),
        row('title', T.tituloLinha, notebook.titulo),
        ...known,
        row('rebuild', T.refazer, `${read} · ${counts(others)}`),
        row('images', T.imagens, t(COVER_TEXTS[cover])),
        row('losses', T.perdas, t(T.perdasTotal).replace('{n}', String(losses.length))),
        join(T.limiteVersao),
      ]);
    }
    case FILE_KINDS_CHECKED.CONTENT: {
      const { titles, editable, format } = outcome;
      const detail = { json: T.validoJson, shn: T.integroShn }[format] ?? T.validoPacote;
      return report('ok', format === 'shn' ? T.integro : T.valido, detail, ANOTHER, [
        typeRow(T.conteudo),
        row('title', T.tituloLinha, titles.join(' · ')),
        row('todo', T.oQueFazer, t(editable ? T.conteudoAjuda : T.conteudosAjuda)),
        join(T.limiteVersao),
      ]);
    }
    case FILE_KINDS_CHECKED.BOOKMARK:
      return report('ok', T.valido, T.validoJson, ANOTHER, [
        typeRow(T.marcador),
        row('title', T.tituloLinha, outcome.title),
        row('todo', T.oQueFazer, t(T.marcadorAjuda)),
        join(T.limiteVersao),
      ]);
    case FILE_KINDS_CHECKED.FOREIGN:
      return report('warning', T.fora, T.foraAjuda, ANOTHER);
    default:
      return report('error', T.recusado, outcome.error.message, ANOTHER, [
        row('todo', T.oQueFazer, t(T.recusadoAjuda)),
      ]);
  }
}

const FORMAT_NAMES = Object.freeze({ shn: '.shn', json: 'JSON', pdf: 'PDF', epub: 'EPUB' });
