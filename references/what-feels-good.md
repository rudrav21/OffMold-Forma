# What Makes a Website Look & Feel Good (Field Guide)

Read this before designing or building any site with **`offmold-forma`**. Every rule below comes directly from visually inspecting **43 real websites** across Round 1 (21 decided: `17` kept, `4` skipped; 48 screenshots) and Round 2 (22 captured; 42 key frames).

---

## 0. Two Non-Negotiable Laws (Read First)
- **Kill boxes & containers:** Stop wrapping everything in rounded boxes, white cards on grey, bordered feature panels, or drop-shadow containers. Place text **directly on the open canvas** and organize with **whitespace, scale contrast, `1px` hairlines, or drafting grids** (`+` crosshairs, dot matrix, graph paper).
- **Kill messy gradients:** Default to **100% flat solid colors** (stark light, deep matte dark, warm `#FFFEF2` ivory, or vibrant flat square mattes). No purple/blue glow blobs, no CSS gradient backgrounds, no gradient buttons, no gradient text. *(Only exception: explicit user request or one tight continuous SVG ribbon path.)*

---

## 1. Drafting Systems & Zero-Box Containment
- **Structural coordinate grids beat card wrappers:** `1px` dark grids with tiny `+` crosshair intersections (OFF+BRAND), continuous faint dot-grid matrix flowing across light & dark bands (Nothing), crisp `#EAEAEA` graph-paper canvas (Flim), or one dead-center blue `+` crosshair on a solid neon circle (Rauno).
- **Unify varied content with one ruthless flat frame:** vibrant solid-color `0px` square mattes (The Pudding), warm `#FFFEF2` parchment + sharp `0px` `#333` bars (Aesop), or `1px solid #2A2A2A` rules + `a. / b. / c. [+]` index markers (Are.na).
- **Zero SaaS card wrappers:** Text sits straight on the open canvas. Drop-shadow cards, nested rounded borders, and uniform boxed grids immediately read as cheap templates.
- **Deliberate emptiness is confidence:** Leaving `50–80%` open canvas on expressive views makes the few visible elements feel monumental (Aristide ~80% void, Cargo ~75% void, Studio Freight sparse holes inside an orbiting grid).
- **Two clean edge grammars — never muddy middle ground:**
  - *Raw museum mode:* `0px` sharp corners on media, zero borders, zero shadows (Pentagram, Studio Freight, Zajno, makemepulse).
  - *Tactile capsule mode:* crisp `rounded-full` pills reserved **strictly** for real clickable controls (Lusion, Active Theory, basement `HUMAN | MACHINE`).
  - *(Intentional clash is valid only when it is the brand's explicit voice — e.g. ToyFight alternating pill and sharp-rect word-chips.)*

## 2. One Dominant Spatial Hook (Never 12 Small Gimmicks)
A site feels unforgettable when it commits to **one unmistakable structural move**, not a dozen timid `whileInView` fade-ups:
- **Continuous thread:** one sweeping ribbon weaving across bands and shifting color smoothly (Lusion: cobalt → cyan).
- **Cross-boundary break:** an object, photo, or 3D shadow physically crossing a section seam or casting across flat editorial text (makemepulse ceramic knot, Stripe Press book shadow).
- **Kinetic archive / slit-scrub:** horizontal strip where inactive slices stay narrow/monochrome and active focus swells tall into full color synced to a tiny tick ruler (Aristide).
- **Sparse orbiting grid:** project frames scattered asymmetrically with intentional empty holes around one lone centered serif title (Studio Freight).
- **Colossal cropped watermark:** giant cropped numerals/letters bleeding off the viewport floor behind staggered monochrome cards (Zajno).
- **Architectural tension lines:** razor-thin `1px` diagonal accent hairlines slicing across sculpted form (Dogstudio).
- **Clever single-control UI:** one floating Mad-Libs sentence filter (`We design [Everything ⌄] for [Everyone ⌄]`, Pentagram), a dual-mode `HUMAN | MACHINE` switch (basement), or a bare `->` mono command list (Active Theory).

## 3. Typography as Architecture (Not Decoration)
- **Extreme scale contrast replaces borders:** pair colossal anchors (`BSMNT.26`, `Zajno®`, `715™`, `000`) against crisp `10–12px` micro-labels.
- **Tight display geometry:** `0.88–1.05` line-height and `-0.025em` to `-0.04em` tracking make headlines feel sculpted rather than typed.
- **Voice discipline:**
  - *Single-family route:* 1 workhorse neo-grotesk carried purely by scale, weight, and placement (Lusion, Zajno, Cargo, basement, teenage engineering).
  - *Sharp 2-voice route:* each font owns one strict job (Stripe Press: editorial serif titles + bracketed `[ MONO ]` chrome; Dogstudio: stacked serif sculpture + clean two-tone sans body).
  - *Playful 3-voice route (only on playful energy):* pixel display + editorial serif prose + technical mono chrome (ToyFight).
- **Break center-by-default alignment:** staggered diagonal steps (makemepulse), vertical top-left link stack with empty right void (Dinamo), right-aligned stack hugging a silhouette (Dogstudio), or a lone centered title framed by 6-point peripheral chrome (Studio Freight).

## 4. Color Discipline & Artifact-Driven Polarity
- **One crisp polarity at a time, switched sharply when intentional:** pure `#fff` / `#f3f4f8` / `#efefef` / `#f5f2eb` ↔ `#000` / `#0e0f11` / `#101119` / `#111`. Never timid mid-grey mud.
- **Single disciplined signal ink — OR monochrome chrome + real photography:**
  - Signal ink: `#ff4d00` (basement), `#c92a2a` (Dogstudio), `#ff3b1d` (Zajno), `#2e46f5 → #7af7f0` (Lusion).
  - Pure monochrome chrome: Aristide, teenage engineering, Pentagram, Studio Freight.
- **Artifact-keyed theming:** when viewing a specific project, book, or product, letting that artifact tint the page's ground and ink (Stripe Press's olive/gold book page) makes the whole site feel tailored rather than templated.

## 5. Chrome & Navigation (Invisible Until Needed)
- **Peripheral micro-pins over heavy headers:** 4-corner or 6-point edge anchors keep the center viewport wide open (Aristide, Studio Freight, ToyFight, Lusion).
- **Slim top bar + bottom-center floating utility dock** for mode switches, filters, or audio (Stripe Press, Pentagram, basement).
- **Quiet alive human details in the margins:** live seconds clock (Cargo), live presence dot (basement), superscript counts `Showcase (28)`, radial pie-timer slide dots (Dinamo), keyboard hints `← [ESC] TO HOME` / `Press / for ?`.

## 6. Motion Feel (Heavy, Smooth, Intentional)
- **Quiet luxury beats bouncy UI confetti:** silky inertial scrolling (Lenis), subtle depth shifts, one dramatic scroll-scale/tilt intrusion (Lusion), focus-to-color swells (Aristide), zero jittery fade-ups plastered on every paragraph.
- **Fixed-chrome & modal hygiene:** Fixed/sticky headers must never collide with headlines or logos mid-scroll (caught on OFF+BRAND & A24). Never cover hero search/CTAs with cookie dialogs or double-stack region + consent modals (caught on Flim, Nothing, Polestar).
- **Reliability beats spectacle:** never trap visitors behind a non-skippable preloader (Lusion live stall), never let scroll-coupled WebGL stall scrolling (Stripe Press), and never drop scannable DOM text unless building an explicit interactive toy (Bruno Simon).

## 7. The Core Reality Check (Why Craft Beats Compliance)
Do **not** obsess over mechanical ban-counting. Real world-class sites break "slop checklist" rules all the time — Lusion uses the word *"seamless"*, ToyFight mixes pills and squares, Studio Freight uses tiny serif links, Stripe Press switches themes per book. They still feel **extraordinary** because they nail **space, extreme scale contrast, one spatial hook, sharp chrome, and surface discipline**.

**Priority order when making any design choice:**
1. Space & hierarchy (open canvas + unmistakable focal point)
2. Typography & scale contrast
3. Surface polarity & single-signal color discipline
4. One bold spatial/kinetic hook
5. Quiet human margin details
6. Mechanical copy/lint rules last
