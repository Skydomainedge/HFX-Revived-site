# Visual Highlights & Motion Craft Backlog (`HFX-Revived` Website)

> Tracks planned high-craft Material 3 Expressive upgrades to elevate product memorability and clarity **without** breaking the frozen solid-tonal, zero-gradient, anti-dashboard Material DNA or locking out emerging engineering goals.

---

## 1. Visual Anchors (Signature Focal Points)

Goal: Give every major page one unmistakable, calm, product-first focal anchor so visitors remember HFX-Revived immediately instead of seeing generic symmetrical cards.

- [ ] **VA-01 — Signature Dual-Bus Topology Hero Anchor (`index.html`)**:
  - Upgrade the Hero product window with a crisp, scannable M3 Expressive geometric emblem / visual anchor showing the two independent physical buses (`Wi-Fi 7 6 GHz -> 5GbE/10GbE NIC` and `Direct USB 3.2 Gen 1/Gen 2`) converging into one atomic storage sink, framed with bold solid-tonal M3 Expressive shape geometry (e.g., soft squircle / pill-split anchor card, zero gradients).
- [ ] **VA-02 — Real Build Product Frame Anchor (`index.html` & `simulator.html`)**:
  - Once real desktop / Android screenshots arrive in `src/assets/previews/`, design a clean Material 3 device/window frame anchor (inspired by LocalSend / Pixel product pages) pairing Light/Dark build captures with subtle commit provenance tags.
- [ ] **VA-03 — Layer Fault-Boundary Anchor Diagram (`architecture.html`)**:
  - Upgrade the `L1-L6` selector into a visual architectural spine with an explicit directional data/control flow rail (Control plane `L1 -> L2 -> L3` vs Dual-Bus Data plane `L4 -> L5` + Atomic Storage `L6`), keeping plenty of open whitespace.
- [ ] **VA-04 — Parameter Sweep Comparison Anchor (`roadmap.html` or dedicated Benchmark view)**:
  - Add a clean visual comparison anchor for multi-parameter sweeps (e.g., stream count, chunk size, small-file vs large-stream, USB driver / OS comparison) once Dev-Side Agent supplies `scenarioSweeps[]`.

---

## 2. Pattern-Level Motion & Micro-Interaction Choreography

Goal: Use purposeful Material 3 Expressive motion patterns (all strictly guarded by `@media (prefers-reduced-motion: reduce)`) to explain engineering behavior visually rather than decorating passively.

- [ ] **PM-01 — M3E Shape-Morphing Rail & Status Indicators**:
  - Apply true Material 3 Expressive shape morphing (e.g., pill <-> rounded-squircle / scalloped polygon SVG clip morph via spatial springs) when a rail transitions between `active`, `throttled`, and `quarantined`.
- [ ] **PM-02 — Slow-Rail Reroute Choreography (`hero-visualizer.js` & `simulator.js`)**:
  - Animate a clear visual cause-and-effect transition when L4 Slow-Rail Guard flips ON: packets visually drain off the throttled `20 MB/s` ADB lane and smoothly merge into the fast Wi-Fi 7 / USB NIC lanes with a spring-eased utilization shift.
- [ ] **PM-03 — Container-Transform Style Tab & Inspector Transitions**:
  - Choreograph panel switches across the L1–L6 layer explorer, IPC inspector, 4-step flow stepper, and v5 shell tabs using crisp opacity-crossfade (`effects` spring) paired with subtle directional spatial nudge (`spatial` spring, 8–12px max).
- [ ] **PM-04 — Tactile Segmented Indicator Sliding Pill**:
  - Upgrade `.m3-segmented` and topbar active nav pill with a smoothly gliding tonal active indicator driven by `--md-sys-motion-spring-fast-spatial`, replacing abrupt background swaps.
- [ ] **PM-05 — Scroll-Paced Reading Anchors (Optional Restraint)**:
  - Add subtle active-section indicator sync on long pages (`architecture.html`, `roadmap.html`, `workshop.html`) without sticky-header clutter or heavy scroll hijacking.

---

## 3. Adaptive Layout & Content Expansion Hooks (Non-Locked)

Goal: Ensure newly discovered engineering objectives or finer capabilities can be showcased cleanly without forcing them into rigid existing slots.

- [ ] **EX-01 — Dynamic Engineering Goals & Sub-Capabilities Band**:
  - Auto-render `engineeringGoals[]` and nested capability tags from `EVALUATION_REPORT.json` when populated, supporting optional new detail cards or dedicated pages (e.g., `benchmarks.html` or `protocol.html`) if engineering scope expands.
- [ ] **EX-02 — Interactive Parameter Sweep Explorer**:
  - When Dev-Side Agent returns multi-run `scenarioSweeps[]`, mount an interactive parameter axis selector (e.g., `Dataset Size` / `Stream Count` / `OS & Driver Mode`) so visitors explore real curves instead of static single-point averages.
- [ ] **EX-03 — Expandable Evidence & Raw Log Inspection Drawer**:
  - Let visitors inspect full sanitized benchmark / lifecycle / checksum logs in an accessible `.m3-sheet` drawer directly from any metric card without crowding the main product layout.
