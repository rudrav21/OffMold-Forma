#!/usr/bin/env python3
"""OffMold Forma Stage 5A audit script: static checks + optional Playwright telemetry.

Design rules:
- Always runs independent static checks even when Playwright is unavailable.
- Only browser-dependent checks are marked SKIPPED when Playwright/Chromium is absent.
- Every check uses honest 4-state status: PASS | FAIL | MANUAL REVIEW | SKIPPED.
- Never reports SKIPPED as PASS.
- Never claims full WCAG conformance from automated checks alone.
- WCAG 2.2 AA is the conformance target; APCA Lc is supplementary/advisory.
- Zero-dash check is a configurable copy-style policy, not an intrinsic design defect.
- Body measure and Gaussian-blur visual-mass preview are diagnostic aids, not quality scores.
"""

from __future__ import annotations

import argparse
import html.parser
import json
import math
import pathlib
import re
import sys
from typing import Any

EM_EN_DASH_RE = re.compile(r"[\u2014\u2013]")
TEXT_EXTENSIONS = {".html", ".htm", ".jsx", ".tsx", ".js", ".ts", ".mjs", ".css", ".md", ".txt"}
MAX_SVG_BYTES = 200 * 1024
SKIP_DIRS = {"node_modules", ".git", "dist", "build", ".next", "__pycache__", ".venv", "venv"}


def make_check(
    check_id: str,
    status: str,
    category: str,
    summary: str,
    details: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if status not in {"PASS", "FAIL", "MANUAL REVIEW", "SKIPPED"}:
        raise ValueError(f"Invalid check status: {status}")
    return {
        "id": check_id,
        "status": status,
        "category": category,
        "summary": summary,
        "details": details or {},
    }


def iter_target_files(target: pathlib.Path, extensions: set[str] | None = None) -> list[pathlib.Path]:
    if target.is_file():
        return [target] if (extensions is None or target.suffix.lower() in extensions) else []
    out: list[pathlib.Path] = []
    for p in target.rglob("*"):
        if any(part in SKIP_DIRS for part in p.parts):
            continue
        if p.is_file() and (extensions is None or p.suffix.lower() in extensions):
            out.append(p)
    return sorted(out)


def check_zero_dash_policy(target: pathlib.Path, enabled: bool) -> dict[str, Any]:
    if not enabled:
        return make_check(
            "copy_policy.zero_dash",
            "SKIPPED",
            "copy-style policy",
            "Zero-dash copy-style policy disabled for this run (--allow-dashes).",
            {"policy": "configurable copy-style policy (not an intrinsic design defect)"},
        )

    hits: list[dict[str, Any]] = []
    files = iter_target_files(target, TEXT_EXTENSIONS)
    for fp in files:
        try:
            text = fp.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for lineno, line in enumerate(text.splitlines(), start=1):
            for m in EM_EN_DASH_RE.finditer(line):
                hits.append(
                    {
                        "file": str(fp),
                        "line": lineno,
                        "char": "em-dash" if m.group(0) == "\u2014" else "en-dash",
                        "codepoint": f"U+{ord(m.group(0)):04X}",
                    }
                )
    if hits:
        return make_check(
            "copy_policy.zero_dash",
            "FAIL",
            "copy-style policy",
            f"Found {len(hits)} em/en-dash character(s) under active zero-dash copy-style policy.",
            {
                "policy": "configurable copy-style policy (not an intrinsic design defect)",
                "count": len(hits),
                "hits": hits[:50],
            },
        )
    return make_check(
        "copy_policy.zero_dash",
        "PASS",
        "copy-style policy",
        f"No em/en-dashes found across {len(files)} scanned file(s).",
        {
            "policy": "configurable copy-style policy (not an intrinsic design defect)",
            "scanned_files": len(files),
        },
    )


def check_svg_file_sizes(target: pathlib.Path, max_bytes: int = MAX_SVG_BYTES) -> dict[str, Any]:
    svgs = iter_target_files(target, {".svg"})
    if not svgs:
        return make_check(
            "static.svg_size",
            "PASS",
            "asset hygiene",
            "No standalone .svg files found under target path.",
            {"svg_count": 0, "limit_bytes": max_bytes},
        )
    oversized = [
        {"file": str(p), "bytes": p.stat().st_size}
        for p in svgs
        if p.stat().st_size > max_bytes
    ]
    if oversized:
        return make_check(
            "static.svg_size",
            "FAIL",
            "asset hygiene",
            f"{len(oversized)} SVG file(s) exceed {max_bytes:,} bytes.",
            {"svg_count": len(svgs), "limit_bytes": max_bytes, "oversized": oversized},
        )
    return make_check(
        "static.svg_size",
        "PASS",
        "asset hygiene",
        f"All {len(svgs)} SVG file(s) are <= {max_bytes:,} bytes.",
        {"svg_count": len(svgs), "limit_bytes": max_bytes},
    )


class _BasicHTMLTextExtractor(html.parser.HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.skip_depth = 0
        self.texts: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag.lower() in {"script", "style", "noscript"}:
            self.skip_depth += 1

    def handle_endtag(self, tag: str) -> None:
        if tag.lower() in {"script", "style", "noscript"} and self.skip_depth > 0:
            self.skip_depth -= 1

    def handle_data(self, data: str) -> None:
        if self.skip_depth == 0:
            cleaned = " ".join(data.split())
            if cleaned:
                self.texts.append(cleaned)


def _srgb_channel_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def wcag_relative_luminance(r: int, g: int, b: int) -> float:
    rl = _srgb_channel_to_linear(max(0.0, min(1.0, r / 255.0)))
    gl = _srgb_channel_to_linear(max(0.0, min(1.0, g / 255.0)))
    bl = _srgb_channel_to_linear(max(0.0, min(1.0, b / 255.0)))
    return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl


def wcag_contrast_ratio(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    l1 = wcag_relative_luminance(*fg)
    l2 = wcag_relative_luminance(*bg)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def apca_lc(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    """Supplementary APCA W3 0.0.98G-4g approximation (advisory only)."""
    def ys(rgb: tuple[int, int, int]) -> float:
        r, g, b = (max(0.0, min(1.0, c / 255.0)) for c in rgb)
        y = 0.2126729 * (r ** 2.4) + 0.7151522 * (g ** 2.4) + 0.0721750 * (b ** 2.4)
        return y + (0.022 - y) ** 1.414 if y < 0.022 else y

    txt_y, bg_y = ys(fg), ys(bg)
    if abs(bg_y - txt_y) < 0.0005:
        return 0.0
    if bg_y > txt_y:
        sapc = (bg_y ** 0.56 - txt_y ** 0.57) * 1.14
        return 0.0 if sapc < 0.1 else (sapc - 0.027) * 100.0
    sapc = (bg_y ** 0.65 - txt_y ** 0.62) * 1.14
    return 0.0 if sapc > -0.1 else (sapc + 0.027) * 100.0


def parse_rgb(color: str) -> tuple[int, int, int, float] | None:
    if not color:
        return None
    m = re.match(
        r"rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)",
        color.strip(),
    )
    if not m:
        return None
    r, g, b = (int(round(float(m.group(i)))) for i in (1, 2, 3))
    a = float(m.group(4)) if m.group(4) is not None else 1.0
    return (r, g, b, a)


def try_import_playwright(simulate_missing: bool = False) -> Any | None:
    if simulate_missing:
        return None
    try:
        from playwright.sync_api import sync_playwright  # type: ignore

        return sync_playwright
    except Exception:
        return None


def make_diagnostic_blur(png_path: pathlib.Path, out_path: pathlib.Path, radius: float = 14.0) -> str | None:
    try:
        from PIL import Image, ImageFilter  # type: ignore

        img = Image.open(png_path).convert("RGB")
        blurred = img.filter(ImageFilter.GaussianBlur(radius=radius))
        blurred.save(out_path)
        return str(out_path)
    except Exception:
        return None


def run_browser_checks(
    url_or_file: str,
    out_dir: pathlib.Path | None,
    simulate_missing_playwright: bool,
    diagnostic_blur: bool,
) -> tuple[list[dict[str, Any]], dict[str, str]]:
    artifacts: dict[str, str] = {}
    sync_playwright = try_import_playwright(simulate_missing=simulate_missing_playwright)
    if sync_playwright is None:
        reason = "Playwright is unavailable (or --simulate-missing-playwright set); browser-dependent checks skipped."
        return (
            [
                make_check("browser.screenshots", "SKIPPED", "browser", reason),
                make_check("browser.wcag_2_2_aa_contrast", "SKIPPED", "accessibility", reason, {"conformance_target": "WCAG 2.2 AA"}),
                make_check("browser.apca_supplementary", "SKIPPED", "accessibility (advisory)", reason, {"role": "supplementary to WCAG 2.2 AA"}),
                make_check("browser.overflow", "SKIPPED", "layout", reason),
                make_check("browser.console_errors", "SKIPPED", "runtime", reason),
                make_check("browser.body_measure_advisory", "SKIPPED", "typography (advisory)", reason),
                make_check("browser.blur_diagnostic", "SKIPPED", "diagnostic aid", reason),
            ],
            artifacts,
        )

    target_path = pathlib.Path(url_or_file)
    target_url = target_path.resolve().as_uri() if target_path.exists() else url_or_file
    checks: list[dict[str, Any]] = []
    console_errors: list[str] = []
    page_errors: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            context = browser.new_context(viewport={"width": 1440, "height": 900})
            page = context.new_page()
            page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda err: page_errors.append(str(err)))
            page.goto(target_url, wait_until="load", timeout=20000)

            # Screenshots
            if out_dir is not None:
                out_dir.mkdir(parents=True, exist_ok=True)
                desktop_png = out_dir / "desktop-1440x900.png"
                page.screenshot(path=str(desktop_png), full_page=False)
                artifacts["desktop_screenshot"] = str(desktop_png)

                if diagnostic_blur:
                    blur_png = out_dir / "desktop-blur-diagnostic.png"
                    created = make_diagnostic_blur(desktop_png, blur_png)
                    if created:
                        artifacts["diagnostic_blur"] = created
                        checks.append(
                            make_check(
                                "browser.blur_diagnostic",
                                "MANUAL REVIEW",
                                "diagnostic aid",
                                "Generated 14px Gaussian-blur diagnostic preview (visual aid only, not a quality score).",
                                {"path": created},
                            )
                        )
                    else:
                        checks.append(
                            make_check(
                                "browser.blur_diagnostic",
                                "SKIPPED",
                                "diagnostic aid",
                                "Pillow unavailable; skipped optional 14px Gaussian-blur diagnostic preview.",
                            )
                        )
                else:
                    checks.append(
                        make_check(
                            "browser.blur_diagnostic",
                            "SKIPPED",
                            "diagnostic aid",
                            "Diagnostic blur preview not requested.",
                        )
                    )

                checks.append(
                    make_check(
                        "browser.screenshots",
                        "PASS",
                        "browser",
                        "Captured desktop screenshot (1440x900).",
                        {"desktop": str(desktop_png)},
                    )
                )
            else:
                checks.append(make_check("browser.screenshots", "SKIPPED", "browser", "No --out directory provided."))
                checks.append(make_check("browser.blur_diagnostic", "SKIPPED", "diagnostic aid", "No --out directory provided."))

            # Overflow check desktop + mobile
            desktop_overflow = bool(page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"))
            page.set_viewport_size({"width": 375, "height": 812})
            mobile_overflow = bool(page.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"))
            if out_dir is not None:
                mobile_png = out_dir / "mobile-375x812.png"
                page.screenshot(path=str(mobile_png), full_page=False)
                artifacts["mobile_screenshot"] = str(mobile_png)
            page.set_viewport_size({"width": 1440, "height": 900})

            if desktop_overflow or mobile_overflow:
                checks.append(
                    make_check(
                        "browser.overflow",
                        "FAIL",
                        "layout",
                        "Horizontal overflow detected.",
                        {"desktop_overflow": desktop_overflow, "mobile_overflow": mobile_overflow},
                    )
                )
            else:
                checks.append(
                    make_check(
                        "browser.overflow",
                        "PASS",
                        "layout",
                        "No horizontal overflow detected at 1440x900 or 375x812.",
                        {"desktop_overflow": False, "mobile_overflow": False},
                    )
                )

            # Console/runtime errors
            total_errs = console_errors + page_errors
            if total_errs:
                checks.append(
                    make_check(
                        "browser.console_errors",
                        "FAIL",
                        "runtime",
                        f"Detected {len(total_errs)} console/page error(s).",
                        {"errors": total_errs[:20]},
                    )
                )
            else:
                checks.append(make_check("browser.console_errors", "PASS", "runtime", "Zero console/page errors."))

            # Contrast sampling (WCAG 2.2 AA target + supplementary APCA Lc)
            nodes = page.evaluate(
                """() => {
                    const out = [];
                    const els = Array.from(document.querySelectorAll('h1,h2,h3,h4,p,a,button,li,label,span'));
                    for (const el of els) {
                        const rect = el.getBoundingClientRect();
                        if (rect.width < 4 || rect.height < 4) continue;
                        const text = (el.innerText || '').trim();
                        if (!text) continue;
                        if (el.children.length > 0 && el.tagName !== 'P' && el.tagName !== 'A' && el.tagName !== 'BUTTON') continue;
                        const cs = window.getComputedStyle(el);
                        let bg = cs.backgroundColor;
                        let complexBg = (cs.backgroundImage && cs.backgroundImage !== 'none');
                        let cur = el.parentElement;
                        while (cur) {
                            const pcs = window.getComputedStyle(cur);
                            if (pcs.backgroundImage && pcs.backgroundImage !== 'none') complexBg = true;
                            if ((!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') && pcs.backgroundColor && pcs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
                                bg = pcs.backgroundColor;
                            }
                            cur = cur.parentElement;
                        }
                        out.push({
                            tag: el.tagName.toLowerCase(),
                            text: text.slice(0, 60),
                            color: cs.color,
                            bg: bg || 'rgb(255, 255, 255)',
                            fontSize: parseFloat(cs.fontSize) || 16,
                            fontWeight: parseInt(cs.fontWeight, 10) || 400,
                            complexBg: complexBg,
                            width: rect.width,
                        });
                        if (out.length >= 40) break;
                    }
                    return out;
                }"""
            )

            wcag_fails: list[dict[str, Any]] = []
            manual_review: list[dict[str, Any]] = []
            apca_notes: list[dict[str, Any]] = []
            wide_paragraphs: list[dict[str, Any]] = []

            for n in nodes:
                fg = parse_rgb(n["color"])
                bg = parse_rgb(n["bg"])
                if n["complexBg"] or fg is None or bg is None or fg[3] < 0.99 or bg[3] < 0.99:
                    manual_review.append(
                        {
                            "tag": n["tag"],
                            "text": n["text"],
                            "reason": "complex image/gradient or translucent color background cannot be trusted automatically",
                        }
                    )
                    continue
                ratio = wcag_contrast_ratio(fg[:3], bg[:3])
                lc = apca_lc(fg[:3], bg[:3])
                is_large = n["fontSize"] >= 24 or (n["fontSize"] >= 18.66 and n["fontWeight"] >= 700)
                threshold = 3.0 if is_large else 4.5
                if ratio < threshold:
                    wcag_fails.append(
                        {
                            "tag": n["tag"],
                            "text": n["text"],
                            "wcag_ratio": round(ratio, 2),
                            "required": threshold,
                            "apca_lc_supplementary": round(lc, 1),
                        }
                    )
                if abs(lc) < (45 if is_large else 60):
                    apca_notes.append(
                        {
                            "tag": n["tag"],
                            "text": n["text"],
                            "apca_lc": round(lc, 1),
                            "note": "supplementary advisory only",
                        }
                    )
                if n["tag"] == "p" and len(n["text"]) >= 40:
                    est_ch = n["width"] / max(6.0, n["fontSize"] * 0.5)
                    if est_ch > 90:
                        wide_paragraphs.append({"text": n["text"], "approx_ch": round(est_ch, 1)})

            if wcag_fails:
                checks.append(
                    make_check(
                        "browser.wcag_2_2_aa_contrast",
                        "FAIL",
                        "accessibility",
                        f"{len(wcag_fails)} sampled text node(s) failed WCAG 2.2 AA contrast thresholds; {len(manual_review)} need manual review.",
                        {
                            "conformance_target": "WCAG 2.2 AA",
                            "fails": wcag_fails,
                            "manual_review_count": len(manual_review),
                            "manual_review": manual_review[:15],
                        },
                    )
                )
            elif manual_review:
                checks.append(
                    make_check(
                        "browser.wcag_2_2_aa_contrast",
                        "MANUAL REVIEW",
                        "accessibility",
                        f"No solid-color contrast failures found, but {len(manual_review)} node(s) sit over complex/translucent backgrounds and require manual review.",
                        {
                            "conformance_target": "WCAG 2.2 AA",
                            "manual_review": manual_review[:15],
                        },
                    )
                )
            else:
                checks.append(
                    make_check(
                        "browser.wcag_2_2_aa_contrast",
                        "PASS",
                        "accessibility",
                        f"All {len(nodes)} sampled solid-color text node(s) met WCAG 2.2 AA contrast thresholds (incomplete automated check; not full WCAG conformance).",
                        {"conformance_target": "WCAG 2.2 AA", "sampled_nodes": len(nodes)},
                    )
                )

            checks.append(
                make_check(
                    "browser.apca_supplementary",
                    "MANUAL REVIEW" if apca_notes else "PASS",
                    "accessibility (advisory)",
                    f"Supplementary APCA Lc noted {len(apca_notes)} advisory low-readability item(s)."
                    if apca_notes
                    else "Supplementary APCA Lc found no advisory contrast concerns on sampled solid-color text.",
                    {"role": "supplementary to WCAG 2.2 AA", "notes": apca_notes[:15]},
                )
            )

            checks.append(
                make_check(
                    "browser.body_measure_advisory",
                    "MANUAL REVIEW" if wide_paragraphs else "PASS",
                    "typography (advisory)",
                    f"{len(wide_paragraphs)} paragraph(s) exceeded ~90ch approximate measure (advisory only)."
                    if wide_paragraphs
                    else "Sampled paragraphs stayed within ~90ch approximate measure (advisory only).",
                    {"role": "advisory diagnostic, not a universal quality score", "wide_paragraphs": wide_paragraphs[:10]},
                )
            )

            browser.close()
    except Exception as exc:
        msg = f"Playwright launch/navigation failed: {exc}"
        return (
            [
                make_check("browser.screenshots", "SKIPPED", "browser", msg),
                make_check("browser.wcag_2_2_aa_contrast", "SKIPPED", "accessibility", msg, {"conformance_target": "WCAG 2.2 AA"}),
                make_check("browser.apca_supplementary", "SKIPPED", "accessibility (advisory)", msg, {"role": "supplementary to WCAG 2.2 AA"}),
                make_check("browser.overflow", "SKIPPED", "layout", msg),
                make_check("browser.console_errors", "SKIPPED", "runtime", msg),
                make_check("browser.body_measure_advisory", "SKIPPED", "typography (advisory)", msg),
                make_check("browser.blur_diagnostic", "SKIPPED", "diagnostic aid", msg),
            ],
            artifacts,
        )

    return checks, artifacts


def run_audit(
    target: str,
    out_dir: str | None = None,
    allow_dashes: bool = False,
    simulate_missing_playwright: bool = False,
    diagnostic_blur: bool = False,
) -> dict[str, Any]:
    target_path = pathlib.Path(target)
    checks: list[dict[str, Any]] = []

    # Independent static checks ALWAYS run (even without Playwright).
    if target_path.exists():
        checks.append(check_zero_dash_policy(target_path, enabled=not allow_dashes))
        checks.append(check_svg_file_sizes(target_path))
    else:
        checks.append(
            make_check(
                "copy_policy.zero_dash",
                "SKIPPED",
                "copy-style policy",
                "Target is a remote URL without local files; static source dash scan skipped.",
                {"policy": "configurable copy-style policy (not an intrinsic design defect)"},
            )
        )
        checks.append(
            make_check(
                "static.svg_size",
                "SKIPPED",
                "asset hygiene",
                "Target is a remote URL without local files; static SVG file-size check skipped.",
            )
        )

    # Browser-dependent checks run only when Playwright + Chromium are available.
    browser_checks, artifacts = run_browser_checks(
        target,
        pathlib.Path(out_dir) if out_dir else None,
        simulate_missing_playwright=simulate_missing_playwright,
        diagnostic_blur=diagnostic_blur,
    )
    checks.extend(browser_checks)

    counts = {s: sum(1 for c in checks if c["status"] == s) for s in ("PASS", "FAIL", "MANUAL REVIEW", "SKIPPED")}
    if counts["FAIL"] > 0:
        overall = "FAIL"
    elif counts["MANUAL REVIEW"] > 0 or counts["SKIPPED"] > 0:
        overall = "INCOMPLETE_OR_MANUAL_REVIEW"
    else:
        overall = "PASS"

    return {
        "tool": "OffMold Forma audit_page.py",
        "target": target,
        "overall_status": overall,
        "conformance_disclaimer": (
            "Automated checks are incomplete and do not establish full WCAG 2.2 AA conformance. "
            "APCA Lc is supplementary/advisory only. Diagnostic blur and body measure are "
            "advisory aids, not universal quality scores. Never treat SKIPPED as PASS."
        ),
        "counts": counts,
        "artifacts": artifacts,
        "checks": checks,
    }


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    ap = argparse.ArgumentParser(description="OffMold Forma Stage 5A static + optional Playwright audit.")
    ap.add_argument("target", help="Local file/folder path or live URL to audit.")
    ap.add_argument("--out", default="", help="Optional output folder for screenshots/diagnostic blur.")
    ap.add_argument("--allow-dashes", action="store_true", help="Disable the configurable zero-dash copy-style policy.")
    ap.add_argument("--diagnostic-blur", action="store_true", help="Generate optional 14px Gaussian-blur diagnostic image.")
    ap.add_argument("--simulate-missing-playwright", action="store_true", help="Force Playwright-unavailable fallback path (for testing).")
    args = ap.parse_args()

    report = run_audit(
        target=args.target,
        out_dir=args.out or None,
        allow_dashes=args.allow_dashes,
        simulate_missing_playwright=args.simulate_missing_playwright,
        diagnostic_blur=args.diagnostic_blur,
    )
    print(json.dumps(report, indent=2))
    # Exit non-zero only on real FAIL checks; SKIPPED/MANUAL REVIEW never masquerade as PASS.
    sys.exit(1 if report["counts"]["FAIL"] > 0 else 0)


if __name__ == "__main__":
    main()
