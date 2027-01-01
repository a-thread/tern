/* global __dirname */
const { execFileSync } = require('child_process');
const path = require('path');

// Metro's config can't be loaded inside Jest, so a plain Node process asks it.
function isBlocked(file) {
  const script = `
    const { blockList } = require('./metro.config').resolver;
    console.log([blockList].flat().some((p) => p.test(process.argv[1])));`;
  const out = execFileSync(
    process.execPath,
    ['-e', script, path.join(__dirname, file)],
    { cwd: __dirname, encoding: 'utf8' },
  );
  return out.trim() === 'true';
}

it('leaves agent worktrees out of what Metro reads', () => {
  expect(isBlocked('.claude/worktrees/agent-1/src/AppProviders.tsx')).toBe(
    true,
  );
});

it('still reads the app, even when run from inside a worktree', () => {
  expect(isBlocked('src/AppProviders.tsx')).toBe(false);
});
