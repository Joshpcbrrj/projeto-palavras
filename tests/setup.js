// O pool `vmThreads` cria o jsdom num contexto próprio, sem `crypto.subtle` (usado na soma
// SHA-256 do Caderno). Usa a Web Crypto do Node, igual à do navegador.
import { webcrypto } from 'node:crypto';

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', {
    value: webcrypto,
    configurable: true,
    writable: true,
  });
}
