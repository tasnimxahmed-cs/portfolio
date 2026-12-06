# DESIGN.md: tasahmed.com design system

Direction: **Plasma layout with the Signal scope** (design canvas "Portfolio Directions", artboard 4; reference copy in `docs/design/home-mockup.dc.html`). The site is a deep-space instrument panel with two channels: **CH1 Software** in mint and **CH2 A Cappella** in amber. The hero is a real oscilloscope trace of Tas's own beatbox sample.

## 1. Color tokens

Dark is the default and the designed hero look. Light follows the system setting. The scope panel stays dark in both themes.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--color-bg` | `#05080A` | `#F6F8F7` | Page background |
| `--color-bg-band` | `#081013` | `#EEF3F1` | Alternating section bands (Mission Log, Lab, Footer) |
| `--color-surface` | `#0A1013` | `#FFFFFF` | Cards |
| `--color-surface-2` | `#0E171B` | `#E7EEEB` | Chips, quiet controls |
| `--color-scope` | `#060B0D` | `#060B0D` | Scope panel, Sky card (always dark) |
| `--color-grid` | `#0F1A1E` | `#0F1A1E` | Scope graticule |
| `--color-border` | `#172126` | `#D9E2DE` | Dividers, card borders |
| `--color-border-strong` | `#2A3A3F` | `#B9C7C1` | Secondary buttons, toggles |
| `--color-text` | `#EAF4F1` | `#0B1512` | Headings, primary text |
| `--color-text-2` | `#BFD0CA` | `#33443E` | Body text |
| `--color-muted` | `#93A6A0` | `#586A63` | Labels, meta, dates |
| `--color-ch1` | `#6EF5C2` | `#0E7A57` | CH1 accent: links, primary buttons, project numbers |
| `--color-ch1-glow` | `#B9FBE2` | `#B9FBE2` | Scope trace core, link hover |
| `--color-on-ch1` | `#04140E` | `#FFFFFF` | Text on CH1 fills |
| `--color-ch2` | `#F5B94A` | `#9A5F00` | CH2 accent: music, sequencer steps, commission button |
| `--color-ch2-dim` | `#4A3E22` | `#E6D3AE` | Inactive spectrum bars |
| `--color-on-ch2` | `#1A1204` | `#FFFFFF` | Text on CH2 fills |
| `--color-moon` | `#DCE8E4` | `#DCE8E4` | Moon disc |
| `--color-scope-edge` | `#111B1F` | `#111B1F` | Scope band top and bottom border (always dark) |
| `--color-scope-axis` | `#16252A` | `#16252A` | Scope center line (always dark) |
| `--color-moon-dark` | `#121D21` | `#121D21` | Unlit side of the moon disc (always dark) |
| `--color-error` | `#FF8F7A` | `#B42318` | Form field errors and their border |

Measured contrast (WCAG): muted on bg 7.85:1; text-2 on bg 12.5:1; CH1 on bg 14.8:1; CH2 on bg 11.4:1; light muted 5.4:1; light CH1 5.0:1; light CH2 4.9:1; error on bg 9.0:1, light error 6.1:1. Any new pair must reach 4.5:1 for text and 3:1 for UI.

Rules: never put CH1 and CH2 side by side as the only difference between two states (they differ in hue more than lightness). Channel color always comes with a label ("CH1 Software", "CH2 A Cappella").

## 2. Type

Load with `next/font` (self-hosted): Space Grotesk 500/600/700, Inter 400/500/600, JetBrains Mono 400/500.

| Role | Font | Size / line height | Tracking | Notes |
|---|---|---|---|---|
| Display (name) | Space Grotesk 700 | clamp(56px, 8vw, 112px) / 0.92 | -0.04em | One per page |
| H2 | Space Grotesk 600–700 | 44px / 1.05 (mobile 34px) | -0.03em | Section titles |
| H3 large | Space Grotesk 600 | 34px / 1.1 | -0.02em | Featured project |
| H3 | Space Grotesk 600 | 28px / 1.15 | -0.02em | Project rows |
| Stat | Space Grotesk 700 | 40px / 1 | -0.02em | Metrics |
| Body large | Inter 400 | 20px / 1.5 | 0 | Hero tagline |
| Body | Inter 400 | 17px / 1.6 (16px mobile) | 0 | Paragraphs |
| Small | Inter 400–500 | 15px / 1.5 | 0 | Meta, links |
| Label | JetBrains Mono 400–500 | 12px / 1.4, UPPERCASE | 0.08em | Channel labels, readouts, chips |

## 3. Space, layout, shape

- Container: max-width 1200px, side gutters 24px (16px under 400px).
- Spacing scale (px): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 88, 104. Section padding 104 desktop / 72 mobile; project rows 40 vertical.
- Radius: chips 6, readout cards 16, cards 20, headshot 24, buttons and toggles 999 (pill).
- Borders: 1px `--color-border`; metric rules 2px `--color-ch1` on the left.
- Breakpoints: design at 375, 768 and 1440. Layouts use flex-wrap/grid with min widths, so nothing scrolls sideways except the sequencer grid inside its card.

## 4. Components

| Component | Spec |
|---|---|
| Nav | Shared on every page (`docs/design/Nav.dc.html`). Logo mark plus "Tasnim Ahmed"; links Work (`/work`), Music (`/music/arrangements`), Lab, About (`/#about`), Contact (`/contact`); "Sound Off/On" pill toggle (`aria-pressed`); "Resume" outline pill in CH1. Wraps on mobile. Current page link gets `aria-current="page"` and CH1 text. |
| Button | Pill, min-height 44px, 0 20px padding, 15px/600. Variants: primary (CH1 fill), secondary (border-strong outline), CH2 (amber fill), toggle (mono label, border). |
| Chip | Mono 12px, surface-2 background, radius 6, padding 5px 10px. |
| Channel label | Mono label in its channel color: "CH1 · Software", "CH2 · A Cappella". |
| Section header | Channel label above H2; optional action (link or button) aligned bottom-right; wraps under on mobile. |
| Scope hero | Playable two-channel oscilloscope (see §9.2). Full-bleed band, height clamp(220px, 30vw, 380px), dark scope background, 60×26 graticule and center line. Idle: static CH1 (KICK) and CH2 (K SNARE) traces from `trace.json`. Top readouts: "● CH1 Kick · My Voice" / "48 kHz · Live Scope". Bottom-left pad group: "● CH1 Kick K" (CH1 outline), "● CH2 Snare S" (CH2 outline), "Hi-Hat H"; bottom-right "▶ Play Beat Space" primary toggle (`aria-pressed`). Pointer probe: dashed vertical line plus a readout chip "Probe · 43 ms · +0.62". |
| Project row | Outlined number (64px Space Grotesk, transparent fill, 1.5px CH1 stroke, `aria-hidden`), content column (label, title, summary, chips, links), meta column (stats or two mono lines). Rows separated by top borders. |
| Stat | Stat number plus mono label, 2px CH1 left rule. |
| "Also" row | Mono "Also" label plus one sentence linking smaller projects. |
| Mission log | Four columns (wrap to one on mobile); top rule 2px (CH1 for current role, border-strong otherwise); mono date, title, role. |
| Spectrum bars | 56 decorative bars, the first 12 CH2, the rest CH2-dim, 64px tall, `aria-hidden`. Optional gentle animation only when sound is on. |
| Arrangement item | Title (Space Grotesk 20px) · artist (muted) plus "Coming Soon" chip. |
| Latest Release card | Mono "Latest Release" label, title, subtitle ("Live Album · 9 Songs · Mixed and Mastered by Me"), one line, then the Spotify embed itself (152px, radius 12) mounted automatically when the card comes within 800px of the viewport (IntersectionObserver). A same-size skeleton holds the space, so there is no layout shift and no extra click. "Watch on YouTube ↗" below. |
| Sequencer | Rows of 16 steps, 30px tall, radius 6; on = CH2; beat-start columns slightly lighter; row labels mono 112px wide; "▶ Play Loop" CH2 button. Keyboard: arrow keys move, Space toggles; each step is a button with `aria-pressed` and an accessible name ("Throat kick, step 5"). |
| About | Headshot (`/images/headshot.jpg`, 4:5, radius 24, max 400px wide) beside "Hi, I'm Tas.", the bio and a 2×2 fact list (mono label in channel color plus one line). Fact order: Vocal Percussion, Looking Up, Coffee, E-Sports. |
| Footer | Compact, shared on every page (`docs/design/Foot.dc.html`). Row 1: "Let's Build Something." (Space Grotesk 28px), email (CH1, 20px), links "Send a Message →", "GitHub ↗", "LinkedIn ↗", "YouTube ↗"; right side: inline moon (52px SVG) with mono "Tonight's Moon / Waning Crescent · 13%". Row 2 (hairline above, mono 12px): "© [year] Tasnim Ahmed · Designed and Built in NYC" and, right, "Licenses", "Privacy" and the "Motion: Full/Calm" toggle. No big contact block and no Sky card. |
| Form field | Label 14px/500 text-2 above; input 16px, bg background, 1px border-strong, radius 12, min-height 48px, padding 12px 14px; "(Optional)" in muted 400. Errors: error border plus a 14px error line below, linked with `aria-describedby`; focus moves to the first invalid field. |
| Moon readout | Inline in the footer only (replaces the Sky card). Phase name and % lit computed client-side (§7); a neutral placeholder renders on the server. |

## 5. Motion

Superseded by §9 (Experience Layer). Keep the reduced-motion rules: with `prefers-reduced-motion: reduce` or "Motion: Calm", nothing moves except hover color changes.

## 6. Sound

Off by default. The nav toggle and any play control turn it on. The state is stored in localStorage; nothing autoplays. Use the Web Audio API; decode samples on first interaction only. Samples live in `public/audio/vp/` (WAV sources; ship compressed copies such as Opus/AAC for the web).

## 7. Data-driven visuals

- **Scope trace:** generated at build time from a sample by a script (`scripts/make-trace.ts` → `src/data/trace.json`): skip leading silence, take about 140 ms, downsample to 300 points while keeping the waveform's shape, normalize to ±1. Source: `public/audio/vp/KICK.wav`. Keep the script sample-agnostic so the source can change.
- **Moon phase:** computed client-side from the current date (synodic month 29.530588853 days; reference new moon 2000-01-06 18:14 UTC). Show the phase name and % illuminated; draw the lit side correctly (waxing lit on the right, waning on the left, northern hemisphere). Server-render a neutral placeholder to avoid a hydration mismatch.

## 8. Copy style

- Title Case for titles, subtitles, buttons, labels and chips ("See My Work", "Selected Work", "Open to New-Grad SWE Roles · NYC", "Read the Case Study →").
- Sentence case for body text.
- "Resume", never "Résumé". "NYC", not "New York", in the tagline.
- Arrows: "→" for internal links, "↗" for external.
- Exact strings live in `docs/content.md`.


## 9. Experience Layer: Signal + Pulse

The site should feel like an instrument you can play, not a page you scroll past. Every effect is driven by a real signal (audio, scroll, pointer or time), runs on transform/opacity or a canvas, loads after first paint, and switches off with `prefers-reduced-motion` or the footer's "Motion: Calm" toggle. Content is always fully readable and usable with every effect off.

### 9.1 Controls and budgets
- **Motion toggle** in the footer: "Motion: Full" / "Motion: Calm". Default follows `prefers-reduced-motion`; the choice persists in localStorage. Calm = no boot sequence, parallax, decode, count-up, magnetic pull or page transitions; the signal thread renders fully drawn; hover color changes stay.
- **Loading:** every module in this section is a dynamic import started after first paint (`requestIdleCallback`, with a timeout fallback) and only for elements in or near the viewport. First-load JS on `/` may grow by at most 40 KB gzipped.
- **Performance:** 60 fps on a mid-range laptop; `requestAnimationFrame` loops pause when the tab is hidden or their element is offscreen; canvas DPR capped at 2. LCP < 2.5 s, CLS 0, INP < 200 ms stay enforced by Lighthouse CI.
- **Library:** add `motion` (`motion/react`) for scroll-linked values, springs and layout animation. No GSAP, no smooth-scroll hijacking (native scrolling stays).

### 9.2 Live scope (hero signature)
- **Audio graph:** sample sources → per-channel gain → per-channel `AnalyserNode` (fftSize 2048) → master → destination. Kick routes to CH1; snare and hats route to CH2.
- **Rendering:** a `<canvas>` layered over the static SVG traces. While audio plays (plus a 400 ms tail), draw each analyser's time-domain data every frame. Phosphor persistence: instead of clearing, paint the scope background at 18% alpha each frame, so traces leave a short afterglow. Two passes per trace: 8px at 25% alpha (glow), then 2px core (`--color-ch1-glow` / `--color-ch2`). When audio stops, cross-fade back to the static traces over 300 ms.
- **Pads:** "● CH1 Kick" (K), "● CH2 Snare" (S), "Hi-Hat" (H) each play one sample and flash their border. "▶ Play Beat" (Space) toggles a 2-bar loop (reuse `src/lib/loop-pattern.ts`) scheduled on the AudioContext clock with a lookahead scheduler (25 ms timer, 100 ms ahead). Shortcuts work only while the hero is in view, no field has focus and no modifier key is held; expose them with `aria-keyshortcuts`.
- **Probe:** on fine pointers, a dashed vertical line follows the pointer inside the scope with a readout chip ("Probe · 43 ms · +0.62": time across the 140 ms window and the CH1 value at that point). On touch, a tap places the probe.
- **Boot sequence** (first visit per session only, ≤ 1.4 s, never blocks content or delays the H1): a bright horizontal line grows from the center (scaleX 0 → 1, 280 ms, ease-out), the graticule fades in (200 ms), then the CH1 trace draws left to right (stroke-dashoffset, 900 ms) with CH2 following 150 ms later. The H1 and buttons render immediately; they are the LCP and must not be hidden.
- **Parallax:** while scrolling past the hero, the graticule moves at 0.15× scroll and the traces at 0.08×, and the scope dims to 40% opacity by 70vh. Fine pointers only: on touch devices the hero stays put, since the SVG repaint is too costly on slow phones.

### 9.3 Signal thread (scroll)
- At ≥ 1280px wide, a 1px vertical trace runs down the left gutter (centered in the space beside the 1200px container). It draws as you scroll (Motion `useScroll` → `pathLength`), with a small wave "blip" at each section start.
- Each section has a node dot and a mono label ("CH1 · Work", "CH1 · Mission Log", "CH2 · Music", "Lab", "About"). A node lights and pulses once when its section's top crosses 50% of the viewport. The thread's color is CH1 in software sections and CH2 in music sections, cross-fading at the boundary (sections carry `data-channel`).
- Under 1280px: a 2px progress hairline in the current channel color at the top of the viewport instead.

### 9.4 Pulse (sound-reactive)
When sound is on and audio is playing, compute the RMS of the analysers each frame and write it to one CSS variable, `--pulse` (0–1), set on the logo wave, the scope and the Sound pill (a non-inherited `@property`, so each frame restyles only those three, not the page). Use it for the glow on the logo wave, the scope border, the Sound pill and the live spectrum bars in the music section (which switch from static to the analyser's frequency data while audio plays). `--pulse` is 0 whenever nothing plays.

### 9.5 Reveals and micro-interactions
- **Section headings** "decode" once on entering: characters resolve left to right from the set `01/<>_` over 350 ms. The real text is in the DOM from the start (screen readers read it; the effect is `aria-hidden` overlay spans).
- **Stats** count up once (900 ms, ease-out) with `font-variant-numeric: tabular-nums` and a reserved width, so nothing shifts. "~$300 → ~$1k" animates the arrow drawing, then the second value.
- **Mission log** top rules draw left to right (400 ms, 60 ms stagger).
- **Project rows:** on hover/focus, the outlined number fills with its channel color (200 ms) and a faint waveform signature sweeps behind the row (stroke-dashoffset, 600 ms). On fine pointers, primary buttons are magnetic (max 6px pull, spring).
- **Links:** on hover the underline becomes a small sine wave (SVG mask), 150 ms.
- **Page transitions:** use the View Transitions support in Next.js 16 (read the bundled docs for the current API) for a "channel switch": a horizontal scanline wipe (clip-path) over 250 ms between routes. No fallback animation where unsupported.

### 9.6 Easter eggs (cheap, optional)
- With sound on, number keys 1–8 play the eight samples from anywhere (not while typing). The footer shows "Press 1–8" in mono once sound has been turned on.

## 10. Page templates (designs in `docs/design/`)

| Route | Mockup | Notes |
|---|---|---|
| `/` | `Home.dc.html` | Updated hero pads, Latest Release auto-embed, compact footer |
| `/contact` | `Contact.dc.html` | Topic control (Job Opportunity / Arrangement Commission / Something Else) swaps fields; `?topic=commission` preselects. Primary button is CH2 amber for commissions. Success state shows the ack trace and "Message Received." |
| `/work` | `Work.dc.html` | All projects with filters (All, Full-Stack, Data and Finance, Audio and C++), cards with a 120px waveform header, outlined number and status |
| `/work/full-score` | `CaseFullScore.dc.html` | Long-form case study: overview grid, results, numbered sections (Problem, What I Built, How a Ticket Flows, The Hard Part, What I Cut, A Bug I Owned, Timeline, How I Used AI), next-project link |
| `/music/arrangements` | `Arrangements.dc.html` | Catalog: sidebar filters (Voicing, Difficulty, Features), sort, cards with a demo-snippet player, "How Buying Works" band |
| `/music/arrangements/[slug]` | `Arrangement.dc.html` | Detail: demo player, purchase card ("Checkout Coming Soon" disabled), Free Preview (sample pages + voice ranges), Full Package (locked files), FAQ, more arrangements |
| `/orders/[token]` | `Order.dc.html` | Post-purchase downloads page, Processing state, resend-link form. Build later with commerce (`docs/commerce.md`); for now a `noindex` demo route with mock data is fine |

Shared components: `Nav.dc.html`, `Foot.dc.html`. Brackets like `[Voicing]` in mockups mean the fact is still missing: render them through the `[TODO: …]` placeholder, never as invented values.
