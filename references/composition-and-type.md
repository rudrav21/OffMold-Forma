# Composition & Typography Craft (`OffMold Forma`)

Load this guide during **Stage 2** when choosing reading mode, grid structure, dial tendencies, and typography. Tagging distinguishes **`[GENERAL PRINCIPLE]`** from **`[CONTEXT-DEPENDENT]`**.

---

## 1. Reading-Mode Selector (Not a Template Menu) `[GENERAL PRINCIPLE]`

Before choosing symmetry vs. asymmetry or setting layout grids, reason directly from **information structure** and **visitor task**:

- **Uninterrupted reading** (essays, monographs, legal, long documentation): favor calm rhythm, comfortable measure (`45–75ch`, up to `85ch` on wide screens when leading opens), and classical symmetry or quiet single-column alignment when it lowers distraction.
- **Rapid scanning & comparison** (service pages, specs, directories, product info): favor crisp vertical rhythm, clear grouping, aligned baselines, and predictable visual landmarks.
- **Spatial/visual browsing** (portfolios, lookbooks, galleries, exhibitions): favor visual-weight equilibrium, generous breathing room, and imagery leading hierarchy.
- **Direct instrument / utility use** (tools, calculators, scientific interfaces): favor immediate task access, stable Cartesian grids, tabular numerals, and minimal theatrical framing.
- **Ceremonial / launch thesis** (flagship unveil, cultural announcement): may use either poised symmetry or deliberate asymmetric tension depending on voice.

**Dials as contextual tendencies (not deterministic instructions):**
- `DESIGN_VARIANCE`: `1–3` leans calm/ordered/symmetrical · `4–6` balances structure with selective contrast · `7–10` leans expressive/asymmetric when the brief earns it.
- `MOTION_INTENSITY`: `1–3` leans minimal/instant utility transitions · `4–6` leans crisp purposeful reveals · `7–10` leans expressive narrative choreography when justified.
- `VISUAL_DENSITY`: `1–3` leans airy gallery breathing room · `4–6` leans balanced editorial rhythm · `7–10` leans compact information-dense utility.

---

## 2. Visual Weight & Optical Compensation `[GENERAL PRINCIPLE]`

- **Lever-arm balance (Arnheim):** Balance elements by perceived *visual weight* (size, tonal contrast, saturation, internal detail, isolation, distance from center), not just equal CSS bounding boxes. A large quiet mass near the center can balance a smaller high-contrast mass closer to the edge.
- **Grid-breaking requires a grid (Weingart):** Off-axis breaks generate emphasis *only* when an underlying proportional column grid remains legible.
- **Optical truth vs. box math (Shestopalov):**
  - *Area weight:* Squares look heavier than circles or triangles of the same bounding width; pad/adjust accordingly.
  - *Overshoot:* Curved/pointed shapes can slightly overshoot straight alignment lines so edges look flush.
  - *Asymmetric center:* Align triangular Play icons or angled arrows by perceived centroid, not bounding-box midpoint.
  - *Cap-height vs. x-height:* Center uppercase button labels by cap-height; mixed-case labels with descenders by x-height.
  - *(Suspend optical polish only when raw, uncompensated machine geometry is explicitly intentional.)*

---

## 3. Typography Craft

- **Measure–leading–x-height triad `[GENERAL PRINCIPLE]` (Bringhurst):** Longer lines, heavier weights, and larger x-height sans-serifs need looser leading. Typical web starting points: body `1.45–1.55`, tight display headlines `1.05–1.2` with slight negative tracking (`-0.01em` to `-0.03em`), uppercase/small-caps tracked open (`+0.05em` to `+0.1em`). Typography and hierarchy exist to serve the storyteller's meaning, not ornament alone *(see `Q-002` in `references/founders-quote-library.md` when relevant)*.
- **Fluid scales & optical sizing `[GENERAL PRINCIPLE]`:** Prefer CSS `clamp()` fluid type interpolation (Utopia approach) over abrupt breakpoint jumps. Enable `font-optical-sizing: auto` on variable fonts supporting `opsz` so small text stays sturdy while display sizes stay crisp.
- **Pairing strategies `[CONTEXT-DEPENDENT]` (Hoefler & Co.):**
  - *Single-family restraint:* One well-crafted family/superfamily (size, weight, true italics, rules) frequently beats a forced two-font pairing.
  - *Structural kinship:* Hold at least one quality constant (proportion, era, x-height, or personality) while contrasting another (e.g., serif vs. sans, condensed vs. wide). Verify with real words containing ascenders/descenders, not just specimens.
- **Descenders `[GENERAL PRINCIPLE]`:** Italic display words with `y g j p q` need `leading-[1.1]` minimum + slight bottom padding so descenders never clip.
