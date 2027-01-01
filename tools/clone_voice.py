#!/usr/bin/env python3
"""Read script.txt in the voice of public/05_forever_it/voice_sample.wav (Chatterbox, free, open source, MIT).
Writes public/05_forever_it/voice_clone.wav. Runs on CPU, so it is slow."""
import os, re
import numpy as np, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS
V = os.environ.get('VIDEO') or '05_forever_it'
P = f'public/{V}'
text = re.sub(r'\[\w+\] ?', '', open(f'src/videos/{V}/script.txt', encoding='utf-8').read())
chunks = []   # (text, pause after in seconds)
for para in re.split(r'\n\s*\n', text.strip()):
    cur = ''
    for s in re.split(r'(?<=[.?!]["”])\s+|(?<=[.?!])\s+', ' '.join(para.split())):
        if cur and len(cur) + len(s) > 160: chunks.append((cur, 0.25)); cur = ''
        cur = f'{cur} {s}'.strip()
    chunks.append((cur, 0.6))
torch.manual_seed(7)
model = ChatterboxTTS.from_pretrained(device='cpu')
model.prepare_conditionals(f'{P}/voice_sample.wav', exaggeration=0.6)
out = []
for i, (t, gap) in enumerate(chunks):
    print(f'{i + 1}/{len(chunks)}: {t}', flush=True)
    w = model.generate(t, exaggeration=0.6, cfg_weight=0.4).squeeze(0).numpy()
    loud = np.nonzero(np.abs(w) > 0.01)[0]   # trim silence at both ends
    if len(loud): w = w[max(0, loud[0] - 1200):loud[-1] + 2400]
    out += [w, np.zeros(int(gap * model.sr), dtype=w.dtype)]
sf.write(f'{P}/voice_clone.wav', np.concatenate(out), model.sr)
