#!/usr/bin/env python3
"""
Smart, clash-checked 7-axis Web Genome Randomizer for offmold-forma.
Distilled from 21 live-inspected sites (17 kept, 4 skipped; 48 screenshots).
"""

import argparse
import json
import random
import subprocess
import sys
from pathlib import Path

import history

SKILL_DIR = Path(__file__).resolve().parent.parent
GENOME_PATH = SKILL_DIR / "genome.json"
ARCHE_SEED_SCRIPT = SKILL_DIR.parent / "offmold-arche" / "scripts" / "seed.py"

rng = random.SystemRandom()

JOBS = ("editorial", "portfolio", "product", "showcase", "utility")
ENERGIES = ("quiet", "sharp", "playful", "atmospheric")


def load_genome():
    return json.loads(GENOME_PATH.read_text(encoding="utf-8"))


def recent_picks(limit=8):
    seen = {}
    rows = [r.get("genome") for r in history.load("forma_genome") if isinstance(r.get("genome"), dict)]
    for g in reversed(rows[-limit:]):
        for axis, val in g.items():
            if isinstance(val, str):
                seen.setdefault(axis, [])
                if val not in seen[axis]:
                    seen[axis].append(val)
    return seen


def filter_pool(axis, items, job=None, energy=None, polarity=None):
    out = []
    for item in items:
        if job and "jobs" in item and job not in item["jobs"]:
            continue
        if energy and "energies" in item and energy not in item["energies"]:
            continue
        if polarity and "polarity_pref" in item and polarity not in item["polarity_pref"]:
            continue
        out.append(item)
    return out


def pick_item(axis, candidates, recent):
    avoid = set(recent.get(axis, [])[: max(1, len(candidates) // 2)])
    fresh = [c for c in candidates if c["id"] not in avoid]
    return rng.choice(fresh or candidates)


def find_by_id(items, target_id):
    for item in items:
        if item["id"].casefold() == target_id.casefold():
            return item
    return None


def clashes(selection):
    hook = selection.get("spatial_hook", {})
    pol = selection.get("surface_polarity", {})
    acc = selection.get("accent_strategy", {})
    typ = selection.get("type_system", {})
    chr_ = selection.get("edge_chrome", {})

    # Polarity compatibility for hook & accent
    if pol and hook and "polarity_pref" in hook and pol.get("polarity") not in hook["polarity_pref"]:
        return True
    if pol and acc and "polarity_pref" in acc and pol.get("polarity") not in acc["polarity_pref"]:
        return True
    # Avoid pastel chip clash unless playful chip hook or alternating clash is intended
    if acc.get("id") == "pastel-chip-set" and typ.get("id") == "swiss-serif-peripheral":
        return True
    # Keep per-word chips harmonious with alternating or capsule chrome
    if hook.get("id") == "per-word-chip-cluster" and chr_.get("id") == "zero-box-raw-museum":
        return True
    # Keep 3-voice pixel clash strictly out of quiet museum chrome
    if typ.get("id") == "intentional-three-voice-clash" and chr_.get("id") == "four-corner-micro-pins":
        return True
    return False


def roll_genome(data, job=None, energy=None, keep=None, only=None):
    keep = keep or {}
    axes = data["axes"]
    recent = recent_picks()

    for _ in range(250):
        chosen = {}
        # Lock kept items first
        for ax, val in keep.items():
            item = find_by_id(axes[ax], val)
            if not item:
                valid = ", ".join(x["id"] for x in axes[ax])
                sys.exit(f"Unknown id '{val}' for axis '{ax}'. Valid: {valid}")
            chosen[ax] = item

        # Pick polarity early so hook/accent stay harmonious
        if "surface_polarity" not in chosen:
            pol_pool = filter_pool("surface_polarity", axes["surface_polarity"], job, energy)
            # If hook was kept with polarity preference, respect it
            if "spatial_hook" in chosen and "polarity_pref" in chosen["spatial_hook"]:
                narrowed = [p for p in pol_pool if p["polarity"] in chosen["spatial_hook"]["polarity_pref"]]
                pol_pool = narrowed or pol_pool
            chosen["surface_polarity"] = pick_item("surface_polarity", pol_pool or axes["surface_polarity"], recent)

        active_pol = chosen["surface_polarity"]["polarity"]

        for ax, items in axes.items():
            if ax in chosen:
                continue
            pool = filter_pool(ax, items, job=job, energy=energy, polarity=active_pol)
            if not pool:
                pool = filter_pool(ax, items, job=job, energy=energy) or filter_pool(ax, items, polarity=active_pol) or items
            chosen[ax] = pick_item(ax, pool, recent)

        if not clashes(chosen):
            if only:
                return {k: v for k, v in chosen.items() if k == only or k in keep}
            return chosen

    sys.exit("Could not find a clash-free genome for those constraints; loosen --job/--energy/--keep.")


def fetch_arche_pinch():
    if not ARCHE_SEED_SCRIPT.exists():
        return None
    try:
        res = subprocess.run(
            [sys.executable, str(ARCHE_SEED_SCRIPT), "idea", "--no-log"],
            capture_output=True,
            text=True,
            timeout=5,
            check=True,
        )
        lines = [ln.strip() for ln in res.stdout.splitlines() if ln.strip()]
        picked = {}
        for ln in lines:
            k, _, v = ln.partition(":")
            if k.strip() in ("verb", "anchor", "region", "setting"):
                picked[k.strip()] = v.strip()
        return picked or None
    except Exception:
        return None


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    ap = argparse.ArgumentParser(description="Smart 7-axis Web Genome Randomizer for offmold-forma")
    ap.add_argument("--job", choices=JOBS, help="Filter by site job")
    ap.add_argument("--energy", choices=ENERGIES, help="Filter by visual energy")
    ap.add_argument("--only", help="Reroll only one axis")
    ap.add_argument("--keep", action="append", default=[], help="Lock axis=id (repeatable)")
    ap.add_argument("--arche-pinch", action="store_true", help="Include 1 subtle offmold-arche real-world chaos nudge")
    ap.add_argument("--no-log", action="store_true", help="Do not save genome to history")
    ap.add_argument("--list", action="store_true", help="List all axes and valid IDs")
    args = ap.parse_args()

    data = load_genome()
    axes = data["axes"]

    if args.list:
        for ax, items in axes.items():
            print(f"\n[{ax}]")
            for it in items:
                print(f"  {it['id']:28s}  {it['label'] if 'label' in it else it.get('accent', '')}")
        return

    keep = {}
    for entry in args.keep:
        k, sep, v = entry.partition("=")
        if not sep or not v.strip():
            sys.exit(f"--keep expects axis=id, got '{entry}'")
        k = k.strip()
        if k not in axes:
            sys.exit(f"Unknown axis '{k}'. Axes: {', '.join(axes)}")
        keep[k] = v.strip()

    if args.only:
        if args.only not in axes:
            sys.exit(f"Unknown axis '{args.only}'. Axes: {', '.join(axes)}")
        keep.pop(args.only, None)

    genome = roll_genome(data, job=args.job, energy=args.energy, keep=keep, only=args.only)

    print("=== OFFMOLD-FORMA GENOME ===")
    if args.job or args.energy:
        print(f"filter: job={args.job or 'any'} | energy={args.energy or 'any'}")
    for ax, item in genome.items():
        desc = item.get("label") or item.get("accent") or ""
        origin = f"  [{item['origin']}]" if "origin" in item else ""
        print(f"{ax}: {item['id']} — {desc}{origin}")

    if args.arche_pinch:
        pinch = fetch_arche_pinch()
        if pinch:
            summary = " | ".join(f"{k}={v}" for k, v in pinch.items())
            print(f"arche_pinch: {summary}")

    rules = data.get("hard_rules", [])
    if rules:
        print("rules: NO boxed card soup · NO messy gradients · NO colliding fixed headers/modals")

    if not args.no_log:
        try:
            history.add(
                {
                    "type": "forma_genome",
                    "job": args.job,
                    "energy": args.energy,
                    "genome": {k: v["id"] for k, v in genome.items()},
                }
            )
        except OSError as e:
            print(f"could not log genome: {e}", file=sys.stderr)


if __name__ == "__main__":
    main()
