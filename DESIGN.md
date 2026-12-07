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
| Scope hero | Full-bleed band, height clamp(220px, 30vw, 380px), dark scope background, 60×26 graticule and center line. One CH1 trace of Tas's beatbox phrase, one "▶ Hear My Beatbox" control and a pointer probe. Full spec in §9.3. (The pads in `Home.dc.html` are superseded.) |
| Project row | Outlined number (64px Space Grotesk, transparent fill, 1.5px CH1 stroke, `aria-hidden`), content column (label, title, summary, chips, links), meta column (stats or two mono lines). Rows separated by top borders. The whole row is clickable through its primary link, with hover per §9.8. |
| Stat | Stat number plus mono label, 2px CH1 left rule. |
| "Also" row | Mono "Also" label plus one sentence linking smaller projects. |
| Mission log | Four columns (wrap to one on mobile); top rule 2px (CH1 for current role, border-strong otherwise); mono date, title, role. |
| Spectrum bars | 56 decorative bars, the first 12 CH2, the rest CH2-dim, 64px tall, `aria-hidden`. Optional gentle animation only when sound is on. |
| Arrangement item | Title (Space Grotesk 20px) · artist (muted) plus "Coming Soon" chip. |
| Latest Release card | Mono "Latest Release" label, title, subtitle ("Live Album · 9 Songs · Mixed and Mastered by Me"), one line, then the Spotify embed mounted automatically when the card comes within 800px of the viewport (IntersectionObserver), with a same-size skeleton (no layout shift, no click). **The iframe must be exactly 152px tall** (`height="152"`). Any less and Spotify switches to its 80px compact player. Put the border on an outer wrapper (or use an inset ring), never on the box that sizes the iframe. Set `color-scheme: normal` on the iframe so a light/dark mismatch can never paint a white backdrop. Add a Playwright check that the iframe's height is 152. "Watch on YouTube ↗" below. |
| Sequencer | Rows of 16 steps, 30px tall, radius 6; on = CH2; beat-start columns slightly lighter; row labels mono 112px wide; "▶ Play Loop" CH2 button. Keyboard: arrow keys move, Space toggles; each step is a button with `aria-pressed` and an accessible name ("Throat kick, step 5"). |
| About | Headshot (`/images/headshot.jpg`, 4:5, radius 24, max 400px wide) beside "Hi, I'm Tas.", the bio and a 2×2 fact list (mono label in channel color plus one line). Fact order: Vocal Percussion, Looking Up, Coffee, E-Sports. |
| Footer | Compact, shared on every page (`docs/design/Foot.dc.html`). Row 1: "Let's Build Something." (Space Grotesk 28px), email (CH1, 20px), links "Send a Message →", "GitHub ↗", "LinkedIn ↗", "YouTube ↗"; right side: inline moon (52px SVG) with mono "Tonight's Moon / Waning Crescent · 13%". Row 2 (hairline above, mono 12px): "© [year] Tasnim Ahmed · Designed and Built in NYC" and, right, "Licenses", "Privacy" and the "Motion: Full/Calm" toggle. No big contact block and no Sky card. |
| Form field | Label 14px/500 text-2 above; input 16px, bg background, 1px border-strong, radius 12, min-height 48px, padding 12px 14px; "(Optional)" in muted 400. Errors: error border plus a 14px error line below, linked with `aria-describedby`; focus moves to the first invalid field. |
| Moon readout | Inline in the footer only (replaces the Sky card). Phase name and % lit computed client-side (§7); a neutral placeholder renders on the server. |

## 5. Motion

Superseded by §9 (Experience Layer v2). Keep the reduced-motion rules: with `prefers-reduced-motion: reduce` or "Motion: Calm", nothing moves except hover color changes.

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


## 9. Experience Layer v2: Signal + Pulse

Revised Dec 6 after reviewing v1.1 live. The goal is immersion through **continuity**, not more effects: one signal that changes form as you move through the site (Apple's product pages, not a game). The rules:
- **One idea per moment.** The hero has one interaction, each section has one reveal, and nothing competes with the name and the work.
- **Every effect is tied to something real:** your voice, the scroll position, the pointer, or the site's two channels (CH1 Software in mint, CH2 A Cappella in amber).
- **Native first.** Scroll-linked effects use CSS scroll-driven animations (`animation-timeline: scroll()` / `view()`, Baseline in every major browser since Oct 27, 2026): they run off the main thread with no JS. Motion (`motion/react`, already installed; it's what Framer Motion became) handles pointer-driven springs, layout animations and enter/exit. Route changes use View Transitions. No GSAP, no smooth-scroll libraries (Lenis etc.) and no WebGL/Three.js.
- **Calm and reduced motion:** with "Motion: Calm" or `prefers-reduced-motion`, nothing moves except color and opacity changes on hover/focus, and the page shows each effect's end state.

### 9.1 Budgets
- First-load JS on `/` may grow by at most 40 KB gzipped over v1 (report the number). Every JS effect loads after first paint and only for elements on the page.
- 60 fps on a mid-range laptop. Animate transform, opacity, clip-path and `stroke-dashoffset` only. rAF loops pause offscreen and in hidden tabs. Canvas DPR is capped at 2.
- LCP < 2.5 s, CLS 0 and INP < 200 ms stay enforced by Lighthouse CI.

### 9.2 Removed from v1.1
Delete these; they were noise:
- **Hero pads:** Kick, Snare, Hi-Hat, Play Beat and the two-channel scope.
- **Magnetic buttons.**
- **Heading decode.** It made headings flash after the page appeared.
- **Number keys 1–8.** These move to the Lab in v1.5.
- **The left-gutter signal thread.** At wide widths it floats in empty space and reads as a glitch near the top-left.
- **The progress hairline,** except on the case study page (see §9.5).

### 9.3 Hero: "Your Voice Is the Signal"
The hero has one job: name, role, proof and the two buttons, readable in 5 seconds. The scope is the signature, not a toy; the beat-making lives in the Lab section and, later, `/lab`.
- **Scope band:** unchanged size and graticule. It draws **one** trace in CH1 mint: a short excerpt of a 2-bar beatbox phrase, made from Tas's own samples, from a new `trace.json` (regenerate it with the existing script from a pre-rendered mix of `loop-pattern.ts`, 2 bars at 96 BPM). There are no CH1/CH2 labels inside the scope; those names now mean only Software and A Cappella.
- **Readouts:** top-left "● Signal · My Voice", top-right "48 kHz".
- **Idle:** the trace "breathes". A slow phase drift of 4 seconds per cycle, done with a transform on a seamless double-length path, so it looks alive without being busy. Calm: still.
- **One control:** bottom-right of the scope, a secondary pill "▶ Hear My Beatbox", with a mono hint "2 Bars · 96 BPM" beside it on ≥768px. Clicking it turns sound on, plays the phrase once and turns into "■ Stop". While it plays, the canvas draws the analyser's live waveform with phosphor persistence (paint the background at 18% alpha each frame), then cross-fades back to the static trace after a 400 ms tail. It is a real `<button>` with `aria-pressed`. No keyboard shortcuts.
- **Probe:** on fine pointers, the cursor becomes `crosshair` over the scope (the only custom cursor on the site, because it is a measuring tool there). A thin dashed vertical line follows the pointer, the trace within ±40px of it brightens to `--color-ch1-glow`, and a chip reads "t 43 ms · +0.62". On touch there is no probe.
- **Boot:** first home visit per session only, ≤ 1 s. The center line grows from the middle (280 ms), then the trace draws left to right (600 ms). The H1, tagline, chips and buttons render immediately and never animate in; they are the LCP.
- **Exit (scroll-linked, no pinning):** as the hero scrolls out (a `view()` timeline on the hero, exit range):
  - the trace's amplitude collapses (`scaleY` 1 → 0.08 around the center line) and the scope dims to 35%, so the signal "flatlines" into a bright line
  - the graticule drifts up at 0.15× scroll
  - the Selected Work section's top rule then draws left to right as it enters, so the line visually hands off to the next section

### 9.4 Environment
- **Backdrop (every page):** one fixed, `aria-hidden` layer behind all content:
  - a faint graticule (the 60×26 grid at 3.5% opacity)
  - a soft radial glow at the top center in the current channel color (8% opacity)
  - an edge vignette

  The grid drifts at 0.1× scroll through a CSS scroll timeline. It is the "screen" the whole site lives on.
- **Channel color:** `/work`, `/work/*` and `/contact` use CH1. `/music/*` uses CH2. On `/`, the glow and `::selection` color switch from CH1 to CH2 at the channel switch band (§9.5). Register `--glow` with `@property` as a `<color>` so it interpolates.

### 9.5 Scroll moments (one per section)
- **Selected Work / All Projects cards:** each card's waveform header draws in left to right as it enters (`view()` timeline, `stroke-dashoffset`, entry 0–60%). The outlined number fades from 0.3 to 1 opacity with it.
- **Stats:** count up once on enter (900 ms, ease-out, tabular numbers, reserved width). "~$300 → ~$1k": the arrow draws, then the second value appears.
- **Mission log:** top rules draw left to right with a 60 ms stagger (`view()` timeline).
- **Channel switch band** (home, between Mission Log and Music). This is the immersive moment:
  - **Size:** a full-bleed section 140vh tall with a sticky 100vh inner on ≥768px. On mobile it is 100vh with no sticky inner.
  - **Content:** mono label "CH1 → CH2", Space Grotesk 56px "Switching Channels.", and body text "Off the clock, I beatbox, arrange and mix for Full Score A Cappella."
  - **Center:** a wide scope trace that morphs as you scroll through the band. It starts as a mint square wave (the "digital" signal), cross-fades through a mixed shape, and ends as an amber voice waveform drawn from `k-snare`.
  - **What else changes:** the backdrop glow, the label color and `::selection` all go from CH1 to CH2.
  - **How to build it:** opacity and `stroke-dashoffset` on two or three pre-generated paths, driven by a CSS `view()` timeline, plus an `@property --glow` animation.
  - **Calm:** a normal section showing the final amber state.
- **Music section:** the 56 spectrum bars rise once to their static heights on enter (staggered `scaleY`, 400 ms total).
- **Case study (`/work/full-score`):** a 2px reading-progress line in CH1 under the nav. The section numbers (01–08) light up as their sections reach the middle of the viewport.

### 9.6 Route transitions
Fixes v1.1: the old page stayed fully visible while the new one wiped in over it, because the old snapshot had `animation: none`.
- **Nav and footer:** give them their own `view-transition-name`s so they never animate.
- **Old page:** opacity 1 → 0 and translateY 0 → −6px over 140 ms, ease-in.
- **New page:** opacity 0 → 1 and translateY 8px → 0 over 240 ms, ease-out, starting 80 ms in. Total ≤ 320 ms, and the two never sit on top of each other at full opacity.
- **Scanline:** a 1px line in the destination channel color sweeps across the bottom edge of the nav, left to right, over 300 ms. This is the "channel switch". It is a pseudo-element on the nav's transition group, not a clip-path on the content.
- **Shared element:** the Full Score card title on `/` and `/work` morphs into the case study H1 (`view-transition-name: project-title-full-score`). Add the same for each card that links to an internal page.
- **Calm:** an instant swap.
- Confirm that Experience Layer effects don't re-run visibly on the new page. Nothing on a new page should change after it appears, except entrance reveals tied to scroll.

### 9.7 Pulse (sound-reactive)
Keep v1.1's `--pulse` (RMS of the analyser, 0–1, a non-inherited `@property`). While the hero phrase or any preview plays, it drives the logo wave glow, the scope border, the Sound pill's three mini meter bars and the music section's spectrum bars (live frequency data). When nothing plays it is 0, and everything rests.

### 9.8 Hover, focus and cursor system
**Principles:**
- Keep the native cursor everywhere except the scope crosshair.
- Hover effects only under `(hover: hover) and (pointer: fine)`. Every hover has an identical `:focus-visible` state.
- Durations: 150–250 ms, ease-out (`--ease-out`).
- Press feedback: `scale(0.97)` for 100 ms on buttons and `scale(0.985)` on cards.
- Nothing changes layout on hover.

| Element | Hover / focus | Notes |
|---|---|---|
| **Project card** (`/work`) and **project row** (`/`) | Whole card is clickable (stretched-link pattern: the primary link's `::after` covers the card; secondary links sit above it with `position: relative; z-index: 1`). Border goes to channel color at 55%, translateY −2px, soft channel shadow (`0 16px 40px -24px`). A **spotlight**: a 280px radial gradient in the channel color at 10% that follows the pointer inside the card (`--mx`/`--my` set on `pointermove`, rAF-throttled). The waveform header brightens to the glow color and drifts left in a seamless 2.4 s loop (the signal "plays"). The outlined number fills. The primary link's arrow nudges 3px. | Primary destinations in `docs/content.md` (All Projects page). Calm: border and color only. |
| **Filter chips** (`/work`, catalog) | Hover: border-strong → text color. Active pill background **slides** between options (Motion `layoutId`, spring stiffness 500, damping 40). Results reflow with Motion `layout` + `AnimatePresence` (fade/scale 0.98, 200 ms). | Filter state stays in the URL. |
| **Nav links** | Underline draws from the left (scaleX, 180 ms). The current-page indicator (2px bar under the link) slides between pages through the view transition. | |
| **Logo mark** | The wave inside traces once (`stroke-dashoffset`, 500 ms). | |
| **Sound pill** | When on: three 2px mini meter bars inside the pill, driven by `--pulse`. | |
| **Buttons** | Primary: background brightens and a 4px ring in the channel color at 20% fades in. Secondary: border goes to the channel color. Press: scale 0.97. | No magnetic pull. |
| **Text links** | Keep the sine-wave underline from v1.1. | |
| **Mission log role** | Its top rule brightens to the channel color, and the date turns to text color. | |
| **Spectrum bars** (home music) | On pointer move over the bars, bars within ±6 of the pointer rise up to 1.6× with falloff, like a hand over an EQ; they spring back on leave. | Fine pointers only; CSS variables only. |
| **Arrangement card** (catalog) | Amber spotlight and border like the project cards. The demo player's "▶ Preview" button grows to show its label. The whole card links to the detail page; the play button sits above the stretched link. | |
| **Demo player** (catalog cards and detail) | A waveform scrubber: the real waveform of the snippet (pre-generated like `trace.json`) with an amber progress fill, a draggable playhead, and time readouts in tabular mono. Only one snippet plays at a time. Space toggles play when the player has focus. | Shows a TODO state until demo files exist. |
| **Latest Release card** | Border goes to amber at 55%. | |
| **Footer email** | Click copies the address and shows "Copied ✓" in place for 1.6 s (`aria-live="polite"`); a small "Mail ↗" link next to it opens `mailto:`. | |
| **Moon** | Tooltip on hover/focus: "Waning Crescent · 13% Lit · Full Moon in 9 Days" (computed). | |
| **Selection and focus** | `::selection` in the page's channel color with `--color-bg` text. Focus ring: 2px in the channel color, 3px offset, fading in over 120 ms. | |

### 9.9 Small details
- `text-wrap: balance` on headings and `pretty` on body copy.
- Images fade in over 200 ms once loaded (no layout shift).
- `scrollbar-color` set to the theme colors.
- `-webkit-tap-highlight-color: transparent`, with an `:active` state replacing it.
- The 404 page shows a flatline scope reading "No Signal".

## 10. Page templates (designs in `docs/design/`)

| Route | Mockup | Notes |
|---|---|---|
| `/` | `Home.dc.html` | Layout reference only. The hero follows §9.3 (no pads), and the channel switch band (§9.5) sits between Mission Log and Music |
| `/contact` | `Contact.dc.html` | Topic control (Job Opportunity / Arrangement Commission / Something Else) swaps fields; `?topic=commission` preselects. Primary button is CH2 amber for commissions. Success state shows the ack trace and "Message Received." |
| `/work` | `Work.dc.html` | All projects with filters (All, Full-Stack, Data and Finance, Audio and C++), cards with a 120px waveform header, outlined number and status |
| `/work/full-score` | `CaseFullScore.dc.html` | Long-form case study: overview grid, results, numbered sections (Problem, What I Built, How a Ticket Flows, The Hard Part, What I Cut, A Bug I Owned, Timeline, How I Used AI), next-project link |
| `/music/arrangements` | `Arrangements.dc.html` | Catalog: sidebar filters (Voicing, Difficulty, Features), sort, cards with a demo-snippet player, "How Buying Works" band |
| `/music/arrangements/[slug]` | `Arrangement.dc.html` | Detail: demo player, purchase card ("Checkout Coming Soon" disabled), Free Preview (sample pages + voice ranges), Full Package (locked files), FAQ, more arrangements |
| `/orders/[token]` | `Order.dc.html` | Post-purchase downloads page, Processing state, resend-link form. Build later with commerce (`docs/commerce.md`); for now a `noindex` demo route with mock data is fine |

Shared components: `Nav.dc.html`, `Foot.dc.html`. Brackets like `[Voicing]` in mockups mean the fact is still missing: render them through the `[TODO: …]` placeholder, never as invented values.
