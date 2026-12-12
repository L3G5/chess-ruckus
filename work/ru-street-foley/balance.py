"""Measure both passes of the listening reel with the same 50ms windows."""
from pathlib import Path
import numpy as np
from scipy.io.wavfile import read

folder = Path(__file__).parent
sr, pcm = read(folder / "preview.wav")
source = pcm.astype(float)/(32768*2.5)

def db(x):
    return 20 * np.log10(max(x, 1e-9))

def rms(data):
    return np.sqrt(np.mean(data * data))

for item in (folder / "preview.log").read_text().splitlines()[:-1]:
    at, scene, track, *_ = item.split()
    begin = round(float(at) * sr)
    count = round((2.3 if track == "mime" else 3.6) * sr)
    clip = source[begin:begin + count]
    scale = " .,-~=+*#%@"
    bars = []
    energy = []
    for window in np.split(clip, round(count / sr * 20)):
        value = db(rms(window))
        bars.append(scale[min(len(scale)-1,max(0,round((value+58)/4)))])
        energy.append(value)
    middle = count//2
    first, reply = [db(rms(a)) for a in (clip[:middle],clip[middle:])]
    print(f"{scene:12} {track} |{''.join(bars)}| {first:5.1f} {reply:5.1f} max {max(energy):5.1f}")
