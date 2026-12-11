// @vitest-environment node
/**
 * Verificações de integridade do projeto (PWA e arquivos estáticos).
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { CDN, CDN_INTEGRITY } from '../js/config.js';

const root = path.resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');

function list(folder) {
  return readdirSync(path.join(root, folder)).flatMap((name) => {
    const relative = `${folder}/${name}`;
    return statSync(path.join(root, relative)).isDirectory() ? list(relative) : [relative];
  });
}

describe('PWA', () => {
  const sw = read('sw.js');

  test('o service worker guarda todos os arquivos JS e CSS do app para uso offline', () => {
    const files = [...list('js'), ...list('css')].filter((f) => /\.(js|css)$/.test(f));
    const missing = files.filter((f) => !sw.includes(`'./${f}'`));
    expect(missing).toEqual([]);
  });

  test('o service worker instala a versão nova direto do servidor (sem misturar arquivos antigos)', () => {
    // Sem `cache: 'reload'`, o cache HTTP (10 min no GitHub Pages) podia misturar
    // arquivos de versões diferentes e deixar o app com a tela vazia.
    expect(sw).toMatch(/new Request\(url, \{ cache: 'reload' \}\)/);
  });

  test('se o app não abrir, o index.html oferece "Atualizar o app" (e o app avisa quando abriu)', () => {
    expect(read('index.html')).toContain('btnAtualizarApp');
    expect(read('js/main.js')).toContain('dataset.appPronto');
  });

  test('todo arquivo listado no service worker existe', () => {
    const listed = [...sw.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]).filter(Boolean);
    const nonexistent = listed.filter((f) => {
      try {
        return !statSync(path.join(root, f)).isFile();
      } catch {
        return true;
      }
    });
    expect(nonexistent).toEqual([]);
  });

  test('manifest usa caminhos relativos (funciona no GitHub Pages) e os ícones existem', () => {
    const manifest = JSON.parse(read('manifest.json'));
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    for (const icon of manifest.icons) {
      expect(statSync(path.join(root, icon.src)).isFile()).toBe(true);
    }
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  test('index.html não usa caminhos absolutos nem Tailwind via CDN', () => {
    const html = read('index.html');
    expect(html).not.toMatch(/(src|href)="\/(?!\/)/);
    expect(html).not.toContain('cdn.tailwindcss.com');
  });

  test('a Content-Security-Policy libera o script de tema (hash) e as CDNs usadas', () => {
    const html = read('index.html');
    const policy = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)[1];
    // Lê o script de tema do próprio index.html (não é um filtro de HTML de terceiros).
    const script = html.match(/<script>([\s\S]*?)<\/script\s*>/i)[1];
    const hash = createHash('sha256').update(script).digest('base64');
    expect(policy).toContain(`'sha256-${hash}'`);

    const config = read('js/config.js');
    const origins = [...config.matchAll(/'(https:\/\/[^/']+)\//g)].map((m) => m[1]);
    for (const origin of new Set(origins)) expect(policy).toContain(origin);
    expect(policy).not.toContain('generativelanguage.googleapis.com');
    expect(policy).not.toContain('wikipedia.org');
    // O worker da voz herda a política: a biblioteca cria um worker a partir do jsDelivr
    // e baixa o modelo do Hugging Face (sem isso o MP3 trava em "Preparando a voz").
    expect(policy).toMatch(/worker-src[^;]*https:\/\/cdn\.jsdelivr\.net/);
    expect(policy).toMatch(/connect-src[^;]*https:\/\/huggingface\.co/);
    expect(policy).toMatch(/connect-src[^;]*https:\/\/\*\.hf\.co/);
  });

  test('a versão é a mesma no package.json, no config.js e no service worker', () => {
    const version = JSON.parse(read('package.json')).version;
    expect(read('js/config.js')).toContain(`versao: '${version}'`);
    expect(read('sw.js')).toContain(`const VERSION = 'v${version}'`);
  });

  test('o Web Worker do Kokoro importa exatamente a mesma versão do config', () => {
    const config = read('js/config.js');
    const url = (name) => config.match(new RegExp(`${name}: '([^']+)'`))[1];
    expect(read('js/audio/export/kokoro-worker.js')).toContain(`'${url('kokoro')}'`);
  });

  test('as URLs de bibliotecas do service worker são as mesmas do config', () => {
    const config = read('js/config.js');
    for (const url of [...config.matchAll(/'(https:\/\/cdnjs[^']+)'/g)].map((m) => m[1])) {
      expect(sw).toContain(url);
    }
  });
});

/**
 * Bibliotecas da CDN, fora do alcance do Dependabot (Prompt 17): cada uma tem a mesma versão
 * nas devDependencies, onde o Dependabot e a revisão de dependências a acompanham, ou está
 * na lista das que não têm par, com o motivo.
 */
describe('bibliotecas da CDN', () => {
  const pkg = JSON.parse(read('package.json'));
  const lockfile = JSON.parse(read('package-lock.json'));

  /** Entrada do objeto CDN → pacote npm com a mesma versão. */
  const PAIRS = { jsPDF: 'jspdf', lame: '@breezystack/lamejs', fflate: 'fflate' };
  const UNPAIRED = {
    // Roda só no Web Worker do navegador, com o modelo baixado do Hugging Face; os testes
    // usam um runtime simulado, e o pacote traria o onnxruntime só para conferir um número.
    kokoro: 'só no navegador',
    // Exceção com prazo: o app fica no pdf.js 2.16 (piso de navegadores, item S1) e os testes
    // usam o pdfjs-dist 6.x como leitor de referência. O Prompt 23 resolve.
    pdfjs: 'exceção até o Prompt 23',
    pdfjsWorker: 'exceção até o Prompt 23',
  };

  /** Versão fixa na URL: `/ajax/libs/<nome>/<versão>/` (cdnjs) ou `<pacote>@<versão>/` (jsDelivr). */
  const urlVersion = (url) =>
    url.match(/\/ajax\/libs\/[^/]+\/([^/]+)\//)?.[1] ?? url.match(/@(\d[^/]*)\//)?.[1];

  test('toda entrada do objeto CDN tem par nas devDependencies ou está na lista sem par', () => {
    expect(Object.keys(CDN).sort()).toEqual(
      [...Object.keys(PAIRS), ...Object.keys(UNPAIRED)].sort()
    );
    for (const url of Object.values(CDN)) expect(urlVersion(url)).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test.each(Object.entries(PAIRS))(
    '%s: a mesma versão na CDN e nas devDependencies',
    (key, name) => {
      const version = urlVersion(CDN[key]);
      // Versão exata, sem faixa (^ ou ~): o npm instalaria outra que a do site.
      expect(pkg.devDependencies[name]).toBe(version);
      expect(lockfile.packages[`node_modules/${name}`].version).toBe(version);
    }
  );

  test('pdf.js: exceção registrada até o Prompt 23', () => {
    expect(urlVersion(CDN.pdfjsWorker)).toBe(urlVersion(CDN.pdfjs));
    const prompt23 = readdirSync(path.join(root, 'prompts')).find((name) => name.startsWith('23-'));
    const done = prompt23 ? /- \[x\] Feito/.test(read(`prompts/${prompt23}`)) : true;
    // Com o Prompt 23 feito, o pdf.js do site passa a ter par: tirar a exceção daqui.
    if (done) expect(urlVersion(CDN.pdfjs)).toBe(pkg.devDependencies['pdfjs-dist']);
    else expect(urlVersion(CDN.pdfjs)).not.toBe(pkg.devDependencies['pdfjs-dist']);
  });

  test('integridade (SRI) das bibliotecas carregadas por <script>', () => {
    expect(Object.keys(CDN_INTEGRITY).sort()).toEqual(['jsPDF', 'pdfjs']);
    for (const hash of Object.values(CDN_INTEGRITY)) {
      expect(hash).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
    }
    // O arquivo do cdnjs é o mesmo do pacote npm (conferido no Prompt 17).
    const file = readFileSync(path.join(root, 'node_modules/jspdf/dist/jspdf.umd.min.js'));
    const hash = createHash('sha384').update(file).digest('base64');
    expect(CDN_INTEGRITY.jsPDF).toBe(`sha384-${hash}`);
    expect(CDN.jsPDF).toMatch(/\/jspdf\.umd\.min\.js$/);
  });
});
