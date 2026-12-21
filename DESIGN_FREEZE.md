# HFX-Revived Website — Visual Baseline Freeze & Extensibility Charter (`M3E-v1.1-FLEX`)

- **Date**: 2026-12-21
- **Status**: **Style Foundation Frozen · Layout, Content & Visual Highlights Open for Evolution**
- **Gate 4 Acceptance**: **Deferred** until engineering stabilizes and Dev-Side Agent returns real parameter-sweep telemetry, logs, capability updates, and real build previews.

---

## 1. What IS Frozen (Visual DNA & Engineering Guardrails)

These baseline rules protect visual cohesion across future iterations without boxing in engineering content:

1. **Zero CSS Gradients & Zero Neon Glows**: Pure solid tone-based Material 3 Expressive surfaces (`surface` -> `surface-container-low/high/highest`, `primary-container`, etc.) and neutral elevation shadows only.
2. **Color Seeds & WCAG 2.1 AA Contrast**: Electric Cobalt / Cyan / MLO Violet seed roles with `62/62` Dark + Light pairs passing WCAG 2.1 AA (`lint_m3e.py --stage all`).
3. **Zero-Bundler Native Web & Readable Code**: Pure HTML5, layered CSS3 Custom Properties, SVG/Canvas, Vanilla ES6 JS (`0` `node_modules/`), intuitive structure with crisp one-line section comments.
4. **Default English + Isolated `EN / zh-CN` Bilingual Architecture**: Default render in English (`<html lang="en">`), Chinese locale packs isolated under `src/i18n/zh-*.js`.
5. **Evidence-Grounded Authenticity**: Never present unmeasured targets as verified benchmarks, and never fabricate raster screenshots.

---

## 2. What Is Explicitly NOT Locked (Open to Engineering Evolution)

Engineering work on HFX-Revived is actively evolving (post-Java-8 baseline upgrade, dual-bus `5GbE Wi-Fi` + `USB 3.2 Gen 1` diagnostics, emerging goals). Therefore, the following remain **intentionally flexible**:

- **Page Structure & Section Composition**: Existing 5 pages and current card arrangements are **not absolute**. New sections, dedicated subsystem deep-dives, parameter-sweep comparison views, or reorganized hero/product showcases may be added or reshaped whenever engineering introduces finer capabilities or extra goals.
- **Data Schema & Telemetry Scope**: `intake/EVALUATION_REPORT.json` and `scripts/sync_report.py` accept arbitrary extra scenarios (`scenarioSweeps`), newly discovered `engineeringGoals`, fine-grained capability entries, extra preview media, and `recommendedPageUpdates` from the Dev-Side Agent.
- **Visual Highlights Roadmap (Planned Upgrade)**: Visual anchors and expressive Pattern-level animations remain open backlog items tracked in [VISUAL_HIGHLIGHTS_BACKLOG.md](./VISUAL_HIGHLIGHTS_BACKLOG.md) to elevate product distinction once real capabilities and previews settle.
