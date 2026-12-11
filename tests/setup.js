import { webcrypto } from 'node:crypto';
import { afterEach } from 'vitest';
import { unmountScreens } from './helpers/screens.js';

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
