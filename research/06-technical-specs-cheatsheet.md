# Technical & Production Specs Cheatsheet (Synthesized from All 5 Channels)

Use these concrete target ranges when scripting, designing, animating, mixing, and packaging `@Lessplained` Long videos and Shorts.

---

## 1. Script & Narration Timing
| Metric | Long Video (`8–12 min`) | Short Video (`30–50 s`) | Source Benchmark |
|---|---|---|---|
| **Target Runtime** | `8:30 – 11:00` | **`30 – 45 s`** (cap `55 s`) | Kurzgesagt / Zack D. Films |
| **Narration Speed** | `155 – 165 WPM` | `150 – 165 WPM` (zero dead air) | Kurzgesagt / Zack D. Films |
| **Total Word Count** | `1,300 – 1,750` words | **`55 – 95` words** (up to `~120` max for `50s`) | Kurzgesagt / Zack D. Films |
| **Hook Budget** | `0:00–0:05` visual paradox; `0:05–0:30` assumption-break + riddle | **`0:00–0:02.5`** mid-action hook + visual cut by `2.0 s` | Veritasium / Zack D. Films |
| **Mid-Video Reset** | Open loop every `60–90 s`; visual pattern interrupt every `~45 s` | Mid-Short twist at `~40%` mark | Primal Space / Zack D. Films |
| **Pause Timing** | `0.25–0.45 s` deliberate beat before major twists/payoffs | `0.0–0.2 s` tight pacing; seamless incomplete-clause loop at end | Veritasium / Zack D. Films |

---

## 2. Editing, Shot Selection & Camera Rules
| Metric | Long Video (`16:9`) | Short Video (`9:16`) | Rule / Source |
|---|---|---|---|
| **Average Shot Length (ASL)** | `3.5 – 6.0 s` overall (`2–4 s` in graphic montages; `8–12 s` max in rich evolving setups) | **`1.5 – 3.0 s`** per cut | Veritasium / Zack D. Films |
| **Distinct Visual Worlds / Cuts** | `12–18` chapters/environments with clear Macro → Meso → Micro progression | **`12–20` distinct shots/actions** (NEVER 1 recycled diagram!) | Branch Ed. / Zack D. Films |
| **Camera Motion Rule** | **Steady locked camera** on diagrams/charts, OR **1 slow intentional push-in/pan** per shot. **BAN continuous `sin()` wobble** and **BAN random `VAR` zoom jumps** | Crisp hard cuts (`0.0 s`) between genuinely different scales/angles (`>= 2x` scale shift or new environment) | Branch Ed. / Primal Space |
| **Subject Motion Rule** | Animate **mechanisms/objects inside the scene** across **100% of each sentence** synced to spoken words | Instant physical action matching every spoken verb; dim/ghost inactive background parts | Kurzgesagt / Branch Ed. |
| **Transition Rule** | `0.0 s` hard cuts + audio pre-laps (`~0.15–0.2 s`) or deliberate Z-depth zoom transitions (`0.35 s`) | Strict `0.0 s` hard cuts (avoid slow alpha dissolves) | Primal Space / Zack D. Films |

---

## 3. Visual Design, Color & Lighting
- **Base Canvas & Grading (Blending Kurzgesagt + Primal Space/Fern + Lessplained Identity):**
  - Primary Dark Slate / Cosmic Void: `#0F172A` to `#0D2126` (with subtle radial vignette + fine grain so backgrounds never look sterile)
  - Secondary Elevated Surface: `#1E293B`
  - Crisp Off-White (Text & Highlights): `#F8FAFC` / `#F4F4F4`
  - Primary Signal / Energy / Science Accent: `#38BDF8` (Electric Cyan)
  - Secondary Heat / Warning / Key Focal Accent: `#F59E0B` (Warm Amber) or `#FBBE00`
  - Failure / Danger Alert Accent: `#EF4444` / `#E30050`
  - Inactive / Structural Context (Ghosting rule from Branch Ed.): Desaturated slate `#475569` / `#64748B` at reduced opacity so only the active part pops.
- **Screen Fill:** Hero subject/cutaway fills **65–85%** of the active stage cleanly, with **0 accidental edge cropping** (`hero_cropped_samples == 0`).

---

## 4. Typography, Text Size & Text Movement
- **Fonts:**
  - Clean Geometric Sans (Body / Captions / Callouts): **Montserrat** (Bold/SemiBold) or **Inter**
  - Bold Condensed Headline (Thumbnails / Impact Cards): **Anton** or **Futura ExtraBold**
  - Technical Telemetry / Dates / Numbers: **Monospace** (`JetBrains Mono` / `SF Mono`)
- **Text Movement & Readability:**
  - **Readability Hold Formula:** Labels (`<=3 words`) hold `>= 0.8 s`; headlines hold `max(1.2, 0.3 * words) s`; numbers hold `>= 1.2 s` after count-up lands; diagrams hold `1.5–2.5 s`.
  - **Long Captions:** Single bottom-center dark translucent pill, max 2 short lines (`<= 17 chars/s`), never colliding with callouts.
  - **Short Captions:** Dynamic **2–3 word bounce/highlight chunks** (`White -> Amber/Cyan` on active word) in `62%–75%` height safe band; **keep bottom `22–25%` and right `15–20%` completely clear** of important art/text.
  - **Callout Rule:** Max `2–4` words per callout; leader line terminates on real active object coordinates (never blank space), fading out before the next step arrives. **Prefer ghosting + lighting the active part over slapping 4 callout boxes.**

---

## 5. Audio Engineering (Music, SFX & Mix)
- **Voiceover:** Clean, dead-silent noise floor, warm compression, `0.25–0.45 s` pauses before twists. Audio timeline generated **FIRST** so visuals sync to exact word timestamps.
- **Music (Mood-Matched, Never 1 Repetitive Loop):**
  - Use **dynamic stems/sections**: curious minimalist pulse (setup) → deep sub-bass drone + tension synth (conflict/mystery) → clean silence/drop before reveal → cinematic lift (payoff).
  - Sidechain ducking: **`-14 dB` to `-18 dB` below voice** during speech.
- **SFX & Foley:**
  - Layer **continuous subtle room/ambient bed** (stops sterile cuts) + **crisp mechanical/tactile foley** on every physical motion + **whooshes/risers** on scale cuts + **sub-bass hits** only on major impacts (`-18 to -22 dB` peak, EQ'd clean so dialogue `1–4 kHz` stays unmasked).
- **Master Target:** Two-pass FFmpeg loudnorm to **`-14.0 LUFS` (±0.5)**, **True Peak `<= -1.0 dBTP`**, `48 kHz` AAC stereo.

---

## 6. CTR, Titles & Thumbnails (Packaging Checklist)
- **Unified Promise:** Thumbnail + Title + First 15 seconds must present **ONE identical visual riddle**.
- **Titles:** `35–55` chars (hard cap `< 60`), curiosity-gap or counter-intuitive factual framing (`"Why Vasa Sank in a Light Breeze"`, *"How Digging a Hole Saved Pisa's Tower"* — never generic clickbait).
- **Thumbnails (`1280x720` & `1080x1920`, JPG `< 1.8 MB`):**
  - **1 focal cutaway or physical paradox** filling `45–65%` of the frame against dark high-contrast depth.
  - **0–3 huge bold words max** (`120px` mobile-legible test!) adding a curiosity gap — **never repeat the video title verbatim**.
  - **Zero UI chrome, watermarks, or captions** on thumbnails.
  - Always generate **2–3 variants** ready for YouTube **Test & Compare** A/B testing, and keep visual identity consistent so YouTube calibrates your seed audience fast.
