import { webcrypto } from 'node:crypto';
import { afterEach } from 'vitest';
import { unmountScreens } from './helpers/screens.js';
import { UI_LANGUAGES } from '../js/config.js';
import { prepareLanguages } from '../js/services/i18n.js';

// No app, cada fluxo prepara os idiomas de que precisa (Decisão 92). Nos testes, os oito
// ficam prontos antes, para a tradução síncrona valer em qualquer idioma. Os testes do
// carregamento sob demanda usam um registro novo (`vi.resetModules`).
await prepareLanguages(Object.keys(UI_LANGUAGES));

// O pool `vmThreads` cria o jsdom num contexto próprio, sem `crypto.subtle` (usado na soma
// SHA-256 do Caderno). Usa a Web Crypto do Node, igual à do navegador.
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto,
    configurable: true,
    writable: true,
  });
}

// Toda tela montada por `mountScreen` é desmontada no fim do teste.
afterEach(() => unmountScreens());
