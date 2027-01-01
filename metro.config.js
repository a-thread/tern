// Expo's Metro config, plus the debug ID that matches a crash report to its source map.
const path = require('path');
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

const config = getSentryExpoConfig(__dirname);

// Agent worktrees are whole copies of the repo, which makes Metro very slow to start. Anchored
// to this folder, so Metro still works when run from inside one.
const claudeDir = path
  .join(__dirname, '.claude')
  .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
config.resolver.blockList = [
  ...[config.resolver.blockList].flat().filter(Boolean),
  new RegExp(`^${claudeDir}[/\\\\].*`),
];

module.exports = config;
