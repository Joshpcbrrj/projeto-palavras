const TIMING = /^\s*(\d{2,}:\d{2}(?::\d{2})?[.,]\d{3})\s+-->\s+(\d{2}:\d{2}(?::\d{2})?[.,]\d{3})/;

/** Tempo de uma legenda ("01:02:03,500" ou "02:03.500") em segundos. */
const seconds = (time) =>
  time
    .replace(',', '.')
    .split(':')
    .reduce((total, part) => total * 60 + Number(part), 0);

/**
 * Lê as falas de uma legenda SRT/VTT, na ordem do arquivo, com o tempo em segundos.
 * O texto é texto, nunca HTML: as entidades viram os caracteres (`&lt;b&gt;` → `<b>`,
 * como a legenda mostraria), e quem o exibe usa `textarea.value` ou a template `html`, que
 * escapa. Por isso a remoção de tags não é um filtro de segurança.
 * @returns {{text: string, from: number, to: number}[]}
 */
export function parseSubtitles(content) {
  const lines = String(content || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r/g, '')
    .split('\n');
  const cues = [];
  let currentCue = [];
  let time = null;
  let readingCue = false;

  const finishCue = () => {
    const text = currentCue
      .join(' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&(?:amp|lt|gt|quot|apos|nbsp);|&#(?:\d+|x[\da-f]+);/gi, (entity) => {
        const name = entity.toLowerCase();
        const entities = {
          '&amp;': '&',
          '&lt;': '<',
          '&gt;': '>',
          '&quot;': '"',
          '&apos;': "'",
          '&nbsp;': ' ',
        };
        if (entities[name]) return entities[name];
        const number = name.startsWith('&#x')
          ? Number.parseInt(name.slice(3, -1), 16)
          : Number.parseInt(name.slice(2, -1), 10);
        return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
      })
      .replace(/\s+/g, ' ')
      .trim();
    if (text) cues.push({ text, ...time });
    currentCue = [];
    readingCue = false;
  };

  for (const line of lines) {
    const timing = line.match(TIMING);
    if (timing) {
      if (readingCue) finishCue();
      time = { from: seconds(timing[1]), to: seconds(timing[2]) };
      readingCue = true;
      continue;
    }
    if (!line.trim()) {
      if (readingCue) finishCue();
      continue;
    }
    if (/^(?:WEBVTT|NOTE|STYLE|REGION)\b/i.test(line.trim())) {
      if (readingCue) finishCue();
      continue;
    }
    if (readingCue) currentCue.push(line.trim());
  }
  if (readingCue) finishCue();
  if (!cues.length) {
    throw new Error('O arquivo não contém legendas SRT/VTT com texto e timestamps.');
  }
  return cues;
}

/** Converte legendas SRT/VTT em texto simples: uma fala por linha, sem os tempos. */
export function extractSubtitleText(content) {
  return parseSubtitles(content)
    .map((cue) => cue.text)
    .join('\n');
}
