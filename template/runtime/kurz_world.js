/**
 * Lessplained Path A — Pure Kurzgesagt 2D Vector World & Character Kit
 * Grammar:
 * - Zero uniform black outlines; separate forms via dark-neighbor fills & 2-tone shadows.
 * - Multi-layer depth on every frame (sky/cosmos -> haze/clouds/hills -> hero -> foreground spray/particles).
 * - Broad rounded Bezier silhouettes (`Path2D`) with top-left specular highlights.
 */
import { TAU, clamp, lerp, smoothstep, Easing, createRng, withAlpha } from "./motion.js";
const rngHash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const KURZ_PALETTE = {
  cosmosDark: "#120D2E",
  cosmosMid: "#2A1B59",
  twilightTop: "#132E5A",
  twilightBot: "#3D1662",
  oceanSky: "#78EBF9",
  oceanWater: "#13D2DF",
  oceanDeep: "#12547A",
  foam: "#F2FFFA",
  labDark: "#153E32",
  gold: "#FFD349",
  amber: "#F59E0B",
  coral: "#FF5770",
  pink: "#ED278F",
  violet: "#8A42ED",
  mint: "#A5D6BE",
  teal: "#1B8C9E",
  ink: "#31134D",
  cream: "#FFFBF2",
};

export function ramp(g, x0, y0, x1, y1, ...colors) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => gr.addColorStop(i / Math.max(1, colors.length - 1), c));
  return gr;
}

export function drawOrbGlow(g, x, y, r, color, strength = 0.6) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, withAlpha(color, strength));
  gr.addColorStop(0.42, withAlpha(color, strength * 0.34));
  gr.addColorStop(1, withAlpha(color, 0));
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

export function fillShape(g, pathD, fill) {
  g.fillStyle = fill;
  g.fill(new Path2D(pathD));
}

export function drawSparkle(g, x, y, size, color = "#FFFFFF", angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(size, size);
  fillShape(g, "M0 -1 C.12 -.2 .2 -.1 .82 0 C.2 .1 .12 .2 0 1 C-.12 .2 -.2 .1 -.82 0 C-.2 -.1 -.12 -.2 0 -1 Z", color);
  g.restore();
}

export function drawKurzCloud(g, x, y, scale, color = "rgba(242,255,250,0.88)") {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  fillShape(g, "M-283 0 Q-290 -24 -249 -24 L-198 -24 Q-176 -92 -106 -78 C-75 -181 52 -181 90 -102 Q179 -144 211 -56 Q268 -65 268 -19 L322 -19 Q350 -19 340 0 Z", color);
  g.fillStyle = color;
  g.beginPath(); g.roundRect(-160, 10, 370, 15, 7.5); g.fill();
  g.beginPath(); g.roundRect(-238, 10, 64, 15, 7.5); g.fill();
  g.restore();
}

/**
 * Rich multi-layer Kurzgesagt environmental backdrop (never flat empty monochrome).
 * Themes: "cosmos" | "oceanDay" | "twilightCity" | "goldenDusk" | "labTeal" | "coralAlert"
 */
export function drawKurzBackdrop(g, W, H, t, theme = "cosmos") {
  const cfg = {
    cosmos: { sky: ["#0D0A26", "#231954", "#3D1662"], g1: ["#38BDF8", 0.25], g2: ["#ED278F", 0.22], stars: true, clouds: false },
    oceanDay: { sky: ["#78EBF9", "#B4F7FD", "#E6FCFF"], g1: ["#FFF59D", 0.35], g2: ["#56FFE8", 0.2], stars: false, clouds: true },
    twilightCity: { sky: ["#132E5A", "#2D3B82", "#C2477A"], g1: ["#FFB36B", 0.3], g2: ["#78EBF9", 0.18], stars: true, clouds: true },
    goldenDusk: { sky: ["#2A1B52", "#9D2E56", "#FFB36B"], g1: ["#FFD349", 0.36], g2: ["#ED278F", 0.22], stars: true, clouds: true },
    labTeal: { sky: ["#0A2422", "#153E32", "#1F5D52"], g1: ["#56FFE8", 0.22], g2: ["#FFD349", 0.16], stars: false, clouds: false },
    coralAlert: { sky: ["#240B20", "#4A122B", "#7A1E3A"], g1: ["#FF5770", 0.34], g2: ["#F59E0B", 0.2], stars: false, clouds: false },
  }[theme] || { sky: ["#0D0A26", "#231954", "#3D1662"], g1: ["#38BDF8", 0.25], g2: ["#ED278F", 0.22], stars: true, clouds: false };

  g.fillStyle = ramp(g, 0, 0, 0, H, ...cfg.sky);
  g.fillRect(-120, -120, W + 240, H + 240);

  // Volumetric atmospheric nebulae / glow blooms
  drawOrbGlow(g, W * (0.26 + 0.04 * Math.sin(t * 0.4)), H * 0.28, Math.max(W, H) * 0.52, cfg.g1[0], cfg.g1[1]);
  drawOrbGlow(g, W * (0.76 - 0.04 * Math.cos(t * 0.35)), H * 0.7, Math.max(W, H) * 0.48, cfg.g2[0], cfg.g2[1]);

  if (cfg.stars) {
    for (let i = 0; i < 48; i++) {
      const sx = rngHash(i * 3.7) * W;
      const sy = rngHash(i * 9.1) * H * 0.72;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.5 + rngHash(i * 2.1) * 2.5) + i));
      const sz = 2.5 + rngHash(i * 5.3) * 5.5;
      if (i % 7 === 0) drawSparkle(g, sx, sy, sz * 1.4, withAlpha("#FFFFFF", tw * 0.85), t * 0.3 + i);
      else {
        g.fillStyle = withAlpha("#FFFBF2", tw * 0.7);
        g.beginPath(); g.arc(sx, sy, sz * 0.45, 0, TAU); g.fill();
      }
    }
  }

  if (cfg.clouds) {
    for (let i = 0; i < 6; i++) {
      const near = i >= 3;
      const k = (near ? 0.92 : 0.58) * (W / 1920);
      const u = (((0.18 * i - t * (near ? 0.022 : 0.009)) % 1) + 1) % 1;
      const cx = u * (W + 760) - 380;
      const cy = H * (near ? 0.34 : 0.22) + (i % 3) * (H * 0.05);
      const cCol = theme === "oceanDay"
        ? (near ? "rgba(255,255,255,0.88)" : "rgba(230,252,255,0.52)")
        : (near ? "rgba(255,212,232,0.22)" : "rgba(180,165,255,0.14)");
      drawKurzCloud(g, cx, cy, k, cCol);
    }
  }
}

/**
 * Multi-layered beveled Kurzgesagt skyline with far purple haze + mid lit silhouettes.
 */
export function drawKurzSkyline(g, W, H, yBase, t, accent = "#FFD349") {
  // Distant haze ridge
  const farSeed = createRng("far-sky");
  g.fillStyle = "rgba(49,19,77,0.52)";
  for (let i = 0; i < 20; i++) {
    const x = (i / 19) * W - 40;
    const bw = 90 + farSeed() * 110;
    const bh = (160 + farSeed() * 320) * (H / 1080);
    g.beginPath();
    g.roundRect(x, yBase - bh, bw, bh + 20, [14, 14, 0, 0]);
    g.fill();
  }
  // Midground two-tone buildings (never outline-stroked; sunlit left edge + shadow side)
  const midSeed = createRng("mid-sky");
  for (let i = 0; i < 14; i++) {
    const x = (i / 13) * W - 60 + midSeed() * 35;
    const bw = 95 + midSeed() * 120;
    const bh = (190 + midSeed() * 410) * (H / 1080);
    const y0 = yBase - bh;
    const topL = i % 3 === 0 ? "#2D5288" : "#223A6B";
    const botR = "#121C3E";
    g.fillStyle = ramp(g, x, y0, x + bw, yBase, topL, botR);
    g.beginPath(); g.roundRect(x, y0, bw, bh + 16, [12, 12, 0, 0]); g.fill();
    // Dark right shadow half for volume
    g.fillStyle = "rgba(10,12,34,0.28)";
    g.beginPath(); g.roundRect(x + bw * 0.58, y0, bw * 0.42, bh + 16, [0, 12, 0, 0]); g.fill();
    // Top-left rim catchlight
    g.fillStyle = "rgba(180,245,255,0.26)";
    g.fillRect(x + 8, y0 + 2, bw * 0.45, 4);
    // Warm lit window bands
    const rows = Math.floor(bh / 42);
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < 3; c++) {
        if (rngHash(i * 31 + r * 7 + c) > 0.56) {
          const lit = 0.55 + 0.3 * Math.sin(t * 1.4 + i + r + c);
          g.fillStyle = withAlpha(accent, lit);
          g.beginPath();
          g.roundRect(x + 18 + c * ((bw - 44) / 2.2), y0 + 22 + r * 38, 16, 22, 4);
          g.fill();
        }
      }
    }
  }
}

/**
 * 2.5D Kurzgesagt beveled structural block / beam / reservoir (top-left lit face, shadow side, gloss rim).
 */
export function drawBevelBlock(g, x, y, w, h, colors = ["#58C4BE", "#1B8C9E", "#0F4C63"], radius = 16) {
  g.save();
  // Soft ambient contact shadow
  g.fillStyle = "rgba(8,10,28,0.42)";
  g.beginPath(); g.roundRect(x + 8, y + 14, w, h, radius); g.fill();
  // Main shaded face
  g.fillStyle = ramp(g, x, y, x + w, y + h, colors[0], colors[1]);
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.fill();
  // Right-side shadow plane
  g.save();
  g.beginPath(); g.roundRect(x, y, w, h, radius); g.clip();
  g.fillStyle = colors[2];
  g.fillRect(x + w * 0.74, y, w * 0.28, h);
  // Crisp top-left specular highlight
  g.fillStyle = "rgba(255,255,255,0.34)";
  g.fillRect(x + radius * 0.5, y + 2, w - radius, 5);
  g.restore();
  g.restore();
}

/**
 * Animated Kurzgesagt flow conduit / stressed beam energy path with directional glowing pulses.
 */
export function drawPipeConduit(g, x0, y0, cx, cy, x1, y1, t, color = "#56FFE8", width = 12) {
  g.save();
  g.strokeStyle = "#102840"; g.lineWidth = width + 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  g.strokeStyle = withAlpha(color, 0.3); g.lineWidth = width + 4;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  g.strokeStyle = color; g.lineWidth = width * 0.45;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  for (let k = 0; k < 2; k++) {
    const u = ((t * 0.7 + k * 0.5) % 1 + 1) % 1;
    const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    drawOrbGlow(g, px, py, width * 2.2, color, 0.9);
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(px, py, width * 0.4, 0, TAU); g.fill();
  }
  g.restore();
}

/**
 * Signature Kurzgesagt Bird Host / Crew (zero black outlines, rounded teardrop wings, expressive clipped eyes).
 */
export function drawKurzBird(g, x, y, scale = 1, opts = {}) {
  const {
    t = 0, id = 0, face = 1,
    bodyTop = "#38BDF8", bodyBot = "#12547A", belly = "#A5D6BE",
    crest = "#FFD349", wingPose = "idle", mood = "curious", helmet = false,
  } = opts;
  g.save();
  g.translate(x, y);
  g.scale(scale * face, scale);
  const bob = Math.sin(t * 3 + id) * 4;
  const blink = ((t + id * 1.3) % 3.5) < 0.14 ? 0.08 : 1.0;

  // Ground contact ellipse
  g.fillStyle = "rgba(8,10,28,0.4)";
  g.beginPath(); g.ellipse(0, 4, 46, 11, 0, 0, TAU); g.fill();

  g.translate(0, bob);
  // Orange webbed feet
  [-16, 16].forEach(fx => {
    g.fillStyle = "#F59E0B";
    g.beginPath(); g.roundRect(fx - 5, -24, 10, 22, 5); g.fill();
    g.beginPath(); g.ellipse(fx + 5, -2, 16, 6, 0, 0, TAU); g.fill();
  });

  // Tail feathers
  fillShape(g, "M-34 -56 Q-78 -72 -68 -40 Q-56 -24 -30 -32 Z", bodyBot);
  // Plump teardrop bird body (zero outline, dark neighbor gradient)
  fillShape(g, "M0 -144 C48 -144 58 -92 52 -52 C46 -18 22 -14 0 -14 C-34 -14 -50 -36 -48 -72 C-46 -112 -34 -144 0 -144 Z",
    ramp(g, -30, -144, 40, -14, bodyTop, bodyBot));
  // Soft pale belly patch
  fillShape(g, "M4 -96 C34 -94 42 -58 34 -30 C24 -18 -10 -18 -18 -34 C-24 -56 -18 -96 4 -96 Z", belly);

  // Crest / Hard hat
  if (helmet) {
    g.fillStyle = ramp(g, 0, -162, 0, -124, "#FFD349", "#D97706");
    g.beginPath(); g.arc(2, -122, 42, Math.PI, 0); g.fill();
    g.beginPath(); g.roundRect(-42, -126, 92, 11, 5.5); g.fill();
  } else {
    fillShape(g, "M-12 -138 Q-6 -170 22 -162 Q12 -146 28 -146 Q12 -132 0 -132 Z", crest);
  }

  // Animated wing (curved organic feather, never a straight stick)
  g.save();
  g.translate(-22, -88);
  const wRot = wingPose === "point" ? -1.15 : wingPose === "wave" ? -1.7 + Math.sin(t * 7) * 0.25 : 0.25 + Math.sin(t * 3 + id) * 0.08;
  g.rotate(wRot);
  fillShape(g, "M0 -12 C28 -16 46 18 28 52 C14 70 -10 56 -12 24 C-14 4 -10 -10 0 -12 Z", ramp(g, -10, -10, 30, 52, bodyTop, "#0B3552"));
  g.restore();

  // Warm cheek + Kurzgesagt clipped eye
  g.fillStyle = "rgba(255,114,98,0.34)";
  g.beginPath(); g.ellipse(-4, -96, 12, 7, 0, 0, TAU); g.fill();
  const shock = mood === "shock" ? 1 : 0;
  g.save();
  g.translate(16, -110);
  g.scale(1, blink * (1 + shock * 0.16));
  g.fillStyle = "#FFFBF2";
  g.beginPath(); g.ellipse(0, 0, 14, 15, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, 0, 14, 15, 0, 0, TAU); g.clip();
  g.fillStyle = "#76337D"; g.beginPath(); g.arc(4, 0, 8.5, 0, TAU); g.fill();
  g.fillStyle = "#230D36"; g.beginPath(); g.arc(4.5, -1, 5.8, 0, TAU); g.fill();
  g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(1.5, -4, 2.4, 0, TAU); g.fill();
  g.restore();

  // Two-tone curved beak with top gloss
  fillShape(g, "M42 -114 Q74 -108 68 -96 Q54 -88 38 -94 Z", ramp(g, 38, -114, 68, -94, "#FFD349", "#F59E0B"));
  fillShape(g, "M42 -96 Q64 -96 58 -86 Q44 -82 36 -89 Z", "#D97706");
  g.restore();
}

/**
 * Expressive Kurzgesagt Explorer / Engineer Human (broad curved coat, smooth Bezier arms, clipped eyes, zero stick lines).
 */
export function drawKurzCharacter(g, x, y, scale = 1, opts = {}) {
  const {
    t = 0, id = 0, face = 1,
    suitTop = "#ED278F", suitBot = "#6B1D6E", pants = "#231245",
    skinTop = "#CE535A", skinBot = "#F78F65", skinShadow = "#8E284D",
    hair = "#31134D", pose = "idle", mood = "curious", helmet = false,
  } = opts;
  g.save();
  g.translate(x, y);
  g.scale(scale * face, scale);
  const bob = pose === "run" ? Math.abs(Math.sin(t * 9 + id)) * -7 : Math.sin(t * 2.3 + id) * 2.5;
  const blink = ((t + id * 1.4) % 3.4) < 0.13 ? 0.08 : 1.0;

  g.fillStyle = "rgba(8,10,28,0.42)";
  g.beginPath(); g.ellipse(0, 3, 46, 11, 0, 0, TAU); g.fill();
  g.translate(0, bob);

  // Rounded legs + boots
  const sw = pose === "run" ? Math.sin(t * 9 + id) * 18 : 0;
  [-1, 1].forEach(s => {
    const fx = s * 16 + (s < 0 ? sw : -sw);
    fillShape(g, `M${s * 6 - 11} -52 Q${s * 10} -25 ${fx - 10} -6 L${fx + 10} -6 Q${s * 22} -25 ${s * 20} -52 Z`, pants);
    g.fillStyle = "#120826"; g.beginPath(); g.ellipse(fx + 5, -4, 15, 7, 0, 0, TAU); g.fill();
  });

  // Sculpted Bezier coat torso + right shadow crescent
  fillShape(g, "M-34 -118 Q-48 -78 -36 -42 L36 -42 Q48 -78 34 -118 Z", ramp(g, -34, -118, 34, -42, suitTop, suitBot));
  fillShape(g, "M10 -116 Q38 -80 28 -42 L36 -42 Q48 -78 34 -118 Z", "rgba(18,8,38,0.22)");

  // Scarf / collar accent
  fillShape(g, "M-32 -112 Q0 -94 32 -112 L26 -122 Q0 -110 -26 -122 Z", "#FFD349");

  // Organic curved arms (teardrop Bezier paths, zero straight lines)
  const wv = Math.sin(t * 6 + id) * 14;
  const rArm = pose === "point"
    ? "M26 -110 Q66 -120 82 -114 Q86 -102 68 -96 Q42 -96 24 -94 Z"
    : pose === "wave"
    ? `M26 -110 Q56 -136 58 ${-160 + wv} Q44 ${-164 + wv} 34 ${-134 + wv * 0.5} Q24 -116 24 -94 Z`
    : "M26 -110 Q48 -88 46 -58 Q34 -54 26 -72 Q22 -88 22 -94 Z";
  fillShape(g, rArm, suitTop);
  fillShape(g, "M-26 -110 Q-50 -86 -44 -58 Q-32 -54 -24 -74 Q-20 -88 -22 -94 Z", suitBot);

  // Oversized rounded Kurzgesagt head with 3-stop skin gradient & shadow cheek
  fillShape(g, "M-38 -146 Q-39 -186 2 -184 Q40 -184 38 -142 L34 -124 Q26 -104 0 -104 Q-34 -106 -38 -134 Z",
    ramp(g, -18, -178, 22, -106, skinBot, skinTop, skinShadow));

  // Hair silhouette + gloss band (or hard hat)
  if (helmet) {
    g.fillStyle = ramp(g, 0, -196, 0, -152, "#FFD349", "#D97706");
    g.beginPath(); g.arc(0, -160, 42, Math.PI, 0); g.fill();
    g.beginPath(); g.roundRect(-45, -164, 90, 10, 5); g.fill();
  } else {
    fillShape(g, "M-40 -138 Q-36 -160 -12 -165 Q12 -176 38 -156 Q48 -190 2 -192 Q-48 -192 -40 -138 Z", hair);
    fillShape(g, "M-24 -176 Q2 -184 22 -168 Q0 -174 -24 -176 Z", "rgba(237,39,143,0.45)");
  }

  // Blush + clipped eyes + catchlights
  const shock = mood === "shock" ? 1 : 0;
  [-1, 1].forEach(s => {
    const ex = 8 + s * 15, ey = -142;
    g.fillStyle = "rgba(255,114,98,0.28)";
    g.beginPath(); g.ellipse(ex, ey + 14, 10, 4.5, 0, 0, TAU); g.fill();
    g.save();
    g.translate(ex, ey);
    g.scale(1, blink * (1 + shock * 0.16));
    g.fillStyle = "#FFFBF2";
    g.beginPath(); g.ellipse(0, 0, 9.5, 7.2, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 0, 9.5, 7.2, 0, 0, TAU); g.clip();
    g.fillStyle = "#76337D"; g.beginPath(); g.arc(2.2, 0, 5.2, 0, TAU); g.fill();
    g.fillStyle = "#230D36"; g.beginPath(); g.arc(2.5, -0.5, 3.4, 0, TAU); g.fill();
    g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(0.5, -2.0, 1.5, 0, TAU); g.fill();
    g.restore();
  });
  g.restore();
}
