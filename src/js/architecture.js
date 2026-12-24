// Architecture page: interactive L1-L6 layer inspector & Local IPC contract browser (bilingual)

// Official Google Material Symbols Rounded (wght500, opsz20, viewBox 0 -960 960 960)
const LAYER_ICON_PATHS = {
  L1: "M499.7-545.5Zm-41.5 361.63H129.37q-17.45 0-29.48-11.96-12.02-11.97-12.02-29.33t12.02-29.54q12.03-12.17 29.48-12.17H458.2q17.45 0 29.47 11.96 12.03 11.97 12.03 29.33t-12.03 29.54q-12.02 12.17-29.47 12.17Zm-239.81-131q-37.78 0-60.39-22.61t-22.61-60.39v-295.26q0-37.78 22.61-60.39t60.39-22.61h564.48q17.45 0 29.48 11.96 12.02 11.97 12.02 29.33t-12.02 29.54q-12.03 12.17-29.48 12.17H218.39v295.26H458.2q17.45 0 29.47 11.96 12.03 11.97 12.03 29.33t-12.03 29.54q-12.02 12.17-29.47 12.17H218.39Zm575.52 52.78v-280.82h-144v280.82h144Zm-159.84 78.22q-28.35 0-45.36-17.01-17.01-17.01-17.01-45.36V-559q0-28.59 17.01-45.36t45.36-16.77H810q28.59 0 45.36 16.77T872.13-559v312.76q0 28.35-16.77 45.36-16.77 17.01-45.36 17.01H634.07Zm87.56-282.26q11.32 0 19-7.71 7.67-7.72 7.67-18.4 0-11.32-7.55-19-7.56-7.67-19.12-7.67-10.91 0-18.51 7.56-7.6 7.55-7.6 19.11 0 10.91 7.72 18.51 7.71 7.6 18.39 7.6Zm.28 63.63Z",
  L2: "m246.91-318.02 70.68 70.67q12.67 12.68 12.67 29.49 0 16.82-12.67 29.16-12.1 12.68-29.04 12.68-16.94 0-29.62-12.44l-142-142q-5.71-6.11-8.81-13.61-3.1-7.5-3.1-15.65 0-8.16 3.1-15.65 3.1-7.5 8.81-13.22l142-141.76q12.68-12.43 29.45-12.55 16.77-.12 29.69 12.55 12.19 12.44 12.07 29.33-.12 16.89-12.55 29.32l-70.68 70.68h240.07q17.45 0 29.47 11.96 12.03 11.96 12.03 29.33 0 17.36-12.03 29.53-12.02 12.18-29.47 12.18H246.91Zm466.18-240.96H473.02q-17.45 0-29.47-11.96-12.03-11.96-12.03-29.33 0-17.36 12.03-29.53 12.02-12.18 29.47-12.18h240.07l-70.68-70.67q-12.67-12.68-12.67-29.49 0-16.82 12.67-29.16 12.1-12.68 29.04-12.68 16.94 0 29.62 12.44l142 142q5.71 6.11 8.81 13.61 3.1 7.5 3.1 15.65 0 8.16-3.1 15.65-3.1 7.5-8.81 13.22l-142 141.76q-12.31 12.43-28.77 12.05-16.45-.38-29.37-13.05-12.19-12.44-12.07-29.33.12-16.89 12.55-29.32l69.68-69.68Z",
  L3: "M384-425.5v-109q0-17.45 12.02-29.48Q408.05-576 425.5-576h109q17.45 0 29.48 12.02Q576-551.95 576-534.5v109q0 17.45-12.02 29.48Q551.95-384 534.5-384h-109q-17.45 0-29.48-12.02Q384-408.05 384-425.5Zm72-30.5h48v-48h-48v48ZM354.5-170.2v-61.67h-39.63q-33.78 0-58.39-24.61t-24.61-58.39v-39.63h-61.85q-16.08 0-26.91-10.89-10.83-10.88-10.83-26.81 0-15.92 10.9-26.9 10.9-10.99 27.02-10.99h61.67v-99.82h-61.79q-16.07 0-26.93-10.89-10.87-10.89-10.87-26.81 0-15.93 10.9-26.91t27.02-10.98h61.67v-39.63q0-33.78 24.61-58.39t58.39-24.61h39.63v-61.85q0-16.08 10.89-26.91 10.88-10.83 26.81-10.83 15.92 0 26.9 10.87 10.99 10.86 10.99 26.93v61.79h99.82v-61.85q0-16.08 10.89-26.91 10.89-10.83 26.81-10.83 15.93 0 26.91 10.87 10.98 10.86 10.98 26.93v61.79h39.63q33.78 0 58.39 24.61t24.61 58.39v39.63h61.85q16.08 0 26.91 10.77 10.83 10.77 10.83 26.7 0 15.92-10.87 27.02-10.86 11.1-26.93 11.1h-61.79v99.82h61.85q16.08 0 26.91 10.78 10.83 10.77 10.83 26.69 0 15.92-10.87 27.02-10.86 11.1-26.93 11.1h-61.79v39.63q0 33.78-24.61 58.39t-58.39 24.61H605.5v61.85q0 16.08-10.77 26.91-10.77 10.83-26.7 10.83-15.92 0-27.02-10.9t-11.1-27.02v-61.67h-99.82v61.79q0 16.07-10.78 26.93-10.77 10.87-26.69 10.87-15.92 0-27.02-10.9t-11.1-27.02Zm290.63-144.67v-330.26H314.87v330.26h330.26ZM480-480Z",
  L4: "M438.5-129.37v-142.85q0-52.32-15.18-80.64-15.19-28.31-43.62-54.03l58.65-58.65q11.04 10.28 21.82 21.82 10.79 11.55 19.83 25.11 12.52-17.8 26.8-31.94 14.29-14.15 30-27.91 41.83-35.71 71.35-82.43 29.52-46.72 29.28-152.2l-27.93 27.94q-12.67 12.67-28.95 12.17-16.27-.5-28.7-13.17-12.68-12.44-12.68-29.09t12.68-29.33l98.5-98.73q5.72-5.72 13.41-8.7 7.7-2.98 15.65-2.98 7.96 0 15.54 2.98 7.57 2.98 13.29 8.7l99.5 99.5q12.67 12.67 12.67 28.82t-12.67 28.83q-12.67 12.67-29.33 12.79-16.65.12-29.32-12.55l-27.94-27.18q-2.43 133.79-41.48 194-39.04 60.22-87.93 102.24-33.87 29.44-52.06 57.65-18.18 28.22-18.18 86.98v142.85q0 17.15-12.17 29.33Q497.15-87.87 480-87.87t-29.33-12.17q-12.17-12.18-12.17-29.33ZM248.56-613q-4.23-21.76-7.09-47.26-2.86-25.5-2.62-53.07l-27.94 27.94q-12.67 12.67-28.94 12.17-16.27-.5-28.71-12.93-12.91-12.68-12.91-29.21t12.91-29.44l98.26-98.5q5.72-5.72 13.41-8.7 7.7-2.98 15.66-2.98 7.95 0 15.53 2.98 7.58 2.98 13.29 8.7l99.5 99.5q12.44 12.43 12.56 28.82.12 16.39-12.56 28.83-12.43 12.67-29.32 12.67t-29.33-12.67l-27.93-27.18q0 23.09 1.38 43.25 1.38 20.17 4.62 37.21L248.56-613Zm93.03 171.2q-23.44-22.48-44.66-50.6-21.21-28.12-35.21-70.25l82.19-21.11q10.52 27.89 24.93 47.84 14.4 19.94 31.16 36.46l-58.41 57.66Z",
  L5: "M136.59-171.59v-83.32q0-34.49 24.26-58.74 24.25-24.26 58.74-24.26h26.91v-98.68q0-34.48 24.26-58.74 24.26-24.26 58.74-24.26h110.91v-102.5H413.5q-34.48 0-58.74-24.26-24.26-24.25-24.26-58.74v-83.32q0-34.49 24.28-58.74 24.29-24.26 58.81-24.26h133.17q34.52 0 58.63 24.26 24.11 24.25 24.11 58.74v83.32q0 34.49-24.26 58.74-24.26 24.26-58.74 24.26h-26.91v102.5H630.5q34.48 0 58.74 24.26 24.26 24.26 24.26 58.74v98.68h27.08q34.62 0 58.72 24.26 24.11 24.25 24.11 58.74v83.32q0 34.49-24.28 58.74-24.29 24.26-58.8 24.26H608.82q-34.52 0-58.62-24.26-24.11-24.25-24.11-58.74v-84.76q0-33.76 23.9-57.66t57.66-23.9h26.44v-102.5H325.91v102.5h26.6q33.9 0 57.65 23.9t23.75 57.66v84.76q0 34.49-24.28 58.74-24.29 24.26-58.81 24.26h-131.5q-34.52 0-58.62-24.26-24.11-24.25-24.11-58.74ZM409.91-701.5h140.18V-792H409.91v90.5ZM216-168h138.5v-90.5H216v90.5Zm389.5 0H744v-90.5H605.5v90.5ZM480-696.5Zm-125.5 438Zm251 0Z",
  L6: "M164.41-173.59q-32.81 0-56.11-23.36Q85-220.32 85-253.21q0-32.9 23.3-56.05t56.11-23.15h631.18q32.81 0 56.11 23.36 23.3 23.37 23.3 56.26 0 32.9-23.3 56.05t-56.11 23.15H164.41Zm0-454q-32.81 0-56.11-23.36Q85-674.32 85-707.21q0-32.9 23.3-56.05t56.11-23.15h631.18q32.81 0 56.11 23.36 23.3 23.37 23.3 56.26 0 32.9-23.3 56.05t-56.11 23.15H164.41Zm0 227q-32.81 0-56.11-23.36Q85-447.32 85-480.21q0-32.9 23.3-56.05t56.11-23.15h631.18q32.81 0 56.11 23.36 23.3 23.37 23.3 56.26 0 32.9-23.3 56.05t-56.11 23.15H164.41Zm68.32-279.38q11.1-10.89 11.1-26.82t-10.89-27.03q-10.89-11.09-26.82-11.09-15.92 0-27.02 10.88-11.1 10.89-11.1 26.82t10.89 27.03q10.88 11.09 26.81 11.09 15.93 0 27.03-10.88Zm0 227q11.1-10.89 11.1-26.82t-10.89-27.03q-10.89-11.09-26.82-11.09-15.92 0-27.02 10.88-11.1 10.89-11.1 26.82t10.89 27.03q10.88 11.09 26.81 11.09 15.93 0 27.03-10.88Zm0 227q11.1-10.89 11.1-26.82t-10.89-27.03q-10.89-11.09-26.82-11.09-15.92 0-27.02 10.88-11.1 10.89-11.1 26.82t10.89 27.03q10.88 11.09 26.81 11.09 15.93 0 27.03-10.88Z"
};

function initLayerExplorer() {
  const buttons = document.querySelectorAll("[data-layer-id]");
  if (!buttons.length || !window.HFX_DATA) return;

  const focalEl = document.getElementById("layerDetailFocal");
  const iconPathEl = document.getElementById("layerDetailIconPath");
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
    if (iconPathEl && LAYER_ICON_PATHS[layer.id]) {
      iconPathEl.setAttribute("d", LAYER_ICON_PATHS[layer.id]);
    }
    if (focalEl && animate) {
      focalEl.classList.remove("is-spinning");
      void focalEl.offsetWidth;
      focalEl.classList.add("is-spinning");
    }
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
