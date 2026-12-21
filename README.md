<div align="center">

# HFX-Revived Site

**Zero-Bundler Material 3 Expressive Product Preview, Layered Architecture Explorer & Multi-Rail Throughput Simulator**

[![Live Site](https://img.shields.io/badge/Live_Site-skydomainedge.github.io-0B57D0?style=flat-square&logo=githubpages&logoColor=white)](https://skydomainedge.github.io/HFX-Revived-site/)
[![Pages CI](https://img.shields.io/github/actions/workflow/status/Skydomainedge/HFX-Revived-site/pages.yml?branch=main&style=flat-square&label=Pages_CI&logo=githubactions&logoColor=white)](https://github.com/Skydomainedge/HFX-Revived-site/actions/workflows/pages.yml)
[![Stack](https://img.shields.io/badge/Stack-HTML5_%C2%B7_CSS3_%C2%B7_ES6-006875?style=flat-square)](./src)
[![Design](https://img.shields.io/badge/UI-Material_3_Expressive-5D32D6?style=flat-square)](./DESIGN_FREEZE.md)
[![WCAG AA](https://img.shields.io/badge/WCAG_2.1_AA-62%2F62_Pass-126B3A?style=flat-square)](./scripts/lint_m3e.py)
[![i18n](https://img.shields.io/badge/i18n-EN_%2F_%E4%B8%AD%E6%96%87-1A202C?style=flat-square)](./src/i18n)
[![License](https://img.shields.io/badge/License-GPL--3.0-232A38?style=flat-square)](./LICENSE)

**[Live Preview](https://skydomainedge.github.io/HFX-Revived-site/)** · **[Throughput Simulator](https://skydomainedge.github.io/HFX-Revived-site/simulator.html)** · **[L1–L6 Architecture](https://skydomainedge.github.io/HFX-Revived-site/architecture.html)** · **[Core Engine Repo](https://github.com/Skydomainedge/HFX-Revived)**

</div>

---

## Overview

Frontend showcase and interactive workbench for **[HFX-Revived](https://github.com/Skydomainedge/HFX-Revived)** — a clean-slate multi-rail local file transfer engine combining **Wi-Fi 7 (6 GHz / MLO)** and **high-speed wired USB** without legacy Java 8 bottlenecks.

Built in **zero-bundler native Web standards** (`0` build tools, `0` `node_modules/`): pure semantic HTML5, layered CSS3 Custom Properties, HiDPI HTML5 Canvas visualizers, and modular Vanilla ES6 JavaScript.

```text
  [ Live Site: https://skydomainedge.github.io/HFX-Revived-site/ ]
  ├── index.html         ── Product overview + crisp vector multi-rail lane preview
  ├── architecture.html  ── L1–L6 fault-boundary explorer + NDJSON local IPC browser
  ├── simulator.html     ── 5GbE/10GbE MLO + USB4 simulator, 20 GB IDM chunk bar & v5 shell
  ├── roadmap.html       ── Hardware observations, capability matrix & upgrade milestones
  └── workshop.html      ── Material 3 Expressive tonal tokens, motion springs & primitives
```

---

## Live Pages & Interactive Modules

| Route | Live URL | Key Capabilities |
| :--- | :--- | :--- |
| **Overview** | [`/`](https://skydomainedge.github.io/HFX-Revived-site/) | Razor-sharp vector multi-rail lane visualizer (zoom & mobile HiDPI ready), hardware observations, 4-step lifecycle flow |
| **Architecture** | [`/architecture.html`](https://skydomainedge.github.io/HFX-Revived-site/architecture.html) | Interactive `L1`–`L6` ownership explorer, versioned `NDJSON` JSON-RPC 2.0 IPC contract browser |
| **Simulator** | [`/simulator.html`](https://skydomainedge.github.io/HFX-Revived-site/simulator.html) | Wi-Fi 7 MLO (`2×2`/`4×4`, `5GbE`/`10GbE`) & USB (`Gen 1`/`Gen 2`/`USB4`), `240ms` discrete packet bar chart, **20 GB IDM dynamic range-splitting progress bar**, v5 M3E shell preview |
| **Roadmap** | [`/roadmap.html`](https://skydomainedge.github.io/HFX-Revived-site/roadmap.html) | Benchmark comparison table, data-driven capability readiness, sanitized field logs & four-phase plan |
| **Workshop** | [`/workshop.html`](https://skydomainedge.github.io/HFX-Revived-site/workshop.html) | Solid-tonal M3E surface hierarchy, typography scale, spatial vs. effects spring tester, full EN/ZH primitives |

---

## Current Field Observations (Baseline Snapshot)

| Scenario | Observed / Target | Status | Summary |
| :--- | :---: | :---: | :--- |
| **Wi-Fi 7 6 GHz Solo** | `383.0 MB/s` | `Observed` | Single `320 MHz` 6 GHz link with headroom remaining on `5GbE` |
| **3-Rail Combined** | `511.2 MB/s` | `Early Baseline` | Wi-Fi 7 (`~381.2`) + USB `rndis0` (`~110.0`) + throttled ADB (`~20.0`) |
| **Next-Gen Target** | `880+ MB/s` | `Target` | Post-Java-8 framing + L4 slow-rail isolation scaling toward wire ceilings |

---

## Design & Engineering Contract

- **Solid-Tonal M3E Surface System**: Zero CSS gradients, zero neon glow shadows, 5 tonal elevation containers, Dark & Light themes passing **62/62 WCAG 2.1 AA** pairs.
- **Zero-FOUC Multi-Page Lifecycle**: Synchronous pre-paint [`src/js/boot.js`](./src/js/boot.js) + `defer`-time [`src/js/i18n.js`](./src/js/i18n.js) eliminate theme and `EN / 中文` language flashes across navigation, paired with gliding M3E spring pill indicators.
- **Data-Driven Intake Pipeline**: Edit [`intake/EVALUATION_REPORT.json`](./intake/EVALUATION_REPORT.json) and run `python scripts/sync_report.py` to validate telemetry and regenerate site data modules automatically.

---

## Directory Structure

```text
.
├── .github/workflows/pages.yml   # CI lint gate + GitHub Pages deploy (publishes src/)
├── DESIGN_FREEZE.md              # Frozen M3E visual DNA (layout/content open to evolve)
├── VISUAL_HIGHLIGHTS_BACKLOG.md  # Planned visual anchors & M3E motion patterns
├── intake/                       # Benchmark report schema & Dev-Agent collection kit
├── scripts/
│   ├── lint_m3e.py               # WCAG AA contrast, zero-gradient, token & relative-link linter
│   └── sync_report.py            # Compiles intake/EVALUATION_REPORT.json -> src/js/hfx-data.js
└── src/                          # Deployable zero-bundler static site root
    ├── *.html                    # 5 semantic HTML5 pages
    ├── assets/svg/               # Vector brand mark
    ├── css/                      # 01-tokens -> 02-motion -> 03-components -> 04-layout -> 05-patterns
    ├── i18n/                     # Isolated zh-CN locale packs
    └── js/                       # boot, i18n, shell, hfx-data & per-page modules
```

---

## Quickstart & Verification

```bash
# 1. Serve locally (zero build step)
python -m http.server 4173 --directory src
# -> http://127.0.0.1:4173/

# 2. Run M3E token, zero-gradient, WCAG AA & link checks
python scripts/lint_m3e.py --stage all src

# 3. Sync updated engineering benchmarks into src/js/hfx-data.js
python scripts/sync_report.py
```

---

## Maintainer, Attribution & License

- **Maintainer**: [`Skydomainedge`](https://github.com/Skydomainedge)
- **Upstream Credit**: Conceptually derived from [`weixiansen574/HybridFileXfer`](https://github.com/weixiansen574/HybridFileXfer) (`v3.0.0-beta`, commit `14e75ab`)
- **License**: GNU General Public License v3.0 ([`LICENSE`](./LICENSE))

<!-- Topics: hfx-revived, material-3-expressive, zero-bundler, html5-canvas, wifi7, usb4, throughput-simulator, bilingual, github-pages -->
