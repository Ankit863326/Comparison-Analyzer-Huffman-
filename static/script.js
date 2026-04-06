"use strict";
/* ═══════════════════════════════════════════════════════════════════
   Compresso — script.js
   Handles: mode switching, text/image/video upload, fetch, charts
═══════════════════════════════════════════════════════════════════ */

/* ── Samples ── */
const SAMPLES = {
  repetitive: "AAAAAABBBBBBCCCCCCDDDDDDEEEEEEFFFFFFGGGGGGHHHHHHIIIIII\n"
    + "RRRRRRLLLLLLMMMMMMNNNNNNOOOOOO111111222222333333\n"
    + "AAABBBCCCDDDEEEFFFGGGHHHIIIJJJKKKLLLMMMNNNOOOPPP",
  sentence: "The quick brown fox jumps over the lazy dog. "
    + "Pack my box with five dozen liquor jugs. "
    + "How vexingly quick daft zebras jump! "
    + "The five boxing wizards jump quickly.",
  lorem: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. "
    + "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. "
    + "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris "
    + "nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in "
    + "reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla "
    + "pariatur. Excepteur sint occaecat cupidatat non proident.",
};

/* ── DOM shortcuts ── */
const $ = (id) => document.getElementById(id);

/* Text */
const textInput      = $("text-input");
const charCount      = $("char-count");
const txtFileInput   = $("txt-file-input");
const txtFileName    = $("txt-file-name");

/* Image */
const imgFileInput   = $("img-file-input");
const imgFileName    = $("img-file-name");
const imgPreviewWrap = $("img-preview-wrap");
const imgPreview     = $("img-preview");
const imgMeta        = $("img-meta");

/* Video */
const vidFileInput   = $("vid-file-input");
const vidFileName    = $("vid-file-name");
const vidInfoStrip   = $("video-info-strip");

/* Shared */
const loading        = $("loading");
const loadingText    = $("loading-text");
const resultsSection = $("results-section");
const algoGrid       = $("algo-grid");
const tableBody      = $("table-body");

/* Charts */
let ratioChart = null;
let timeChart  = null;

/* State */
let activeMode   = "text";
let textSubTab   = "type";
let uploadedTxt  = null;
let uploadedImg  = null;
let uploadedVid  = null;

/* ════════════════════════════════════════════════════════════════
   MODE SWITCHING
════════════════════════════════════════════════════════════════ */
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".mode-pane").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    activeMode = btn.dataset.mode;
    $(`pane-${activeMode}`).classList.add("active");
    resultsSection.classList.add("hidden");
    hideAllErrors();
  });
});

/* ════════════════════════════════════════════════════════════════
   TEXT SUB-TABS
════════════════════════════════════════════════════════════════ */
document.querySelectorAll("#pane-text .tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#pane-text .tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll("#pane-text .tab-pane").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    textSubTab = btn.dataset.tab;
    $(`tp-${textSubTab}`).classList.add("active");
  });
});

/* ── Char count ── */
textInput.addEventListener("input", () => {
  charCount.textContent = textInput.value.length.toLocaleString();
});

/* ── Sample buttons ── */
document.querySelectorAll(".sample-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.sample;
    if (SAMPLES[key]) {
      document.querySelector('#pane-text [data-tab="type"]').click();
      textInput.value = SAMPLES[key];
      charCount.textContent = textInput.value.length.toLocaleString();
    }
  });
});

/* ── TXT file upload ── */
txtFileInput.addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (f) { uploadedTxt = f; txtFileName.textContent = `${f.name} (${formatBytes(f.size)})`; }
});
setupDrop("drop-txt", (f) => {
  if (!f.name.endsWith(".txt")) { showError("text", "Only .txt files supported."); return; }
  uploadedTxt = f; txtFileName.textContent = `${f.name} (${formatBytes(f.size)})`;
});

/* ════════════════════════════════════════════════════════════════
   IMAGE UPLOAD
════════════════════════════════════════════════════════════════ */
imgFileInput.addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (f) handleImageSelect(f);
});
setupDrop("drop-image", handleImageSelect);

function handleImageSelect(f) {
  uploadedImg = f;
  imgFileName.textContent = `${f.name} (${formatBytes(f.size)})`;
  const url = URL.createObjectURL(f);
  imgPreview.src = url;
  imgPreviewWrap.classList.remove("hidden");
  const img = new window.Image();
  img.onload = () => {
    imgMeta.innerHTML =
      `<b>${f.name}</b><br>` +
      `Size: ${formatBytes(f.size)}<br>` +
      `Dimensions: ${img.width} × ${img.height} px<br>` +
      `Type: ${f.type || "unknown"}`;
  };
  img.src = url;
}

/* ════════════════════════════════════════════════════════════════
   VIDEO UPLOAD
════════════════════════════════════════════════════════════════ */
vidFileInput.addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (f) handleVideoSelect(f);
});
setupDrop("drop-video", handleVideoSelect);

function handleVideoSelect(f) {
  uploadedVid = f;
  vidFileName.textContent = `${f.name} (${formatBytes(f.size)})`;
  vidInfoStrip.classList.remove("hidden");
  vidInfoStrip.innerHTML =
    `📁 <b>${f.name}</b> &nbsp;|&nbsp; ` +
    `Size: <b>${formatBytes(f.size)}</b> &nbsp;|&nbsp; ` +
    `Type: <b>${f.type || f.name.split(".").pop().toUpperCase()}</b>`;
}

/* ════════════════════════════════════════════════════════════════
   ANALYZE BUTTONS
════════════════════════════════════════════════════════════════ */
$("text-analyze-btn").addEventListener("click", runTextAnalysis);
$("img-analyze-btn").addEventListener("click",  runImageAnalysis);
$("vid-analyze-btn").addEventListener("click",  runVideoAnalysis);

/* ── TEXT ── */
async function runTextAnalysis() {
  hideAllErrors();
  let body, headers;
  if (textSubTab === "upload-txt") {
    if (!uploadedTxt) { showError("text", "Please select a .txt file."); return; }
    const fd = new FormData(); fd.append("file", uploadedTxt);
    body = fd;
  } else {
    const txt = textInput.value.trim();
    if (!txt) { showError("text", "Input is empty. Type text or load a sample."); return; }
    body = JSON.stringify({ text: txt });
    headers = { "Content-Type": "application/json" };
  }

  showLoading("Analyzing text compression…");
  try {
    const r = await fetch("/analyze", { method: "POST", headers, body });
    const d = await r.json();
    if (d.error) { showError("text", d.error); return; }

    const algos = [
      { key: "huffman", label: "Huffman Coding", ...d.huffman },
      { key: "rle",     label: "Run-Length Encoding", ...d.rle },
      { key: "lzw",     label: "LZW",           ...d.lzw },
    ];
    renderResults(algos, `${d.input_length?.toLocaleString() ?? "?"} chars`, "Characters", "Text — Huffman · RLE · LZW");
  } catch (e) { showError("text", "Network error: " + e.message); }
  finally { hideLoading(); }
}

/* ── IMAGE ── */
async function runImageAnalysis() {
  hideAllErrors();
  if (!uploadedImg) { showError("image", "Please select an image file."); return; }
  const fd = new FormData(); fd.append("file", uploadedImg);
  showLoading("Analyzing image compression…");
  try {
    const r = await fetch("/analyze-image", { method: "POST", body: fd });
    const d = await r.json();
    if (d.error) { showError("image", d.error); return; }

    const info = d.image_info;
    const algos = Object.values(d.algorithms).map(a => ({
      label: a.method, ...a
    }));

    renderResults(
      algos,
      `${info.width}×${info.height} px`,
      "Dimensions",
      "Image — PNG · Pixel RLE · DEFLATE"
    );

    // Extra info card
    showExtraInfo("Image Details", {
      "Width": info.width + " px",
      "Height": info.height + " px",
      "Color Mode": info.mode,
      "Uploaded Size": formatBytes(info.uploaded_size),
      "Raw Pixel Size": formatBytes(info.raw_pixel_size),
      "Filename": info.filename,
    });
  } catch (e) { showError("image", "Network error: " + e.message); }
  finally { hideLoading(); }
}

/* ── VIDEO ── */
async function runVideoAnalysis() {
  hideAllErrors();
  if (!uploadedVid) { showError("video", "Please select a video file."); return; }
  const fd = new FormData(); fd.append("file", uploadedVid);
  showLoading("Analyzing video compression… (this may take a moment for large files)");
  try {
    const r = await fetch("/analyze-video", { method: "POST", body: fd });
    const d = await r.json();
    if (d.error) { showError("video", d.error); return; }

    const info = d.video_info;
    const algos = Object.values(d.algorithms).map(a => ({
      label: a.method, ...a
    }));

    renderResults(
      algos,
      `${info.redundancy_score}% redundancy`,
      "Data Redundancy",
      "Video — Intra-Frame · Inter-Frame · Dict+RLE"
    );

    showExtraInfo("Video Details", {
      "File Size": formatBytes(info.file_size),
      "Entropy": info.entropy_bits_per_byte + " bits/byte",
      "Redundancy": info.redundancy_score + "%",
      "Sample Analyzed": info.sample_analyzed_kb + " KB",
      "Analysis Time": info.total_analysis_ms + " ms",
      "Filename": info.filename,
    });
  } catch (e) { showError("video", "Network error: " + e.message); }
  finally { hideLoading(); }
}

/* ════════════════════════════════════════════════════════════════
   RENDER RESULTS
   algos: [{label, original_size, compressed_size,
            compression_ratio, space_savings, execution_time_ms,
            lossless, note?}]
════════════════════════════════════════════════════════════════ */
function renderResults(algos, extraVal, extraLabel, tableTitle) {
  /* find winner */
  const best = algos.reduce((b, a) =>
    a.compression_ratio > b.compression_ratio ? a : b, algos[0]);

  /* summary strip */
  $("sum-original").textContent      = formatBytes(algos[0].original_size);
  $("sum-original-label").textContent = "Original Size";
  $("sum-extra").textContent         = extraVal;
  $("sum-extra-label").textContent   = extraLabel;
  $("sum-winner").textContent        = best.label;

  /* algo cards */
  algoGrid.innerHTML = "";
  algos.forEach((a) => {
    const isW = a.label === best.label;
    const pct  = Math.max(0, Math.min(100, a.space_savings));
    const card = document.createElement("div");
    card.className = `algo-card${isW ? " winner" : ""}`;
    card.innerHTML = `
      <div>
        <span class="algo-name">${a.label}</span>
        ${isW ? '<span class="algo-badge">Best</span>' : ""}
      </div>
      <div class="algo-ratio">${a.compression_ratio.toFixed(3)}×</div>
      <div class="algo-ratio-label">COMPRESSION RATIO</div>
      <div class="algo-stats">
        <div class="stat-row"><span>Original</span><span>${formatBytes(a.original_size)}</span></div>
        <div class="stat-row"><span>Compressed</span><span>${formatBytes(a.compressed_size)}</span></div>
        <div class="stat-row"><span>Space saved</span><span>${a.space_savings.toFixed(1)}%</span></div>
        <div class="stat-row"><span>Time</span><span>${a.execution_time_ms} ms</span></div>
        ${a.note ? `<div class="stat-row note-row"><span colspan="2">${a.note}</span></div>` : ""}
      </div>
      <div class="savings-bar-wrap">
        <div class="savings-bar-label">
          <span>Space Savings</span><span>${a.space_savings.toFixed(1)}%</span>
        </div>
        <div class="savings-bar-track">
          <div class="savings-bar-fill" style="width:0%" data-target="${pct}"></div>
        </div>
      </div>`;
    algoGrid.appendChild(card);
  });

  /* animate bars */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll(".savings-bar-fill").forEach(b => {
      b.style.width = b.dataset.target + "%";
    });
  }));

  /* table */
  $("table-label").textContent = tableTitle + " — Comparison Table";
  tableBody.innerHTML = "";
  algos.forEach((a) => {
    const tr = document.createElement("tr");
    if (a.label === best.label) tr.classList.add("best");
    tr.innerHTML = `
      <td>${a.label}</td>
      <td>${a.original_size.toLocaleString()}</td>
      <td>${a.compressed_size.toLocaleString()}</td>
      <td>${a.compression_ratio.toFixed(4)}</td>
      <td>${a.space_savings.toFixed(2)}%</td>
      <td>${a.execution_time_ms}</td>
      <td><span class="pill-yes">✓ Yes</span></td>`;
    tableBody.appendChild(tr);
  });

  /* charts */
  renderBarChart("ratio-chart", ratioChart,
    algos.map(a => a.label),
    algos.map(a => a.compression_ratio),
    "Compression Ratio (×)",
    "#f5a623"
  );
  ratioChart = window._lastRatioChart;

  renderBarChart("time-chart", timeChart,
    algos.map(a => a.label),
    algos.map(a => a.execution_time_ms),
    "Execution Time (ms)",
    "#60a5fa",
    true   // lower = better (highlight min)
  );
  timeChart = window._lastTimeChart;

  /* hide extra info until set */
  $("extra-info-card").classList.add("hidden");

  resultsSection.classList.remove("hidden");
  resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ════════════════════════════════════════════════════════════════
   CHARTS
════════════════════════════════════════════════════════════════ */
function renderBarChart(canvasId, existingChart, labels, values, yLabel, color, lowerIsBetter = false) {
  if (existingChart) existingChart.destroy();
  const ctx = $(canvasId).getContext("2d");
  const best = lowerIsBetter ? Math.min(...values) : Math.max(...values);

  const chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: yLabel,
        data: values,
        backgroundColor: values.map(v =>
          v === best ? `${color}DD` : `${color}55`),
        borderColor: values.map(v =>
          v === best ? color : `${color}88`),
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "#1a1e29", borderColor: "#252a38", borderWidth: 1,
          titleColor: "#e8eaf2", bodyColor: "#7a8099",
          titleFont: { family: "'Syne', sans-serif", weight: "bold" },
          bodyFont:  { family: "'DM Mono', monospace" },
          padding: 12, cornerRadius: 8,
        },
      },
      scales: {
        x: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#7a8099", font: { family: "'Syne', sans-serif", weight: "600", size: 12 } },
          border: { color: "#252a38" },
        },
        y: {
          grid: { color: "rgba(255,255,255,0.04)" },
          ticks: { color: "#7a8099", font: { family: "'DM Mono', monospace", size: 11 } },
          border: { color: "#252a38" },
          title: { display: true, text: yLabel, color: "#7a8099",
            font: { family: "'DM Mono', monospace", size: 11 } },
        },
      },
      animation: { duration: 800, easing: "easeOutQuart" },
    },
  });

  if (canvasId === "ratio-chart") window._lastRatioChart = chart;
  else window._lastTimeChart = chart;
}

/* ════════════════════════════════════════════════════════════════
   EXTRA INFO CARD
════════════════════════════════════════════════════════════════ */
function showExtraInfo(title, kvObj) {
  $("extra-info-label").textContent = title;
  const body = $("extra-info-body");
  body.innerHTML = "";
  Object.entries(kvObj).forEach(([k, v]) => {
    const div = document.createElement("div");
    div.className = "info-item";
    div.innerHTML = `<span class="info-val">${v}</span><span class="info-key">${k}</span>`;
    body.appendChild(div);
  });
  $("extra-info-card").classList.remove("hidden");
}

/* ════════════════════════════════════════════════════════════════
   HELPERS
════════════════════════════════════════════════════════════════ */
function showLoading(msg = "Processing…") {
  loadingText.textContent = msg;
  loading.classList.remove("hidden");
}
function hideLoading() { loading.classList.add("hidden"); }

function showError(mode, msg) {
  const el = $(`${mode}-error`);
  if (el) { el.textContent = msg; el.classList.remove("hidden"); }
  hideLoading();
}
function hideAllErrors() {
  ["text-error", "img-error", "vid-error"].forEach(id => {
    const el = $(id);
    if (el) el.classList.add("hidden");
  });
}

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/* Generic drag-and-drop setup */
function setupDrop(zoneId, onFileCb) {
  const zone = $(zoneId);
  if (!zone) return;
  zone.addEventListener("dragover", (e) => {
    e.preventDefault(); zone.classList.add("drag-over");
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
  zone.addEventListener("drop", (e) => {
    e.preventDefault(); zone.classList.remove("drag-over");
    const f = e.dataTransfer.files[0];
    if (f) onFileCb(f);
  });
}
