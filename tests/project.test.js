// @vitest-environment node
/**
 * Verificações de integridade do projeto (PWA e arquivos estáticos).
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { CDN, CDN_INTEGRIDADE } from '../js/config.js';

const raiz = path.resolve(import.meta.dirname, '..');
const ler = (arquivo) => readFileSync(path.join(raiz, arquivo), 'utf8');

function listar(pasta) {
  return readdirSync(path.join(raiz, pasta)).flatMap((nome) => {
    const relativo = `${pasta}/${nome}`;
    return statSync(path.join(raiz, relativo)).isDirectory() ? listar(relativo) : [relativo];
  });
}

describe('PWA', () => {
  const sw = ler('sw.js');

  test('o service worker guarda todos os arquivos JS e CSS do app para uso offline', () => {
    const arquivos = [...listar('js'), ...listar('css')].filter((f) => /\.(js|css)$/.test(f));
    const faltando = arquivos.filter((f) => !sw.includes(`'./${f}'`));
    expect(faltando).toEqual([]);
  });

  test('o service worker instala a versão nova direto do servidor (sem misturar arquivos antigos)', () => {
    // Sem `cache: 'reload'`, o cache HTTP (10 min no GitHub Pages) podia misturar
    // arquivos de versões diferentes e deixar o app com a tela vazia.
    expect(sw).toMatch(/new Request\(url, \{ cache: 'reload' \}\)/);
  });

  test('se o app não abrir, o index.html oferece "Atualizar o app" (e o app avisa quando abriu)', () => {
    expect(ler('index.html')).toContain('btnAtualizarApp');
    expect(ler('js/main.js')).toContain('dataset.appPronto');
  });

  test('todo arquivo listado no service worker existe', () => {
    const listados = [...sw.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]).filter(Boolean);
    const inexistentes = listados.filter((f) => {
      try {
        return !statSync(path.join(raiz, f)).isFile();
      } catch {
        return true;
      }
    });
    expect(inexistentes).toEqual([]);
  });

  test('manifest usa caminhos relativos (funciona no GitHub Pages) e os ícones existem', () => {
    const manifest = JSON.parse(ler('manifest.json'));
    expect(manifest.start_url).toBe('./');
    expect(manifest.scope).toBe('./');
    for (const icone of manifest.icons) {
      expect(statSync(path.join(raiz, icone.src)).isFile()).toBe(true);
    }
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
  });

  test('index.html não usa caminhos absolutos nem Tailwind via CDN', () => {
    const html = ler('index.html');
    expect(html).not.toMatch(/(src|href)="\/(?!\/)/);
    expect(html).not.toContain('cdn.tailwindcss.com');
  });

  test('a Content-Security-Policy libera o script de tema (hash) e as CDNs usadas', () => {
    const html = ler('index.html');
    const politica = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/)[1];
    // Lê o script de tema do próprio index.html (não é um filtro de HTML de terceiros).
    const script = html.match(/<script>([\s\S]*?)<\/script\s*>/i)[1];
    const hash = createHash('sha256').update(script).digest('base64');
    expect(politica).toContain(`'sha256-${hash}'`);

    const config = ler('js/config.js');
    const origens = [...config.matchAll(/'(https:\/\/[^/']+)\//g)].map((m) => m[1]);
    for (const origem of new Set(origens)) expect(politica).toContain(origem);
    expect(politica).not.toContain('generativelanguage.googleapis.com');
    expect(politica).not.toContain('wikipedia.org');
    // O worker da voz herda a política: a biblioteca cria um worker a partir do jsDelivr
    // e baixa o modelo do Hugging Face (sem isso o MP3 trava em "Preparando a voz").
    expect(politica).toMatch(/worker-src[^;]*https:\/\/cdn\.jsdelivr\.net/);
    expect(politica).toMatch(/connect-src[^;]*https:\/\/huggingface\.co/);
    expect(politica).toMatch(/connect-src[^;]*https:\/\/\*\.hf\.co/);
  });

  test('a versão é a mesma no package.json, no config.js e no service worker', () => {
    const versao = JSON.parse(ler('package.json')).version;
    expect(ler('js/config.js')).toContain(`versao: '${versao}'`);
    expect(ler('sw.js')).toContain(`const VERSAO = 'v${versao}'`);
  });

  test('o Web Worker do Kokoro importa exatamente a mesma versão do config', () => {
    const config = ler('js/config.js');
    const url = (nome) => config.match(new RegExp(`${nome}: '([^']+)'`))[1];
    expect(ler('js/audio/export/kokoro-worker.js')).toContain(`'${url('kokoro')}'`);
  });

  test('as URLs de bibliotecas do service worker são as mesmas do config', () => {
    const config = ler('js/config.js');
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
  const pacote = JSON.parse(ler('package.json'));
  const trava = JSON.parse(ler('package-lock.json'));

  /** Entrada do objeto CDN → pacote npm com a mesma versão. */
  const PARES = { jsPDF: 'jspdf', lame: '@breezystack/lamejs', fflate: 'fflate' };
  const SEM_PAR = {
    // Roda só no Web Worker do navegador, com o modelo baixado do Hugging Face; os testes
    // usam um runtime simulado, e o pacote traria o onnxruntime só para conferir um número.
    kokoro: 'só no navegador',
    // Exceção com prazo: o app fica no pdf.js 2.16 (piso de navegadores, item S1) e os testes
    // usam o pdfjs-dist 6.x como leitor de referência. O Prompt 23 resolve.
    pdfjs: 'exceção até o Prompt 23',
    pdfjsWorker: 'exceção até o Prompt 23',
  };

  /** Versão fixa na URL: `/ajax/libs/<nome>/<versão>/` (cdnjs) ou `<pacote>@<versão>/` (jsDelivr). */
  const versaoDaUrl = (url) =>
    url.match(/\/ajax\/libs\/[^/]+\/([^/]+)\//)?.[1] ?? url.match(/@(\d[^/]*)\//)?.[1];

  test('toda entrada do objeto CDN tem par nas devDependencies ou está na lista sem par', () => {
    expect(Object.keys(CDN).sort()).toEqual(
      [...Object.keys(PARES), ...Object.keys(SEM_PAR)].sort()
    );
    for (const url of Object.values(CDN)) expect(versaoDaUrl(url)).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test.each(Object.entries(PARES))(
    '%s: a mesma versão na CDN e nas devDependencies',
    (chave, nome) => {
      const versao = versaoDaUrl(CDN[chave]);
      // Versão exata, sem faixa (^ ou ~): o npm instalaria outra que a do site.
      expect(pacote.devDependencies[nome]).toBe(versao);
      expect(trava.packages[`node_modules/${nome}`].version).toBe(versao);
    }
  );

  test('pdf.js: exceção registrada até o Prompt 23', () => {
    expect(versaoDaUrl(CDN.pdfjsWorker)).toBe(versaoDaUrl(CDN.pdfjs));
    const prompt23 = readdirSync(path.join(raiz, 'prompts')).find((nome) => nome.startsWith('23-'));
    const feito = prompt23 ? /- \[x\] Feito/.test(ler(`prompts/${prompt23}`)) : true;
    // Com o Prompt 23 feito, o pdf.js do site passa a ter par: tirar a exceção daqui.
    if (feito) expect(versaoDaUrl(CDN.pdfjs)).toBe(pacote.devDependencies['pdfjs-dist']);
    else expect(versaoDaUrl(CDN.pdfjs)).not.toBe(pacote.devDependencies['pdfjs-dist']);
  });

  test('integridade (SRI) das bibliotecas carregadas por <script>', () => {
    expect(Object.keys(CDN_INTEGRIDADE).sort()).toEqual(['jsPDF', 'pdfjs']);
    for (const hash of Object.values(CDN_INTEGRIDADE)) {
      expect(hash).toMatch(/^sha384-[A-Za-z0-9+/]{64}$/);
    }
    // O arquivo do cdnjs é o mesmo do pacote npm (conferido no Prompt 17).
    const arquivo = readFileSync(path.join(raiz, 'node_modules/jspdf/dist/jspdf.umd.min.js'));
    const hash = createHash('sha384').update(arquivo).digest('base64');
    expect(CDN_INTEGRIDADE.jsPDF).toBe(`sha384-${hash}`);
    expect(CDN.jsPDF).toMatch(/\/jspdf\.umd\.min\.js$/);
  });
});
