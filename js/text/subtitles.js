/**
 * Converte legendas SRT/VTT em texto simples, preservando a sequência dos cues.
 * O resultado é texto, nunca HTML: as entidades viram os caracteres (`&lt;b&gt;` → `<b>`,
 * como a legenda mostraria), e quem o exibe usa `textarea.value` ou a template `html`, que
 * escapa. Por isso a remoção de tags não é um filtro de segurança.
 */
export function extrairTextoLegendas(conteudo) {
  const linhas = String(conteudo || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .split('\n');
  const blocos = [];
  let cueAtual = [];
  let encontrouTempo = false;
  let lendoCue = false;

  const finalizarCue = () => {
    const texto = cueAtual
      .join(' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&(?:amp|lt|gt|quot|apos|nbsp);|&#(?:\d+|x[\da-f]+);/gi, (entidade) => {
        const nome = entidade.toLowerCase();
        const entidades = {
          '&amp;': '&',
          '&lt;': '<',
          '&gt;': '>',
          '&quot;': '"',
          '&apos;': "'",
          '&nbsp;': ' ',
        };
        if (entidades[nome]) return entidades[nome];
        const numero = nome.startsWith('&#x')
          ? Number.parseInt(nome.slice(3, -1), 16)
          : Number.parseInt(nome.slice(2, -1), 10);
        return Number.isFinite(numero) ? String.fromCodePoint(numero) : entidade;
      })
      .replace(/\s+/g, ' ')
      .trim();
    if (texto) blocos.push(texto);
    cueAtual = [];
    lendoCue = false;
  };

  for (const linha of linhas) {
    if (
      /^\s*\d{2,}:\d{2}(?::\d{2})?[.,]\d{3}\s+-->\s+\d{2}:\d{2}(?::\d{2})?[.,]\d{3}/.test(linha)
    ) {
      if (lendoCue) finalizarCue();
      encontrouTempo = true;
      lendoCue = true;
      continue;
    }
    if (!linha.trim()) {
      if (lendoCue) finalizarCue();
      continue;
    }
    if (/^(?:WEBVTT|NOTE|STYLE|REGION)\b/i.test(linha.trim())) {
      if (lendoCue) finalizarCue();
      continue;
    }
    if (lendoCue) cueAtual.push(linha.trim());
  }
  if (lendoCue) finalizarCue();
  if (!encontrouTempo || !blocos.length) {
    throw new Error('O arquivo não contém legendas SRT/VTT com texto e timestamps.');
  }
  return blocos.join('\n');
}
