/**
 * Estilos do app na ordem da cascata (Decisões 67 e 82): os `<link rel="stylesheet">` do
 * index.html, na ordem em que aparecem. Os testes leem o CSS por aqui, e não por um arquivo
 * fixo, para continuar valendo quando uma regra muda de arquivo.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** @param {string} relative caminho a partir da raiz do repositório */
export const readRepoFile = (relative) => readFileSync(path.join(ROOT, relative), 'utf8');

/** Caminhos dos estilos do index.html (ex.: `css/settings/tokens.css`), na ordem dos links. */
export function stylesheetPaths() {
  const html = readRepoFile('index.html');
  return [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
}

/** Texto de todos os estilos, na ordem dos links, como o navegador aplica a cascata. */
export function stylesheetsText() {
  return stylesheetPaths()
    .map((file) => readRepoFile(file))
    .join('\n');
}

/**
 * Texto normalizado de um arquivo CSS: sem comentários e sem espaços que não mudam nada,
 * com cada `url()` resolvida a partir da raiz do repositório (o caminho relativo muda quando
 * o arquivo muda de pasta, o arquivo apontado não).
 * @param {string} file caminho a partir da raiz do repositório
 */
export function normalizedCss(file) {
  const folder = path.posix.dirname(file);
  return readRepoFile(file)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(
      /url\((['"]?)([^'")]+)\1\)/g,
      (_, quote, url) => `url(${path.posix.normalize(path.posix.join(folder, url))})`
    )
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,>])\s*/g, '$1')
    .trim();
}
