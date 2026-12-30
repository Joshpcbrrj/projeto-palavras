import { open, expect, test } from './support.js';

// Temporário: só falha na 4ª repetição, como um teste instável.
test('falha só na repetição', async ({ page }, testInfo) => {
  await open(page);
  expect(testInfo.repeatEachIndex).not.toBe(3);
});
