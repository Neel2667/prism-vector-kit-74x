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
- **Expressive Mini-Characters:** Give on-screen workers/citizens/engineers subtle life (blinking eyes, wiping sweat when heat spikes, scratching heads at blueprints, ducking when cracks snap) so the viewer feels human stakes without slowing the story.
- **Real Human Pressure & Spoken Rhythm:** Highlight ego, fear, deadlines, and stubborn engineers; write with natural contractions, short 2–4 word pivots (*"Big problem."*, *"Not even close."*), and instant everyday scale anchors for every huge number.

## 2. Shorts Architecture (Zack D. Films)
- **Runtime & Density:** `32–42 s` (`55–85` words @ `150–165 WPM`, zero filler).
- **12–15 Distinct Cuts (`1.5–3.0 s` ASL):** Never trap a Short inside 1 diagram/world. Cut rapidly across exterior -> cutaway -> extreme macro (`>=2.5x`) -> failed experiment -> scale comparison -> payoff.
- **Dynamic Bounce Captions:** `2–3` word highlight chunks (active word pops in `#F59E0B` amber or `#38BDF8` cyan) inside `62%–75%` height safe band (`bottom 24%` & `right 18%` clear).
- **Invisible Loop:** Final incomplete spoken clause flows directly into word 1; final visual matches frame 1 without a slow fade. No verbal "like/subscribe" begging.

## 3. Camera, Motion & Scene Polish
- **Zero Camera Wobble / Random Drift:** Never use continuous `sin()`/`cos()` floating sway or random per-beat `(x, y, zoom)` offsets (`BO`/`VAR`). Lock technical cameras steady or use ONE purposeful motivated pan/push-in.
- **0.0s Hard Cuts Only:** Ban `0.4–0.5 s` cross-dissolves that create dark half-faded blank frames.
- **Zero Freeze Pockets (`freezedetect == 0`):** Keep continuous subtle prop motion (water, particles, gauges, heat shimmer) alive through beat tails, and animate mechanisms across 100% of each spoken sentence.
- **Ghost Clutter (`Branch Education`):** Dim inactive structure to `~40%` slate `#475569` while highlighting only the active mechanism (`#38BDF8`, `#F59E0B`, `#EF4444`) over `#0F172A`–`#0D2126` dark background + stationary grain/vignette.
- **Full Collision Guard:** Register ALL HUD counters, gauges, dials, captions, logo watermark, and callouts into one shared collision check (`0` overlaps, `0` unintended cropped hero edges, `65–85%` hero screen fill).

## 4. Audio Design (Primal Space + Epic Mountain)
- **Voice-First Timing:** Generate Kokoro narration (`af_heart` or `am_michael`, `0.25–0.45 s` pauses before twists) FIRST and retime all cues to measured audio durations.
- **Cinematic Mix:** Replace bare oscillator arpeggios with atmospheric tension pads/drones, subtle continuous room/environmental ambience, **0.3–0.5 s complete music silence dropouts before major twists**, and realistic material foley (`-18 to -22 dB`).
- **Master Target:** Sidechain duck BGM `-14 to -18 dB` under speech; two-pass FFmpeg loudnorm to `-14.0 LUFS (±0.5)`, `<= -1.0 dBTP`, `48 kHz` AAC.

## 5. Mandatory Standalone Deliverables (`./publish/`)
Never omit `.mp4`s or `.jpg` thumbnails from downloads. Deliver directly:
- `./publish/<slug>_long_1080p.mp4` (`1920x1080`, `30` or `60` fps, H.264 `yuv420p`)
- `./publish/<slug>_short_1080x1920.mp4` (`1080x1920`, `30` or `60` fps, H.264 `yuv420p`)
- `./publish/<slug>_thumb_16x9_1280x720.jpg` & `./publish/<slug>_thumb_9x16_1080x1920.jpg` (`< 1.8 MB`)
- `./publish/<slug>_long.srt` & `./publish/<slug>_short.srt`
- `./publish/youtube-upload-pack.md`
