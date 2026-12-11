/** Monta texto tabulado para importar cartões no Anki sem persistir os dados. */
export function generateAnkiTsv({
  itens: items = [],
  traducao: translation = [],
  contextos: contexts = [],
} = {}) {
  if (!items.length) throw new Error('Não há itens para exportar.');
  const safe = (value) =>
    String(value || '')
      .replace(/[\t\r\n]+/g, ' ')
      .trim();
  const lines = ['Frente\tVerso\tContexto'];
  items.forEach((item, index) => {
    lines.push([safe(item), safe(translation[index]), safe(contexts[index])].join('\t'));
  });
  return `\uFEFF${lines.join('\n')}\n`;
}
