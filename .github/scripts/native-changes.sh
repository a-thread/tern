#!/usr/bin/env bash
# Decides, per platform, between a store build and an update. Writes GitHub outputs:
#   build-<platform>    false only if OTA=true, STORE_BUILD isn't, and the runtime is unchanged
#   runtime-<platform>  the last store build's runtime (from the last release's runtimes.json)
#   current-<platform>  this commit's runtime
#   update              platforms to send an update to: android, ios, all or empty
set -euo pipefail

# Highest, not nearest: `git describe` can pick the lower of two tags on one commit.
last="$(git tag --merged HEAD --list 'v[0-9]*' --sort=-v:refname | sed -n 1p)"
stored="$(gh release download "$last" --pattern runtimes.json --output - 2>/dev/null || echo '{}')"

update=()
for platform in android ios; do
  old="$(node -p "JSON.parse(process.argv[1]).$platform ?? ''" "$stored")"
  new="$(bash .github/scripts/runtime-version.sh "$platform")"
  build=true
  if [ "${OTA:-}" = true ] && [ "${STORE_BUILD:-}" != true ] && [ "$old" = "$new" ]; then
    build=false
    if [ "$platform" = android ] || [ "${IOS:-}" = true ]; then update+=("$platform"); fi
  fi
  echo "$platform: last build ${old:-none}, now $new, store build: $build" >&2
  echo "build-$platform=$build"
  echo "runtime-$platform=$old"
  echo "current-$platform=$new"
done

case "${#update[@]}" in
  2) echo update=all ;;
  *) echo "update=${update[*]:-}" ;;
esac
