#!/usr/bin/env python3
"""Make the voice and timing. Order: your own recording voice_raw.(wav|mp3|m4a|ogg), else a clone of voice_sample.wav,
else estimated timing with no voice. VOICE_EFFECT: auto (recording = Roblox trick, clone = as it is) | roblox | none."""
import glob, json, os, subprocess, sys
V = os.environ.get('VIDEO') or '05_forever_it'; SPEED = 1.25
raw = sorted(f for f in glob.glob(f'public/{V}/voice_raw.*') if f.rsplit('.', 1)[1].lower() in ('wav', 'mp3', 'm4a', 'ogg', 'aac', 'flac'))
cmd = [sys.executable, 'tools/make_story.py', V]
if len(raw) > 1: raise SystemExit(f'Keep only one recording, found: {raw}')
effect = os.environ.get('VOICE_EFFECT') or 'auto'
if not raw and os.path.exists(f'public/{V}/voice_sample.wav'):
    subprocess.run([sys.executable, 'tools/clone_voice.py'], check=True)
    raw = [f'public/{V}/voice_clone.wav']
    if effect == 'auto': effect = 'none'
if raw:
    out = f'public/{V}/voice.wav'
    if effect == 'none':
        SPEED = 1.0
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw[0], '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', out], check=True)
    else:
        subprocess.run(['bash', 'src/engine/tools/voice_roblox.sh', raw[0], out], check=True)   # pitch x1.36, speed x1.25
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel('small.en', device='cpu', compute_type='int8').transcribe(raw[0], word_timestamps=True)
    # listen to your natural voice (more accurate), then shrink the times by the speed-up
    words = [{'w': w.word.strip(), 's': w.start / SPEED, 'e': w.end / SPEED} for s in segs for w in s.words]
    json.dump(words, open('words.json', 'w'))
    cmd += ['--voice', out, '--words', 'words.json']
else:
    print('No recording found: using estimated timings.')
subprocess.run(cmd, check=True)
