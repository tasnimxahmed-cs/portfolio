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

Measured contrast (WCAG): muted on bg 7.85:1; text-2 on bg 12.5:1; CH1 on bg 14.8:1; CH2 on bg 11.4:1; light muted 5.4:1; light CH1 5.0:1; light CH2 4.9:1. Any new pair must reach 4.5:1 for text and 3:1 for UI.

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
| Nav | Logo mark (rounded square with a small wave, CH1) plus "Tasnim Ahmed"; links Work, Music, Lab, About; "Sound Off/On" pill toggle (`aria-pressed`); "Resume" outline pill in CH1. Wraps on mobile. |
| Button | Pill, min-height 44px, 0 20px padding, 15px/600. Variants: primary (CH1 fill), secondary (border-strong outline), CH2 (amber fill), toggle (mono label, border). |
| Chip | Mono 12px, surface-2 background, radius 6, padding 5px 10px. |
| Channel label | Mono label in its channel color: "CH1 · Software", "CH2 · A Cappella". |
| Section header | Channel label above H2; optional action (link or button) aligned bottom-right; wraps under on mobile. |
| Scope hero | Full-bleed band, height clamp(220px, 30vw, 380px), dark scope background with a 60×26 graticule and center line. CH1 trace: glow layer (8px stroke, 35% opacity, blur 6) plus a 2px core in `--color-ch1-glow`. CH2 trace: 1.25px amber at 60%. Corner readouts in mono: top-left "● CH1 [Sample Name] · My Voice", top-right "48 kHz · 140 ms", bottom-left "● CH2 K Snare", bottom-right "▶ Tap to Hear" button. |
| Project row | Outlined number (64px Space Grotesk, transparent fill, 1.5px CH1 stroke, `aria-hidden`), content column (label, title, summary, chips, links), meta column (stats or two mono lines). Rows separated by top borders. |
| Stat | Stat number plus mono label, 2px CH1 left rule. |
| "Also" row | Mono "Also" label plus one sentence linking smaller projects. |
| Mission log | Four columns (wrap to one on mobile); top rule 2px (CH1 for current role, border-strong otherwise); mono date, title, role. |
| Spectrum bars | 56 decorative bars, the first 12 CH2, the rest CH2-dim, 64px tall, `aria-hidden`. Optional gentle animation only when sound is on. |
| Arrangement item | Title (Space Grotesk 20px) · artist (muted) plus "Coming Soon" chip. |
| Latest Release card | Mono "Latest Release" label, CH2 play button (56px circle) that swaps in the Spotify embed on click, title, subtitle ("Live Album · 9 Songs · Mixed and Mastered by Me"), one line of description, "Watch on YouTube ↗". |
| Sequencer | Rows of 16 steps, 30px tall, radius 6; on = CH2; beat-start columns slightly lighter; row labels mono 112px wide; "▶ Play Loop" CH2 button. Keyboard: arrow keys move, Space toggles; each step is a button with `aria-pressed` and an accessible name ("Throat kick, step 5"). |
| About | Headshot (`/images/headshot.jpg`, 4:5, radius 24, max 400px wide) beside "Hi, I'm Tas.", the bio and a 2×2 fact list (mono label in channel color plus one line). Fact order: Vocal Percussion, Looking Up, Coffee, E-Sports. |
| Footer | Band background. Contact block (label "Contact", H2 "Let's Build Something.", one line, email in Space Grotesk 24px, "Send a Message" primary plus "Resume" secondary); "Site" and "Elsewhere" link columns; Sky card; bottom bar "© [year] Tasnim Ahmed" / "Designed and Built in NYC". |
| Sky card | Scope background, radius 16, mono header "Sky Over NYC" with "● Live"; moon SVG 64px drawn for the current phase; phase name (Space Grotesk 20px); "NN% Illuminated" mono; one-line note "Moon phase computed in your browser from the date. No API, no tracking." |

## 5. Motion (intensity 3 of 5)

- **Curve:** `--ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out) for entrances, reveals and press feedback. Never `ease-in` on UI.

- **Scope:** on load the CH1 trace draws left to right (stroke-dashoffset, about 1.2s, ease-out), then holds still. "Tap to Hear" plays the sample and re-runs the draw in sync with playback.
- **Reveals:** sections fade in and rise 8px, 400ms, 60ms stagger, once per page view.
- **Hover/press:** 150ms color and 1–2px translate; buttons scale 0.98 on press.
- **Reduced motion:** no draw, reveals or shimmer. The static trace is shown immediately.
- Never animate layout-shifting properties. Keep CLS at 0.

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
