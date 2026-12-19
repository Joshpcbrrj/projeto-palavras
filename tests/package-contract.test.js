import { expect, test } from 'vitest';
import { createPackage, decodePackage, encodePackage } from '../js/contracts/package.js';

test('preserva identificação e limites do pacote v3 e descarta só os campos inválidos', () => {
  const artist = 'Á'.repeat(200);
  const pkg = createPackage({
    id: 'caso-07',
    tipo: 'texto',
    texto: '青 — ação',
    campos: { artista: artist, musica: 'x'.repeat(201), ano: 9999 },
    revisao: null,
  });
  const encoded = encodePackage(pkg);
  expect(encoded).toMatch(/^aprendendo-palavras:v3:/);
  expect(pkg).toMatchObject({
    versao: 3,
    id: 'caso-07',
    campos: { artista: artist, ano: 9999 },
  });
  expect(pkg.campos).not.toHaveProperty('musica');
  expect(decodePackage(encoded)).toEqual(pkg);
  expect(decodePackage(encoded.replace(':v3:', ':v2:'))).toBeNull();
  expect(decodePackage(encoded.slice(0, -8))).toBeNull();
});
