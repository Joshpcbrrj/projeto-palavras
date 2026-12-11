/** Monta texto tabulado para importar cartões no Anki sem persistir os dados. */
export function generateAnkiTsv({ itens = [], traducao = [], contextos = [] } = {}) {
  if (!itens.length) throw new Error('Não há itens para exportar.');
  const seguro = (valor) =>
    String(valor || '')
      .replace(/[\t\r\n]+/g, ' ')
      .trim();
  const linhas = ['Frente\tVerso\tContexto'];
  itens.forEach((item, indice) => {
    linhas.push([seguro(item), seguro(traducao[indice]), seguro(contextos[indice])].join('\t'));
  });
  return `\uFEFF${linhas.join('\n')}\n`;
}
