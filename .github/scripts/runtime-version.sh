#!/usr/bin/env bash
# Prints the platform's runtime version (its native fingerprint). Needs node_modules.
set -euo pipefail

npx expo-updates runtimeversion:resolve --platform "$1" |
  node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).runtimeVersion'
