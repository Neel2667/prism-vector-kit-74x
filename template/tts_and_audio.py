import sys, os, json, re, hashlib, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, resample_poly
from kokoro_onnx import Kokoro

DIR = os.getcwd()
WORK = os.path.join(DIR, 'work')
CACHE = os.path.join(WORK, 'tts_cache')
os.makedirs(CACHE, exist_ok=True)
FF = os.environ.get('FFMPEG_BIN', 'ffmpeg')
NODE = os.environ.get('NODE_BIN', 'node')
KOKO_DIR = os.environ.get('KOKORO_DIR', os.path.join(DIR, 'kokoro'))
KOKO = Kokoro(os.path.join(KOKO_DIR, 'kokoro.onnx'), os.path.join(KOKO_DIR, 'voices.bin'))

SR = 48000

def synth_cue(text, voice='af_heart', speed=1.0):
    h = hashlib.md5(f'{voice}|{speed}|{text}'.encode()).hexdigest()
    fp = os.path.join(CACHE, f'{h}.npy')
    if os.path.exists(fp):
        return np.load(fp)
    a, sr = KOKO.create(text, voice=voice, speed=speed, lang='en-us')
    a = a.astype(np.float32)
    idx = np.where(np.abs(a) > 0.004)[0]
    if len(idx):
        a = a[max(0, idx[0] - int(0.015 * sr)):min(len(a), idx[-1] + int(0.04 * sr))]
    a = resample_poly(a, 2, 1).astype(np.float32)
    np.save(fp, a)
    return a

def gen_voice(kind, speed=1.0):
    m = json.load(open(os.path.join(WORK, f'manifest_{kind}.json')))
    voice = m.get('voice', 'af_heart')
    clips, durs = [], []
    for c in m['cues']:
        a = synth_cue(c['voice'], voice=voice, speed=speed)
        clips.append(a); durs.append(float(len(a) / SR))
    json.dump(durs, open(os.path.join(WORK, f'{kind}_durs.json'), 'w'))
    return clips, durs

rs = np.random.RandomState(42)
def mf(m): return 440.0 * (2.0 ** ((m - 69) / 12.0))

def add(buf, t0, x, g=1.0):
    i = int(round(t0 * SR))
    if i >= len(buf) or len(x) == 0: return
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * g

def tone(buf, f, when, dur, kind, vol, a=0.01, rel=None, slide=None, lp=None):
    if dur <= 0: return
    n = max(1, int(round((dur + 0.02) * SR)))
    t = np.arange(n, dtype=np.float32) / SR
    if slide is not None:
        f_end = max(20.0, float(slide))
        ratio = f_end / max(1e-6, float(f))
        phase = 2.0 * np.pi * f * dur / np.log(ratio) * (np.exp(np.log(ratio) * np.minimum(t, dur) / dur) - 1.0) if abs(ratio - 1.0) > 1e-4 else 2.0 * np.pi * f * t
    else:
        phase = 2.0 * np.pi * f * t
    y = np.sin(phase) if kind == 'sine' else (2.0 * np.abs(2.0 * ((phase / (2.0 * np.pi)) % 1.0) - 1.0) - 1.0 if kind == 'triangle' else 2.0 * ((phase / (2.0 * np.pi)) % 1.0) - 1.0)
    if lp is not None and lp < SR * 0.45:
        b, aa = butter(1, float(lp) / (SR / 2.0)); y = lfilter(b, aa, y)
    r_dur = min(dur, rel if rel is not None else dur)
    env = np.ones(n, dtype=np.float32); na = min(n, max(1, int(a * SR)))
    env[:na] = np.linspace(0.0, 1.0, na, dtype=np.float32)
    nr_start, nr_end = max(0, int((dur - r_dur) * SR)), min(n, int(dur * SR))
    if nr_end > nr_start: env[nr_start:nr_end] *= np.linspace(1.0, 0.0, nr_end - nr_start, dtype=np.float32)
    env[nr_end:] = 0.0
    add(buf, when, y.astype(np.float32) * env * vol)

def nz(buf, when, dur, ftype, f0, f1, vol, q=1.0, swell=False):
    n = max(1, int(round(dur * SR))); t = np.arange(n, dtype=np.float32) / SR; x = rs.randn(n).astype(np.float32)
    fc = float(np.clip(np.sqrt(f0 * f1), 40.0, SR * 0.44))
    if ftype == 'bandpass':
        b, a = butter(2, [max(30.0, min(f0, f1) * 0.7) / (SR / 2.0), min(SR * 0.45, max(f0, f1) * 0.95) / (SR / 2.0)], btype='band')
    elif ftype == 'highpass':
        b, a = butter(2, min(SR * 0.45, f0) / (SR / 2.0), btype='high')
    else:
        b, a = butter(2, fc / (SR / 2.0), btype='low')
    y = lfilter(b, a, x).astype(np.float32)
    env = np.sin(np.pi * np.clip(t / dur, 0.0, 1.0)).astype(np.float32) if swell else np.exp(-t * (6.0 / max(0.05, dur))).astype(np.float32)
    add(buf, when, y * env * vol)

def sfx(buf, name, when, v=1.0):
    v = v * 0.08
    if name == 'whoosh': nz(buf, when, 0.45, 'bandpass', 220, 1400, v * 0.7, q=1.2, swell=True)
    elif name == 'click': tone(buf, 1150, when, 0.025, 'sine', v * 0.55, a=0.002); tone(buf, 780, when + 0.025, 0.025, 'sine', v * 0.4, a=0.002)
    elif name == 'pop': tone(buf, 580, when, 0.10, 'sine', v * 0.9, a=0.003, slide=180)
    elif name == 'hit': tone(buf, 95, when, 0.42, 'sine', v * 1.9, a=0.005, slide=36); nz(buf, when, 0.18, 'lowpass', 320, 90, v * 0.6)
    elif name == 'tone': tone(buf, 660, when, 0.8, 'sine', v * 0.7, a=0.015); tone(buf, 990, when, 0.65, 'sine', v * 0.3, a=0.02)
    elif name == 'tick': tone(buf, 1100, when, 0.028, 'sine', v * 0.45, a=0.002)
    elif name == 'riser': nz(buf, when, 1.0, 'bandpass', 180, 1400, v * 0.55, q=2.0, swell=True)
    elif name == 'crack': nz(buf, when, 0.14, 'bandpass', 900, 2400, v * 0.7); tone(buf, 130, when, 0.18, 'triangle', v * 0.7, a=0.002, slide=55, lp=420)
    elif name == 'creak': tone(buf, 82, when, 0.65, 'sine', v * 0.65, a=0.12, rel=0.35, slide=64); nz(buf, when, 0.55, 'bandpass', 140, 380, v * 0.35, swell=True)
    elif name == 'hiss': nz(buf, when, 0.48, 'bandpass', 420, 1500, v * 0.45, swell=True)

MOODBPM = {'curious': 92.0, 'tension': 84.0, 'payoff': 98.0}
def music_step(mus, sfx_buf, mood, step, when, sd):
    bar, s, ci = step // 16, step % 16, (step // 16) % 4
    if mood == 'curious':
        ch = [(45, [0, 3, 7]), (41, [0, 4, 7]), (48, [0, 4, 7]), (43, [0, 4, 7])][ci]
        if s == 0:
            for iv in ch[1]: tone(mus, mf(ch[0] + 12 + iv), when, sd * 16, 'triangle', 0.045, a=0.7, rel=1.4, lp=720)
            tone(mus, mf(ch[0]), when, sd * 4.5, 'sine', 0.15, a=0.03)
        if s == 8: tone(mus, mf(ch[0]), when, sd * 3.5, 'sine', 0.11, a=0.03)
        if s % 4 == 0: tone(mus, mf(ch[0] + 24 + ch[1][(s // 4) % 3]), when, sd * 3.0, 'sine', 0.04, a=0.015, rel=sd * 2.2)
    elif mood == 'tension':
        if s == 0: tone(mus, mf(40), when, sd * 16, 'triangle', 0.055, a=1.0, rel=1.8, lp=220); tone(mus, mf(47), when, sd * 16, 'sine', 0.04, a=1.2, rel=1.8)
        if s in (0, 8): tone(mus, 55.0, when, 0.42, 'sine', 0.16, a=0.015, slide=36)
        if s == 10 and bar % 2 == 1: tone(mus, mf(72 if bar % 4 == 1 else 71), when, sd * 5, 'sine', 0.032, a=0.03)
    else:
        ch = [(48, [0, 4, 7]), (43, [0, 4, 7]), (45, [0, 3, 7]), (41, [0, 4, 7])][ci]
        if s == 0:
            for iv in ch[1]: tone(mus, mf(ch[0] + 12 + iv), when, sd * 16, 'triangle', 0.05, a=0.6, rel=1.5, lp=860)
            tone(mus, mf(ch[0]), when, sd * 4.5, 'sine', 0.16, a=0.03)
        if s == 8: tone(mus, mf(ch[0]), when, sd * 3.5, 'sine', 0.12, a=0.03)
        if s % 4 == 2: tone(mus, mf(ch[0] + 24 + ch[1][(s // 4) % 3]), when, sd * 4.5, 'sine', 0.042, a=0.012)

def process_voice(voice):
    """Broadcast voice conditioning: highpass sub-mud, 2.8:1 leveling + peak ceiling before mixing."""
    raw_v = os.path.join(WORK, '_voice_raw.wav'); cln_v = os.path.join(WORK, '_voice_clean.wav')
    sf.write(raw_v, voice, SR, subtype='PCM_24')
    af = 'highpass=f=75,equalizer=f=220:width_type=q:width=1.2:g=-1.5,equalizer=f=3000:width_type=q:width=1.4:g=1.8,acompressor=threshold=-20dB:ratio=2.8:attack=6:release=110:makeup=3.5dB,alimiter=limit=-1.8dB'
    r = subprocess.run([FF, '-hide_banner', '-y', '-i', raw_v, '-af', af, cln_v], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr[-400:]
    out, _ = sf.read(cln_v, dtype='float32')
    if len(out) < len(voice): out = np.pad(out, (0, len(voice) - len(out)))
    return out[:len(voice)]

def build_audio(kind, clips):
    m = json.load(open(os.path.join(WORK, f'manifest_{kind}_timed.json')))
    T = float(m['total']); N = int(round(T * SR))
    voice, mus, sfx_buf = np.zeros(N, np.float32), np.zeros(N, np.float32), np.zeros(N, np.float32)
    for c, a in zip(m['cues'], clips): add(voice, c['voiceStart'], a, 1.0)
    voice = process_voice(voice)
    cues = m['cues']
    def mood_at(tl):
        best = cues[0]
        for c in cues:
            if c['start'] <= tl: best = c
            else: break
        return best.get('mood') or 'curious'
    next_tl, step_idx, cur_mood = 0.0, 0, None
    while next_tl < T - 0.05:
        md = mood_at(next_tl)
        if md != cur_mood: cur_mood = md; step_idx = 0
        bpm = (5760.0 / T) if kind == 'short' else MOODBPM[md]
        sd = 60.0 / bpm / 4.0
        music_step(mus, sfx_buf, md, step_idx, next_tl, sd)
        next_tl += sd; step_idx += 1
    duck = np.ones(N, dtype=np.float32)
    drop = np.ones(N, dtype=np.float32)
    for c, a in zip(cues, clips):
        duck[max(0, int((c['voiceStart'] - 0.06) * SR)):min(N, int((c['voiceStart'] + len(a) / SR + 0.06) * SR))] = 0.16
    b_d, a_d = butter(1, 5.0 / (SR / 2.0))
    duck = np.clip(lfilter(b_d, a_d, duck), 0.16, 1.0).astype(np.float32)
    for c in cues:
        if (c.get('sfx') in ('crack', 'hit') and c.get('beat', 0) >= 0.25) or c.get('twist'):
            i1 = min(N, int((c['voiceStart'] + 0.02) * SR)); i0 = max(0, i1 - int(0.42 * SR))
            if i1 > i0: drop[i0:i1] = np.minimum(drop[i0:i1], np.linspace(1.0, 0.0, i1 - i0, dtype=np.float32))
            sfx(sfx_buf, 'riser', max(0.0, c['voiceStart'] - 1.15), 0.35)
    b_amb, a_amb = butter(2, [60.0 / (SR / 2.0), 260.0 / (SR / 2.0)], btype='band')
    amb = lfilter(b_amb, a_amb, rs.randn(N).astype(np.float32)).astype(np.float32) * 0.0022
    seen_scenes = set()
    for c in cues:
        if c['scene'] not in seen_scenes:
            seen_scenes.add(c['scene'])
            if c['start'] > 0.4: sfx(sfx_buf, 'whoosh', max(0.0, c['start'] - 0.15), 0.45)
        if c.get('sfx'): sfx(sfx_buf, c['sfx'], max(0.0, c['voiceStart'] - 0.06), 0.75)
    if kind == 'long' and T > 270.5: sfx(sfx_buf, 'pop', 270.25, 0.6)
    amb_duck = 0.25 + 0.75 * duck
    sfx_duck = 0.45 + 0.55 * duck
    mix = voice * 1.0 + (mus * 0.26 * duck * drop) + (amb * amb_duck * drop) + (sfx_buf * 0.45 * sfx_duck)
    mx = np.abs(mix).max()
    if mx > 0.92: mix *= 0.92 / mx
    wav_path = os.path.join(WORK, f'{kind}_mix.wav'); sf.write(wav_path, mix, SR)
    r1 = subprocess.run([FF, '-hide_banner', '-i', wav_path, '-af', 'aresample=48000,loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(re.findall(r'\{[^{}]*\}', r1.stderr, re.S)[-1])
    ln = f"loudnorm=I=-14:TP=-1.0:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true:print_format=summary"
    m4a_path = os.path.join(WORK, f'{kind}_a.m4a')
    r2 = subprocess.run([FF, '-hide_banner', '-y', '-i', wav_path, '-af', f'aresample=48000,{ln}', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', m4a_path], capture_output=True, text=True)
    assert r2.returncode == 0, r2.stderr[-400:]
    print(f'{kind} audio ready -> {m4a_path} (T={T:.2f}s)', flush=True)

if __name__ == '__main__':
    cs, _ = gen_voice('short'); cl, _ = gen_voice('long')
    r = subprocess.run([NODE, os.path.join(DIR, 'template', 'driver.mjs'), 'export_timelines'], capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    build_audio('short', cs); build_audio('long', cl)
