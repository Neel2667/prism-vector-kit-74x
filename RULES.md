# Studio Production Rules (Lessplained 3.0 Spec — 3D Physical World + Kurzgesagt Vector)

Read `references/director-playbook.md`, `research/06-technical-specs-cheatsheet.md`, and `research/00-index-and-lessplained-gap-xray.md` before coding any scene. Inspect the working blueprints in `examples/styles/` (`kurzgesagt-cosmos`, `branch-hardware-3d`, `fern-3d-crime-room`, `machine-cutaway-3d`, `exploded-3d`, `hoog-3d-monolith`, `split-timeline-heist`, `engineering-force-diagram`) as your exact visual quality bar.

## 0. Current Test Mode Lock (ACTIVE RIGHT NOW)
We are currently locking the visual quality, audio mix, and web preview pipeline at **1-minute duration** before scaling back up to 10-minute episodes:
- **Long (`16:9`, `1920×1080`, `30 fps`):** **`55–65 s`** (`14–18` hard cuts, `3.2–4.5 s` ASL, `145–170` words, `3` chapters, subtle `3 s` corner subscribe pill at `0:30`, end-card comment question in the final `10 s`).
- **Short (`9:16`, `1080×1920`, `30 fps`):** **`50–62 s`** (`18–24` rapid hard cuts, `2.0–3.0 s` ASL, `135–160` words, dynamic 2–3 word bounce captions, invisible loop back to frame 1).

*(Only switch back to `9–10 min Long` when explicitly instructed after a 60s test passes visual & preview inspection.)*

---

## 1. Visual Craft & Anti-Slop Rules (No SaaS Cards, No Toy Primitives)
- **Strict Anti-Card / Anti-Dashboard Ban:**
  - **NEVER** create floating rounded glass-card UI boxes (`drawGlassCard` checklists, bullet rows, flowcharts, Trello cards, bar-chart slides, or speech-bubble dialogue panels).
  - You must visually tell the story with **physical metaphors, 3D mechanisms, and illustrated scenes** so a viewer understands what happened even with sound muted (`0` filler UI-card scenes in the episode).
- **Mandatory 3D + 2D Cinema Mix (`template/runtime/`):**
  - Use **`ExplainerStage`** (`template/runtime/stage.js`) + **`createPhysicalWorld` / `createThreeStage`** (`Three.js` ACES Filmic lighting, warm key + cool rim, procedural metallic/copper/concrete PBR materials, shadows, and 3D-projected leader lines) for mechanical cutaways, architectural spaces, physics forces, and exploded mechanisms (*Branch Education / Fern / Hoog* quality).
  - Use **Kurzgesagt Zero-Outline Vector Scenes** on the 2D Canvas (`Path2D` broad Bezier shapes, dark-neighbor separation, ZERO uniform black cartoon outlines, atmospheric haze, layered worlds, expressive eyes with catchlights — see `kurzgesagt-cosmos` grammar) for environments, crowds, micro/macro scale jumps, and human stories.
- **Hard Scene Diversity Cap:**
  - **Maximum `2` uses** of any single scene set/3D stage across the entire 60s Long (`>= 8` completely distinct scenes/cameras across 14–18 cuts), and **maximum `2` uses** in the Short (`>= 12` distinct scenes/cuts). Never stretch 4–5 drawings over the whole video.
- **Zero Camera Wobble / Zero Cross-Dissolves:**
  - Use purposeful directional push-ins, orbital 3D cranes, or steady framing (`0.0 s` hard cuts or crisp 0.15s whip/flash accents; never dark half-faded 0.5s dissolves, never continuous `sin()` camera wobble).
- **Zero Text Collisions (`template/render/readcheck.mjs`):**
  - Draw all text via `stage.drawText(...)` and run headless `readcheck.mjs` on BOTH `16:9` and `9:16` (`0` out-of-frame boxes, `0` collisions, `0` blank/frozen spans). Keep lettering borderless and crisp (`<= 3` short labels/scene, never crowding mechanics).

## 2. Packaging & Retention Beat Rules
- **Unified Riddle:** Title (`35–55` chars, `<60`), Thumbnails (`3` × `1280×720` A/B/C variants + `1080×1920`, `0–3` punchy curiosity words, zero UI clutter, legible at `160 px` width), and first `10 s` pose ONE exact paradox without spoiling the answer.
- **Topic Lane Discipline:** Stay inside *Hidden Engineering Wonders, Disasters & Everyday Physics Paradoxes*; never repeat any topic in `COVERED_TOPICS.md` or the user's live tracking sheet.
- **Short Invisible Loop:** Final spoken incomplete phrase flows seamlessly into word 1; final visual frame seamlessly continues into frame 1. Zero verbal "like/subscribe" begging inside Shorts.
- **Human Rhythm & Deadpan Wit:** Contrast real human stakes with 1 crisp dry understatement per act (*"Because nobody had checked the napkin math."*), clear contractions, and immediate scale anchors.

## 3. Audio Pipeline (`Kokoro TTS` + `template/audio/synth_audio.py` & `mix_master.py`)
- Generate Kokoro narration (`af_heart` or `am_michael`, `155–165 WPM`) FIRST and export exact cue timings (`manifest_*_timed.json`) before locking visual cut timestamps.
- Apply broadcast vocal EQ/compression/limiting (`highpass=75`, subtle presence boost, `2.8:1` compressor, `-1.8 dB` limiter) before mixing.
- Layer stereo `synth_audio.py` Foley (`whoosh`, `pop`, `click`, `sub_drop`, `riser`, `chime`, `data_tick`, `stamp`) + filtered BGM underscore (`editorial_pulse`, `docu_drone`, etc.) ducked `-16 dB` under voice + `0.40 s` complete music silence dropouts (`--drops`) before twists.
- Two-pass FFmpeg loudnorm to `-14.0 LUFS (±0.5)`, `<= -1.0 dBTP`, `48 kHz` stereo AAC (`192k`). Verify with FFmpeg `ebur128` + `freezedetect`.

## 4. Headless Render Engine (`template/render/render-video.mjs`)
- Render BOTH aspect builds deterministically at `30 fps` (`1920×1080` Long, `1080×1920` Short, `bt709`, `yuv420p`) via Chromium (`render-video.mjs` + `FFMPEG_BIN` fallback to `ffmpeg-static`).
- Verify `ffprobe`, `ebur128`, `freezedetect` (`0` freezes > `2s`), and visually inspect multi-frame contact sheets + 4 thumbnails before delivering.

## 5. Mandatory Root Preview & Download Delivery (NO Broken Preview)
1. **Inspect Root Preview Server First:** Before serving deliverables, inspect the workspace root's `package.json`, `vite.config.*`, and running web process so the deliverables appear inside the **actual platform preview URL** (never spin up a hidden orphan `vite preview` port without building!).
2. **Disable `viteSingleFile()`:** If `vite.config.ts`/`vite.config.js` includes `vite-plugin-singlefile` (`viteSingleFile()`), **REMOVE `viteSingleFile()`** — single-file bundling breaks serving external `.mp4` assets from `/public/publish/`.
3. **Place Deliverables Where Preview Serves Them:** Copy all final files into root `./public/publish/` (and `./dist/publish/` if serving `dist/`):
   - `<slug>_long_1080p.mp4`
   - `<slug>_short_1080x1920.mp4`
   - `<slug>_thumb_16x9_1280x720.jpg` (+ `_variantB.jpg`, `_variantC.jpg`) & `<slug>_thumb_9x16_1080x1920.jpg`
   - `<slug>_long.srt`, `<slug>_short.srt`, `youtube-upload-pack.md`
4. **Enable HTTP `206` Range Streaming:** Ensure the root dev/preview server handles `Range` byte requests for `.mp4` (via Vite plugin middleware in `vite.config.*` or `template/render/server.mjs`), and embed BOTH playable `<video controls preload="metadata" src="/publish/<slug>_long_1080p.mp4">` and `<video controls loop preload="metadata" src="/publish/<slug>_short_1080x1920.mp4">` plus direct `<a>` links & Neat Download URLs cleanly on the main page.
5. **Live HTTP Verification Gate Before Finishing:** Run `curl` against the **running root preview port** and verify:
   - `curl -sI http://127.0.0.1:<ACTIVE_PORT>/publish/<slug>_long_1080p.mp4` -> `200 OK`, `Content-Type: video/mp4`, `Content-Length > 1000000`
   - `curl -s -r 0-1023 -D - http://127.0.0.1:<ACTIVE_PORT>/publish/<slug>_short_1080x1920.mp4 -o /dev/null` -> `206 Partial Content`
   - Rendered HTML includes real `<video` tags and `<a href="/publish/...">` (no `"rendering..."` fallback).
