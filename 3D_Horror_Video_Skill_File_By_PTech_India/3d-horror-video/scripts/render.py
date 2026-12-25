#!/usr/bin/env python3
"""render.py PROJECT [--preview] [--budget 270]
--preview : one still per line + preview.jpg contact sheet.
otherwise : renders in resumable chunks; run again until it prints DONE -> PROJECT/final.mp4"""
import sys, json, base64, hashlib, io, os, subprocess, pathlib, time, wave, argparse, numpy as np
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--preview', action='store_true'); ap.add_argument('--budget', type=float, default=270)
A = ap.parse_args(); P = pathlib.Path(A.project); K = pathlib.Path(__file__).resolve().parent.parent; T0 = time.time()
story = json.loads((P/'story.json').read_text(encoding='utf-8')); N = len(story['shots']); fps = story.setdefault('fps', 24)
if story.get('size') not in ('shorts','youtube'): sys.exit('story.json needs "size": "shorts" or "youtube"')
Q = story.get('quality','hd')   # hd: 1080p file, 3D drawn at 2/3 and upscaled | fast: 720p draft | max: native 1080p (3x slower)
W, H = (1080,1920) if Q != 'fast' else (720,1280)
if story['size'] == 'youtube': W, H = H, W
SCALE = {'hd':.667, 'fast':.75, 'max':1.0}[Q]
if (P/'times.json').exists(): times = json.loads((P/'times.json').read_text())
elif A.preview:
    times = {'duration': N*2.5, 'lines': [[i*2.5, i*2.5+2.3] for i in range(N)], 'env': [0.6 if n % 8 < 5 else 0 for n in range(int(N*2.5*fps))]}
else: sys.exit('Run align.py first (needs the voice audio).')
if len(times['lines']) != N: sys.exit('story.json changed: run align.py again.')
ENGINE = ['assets/three.min.js','engine/chars.js','engine/sets.js','engine/main.js']
def font(fam, f): return f"@font-face{{font-family:{fam};src:url(data:font/woff2;base64,{base64.b64encode((K/'assets'/f).read_bytes()).decode()})}}"
HTML = '<meta charset=utf-8><style>' + font('O','oswald-latin-700-normal.woff2') + font('N','noto-sans-devanagari-devanagari-800-normal.woff2') + '</style><body></body>'
def open_page(p):
    args = [] if os.environ.get('GPU') else ['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
    b = p.chromium.launch(args=args); pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.set_content(HTML)
    for f in ENGINE: pg.add_script_tag(path=str(K/f))
    if errs: sys.exit('Engine error: ' + errs[0])
    pg.evaluate('d => init(d)', {'story': story, 'times': times, 'W': W, 'H': H, 'fps': fps, 'scale': SCALE}); return b, pg
grab = lambda pg, n: base64.b64decode(pg.evaluate('n => frame(n)', n).split(',')[1])
total = int(np.ceil(times['duration']*fps))

if A.preview:
    from PIL import Image, ImageDraw
    (P/'preview').mkdir(exist_ok=True); thumbs = []
    with sync_playwright() as p:
        b, pg = open_page(p)
        for i, (a, z) in enumerate(times['lines']):
            data = grab(pg, min(total-1, int((a+(z-a)*.6)*fps))); (P/'preview'/f'{i+1:03d}.jpg').write_bytes(data)
            im = Image.open(io.BytesIO(data)); im.thumbnail((480,480)); d = ImageDraw.Draw(im); d.rectangle([0,0,44,24], fill='black'); d.text((8,6), str(i+1), fill='yellow'); thumbs.append(im)
        b.close()
    cols = 5 if story['size']=='shorts' else 3; tw, th = thumbs[0].size
    for s in range(0, len(thumbs), cols*3):
        g = thumbs[s:s+cols*3]; sheet = Image.new('RGB', (cols*tw, ((len(g)+cols-1)//cols)*th), 'white')
        for k, im in enumerate(g): sheet.paste(im, ((k%cols)*tw, (k//cols)*th))
        name = P/('preview.jpg' if s == 0 else f'preview_{s//(cols*3)+1}.jpg'); sheet.save(name); print('LOOK AT', name)
    sys.exit(0)

key = hashlib.md5(json.dumps([story, times], sort_keys=True).encode() + b''.join((K/f).read_bytes() for f in ENGINE[1:])).hexdigest()[:8]
parts = P/'parts'/key; parts.mkdir(parents=True, exist_ok=True); CH = 48
chunks = list(range(0, total, CH)); todo = [c for c in chunks if not (parts/f'{c:06d}.mp4').exists()]
if todo:
    with sync_playwright() as p:
        b, pg = open_page(p); last = 0
        for k, c in enumerate(todo):
            if k and time.time()-T0 + last*1.2 > A.budget: break
            t = time.time(); tmp = parts/'tmp.mp4'
            ff = subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(fps),'-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',str(tmp)], stdin=subprocess.PIPE)
            for n in range(c, min(c+CH, total)): ff.stdin.write(grab(pg, n))
            ff.stdin.close(); assert ff.wait() == 0; tmp.rename(parts/f'{c:06d}.mp4'); last = time.time()-t
        b.close()
done = sum((parts/f'{c:06d}.mp4').exists() for c in chunks)
if done < len(chunks):
    spent = time.time()-T0; print(f'INCOMPLETE {done}/{len(chunks)} chunks. Run the same command again to continue.'); sys.exit(0)

# ---------- sound ----------
SR = 48000; L = int(times['duration']*SR); t = np.arange(L)/SR; rng = np.random.default_rng(3); amb = np.zeros(L)
kind = story.get('ambience', 'horror')
def put(sig, at):
    i = int(at*SR); j = min(L, i+len(sig))
    if j > i >= 0: amb[i:j] += sig[:j-i]
def tone(f, d, decay): x = np.arange(int(d*SR))/SR; return np.sin(2*np.pi*f*x)*np.exp(-x*decay)*np.minimum(1, x*200)
def noise(n, smooth): return np.convolve(rng.standard_normal(n), np.ones(smooth)/smooth, 'same')
if kind == 'horror':
    amb += (np.sin(2*np.pi*55*t)+np.sin(2*np.pi*58.3*t)+.5*np.sin(2*np.pi*82.4*t))*.016*(1+.4*np.sin(2*np.pi*.11*t)) + noise(L,160)*.12*(1+np.sin(2*np.pi*.07*t))*.5
elif kind == 'village':
    night = story.get('mood') in ('night','blue','diya'); amb += noise(L,60)*.02
    for at in np.arange(.5, times['duration'], 1.1 if night else 2.3):
        if night:
            for k in range(5): put(tone(4300,.04,30)*.02, at+k*.07)
        else:
            x = np.arange(int(.14*SR))/SR; put(np.sin(2*np.pi*(2600*x+5000*x*x))*np.sin(np.pi*x/.14)*.04, at+rng.random())
elif kind == 'comedy':
    notes = [392,440,523,587,659,523,440,587]
    for k, at in enumerate(np.arange(0, times['duration'], .32)): put(tone(notes[(k*3)%8],.3,11)*.045, at)
for i, s in enumerate(story['shots']):
    fx = s.get('sfx'); at = max(0, (times['lines'][i-1][1] if i else 0))
    if fx == 'sting': put(sum(tone(f,1.4,2.6) for f in (311,329,466,622))*.07, at)
    elif fx == 'thud': x = np.arange(int(.6*SR))/SR; put(np.sin(2*np.pi*(90*x-55*x*x))*np.exp(-x*7)*.5, at)
    elif fx == 'payal':
        for k in range(10): put(tone(3100+rng.random()*1800,.25,18)*.05, at+k*.09+rng.random()*.03)
    elif fx == 'whoosh': n = int(.8*SR); put(noise(n,30)*np.sin(np.pi*np.arange(n)/n)**2*.6, at)
    elif fx == 'boing': x = np.arange(int(.5*SR))/SR; put(np.sin(2*np.pi*(220*x+260*x*x+np.sin(2*np.pi*14*x)*.6))*np.exp(-x*5)*.18, at)
    elif fx == 'heartbeat':
        for k in (0,.22,.9,1.12): x = np.arange(int(.18*SR))/SR; put(np.sin(2*np.pi*58*x)*np.exp(-x*22)*.35, at+k)
fade = np.minimum(1, np.minimum(t/.5, (times['duration']-t)/.8)); amb = np.clip(amb*fade, -1, 1)
with wave.open(str(P/'ambience.wav'),'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((amb*32767).astype('<i2').tobytes())
(parts/'list.txt').write_text(''.join(f"file '{c:06d}.mp4'\n" for c in chunks))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(parts/'list.txt'),'-c','copy',str(P/'video.mp4')], check=True)
cmd = ['ffmpeg','-v','error','-y','-i',str(P/'video.mp4'),'-i',str(P/'voice.wav'),'-i',str(P/'ambience.wav')]; mix = '[1:a]aformat=channel_layouts=stereo[v];[2:a]aformat=channel_layouts=stereo[a];'; labels = '[v][a]'; n = 2
if story.get('music'):
    cmd += ['-stream_loop','-1','-i',str(P/story['music'])]; mix += f"[3:a]volume={story.get('music_volume',.12)},aformat=channel_layouts=stereo[m];"; labels += '[m]'; n = 3
cmd += ['-filter_complex', mix+f'{labels}amix=inputs={n}:duration=longest:normalize=0,alimiter=limit=0.95[out]','-map','0:v','-map','[out]','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(times['duration']),'-movflags','+faststart',str(P/'final.mp4')]
subprocess.run(cmd, check=True)
print('DONE', P/'final.mp4', f'{W}x{H}', f'{times["duration"]:.1f}s')
