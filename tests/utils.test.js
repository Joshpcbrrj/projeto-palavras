import { describe, expect, test, vi } from 'vitest';
import {
  sample,
  isoDate,
  daysBetween,
  shuffle,
  wait,
  formatDateBR,
  formatDuration,
  generateId,
  parseDate,
  clamp,
  slug,
  unique,
} from '../js/core/utils.js';
import { escapeHtml, html } from '../js/core/dom.js';

describe('utilitários', () => {
  test('embaralhar mantém os mesmos itens e não altera o original', () => {
    const original = [1, 2, 3, 4, 5];
    const result = shuffle(original);
    expect([...result].sort()).toEqual(original);
    expect(original).toEqual([1, 2, 3, 4, 5]);
  });

  test('amostra respeita o limite', () => {
    expect(sample([1, 2, 3], 5)).toEqual([1, 2, 3]);
    expect(
      sample(
        Array.from({ length: 50 }, (_, i) => i),
        10
      )
    ).toHaveLength(10);
  });

  test('unicos ignora maiúsculas/minúsculas', () => {
    expect(unique(['Casa', 'casa', 'CASA', 'sol'])).toEqual(['Casa', 'sol']);
  });

  test('datas locais', () => {
    expect(isoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(parseDate('2026-02-30')).toBeNull();
    expect(parseDate('31/12/2026')).toEqual(new Date(2026, 11, 31));
    expect(parseDate(new Date(2026, 0, 5))).toEqual(new Date(2026, 0, 5));
    expect(parseDate(new Date(NaN))).toBeNull();
    expect(parseDate('not a date')).toBeNull();
    expect(formatDateBR('2026-01-05')).toBe(new Date(2026, 0, 5).toLocaleDateString('pt-BR'));
    expect(formatDateBR('not a date')).toBe('\u2014');
    expect(daysBetween(new Date(2026, 9, 18, 23), new Date(2026, 9, 19, 1))).toBe(1);
  });

  test('generateId usa UUID quando disponível e mantém fallback', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-de-teste' });
    expect(generateId()).toBe('uuid-de-teste');

    vi.stubGlobal('crypto', undefined);
    expect(generateId()).toMatch(/^id-[\da-z]+-[\da-z]+$/);
    vi.unstubAllGlobals();
  });

  test('formatDuration', () => {
    expect(formatDuration(5)).toBe('5s');
    expect(formatDuration(125)).toBe('2min 5s');
    expect(formatDuration(3725)).toBe('1h 2min');
  });

  test('limitar e slug', () => {
    expect(clamp(10, 0, 5)).toBe(5);
    expect(slug('Lição 1: Verbos & Ação!')).toBe('licao-1-verbos-acao');
    expect(slug('')).toBe('estudo');
  });

  test('esperar pode ser cancelado', async () => {
    const control = new AbortController();
    const promise = wait(10_000, control.signal);
    control.abort();
    await expect(promise).resolves.toBe(false);

    const alreadyAborted = new AbortController();
    alreadyAborted.abort();
    await expect(wait(10_000, alreadyAborted.signal)).resolves.toBe(false);
    await expect(wait(1)).resolves.toBe(true);
  });
});

describe('html seguro', () => {
  test('escapa valores interpolados', () => {
    const name = `<img src=x onerror="alert('x')">`;
    expect(String(html`<p>${name}</p>`)).toBe(
      '<p>&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;</p>'
    );
  });

  test('preserva templates html aninhados sem escapar de novo', () => {
    const items = ['a', '<b>'];
    const result = html`<ul>${items.map((i) => html`<li>${i}</li>`)}</ul>${html`<hr>`}`;
    expect(String(result)).toBe('<ul><li>a</li><li>&lt;b&gt;</li></ul><hr>');
  });

  test('omite null, undefined e false', () => {
    expect(String(html`${null}${undefined}${false}${0}`)).toBe('0');
    expect(escapeHtml(`"&'`)).toBe('&quot;&amp;&#39;');
  });
});
