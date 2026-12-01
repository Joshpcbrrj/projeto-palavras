import { describe, expect, test } from 'vitest';
import { extrairTextoLegendas } from '../js/text/subtitles.js';

describe('importação local de legendas', () => {
  test('converte cues SRT em linhas de texto e decodifica entidades', () => {
    const srt = `1
00:00:01,000 --> 00:00:02,000
<i>Hello</i> &amp; welcome.

2
00:00:02,500 --> 00:00:03,000
Next line.`;

    expect(extrairTextoLegendas(srt)).toBe('Hello & welcome.\nNext line.');
  });

  test('ignora cabeçalho, notas e tags VTT, preservando texto de cada cue', () => {
    const vtt = `WEBVTT

NOTE generated locally
ignore this block

00:01.000 --> 00:02.000 align:start
<v Speaker>Good morning.</v>
How are you?`;

    expect(extrairTextoLegendas(vtt)).toBe('Good morning. How are you?');
  });

  test('rejeita entrada sem cues em vez de importar metadados como conteúdo', () => {
    expect(() => extrairTextoLegendas('WEBVTT\n\nsem timestamps')).toThrow(
      'não contém legendas SRT/VTT'
    );
  });
});
