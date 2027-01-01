import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

const [CLAUDE, CODEX] = ['.claude/skills', '.agents/skills'];
const read = (root, name) => readFileSync(join(root, name, 'SKILL.md'), 'utf8');

test('Claude e Codex têm as mesmas skills', () => {
  const names = readdirSync(CLAUDE).sort();
  expect(names).toEqual(expect.arrayContaining(['conferir-merge', 'preparar-pr']));
  expect(readdirSync(CODEX).sort()).toEqual(names);
  for (const name of names) expect(read(CODEX, name), name).toBe(read(CLAUDE, name));
});

test.each(['conferir-merge', 'preparar-pr'])(
  'a skill %s tem nome, gatilho e só cita arquivos e comandos que existem',
  (name) => {
    const text = read(CLAUDE, name);
    expect(text).toMatch(new RegExp(`^---\\nname: ${name}\\ndescription: Use when .+\\n---\\n`));
    const links = [...text.matchAll(/\]\((?!https?:)([^)#]+)[^)]*\)/g)].map((match) => match[1]);
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(existsSync(join(CLAUDE, name, link)), `${name}: ${link}`).toBe(true);
    }
    const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
    for (const [, script] of text.matchAll(/npm run (?:--silent )?([\w:]+)/g)) {
      expect(Object.keys(scripts), `${name}: npm run ${script}`).toContain(script);
    }
  }
);
