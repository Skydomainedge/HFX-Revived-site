# HFX-Revived Site

Product preview, layered architecture explorer, and interactive dual-bus throughput simulator for **[HFX-Revived](https://github.com/Skydomainedge/HFX-Revived)** — built with **zero-bundler native HTML5, CSS3, and ES6 JavaScript** on **Google Material 3 Expressive (M3E)**.

- **Live Preview (GitHub Pages)**: <https://skydomainedge.github.io/hfx-revived-site/>
- **Main Engineering Repository**: <https://github.com/Skydomainedge/HFX-Revived>

## Highlights

- **Pure Solid-Tonal Material 3 Expressive UI**: Zero CSS gradients, zero neon glow rims, 5-level tonal surface containers, Dark & Light themes passing **62/62 WCAG 2.1 AA** contrast checks, gliding spring pill indicators, and full `prefers-reduced-motion` support.
- **Bilingual (`EN / 中文`) with Zero-Flash Lifecycle**: Pre-paint `boot.js` + synchronous `defer` locale hydration eliminate dark-to-light and English-to-Chinese flicker across multi-page navigation.
- **Interactive Dual-Bus Throughput Simulator (`simulator.html`)**:
  - Strictly separates **Path A (Wireless → PC 5GbE / 10GbE NIC: Wi-Fi 7 6 GHz 320 MHz + MLO 5 GHz 160 MHz, 2×2 / 4×4 MIMO)** from **Path B (Direct Wired USB: USB 3.2 Gen 1 / Gen 2 / USB4 phone & tablet tiers)**.
  - Includes a **20 GB IDM-style dynamic range-splitting progress bar** (randomized uneven breakpoints + mid-flight range halving) and a **discrete spaced packet-capsule Canvas chart**.
- **Data-Driven Evaluation Intake (`intake/` + `scripts/sync_report.py`)**: Keeps site benchmarks, feature readiness, diagnostic logs, and real UI screenshot slots synchronized with verified engineering runs rather than fabricated claims.

## Honest Baseline Scope

HFX-Revived is undergoing a clean-slate architectural baseline upgrade to move beyond legacy Java 8 performance bottlenecks and cross-version maintenance debt:

- **Path A (Wireless → PC 5GbE NIC)**: `383.0 MB/s` solo (`~381.2 MB/s` in 3-rail mode) — still below the 5GbE NIC ceiling.
- **Path B (Direct USB 3.2 Gen 1, 5 Gbps)**: `rndis0` virtual NIC carries `~110.0 MB/s` while `USB ADB` is suppressed to `~20.0 MB/s` (`~130.0 MB/s` combined, suspected ColorOS OS-level throttling) — far below USB 3.2 Gen 1 capacity.
- **Combined Provisional Observation**: `511.2 MB/s` across both unsaturated physical buses; 10GbE MLO (`2×2` / `4×4`) and USB Gen 2 / USB4 presets are clearly labeled as theoretical projections.

## Repository Layout

```text
.
├── .github/workflows/pages.yml   # Automated M3E lint + GitHub Pages deployment (publishes src/)
├── DESIGN_FREEZE.md              # Frozen visual DNA (open/extensible layout & content)
├── VISUAL_HIGHLIGHTS_BACKLOG.md  # Planned visual anchors & M3E pattern motion backlog
├── intake/                       # Dev-Agent evaluation report schema & collection kit
├── scripts/
│   ├── lint_m3e.py               # WCAG AA contrast, zero-gradient, token & link linter
│   └── sync_report.py            # Syncs intake/EVALUATION_REPORT.json -> src/js/hfx-data.js
└── src/                          # Deployable zero-bundler static site root
    ├── index.html                # Overview & live multi-rail lane canvas
    ├── architecture.html         # L1-L6 layered baseline & NDJSON IPC explorer
    ├── simulator.html            # Dual-bus simulator, 20 GB IDM chunk bar & v5 shell concept
    ├── roadmap.html              # Evaluation table, dynamic features, logs & preview slots
    ├── workshop.html             # M3E color roles, typography, motion & component workbench
    ├── css/                      # Layered stylesheets (01-tokens through 05-patterns)
    ├── i18n/                     # Isolated Simplified Chinese locale packs
    └── js/                       # Modular zero-dependency ES6 scripts
```

## Local Development & Verification

Serve `src/` with any static HTTP server (zero `npm install` or bundler required):

```bash
python -m http.server 4173 --directory src
# Open http://127.0.0.1:4173/
```

Run the M3E visual/token/WCAG AA linter or sync an updated engineering report:

```bash
python scripts/lint_m3e.py --stage all src
python scripts/sync_report.py
```

## Author, Upstream Credit & License

- **Maintainer**: [`Skydomainedge`](https://github.com/Skydomainedge)
- **Upstream Attribution**: Conceptually derived from [`weixiansen574/HybridFileXfer`](https://github.com/weixiansen574/HybridFileXfer) (`v3.0.0-beta`, baseline commit `14e75ab`)
- **License**: GNU General Public License v3.0 (GPL-3.0). See [LICENSE](./LICENSE).
