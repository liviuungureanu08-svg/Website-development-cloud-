#!/usr/bin/env bash
# Builds the hero "cinematic loop" from the two AUTHENTIC videos published on
# scaliacomidamexicana.it (Video-1.mp4 "chilaquiles", Video-2.mp4 "tacos al pastor").
#
# What it does (all verifiable, no generative steps):
#   - removes the 62 px letterbox bars baked into the 848x478 sources (-> 848x354, 2.39:1)
#   - keeps only shots WITHOUT burnt-in titles, logo intros or end credits
#   - per-shot 2-pass stabilisation (vid.stab, light smoothing)
#   - temporal+spatial denoise (hqdn3d), gentle grade, light unsharp
#   - silent loop with 0.6 s fade in/out, delivered as AV1 / VP9 / H.264
#   - NO upscaling: output stays at the native 848 px width (plus a 640 px light version)
# Usage: tools/process_video.sh <project_root>
set -euo pipefail
ROOT=$(cd "${1:-.}" && pwd)
IN="$ROOT/media/originals"
OUT="$ROOT/media/enhanced/video"
TMP="$ROOT/media/tmp-video"
CMP="$ROOT/media/compare"
mkdir -p "$OUT" "$TMP" "$CMP"
rm -f "$TMP"/*

CROP="crop=848:354:0:62"
GRADE="hqdn3d=1.2:1.2:3:3,eq=contrast=1.04:saturation=1.05:gamma=0.99,colorbalance=rs=0.008:bs=-0.012:rh=0.012:bh=-0.010,unsharp=5:5:0.45:5:5:0"

# video  start  duration  (shots verified frame-by-frame: no text overlays)
SHOTS=(
  "2 36.10 2.00"   # habanero chillies & pineapple
  "2 14.00 2.40"   # hands working the masa
  "2 34.20 1.70"   # tortillas on the griddle
  "2 49.60 2.50"   # tortillas laid out, knife
  "2 53.00 1.20"   # meat placed on tortilla
  "1 19.50 2.30"   # chef finishing a dish
  "1 15.20 1.60"   # avocado being placed
  "2 60.80 1.80"   # plate presented
  "2 62.80 2.50"   # tacos close-up, flower and lime
)

i=0
for s in "${SHOTS[@]}"; do
  read -r v ss du <<<"$s"
  src="$IN/2026_05_Video-$v.mp4"
  n=$(printf %02d $i)
  # pass 1: analyse motion
  ffmpeg -v error -y -ss "$ss" -t "$du" -i "$src" -vf "$CROP,vidstabdetect=shakiness=4:accuracy=15:result=$TMP/$n.trf" -f null -
  # pass 2: smooth + grade (intermediate, near-lossless)
  ffmpeg -v error -y -ss "$ss" -t "$du" -i "$src" -an \
    -vf "$CROP,vidstabtransform=input=$TMP/$n.trf:smoothing=8:optzoom=0:crop=keep,$GRADE,fps=25,format=yuv420p" \
    -c:v libx264 -crf 10 -preset veryfast "$TMP/$n.mp4"
  # unprocessed reference of the same shot for before/after frames
  ffmpeg -v error -y -ss "$ss" -t "$du" -i "$src" -an -vf "$CROP,fps=25,format=yuv420p" -c:v libx264 -crf 10 -preset veryfast "$TMP/raw-$n.mp4"
  echo "file '$TMP/$n.mp4'" >> "$TMP/list.txt"
  echo "file '$TMP/raw-$n.mp4'" >> "$TMP/list-raw.txt"
  i=$((i+1))
done

ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy "$TMP/joined.mp4"
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list-raw.txt" -c copy "$TMP/joined-raw.mp4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$TMP/joined.mp4")
FO=$(python3 -c "print(round($D-0.6,2))")
FADE="fade=t=in:st=0:d=0.6,fade=t=out:st=$FO:d=0.6"

# Deliverables (silent)
ffmpeg -v error -y -i "$TMP/joined.mp4" -an -vf "$FADE" -c:v libsvtav1 -crf 38 -preset 6 -pix_fmt yuv420p -movflags +faststart "$OUT/hero-848.av1.mp4"
ffmpeg -v error -y -i "$TMP/joined.mp4" -an -vf "$FADE" -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -deadline good -cpu-used 2 -pix_fmt yuv420p "$OUT/hero-848.webm"
ffmpeg -v error -y -i "$TMP/joined.mp4" -an -vf "$FADE" -c:v libx264 -crf 22 -preset slow -profile:v high -pix_fmt yuv420p -movflags +faststart "$OUT/hero-848.mp4"
ffmpeg -v error -y -i "$TMP/joined.mp4" -an -vf "$FADE,scale=640:-2" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -movflags +faststart "$OUT/hero-640.mp4"

# Poster frame (tacos close-up) -> AVIF/WebP/JPG via Pillow
ffmpeg -v error -y -ss 16.6 -i "$TMP/joined.mp4" -frames:v 1 "$TMP/poster.png"
python3 -I - "$TMP/poster.png" "$OUT" <<'PY'
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); out = sys.argv[2]
im.save(f"{out}/hero-poster-848.avif", quality=60, speed=4)
im.save(f"{out}/hero-poster-848.webp", quality=82, method=6)
im.save(f"{out}/hero-poster-848.jpg", quality=85, optimize=True, progressive=True)
PY

# Before/after frames at identical timestamps
for t in 1.0 6.0 10.8 13.3 16.6; do
  ffmpeg -v error -y -ss "$t" -i "$TMP/joined-raw.mp4" -frames:v 1 "$TMP/b-$t.png"
  ffmpeg -v error -y -ss "$t" -i "$TMP/joined.mp4" -frames:v 1 "$TMP/a-$t.png"
  ffmpeg -v error -y -i "$TMP/b-$t.png" -i "$TMP/a-$t.png" -filter_complex \
    "[0]drawtext=text='ORIGINAL':x=10:y=10:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7[b];[1]drawtext=text='PROCESSED':x=10:y=10:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.7[a];[b][a]hstack" \
    "$CMP/video-frame-$t-before-after.jpg"
done

ls -la "$OUT"
for f in "$OUT"/*.mp4 "$OUT"/*.webm; do
  echo "$(basename "$f"): $(ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of compact=p=0:nk=1 "$f" | tr '\n' ' ')"
done
