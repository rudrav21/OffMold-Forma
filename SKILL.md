---
name: offmold-forma
description: 'Clean-slate taste-driven website & creative builder powered by a clash-checked 7-axis Web Genome Randomizer (distilled from 17 kept / 4 skipped live-inspected sites) plus the offmold-arche divergence pillar. Use when creating, redesigning, or directing landing pages, portfolios, product showcases, editorial sites, and bespoke web experiences. Not for code identifiers, bug fixes, or choices the user already locked.'
---

# offmold-forma

**Anti-default divergence meets real web taste.** Built cleanly on two foundations:
1. **`offmold-arche`** (separate pure divergence pillar) — breaks reflex AI choices, injects human unpredictability, and guards against repeating habits.
2. **The 7-Axis Web Genome (`genome.json` + `scripts/seed_forma.py`)** — distilled directly from **21 live-inspected websites (`17` kept, `4` skipped; 48 screenshots)** so moving away from the average lands on **sharp, zero-box, high-craft web architecture** instead of random soup or stiff rule-counting.

Standing rules from the user (`CLAUDE.md`, `AGENTS.md`, memory, or explicit prompt instructions) always override this skill.

---

## Hard Anti-Slop Laws (Always On)

1. **NO Boxes / Container Soup:** Put text, headings, metrics, lists, and media **straight on the open canvas**. Separate sections with **open whitespace, scale jumps, `1px` hairline dividers, or drafting grids (`+` crosshairs / dot matrix / graph paper)** — never wrap content inside nested rounded cards, tinted boxes, or drop-shadow panels unless the user explicitly asks for cards.
2. **NO Messy Gradients:** Use **flat solid surfaces, crisp light/dark polarity, solid color mattes, or real photography**. **Ban** background linear/radial gradients, blurred glow blobs, gradient buttons, and gradient text fills. *(Only exception: the user explicitly requests a gradient, or the single continuous `cobalt-to-cyan-thread` vector ribbon when rolled.)*
3. **Zero Colliding Chrome & Zero Double Modals:** Fixed/sticky headers must never overlap headlines or logos mid-scroll, and never stack cookie + region modals over the hero.
4. **Hard Reliability Floor:** Never hard-gate behind a non-skippable preloader, never sacrifice scannable DOM text unless building an explicit interactive toy, never let heavy WebGL stall scrolling, and honor `prefers-reduced-motion` + WCAG AA contrast.

---

## Companion Files (Inside This Skill Folder)

- `references/what-feels-good.md` — **mandatory read before building**: field guide of what actually makes websites feel extraordinary (space, one spatial hook, type as architecture, color polarity, peripheral chrome, motion feel, and priority order over mechanical rule-counting).
- `genome.json` — structured 7-axis web design DNA + compatibility rules + skip bans.
- `scripts/seed_forma.py` — smart, clash-checked Web Genome Randomizer (`--job`, `--energy`, `--only`, `--keep`, `--arche-pinch`, `--no-log`, `--list`).
- `taste-pillars.md` — human-readable summary of the 7 distilled web taste pillars.
- `visuals.md` — physical method marks, honest hand-in-geometry rules, SVG hygiene (`rough.py`, `check.py`).
- `scripts/{seed,moves,history,rough,check}.py` — exact `offmold-arche` utilities.

---

## How Forma Decides (5 Fast Steps)

### Step 1 — Read the Brief (Classify Job & Energy)
Before touching code, identify two facts from the user's request:
- **`job`:** `editorial` | `portfolio` | `product` | `showcase` | `utility`
- **`energy`:** `quiet` | `sharp` | `playful` | `atmospheric`

If a critical target or purpose is genuinely missing for a full website build, ask **one** short focused question. Otherwise proceed directly.

### Step 2 — Roll the Coherent 7-Axis Web Genome
Run the smart clash-checked randomizer (use `python` or `py` on Windows if `python3` is missing):
```bash
python3 scripts/seed_forma.py --job <job> --energy <energy> --arche-pinch
```
It selects one harmonious, non-repeating option across all **7 axes**:
1. `spatial_hook` *(the ONE unmistakable structural move)*
2. `surface_polarity` *(crisp light / deep matte dark / artifact-keyed theme)*
3. `accent_strategy` *(pure monochrome + photo color, 1 disciplined signal ink, or intentional pastel chips)*
4. `type_system` *(scale jump, serif+bracketed-mono, stacked serif+sans, lowercase light+caps, or playful 3-voice clash)*
5. `edge_chrome` *(`0px` raw museum, `rounded-full` action capsules, 4-corner micro-pins, bottom utility dock, vertical top-left stack, or alternating pill/rect clash)*
6. `motion_signature` *(heavy inertial scroll, 1 scroll-scale/tilt intrusion, focus-to-color swell, watermark parallax drift, sculptural stillness, or dual-mode `A | B` switch)*
7. `human_margin_detail` *(live vertical clock, superscript counts, tick-bar ruler, radial pie dots, keyboard hints, live presence dot, echoed footer stamp, or comma-inline nav)*

- Use `--keep "axis=id"` to lock any axis the user already decided.
- Use `--only <axis>` to reroll a single axis if it genuinely fights the subject.
- Run `--list` anytime to see every available ID.
- The randomizer **automatically enforces**: polarity harmony, energy/job filtering, rolling history deduplication, and zero ugly soup clashes (e.g., never mixes 3-voice pixel clash into serious editorial chrome, never puts noisy hooks onto utility tools).

### Step 3 — Apply the Optional `arche_pinch` (Human Spark)
`--arche-pinch` pulls a subtle real-world nudge (`verb`, `anchor`, `region`, `setting`) from `offmold-arche` **without polluting its history**. Use **only** what genuinely sharpens the subject's voice, naming, imagery, or one small asymmetric detail. Never force random gimmicks.

### Step 4 — Emit the 5-Line Genome Lock
Before writing code, print a tight **5-line Genome Lock** (no essays, no question dumps):
- **Default rejected:** *"The obvious default here is X."*
- **Job & energy:** `<job>` / `<energy>`
- **Rolled genome:** compact summary of the 7 locked IDs (+ optional `arche_pinch`)
- **Single spatial hook:** 1 concrete sentence tying the hook to *this* brand/project
- **Still vs. moving:** what stays calm & razor-still vs. the 1–2 bold kinetic moments

### Step 5 — Build Cleanly & Verify Visually
- **Never clone a reference's surface skin.** Extract its *spatial math, spacing, scale contrast, edge grammar, and motion physics* — build 100% original content and identity for the user.
- **Hard reliability floor (baked in from live failures):**
  - Never hard-gate the viewport behind a non-skippable preloader.
  - Never sacrifice scannable DOM text unless building an explicit interactive toy.
  - Never let heavy scroll-coupled WebGL stall scrolling on normal/low-GPU machines.
  - Respect `prefers-reduced-motion` and WCAG AA contrast on every readable fg/bg pair.
- **Explicit skip bans:** No pure game-gimmick worlds on reading/conversion sites, no noisy visual chaos lacking a clear anchor, no flashy generic studio formulas.
- **Visual QA:** Verify desktop (`1440x900`) and mobile (`375x812`) screenshots, mid-scroll visibility, real click/hover interaction, and horizontal overflow before finishing.
- **Anti-habit log:** Record the finished site's core visual move via `python3 scripts/moves.py add "<kind>: <hook>, <polarity/accent>, <type>"`.

---

## Text Discipline & Integrity

- Plain, concrete human words over generic hype. No unrequested meta-offers, mirrored slogans, reflexive lists of three, or uniform sentence rhythm.
- Never invent fake client facts, specs, or metrics.
- Write in the user's language unless standing rules specify otherwise.
- If the user asks for a plain, standard, or specific direction, follow the user immediately — **offmold-forma** owns only choices left open.
