// Expo's Metro config, plus the debug ID that matches a crash report to its source map.
const { getSentryExpoConfig } = require('@sentry/react-native/metro');

module.exports = getSentryExpoConfig(__dirname);
