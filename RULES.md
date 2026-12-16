# Studio Production Rules (Lessplained 4.0 Spec — Path A: Pure Kurzgesagt 2D Vector Engine)

Read `research/01-kurzgesagt-xray.md`, `research/06-technical-specs-cheatsheet.md`, and study `examples/styles/kurzgesagt-cosmos/demo/index.html` + `template/runtime/kurz_world.js` BEFORE writing any scene code.

## 0. Current Test Mode Lock (ACTIVE RIGHT NOW)
We are locking the **Pure Kurzgesagt Vector look**, audio mix, and root preview streaming at **1-minute duration** before scaling back up to 10 minutes:
- **Long (`16:9`, `1920×1080`, `30 fps`):** **`55–65 s`** (`14–18` hard cuts, `3.2–4.5 s` ASL, `145–170` words, `3` chapters, subtle `3 s` corner subscribe pill at `0:30`, end-card comment question in final `10 s`).
- **Short (`9:16`, `1080×1920`, `30 fps`):** **`50–62 s`** (`18–24` rapid hard cuts, `2.0–3.0 s` ASL, `135–160` words, dynamic 2–3 word bounce captions in `62%–75%` band with `right 18%` clear, seamless loop back to word 1 / frame 1).

*(Only switch back to `9–10 min Long` after this 60s Kurzgesagt test passes visual inspection.)*

---

## 1. Strict Pure Kurzgesagt Visual Craft (ZERO Blocky 3D / ZERO Card Templates)
- **BAN RAW THREE.JS `BoxGeometry` / `CylinderGeometry` BLOCKS:** Do **NOT** use `physical-world.js` / `three-helpers.js` / `new THREE.BoxGeometry` for buildings, bridges, bolts, or characters — raw procedural 3D meshes in 1-shot prompts look like dull grey/beige CAD blocks. Build **100% pure Kurzgesagt 2D Vector Canvas scenes** using `ExplainerStage` (`template/runtime/stage.js`) + `template/runtime/kurz_world.js`.
- **BAN FLOATING UI / SAAS CARDS & SLIDES:** Never create rounded glass checklists, numbered flowchart cards, speech-bubble `talk` slides, or flat rectangle bar-chart slides (`0` dashboard UI card scenes).
- **Mandatory Kurzgesagt Visual Grammar (`kurz_world.js` + `examples/styles/kurzgesagt-cosmos`):**
  1. **Vibrant Saturated Worlds, Never Empty Mud/Beige Voids:** Always start scenes with multi-layer depth via `drawKurzBackdrop` (`cosmos`, `oceanDay`, `twilightCity`, `goldenDusk`, `labTeal`, `coralAlert`), nebula blooms, parallax `drawKurzCloud` banks, light rays, and foreground haze/particles.
  2. **Zero Uniform Black Outlines:** Never draw cartoon black strokes around objects/characters. Separate overlapping elements using **dark-neighbor color fills + 2-tone shadow planes + top-left specular rims** (`drawBevelBlock`, `fillShape`).
  3. **Signature Kurzgesagt Cast (`drawKurzBird` & `drawKurzCharacter`):** NEVER draw stick-limb `lineWidth` arms/legs or round goggle-glasses circles! Use `drawKurzBird` (feathered bird narrator/crew with tear-drop wings & glossy beak) and `drawKurzCharacter` (broad curved coats, organic Bezier arms, clipped eyes with colored iris + white catchlight).
  4. **Inline Logo Guarantee (`template/logo_data.mjs`):** NEVER load the channel badge via relative `/assets/logo_src.jpg` URL (which renders as a blank white circle when Next.js/Vite root differs). ALWAYS import `{ loadChannelLogo, drawChannelBadge } from "/template/logo_data.mjs"` so the crisp `@Lessplained` emblem renders cleanly on every frame.
  5. **Full-Frame Scale & Diversity (No Tiny Centered Cutaways):** Fill **60–85%** of frame area on every mechanical cutaway/macro shot (zoom big on bolts, gears, flames, cross-sections, sparks, foreground foliage/pipes, never a tiny `20%` bar floating in an empty gradient). **Max `2` uses** of any single stage layout in the 60s Long (`>= 8–10` genuinely distinct compositions) and **>= 12** in the Short.
  6. **Zero Camera Wobble / Zero Cross-Dissolves:** Steady framing or smooth directional dolly/zoom push-ins (`st.useCamera(...)`), `0.0 s` hard cuts, zero frozen spans > `2 s`.
  7. **Zero Text Collisions (`template/render/readcheck.mjs`):** Register all text via `stage.drawText(...)` (`<= 1` punchy borderless label per scene in Long) and run `readcheck.mjs --aspect both` (`0` out-of-frame boxes, `0` collisions).

---

## 2. Packaging, Narration & `-14 LUFS` Audio
- **Unified Riddle:** Title (`<60` chars), `3 × 1280×720` A/B/C JPG thumbnails + `1 × 1080×1920` JPG thumbnail (`0–3` curiosity words never repeating title words, legible at `160 px` width, `< 1.8 MB`), and first `10 s` pose ONE exact paradox.
- **Topic Lane:** Strictly inside *Hidden Engineering Wonders, Disasters & Everyday Physics Paradoxes*; never repeat any topic in `COVERED_TOPICS.md` or the user's live tracking sheet.
- **No Unnecessary AI Disclosure Flags:** Stylized 2D vector explainer animations with standard narrator audio do NOT use realistic deepfakes — NEVER instruct uploaders/schedulers to set YouTube `syntheticMedia=true` (`containsSyntheticMedia`), and do NOT add `"synthetic"`/AI disclaimers into `youtube-upload-pack.md` descriptions.
- **Voice-First Timing:** Generate Kokoro narration (`af_heart` or `am_michael`, `155–165 WPM`) FIRST, lock `manifest_*_timed.json`, then mix via `template/audio/mix_master.py` + `synth_audio.py` (`highpass=75`, EQ, compressor, stereo Foley, `-16 dB` ducked BGM, `0.40 s` `--drops` silence dropouts before twists, two-pass FFmpeg loudnorm to `-14.0 LUFS ± 0.5`, `<= -1.0 dBTP`, `48 kHz` stereo AAC).
- **Headless Render:** Render via `template/render/render-video.mjs` (`30 fps`, `yuv420p`, `bt709`), verify with `ffprobe`, `ebur128`, `freezedetect`, and visually inspect contact sheets + all 4 thumbnails.

---

## 3. Root Preview & Playable Delivery (NO Broken Preview)
1. Inspect workspace root `package.json`, `vite.config.*` / `next.config.*`, and running web server FIRST.
2. Remove `viteSingleFile()` if using Vite (`vite-plugin-singlefile` breaks `/publish/*.mp4` static serving). Never spin up a hidden orphan port without building `dist/`.
3. Copy ALL final deliverables into root `./public/publish/` (and `./dist/publish/` if serving `dist/`) and support HTTP `206` byte-range requests on `/publish/*.mp4`.
4. Embed `<video controls preload="metadata" src="/publish/<slug>_long_1080p.mp4">` and `<video controls loop preload="metadata" src="/publish/<slug>_short_1080x1920.mp4">`, all 4 thumbnail `<img>` previews, and downloadable links/SRTs/upload pack directly on the main page.
5. Verify with `curl -r 0-1023 -i http://127.0.0.1:<ACTIVE_PORT>/publish/<slug>_long_1080p.mp4` (and short) that both return `HTTP/1.1 206 Partial Content`, `Content-Type: video/mp4`, and `Content-Length > 1000000` before finishing.
