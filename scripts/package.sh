#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:-dist}"
stage="$out/switcore"
rm -rf "$out" && mkdir -p "$stage/resources"
git archive HEAD '[switcore]' '[gameplay]' '[managers]' '[system]' '[gamemodes]' | tar -x -C "$stage/resources"
for r in postgres settings-panel; do
  (cd "$stage/resources/[switcore]/$r" && npm install --omit=dev --no-audit --no-fund --loglevel=error && rm -f package-lock.json)
done
cp server.cfg.example docker-compose.yml .env.example LICENSE "$stage/"
(cd "$out" && zip -qr switcore.zip switcore)
echo "$out/switcore.zip"
