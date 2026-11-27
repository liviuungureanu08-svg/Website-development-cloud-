#!/usr/bin/env bash
# Builds the PRIVATE downloadable package (source + data + docs + processed media + built site).
# Contains copyrighted restaurant media: share only with the owner / reviewers. Never publish.
set -euo pipefail
ROOT=$(cd "${1:-.}" && pwd)
OUT="${2:-$ROOT/../scalia-demo-package.zip}"
cd "$ROOT/.."
NAME=$(basename "$ROOT")
zip -qr "$OUT" "$NAME" \
  -x "$NAME/node_modules/*" "$NAME/media/tmp-video/*" "$NAME/media/originals/*" "$NAME/*.zip" "$NAME/media/screenshots/*"
echo "package: $OUT ($(du -h "$OUT" | cut -f1))"
