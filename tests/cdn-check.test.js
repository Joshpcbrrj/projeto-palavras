// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, test, vi } from 'vitest';

import { CDN, CDN_INTEGRITY } from '../js/config.js';
import { LIBRARY_FILES, checkLibraries, checkLibrary, readLibrary } from '../scripts/cdn-check.js';

const file = Buffer.from('biblioteca');
const read = async () => file;
const answer =
  (body = file, init = {}) =>
  async () =>
    new Response(body, { headers: { 'access-control-allow-origin': '*' }, ...init });
const stateOf = async (request) => (await checkLibrary(CDN.fflate, { request, read })).state;

describe('cópias locais das bibliotecas da CDN', () => {
  test('cobrem todos os arquivos que o service worker guarda', () => {
    const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
    const list = sw.match(/const CDN_FILES = \[([\s\S]*?)\];/)[1];
    const urls = [...list.matchAll(/'([^']+)'/g)].map(([, url]) => url);
    expect(Object.keys(LIBRARY_FILES).sort()).toEqual(urls.sort());
  });

  test.each(Object.keys(CDN_INTEGRITY))('%s tem o hash de integridade do app', async (key) => {
    const hash = createHash('sha384')
      .update(await readLibrary(CDN[key]))
      .digest('base64');
    expect(`sha384-${hash}`).toBe(CDN_INTEGRITY[key]);
  });
});

describe('conferência da CDN', () => {
  test('aceita o arquivo igual ao do pacote', async () => {
    expect(await stateOf(answer())).toBe('ok');
  });

  test('reprova arquivo diferente, ausente ou sem CORS', async () => {
    expect(await stateOf(answer('outro'))).toBe('wrong');
    expect(await stateOf(answer('', { status: 404 }))).toBe('wrong');
    expect(await stateOf(answer(file, { headers: {} }))).toBe('wrong');
  });

  test('só avisa quando a CDN bloqueia a máquina, cai ou não responde', async () => {
    const challenge = { status: 403, headers: { 'cf-mitigated': 'challenge' } };
    expect(await stateOf(answer('<html>', challenge))).toBe('unavailable');
    expect(await stateOf(answer('', { status: 429 }))).toBe('unavailable');
    expect(await stateOf(answer('', { status: 503 }))).toBe('unavailable');
    expect(await stateOf(async () => Promise.reject(new Error('sem rede')))).toBe('unavailable');
  });

  test('o código de saída só reprova com arquivo errado', async () => {
    const log = vi.fn();
    expect(await checkLibraries({ log, read, request: answer() })).toBe(0);
    expect(await checkLibraries({ log, read, request: answer('', { status: 503 }) })).toBe(0);
    expect(await checkLibraries({ log, read, request: answer('outro') })).toBe(1);
    expect(log.mock.calls.at(-1)[0]).toMatch(/^::error::errada https:/);
  });
});
