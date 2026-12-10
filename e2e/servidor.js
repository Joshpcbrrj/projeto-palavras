/**
 * Servidor estático dos testes de ponta a ponta: entrega a raiz do repositório como o
 * GitHub Pages, sem o cliente do Vite, para o service worker e a CSP valerem como no site.
 *
 * `VERSAO_SW` troca o `VERSAO` do sw.js entregue, para simular a publicação de uma versão
 * nova sem mexer no arquivo (teste de atualização do service worker).
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORTA = Number(process.env.PORTA_E2E || 4173);

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Versão do sw.js entregue agora: começa na do arquivo e muda por `POST /__versao`. */
let versaoSw = null;

const servidor = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'POST' && url.pathname === '/__versao') {
    versaoSw = url.searchParams.get('v');
    res.writeHead(204).end();
    return;
  }
  const relativo = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, '');
  const caminho = join(RAIZ, relativo || 'index.html');
  if (!caminho.startsWith(RAIZ) || /node_modules|[\\/]\./.test(caminho.slice(RAIZ.length))) {
    res.writeHead(404).end();
    return;
  }
  try {
    let corpo = await readFile(caminho);
    if (relativo === 'sw.js' && versaoSw) {
      corpo = corpo.toString().replace(/const VERSAO = '[^']*';/, `const VERSAO = '${versaoSw}';`);
    }
    res.writeHead(200, {
      'Content-Type': TIPOS[extname(caminho)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(corpo);
  } catch {
    res.writeHead(404).end();
  }
});

servidor.listen(PORTA, '127.0.0.1', () => {
  console.log(`Servidor dos testes de ponta a ponta em http://127.0.0.1:${PORTA}/`);
});
