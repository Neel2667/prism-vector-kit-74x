import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createCanvas, GlobalFonts, loadImage, Path2D } = require('@napi-rs/canvas');

const DIR = process.cwd();
const WORK = path.join(DIR, 'work');
const PUB = path.join(DIR, 'publish');
const FF = process.env.FFMPEG_BIN || 'ffmpeg';

fs.mkdirSync(WORK, { recursive: true });
fs.mkdirSync(PUB, { recursive: true });

// Register portable fonts if provided via env or system paths
for (const [fp, fam] of [
  ['/System/Library/Fonts/Supplemental/Impact.ttf', 'Impact'],
  ['/System/Library/Fonts/Supplemental/Arial Black.ttf', 'Arial Black'],
  ['/System/Library/Fonts/HelveticaNeue.ttc', 'Inter'],
  ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'Inter'],
]) {
  if (fs.existsSync(fp)) GlobalFonts.registerFromPath(fp, fam);
}
if (process.env.FONT_INTER && fs.existsSync(process.env.FONT_INTER)) GlobalFonts.registerFromPath(process.env.FONT_INTER, 'Inter');
if (process.env.FONT_DISPLAY && fs.existsSync(process.env.FONT_DISPLAY)) GlobalFonts.registerFromPath(process.env.FONT_DISPLAY, 'Impact');

const htmlPath = process.env.STUDIO_HTML || path.join(DIR, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const coreSrc = scripts[0];
const scenesSrc = scripts[2] + '\n' + scripts[3] + '\n' + scripts[4] + '\n' + scripts[5];
const pubMatch = scripts[6].split('/* ================= panes ================= */')[0];
const manifestLine = scripts[6].match(/function manifest\(Fm\)\{[^\n]+\}/)[0];

const ctxObj = {
  console, Math, Array, Object, String, Number, Boolean, JSON, Date, RegExp, Error, Promise,
  Map, Set, Float32Array, Uint8Array, Uint8ClampedArray, Path2D,
  document: {
    createElement(tag) {
      if (tag === 'canvas') return createCanvas(10, 10);
      return {};
    },
  },
  URL: { createObjectURL: () => '', revokeObjectURL: () => {} },
  Blob: class Blob { constructor(parts, opts) { this.parts = parts; this.type = opts?.type || ''; } },
};
ctxObj.window = ctxObj;
ctxObj.globalThis = ctxObj;
const context = vm.createContext(ctxObj);

vm.runInContext(`
const fmt = t => { t = Math.max(0, t); return Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0'); };
const fmt2 = t => String(Math.floor(t/60)).padStart(2,'0') + ':' + String(Math.floor(t%60)).padStart(2,'0');
function getChapters(Fm){const out=[];Fm.scenes.forEach(sc=>{if(sc.ch)out.push({t:sc.start,title:sc.ch})});out.forEach((c,i)=>c.end=i<out.length-1?out[i+1].t:Fm.total);return out}
`, context);
vm.runInContext(coreSrc, context);
vm.runInContext(scenesSrc, context);
vm.runInContext(pubMatch, context);
vm.runInContext(manifestLine, context);

// Clean camera/fx/caption overrides: zero sin() wobble, 0.0s hard cuts, stationary grain, crisp caption snap
vm.runInContext(`
function drawFx(g, Fm) {
  if (!Fm.vig) {
    const c = document.createElement('canvas'); c.width = Fm.w; c.height = Fm.h;
    const x = c.getContext('2d'), r = Math.hypot(Fm.w, Fm.h) / 2;
    const gr = x.createRadialGradient(Fm.w / 2, Fm.h / 2, r * 0.45, Fm.w / 2, Fm.h / 2, r);
    gr.addColorStop(0, 'rgba(2,6,23,0)'); gr.addColorStop(1, 'rgba(2,6,23,0.6)');
    x.fillStyle = gr; x.fillRect(0, 0, Fm.w, Fm.h);
    Fm.vig = c;
  }
  g.drawImage(Fm.vig, 0, 0);
  if (!Fm.gp) Fm.gp = g.createPattern(grainC, 'repeat');
  g.save(); g.globalAlpha = 0.45; g.fillStyle = Fm.gp; g.fillRect(0, 0, Fm.w, Fm.h); g.restore();
}
function getCam(Fm, sc, q, tq, s) {
  s.k = 0; s.bt = tq; s.nb = 1;
  let cur = sc.cams[q.cam];
  if (typeof cur === 'function') cur = cur(s);
  let prev = cur;
  if (q.qi > 0) {
    const pq = sc.cues[q.qi - 1];
    let pc = sc.cams[pq.cam];
    if (typeof pc === 'function') pc = pc(s);
    prev = pc;
  }
  const tt = ease(tq / Math.min(0.85, q.dur * 0.45));
  return { x: lerp(prev[0], cur[0], tt), y: lerp(prev[1], cur[1], tt), z: lerp(prev[2], cur[2], tt) };
}
function renderFrame(g, Fm, t, o) {
  o = o || {};
  const W = Fm.w, H = Fm.h;
  t = clamp(t, 0, Fm.total - 0.001);
  const q = cueAt(Fm, t), sc = Fm.scenes[q.si], tq = t - q.start, T = t - sc.start;
  g.fillStyle = C.slate; g.fillRect(0, 0, W, H);
  const s = drawScene(g, Fm, sc, q, tq, T, 1, o, 1);
  if (Fm.loop && t > Fm.total - 0.16) {
    const la = ease((t - (Fm.total - 0.16)) / 0.16), s0 = Fm.scenes[0];
    drawScene(g, Fm, s0, s0.cues[0], 0, 0, la, o);
  }
  s.t = t;
  if (!o.clean) { drawCallouts(g, Fm, sc, q, tq, s); drawCaption(g, Fm, q, tq, s); drawOverlays(g, Fm, t, s); drawFx(g, Fm); }
  return s;
}
`, context);

vm.runInContext(`
globalThis.__EXP = {
  SLUG, LONG, SHORT, FM, LOGO, TITLES, calibrate, build, renderFrame, cueAt,
  getChapters, validateChapters, drawThumbLong, drawThumbShort, thumbOverlaps, makeSRT, makePack, manifest
};
`, context);

const E = context.__EXP;
const logoPath = process.env.LOGO_PATH || path.join(DIR, 'assets', 'logo_src.jpg');
if (fs.existsSync(logoPath)) E.LOGO.img = await loadImage(logoPath);

E.calibrate(E.LONG);
E.calibrate(E.SHORT);

function applyDurs(kind) {
  const Fm = E.FM[kind];
  const dp = path.join(WORK, `${kind}_durs.json`);
  if (fs.existsSync(dp)) {
    const durs = JSON.parse(fs.readFileSync(dp, 'utf8'));
    if (durs.length !== Fm.cues.length) throw new Error(`${kind} durs mismatch: ${durs.length} vs ${Fm.cues.length}`);
    Fm.durs = durs; E.build(Fm, durs);
  }
  return Fm;
}

function saveJpgThumb(kind, outPath) {
  const W = kind === 'long' ? 1280 : 1080, H = kind === 'long' ? 720 : 1920;
  const cv = createCanvas(W, H);
  const boxes = kind === 'long' ? E.drawThumbLong(cv) : E.drawThumbShort(cv);
  const ov = E.thumbOverlaps(boxes);
  let buf = null, q = 92;
  for (; q >= 45; q -= 6) { buf = cv.toBuffer('image/jpeg', q); if (buf.length < 1_700_000) break; }
  fs.writeFileSync(outPath, buf);
  return { path: outPath, size_kb: Math.round(buf.length / 1024), q, overlaps: ov, dims: `${W}x${H}` };
}

const cmd = process.argv[2];
const FPS = parseInt(process.env.FPS || '30', 10);

if (cmd === 'prep') {
  fs.writeFileSync(path.join(WORK, 'manifest_long.json'), E.manifest(E.LONG));
  fs.writeFileSync(path.join(WORK, 'manifest_short.json'), E.manifest(E.SHORT));
  const tL = saveJpgThumb('long', path.join(PUB, `${E.SLUG}_thumb_16x9_1280x720.jpg`));
  const tS = saveJpgThumb('short', path.join(PUB, `${E.SLUG}_thumb_9x16_1080x1920.jpg`));
  console.log('prep ok', { longTotal: E.LONG.total.toFixed(2), shortTotal: E.SHORT.total.toFixed(2), tL, tS });
} else if (cmd === 'export_timelines') {
  const L = applyDurs('long'), S = applyDurs('short');
  fs.writeFileSync(path.join(WORK, 'manifest_long_timed.json'), E.manifest(L));
  fs.writeFileSync(path.join(WORK, 'manifest_short_timed.json'), E.manifest(S));
  fs.writeFileSync(path.join(PUB, `${E.SLUG}_long.srt`), E.makeSRT(L));
  fs.writeFileSync(path.join(PUB, `${E.SLUG}_short.srt`), E.makeSRT(S));
  const sL = fs.statSync(path.join(PUB, `${E.SLUG}_thumb_16x9_1280x720.jpg`)).size;
  const sS = fs.statSync(path.join(PUB, `${E.SLUG}_thumb_9x16_1080x1920.jpg`)).size;
  vm.runInContext(`TH.long = {size: ${sL}}; TH.short = {size: ${sS}};`, context);
  fs.writeFileSync(path.join(PUB, 'youtube-upload-pack.md'), E.makePack());
  console.log(JSON.stringify({ longTotal: L.total, longFrames: Math.round(L.total * FPS), shortTotal: S.total, shortFrames: Math.round(S.total * FPS) }));
} else if (cmd === 'render') {
  const [, , , kind, a, b, out] = process.argv;
  const f0 = parseInt(a, 10), f1 = parseInt(b, 10);
  const Fm = applyDurs(kind);
  const cv = createCanvas(Fm.w, Fm.h), g = cv.getContext('2d');
  const ff = spawn(FF, [
    '-y', '-loglevel', 'error',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${Fm.w}x${Fm.h}`, '-r', String(FPS), '-i', '-',
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-tune', 'animation',
    '-maxrate', '6M', '-bufsize', '12M', '-g', String(FPS * 2), '-keyint_min', String(FPS * 2), '-sc_threshold', '0',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-r', String(FPS), '-an', '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(ff, 'close');
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    E.renderFrame(g, Fm, f / FPS + 1e-6);
    if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain');
    if ((f - f0) % 600 === 0) console.log(`${kind} ${f - f0}/${f1 - f0} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  ff.stdin.end();
  const [code] = await done;
  process.exit(code);
}
