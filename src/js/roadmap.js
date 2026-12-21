// Roadmap & Evaluation page: dynamic report table, feature matrix, logs, previews & commands

const ROADMAP_COMMANDS = {
  sync: {
    label: "Python · Sync Dev-Agent Evaluation Report into Website",
    code: `# 1. Fill intake/EVALUATION_REPORT.json (and drop PNGs into src/assets/previews/)
# 2. Validate rail math & preview assets, then regenerate site data modules:
python scripts/sync_report.py`
  },
  preview: {
    label: "PowerShell / Shell · Local Static Site Preview",
    code: `# Serve static files locally (no build step)
python -m http.server 4173 --directory src

# Open in browser:
# http://127.0.0.1:4173/index.html`
  },
  lint: {
    label: "Python · Frozen M3E Style, Zero-Gradient & Contrast Linter",
    code: `# Verify WCAG 2.1 AA contrast, zero gradients, and valid relative links
python scripts/lint_m3e.py --stage all src`
  }
};

function statusChipClass(status) {
  if (status === "verified" || status === "measured_verified" || status === "verified_log") return "m3-chip--ok";
  if (status === "in_progress" || status === "measured_provisional" || status === "provisional_sample") return "m3-chip--usb";
  if (status === "measured_anomalous") return "m3-chip--warn";
  return "m3-chip--assist";
}

function statusLabelText(status) {
  const i18n = window.HFX_I18N;
  const fallbackMap = {
    verified: "Verified",
    in_progress: "In Progress",
    planned: "Planned",
    deprecated: "Deprecated",
    measured_verified: "Measured Verified",
    measured_provisional: "Provisional",
    measured_anomalous: "Anomalous",
    target_unverified: "Target",
    verified_log: "Verified Log",
    provisional_sample: "Provisional Sample",
    pending_dev_agent: "Pending Dev Agent"
  };
  return i18n ? i18n.t(`status.${status}`, fallbackMap[status] || status) : (fallbackMap[status] || status);
}

function renderDynamicReportSections() {
  if (!window.HFX_DATA) return;
  const isZh = window.HFX_I18N && window.HFX_I18N.isZh();
  const zhReport = isZh ? window.HFX_ZH_REPORT : null;

  // 1. Dynamic Benchmark Rows
  const benchBody = document.getElementById("roadmapBenchBody");
  if (benchBody) {
    benchBody.innerHTML = "";
    Object.values(window.HFX_DATA.benchmarks).forEach((item) => {
      const zhB = zhReport && zhReport.benchmarks ? zhReport.benchmarks[item.id] : null;
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong class="m3-title-small">${zhB ? zhB.label : item.label}</strong></td>
        <td class="m3-mono"><strong>${item.totalMBps.toFixed(1)} MB/s</strong></td>
        <td><span class="m3-chip m3-chip--telemetry ${statusChipClass(item.status)}">${zhB ? zhB.badge : item.badge}</span></td>
        <td class="m3-body-small m3-muted">${zhB ? zhB.summary : item.summary}</td>
      `;
      benchBody.appendChild(tr);
    });
  }

  // 2. Dynamic Features Matrix
  const featGrid = document.getElementById("roadmapFeatureGrid");
  if (featGrid && window.HFX_DATA.dynamicFeatures) {
    featGrid.innerHTML = "";
    window.HFX_DATA.dynamicFeatures.forEach((feat) => {
      const zhF = zhReport && zhReport.dynamicFeatures ? zhReport.dynamicFeatures[feat.id] : null;
      const card = document.createElement("article");
      card.className = "m3-card";
      card.innerHTML = `
        <div class="m3-cluster m3-cluster--between">
          <span class="m3-chip m3-chip--telemetry m3-chip--assist">${feat.id} · ${feat.layer}</span>
          <span class="m3-chip m3-chip--telemetry ${statusChipClass(feat.status)}">${statusLabelText(feat.status)}</span>
        </div>
        <h3 class="m3-title-large">${zhF ? zhF.title : feat.title}</h3>
        <p class="m3-body-small m3-muted">${zhF ? zhF.detail : feat.detail}</p>
        <p class="m3-body-small m3-mono m3-muted">Evidence: ${feat.evidenceRef}</p>
      `;
      featGrid.appendChild(card);
    });
  }

  // 3. Diagnostic Logs & Real Preview Asset Slots
  const logList = document.getElementById("roadmapLogList");
  if (logList && window.HFX_DATA.diagnosticLogs) {
    logList.innerHTML = "";
    window.HFX_DATA.diagnosticLogs.forEach((log) => {
      const zhL = zhReport && zhReport.diagnosticLogs ? zhReport.diagnosticLogs[log.id] : null;
      const card = document.createElement("article");
      card.className = "hfx-log-card";
      card.innerHTML = `
        <div class="m3-cluster m3-cluster--between">
          <span class="m3-title-small">${log.id} · ${zhL ? zhL.title : log.title}</span>
          <span class="m3-chip m3-chip--telemetry ${statusChipClass(log.status)}">${statusLabelText(log.status)}</span>
        </div>
        <pre class="hfx-log-excerpt"><code>${log.excerpt}</code></pre>
        <span class="m3-body-small m3-mono m3-muted">Commit: ${log.commitSha} · Date: ${log.timestamp}</span>
      `;
      logList.appendChild(card);
    });
  }

  const previewHost = document.getElementById("roadmapPreviewSlots");
  if (previewHost && window.HFX_DATA.previewAssets) {
    previewHost.innerHTML = "";
    Object.entries(window.HFX_DATA.previewAssets).forEach(([slot, asset]) => {
      const zhP = zhReport && zhReport.previewAssets ? zhReport.previewAssets[slot] : null;
      const caption = zhP ? zhP.caption : asset.caption;
      const isReal = asset.kind === "real_screenshot" && asset.path;
      const card = document.createElement("article");
      card.className = "m3-card";
      card.innerHTML = `
        <div class="m3-cluster m3-cluster--between">
          <span class="m3-title-medium m3-mono">${slot}</span>
          <span class="m3-chip m3-chip--telemetry ${isReal ? "m3-chip--ok" : "m3-chip--warn"}">${isReal ? "real_screenshot" : "interactive_concept"}</span>
        </div>
        ${isReal ? `<img class="hfx-preview-img" src="${asset.path}" alt="${caption}">` : ""}
        <p class="m3-body-small m3-muted">${caption}</p>
        <span class="m3-body-small m3-mono m3-muted">Commit: ${asset.commitSha}</span>
      `;
      previewHost.appendChild(card);
    });
  }
}

function initCommandTabs() {
  const tabs = document.querySelectorAll("[data-cmd-tab]");
  const labelEl = document.getElementById("roadmapCmdLabel");
  const bodyEl = document.getElementById("roadmapCmdBody");
  if (!tabs.length || !bodyEl) return;

  function selectTab(key) {
    const item = ROADMAP_COMMANDS[key] || ROADMAP_COMMANDS.sync;
    tabs.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.cmdTab === key));
    });
    if (labelEl) labelEl.textContent = item.label;
    bodyEl.textContent = item.code;
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => selectTab(btn.dataset.cmdTab));
  });
  selectTab("sync");
}

document.addEventListener("DOMContentLoaded", () => {
  initCommandTabs();
  renderDynamicReportSections();
  window.addEventListener("hfx:langchange", renderDynamicReportSections);
});
