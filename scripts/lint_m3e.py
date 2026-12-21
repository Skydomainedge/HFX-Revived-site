#!/usr/bin/env python3
"""
M3E Web UI Style, Token, Contrast & Integrity Linter.

Validates src/ against the frozen HFX-Revived Material 3 Expressive design system:
  1. Token purity: no raw hex/rgb/hsl color literals outside 01-tokens.css.
  2. WCAG 2.1 AA contrast ratios from tokens.json across Dark & Light themes.
  3. Mandatory prefers-reduced-motion guard in 02-motion.css.
  4. Zero inline visual style hacks in HTML files.
  5. Strict English-only (zero CJK characters), zero banned marketing buzzwords,
     zero dead placeholder URLs, and valid relative local href/src references.
"""

import argparse
import json
import os
import re
import sys

CJK_RE = re.compile(r"[\u4e00-\u9fff]")
GRADIENT_RE = re.compile(r"\b(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(", re.IGNORECASE)
RAW_COLOR_RE = re.compile(
    r"(?:#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\()"
)
INLINE_STYLE_RE = re.compile(r'\sstyle\s*=\s*"([^"]*)"', re.IGNORECASE)
LINK_ATTR_RE = re.compile(r'(?:href|src)\s*=\s*"([^"]+)"', re.IGNORECASE)
CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)
TAG_STRIP_RE = re.compile(r"<(?:script|style)[^>]*>.*?</(?:script|style)>|<[^>]+>", re.DOTALL | re.IGNORECASE)

BANNED_BUZZWORDS = [
    "delve", "tapestry", "game-changer", "game changer", "revolutionary",
    "unleash", "seamlessly", "empower", "holistic", "cutting-edge",
    "next-level", "supercharge", "world-class", "elevate your",
]


def hex_to_rgb(hex_str):
    h = hex_str.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError(f"Unsupported hex color: {hex_str}")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def relative_luminance(hex_str):
    def chan(c):
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = hex_to_rgb(hex_str)
    return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b)


def contrast_ratio(fg_hex, bg_hex):
    l1 = relative_luminance(fg_hex)
    l2 = relative_luminance(bg_hex)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def check_tokens(src_dir, errors, warnings, stats):
    tokens_css = os.path.join(src_dir, "css", "01-tokens.css")
    tokens_json = os.path.join(src_dir, "tokens.json")
    if not os.path.isfile(tokens_css):
        errors.append("Missing Stage 1 file: css/01-tokens.css")
    if not os.path.isfile(tokens_json):
        errors.append("Missing Stage 1 file: tokens.json")
        return

    with open(tokens_json, "r", encoding="utf-8") as f:
        data = json.load(f)

    themes = data.get("themes", {})
    pairs = data.get("contrastPairs", [])
    if "dark" not in themes or "light" not in themes:
        errors.append("tokens.json must define both 'dark' and 'light' themes.")
        return

    checked = 0
    for theme_name in ("dark", "light"):
        palette = themes[theme_name]
        for pair in pairs:
            fg_key = pair["fg"]
            bg_key = pair["bg"]
            min_ratio = float(pair.get("minRatio", 4.5))
            if fg_key not in palette or bg_key not in palette:
                errors.append(f"tokens.json [{theme_name}] missing key for pair {fg_key} / {bg_key}")
                continue
            ratio = contrast_ratio(palette[fg_key], palette[bg_key])
            checked += 1
            if ratio < min_ratio:
                errors.append(
                    f"WCAG contrast fail [{theme_name}] {fg_key} ({palette[fg_key]}) on "
                    f"{bg_key} ({palette[bg_key]}): {ratio:.2f}:1 < {min_ratio:.1f}:1"
                )
    stats["contrast_pairs_checked"] = checked


def check_css_layers(src_dir, stage, errors, warnings, stats):
    css_dir = os.path.join(src_dir, "css")
    if not os.path.isdir(css_dir):
        errors.append("Missing css/ directory.")
        return

    strict_files = ["02-motion.css", "03-components.css", "04-layout.css", "05-patterns.css"]
    if stage == "components":
        strict_files = ["02-motion.css", "03-components.css"]

    for fname in ["01-tokens.css"] + strict_files:
        fpath = os.path.join(css_dir, fname)
        if not os.path.isfile(fpath):
            continue
        raw_all = open(fpath, "r", encoding="utf-8").read()
        clean_all = CSS_COMMENT_RE.sub("", raw_all)
        for lineno, line in enumerate(clean_all.splitlines(), start=1):
            if GRADIENT_RE.search(line):
                errors.append(
                    f"Forbidden CSS gradient (frozen M3E solid-tonal contract) -> css/{fname}:{lineno}: {line.strip()[:80]}"
                )

    for fname in strict_files:
        fpath = os.path.join(css_dir, fname)
        if not os.path.isfile(fpath):
            if stage == "all":
                errors.append(f"Missing expected CSS layer: css/{fname}")
            continue
        raw = open(fpath, "r", encoding="utf-8").read()
        clean = CSS_COMMENT_RE.sub("", raw)
        for lineno, line in enumerate(clean.splitlines(), start=1):
            # Allow color-mix() with var(...) and transparent/currentColor, forbid raw hex/rgb/hsl
            if RAW_COLOR_RE.search(line):
                errors.append(
                    f"Hardcoded color literal outside 01-tokens.css -> css/{fname}:{lineno}: {line.strip()[:80]}"
                )
        if fname == "02-motion.css" and "prefers-reduced-motion" not in raw:
            errors.append("css/02-motion.css missing mandatory @media (prefers-reduced-motion: reduce) guard.")
    stats["css_layers_checked"] = len(strict_files)


def check_html_and_assets(src_dir, stage, errors, warnings, stats):
    html_files = sorted(f for f in os.listdir(src_dir) if f.endswith(".html"))
    if stage == "components":
        html_files = [f for f in html_files if f == "workshop.html"]

    if not html_files:
        errors.append(f"No HTML files found in {src_dir} for stage '{stage}'.")
        return

    for fname in html_files:
        fpath = os.path.join(src_dir, fname)
        raw = open(fpath, "r", encoding="utf-8").read()

        # Inline style audit
        for m in INLINE_STYLE_RE.finditer(raw):
            val = m.group(1).strip()
            # Allow only CSS custom property bindings like --delay: 1 or --pct: 60%
            if not re.fullmatch(r"(--[a-zA-Z0-9-]+\s*:\s*[^;]+;?\s*)+", val):
                errors.append(f"Inline style hack in {fname}: style=\"{val[:60]}\"")

        # Relative link & placeholder URL audit
        for m in LINK_ATTR_RE.finditer(raw):
            ref = m.group(1).strip()
            if "via.placeholder.com" in ref:
                errors.append(f"Dead placeholder URL in {fname}: {ref}")
            if ref.startswith(("http://", "https://", "mailto:", "#", "javascript:", "data:")):
                continue
            rel_target = ref.split("#", 1)[0].split("?", 1)[0]
            if rel_target:
                target_path = os.path.normpath(os.path.join(src_dir, rel_target))
                if not os.path.exists(target_path):
                    errors.append(f"Broken local reference in {fname}: {ref}")

        # Visible copy anti-hype check
        visible = TAG_STRIP_RE.sub(" ", raw).lower()
        for bw in BANNED_BUZZWORDS:
            if re.search(rf"\b{re.escape(bw)}\b", visible):
                errors.append(f"Banned marketing buzzword '{bw}' found in {fname}")

    stats["html_files_checked"] = len(html_files)


def check_english_and_hygiene(src_dir, errors, stats):
    scanned = 0
    locale_packs = 0
    for root, dirs, files in os.walk(src_dir):
        if "node_modules" in dirs:
            errors.append(f"Forbidden node_modules/ found inside {root}")
        for f in files:
            if f.endswith((".html", ".css", ".js", ".json", ".svg", ".md")):
                fp = os.path.join(root, f)
                rel = os.path.relpath(fp, src_dir).replace("\\", "/")
                # Authorized opt-in bilingual locale packs live strictly under src/i18n/zh-*.{js,json}
                if rel.startswith("i18n/zh-") and rel.endswith((".js", ".json")):
                    locale_packs += 1
                    continue
                txt = open(fp, "r", encoding="utf-8", errors="replace").read()
                scanned += 1
                if CJK_RE.search(txt):
                    errors.append(f"Non-English CJK character found outside src/i18n/ in {rel}")
    stats["files_scanned_english"] = scanned
    stats["authorized_locale_packs"] = locale_packs


def main():
    parser = argparse.ArgumentParser(description="M3E Web UI SDD Style & Contrast Linter")
    parser.add_argument("src_dir", help="Path to static site src directory")
    parser.add_argument("--stage", choices=["tokens", "components", "all"], default="all")
    parser.add_argument("--report", help="Optional JSON output report path")
    args = parser.parse_args()

    errors = []
    warnings = []
    stats = {"stage": args.stage, "src_dir": os.path.abspath(args.src_dir)}

    check_tokens(args.src_dir, errors, warnings, stats)
    if args.stage in ("components", "all"):
        check_css_layers(args.src_dir, args.stage, errors, warnings, stats)
        check_html_and_assets(args.src_dir, args.stage, errors, warnings, stats)
    check_english_and_hygiene(args.src_dir, errors, stats)

    report = {"passed": len(errors) == 0, "stats": stats, "errors": errors, "warnings": warnings}
    if args.report:
        os.makedirs(os.path.dirname(os.path.abspath(args.report)), exist_ok=True)
        with open(args.report, "w", encoding="utf-8") as rf:
            json.dump(report, rf, indent=2)

    for w in warnings:
        print(f"[WARN] {w}")
    for e in errors:
        print(f"[FAIL] {e}")

    if errors:
        print(f"[LINT FAILED] {len(errors)} error(s) found.")
        sys.exit(1)

    print(f"[LINT PASS] Stage '{args.stage}' clean ({stats}).")


if __name__ == "__main__":
    main()
