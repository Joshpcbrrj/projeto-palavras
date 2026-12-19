import { MARKER, validatePackage } from './validation.js';

/** Texto UTF-8 em base64 (ASCII seguro para as propriedades do PDF e o OPF do EPUB). */
export function utf8ToBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const block = 0x8000;
  for (let i = 0; i < bytes.length; i += block) {
    binary += String.fromCharCode(...bytes.subarray(i, i + block));
  }
  return btoa(binary);
}

/** Inverso de `utf8ToBase64`. Lança erro se o base64 for inválido. */
export function base64ToUtf8(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Codifica o pacote em texto ASCII seguro para as propriedades do PDF. */
export function encodePackage(pkg) {
  return MARKER + utf8ToBase64(JSON.stringify(pkg));
}

/** Procura e decodifica um pacote dentro de um texto qualquer. Retorna null se não houver. */
export function decodePackage(text) {
  if (!text) return null;
  const content = String(text);
  const start = content.indexOf(MARKER);
  if (start === -1) return null;
  const base64 = content.slice(start + MARKER.length).match(/^[A-Za-z0-9+/=]+/)?.[0];
  if (!base64) return null;
  try {
    return validatePackage(JSON.parse(base64ToUtf8(base64)));
  } catch {
    return null;
  }
}
