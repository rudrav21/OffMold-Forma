# Continuous Viewport Architecture (`OffMold Forma`)

![Continuous Viewport Architecture: Conventional Card Web vs. Offmold Forma Viewport](../assets/continuous-viewport-architecture.jpg)

A spatial grammar for moving beyond boxed, card-bound website templates into connected, viewport-wide visual experiences.

Load this reference during **Stage 2** (layout posture) and **Stage 4** (production build) when the project's **Reading-Mode Selector** and **Monument Eligibility Gate** call for an expressive editorial, studio, launch, portfolio, or storytelling experience.

> **Contextual rule (not a house style):** Continuous Viewport Architecture is a *capability*, not a mandatory skin for every website. For dense dashboards, scientific instruments, lookup tools, legal/documentation pages, or quiet minimalist services, dial back selectively or abstain entirely so function and clarity stay first.

---

## 1. Conventional Card Web vs. Offmold Forma Viewport

| Conventional Card Web (Default) | Offmold Forma Viewport (Continuous Grammar) | Core Shift |
| --- | --- | --- |
| **Centered Box Hero** | **Full-Bleed Stage** | Let the hero's visual field, color shapes, and type span edge to edge across `min-h-[100dvh]` rather than boxing content inside a centered card frame. |
| **Card-Bound Motion** | **Living Brand Monument** | Instead of confining small animated icons inside three identical cards, let one identity-grounded kinetic symbol or physical mechanism inhabit open viewport space and cross section boundaries with curved paths or reactive forces. *(Only when Stage 3 Monument Eligibility Gate selects `Full Monument` or `Sticky-Graphic`.)* |
| **Repeat Text-Image Row** | **Asymmetric Editorial Flow** | Replace monotonous alternating 50/50 text-image zigzags with varied scale jumps, angled/offset planes, shifting typographic axes, and intentional negative space. |
| **Isolated Card Grid** | **Overlapping Spatial Collage** | Break out of uniform 3x3 isolated card grids where depth serves the story: overlap planes, layer z-index thoughtfully, and let media, captions, and typography interact across shared space. |
| **Static Vertical Scroll** | **Continuous Scroll Narrative** | Replace stacked disconnected horizontal bands with one continuous thread (scroll-linked ribbon, curved `stroke-dashoffset` rail, shared color/axis handoff, or progressive perspective shift) guiding the visitor from opening thesis to close. |

---

## 2. How to Apply Each Pillar

### A. Full-Bleed Stage (Hero)
- Build the hero as an edge-to-edge stage (`min-h-[100dvh] w-full overflow-x-clip`), never a rounded card floating in empty margins.
- Keep foreground headline, subtext, and primary CTA razor-readable above the field (`<= 4` text elements, desktop fold fit).
- If using a live `<canvas>` or interactive SVG backdrop, attach pointer listeners to `window` (or an interactive container) **not** to a `pointer-events-none` wrapper, and normalize coordinates if the container scales on scroll.

### B. Living Brand Monument
- Compose via `references/brand-monuments.md` (4-axis grammar: `Medium x Trigger x Mark Integration x Exit Handoff`).
- Let the monument breathe across open whitespace with curved trajectories, orbital/field tension, or scroll-linked exit handoff into the next section.
- Never place tiny looping animations inside uniform feature cards just to "add motion."

### C. Asymmetric Editorial Flow
- Vary layout geometry across consecutive sections (max 2 consecutive 50/50 splits).
- Pair large, confident display typography against tight, readable prose (`45-75ch`) and offset graphic planes.
- Remember Weingart's rule: *grid-breaking only works when an underlying proportional grid stays legible.*

### D. Overlapping Spatial Collage
- Use CSS Grid overlapping tracks (`grid-area`, negative margins with care, or layered relative containers) so planes, imagery, and annotations create spatial depth.
- Avoid uniform `gap-6` 3x3 card matrices unless a literal catalog/directory task calls for equal scanning weight.
- Ensure overlapping layers **never** cover body copy, interactive controls, or focus rings.

### E. Continuous Scroll Narrative
- Carry one recognizable visual thread down the page: a curved SVG path unfolded via `stroke-dashoffset`, a repeating registration axis, a transitioning tonal field, or a persistent scroll-linked focal shift.
- Gate continuous scroll transforms with `motion/react` `useScroll`/`useTransform`, CSS scroll-driven animations, or an isolated GSAP `ScrollTrigger` leaf. Never use `window.addEventListener('scroll')` + `useState`.

---

## 3. When to Dial Back (Eligibility Guide)

| Project Type | Recommended Posture |
| --- | --- |
| **Brand launch / creative studio / cultural exhibition** | Full 5-pillar grammar where justified by `.offmold/direction.md`. |
| **Editorial magazine / narrative portfolio** | Full-Bleed Stage + Asymmetric Editorial Flow + Continuous Scroll Narrative; optional Monument/Collage. |
| **Playful consumer brand** | Full-Bleed Stage + selective Overlapping Collage + crisp tactile feedback; keep checkout/spec scanning clear. |
| **Calm minimalist professional service** | Restrained Asymmetric or Symmetric Editorial Flow + quiet Continuous Scroll Narrative; abstain from loud collage/monument clutter. |
| **Scientific instrument / dashboard / utility** | **Abstain** from collage, overlaps, and theatrical monuments; use crisp Cartesian grids, stable alignment, and immediate task access. |

---

## 4. Implementation & Accessibility Safety Rules

- **Mobile collapse (`< 768px`):** Un-overlap spatial collages cleanly into stacked, readable beats with zero horizontal overflow (`overflow-x-clip`).
- **Reduced motion (`prefers-reduced-motion`):** Every monument, ribbon, and parallax layer must render a strong, deliberate **static composition** with full legibility.
- **No stuck reveals:** Never bind `whileInView` with high `amount` thresholds (`>= 0.25`) to elements already translated far outside an `overflow-hidden` clip; observe the untransformed outer wrapper with a low threshold (`0.05-0.1`).
- **Dual-theme safety:** Pair foreground and background via semantic tokens so overlapping planes never invert text onto matching backgrounds when toggling light/dark mode.
- **Pointer hygiene:** Keep background canvases `pointer-events-none` so text/buttons stay clickable, and bind global/bounds-checked listeners to `window` when the canvas needs pointer reactivity.

---

## 5. Snitch Verification Checklist (When Enabled in `.offmold/direction.md`)

- Does the hero truly span the viewport edge-to-edge without looking like a boxed card?
- If a monument is present, is it tied to a real subject fact and visibly reactive (pointer/scroll/click)?
- Do consecutive sections vary in rhythm instead of repeating identical 50/50 rows or uniform 3x3 card grids?
- Does a continuous narrative element connect sections from top to bottom?
- On `375x812` mobile, do overlaps resolve cleanly with zero clipped text, hidden CTAs, or horizontal scroll?
- Under `prefers-reduced-motion`, is every section legible and complete on initial paint?

---

## 6. Out-of-the-Box & Design-Conviction Gate (Compulsory Fallback)

Before proposing or building your own original direction on an expressive, creative, brand, launch, portfolio, or storytelling brief, pass **both** parts of this gate honestly:

1. **Real Out-of-the-Box Thinking:** Does the direction genuinely break conventional web habits (boxed heroes, card-bound motion, repetitive text/image/button rows, isolated card grids, or flat static scrolling) with an unexpected spatial, kinetic, interactive, or typographic mechanic — not just a neat layout or minor tweak?
2. **High Design Conviction:** Can you justify *why* this exact direction fits the subject's identity, energy, and purpose (dominance, optical balance, typography as architecture, physical material honesty, disciplined pacing) and why it won't feel light, generic, or safe?

**Compulsory Fallback Rule:** If your own idea does **not** clearly pass both tests — or if you catch yourself staying polite, light, or drifting into standard band/card habits — you **must** choose a structural adaptation of one of the reference anchors below rather than inventing a mediocre "safe" original.

| Family | Reference Anchors | What to Adapt Structurally (Never Clone Surface) |
| --- | --- | --- |
| **Embodied spatial / interactive worlds** | [Bruno Simon](https://bruno-simon.com/), [Radio Garden](https://radio.garden/), [Poolsuite](https://poolsuite.net/), [Messenger](https://messenger.abeto.co/) | Make the site *be* the physical space, instrument, or broadcast deck the subject lives inside. |
| **Fearless maximalism & beyond-card collage** | [Jo Iijima](https://joiijima.com/), [Lynn Fisher](https://lynnandtonic.com/), [MSCHF](https://mschf.com/) | Break container edges boldly; stage overlapping artifacts, radical scale jumps, and unapologetic editorial wit. |
| **Typography as architecture & kinetic motion** | [Space Type Generator](https://spacetypegenerator.com/), Stripe Press, [Teenage Engineering](https://teenage.engineering/), [MindMarket](https://mindmarket.com/) | Let letterforms, precision hardware grids, and reactive kinetic mechanics *be* the layout skeleton. |

**Output format when running the gate:**
- **Verdict:** `Pass (Original / Variation)` or `Compulsory Reference Fallback (<exact anchor>)`
- **Justification:** (a) what makes it genuinely out-of-the-box, (b) how it breaks boxed/static habits, and (c) the specific kinetic, interactive, or spatial mechanic that makes it feel alive.

*(Contextual respect: for utilitarian dashboards, scientific instruments, legal/reading-first tools, or trust-first calm services, this gate never forces spectacle — high conviction may rightly be quiet precision.)*

