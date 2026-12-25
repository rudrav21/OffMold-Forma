# offmold-arche: Visuals

Read this alongside `SKILL.md` for anything made to be looked at: posters, covers, promo images, page layouts, icons, and SVG work. All `SKILL.md` rules still apply.

Do not use the look a tool or model produces with no instructions. If the palette, layout, lighting, pose, or framing matches a plain prompt, it is the default.

Derive the look from the subject itself: its material, place, time, and mood. Let **one strong decision** lead and keep everything else in its service, rather than stacking safe decisions that cancel each other out.

Do not center, balance, and smooth everything by habit. Balance is a choice, not a default starting point.

The method-mark rules below apply to posters, covers, promo images, and visual artifacts. Exceptions:
- **Interfaces** have their own section at the end of this file.
- **Pixel art & block models:** when another skill/tool owns rendering, use **offmold-arche** only for subject, palette, and composition.

---

## Method Marks (Replacing the AI Finish)

A fresh subject is not enough. AI visuals are recognized by their **finish**, not their topic: smooth gradients, soft glow, perfect geometry, identical repeated tiles, clean edges everywhere, even spacing, one default font, and uniform polish across the entire frame.

Pick the physical method from the seed or subject, then make the piece look produced by that method rather than a sterile vector tool:

- **Print & paint:** limited inks, slight misregistration, uneven ink coverage, broken edges, paper grain.
- **Screens & machines:** pixel or dot grid, scan lines, bleed and bloom, faded bands, banding where gradients run out of steps, native machine typeface.
- **Camera & science:** sensor grain/noise, light falloff, focus or motion blur, false-color instrument palettes, camera-chosen crops.
- **Material & light:** seams, joints, thickness, and light bending, reflecting, or glowing according to that material.

Keep marks **real and sparse**, never a generic noise overlay dropped over a clean image. Clean-by-nature methods (glossy renders, CAD drawings, spreadsheet charts) should stay **clean**, letting light, grid, and tools express what they are.

Never add a hand-drawn wobble to a non-handmade method. A wobbly LED board, x-ray, or 3D render is just a second default layered onto the first. Check at icon size: if it still reads as a flat vector illustration regardless of the seed, the method is missing.

---

## Hand in the Geometry

When the method genuinely is made by hand, code must carry the hand **inside the geometry itself**, not merely as texture on top:

- No line is perfectly straight and no curve is a pure math function. Points drift slightly, strokes swell and thin, endpoints are blunt or overshoot.
- Repeated marks (hatching, dots, stripes, tiles) vary in spacing, length, and angle from one mark to the next.
- Shapes sit slightly off-grid and slightly off each other; fills do not kiss outlines exactly.
- Lettering is not a system font in a sterile row — draw, cut, stamp, or break edges, and let baseline and spacing shift subtly.
- Layout is placed by eye, not snapped to equal columns and gaps.

Check at full size: plotted lines, computed curves, or typed rows still read as machine-made no matter how much grain sits on top.

Generate marks with a short script rather than typing coordinates manually. Stop at the mark count the eye needs — keep SVGs under roughly **200 KB**.

### SVG Scripts
- **Roughen (handmade methods only):**
  `python3 scripts/rough.py in.svg out.svg [--amount 1.0]`
  Breaks straight lines, rects, polygons, circles, and paths; shifts repeated marks off even spacing (leaving exact `<pattern>` tiles intact); and gently perturbs lettering while keeping small text calm. Use only for print, paint, cut paper, stamps, chalk, and ink. It is a starting point, never a substitute for the method itself.
- **Lint & Render Check (always before showing an SVG):**
  `python3 scripts/check.py file.svg`
  Renders full size and icon size, reporting text clipped off an edge, covered by shapes, low contrast, or too small. Fix everything reported, rerun, then inspect both renders visually. (It cannot detect path-drawn letters or text overflowing its own box — verify those by eye.)

---

## Function First, Restraint Always

- **Never break function:** Flaws may shape aesthetics, never usability. Identify what *must* work (readable info, pressable targets, recognizable shapes, key details). Keep those intact, legible, and unobstructed; roughness belongs to the surrounding craft.
- **Integrate type:** Let text belong to the image rather than floating as labels pasted on top. Choose type for the method and subject; allow cropping, pressing, crowding, or rotation when it serves the piece.
- **Cut purposeless decoration:** Decorative shapes, glows, frames, and icons that only fill space are default tells.

---

## Interfaces (App Screens, Dashboards, Web Pages, HUDs)

Digital interfaces have a recognizable default shell: top bar with search/bell/avatar, sidebar, row of stat cards, rounded panel grid, chips, progress bars, table, and one accent color on dark or white. Pouring a new subject into that shell still reads as a template. Change all three layers:

1. **Layout from the subject:** Find the single question the user opens the screen to answer, and shape the entire layout as that answer. Cards, tables, and panels return only when the task actually demands them.
2. **A method that carries the data:** Take the method from the seed or subject and let its physics encode real state (light/dark, ink/paper, worn/new, on/off). If a state color could be swapped freely without losing meaning, the method is only paint.
3. **Poster-scale type and color:** Pair a decisive statement or marker scale against crisp, exact small data. Derive colors from a real place at a set hour or the subject's material, letting color carry meaning (hour, zone, state) instead of one gray+accent formula.

The method may own the surface, ground, and large shapes — **never** the working parts: data aligns to its axis, labels stay inside bounds, controls are plain and pressable, and small text stays readable. Keep roughness and silhouettes behind or below data, never across it.

- When the subject is already fixed, roll a visual seed with `--keep` so only the visual axes are rolled.
- If a user's standing rule limits the visual style (e.g., grayscale-only UI), obey it and briefly note which rule shaped the output if it looks restrained.
- For 1440 px UI SVGs, run `python3 scripts/check.py file.svg --min-text 0.6` (may take minutes with many labels, so run in background).
