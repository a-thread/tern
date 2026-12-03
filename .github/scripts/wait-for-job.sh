#!/usr/bin/env bash
# Waits up to 15 minutes for the job named $1 in this run; fails unless it succeeds.
# Needs GH_TOKEN with actions: read.
set -euo pipefail

for _ in $(seq 90); do
  state="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID/jobs?filter=latest" \
    --jq ".jobs[] | select(.name == \"$1\") | \"\(.status) \(.conclusion)\"")"
  case "$state" in
    'completed success') exit 0 ;;
    completed*) echo "::error::$1 didn't pass ($state)" && exit 1 ;;
  esac
  sleep 10
done
echo "::error::$1 didn't finish" && exit 1
