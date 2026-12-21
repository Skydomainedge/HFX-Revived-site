// Architecture page: interactive L1-L6 layer inspector & Local IPC contract browser (bilingual)

function initLayerExplorer() {
  const buttons = document.querySelectorAll("[data-layer-id]");
  if (!buttons.length || !window.HFX_DATA) return;

  const tagEl = document.getElementById("layerDetailTag");
  const titleEl = document.getElementById("layerDetailTitle");
  const roleEl = document.getElementById("layerDetailRole");
  const ownsEl = document.getElementById("layerDetailOwns");
  const boundaryEl = document.getElementById("layerDetailBoundary");
  const rationaleEl = document.getElementById("layerDetailRationale");
  const invariantEl = document.getElementById("layerDetailInvariant");
  let activeId = "L4";

  function selectLayer(id, animate = false) {
    activeId = id;
    const layer = window.HFX_DATA.layers.find((item) => item.id === id) || window.HFX_DATA.layers[0];
    const i18n = window.HFX_I18N;
    const t = (field, fallback) => (i18n ? i18n.t(`layer.${layer.id}.${field}`, fallback) : fallback);

    buttons.forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.layerId === layer.id));
    });
    if (tagEl) tagEl.textContent = layer.id;
    if (titleEl) titleEl.textContent = t("name", layer.name);
    if (roleEl) roleEl.textContent = t("role", layer.role);
    if (ownsEl) ownsEl.textContent = t("owns", layer.owns);
    if (boundaryEl) boundaryEl.textContent = t("boundary", layer.boundary);
    if (rationaleEl) rationaleEl.textContent = t("rationale", layer.rationale);
    if (invariantEl) invariantEl.textContent = t("invariant", layer.invariant);

    if (animate && titleEl && titleEl.closest(".m3-card")) {
      const card = titleEl.closest(".m3-card");
      card.classList.remove("m3-panel-enter");
      void card.offsetWidth;
      card.classList.add("m3-panel-enter");
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => selectLayer(btn.dataset.layerId, true));
  });
  window.addEventListener("hfx:langchange", () => selectLayer(activeId, false));
  selectLayer("L4", false);
}

function initIpcInspector() {
  const kindButtons = document.querySelectorAll("[data-ipc-kind]");
  const listHost = document.getElementById("ipcItemList");
  const labelEl = document.getElementById("ipcCodeLabel");
  const summaryEl = document.getElementById("ipcItemSummary");
  const codeEl = document.getElementById("ipcCodeBody");
  if (!kindButtons.length || !listHost || !window.HFX_DATA) return;

  let currentKind = "events";
  let currentItem = null;

  function renderItem(item) {
    currentItem = item;
    const i18n = window.HFX_I18N;
    if (labelEl) labelEl.textContent = `NDJSON · ${item.name}`;
    if (summaryEl) summaryEl.textContent = i18n ? i18n.t(`ipc.${item.name}`, item.summary) : item.summary;
    if (codeEl) codeEl.textContent = item.payload;
  }

  function renderKind(kind) {
    currentKind = kind === "commands" ? "commands" : "events";
    kindButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.ipcKind === currentKind));
    });

    const items = window.HFX_DATA.ipcCatalog[currentKind] || [];
    listHost.innerHTML = "";
    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "m3-chip m3-chip--filter m3-mono";
      btn.textContent = item.name;
      btn.setAttribute("aria-pressed", String(idx === 0));
      btn.addEventListener("click", () => {
        listHost.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        renderItem(item);
      });
      listHost.appendChild(btn);
    });

    if (items.length > 0) renderItem(items[0]);
  }

  kindButtons.forEach((btn) => {
    btn.addEventListener("click", () => renderKind(btn.dataset.ipcKind));
  });
  window.addEventListener("hfx:langchange", () => {
    if (currentItem) renderItem(currentItem);
  });
  renderKind("events");
}

document.addEventListener("DOMContentLoaded", () => {
  initLayerExplorer();
  initIpcInspector();
});
