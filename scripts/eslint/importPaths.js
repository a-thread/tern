// CLAUDE.md "Imports": relative up to two levels, `@shared/` into shared/, `@/` further away.
/* global __dirname */
const path = require('node:path').posix;

const root = path.join(__dirname.replace(/\\/g, '/'), '../..');
const src = `${root}/src`;

/** The path `spec` should be written as from `file`, or null where the rules don't reach. */
function expected(file, spec) {
  let target;
  if (spec.startsWith('@/')) target = `${src}/${spec.slice(2)}`;
  else if (spec.startsWith('@shared/'))
    target = `${src}/shared/${spec.slice(8)}`;
  else if (spec === '.' || spec === '..' || /^\.\.?\//.test(spec))
    target = path.join(path.dirname(file), spec);
  else return null;
  // Outside src/ (assets, eas.json) no alias reaches.
  if (!file.startsWith(`${src}/`) || !target.startsWith(`${src}/`)) return null;

  const shared = `${src}/shared/`;
  const intoShared = target.startsWith(shared);
  if (intoShared && !file.startsWith(shared))
    return `@shared/${target.slice(shared.length)}`;
  let relative = path.relative(path.dirname(file), target);
  if (!relative.startsWith('.')) relative = `./${relative}`;
  if (relative.split('/').filter((part) => part === '..').length <= 2)
    return relative;
  return intoShared
    ? `@shared/${target.slice(shared.length)}`
    : `@/${target.slice(src.length + 1)}`;
}

const MOCKS = ['mock', 'doMock', 'unmock', 'requireActual', 'requireMock'];

module.exports = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    schema: [],
    messages: { path: "Import this as '{{expected}}' (CLAUDE.md, Imports)." },
  },
  create(context) {
    const file = context.filename.replace(/\\/g, '/');
    const check = (node) => {
      if (typeof node?.value !== 'string') return;
      const wanted = expected(file, node.value);
      if (wanted === null || wanted === node.value) return;
      context.report({
        node,
        messageId: 'path',
        data: { expected: wanted },
        fix: (fixer) => fixer.replaceText(node, `'${wanted}'`),
      });
    };
    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
      ImportExpression: (node) => check(node.source),
      TSImportType: (node) => check(node.argument?.literal ?? node.source),
      CallExpression: ({ callee, arguments: [first] }) => {
        const isRequire = callee.name === 'require';
        const isMock =
          callee.object?.name === 'jest' &&
          MOCKS.includes(callee.property?.name);
        if (isRequire || isMock) check(first);
      },
    };
  },
};
