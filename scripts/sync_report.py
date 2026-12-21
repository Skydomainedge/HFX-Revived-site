#!/usr/bin/env python3
"""
Validates intake/EVALUATION_REPORT.json and compiles canonical website data
modules (src/js/hfx-data.js in English + src/i18n/zh-report-overlay.js in Chinese)
so Dev-Side Agents update live site telemetry, dynamic features, logs, and
preview screenshots from one validated source without editing HTML.
"""

import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPORT_PATH = os.path.join(ROOT, "intake", "EVALUATION_REPORT.json")
SRC_DIR = os.path.join(ROOT, "src")
DATA_JS_PATH = os.path.join(SRC_DIR, "js", "hfx-data.js")
ZH_OVERLAY_PATH = os.path.join(SRC_DIR, "i18n", "zh-report-overlay.js")

ALLOWED_DATA_STATUS = {"provisional_iterating", "rc_verified", "release_verified"}
ALLOWED_BENCH_STATUS = {"measured_verified", "measured_provisional", "measured_anomalous", "target_unverified", "untested"}
ALLOWED_FEAT_STATUS = {"verified", "in_progress", "planned", "experimental", "deprecated"}
ALLOWED_LOG_STATUS = {"verified_log", "provisional_sample", "pending_dev_agent"}
ALLOWED_PREVIEW_KIND = {"interactive_concept", "real_screenshot", "video_clip"}


def validate_report(report):
    errors = []
    warnings = []
    if report.get("dataStatus") not in ALLOWED_DATA_STATUS:
        errors.append(f"Invalid dataStatus: {report.get('dataStatus')}")

    benchmarks = report.get("benchmarks", {})
    if not benchmarks:
        errors.append("benchmarks must include at least one scenario.")
    for key, item in benchmarks.items():
        if item.get("status") not in ALLOWED_BENCH_STATUS:
            errors.append(f"Invalid benchmark status for {key}: {item.get('status')}")
        rails = item.get("rails", [])
        rail_sum = sum(float(r.get("mbps", 0.0)) for r in rails)
        total = float(item.get("totalMBps", 0.0))
        if abs(rail_sum - total) > 1.5:
            warnings.append(
                f"Benchmark '{key}' rail sum ({rail_sum:.1f} MB/s) differs from totalMBps ({total:.1f} MB/s) — verify overhead or partial rail logging."
            )

    for feat in report.get("dynamicFeatures", []):
        if feat.get("status") not in ALLOWED_FEAT_STATUS:
            errors.append(f"Invalid feature status for {feat.get('id')}: {feat.get('status')}")

    for log in report.get("diagnosticLogs", []):
        if log.get("status") not in ALLOWED_LOG_STATUS:
            errors.append(f"Invalid log status for {log.get('id')}: {log.get('status')}")

    for slot, asset in report.get("previewAssets", {}).items():
        kind = asset.get("kind")
        if kind not in ALLOWED_PREVIEW_KIND:
            errors.append(f"Invalid preview kind for {slot}: {kind}")
        if kind in ("real_screenshot", "video_clip"):
            rel_path = asset.get("path", "").strip()
            if not rel_path:
                errors.append(f"Preview '{slot}' marked {kind} but path is empty.")
            else:
                abs_path = os.path.normpath(os.path.join(SRC_DIR, rel_path))
                if not os.path.isfile(abs_path):
                    errors.append(f"Preview '{slot}' file not found: src/{rel_path}")

    return errors, warnings


def build_en_manifest(report):
    benchmarks_en = {}
    for key, item in report["benchmarks"].items():
        benchmarks_en[key] = {
            "id": item["id"],
            "status": item["status"],
            "label": item["label"]["en"],
            "totalMBps": item["totalMBps"],
            "badge": item["badge"]["en"],
            "tone": item["tone"],
            "summary": item["summary"]["en"],
            "logRef": item["logRef"],
            "rails": item["rails"],
        }

    features_en = [
        {
            "id": f["id"],
            "layer": f["layer"],
            "status": f["status"],
            "title": f["title"]["en"],
            "detail": f["detail"]["en"],
            "evidenceRef": f["evidenceRef"],
        }
        for f in report["dynamicFeatures"]
    ]

    logs_en = [
        {
            "id": l["id"],
            "category": l["category"],
            "status": l["status"],
            "timestamp": l["timestamp"],
            "commitSha": l["commitSha"],
            "title": l["title"]["en"],
            "excerpt": l["excerpt"],
        }
        for l in report["diagnosticLogs"]
    ]

    previews_en = {
        slot: {
            "kind": a["kind"],
            "path": a["path"],
            "commitSha": a["commitSha"],
            "caption": a["caption"]["en"],
        }
        for slot, a in report["previewAssets"].items()
    }

    return {
        "dataStatus": report["dataStatus"],
        "statusLabel": report["statusLabel"]["en"],
        "buildMetadata": report["buildMetadata"],
        "benchmarks": benchmarks_en,
        "scenarioSweeps": report.get("scenarioSweeps", []),
        "engineeringGoals": report.get("engineeringGoals", []),
        "dynamicFeatures": features_en,
        "diagnosticLogs": logs_en,
        "previewAssets": previews_en,
        "recommendedPageUpdates": report.get("recommendedPageUpdates", []),
    }


def build_zh_overlay(report):
    return {
        "statusLabel": report["statusLabel"]["zh"],
        "benchmarks": {
            key: {
                "label": item["label"]["zh"],
                "badge": item["badge"]["zh"],
                "summary": item["summary"]["zh"],
            }
            for key, item in report["benchmarks"].items()
        },
        "dynamicFeatures": {
            f["id"]: {"title": f["title"]["zh"], "detail": f["detail"]["zh"]}
            for f in report["dynamicFeatures"]
        },
        "diagnosticLogs": {
            l["id"]: {"title": l["title"]["zh"]}
            for l in report["diagnosticLogs"]
        },
        "previewAssets": {
            slot: {"caption": a["caption"]["zh"]}
            for slot, a in report["previewAssets"].items()
        },
    }


STATIC_EN_ARCHITECTURE = {
    "flowSteps": [
        {
            "num": "01",
            "title": "Probe Physical Links",
            "chip": "L4 Rail Probe",
            "detail": "Inspect active Wi-Fi 7 6 GHz, wired USB virtual NIC (rndis0 / NCM), and ADB links separately before dispatching data.",
            "metric": "Wi-Fi 7 solo provisional baseline: 383.0 MB/s",
        },
        {
            "num": "02",
            "title": "Flag OS-Throttled Rails",
            "chip": "Slow-Rail Detection",
            "detail": "Spot suppressed rails early. In 3-rail runs at 511.2 MB/s, rndis0 carries ~110 MB/s while ADB falls to ~20 MB/s under suspected ColorOS limits.",
            "metric": "Quarantine threshold: < 35 MB/s slow rail",
        },
        {
            "num": "03",
            "title": "Enforce Bounded Lifecycle",
            "chip": "L3 Ownership",
            "detail": "One session arbiter owns worker lifecycles and shutdown budgets so canceling or closing a transfer leaves zero orphan threads or locked handles.",
            "metric": "Shutdown target: deterministic teardown",
        },
        {
            "num": "04",
            "title": "Commit Atomically",
            "chip": "L6 Integrity",
            "detail": "Write out-of-order multi-rail chunks safely, verify streaming checksums, and publish final filenames atomically only after full completion.",
            "metric": "Partial write exposure: zero",
        },
    ],
    "layers": [
        {
            "id": "L1",
            "name": "L1 · Client Shell",
            "role": "Thin presentation surface",
            "owns": "Window chrome, file browsing, transfer controls, and user preferences.",
            "boundary": "Zero direct socket I/O or storage writes; talks strictly through L2.",
            "rationale": "Decouples future desktop and mobile M3E UI shells from core engine iteration.",
            "invariant": "Closing or restarting the UI never corrupts an in-flight session.",
        },
        {
            "id": "L2",
            "name": "L2 · Versioned Local IPC",
            "role": "Structured command & event boundary",
            "owns": "Compact versioned NDJSON commands, throttled progress pushes, and explicit error codes.",
            "boundary": "Strict schema version check at handshake; no sprawling cross-version shims.",
            "rationale": "Replaces brittle legacy couplings accumulated across long version chains.",
            "invariant": "Every command yields a deterministic ack or structured fault code.",
        },
        {
            "id": "L3",
            "name": "L3 · Session & Lifecycle Arbiter",
            "role": "Single owner of session state",
            "owns": "Session transitions, cancellation signals, bounded teardown timers, and handle cleanup.",
            "boundary": "Authoritative settlement gate between L4 transport and L6 storage.",
            "rationale": "Directly fixes legacy cross-version lifecycle leaks where workers survived shutdown.",
            "invariant": "A session only reports success after L6 verification and resource release.",
        },
        {
            "id": "L4",
            "name": "L4 · Adaptive Multi-Rail Scheduler",
            "role": "Heterogeneous link dispatch & guard",
            "owns": "Per-rail throughput tracking, chunk allocation, slow-rail quarantine, and tail work-stealing.",
            "boundary": "Isolates OS-throttled wired rails (e.g. 20 MB/s ADB under ColorOS) from stalling fast Wi-Fi 7 6 GHz lanes.",
            "rationale": "Prevents slow rails from dragging down 383 MB/s+ wireless or high-speed wired links.",
            "invariant": "One degraded rail cannot block session completion.",
        },
        {
            "id": "L5",
            "name": "L5 · Framed Transport & Auth",
            "role": "High-throughput wire framing",
            "owns": "Explicit binary framing, flow control, short-read guards, and authenticated channels.",
            "boundary": "Language-agnostic protocol design freed from legacy Java 8 I/O ceilings.",
            "rationale": "Removes legacy runtime bottlenecks keeping 5GbE runs stuck at 511.2 MB/s.",
            "invariant": "No silent short reads or partial-frame truncation.",
        },
        {
            "id": "L6",
            "name": "L6 · Atomic Storage & Integrity",
            "role": "Safe disk writes & checksum commit",
            "owns": "Out-of-order block writes, bounded file-handle pool, streaming hash verification, and atomic rename.",
            "boundary": "Never exposes incomplete files under the final destination path.",
            "rationale": "Protects user files even if a cable disconnects or power drops mid-transfer.",
            "invariant": "Final file path appears only when byte count and hash match.",
        },
    ],
    "ipcCatalog": {
        "commands": [
            {
                "name": "session.snapshot",
                "summary": "Fetch current session state, active rails, and teardown readiness.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "method": "session.snapshot",\n  "params": { "includeRailMetrics": true }\n}',
            },
            {
                "name": "rails.configure",
                "summary": "Toggle active links and set the slow-rail quarantine threshold.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "id": 2,\n  "method": "rails.configure",\n  "params": {\n    "enableWifi6GHz": true,\n    "enableUsbNic": true,\n    "enableAdb": false,\n    "slowRailFloorMBps": 35.0\n  }\n}',
            },
            {
                "name": "transfer.begin",
                "summary": "Start an atomic multi-rail transfer with streaming integrity verification.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "id": 3,\n  "method": "transfer.begin",\n  "params": {\n    "dataset": "capture_4800mb.bin",\n    "verifyChecksum": true,\n    "atomicPublish": true\n  }\n}',
            },
            {
                "name": "engine.shutdown",
                "summary": "Request bounded-timeout teardown and confirm zero surviving workers.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "id": 4,\n  "method": "engine.shutdown",\n  "params": { "timeoutMs": 1500 }\n}',
            },
        ],
        "events": [
            {
                "name": "rail.telemetry",
                "summary": "Periodic snapshot reporting per-rail speeds and OS throttling hints.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "method": "rail.telemetry",\n  "params": {\n    "hostNic": "5GbE",\n    "aggregateMBps": 511.2,\n    "rails": [\n      { "id": "wifi7_6ghz", "mbps": 381.2, "state": "active" },\n      { "id": "rndis0", "mbps": 110.0, "state": "os_limited_suspect" },\n      { "id": "usb_adb", "mbps": 20.0, "state": "suppressed_slow_rail" }\n    ]\n  }\n}',
            },
            {
                "name": "rail.quarantined",
                "summary": "Emitted when L4 suspends a severely throttled rail to protect tail latency.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "method": "rail.quarantined",\n  "params": {\n    "railId": "usb_adb",\n    "observedMBps": 20.0,\n    "reason": "below_slow_rail_floor",\n    "reassignedTo": ["wifi7_6ghz", "rndis0"]\n  }\n}',
            },
            {
                "name": "lifecycle.quiesced",
                "summary": "Confirms all transport sockets and file handles closed within budget.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "method": "lifecycle.quiesced",\n  "params": {\n    "elapsedMs": 140,\n    "openHandles": 0,\n    "orphanWorkers": 0\n  }\n}',
            },
            {
                "name": "transfer.verified",
                "summary": "Final settlement event emitted only after atomic rename and hash check.",
                "payload": '{\n  "jsonrpc": "2.0",\n  "method": "transfer.verified",\n  "params": {\n    "bytesCommitted": 5033164800,\n    "checksumMatch": true,\n    "atomicPublish": "committed"\n  }\n}',
            },
        ],
    },
}


def main():
    with open(REPORT_PATH, "r", encoding="utf-8") as f:
        report = json.load(f)

    errors, warnings = validate_report(report)
    for w in warnings:
        print(f"[SYNC WARN] {w}")
    if errors:
        for e in errors:
            print(f"[SYNC FAIL] {e}")
        sys.exit(1)

    en_data = build_en_manifest(report)
    en_data.update(STATIC_EN_ARCHITECTURE)

    os.makedirs(os.path.dirname(DATA_JS_PATH), exist_ok=True)
    with open(DATA_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/sync_report.py from intake/EVALUATION_REPORT.json\n")
        f.write("// Edit intake/EVALUATION_REPORT.json and re-run sync_report.py instead of hand-editing.\n\n")
        f.write("window.HFX_DATA = ")
        json.dump(en_data, f, indent=2, ensure_ascii=True)
        f.write(";\n")

    zh_overlay = build_zh_overlay(report)
    os.makedirs(os.path.dirname(ZH_OVERLAY_PATH), exist_ok=True)
    with open(ZH_OVERLAY_PATH, "w", encoding="utf-8") as f:
        f.write("// Generated by scripts/sync_report.py from intake/EVALUATION_REPORT.json (zh-CN dynamic fields)\n\n")
        f.write("window.HFX_ZH_REPORT = ")
        json.dump(zh_overlay, f, indent=2, ensure_ascii=False)
        f.write(";\n")

    print(
        f"[SYNC OK] Validated {os.path.relpath(REPORT_PATH, ROOT)} "
        f"(status={report['dataStatus']}, features={len(report['dynamicFeatures'])}, "
        f"logs={len(report['diagnosticLogs'])}) -> generated hfx-data.js & zh-report-overlay.js"
    )


if __name__ == "__main__":
    main()
