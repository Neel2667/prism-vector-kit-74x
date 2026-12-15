# Vector Explainer Studio Starter

Self-contained reference architecture and production template for high-retention 2.5D vector explainers (16:9 ~10-minute Long + 9:16 32–42s seamless-loop Short).

## Folder Map
- `RULES.md` — Non-negotiable camera, retention, sound design, and packaging spec.
- `research/` — 5-channel benchmark X-rays (`Kurzgesagt`, `Branch Education / Animagraffs`, `Primal Space / Fern`, `Veritasium`, `Zack D. Films`) + `06-technical-specs-cheatsheet.md`.
- `template/` — Kurzgesagt-grade vector & lighting kit (`art_kit.mjs`), Node Canvas + FFmpeg headless renderer (`driver.mjs`), broadcast vocal-conditioned Kokoro + ducking audio pipeline (`tts_and_audio.py`), and HTTP Range static deliverables server (`serve.mjs`).
- `assets/logo_src.jpg` — Official circular channel mark (embed directly; do NOT draw a fallback icon).
- `examples/ep37-hoover-dam/index.html` — Benchmark reference episode (*Hoover Dam: The 125-Year Heat Problem*). Study its multi-scene 2.5D art, thermal/isometric rendering, and upload-pack formatting — **never reuse its topic or scenes**, and apply the upgrades in `RULES.md` (zero camera wobble, `0.0s` hard cuts, 12–15 Short cuts, kinetic bounce captions, silence dropouts, HUD collision checks).
- `COVERED_TOPICS.md` — Topics already produced (never repeat).
