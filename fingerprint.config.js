/** @type {import('expo/fingerprint').Config} */
const { SourceSkips } = require('expo/fingerprint');

// The runtime version is this fingerprint; a new version number alone needs no store build.
module.exports = {
  sourceSkips: SourceSkips.ExpoConfigVersions,
};
