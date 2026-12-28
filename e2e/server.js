/**
 * Servidor estático dos testes de ponta a ponta: entrega a raiz do repositório como o
 * GitHub Pages, sem o cliente do Vite, para o service worker e a CSP valerem como no site.
 *
 * A rota de troca de versão muda o `VERSION` do sw.js entregue, para simular a publicação de uma versão
 * nova sem mexer no arquivo (teste de atualização do service worker).
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.E2E_PORT || 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Versão do sw.js entregue agora: começa na do arquivo e muda por `POST /__versao`. */
let swVersion = null;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'POST' && url.pathname === '/__versao') {
    swVersion = url.searchParams.get('v');
    res.writeHead(204).end();
    return;
  }
  const relative = normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, '');
  const path = join(ROOT, relative || 'index.html');
  if (!path.startsWith(ROOT) || /node_modules|[\\/]\./.test(path.slice(ROOT.length))) {
    res.writeHead(404).end();
    return;
  }
  try {
    let body = await readFile(path);
    if (relative === 'sw.js' && swVersion) {
      body = body.toString().replace(/const VERSION = '[^']*';/, `const VERSION = '${swVersion}';`);
    }
    res.writeHead(200, {
      'Content-Type': TYPES[extname(path)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});

// O Node fecha a conexão parada depois de 5 s. Um teste que a reaproveita nesse instante recebe
// ECONNRESET, e a versão falsa do sw.js fica para o teste seguinte.
server.keepAliveTimeout = 120_000;

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Servidor dos testes de ponta a ponta em http://127.0.0.1:${PORT}/`);
});
