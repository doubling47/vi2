#!/usr/bin/env python3
"""align.py PROJECT AUDIO [AUDIO ...]  ->  PROJECT/voice.wav + PROJECT/times.json
One long file: script lines are matched to the pauses in it. One file per line (in order): exact timing."""
import sys, json, subprocess, pathlib, numpy as np
P = pathlib.Path(sys.argv[1]); files = sys.argv[2:]
story = json.loads((P/'story.json').read_text(encoding='utf-8')); shots = story['shots']
N, SR, HOP, fps = len(shots), 16000, 160, story.get('fps', 24)
def decode(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
def energy(x):
    x = np.pad(x, (0, 400)); return np.array([np.sqrt(np.mean(x[i:i+400]**2)) for i in range(0, len(x)-400, HOP)])
def speech_mask(e):
    thr = max(np.percentile(e,95)*0.08, min(np.percentile(e,5)*2.5, np.percentile(e,95)*0.25)); m = e > thr
    i = 0
    while i < len(m):                                   # close tiny gaps inside words
        if not m[i]:
            j = i
            while j < len(m) and not m[j]: j += 1
            if i and j < len(m) and j-i < 8: m[i:j] = True
            i = j
        else: i += 1
    return m
per_line = len(files) == N and N > 1
if per_line:
    parts, lines, t = [], [], 0.0
    for f in files:
        x = decode(f); m = speech_mask(energy(x)); idx = np.flatnonzero(m)
        x = x[max(0, idx[0]*HOP-800): idx[-1]*HOP+1600]
        lines.append([t+0.05, t+len(x)/SR-0.05]); parts += [x, np.zeros(int(.28*SR), np.float32)]; t += len(x)/SR + .28
    audio = np.concatenate(parts); real = [True]*N
else:
    audio = np.concatenate([decode(f) for f in files]); m = speech_mask(energy(audio)); idx = np.flatnonzero(m)
    first, last = idx[0], idx[-1]+1; cum = np.concatenate([[0], np.cumsum(m)])*HOP/SR
    cand = [(first, first, 0.0, 0.0)]                   # (end of previous, start of next, penalty, pause)
    i = first
    while i < last:
        if not m[i]:
            j = i
            while not m[j]: j += 1
            if j-i >= 12: cand.append((i, j, -1.5*min((j-i)*HOP/SR, .8), (j-i)*HOP/SR))
            i = j
        else: i += 1
    cand += [(k, k, 1.5, 0.0) for k in range(first+25, last-10, 25) if m[k]]
    cand.append((last, last, 0.0, 9)); cand.sort()
    E = cum[[c[0] for c in cand]]; S = cum[[c[1] for c in cand]]; pen = np.array([c[2] for c in cand]); M = len(cand)
    w = np.array([max(len(s.get('text','').replace(' ','')), 3) for s in shots], float); exp = (cum[last]-cum[first])*w/w.sum()
    D = np.full(M, np.inf); D[0] = 0; back = []
    for k in range(N):
        act = E[None,:] - S[:,None]
        C = D[:,None] + ((act-exp[k])/(exp[k]+.4))**2*3 + pen[None,:]
        C[np.tril_indices(M)] = np.inf; C[act < .15] = np.inf
        back.append(C.argmin(0)); D = C.min(0)
    j = M-1; path = [j]
    if not np.isfinite(D[j]): sys.exit('Audio is too short for this script. Check that the file matches the lines.')
    for k in range(N-1, -1, -1): j = back[k][j]; path.append(j)
    path = path[::-1]
    lines = [[cand[path[k]][1]*HOP/SR, cand[path[k+1]][0]*HOP/SR] for k in range(N)]
    real = [cand[path[k+1]][3] > 0 for k in range(N)]
for i, s in enumerate(shots):                            # manual fixes: "start" / "end" in a shot
    if 'start' in s:
        lines[i][0] = s['start']
        if i: lines[i-1][1] = min(lines[i-1][1], s['start'])
    if 'end' in s: lines[i][1] = s['end']
duration = len(audio)/SR + 0.6
e = energy(audio); ref = np.percentile(e[speech_mask(e)], 90)
env = []
for n in range(int(np.ceil(duration*fps))):
    c = int(n/fps*SR/HOP); v = float(e[c:c+4].mean()/ref) if c < len(e) else 0.0
    env.append(round(min(1, v), 2) if v > .14 else 0)
(P/'times.json').write_text(json.dumps({'duration': duration, 'lines': [[round(a,3), round(b,3)] for a,b in lines], 'env': env}))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','48000',str(P/'voice.wav')], input=audio.astype(np.float32).tobytes(), check=True) if per_line or len(files) > 1 else \
    subprocess.run(['ffmpeg','-v','error','-y','-i',files[0],'-ar','48000','-ac','2',str(P/'voice.wav')], check=True)
rate = [len(s.get('text',''))/max(.1, b-a) for s,(a,b) in zip(shots, lines)]; med = float(np.median(rate))
print(f'{duration:.1f}s, {N} lines, mode: {"one file per line" if per_line else "pause matching"}')
for i,(s,(a,b)) in enumerate(zip(shots, lines)):
    flag = '  <-- CHECK' if (rate[i] > med*1.7 or rate[i] < med*.55 or not real[i]) else ''
    print(f'{i+1:3d} {a:7.2f}-{b:7.2f}  {s.get("text","")}{flag}')
