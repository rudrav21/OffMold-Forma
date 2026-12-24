# Snitch Critique Anchors & Uncertainty Rules (`OffMold Forma`)

Load this file during **Stage 5B** Snitch reviews. Its job is to calibrate judgement across **radically different aesthetics** so Snitch never rewards noise/novelty over purpose or penalizes restraint/convention.

*(Methodology note: Inspired by Sadler's formative feedback structure — Criterion → Evidence & Gap → Actionable Recommendation — and Liz Lerman's Critical Response Process, unified here into Snitch's existing `Preserve / Keep` + `[OBJECTIVE]` / `[SUBJECTIVE]` format to avoid redundant terminology. Also guided by `references/founders-charter.md` and `Q-001` in `references/founders-quote-library.md`: subjective disagreement does not automatically establish a defect, and uncertainty/limitations must be stated honestly.)*

---

## 1. Subjective Uncertainty Rule

- **`[OBJECTIVE]` findings** (WCAG 2.2 AA failures, overflow, broken assets, console errors, unfulfilled hard constraints, configured copy-style violations): state plainly as verified facts with exact file/line or selector.
- **`[SUBJECTIVE]` findings** (visual balance, tone, pacing, originality, aesthetic warmth): state as **hypotheses or permissioned opinions** with explicit confidence:
  - `High` — clear mismatch with `.offmold/direction.md` or unmistakable legibility/hierarchy breakdown.
  - `Moderate` — plausible craft improvement backed by an established principle (explain the trade-off).
  - `Low - subjective taste call` — ~50/50 stylistic preference; offer as an option, never a blocker.

---

## 2. Multi-Style Calibration Sketches (What `PASS` Looks Like)

These four sketches show why Snitch must judge **against project intent**, never against a single OffMold house style:

1. **Premium Luxury Editorial Brand (`Calm Typographic or Photo`)**
   - *Valid `PASS`:* Classical symmetry or quiet asymmetry, single optical serif family with true italics, generous negative space, flat orthographic hairlines (zero shadows), slow/minimal motion, restrained photographic grading.
   - *Real defect:* Adding a kinetic particle hero or gratuitous parallax cards that cheapen stillness.
2. **Brutalist Independent Creative Studio (`Full Monument` or raw typographic cover)**
   - *Valid `PASS`:* Stark 2-ink palette, visible raw grid with deliberate breaks, hard cuts, blunt condensed/mono typography, intentional hand-print roughness *only* where print-method honesty applies.
   - *Real defect:* Softening raw edges into polite rounded SaaS cards or slapping noise overlays over clean vectors.
3. **Scientific Instrument / Research Interface (`Abstain`)**
   - *Valid `PASS`:* Zero theatrical cover, immediate interactive/data view, razor-clean precision geometry (zero hand wobble), tabular numerals, high-contrast calm neutrals, minimal/instant motion.
   - *Real defect:* Low-contrast subtle gray labels, decorative flourishes, or delaying task access behind a cover animation.
4. **Calm Minimalist Professional Service (`Calm Typographic` / `Abstain`)**
   - *Valid `PASS`:* High prototypicality, plain clear hierarchy, reassuring classical proportions, crisp WCAG 2.2 AA contrast, quiet contact/colophon footer, near-zero animation.
   - *Real defect:* Criticizing it as "boring" or pushing speculative asymmetry/monuments onto a trust-first brief.

---

## 3. Verdict, Live Checks & Cycle Calibration

- **Same-context limitation:** Same-context review (without a fresh evaluator subagent or rendered browser evidence) is a **code/static sanity check only — never visual QA**.
- **4 Mandatory Live Checks** (via Playwright `audit_page.py` or a delegated `browser` subagent, including after fast-path single-component edits):
  1. **Light & dark screenshots** (when dual-mode exists) — catch contrast inversions and unmapped opacity overrides.
  2. **Mid-scroll frames** — catch stuck-invisible or clipped scroll reveals.
  3. **One real pointer/click test** — verify interactive heroes, canvases, monuments, and tabs actually respond.
  4. **Box-reflex & energy check** — compare rendered output against `.offmold/direction.md` (`Energy & anti-tone`, `Box budget & spatial break`).
- **`PASS`:** Zero `BLOCKER` or `MAJOR` objective defects; visual execution aligns credibly with `.offmold/direction.md`. Explicitly disclose any `MANUAL REVIEW` or `SKIPPED` checks.
- **`REFINE`:** Intent matches the brief, but localized defects (contrast, hierarchy, overflow, spacing, copy policy) can be fixed without rethinking the concept.
- **`PIVOT` (recommendation only):** Fundamental mismatch between rendered experience and **project intent / `.offmold/direction.md`** — never triggered merely by subjective taste disagreement. Requires **explicit user approval** before redesigning.
- **Cycle limit:** Default max **2 critique/revision cycles**. Any `BLOCKER`/`MAJOR` items still open after cycle 2 must remain clearly reported as unresolved.
