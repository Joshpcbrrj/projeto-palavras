import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';

const script = resolve('scripts/epubcheck.js');
const version = readFileSync(script, 'utf8').match(/const VERSION = '([^']+)'/)[1];

test.each([
  ['Ubuntu', '.local/share/epubcheck'],
  ['', 'node_modules/.cache/epubcheck'],
])('reutiliza o EPUBCheck instalado em %s (%s) sem download', (distro, base) => {
  const cwd = mkdtempSync(join(tmpdir(), 'epubcheck-'));
  try {
    const dir = join(cwd, base, version, `epubcheck-${version}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'epubcheck.jar'), '');
    // A pasta sem EPUBs interrompe a execução após localizar o JAR, antes de chamar o Java.
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        'globalThis.fetch = undefined; await import(process.argv[1])',
        pathToFileURL(script).href,
        cwd,
      ],
      {
        cwd,
        encoding: 'utf8',
        env: { ...process.env, HOME: cwd, USERPROFILE: cwd, WSL_DISTRO_NAME: distro },
      }
    );
    expect(result.stderr).toContain('Nenhum EPUB');
    expect(result.stdout).not.toContain('Baixando');
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
