import importlib.util
import pathlib
import tempfile
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
AUDIT_PATH = ROOT / "scripts" / "audit_page.py"
FIXTURES = ROOT / "tests" / "fixtures"

spec = importlib.util.spec_from_file_location("audit_page", AUDIT_PATH)
assert spec and spec.loader
audit_page = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit_page)


def check_map(report: dict) -> dict[str, dict]:
    return {c["id"]: c for c in report["checks"]}


class AuditPageTests(unittest.TestCase):
    def test_static_checks_run_when_playwright_unavailable(self) -> None:
        report = audit_page.run_audit(
            target=str(FIXTURES / "simple_accessible.html"),
            simulate_missing_playwright=True,
        )
        checks = check_map(report)
        # Static checks MUST still execute
        self.assertEqual(checks["copy_policy.zero_dash"]["status"], "PASS")
        self.assertEqual(checks["static.svg_size"]["status"], "PASS")
        # Browser checks MUST be SKIPPED, never PASS
        self.assertEqual(checks["browser.screenshots"]["status"], "SKIPPED")
        self.assertEqual(checks["browser.wcag_2_2_aa_contrast"]["status"], "SKIPPED")
        self.assertEqual(checks["browser.apca_supplementary"]["status"], "SKIPPED")
        # Overall status MUST NOT claim PASS when checks are SKIPPED
        self.assertEqual(report["overall_status"], "INCOMPLETE_OR_MANUAL_REVIEW")
        self.assertIn("do not establish full WCAG 2.2 AA conformance", report["conformance_disclaimer"])

    def test_zero_dash_policy_is_configurable(self) -> None:
        target = str(FIXTURES / "contrast_and_dash.html")
        strict = audit_page.run_audit(target=target, allow_dashes=False, simulate_missing_playwright=True)
        self.assertEqual(check_map(strict)["copy_policy.zero_dash"]["status"], "FAIL")

        relaxed = audit_page.run_audit(target=target, allow_dashes=True, simulate_missing_playwright=True)
        self.assertEqual(check_map(relaxed)["copy_policy.zero_dash"]["status"], "SKIPPED")

    def test_oversized_svg_flagged_without_playwright(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            svg = pathlib.Path(tmp) / "huge.svg"
            svg.write_text("<svg>" + ("x" * (205 * 1024)) + "</svg>", encoding="utf-8")
            report = audit_page.run_audit(target=tmp, simulate_missing_playwright=True)
            self.assertEqual(check_map(report)["static.svg_size"]["status"], "FAIL")

    def test_wcag_and_apca_math_helpers(self) -> None:
        self.assertAlmostEqual(audit_page.wcag_contrast_ratio((0, 0, 0), (255, 255, 255)), 21.0, places=1)
        self.assertLess(audit_page.wcag_contrast_ratio((181, 181, 181), (255, 255, 255)), 3.0)
        # APCA is polarity-sensitive
        lc_dark_on_light = audit_page.apca_lc((0, 0, 0), (255, 255, 255))
        lc_light_on_dark = audit_page.apca_lc((255, 255, 255), (0, 0, 0))
        self.assertGreater(lc_dark_on_light, 90)
        self.assertLess(lc_light_on_dark, -90)

    def test_complex_background_with_real_playwright_if_installed(self) -> None:
        if audit_page.try_import_playwright() is None:
            self.skipTest("Playwright not installed in this environment")
        report = audit_page.run_audit(
            target=str(FIXTURES / "complex_background.html"),
            simulate_missing_playwright=False,
        )
        status = check_map(report)["browser.wcag_2_2_aa_contrast"]["status"]
        if status == "SKIPPED":
            self.skipTest("Playwright installed but Chromium binary unavailable")
        self.assertEqual(status, "MANUAL REVIEW")


if __name__ == "__main__":
    unittest.main()
