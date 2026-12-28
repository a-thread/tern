import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(__dirname, 'migrations');
const sql = readdirSync(dir)
  .filter((file) => file.endsWith('.sql'))
  .map((file) => readFileSync(join(dir, file), 'utf8'))
  .join('\n')
  .replace(/--.*$/gm, '');

const definers = [
  ...new Set(
    [
      ...sql.matchAll(
        /create (?:or replace )?function (tern\.\w+)\s*\(([\s\S]*?)\$\$/gi,
      ),
    ]
      .filter(([, , header]) => /security definer/i.test(header))
      .map(([, name]) => name),
  ),
];

it('revokes execute on every security definer function from public and anon', () => {
  const open = definers.filter(
    (name) =>
      !new RegExp(
        `revoke (all|execute) on function ${name.replace('.', '\\.')}\\s*\\([^)]*\\)\\s+from public, anon`,
        'i',
      ).test(sql),
  );

  expect(definers).toContain('tern.note_deletion');
  expect(open).toEqual([]);
});
