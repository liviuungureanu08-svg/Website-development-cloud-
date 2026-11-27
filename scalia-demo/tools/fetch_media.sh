#!/usr/bin/env bash
# Re-downloads the ORIGINAL public media files from the official WordPress media library
# (the repository is public, so media are NOT committed — see docs/02-provenance-and-rights.md).
# Only public URLs listed in data/wp-media-library.snapshot.json are fetched. No access control
# is bypassed. Usage: tools/fetch_media.sh <project_root>
set -euo pipefail
ROOT=$(cd "${1:-.}" && pwd)
OUT="$ROOT/media/originals"
mkdir -p "$OUT"
UA="Mozilla/5.0 (compatible; scalia-demo-asset-fetch/1.0)"
python3 -I -c "import json,sys;[print(x['source_url']) for x in json.load(open(sys.argv[1]))]" "$ROOT/data/wp-media-library.snapshot.json" > "$OUT/.urls"
echo "https://scaliacomidamexicana.it/wp-content/uploads/2022/11/bg-07.png" >> "$OUT/.urls"
n=0
while read -r u; do
  f=$(echo "$u" | sed -E 's#.*/uploads/##; s#/#_#g')
  if [ ! -s "$OUT/$f" ]; then curl -sSfL -A "$UA" -o "$OUT/$f" "$u" && n=$((n+1)); fi
done < "$OUT/.urls"
echo "downloaded $n new files into $OUT"
( cd "$OUT" && sha256sum $(ls | grep -v '^\.') > .sha256 )
