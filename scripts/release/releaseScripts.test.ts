import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

// On Windows a bare `bash` can resolve to WSL, so use the one that ships with git.
const bash =
  process.platform === 'win32'
    ? resolve(
        execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(),
        '../../../bin/bash.exe',
      )
    : 'bash';

const script = (name: string) =>
  resolve(__dirname, '../../.github/scripts', name).replace(/\\/g, '/');

let repo: string;

const write = (path: string, content: string) => {
  mkdirSync(join(repo, path, '..'), { recursive: true });
  writeFileSync(join(repo, path), content);
  chmodSync(join(repo, path), 0o755);
};

const run = (command: string, args: string[]) =>
  execFileSync(command, args, {
    cwd: repo,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      FORCE: '',
      OTA: 'true',
      STORE_BUILD: '',
      GIT_CONFIG_GLOBAL: join(repo, 'gitconfig'),
      GIT_CONFIG_NOSYSTEM: '1',
    },
  });

const commit = (subject: string) => {
  write('src/app.ts', subject);
  run('git', ['add', 'src']);
  run('git', ['commit', '-m', subject]);
};

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'release-'));
  write('gitconfig', '[user]\nname = Test\nemail = test@example.com\n');
  run('git', ['init']);
  // A release run by hand can tag the last released commit a second time.
  commit('fix: first');
  run('git', ['tag', 'v0.46.3']);
  run('git', ['tag', 'v0.46.4']);
  commit('fix: second');
});

afterEach(() => rmSync(repo, { recursive: true, force: true }));

it('counts on from the highest version when a commit has two tags', () => {
  expect(run(bash, [script('next-version.sh')]).trim()).toBe('0.46.5');
});

it('reads the runtimes of the highest version when a commit has two tags', () => {
  // Stands in for `gh release download <tag> …`.
  write('bin/gh', '#!/usr/bin/env bash\necho "{\\"android\\":\\"$3\\"}"\n');
  write('.github/scripts/runtime-version.sh', 'echo v0.46.4\n');

  const output = run(bash, [
    '-c',
    `PATH="$PWD/bin:$PATH" bash "${script('native-changes.sh')}"`,
  ]);

  expect(output).toContain('runtime-android=v0.46.4\n');
});
