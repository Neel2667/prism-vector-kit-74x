# Lessplained Studio Kit (v4.0 — Path A: Pure Kurzgesagt Vector Engine)

Self-contained 2.5D Kurzgesagt-style vector animation engine for high-retention explainers (`16:9` Long + `9:16` seamless-loop Short) rendered deterministically via headless Chromium (`render-video.mjs`) and mixed with broadcast **Kokoro TTS + procedural Foley/BGM (`-14 LUFS`)**.

## Folder Map
- `RULES.md` — Active **Pure Kurzgesagt 2D** spec (**locked to `60s Test Mode`**), banning blocky 3D meshes, stick limbs, and glass-card UI filler.
- `template/runtime/kurz_world.js` — Multi-layer Kurzgesagt backdrops (`cosmos`, `oceanDay`, `twilightCity`, `goldenDusk`, `labTeal`, `coralAlert`), zero-outline beveled skylines/blocks, glowing conduits, and expressive `drawKurzBird` / `drawKurzCharacter` rigs.
- `template/logo_data.mjs` — Inline base64 `@Lessplained` logo + `drawChannelBadge()` (zero broken white-circle badges across Vite/Next/static servers).
- `template/kurz_starter.html` — Ready-to-run 3-cut Kurzgesagt sample scene demonstrating birds, city twilight, glowing stress cutaways, and badge placement.
- `examples/styles/kurzgesagt-cosmos/` — Core Kurzgesagt visual grammar benchmark.
- `template/runtime/` — `ExplainerStage` (`stage.js`), springs/easings (`motion.js`), captions/cuts (`cinema.js`, `cinema-fx.js`), vector glyphs (`primitives.js`), GLSL shaders (`shaders.js`), interactive player HUD (`player.js`).
- `template/render/` — Headless Chromium renderer (`render-video.mjs`), Chrome launcher (`browser.mjs`), automated visual QA (`readcheck.mjs`), HTTP `206` Range server (`server.mjs`).
- `template/audio/` — 48 kHz stereo Foley & BGM synthesizer (`synth_audio.py`) + broadcast `-14 LUFS` mixer with twist silence dropouts (`mix_master.py`).
- `COVERED_TOPICS.md` — Already produced topics (never repeat).
