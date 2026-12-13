import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import commands from '../../.claude/registry/commands.json';
import { bundles } from '../../.claude/registry/skill-bundles.json';
import { aliases, skills } from '../../.claude/registry/skills.json';

it('routes both tools, commands and bundles to the active coding skills', () => {
  const root = '.claude/skills';
  expect(realpathSync('.agents/skills')).toBe(realpathSync(root));
  const entries = readdirSync(root, { recursive: true }).filter((file) =>
    file.endsWith('/SKILL.md'),
  );
  const active = skills.filter((skill) => skill.status === 'active');
  const names = active.map((skill) => skill.name);
  expect(entries.sort()).toEqual(names.map((name) => `${name}/SKILL.md`).sort());
  const index = readFileSync(join(root, 'index.md'), 'utf8');
  for (const { name, dependencies } of active) {
    const file = `${name}/SKILL.md`;
    const metadata = readFileSync(join(root, file), 'utf8').split('\n---\n')[0];
    expect(metadata.split('\n')).toContain(`name: ${name}`);
    expect(metadata.split('\n')).toContain('status: active');
    // Repo frontmatter uses inline JSON arrays for dependencies.
    expect(JSON.parse(/^dependencies: (.+)$/m.exec(metadata)?.[1] ?? 'null')).toEqual(dependencies);
    for (const dep of dependencies) expect(names).toContain(dep);
    expect(index).toContain(`(${file})`);
  }
  for (const target of Object.values(aliases)) expect(names).toContain(target);
  const owners = commands.commands.map((command) => command.name);
  expect(owners).toEqual(commands.canonical_commands);
  for (const command of commands.commands) {
    expect(names).toContain(command.name);
    expect(command.entry_file).toBe(join(root, command.name, 'SKILL.md'));
    for (const name of command.owned_skills) expect(names).toContain(name);
  }
  const routes = Object.values(commands.aliases);
  for (const bundle of Object.values(bundles)) {
    routes.push(bundle.entrypoint);
    for (const name of bundle.skills) expect(names).toContain(name);
  }
  for (const route of routes) {
    const [owner, ...args] = route.slice(1).split(' ');
    expect(owners).toContain(owner);
    if (args.includes('--mode')) {
      const text = readFileSync(join(root, owner, 'SKILL.md'), 'utf8');
      expect(text).toContain(route);
    }
  }
});
