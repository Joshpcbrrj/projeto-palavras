import { afterEach, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import { readExternalFile } from '../js/services/external-file.js';
import { SHN_MIMETYPE } from '../js/contracts/shn.js';
import { createPackage, encodePackage } from '../js/contracts/package.js';
import { ORIGINS } from '../js/files/importer.js';
import { readFile } from '../js/pdf/importer.js';

const file = (content, name, type = '') => new File([content], name, { type });
afterEach(() => vi.restoreAllMocks());

test('um TXT de fora: as partes, o material de hoje e uma leitura só', async () => {
  const chosen = file('Hello there.\n\nGood   morning.', 'minha_nota.txt');
  const read = vi.spyOn(chosen, 'text');
  const opened = await readExternalFile(chosen);
  expect(read).toHaveBeenCalledOnce();
  expect(opened).toMatchObject({ name: 'minha_nota.txt', format: 'txt' });
  expect(opened.doc.parts.map((part) => part.text)).toEqual(['Hello there.', 'Good   morning.']);
  expect(opened.material).toMatchObject({
    tipo: 'texto',
    titulo: 'minha nota',
    texto: 'Hello there.\n\nGood morning.',
    origin: ORIGINS.FREE_TEXT,
  });
});

test('uma legenda: as falas e o material com o texto delas', async () => {
  const opened = await readExternalFile(
    file('WEBVTT\n\n00:01.000 --> 00:02.000\nOi, tudo bem?\n', 'filme.vtt')
  );
  expect(opened.doc.parts).toHaveLength(1);
  expect(opened.material).toMatchObject({ titulo: 'filme', texto: 'Oi, tudo bem?' });
});

const cues = (lines) =>
  lines
    .map((line, i) => `${i + 1}\n00:00:0${i + 1},000 --> 00:00:0${i + 1},900\n${line}\n`)
    .join('\n');
const PORTUGUESE = [
  'Eu não sei o que você quer dizer com isso.',
  'Ela está muito cansada, mas ainda não foi para casa.',
  'Quando ele chegou, eu já tinha saído com os meus amigos.',
];

test.each([
  ['em português', PORTUGUESE, 'pt-BR'],
  ['em japonês', ['今日はとても寒いですね。', '明日、友達と映画を見に行きます。'], 'ja-JP'],
  ['curta demais, com o idioma padrão', ['Olá!', 'Tudo bem?'], 'en-US'],
])('uma legenda %s: o idioma vem das falas', async (_, lines, language) => {
  const expected = { idioma: language, idiomaOrigem: language };
  const vtt = `WEBVTT\n\n${cues(lines).replaceAll(',', '.')}`;
  for (const [content, name] of [
    [cues(lines), 'filme.srt'],
    [vtt, 'filme.vtt'],
  ]) {
    expect((await readExternalFile(file(content, name))).material).toMatchObject(expected);
    // Vários arquivos juntos vão para a tela Revisar por este leitor.
    expect((await readFile(file(content, name)))[0]).toMatchObject(expected);
  }
});

test('arquivo do app não entra no visualizador: pacote em TXT, .shn com outro nome e JSON', async () => {
  const pkg = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['sun'] });
  expect(await readExternalFile(file(encodePackage(pkg), 'a.txt'))).toBeNull();
  const shn = fflate.zipSync({ mimetype: [fflate.strToU8(SHN_MIMETYPE), { level: 0 }] });
  expect(await readExternalFile(file(shn, 'renomeado.txt'))).toBeNull();
  expect(await readExternalFile(file('{}', 'caderno.json'))).toBeNull();
});

test.each(['txt', 'md', 'srt'])(
  'um .shn com a extensão .%s abre como .shn, e não como texto',
  async (ext) => {
    const shn = fflate.zipSync({ mimetype: [fflate.strToU8(SHN_MIMETYPE), { level: 0 }] });
    const renamed = file(shn, `caderno.${ext}`);
    expect(await readExternalFile(renamed)).toBeNull();
    // O arquivo de teste não tem Caderno: a recusa vem do leitor do .shn, e não do texto.
    await expect(readFile(renamed, { loadZip: async () => fflate })).rejects.toThrow(/\.shn/i);
  }
);

test('arquivo vazio e legenda sem tempo são recusados com a mensagem de hoje', async () => {
  await expect(readExternalFile(file(' \n', 'vazio.txt'))).rejects.toThrow('texto legível');
  await expect(readExternalFile(file('sem tempo', 'a.srt'))).rejects.toThrow('SRT/VTT');
});
