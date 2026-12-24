# Art Direction & MAYA (`OffMold Forma`)

Load this guide during **Stage 1** when drafting `.offmold/direction.md`. Every guideline is tagged **`[GENERAL PRINCIPLE]`** (applies broadly) or **`[CONTEXT-DEPENDENT]`** (depends on subject, audience, and visitor task).

> **Storage & privacy rule:** Save `.offmold/direction.md` strictly inside the **individual project root** — never inside the global skill directory or shared project history (`~/.local/state/antialgorithm/history.jsonl`).

---

## 1. Semantic-First Derivation `[GENERAL PRINCIPLE]`

Inspired by Massimo Vignelli's *Semantics → Syntactics → Pragmatics* and Michael Bierut's habit of writing down the argument before styling:

1. **Semantics (meaning first):** Start from what the project *actually is* — its heritage, physical artifact, material reality, audience, and practical task. *(Philosophical touchstone: `Q-002` in `references/founders-quote-library.md` and `references/founders-charter.md` — consult when helpful; never copy into site slogans.)*
2. **Syntactics (visual system second):** Derive grid, typography, scale, color, and motion from that reality rather than picking interchangeable trends.
3. **Pragmatics (clarity in use):** Confirm a real visitor can understand and act on the page effortlessly.

## 2. Optional Prompts: Clichés, Tension & Reference Decomposition `[CONTEXT-DEPENDENT]`

Use these prompts **only when they genuinely clarify the project**. Never invent a fake contradiction or force an arbitrary cliché count.

- **Category clichés to avoid (optional):** If the subject sits in a visually crowded category (e.g., generic SaaS cards, sterile wellness gradients, neon fintech), note the specific habits worth avoiding. Skip if the brief is already distinct or convention serves user trust.
- **Productive tension (optional):** Some brands carry a real internal contrast (e.g., archival craft vs. modern openness). Name it only when it exists naturally; straightforward utilitarian or calm briefs do not need artificial tension.
- **Reference decomposition (`[GENERAL PRINCIPLE]`):** When a user supplies reference images or URLs, identify **what structural trait** they admire (pacing, tonal restraint, typography voice, lighting mood, density) instead of copying surface memes.

## 3. MAYA as a Contextual Reasoning Principle `[GENERAL PRINCIPLE]`

**MAYA** (*Most Advanced, Yet Acceptable*) reminds you to balance originality with recognizability:

- **Never treat MAYA as a numerical aesthetic score.** There is no universal formula.
- Invest originality where it builds identity: voice, metaphor, chromatic world, typographic character, signature artifact, or purposeful interaction.
- Protect immediate comprehension inside the first impression: navigation legibility, low gratuitous complexity, clear hierarchy, and domain trust cues.
- Calibrate the balance to the brief: an independent festival welcomes bolder departure than a scientific instrument or medical intake form.

---

## 4. Flexible `.offmold/direction.md` Template

Copy into `<project-root>/.offmold/direction.md` and keep it short, falsifiable, and grounded in real project facts. Omit optional lines that do not apply.

```markdown
# Project Art Direction Contract

- **Project identity:** <name, offering, real-world subject/artifact>
- **Purpose & primary visitor task:** <what the visitor comes to understand or do>
- **Audience & context:** <who visits, what builds trust for them>
- **Energy & anti-tone:** <exact emotional/visual energy (e.g., vibrant print-press, never polite/corporate)>
- **Constraints:** <brand assets, accessibility target (WCAG 2.2 AA), tech stack, legal/copy rules>
- **Palette commitment:** <single accent OR cohesive multi-ink system (e.g., 2–3 saturated print inks) + why it belongs>
- **Theme parity:** <single theme | dual-mode with paired semantic fg/bg tokens (no unmapped hex-with-opacity remaps)>
- **Visual direction & rationale:** <1–3 sentences tying layout, type, color, and finish to this project>
- **MAYA balance (contextual note):** <what stays familiar for clarity vs. where originality concentrates>
- **Reading mode & monument gate:** <chosen reading mode> | <Full Monument / Sticky-Graphic / Calm Typographic or Photo / Abstain + 1-sentence reason>
- **Box budget & spatial break:** <max bordered boxes per fold + at least 1 cross-boundary or continuous element when continuous-viewport.md applies>
- **Motion spotlight & safety:** <the 1–2 bold kinetic/spatial moments that earn attention; outer-ref useInView only; ResizeObserver + window listeners for interactive canvases>
- **Copy-style policy:** <dashes permitted (default) | zero-dash requested by brief>
- **Optional — Category clichés to retire:** <list only genuine ones, or omit>
- **Optional — Productive tension:** <include only if real, or omit>
- **Optional — Reference intent:** <structural traits admired in user references, or omit>
- **Key decisions:** <concrete choices made so Stage 5B can verify them>
- **Uncertainties / open questions:** <anything still needing human judgement>
- **Evaluation criteria (Stage 5B):** <3–5 project-specific checks anchored to intent>
```
