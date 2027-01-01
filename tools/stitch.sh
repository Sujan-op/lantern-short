#!/bin/bash
# Join the rendered parts, mix voice + sound bed at -14 LUFS, make a contact sheet.
set -e
D="$1"; P=public/${VIDEO:-05_forever_it}; mkdir -p out
ls "$D"/part_*.mp4 | sort | sed "s|^|file '$PWD/|;s|$|'|" > out/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/silent.mp4
if [ -f $P/voice.wav ]; then IN=(-i $P/bed.wav -i $P/voice.wav); MIX="[1:a][2:a]amix=inputs=2:normalize=0:duration=longest,"; else IN=(-i $P/bed.wav); MIX="[1:a]"; fi
ffmpeg -v error -y -i out/silent.mp4 "${IN[@]}" -filter_complex "${MIX}loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/forever_it.mp4
SEC=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/forever_it.mp4)
ROWS=$(python3 -c "import math; print(max(1, math.ceil($SEC / 3 / 6)))")
ffmpeg -v error -y -i out/forever_it.mp4 -vf "fps=1/3,scale=270:-1,tile=6x$ROWS" -frames:v 1 -update 1 out/contact_sheet.jpg
rm out/silent.mp4 out/list.txt
