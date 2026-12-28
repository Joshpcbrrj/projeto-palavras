/**
 * Valida com o EPUBCheck os EPUBs de exemplo gerados por scripts/generate-sample-epubs.js
 * (Prompt 18). Baixa o EPUBCheck numa versão fixa, confere o SHA-256 e instala por versão.
 * Qualquer erro ou aviso do EPUBCheck reprova. Precisa de Java 11+.
 *
 * Uso: node scripts/epubcheck.js [pasta]   (padrão: dist/epubs-exemplo)
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { unzipSync } from 'fflate';

const VERSION = '5.4.0';
const SHA256 = '33350c61038e71dfb3d45a76aed04bf5481e6d5500cb780f6e98db8bbd15a28c';
const URL_ZIP = `https://github.com/w3c/epubcheck/releases/download/v${VERSION}/epubcheck-${VERSION}.zip`;
const INSTALL_DIR = process.env.WSL_DISTRO_NAME
  ? join(homedir(), '.local/share/epubcheck', VERSION)
  : resolve('node_modules/.cache/epubcheck', VERSION);
const JAR = join(INSTALL_DIR, `epubcheck-${VERSION}`, 'epubcheck.jar');
const FOLDER = resolve(process.argv[2] || 'dist/epubs-exemplo');

async function install() {
  if (existsSync(JAR)) return;
  console.log(`Baixando o EPUBCheck ${VERSION}...`);
  const answer = await fetch(URL_ZIP);
  if (!answer.ok) throw new Error(`Falha ao baixar o EPUBCheck: HTTP ${answer.status}`);
  const zip = new Uint8Array(await answer.arrayBuffer());
  const checksum = createHash('sha256').update(zip).digest('hex');
  if (checksum !== SHA256) throw new Error(`SHA-256 do EPUBCheck não confere: ${checksum}`);
  for (const [path, data] of Object.entries(unzipSync(zip))) {
    if (path.endsWith('/')) continue;
    const target = join(INSTALL_DIR, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data);
  }
}

await install();
const epubs = (await readdir(FOLDER)).filter((name) => name.endsWith('.epub')).sort();
if (!epubs.length) throw new Error(`Nenhum EPUB em ${FOLDER}: rode antes "npm run epubs:exemplo".`);

const rejected = [];
for (const name of epubs) {
  const report = join(FOLDER, `${name}.json`);
  const { status, error } = spawnSync(
    'java',
    ['-jar', JAR, '--quiet', '--json', report, join(FOLDER, name)],
    { stdio: 'inherit' }
  );
  if (error) throw new Error(`Não foi possível rodar o Java: ${error.message}`);
  const { messages } = JSON.parse(await readFile(report, 'utf8'));
  const problems = messages.filter((m) => ['FATAL', 'ERROR', 'WARNING'].includes(m.severity));
  if (status !== 0 || problems.length) {
    rejected.push(name);
    for (const m of problems) {
      const where = m.locations?.[0];
      console.error(`  ${name}: ${m.severity} ${m.ID} ${m.message} (${where?.path ?? ''})`);
    }
  } else {
    console.log(`ok  ${name}`);
  }
}

if (rejected.length) {
  console.error(`EPUBCheck ${VERSION}: ${rejected.length} de ${epubs.length} EPUBs com problemas.`);
  process.exit(1);
}
console.log(`EPUBCheck ${VERSION}: ${epubs.length} EPUBs sem erros nem avisos.`);
