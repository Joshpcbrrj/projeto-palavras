import { describe, expect, test } from 'vitest';
import { extractSubtitleText } from '../js/text/subtitles.js';

describe('importação local de legendas', () => {
  test('converte cues SRT em linhas de texto e decodifica entidades', () => {
    const srt = `1
00:00:01,000 --> 00:00:02,000
<i>Hello</i> &amp; welcome.

2
00:00:02,500 --> 00:00:03,000
Next line.`;

    expect(extractSubtitleText(srt)).toBe('Hello & welcome.\nNext line.');
  });

  test('ignora cabeçalho, notas e tags VTT, preservando texto de cada cue', () => {
    const vtt = `WEBVTT

NOTE generated locally
ignore this block

00:01.000 --> 00:02.000 align:start
<v Speaker>Good morning.</v>
How are you?`;

    expect(extractSubtitleText(vtt)).toBe('Good morning. How are you?');
  });

  test('rejeita entrada sem cues em vez de importar metadados como conteúdo', () => {
    expect(() => extractSubtitleText('WEBVTT\n\nsem timestamps')).toThrow(
      'não contém legendas SRT/VTT'
    );
  });

  test('decodifica entidades HTML e unicode numérico em cues com cabeçalho BOM', () => {
    const vtt = `\uFEFFWEBVTT

00:00:01.000 --> 00:00:02.000
&lt;Hello&gt; &quot;world&quot; &apos; &nbsp; &#65; &#x42;`;

    expect(extractSubtitleText(vtt)).toBe('<Hello> "world" \' A B');
  });

  test('ignora cues vazios e rejeita timestamps sem texto', () => {
    expect(() => extractSubtitleText('00:00:01,000 --> 00:00:02,000\n<i></i>')).toThrow(
      'não contém legendas SRT/VTT'
    );
  });

  test('fecha cues consecutivos e descarta metadados VTT dentro do bloco', () => {
    const vtt = `00:00:01.000 --> 00:00:02.000
First cue.
00:00:02.000 --> 00:00:03.000
Second cue.
STYLE
::cue { color: lime }
00:00:03.000 --> 00:00:04.000
Third cue.`;

    expect(extractSubtitleText(vtt)).toBe('First cue.\nSecond cue.\nThird cue.');
  });

  test('trata conteúdo nulo como entrada sem legendas', () => {
    expect(() => extractSubtitleText(null)).toThrow('não contém legendas SRT/VTT');
  });
});
