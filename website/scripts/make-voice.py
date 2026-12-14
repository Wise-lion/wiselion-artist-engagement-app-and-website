"""Records the Bard's answers with Kokoro (free, runs on this Mac). Run from website/
after editing an answer:  MODEL_DIR=<folder> <venv>/bin/python scripts/make-voice.py
Needs: pip install kokoro-onnx soundfile; kokoro-v1.0.onnx and voices-v1.0.bin from
github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0). macOS (afconvert)."""
import json, os, pathlib, re, subprocess, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

def pronounce(t):
    # Owner: the name is said "Wize Lie-on", two words.
    t = re.sub(r'(?i)\bwise-?lion\b', 'Wise Lion', t.replace('Wiselionlikeking', 'Wise Lion like king').replace('wiselion75', 'wise lion seventy five'))
    t = t.replace('-Like-King', ' Like King')
    for a, b in [('wlikeking@gmail.com', 'w like king at gmail dot com'), ('@', 'at '),
                 ('$wise', 'dollar sign, wise'), ('4XL', '4 X L'), ('5XL', '5 X L'),
                 ('XS', 'extra small'), (' oz', ' ounce'), ('US delivery', 'U.S. delivery')]:
        t = t.replace(a, b)
    t = re.sub(r'\$(\d+)', r'\1 dollars', t)
    return re.sub(r'\b(BURNING|LEVIATHAN|STONE|CUB)\b', lambda m: m[0].capitalize(), t)

out = pathlib.Path('public/voice'); out.mkdir(exist_ok=True)
lines = json.loads(subprocess.check_output(['node', 'scripts/voice-texts.mjs']))
m = pathlib.Path(os.environ['MODEL_DIR'])
k = Kokoro(str(m / 'kokoro-v1.0.onnx'), str(m / 'voices-v1.0.bin'))
made = 0
with tempfile.TemporaryDirectory() as tmp:
    for line in lines:
        target = out / line['file']
        if target.exists():
            continue
        audio, rate = k.create(pronounce(line['text']), voice='bm_george', speed=0.95, lang='en-gb')
        wav = os.path.join(tmp, 'a.wav'); sf.write(wav, audio, rate)
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '48000', wav, str(target)], check=True)
        made += 1
stale = {p.name for p in out.glob('*.m4a')} - {l['file'] for l in lines}
for name in stale:
    (out / name).unlink()
print(f'{made} recorded, {len(stale)} old removed, {len(lines)} lines')
