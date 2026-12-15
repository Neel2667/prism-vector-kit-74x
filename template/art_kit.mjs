/* Lessplained Kurzgesagt-Grade Vector Craft Kit (works in Node @napi-rs/canvas & Browser Canvas)
 * Recipes adapted from MIT-licensed explainer-video (kurzgesagt-cosmos + cinema-fx) & explainer-assets.
 * Core rules: top-left single light source, 2-tone shading on every form, Path2D Bezier geometry,
 * 3-layer atmospheric depth, expressive rounded characters with clipped iris+catchlight eyes.
 */

export const PALETTE = {
  deep: '#0D2126',
  void: '#081226',
  slate: '#0F172A',
  ink: '#31134D',
  cyan: '#38BDF8',
  sky: '#78EBF9',
  aqua: '#56FFE8',
  mint: '#A5D6BE',
  amber: '#F59E0B',
  gold: '#FFD349',
  coral: '#FF5770',
  pink: '#ED278F',
  emerald: '#2EDF32',
  foam: '#F2FFFA',
  light: '#F8FAFC',
};

const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIO = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const rngHash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function hexRgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function ramp(g, x0, y0, x1, y1, ...colors) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => gr.addColorStop(i / Math.max(1, colors.length - 1), c));
  return gr;
}

export function glow(g, x, y, r, hex, strength = 0.65) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, hexRgba(hex, strength));
  gr.addColorStop(0.38, hexRgba(hex, strength * 0.35));
  gr.addColorStop(1, hexRgba(hex, 0));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

export function shape(g, pathD, fill, stroke = null, lineWidth = 4) {
  const p = typeof Path2D !== 'undefined' ? new Path2D(pathD) : null;
  if (!p) return;
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineWidth; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(p); }
}

export function sparkle(g, x, y, size, color = '#FFFFFF', angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(size, size);
  shape(g, 'M0 -1 C.12 -.2 .2 -.1 .82 0 C.2 .1 .12 .2 0 1 C-.12 .2 -.2 .1 -.82 0 C-.2 -.1 -.12 -.2 0 -1 Z', color);
  g.restore();
}

/* ---------- 3-Layer Kurzgesagt Environments (never flat solid empty backdrops) ---------- */
export function drawCloud(g, x, y, scale, color) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  shape(g, 'M-283 0 Q-290 -24 -249 -24 L-198 -24 Q-176 -92 -106 -78 C-75 -181 52 -181 90 -102 Q179 -144 211 -56 Q268 -65 268 -19 L322 -19 Q350 -19 340 0 Z', color);
  g.fillStyle = color;
  g.beginPath(); g.roundRect(-160, 10, 370, 16, 8); g.fill();
  g.beginPath(); g.roundRect(-238, 10, 64, 16, 8); g.fill();
  g.restore();
}

export function drawAtelierBg(g, W, H, t, opts = {}) {
  const {
    top = '#071124', bottom = '#0D2126',
    primary = '#38BDF8', secondary = '#ED278F',
    glowAlpha = 0.22, cone = true, particles = 42,
  } = opts;
  g.fillStyle = ramp(g, 0, 0, 0, H, top, bottom);
  g.fillRect(-100, -100, W + 200, H + 200);
  glow(g, W * 0.22, H * 0.26, Math.max(W, H) * 0.45, primary, glowAlpha);
  glow(g, W * 0.80, H * 0.72, Math.max(W, H) * 0.42, secondary, glowAlpha * 0.8);
  if (cone) {
    g.save();
    g.fillStyle = ramp(g, W * 0.5, 0, W * 0.5, H * 0.85, 'rgba(248,250,252,0.055)', 'rgba(248,250,252,0.015)', 'rgba(248,250,252,0)');
    g.beginPath();
    g.moveTo(W * 0.34, 0); g.lineTo(W * 0.66, 0); g.lineTo(W * 0.92, H); g.lineTo(W * 0.08, H);
    g.closePath(); g.fill();
    g.restore();
  }
  /* subtle registration grid */
  g.strokeStyle = 'rgba(120,235,249,0.045)'; g.lineWidth = 1.5;
  for (let x = 80; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 80; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  /* drifting ambient dust / stars */
  for (let i = 0; i < particles; i++) {
    const px = ((rngHash(i * 3.1) * W + t * (6 + rngHash(i * 5.7) * 10)) % W + W) % W;
    const py = ((rngHash(i * 7.3) * H - t * (3 + rngHash(i * 2.9) * 6)) % H + H) % H;
    const r = 1.2 + rngHash(i * 9.1) * 2.4;
    const a = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.8 + i));
    g.fillStyle = `rgba(242,255,250,${a})`;
    g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
  }
}

export function drawSkySeaStage(g, W, H, t, horizonFrac = 0.52, opts = {}) {
  const hy = H * horizonFrac;
  const skyColors = opts.sky || ['#132E5A', '#2175B8', '#78EBF9'];
  g.fillStyle = ramp(g, 0, 0, 0, hy, ...skyColors);
  g.fillRect(-100, -100, W + 200, hy + 100);
  if (opts.sun !== false) {
    const sx = W * (opts.sunX ?? 0.22), sy = hy * (opts.sunY ?? 0.56);
    glow(g, sx, sy, Math.min(W, H) * 0.42, '#FFD349', 0.42);
    g.fillStyle = '#FFF5B8'; g.beginPath(); g.arc(sx, sy, Math.min(W, H) * 0.055, 0, TAU); g.fill();
  }
  for (let i = 0; i < 6; i++) {
    const near = i >= 3;
    const k = (near ? 0.95 : 0.62) * (W / 1920);
    const u = ((0.2 + i * 0.23 - t * (near ? 0.028 : 0.012)) % 1 + 1) % 1;
    const cx = u * (W + 700) - 350, cy = hy * (0.45 + (i % 3) * 0.16);
    drawCloud(g, cx + 48 * k, cy - 18 * k, k, 'rgba(218,255,255,0.38)');
    drawCloud(g, cx, cy, k, near ? 'rgba(242,255,250,0.88)' : 'rgba(226,252,255,0.55)');
  }
  const seaColors = opts.sea || ['#13D2DF', '#12547A', '#0A2540'];
  g.fillStyle = ramp(g, 0, hy, 0, H, ...seaColors);
  g.fillRect(-100, hy, W + 200, H - hy + 100);
  g.fillStyle = '#56FFE8'; g.fillRect(-100, hy, W + 200, 5);
  for (let i = 0; i < 48; i++) {
    const z = Math.pow(rngHash(i * 4.3), 2);
    const x = (((rngHash(i * 1.7) - t * (0.04 + z * 0.22)) % 1 + 1) % 1) * (W + 240) - 180;
    const y = hy + 8 + z * (H - hy - 20);
    g.fillStyle = rngHash(i * 8.1) > 0.4 ? 'rgba(242,255,250,0.62)' : 'rgba(86,255,232,0.40)';
    g.beginPath(); g.roundRect(x, y, 24 + z * 130, 5 + z * 12, 6); g.fill();
  }
}

/* ---------- 2-Tone Craft Cards & Conduits (replaces bare rectangles) ---------- */
export function drawGlassCard(g, x, y, w, h, opts = {}) {
  const { radius = 22, top = '#1E3152', bottom = '#0E192E', border = '#38BDF8', glowHex = null, t = 0 } = opts;
  g.save();
  if (glowHex) glow(g, x + w / 2, y + h / 2, Math.max(w, h) * 0.65, glowHex, 0.25);
  /* soft drop shadow */
  g.fillStyle = 'rgba(2,6,23,0.48)';
  g.beginPath(); g.roundRect(x + 4, y + 10, w, h, radius); g.fill();
  /* 2-tone card body */
  g.fillStyle = ramp(g, x, y, x, y + h, top, bottom);
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.fill();
  /* subtle diagonal gloss sheen */
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, radius); g.clip();
  const sx = ((t * 140) % (w + 300)) - 150;
  g.fillStyle = 'rgba(255,255,255,0.05)';
  g.beginPath(); g.moveTo(x + sx, y); g.lineTo(x + sx + 60, y); g.lineTo(x + sx - 50, y + h); g.lineTo(x + sx - 110, y + h); g.closePath(); g.fill();
  /* top specular rim */
  g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 12, y + 1, w - 24, 2.5);
  g.restore();
  /* crisp border */
  g.strokeStyle = border; g.lineWidth = 3;
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.stroke();
  g.restore();
}

export function drawConduitFlow(g, x0, y0, cx, cy, x1, y1, t, color = '#38BDF8', width = 8) {
  g.save();
  g.strokeStyle = hexRgba(color, 0.25); g.lineWidth = width + 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  g.strokeStyle = color; g.lineWidth = width * 0.55;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  const u = ((t * 0.65) % 1 + 1) % 1;
  const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
  const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
  glow(g, px, py, 26, color, 0.85);
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px, py, 5.5, 0, TAU); g.fill();
  g.restore();
}

/* ---------- Expressive Kurzgesagt-Style Vector Characters (replaces stick figures) ---------- */
export function drawCharacter(g, x, y, scale = 1, opts = {}) {
  const {
    t = 0, id = 0, pose = 'idle', mood = 'curious',
    suit = '#1B8C9E', suitLight = '#58C4BE', accent = '#FFD349',
    skinTop = '#CE535A', skinBot = '#F78F65', skinShadow = '#9D2E56',
    hair = '#31134D', helmet = null, face = 1, robot = false,
  } = opts;
  g.save();
  g.translate(x, y);
  g.scale(scale * face, scale);

  const bob = pose === 'run' ? Math.abs(Math.sin(t * 10 + id)) * -8 : Math.sin(t * 2.4 + id) * 2.5;
  const blink = (((t + id * 1.37) % 3.4) < 0.13) ? 0.1 : 1.0;

  /* contact shadow on ground */
  g.fillStyle = 'rgba(2,6,23,0.42)';
  g.beginPath(); g.ellipse(0, 2, 42, 10, 0, 0, TAU); g.fill();

  g.translate(0, bob);
  const runSw = pose === 'run' ? Math.sin(t * 10 + id) * 18 : 0;

  /* legs (rounded geometric capsules, dark shoe tips) */
  [-1, 1].forEach(sd => {
    const lx = sd * 14 + (sd < 0 ? runSw : -runSw);
    g.strokeStyle = '#1D3354'; g.lineWidth = 17; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sd * 13, -52); g.lineTo(lx, -7); g.stroke();
    g.fillStyle = '#0B172A';
    g.beginPath(); g.ellipse(lx + 4, -4, 13, 6.5, 0, 0, TAU); g.fill();
  });

  if (robot) {
    /* Kurzgesagt golden/teal robot silhouette (no outlines, 2-tone bevel + visor) */
    g.fillStyle = ramp(g, -34, -108, 34, -44, suitLight, suit);
    g.beginPath(); g.roundRect(-34, -108, 68, 62, 22); g.fill();
    g.fillStyle = ramp(g, -42, -168, 42, -98, '#FFD349', '#F59E0B');
    g.beginPath(); g.roundRect(-42, -168, 84, 68, 28); g.fill();
    g.fillStyle = '#263557'; g.beginPath(); g.roundRect(-32, -154, 64, 38, 16); g.fill();
    [-1, 1].forEach(sd => {
      g.fillStyle = mood === 'shock' ? '#FFD349' : '#8BFFF0';
      g.beginPath(); g.ellipse(sd * 14, -135, 6.5, 11 * blink, 0, 0, TAU); g.fill();
    });
    /* rounded arms */
    [-1, 1].forEach(sd => {
      const ay = pose === 'wave' || pose === 'lift' ? -168 : -68;
      g.strokeStyle = suit; g.lineWidth = 15; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sd * 32, -96); g.quadraticCurveTo(sd * 56, -86, sd * 46, ay); g.stroke();
      g.fillStyle = '#FF9141'; g.beginPath(); g.arc(sd * 46, ay, 9.5, 0, TAU); g.fill();
    });
    g.restore();
    return;
  }

  /* torso (smooth 2-tone Bezier tunic + shoulder rim light + scarf/collar) */
  shape(g, 'M-30 -112 Q-42 -78 -34 -42 L34 -42 Q42 -78 30 -112 Z', ramp(g, -28, -112, 28, -42, suitLight, suit));
  shape(g, 'M-32 -104 Q0 -88 32 -104 L26 -114 Q0 -106 -26 -114 Z', accent);

  /* animated arms */
  const armWave = Math.sin(t * 7 + id) * 10;
  let la = [[-31, -104], [-46, -68]], ra = [[31, -104], [46, -68]];
  if (pose === 'point') ra = [[31, -104], [74, -112 + armWave * 0.25]];
  else if (pose === 'wave') ra = [[31, -104], [54, -150 + armWave]];
  else if (pose === 'sweat') ra = [[31, -104], [42, -142 + armWave * 0.3]];
  else if (pose === 'scratch') ra = [[31, -104], [24, -154 + armWave * 0.25]];
  [la, ra].forEach(pts => {
    g.strokeStyle = suit; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo((pts[0][0] + pts[1][0]) * 0.55, pts[0][1] + 10, pts[1][0], pts[1][1]); g.stroke();
    g.fillStyle = skinBot; g.beginPath(); g.arc(pts[1][0], pts[1][1], 8, 0, TAU); g.fill();
  });

  /* head + neck (oversized Kurzgesagt head proportions) */
  g.fillStyle = skinShadow; g.fillRect(-9, -122, 18, 16);
  /* ear */
  g.fillStyle = skinTop; g.beginPath(); g.ellipse(-34, -140, 7, 10, 0, 0, TAU); g.fill();
  /* face dome */
  shape(g, 'M-35 -144 Q-36 -180 0 -178 Q36 -178 35 -140 L32 -124 Q25 -106 0 -104 Q-32 -106 -35 -132 Z',
    ramp(g, -12, -172, 14, -106, skinShadow, skinTop, skinBot));
  /* hair crest */
  if (!helmet) {
    shape(g, 'M-36 -136 Q-34 -158 -14 -162 Q6 -174 34 -156 Q44 -184 2 -184 Q-44 -184 -36 -136 Z', hair);
  } else {
    g.fillStyle = ramp(g, 0, -188, 0, -150, accent, '#D97706');
    g.beginPath(); g.arc(0, -156, 39, Math.PI, 0); g.fill();
    g.beginPath(); g.roundRect(-42, -160, 84, 9, 4.5); g.fill();
  }

  /* expressive clipped eyes with colored iris + dark pupil + white catchlight */
  const shock = /shock|worried|sweat/.test(mood) ? 1 : 0;
  [-1, 1].forEach(sd => {
    const ex = 6 + sd * 14, ey = -142;
    /* eyebrow */
    g.strokeStyle = hair; g.lineWidth = 4.2; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ex - 8, ey - 13 - shock * 3);
    g.lineTo(ex + 8, ey - 13 - (sd < 0 && shock ? 0 : shock * 3));
    g.stroke();
    /* eye sclera + clipped iris/pupil */
    g.save();
    g.translate(ex, ey);
    g.scale(1, blink * (1 + shock * 0.14));
    g.fillStyle = '#FFFBF2';
    g.beginPath(); g.ellipse(0, 0, 8.5, 6.2, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 0, 8.5, 6.2, 0, 0, TAU); g.clip();
    const lx = mood === 'lookL' ? -2.8 : 2.2;
    g.fillStyle = '#76337D'; g.beginPath(); g.arc(lx, 0, 4.6, 0, TAU); g.fill();
    g.fillStyle = '#230D36'; g.beginPath(); g.arc(lx, -0.5, 3.2, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(lx - 1.5, -1.6, 1.3, 0, TAU); g.fill();
    g.restore();
  });

  /* mouth */
  g.strokeStyle = '#7C203B'; g.fillStyle = '#7C203B'; g.lineWidth = 3.2; g.lineCap = 'round';
  g.beginPath();
  if (mood === 'shock') { g.ellipse(4, -118, 4.5, 5.5, 0, 0, TAU); g.fill(); }
  else if (mood === 'worried' || mood === 'sweat') { g.moveTo(-4, -116); g.quadraticCurveTo(4, -121, 12, -116); g.stroke(); }
  else { g.moveTo(-4, -119); g.quadraticCurveTo(4, -113, 12, -119); g.stroke(); }

  /* animated sweat droplet */
  if (pose === 'sweat' || mood === 'sweat') {
    const p = ((t * 0.9 + id * 0.4) % 1 + 1) % 1;
    g.fillStyle = `rgba(120,235,249,${1 - p})`;
    const sx = 37, sy = -152 + p * 28;
    g.beginPath(); g.moveTo(sx, sy - 6); g.quadraticCurveTo(sx + 5, sy + 2, sx, sy + 5); g.quadraticCurveTo(sx - 5, sy + 2, sx, sy - 6); g.fill();
  }
  g.restore();
}
