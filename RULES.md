# Studio Production Rules (Lessplained 2.0 Spec)

Read `research/06-technical-specs-cheatsheet.md` and `research/00-index-and-lessplained-gap-xray.md` before coding any scene.

## 1. Packaging & 0–30s Hook (Veritasium + Kurzgesagt)
- **Unified Riddle:** Title (`35–55` chars, `<60`), Thumbnail (`1280x720` & `1080x1920`, `0–3` curiosity words, `45–65%` focal subject, zero captions/UI), and first `15 s` pose ONE exact riddle without spoiling the answer.
- **0–30s Long Cold Open:** `0:00–0:05` mid-action paradox -> `0:05–0:15` break viewer intuition -> `0:15–0:30` lock the core question. Zero roadmaps or pre-hook chapter titles.
- **Mid-Video Retention:** Open curiosity loops every `60–90 s`, visual pattern interrupt every `~45 s`, subtle 3s corner subscribe pill around `4:30` (zero narration pause), end-card comment question in the final `15 s`.
- **Test & Compare Variants:** Include 3 Title + Thumbnail text A/B pairings in `youtube-upload-pack.md`, and verify every thumbnail passes a `160px` mobile-scale instant-read test (`< 0.5 s` clear focal paradox).
- **Topic Lane Consistency:** Keep upcoming episodes anchored tightly in our highest-performing lane (*Hidden Engineering Wonders, Disasters & Everyday Physics Paradoxes*) so YouTube calibrates the seed audience past 1,000 views instead of resetting every upload.
- **Binge Bridge Ending:** Pair the final comment question with a crisp 1-line curiosity tease toward the next related mystery/Short to extend viewer session time.

## 1B. Human Storytelling, Deadpan Wit & Character Reactions (Kurzgesagt + Primal Space)
- **Deadpan Engineering Irony (Zero Forced Jokes):** Never insert cheesy puns, memes, or hype banter. Instead, add **1 dry deadpan understatement every ~60–90 s** right when a number or human decision sounds absurd (*"So they built an industrial ice factory in the middle of the Nevada desert — because of course they did."*).
- **Expressive Kurzgesagt-Grade Characters (`template/art_kit.mjs`):** NEVER draw stick-limb characters (`lineWidth` sticks) or goggle-eye capsules. Use/adapt `drawCharacter()` in `template/art_kit.mjs` (rounded 2-tone Bezier torsos, curved gradient faces, clipped sclera + colored iris + white catchlight eyes, optional helmet/robot visor, blinking/sweating/waving/scratching) and id-free crowd casting.
- **Kurzgesagt Visual Craft (`template/art_kit.mjs` — No Programmer Primitives):**
  - Use **`Path2D(svgPathD)`** organic Bezier silhouettes + **single top-left light source + 2-tone gradients** on every major form (no unshaded flat `fillRect` boxes).
  - Build **3-layer atmospheric stages** (`drawAtelierBg`, `drawSkySeaStage`, `drawCloud` parallax banks, radial `glow()`, twinkling `sparkle()`, drifting dust motes) instead of flat solid dark backgrounds.
  - Replace plain UI boxes/arrows with `drawGlassCard()` (top specular rim + gradient + diagonal sheen) and `drawConduitFlow()` (glowing pipes + comet packets).
  - Never cheat by re-cropping 5 fixed sets across 100 cuts — dedicate **35–50+ genuinely distinct, richly illustrated bespoke scenes** in Long (and **14–16 distinct cuts** in Short). Every scene must be visually self-sufficient (you should understand the concept even with sound muted): replace "text in a rounded box" cards with animated physical metaphors and continuous scale-zoom chains (`map → site → cross-section → microscopic level`).
  - **Self-Critique Visual Gate Before Final Render:** Export keyframe PNGs / contact sheets across every act (`0:00–0:30`, `Act 1–4`, `climax`, `end card`, all Short cuts, and all 4 thumbnails at full-res + `160px`), visually inspect them, and **re-craft any scene that still looks flat, empty, boxy, or repetitive** before rendering the final MP4s.
- **Real Human Pressure & Spoken Rhythm:** Highlight ego, fear, deadlines, and stubborn engineers; write with natural contractions, short 2–4 word pivots (*"Big problem."*, *"Not even close."*), and instant everyday scale anchors for every huge number. Keep **every scale comparison visual rich and visible from frame 1** (`heroFillMean >= 0.65`; never hide the main comparison object at `alpha = 0` during the opening 20% of a cut).

## 2. Shorts Architecture (Zack D. Films)
- **Runtime & Density:** `32–42 s` (`55–85` words @ `150–165 WPM`, zero filler).
- **12–15 Distinct Cuts (`1.5–3.0 s` ASL):** Never trap a Short inside 1 diagram/world. Cut rapidly across exterior -> cutaway -> extreme macro (`>=2.5x`) -> failed experiment -> scale comparison -> payoff.
- **Dynamic Bounce Captions:** `2–3` word highlight chunks (active word pops in `#F59E0B` amber or `#38BDF8` cyan) inside `62%–75%` height safe band (`bottom 24%` & `right 18%` clear). When measuring horizontal word spacing, reserve room for the active word's `scale()` pop + stroke overhang (`+0.16 * fontSize`) so hyphenated/long words (`THIRTY-SEVEN HIDDEN`) never touch adjacent words.
- **Invisible Loop:** Final incomplete spoken clause flows directly into word 1; final visual matches frame 1 without a slow fade. No verbal "like/subscribe" begging.

## 3. Camera, Motion & Scene Polish
- **Zero Camera Wobble / Random Drift:** Never use continuous `sin()`/`cos()` floating sway or random per-beat `(x, y, zoom)` offsets (`BO`/`VAR`). Lock technical cameras steady or use ONE purposeful motivated pan/push-in.
- **0.0s Hard Cuts Only (Pacing Targets):** Ban `0.4–0.5 s` cross-dissolves that create dark half-faded blank frames. Target **`1.5–3.0 s` ASL on Shorts (`12–15` cuts)** and **`3.5–6.0 s` ASL on Long (`90–140` distinct visual cuts across 9 min; never let Long drift to `10+ s` ASL)**.
- **Zero Freeze Pockets (`freezedetect == 0`):** Keep continuous subtle foreground/prop motion (water, particles, gauges, dot-matrix ripple, active card glow) alive across `100%` of each cue — never clamp reveals at `60%` leaving the last 2 seconds frozen.
- **Ghost Clutter (`Branch Education`):** Dim inactive structure to `~40%` slate `#475569` while highlighting only the active mechanism (`#38BDF8`, `#F59E0B`, `#EF4444`) over `#0F172A`–`#0D2126` dark background + stationary grain/vignette.
- **Full Collision Guard:** Register ALL HUD counters, gauges, dials, captions, logo watermark, end card, and callouts into one shared collision check (`0` overlaps, `0` unintended cropped hero edges, `>= 65%` hero screen fill).

## 4. Audio Design (Primal Space + Epic Mountain)
- **Voice-First Timing & Broadcast Vocal Chain:** Generate Kokoro narration (`af_heart` or `am_michael`, `0.25–0.45 s` pauses before twists) FIRST and retime all cues to measured audio durations. Always condition/level the raw voice stem (`highpass 75 Hz`, gentle `2.8:1` compression + `-1.8 dB` limiter) BEFORE mixing so one consonant peak never shrinks the entire narration.
- **Clean Atmospheric Mix (Zero Noise Walls / Zero Foley Spam):** Keep room/wind ambience ultra-subtle (`<= -28 dB` below voice, soft `< 300 Hz` warm air only — NEVER unducked `6x` white-noise ocean/crowd static), never spam repetitive `while` loops of footsteps/ticks/sawtooth creaks/highpass white-noise `hiss` under speech, use **0.3–0.5 s complete music+ambience silence dropouts before major twists**, and use soft warm tactile accents (`<= -18 dB` below voice).
- **Master Target:** Sidechain duck music (`-16 dB`), ambience (`-12 dB`), and accent SFX cleanly under speech; two-pass FFmpeg loudnorm to `-14.0 LUFS (±0.5)`, `<= -1.0 dBTP`, `48 kHz` AAC.

## 5. Mandatory Standalone Deliverables & Playable Webpage Display
Render ALL final deliverables into `./publish/` AND show/play them directly on the served webpage (do NOT build download-link tables, `<a download>` managers, or Next.js `fs.statSync` wrappers that fall back to `"is rendering…"`):
- Render cleanly at `30 fps`, `-crf 19 -preset fast`, `-maxrate 8M` into `./publish/`:
  - `./publish/<slug>_long_1080p.mp4` (`1920x1080`, `30` fps, H.264 `yuv420p`)
  - `./publish/<slug>_short_1080x1920.mp4` (`1080x1920`, `30` fps, H.264 `yuv420p`)
  - `./publish/<slug>_thumb_16x9_1280x720.jpg` (plus Variant B & C 16:9 JPGs) & `./publish/<slug>_thumb_9x16_1080x1920.jpg` (`< 1.8 MB`)
  - `./publish/<slug>_long.srt` & `./publish/<slug>_short.srt`
  - `./publish/youtube-upload-pack.md`
- **Show directly on the webpage:** Serve `./publish/` statically (e.g. `public/publish/` or `template/serve.mjs` supporting HTTP `206` byte ranges) and embed BOTH playable MP4s directly on the main page with standard `<video controls preload="metadata" src="/publish/<slug>_long_1080p.mp4">` and `<video controls loop preload="metadata" src="/publish/<slug>_short_1080x1920.mp4">` players, show all 4 thumbnail `<img>` previews, and render the SRTs & `youtube-upload-pack.md` copy cleanly so the user can watch and grab them right off the page.
- **Verify playable streams before finishing:** Run `curl -sI` on both `<video src>` URLs against the running server (`HTTP 200` + `Content-Type: video/mp4` + `Content-Length > 5000000`) and verify the rendered page HTML embeds both `<video` players directly (never `"is rendering..."` or placeholder states).
