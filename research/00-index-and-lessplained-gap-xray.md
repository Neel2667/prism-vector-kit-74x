# @Lessplained Channel Research Index & Side-by-Side Gap X-Ray

This folder is the complete benchmark reference built from dissecting **5 leading YouTube explainer channels** alongside real metrics and code from `@Lessplained` **Episodes 34, 35, and 36**.

---

## Files in This Folder
1. [00-index-and-lessplained-gap-xray.md](./00-index-and-lessplained-gap-xray.md) — Executive comparison matrix + exact gaps found in Lessplained + target `@Lessplained` 2.0 formula
2. [01-kurzgesagt-xray.md](./01-kurzgesagt-xray.md) — Vector 2.5D palette (`#0D2126`, `#FFFF3D`, `#E30050`), scale zoom chains, `160–165 WPM`, Epic Mountain sound design
3. [02-branch-education-animagraffs-xray.md](./02-branch-education-animagraffs-xray.md) — Macro → Meso → Micro cutaways, ghosting clutter, steady orthogonal camera discipline, skeuomorphic mechanical SFX
4. [03-primal-space-fern-xray.md](./03-primal-space-fern-xray.md) — Atmospheric documentary grading, investigative loops, sub-bass drones & foley, poster thumbnails
5. [04-veritasium-xray.md](./04-veritasium-xray.md) — 0–30s cognitive dissonance hook, title+thumbnail synergy, A/B testing, breaking out of the 1,000-view seed gate
6. [05-zack-d-films-xray.md](./05-zack-d-films-xray.md) — 25–45s Shorts formula, `1.5–3s` visual cuts, word-synced action, bounce captions, >100% APV seamless loops
7. [06-technical-specs-cheatsheet.md](./06-technical-specs-cheatsheet.md) — Exact target numbers (WPM, ASL, hex codes, easing, LUFS, safe zones, CTR packaging)

---

## Side-by-Side Comparison: Big Channels vs. What Lessplained Actually Did (Ep 34–36)

| Dimension | Big 5 Benchmark | Lessplained Observed Reality (Ep 34–36) | Exact Root Cause / Gap |
|---|---|---|---|
| **Long Visual Variety & Framing** | Full-bleed stages, Macro → Meso → Micro cutaways, inactive parts dimmed/ghosted (`Branch Ed.` / `Kurzgesagt`) | **Ep 34:** shrunk islands leaving `40–60%` empty void.<br>**Ep 35:** great multi-world scenes (`harbor`, `stern`, `section`, `inquest`, `ruler`, `seabed`), but `hero_cov_mean: 0.502` (`min: 0.205`) & `40/90` cropped samples | Over-zooming or shrinking boxes instead of designing clean full-bleed compositions with depth/ghosting |
| **Camera Movement** | Steady locked framing on diagrams OR 1 deliberate smooth pan/push-in per beat (`Branch Ed.` / `Primal Space`) | **Ep 35 (`prod/engine.py`):** forced `±14px / ±9px` `sin()` wobble on **every frame** + random `VAR` `(x, y, z)` jumps every ~3s | Prompt said *"no steady image"* → builder faked motion by shaking/drifting the camera instead of animating objects |
| **Per-Sentence Animation** | Objects evolve/dissect/react across **100%** of each sentence synced to voice (`Kurzgesagt` / `Zack D.`) | **Ep 35:** transition finished in `<= 1.0s` (`tr = min(1.0, dur*0.65)`), then held idle with wobble for remaining 2–3s | Animations run on fixed transition timers instead of voice-driven cue progressions |
| **Shorts Structure & Pacing** | **15–22 distinct animated cuts** (`1.5–3.0 s` ASL, `25–45 s` runtime, `50–85` words) + seamless loop (`Zack D. Films`) | **Ep 35 Short (`57.07 s`):** stuck in **1 single scene** (`shortsec`)!<br>**Ep 36 Short (`55.7 s`, `137` words):** stuck in **1 single act** (`stage: 'section'`)! | Single-shot builder puts full effort into Long and cheats on the Short by zooming 1 diagram |
| **Text, Callouts & Captions** | Minimal clinical callouts or dynamic 2–3 word bounce captions synced per word; visuals show action instead of word labels | **Ep 35:** clean captions + `0` UI overlaps, **but** heavy reliance on floating label boxes + `5` off-screen callout anchors in Short (`qc.json`) | Missing automated ghosting/focus highlight; relying on callout tags instead of animated action |
| **Music & Sound Design** | Tension drones, sub-drops, quiet silence before twists, crisp mechanical foley on every motion (`Primal Space` / `Epic Mountain`) | **Ep 35 (`audio.py`):** `-14.1 LUFS` mix & `-13.6 dB` ducking passed technically, **but** repetitive synthetic pad/pluck loops + simple sine SFX (`pop`, `click`, `whoosh`) | No ambient room beds, mechanical foley textures, or dramatic silence dropouts before reveals |
| **Voice & Pacing** | `155–165 WPM` expressive human cadence with `0.25–0.45s` dramatic pauses (`Veritasium` / `Kurzgesagt`) | **Ep 35:** `1552` words / `588.4s` (`~158 WPM`), **Ep 36:** `1543` words / `591.9s` (`~156 WPM`) — speed is right, but Kokoro phrasing stays flat without strategic silence beats | Needs stronger script cadence, dramatic pauses, and emotional emphasis |
| **Packaging, CTR & Niche Calibration** | Title + Thumbnail = 1 curiosity riddle; A/B tested; consistent show identity breaks 1,000-view seed gate (`Veritasium` / `Kurzgesagt`) | **Ep 34:** 0 thumbnails.<br>**Ep 35:** great `138 KB` / `141 KB` JPGs (`SUNK BY A BREEZE` / `THEY KNEW.`).<br>**Ep 36:** 0 thumbnails & 0 MP4s exported in zip (`387 KB`) | Missing delivery enforcement + wide 4-niche swings + unmeasured CTR/30s drop-off analytics |

---

## The @Lessplained 2.0 Hybrid Formula ("Best of All 5 Channels")

When we begin building the upgraded channel pipeline, we combine:
1. **Veritasium's Packaging & 0–30s Cliff-Killer:** Title + Thumbnail + first 15s present ONE irresistible riddle, starting mid-action with an assumption-break.
2. **Kurzgesagt's Palette & Snappy 2.5D Polish:** Rich `#0F172A` dark slate + `#F8FAFC` / `#38BDF8` / `#F59E0B` high-contrast vector blocking, cubic ease curves, ambient life, and voice-first timing.
3. **Branch Education's Macro → Meso → Micro & Steady Camera:** Rock-steady diagrams + smooth directional push-ins (zero `sin()` wobble!), dimming inactive geometry while animating ONLY the active moving failure across 100% of each sentence.
4. **Primal Space / Fern's Documentary Intensity & Soundscape:** Serious, high-stakes narrative tension, sub-bass drops, ambient beds, silence before twists, and real mechanical foley.
5. **Zack D. Films' Shorts Engine:** `30–45 s` tight Shorts (`15–20` distinct visual cuts, `1.5–2.5 s` ASL, dynamic bounce captions, zero recycled single-scene diagrams, seamless loop into Frame 1).
