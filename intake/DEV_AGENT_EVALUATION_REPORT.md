# Dev-Agent Evaluation & Telemetry Intake Report (`HFX-Revived` Website Sync)

> **Purpose**: Single alignment contract between the **HFX-Revived Engineering Dev Agent** and this **Frozen M3E Website** (`DESIGN_FREEZE.md`).
> Do **NOT** manually edit website HTML/CSS to change performance numbers, feature states, logs, or UI previews. Fill `intake/EVALUATION_REPORT.json`, place verified captures under `src/assets/previews/`, and run `python scripts/sync_report.py`.

---

## 1. Handoff Rules for Dev-Side Agent

1. **Zero Fabricated Metrics**: Only mark a benchmark `"measured_verified"` when backed by a real test run with commit SHA, hardware profile, and raw log excerpt. Keep unmeasured targets `"target_unverified"`.
2. **Exact Rail Arithmetic**: For every multi-rail scenario, `sum(rails[].mbps)` must match `totalMBps` within `±1.5 MB/s` (`sync_report.py` enforces this check automatically).
3. **Zero Fabricated Screenshots**: Keep `previewAssets.*.kind = "interactive_concept"` until real desktop/Android builds exist. Once real screenshots (PNG/WebP, Dark &/or Light) are placed under `src/assets/previews/`, switch `kind` to `"real_screenshot"` and fill `path` (e.g., `assets/previews/desktop-v5-dark.png`) plus `commitSha`.
4. **Bilingual Parity**: Every user-visible string in `EVALUATION_REPORT.json` carries both `"en"` and `"zh"` keys so the website's `EN / 中文` switcher updates automatically.
5. **Respect Design Freeze**: Never reintroduce CSS gradients, neon glows, or raw hex colors outside `src/css/01-tokens.css`.

---

## 2. Fillable Evaluation Checklist (Mirror into `intake/EVALUATION_REPORT.json`)

### A. Build & Test Rig Identity (`buildMetadata`)

| Field | Current Provisional Value | Dev-Agent Verified Value |
| :--- | :--- | :--- |
| `dataStatus` | `provisional_iterating` | `rc_verified` / `release_verified` |
| `reportDate` | `2026-12-21` | `YYYY-MM-DD` |
| `repoBranch` | `TBD_DEV_AGENT` | e.g., `feat/nextgen-core` |
| `commitSha` | `TBD_DEV_AGENT` | 7–40 char Git SHA |
| `runtimeStack` | `Next-Gen Upgrade (Replacing Legacy Java 8)` | Actual upgraded runtime/language baseline |
| `hostRig` | `Windows Workstation · 5GbE NIC (Wi-Fi backhaul) + USB 3.2 Gen 1 (wired)` | Exact NIC model, USB controller/cable gen, OS |
| `mobileDevice` | `Android Device · ColorOS (Wi-Fi 7 6 GHz + USB 3.2 Gen 1)` | Exact phone model, OS build, kernel/USB driver |

### B. Multi-Rail Performance Matrix (`benchmarks` — Two Independent Physical Paths)

> Physical topology note: **Only the Wi-Fi 7 6 GHz rail traverses the PC 5GbE NIC**; wired USB rails (`rndis0` + `ADB`) connect directly over **USB 3.2 Gen 1 (5 Gbps)**. Currently **neither** physical bus has reached its hardware bandwidth ceiling.

| Scenario Key | Current Provisional Breakdown | Status Enum | Required Log Proof (`logRef`) |
| :--- | :--- | :--- | :--- |
| `wifi7Solo` | **383.0 MB/s** (`Wi-Fi 7 6 GHz -> 5GbE NIC`, unsaturated) | `measured_provisional` -> `measured_verified` | Run log path + dataset size + SHA-256 check |
| `combined5g` | **511.2 MB/s** (`Wi-Fi 7 -> 5GbE: 381.2` + `USB 3.2 Gen 1 rndis0: 110.0` + `USB ADB: 20.0`; both buses unsaturated, suspected ColorOS wired cap) | `measured_anomalous` -> update after fix/retest | Per-rail telemetry log + ColorOS attribution note |
| `nextGenTarget` | **880.0 MB/s** projected (`Wi-Fi 7 -> 5GbE: 460.0` + `USB 3.2 Gen 1 NIC: 420.0`) | `target_unverified` -> `measured_verified` once proven | Dual-bus stress test log |

### C. Dynamic Feature Readiness Matrix (`dynamicFeatures`)

| Feature ID | Layer | Current Status | Dev-Agent Verification Evidence (`evidenceRef`) |
| :--- | :--- | :--- | :--- |
| `FEAT-01` | `L5` | `in_progress` | Post-Java-8 runtime benchmark & unit test command |
| `FEAT-02` | `L3` | `in_progress` | Teardown log showing `elapsedMs`, `openHandles=0`, `orphanWorkers=0` |
| `FEAT-03` | `L4` | `planned` | Slow-rail quarantine test log (e.g., isolating `< 35 MB/s` ADB) |
| `FEAT-04` | `L6` | `in_progress` | Out-of-order multi-GB transfer + atomic rename + SHA-256 pass log |
| `FEAT-05` | `L1-L2` | `planned` | Versioned L2 IPC contract test + real v5 desktop/mobile UI build |

### D. Sanitized Real Diagnostic Logs (`diagnosticLogs`)

Replace each placeholder excerpt in `EVALUATION_REPORT.json` with a concise, sanitized 1–3 line real log excerpt and flip `status` to `"verified_log"`:
- `LOG-01` (`throughput_5gbe`): Real per-rail goodput log from multi-rail run.
- `LOG-02` (`lifecycle_teardown`): Real L3 shutdown / zero-orphan verification log.
- `LOG-03` (`integrity_checksum`): Real L6 streaming SHA-256 + atomic commit log.

### E. Real App Preview Screenshots (`previewAssets` -> `src/assets/previews/`)

| Asset Slot | Target Path (under `src/`) | Current Kind | Capture Requirements |
| :--- | :--- | :--- | :--- |
| `desktopShell` | `assets/previews/desktop-v5-dark.png` | `interactive_concept` | Real running desktop app screenshot (clean window, no sensitive paths), 1280px–1920px wide |
| `androidShell` | `assets/previews/android-v5-dark.png` | `interactive_concept` | Real Android app capture (clean demo mode status bar), PNG/WebP |

---

## 3. Sync & Verification Workflow (Run After Filling JSON)

```powershell
# 1. Validate JSON + rail math + preview paths and regenerate src/js/hfx-data.js + src/i18n/zh-CN.js dynamic entries
python scripts/sync_report.py

# 2. Run frozen M3E style, zero-gradient, WCAG AA contrast & link integrity gate
python scripts/lint_m3e.py --stage all src

# 3. Preview both English and Chinese live
python -m http.server 4173 --directory src
```
