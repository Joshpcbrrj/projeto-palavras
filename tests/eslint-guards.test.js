import { ESLint } from 'eslint';
import { expect, test } from 'vitest';

const eslint = new ESLint();
async function lint(source, filePath = 'js/example.js') {
  const [result] = await eslint.lintText(source, { filePath });
  return result.messages.map((message) => message.ruleId);
}

test.each([
  'element.innerHTML = "<p>" + text',
  'element["outerHTML"] += text',
  'element[`innerHTML`] = text',
  'element.insertAdjacentHTML("beforeend", "<b>" + text)',
  'document.write(text)',
  'window.document["write"](text)',
  'new SafeHtml(text)',
])('guards/html rejeita %s', async (source) => {
  expect(await lint(source)).toContain('guards/html');
});

test.each([
  'consume({data: localStorage})',
  'localStorage.getItem(key)',
  'window["sessionStorage"].clear()',
  'globalThis.indexedDB.open(name)',
  'document.cookie = text',
  'window.document["cookie"]',
  'navigator.sendBeacon(url,text)',
  'const {sendBeacon: send} = navigator',
])('guards/privacy rejeita %s', async (source) => {
  expect(await lint(source)).toContain('guards/privacy');
});

test('templates e leitura de texto são permitidos', async () => {
  expect(
    await lint('import { html } from "./core/dom.js"; html`<p>${document.title}</p>`;')
  ).toEqual([]);
});

test('as exceções valem apenas no módulo e na operação previstos', async () => {
  const dom = 'js/core/dom.js';
  const cleanup = 'js/services/storage.js';
  const remove = 'globalThis.localStorage?.removeItem(key)';
  expect(await lint('export function render(el,text){el.innerHTML=text}', dom)).toEqual([]);
  expect(await lint(remove, dom)).toContain('guards/privacy');
  expect(await lint("globalThis.localStorage?.removeItem('old')", cleanup)).toEqual([]);
  expect(await lint('localStorage.setItem(key,text)', cleanup)).toContain('guards/privacy');
  expect(await lint('sessionStorage.removeItem(key)', cleanup)).toContain('guards/privacy');
  expect(await lint('element.innerHTML=text', cleanup)).toContain('guards/html');
});
