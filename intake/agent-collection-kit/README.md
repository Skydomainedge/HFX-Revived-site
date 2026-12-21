# HFX-Revived Dev-Agent Delivery & Telemetry Collection Kit

This folder provides a **non-prescriptive, extensible handoff kit** for the engineering Dev-Side Agent working on [`HFX-Revived`](https://github.com/Skydomainedge/HFX-Revived) to collect authentic parameter-scenario measurements, runtime logs, emerging engineering capabilities, and real UI captures for the product showcase website.

## Core Principle: Guide Without Locking Down

- **Do NOT force engineering reality into fixed website templates.** If the engine upgrade introduces new objectives, finer subsystem capabilities, new transport modes, or unexpected findings, record them freely under `engineeringGoals`, `scenarioSweeps`, `recommendedPageUpdates`, or custom fields.
- **Website layout and page content are NOT frozen.** Only the Material 3 Expressive visual DNA (solid tonal surfaces, zero gradients, WCAG AA, bilingual `EN / 中文`, truthful evidence) is frozen in `../../DESIGN_FREEZE.md`.

## Files in This Kit

| File | Purpose |
| :--- | :--- |
| [DEV_AGENT_COLLECTION_PROMPT.md](./DEV_AGENT_COLLECTION_PROMPT.md) | Copy-paste reference prompt instructing the Dev-Side Agent how to design parameter-scenario probes, gather authentic logs/screenshots, and propose website updates without rigid constraints |
| [SCENARIO_PARAMETER_MATRIX.md](./SCENARIO_PARAMETER_MATRIX.md) | Open worksheet of recommended parameter dimensions (dual-bus topology, OS throttling attribution, dataset shapes, lifecycle/recovery checks) plus open slots for emergent engineering goals |
| [DELIVERY_PACKET_TEMPLATE.json](./DELIVERY_PACKET_TEMPLATE.json) | Extensible JSON delivery packet example (`additionalProperties: true`) supporting arbitrary extra scenarios, goals, logs, media assets, and layout/content recommendations |
| [../EVALUATION_REPORT.json](../EVALUATION_REPORT.json) | Active website intake source read by `../../scripts/sync_report.py` |
| [../DEV_AGENT_EVALUATION_REPORT.md](../DEV_AGENT_EVALUATION_REPORT.md) | Quick reference field mapping for syncing verified data into the live website |

## Typical Handoff Flow

1. Give the Dev-Side Agent [DEV_AGENT_COLLECTION_PROMPT.md](./DEV_AGENT_COLLECTION_PROMPT.md) and [SCENARIO_PARAMETER_MATRIX.md](./SCENARIO_PARAMETER_MATRIX.md) during or after a real engineering milestone.
2. Dev-Side Agent returns a filled delivery packet (based on [DELIVERY_PACKET_TEMPLATE.json](./DELIVERY_PACKET_TEMPLATE.json)), sanitized log excerpts, and any real desktop/Android captures into `src/assets/previews/`.
3. Merge verified findings into `intake/EVALUATION_REPORT.json`, run `python scripts/sync_report.py`, and evolve website layout, visual anchors, and pattern animations (`VISUAL_HIGHLIGHTS_BACKLOG.md`) as needed to accurately present any newly added capabilities.
