# Parameter & Scenario Exploration Matrix (Flexible Reference — Not Rigid)

Use this matrix to design meaningful engineering probes before syncing data to the HFX-Revived website. Pick only the scenarios relevant to the current engineering milestone, and freely append new rows for newly introduced features or bottlenecks.

---

## 1. Physical Bus & Topology Variables

| Dimension | Example Parameter Values | Why It Matters for Website & Simulator |
| :--- | :--- | :--- |
| **Wireless Backhaul Path** | `Wi-Fi 7 6 GHz (320 MHz) -> 5GbE NIC`, `10GbE + MLO (5 GHz 160 MHz + 6 GHz 320 MHz)` | Separates air-link limits (2x2 ~8.64 Gbps PHY -> ~700 MB/s) from PC NIC ceiling (`5GbE` ~585 MB/s vs `10GbE` ~1,150 MB/s) |
| **Mobile Client MIMO Class** | `2x2 Current Flagship`, `4x4 Future Mobile Client (17.29 Gbps MLO PHY)` | Evaluates when future 4x4 MLO air capacity (~1,360 MB/s) begins saturating a `10GbE` wired host NIC |
| **Direct USB Wired Path (Path B)** | `USB 3.2 Gen 1 (5 Gbps, ~450 MB/s)`, `USB 3.2 Gen 2 (10 Gbps, ~960 MB/s)`, `USB 3.2 Gen 2x2 / USB4 (20-40 Gbps, tablets & vendor-planned mobile)` | Strictly independent from the wireless-to-NIC bus (Path A); always log Path A (Wireless -> NIC) and Path B (Direct USB) separately without conflating speeds |
| **USB Transport Mode** | `rndis0`, `CDC-NCM`, `USB ADB`, `rndis0 + ADB combined` | Quantifies wired transport gap and validates slow-rail isolation behavior |
| **Mobile OS / Driver Context** | `ColorOS build X`, `Stock AOSP`, `Kernel/UDC negotiated speed`, `Root/Non-Root` | Verifies whether `~110 MB/s rndis0` + `~20 MB/s ADB` is ColorOS OS-level throttling vs driver/protocol |

---

## 2. Workload & Scheduling Parameter Sweeps

| Sweep Axis | Suggested Test Points | Key Outputs to Log |
| :--- | :--- | :--- |
| **Dataset Profile** | `1 x 4.8 GB uncompressible random`, `12,000 x 128 KB small files`, `Mixed media folder` | Sustained MB/s, peak MB/s, tail-chunk latency, file-handle churn |
| **Parallel Streams / Concurrency** | `1`, `2`, `4`, `8` streams per rail | Optimal concurrency knee and CPU/memory footprint |
| **Chunk / Frame Size** | `64 KB`, `256 KB`, `1 MB`, `4 MB` | Wire framing efficiency and syscall/copy overhead |
| **Slow-Rail Policy (`L4`)** | `No guard (baseline)` vs `Slow-rail floor (< 35 MB/s quarantine)` vs `Work-stealing` | Proof of whether isolating a `20 MB/s` ADB rail improves total completion time |

---

## 3. Reliability, Lifecycle & Integrity Probes

| Probe Scenario | What to Capture (Sanitized Logs) | Website Evidence Value |
| :--- | :--- | :--- |
| **Bounded Shutdown (`L3`)** | Cancel mid-transfer / close host shell -> `elapsedMs`, `openHandles`, `orphanWorkers`, exit code | Proves clean-slate lifecycle upgrade solved zombie-worker debt |
| **Mid-Transfer Rail Drop** | Unplug USB cable or toggle Wi-Fi during transfer -> survival & reroute time | Great candidate for a future Pattern Motion visualization (`PM-02`) |
| **Atomic Publish & Checksum (`L6`)** | Multi-GB dataset byte count, SHA-256 parity match, crash/abort leaves zero corrupt target file | Verifies end-to-end data safety claims |

---

## 4. Open-Ended Engineering Goals & UX Capture Prompts (Unconstrained)

Record anything that does **not** fit the tables above:
- **New Engineering Objectives**: e.g., new native core language/runtime breakthroughs, zero-copy I/O paths, protocol vNext framing wins, proxy/TUN bypass, resume/journal recovery.
- **Finer-Grained Capabilities**: sub-features worth dedicated interactive cards, callouts, or a new website page.
- **Real Product Media**: desktop/Android dark & light screenshots, short interaction clips/GIF/WebP flows, or UX shell feedback that should replace or enrich current interactive concepts.
