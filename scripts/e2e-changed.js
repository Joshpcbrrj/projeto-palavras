/**
 * Repete no WebKit os testes de ponta a ponta que mudaram desde a `origin/main`, para achar
 * instabilidade antes do merge (CONTRIBUTING, "Testes de ponta a ponta").
 *
 *   npm run test:e2e:changed             os arquivos alterados, um por vez
 *   npm run test:e2e:changed -- home     só os arquivos pedidos (a tela mudou, e o teste não)
 *   node scripts/e2e-changed.js --list   a lista em JSON, que a CI lê (job "Arquivos a repetir")
 *
 * Usa 2 testes simultâneos, como a CI: com 4, a carga do computador estoura os 60 s e parece
 * falha do app (medido em 29/12/2026, com a `main` falhando igual).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import { changes } from './local-checks.js';

/** Fora de `test-results/`, que o Playwright apaga a cada execução. */
const OUTPUT = 'dist/e2e-repeat';
/** O nome vai para a linha de comando da CI: só letras, números, ponto, hífen e sublinhado. */
const SAFE_SPEC = /^e2e\/\w[\w.-]*\.spec\.js$/;

const outputOf = (spec) => `${OUTPUT}/${path.basename(spec, '.spec.js')}`;
const reportFile = (spec) => `${outputOf(spec)}.json`;

/** Os arquivos de teste entre os alterados, sem os apagados. */
export function changedSpecs(files, exists = existsSync) {
  const specs = files.filter((file) => /^e2e\/.*\.spec\.js$/.test(file) && exists(file)).sort();
  const invalid = specs.find((spec) => !SAFE_SPEC.test(spec));
  if (invalid) {
    throw new Error(`Nome de teste fora do padrão: ${invalid}. Use e2e/nome-do-teste.spec.js.`);
  }
  return specs;
}

/** `home`, `home.spec.js` e `e2e/home.spec.js` são o mesmo arquivo. */
export function namedSpecs(names, exists = existsSync) {
  const specs = names.map((name) => `e2e/${path.basename(name, '.spec.js')}.spec.js`);
  const missing = specs.find((spec) => !exists(spec));
  if (missing) throw new Error(`Teste não encontrado: ${missing}.`);
  return [...new Set(specs)];
}

/** Sem nova tentativa: uma falha em 5 já é o que a repetição procura. */
export function args(spec) {
  return [
    'playwright',
    'test',
    spec,
    '--project=webkit',
    '--project=webkit-celular',
    '--repeat-each=5',
    '--workers=2',
    '--retries=0',
    '--reporter=list,json',
    `--output=${outputOf(spec)}`,
  ];
}

const isOk = ({ status, report }) => status === 0 && report?.stats.unexpected === 0;

/** Uma linha do resumo: resultado, arquivo, contagem, tempo e, na falha, onde está o rastro. */
export function summary({ spec, status, ms, report }) {
  const ok = isOk({ status, report });
  const parts = [`${(ms / 60_000).toFixed(1).replace('.', ',')} min`];
  if (report) {
    const { expected, unexpected, skipped } = report.stats;
    if (skipped) parts.unshift(`${skipped} pulados`);
    parts.unshift(`${expected} de ${expected + unexpected} passaram`);
  } else parts.unshift('sem relatório');
  if (!ok) parts.push(`rastros em ${outputOf(spec)}`);
  return `${ok ? 'ok    ' : 'FALHOU'} ${spec}: ${parts.join(', ')}`;
}

function runSpec(spec) {
  // Um relatório antigo não pode passar por resultado desta execução.
  rmSync(reportFile(spec), { force: true });
  const env = { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: reportFile(spec) };
  const result = spawnSync('npx', args(spec), { stdio: 'inherit', env });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

function readReport(spec) {
  return existsSync(reportFile(spec)) ? JSON.parse(readFileSync(reportFile(spec), 'utf8')) : null;
}

/** @returns {number} o código de saída */
export function main(
  options,
  { read = changes, exists, execute = runSpec, report = readReport, log = console.log } = {}
) {
  const unknown = options.find((option) => option.startsWith('-') && option !== '--list');
  if (unknown) throw new Error(`Opção desconhecida: ${unknown}. Use --list ou o nome do teste.`);
  const names = options.filter((option) => option !== '--list');
  const files = names.length ? [] : read();
  const specs = names.length ? namedSpecs(names, exists) : changedSpecs(files, exists);
  if (options.includes('--list')) {
    log(JSON.stringify(specs));
    return 0;
  }
  if (files.includes('e2e/support.js')) {
    log('e2e/support.js mudou e vale para todos os testes: confira também com npm run test:e2e.');
  }
  if (!specs.length) {
    log('Nenhum arquivo e2e/*.spec.js alterado. Para repetir um: npm run test:e2e:changed -- home');
    return 0;
  }
  const results = specs.map((spec) => {
    const start = performance.now();
    const status = execute(spec);
    return { spec, status, ms: performance.now() - start, report: report(spec) };
  });
  log('\nRepetição no WebKit, 5 vezes cada teste:');
  for (const result of results) log(summary(result));
  return results.every(isOk) ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
