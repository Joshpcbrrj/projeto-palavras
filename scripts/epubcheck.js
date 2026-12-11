/**
 * Valida com o EPUBCheck os EPUBs de exemplo gerados por scripts/generate-sample-epubs.js
 * (Prompt 18). Baixa o EPUBCheck numa versão fixa, confere o SHA-256 e guarda em
 * node_modules/.cache. Qualquer erro ou aviso do EPUBCheck reprova. Precisa de Java 11+.
 *
 * Uso: node scripts/epubcheck.js [pasta]   (padrão: dist/epubs-exemplo)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { unzipSync } from 'fflate';

const VERSAO = '5.4.0';
const SHA256 = '33350c61038e71dfb3d45a76aed04bf5481e6d5500cb780f6e98db8bbd15a28c';
const URL_ZIP = `https://github.com/w3c/epubcheck/releases/download/v${VERSAO}/epubcheck-${VERSAO}.zip`;
const CACHE = resolve('node_modules/.cache/epubcheck', VERSAO);
const JAR = join(CACHE, `epubcheck-${VERSAO}`, 'epubcheck.jar');
const PASTA = resolve(process.argv[2] || 'dist/epubs-exemplo');

async function instalar() {
  if (existsSync(JAR)) return;
  console.log(`Baixando o EPUBCheck ${VERSAO}...`);
  const resposta = await fetch(URL_ZIP);
  if (!resposta.ok) throw new Error(`Falha ao baixar o EPUBCheck: HTTP ${resposta.status}`);
  const zip = new Uint8Array(await resposta.arrayBuffer());
  const soma = createHash('sha256').update(zip).digest('hex');
  if (soma !== SHA256) throw new Error(`SHA-256 do EPUBCheck não confere: ${soma}`);
  for (const [caminho, dados] of Object.entries(unzipSync(zip))) {
    if (caminho.endsWith('/')) continue;
    const destino = join(CACHE, caminho);
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, dados);
  }
}

await instalar();
const epubs = (await readdir(PASTA)).filter((nome) => nome.endsWith('.epub')).sort();
if (!epubs.length) throw new Error(`Nenhum EPUB em ${PASTA}: rode antes "npm run epubs:exemplo".`);

const reprovados = [];
for (const nome of epubs) {
  const relatorio = join(CACHE, `${nome}.json`);
  const { status, error } = spawnSync(
    'java',
    ['-jar', JAR, '--quiet', '--json', relatorio, join(PASTA, nome)],
    { stdio: 'inherit' }
  );
  if (error) throw new Error(`Não foi possível rodar o Java: ${error.message}`);
  const { messages } = JSON.parse(await readFile(relatorio, 'utf8'));
  const problemas = messages.filter((m) => ['FATAL', 'ERROR', 'WARNING'].includes(m.severity));
  if (status !== 0 || problemas.length) {
    reprovados.push(nome);
    for (const m of problemas) {
      const onde = m.locations?.[0];
      console.error(`  ${nome}: ${m.severity} ${m.ID} ${m.message} (${onde?.path ?? ''})`);
    }
  } else {
    console.log(`ok  ${nome}`);
  }
}

if (reprovados.length) {
  console.error(
    `EPUBCheck ${VERSAO}: ${reprovados.length} de ${epubs.length} EPUBs com problemas.`
  );
  process.exit(1);
}
console.log(`EPUBCheck ${VERSAO}: ${epubs.length} EPUBs sem erros nem avisos.`);
