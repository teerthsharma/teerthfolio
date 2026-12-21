#!/usr/bin/env bash
# Encodes baked frames (scripts/film-bake.mjs) for the site. Runs where ffmpeg is: film-encode.sh <frames dir> <out dir> <dock>
#   <dock>.webm  AV1 10-bit, 1080p: what every current browser plays
#   <dock>.mp4   H.264, 720p: Safari without AV1 hardware
set -euo pipefail
in="$1/$3" out="$2/$3"
ext=$(ls "$in" | head -1); ext=${ext##*.}
ffmpeg -v error -y -framerate 24 -i "$in/%05d.$ext" -c:v libaom-av1 -crf "${CRF:-40}" -b:v 0 -cpu-used 3 -row-mt 1 -tiles 2x2 -g 120 -pix_fmt yuv420p10le \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=out_color_matrix=bt709:out_range=tv" "$out.webm" &
ffmpeg -v error -y -framerate 24 -i "$in/%05d.$ext" -c:v libx264 -crf "${CRF264:-25}" -preset veryslow -tune animation -g 120 -pix_fmt yuv420p -movflags +faststart \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf "scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv" "$out.mp4" &
wait
ls -l "$out.webm" "$out.mp4"
