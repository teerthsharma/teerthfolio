#!/usr/bin/env bash
# Encodes baked frames (scripts/film-bake.mjs) for the site. Runs where ffmpeg is: film-encode.sh <frames dir> <out dir> <dock> [home]
#   <dock>.webm  AV1 10-bit, 1080p: what every current browser plays
#   <dock>.mp4   HEVC 10-bit, 720p: Safari without AV1 hardware
#   home         the manifest's `home`, in seconds: a keyframe there makes Skip land at once
set -euo pipefail
in="$1/$3" out="$2/$3" home="${4:-0}"
set -- "$in"/*; ext=${1##*.}
bt709=(-colorspace bt709 -color_primaries bt709 -color_trc bt709)
ffmpeg -v error -y -framerate 24 -i "$in/%05d.$ext" -c:v libaom-av1 -crf "${CRF:-56}" -b:v 0 -cpu-used 3 -lag-in-frames 48 -row-mt 1 -tiles 2x2 -g 240 -force_key_frames "$home" \
  -pix_fmt yuv420p10le "${bt709[@]}" -vf "scale=out_color_matrix=bt709:out_range=tv" "$out.webm" < /dev/null &
av1=$!
ffmpeg -v error -y -framerate 24 -i "$in/%05d.$ext" -c:v libx265 -crf "${CRF265:-35}" -preset slower -x265-params log-level=error:keyint=240 -force_key_frames "$home" -tag:v hvc1 \
  -pix_fmt yuv420p10le -movflags +faststart "${bt709[@]}" -vf "scale=1280:720:flags=lanczos:out_color_matrix=bt709:out_range=tv" "$out.mp4" < /dev/null
wait "$av1"
ls -l "$out.webm" "$out.mp4"
