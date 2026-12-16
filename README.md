# Lessplained Studio Kit (v3.0 — 3D Physical-World + Kurzgesagt Vector)

Production engine for high-retention explainers (`16:9` Long + `9:16` seamless-loop Short) using **Three.js 3D physical dioramas & hardware cutaways** mixed with **zero-outline Kurzgesagt vector art**, rendered deterministically via headless Chromium (`render-video.mjs`) and mixed with broadcast **Kokoro TTS + procedural Foley/BGM (`-14 LUFS`)**.

## Folder Map
- `RULES.md` & `references/director-playbook.md` — Active spec (**currently locked to `60s Test Mode`**), physical-world 2-Second No-Text rules, zero UI-card ban, and preview delivery gate.
- `examples/styles/` — 8 working full-code reference blueprints (`kurzgesagt-cosmos`, `branch-hardware-3d`, `fern-3d-crime-room`, `machine-cutaway-3d`, `exploded-3d`, `hoog-3d-monolith`, `split-timeline-heist`, `engineering-force-diagram`) ready to render or adapt.
- `package.json` — `three` + `playwright-core` dependencies.
- `research/` — 5-channel benchmark X-rays (`Kurzgesagt`, `Branch Education / Animagraffs`, `Primal Space / Fern`, `Veritasium`, `Zack D. Films`) + `06-technical-specs-cheatsheet.md`.
- `template/runtime/` — `ExplainerStage` (`stage.js`), `createPhysicalWorld` & PBR studio materials (`physical-world.js`), `createThreeStage` (`three-helpers.js`), springs/easings (`motion.js`), cinema camera/captions (`cinema.js`, `cinema-fx.js`), vector glyphs (`primitives.js`), and interactive player HUD (`player.js`).
- `template/render/` — Headless Chromium deterministic video renderer (`render-video.mjs`), Chrome/Playwright launcher (`browser.mjs`), readcheck collision auditor (`readcheck.mjs`), and HTTP `206` Range static server (`server.mjs`).
- `template/audio/` — 48 kHz stereo Foley & BGM synthesizer (`synth_audio.py`) + broadcast vocal-conditioned `-14 LUFS` mixer with twist silence dropouts (`mix_master.py`).
- `assets/logo_src.jpg` — Official circular `@Lessplained` channel mark.
- `COVERED_TOPICS.md` — Already produced topics (never repeat).
