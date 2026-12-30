/**
 * Resumo de exportação (12.4; Prompt 4c, parte 2a): o que deste Caderno vai em cada arquivo, o
 * que fica de fora e qual deles volta a ser Caderno. Função pura, a mesma para todos os formatos.
 * O PDF e o EPUB saem da mesma montagem e têm as mesmas respostas (`read`).
 */

export const EXPORT_SUMMARY_TEXTS = Object.freeze({
  titulo: 'O que vai em cada arquivo',
  coluna: 'O que vai',
  ler: 'PDF e EPUB',
  textos: 'Textos',
  notas: 'Notas',
  progresso: 'Progresso',
  imagens: 'Imagens',
  reabre: 'Reabre como Caderno',
  sim: 'Sim',
  nao: 'Não',
  nenhuma: 'Não há',
  soLer: 'Só para ler',
  soCapa: 'Só a capa',
  soConteudos: 'Só as dos conteúdos',
  refazendo: 'Só refazendo, com perdas',
  marcador: 'O ponto em que você parou no estudo não vai em nenhum deles: use o Marcador.',
});

const T = EXPORT_SUMMARY_TEXTS;
const cells = (shn, json, read) => ({ shn, json, read });
const NONE = cells(T.nenhuma, T.nenhuma, T.nenhuma);

/** Com a seção de notas desligada, o livro leva só a Nota de cada conteúdo. */
function printedNotes(notebook, general, ofContents) {
  if (notebook.notasAtivas !== false || !general) return T.sim;
  return ofContents ? T.soConteudos : T.nao;
}

/**
 * @param {object} notebook
 * @returns {{key: string, label: string, count?: number,
 *   cells: {shn: string, json: string, read: string}}[]} textos em português (a tela traduz)
 */
export function exportSummary(notebook) {
  const general = notebook.notas?.length ?? 0;
  const ofContents = notebook.sessoes.filter((lesson) => lesson.notaConteudo).length;
  const notes = general + ofContents;
  // Hoje a capa é a única imagem do Caderno, e o JSON a guarda (Decisão 110).
  const images = notebook.imagemCapa ? 1 : 0;
  return [
    { key: 'textos', label: T.textos, cells: cells(T.sim, T.sim, T.sim) },
    {
      key: 'notas',
      label: T.notas,
      count: notes,
      cells: notes ? cells(T.sim, T.sim, printedNotes(notebook, general, ofContents)) : NONE,
    },
    { key: 'progresso', label: T.progresso, cells: cells(T.sim, T.sim, T.soLer) },
    {
      key: 'imagens',
      label: T.imagens,
      count: images,
      cells: images ? cells(T.sim, T.soCapa, T.sim) : NONE,
    },
    { key: 'reabre', label: T.reabre, cells: cells(T.sim, T.sim, T.refazendo) },
  ];
}
