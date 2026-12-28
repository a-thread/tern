import { resolve } from 'node:path';
import { Linter } from 'eslint';

const rule = jest.requireActual('./importPaths');

const fix = (file: string, spec: string) =>
  new Linter({ cwd: resolve(__dirname, '../..') }).verifyAndFix(
    `import x from '${spec}';`,
    [
      {
        files: ['**/*.ts'],
        plugins: { tern: { rules: { paths: rule } } },
        rules: { 'tern/paths': 'error' },
      },
    ],
    { filename: resolve(__dirname, '../..', file) },
  ).output;

it.each([
  ['src/food/a/b/C.ts', '@/food/a/D', '../D'],
  ['src/food/a/C.ts', '../../shared/theme', '@shared/theme'],
  ['src/food/C.ts', '@/shared/theme', '@shared/theme'],
  ['src/shared/a/C.ts', '@shared/theme', '../theme'],
  ['src/food/a/b/c/D.ts', '../../../E', '@/food/E'],
])('in %s writes %s as %s', (file, from, to) => {
  expect(fix(file, from)).toBe(`import x from '${to}';`);
});

it.each([
  ['src/food/C.ts', 'react'],
  ['src/food/C.ts', './D'],
  ['src/food/a/b/C.ts', '../../../../assets/a.png'],
])('in %s leaves %s', (file, spec) => {
  expect(fix(file, spec)).toBe(`import x from '${spec}';`);
});
