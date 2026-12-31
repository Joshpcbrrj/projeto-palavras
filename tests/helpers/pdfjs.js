/** O pdf.js de verdade nos testes com o jsdom. */
import { ReadableStream } from 'node:stream/web';

// O pdf.js usa os dois, e o jsdom não os tem como o navegador.
globalThis.ReadableStream ??= ReadableStream;
const nativeStructuredClone = globalThis.structuredClone;
globalThis.structuredClone = (value) => nativeStructuredClone(value);
