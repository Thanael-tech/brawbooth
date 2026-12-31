/* ==================== KONFIGURASI 9 FRAME & KOORDINAT SLOT ==================== */
// cx, cy : titik tengah lubang foto (rasio 0..1 terhadap lebar & tinggi frame)
// w, h   : lebar & tinggi lubang foto (rasio 0..1 terhadap lebar & tinggi frame)
// rot    : sudut rotasi derajat (+ = searah jarum jam, - = berlawanan jarum jam)
// bleed  : pelebaran tipis di belakang frame PNG agar tepi lubang tertutup rapat

const FRAMES = {
  // ===== KATEGORI UB & EXPO (ub-1.png s.d. ub-3.png) =====
  ub: [
    {
      name: "Exposure 7.0 Receipt",
      src: "assets/frames/ub-1.png",
      bleed: 0.025,
      slots: [
        { cx: 0.498, cy: 0.305, w: 0.685, h: 0.188, rot: 2.7 },
        { cx: 0.518, cy: 0.527, w: 0.660, h: 0.175, rot: -0.8 },
        { cx: 0.440, cy: 0.748, w: 0.685, h: 0.185, rot: 2.6 }
      ]
    },
    {
      name: "Part of UB",
      src: "assets/frames/ub-2.png",
      bleed: 0.015,
      slots: [
        { cx: 0.500, cy: 0.248, w: 0.720, h: 0.194, rot: 0 },
        { cx: 0.520, cy: 0.473, w: 0.720, h: 0.194, rot: 0 },
        { cx: 0.500, cy: 0.724, w: 0.720, h: 0.245, rot: 0 }
      ]
    },
    {
      name: "Exposure 7.0 x Brawijaya",
      src: "assets/frames/ub-3.png",
      bleed: 0.024,
      slots: [
        { cx: 0.500, cy: 0.342, w: 0.765, h: 0.157, rot: 2.2 },
        { cx: 0.453, cy: 0.553, w: 0.770, h: 0.156, rot: -2.2 },
        { cx: 0.455, cy: 0.782, w: 0.765, h: 0.158, rot: 2.4 }
      ]
    }
  ],

  // ===== KATEGORI OTHER (other-1.png s.d. other-6.png) =====
  other: [
    {
      name: "Closing 2026",
      src: "assets/frames/other-1.png",
      bleed: 0.015,
      slots: [
        { cx: 0.499, cy: 0.245, w: 0.722, h: 0.195, rot: 0 },
        { cx: 0.520, cy: 0.471, w: 0.720, h: 0.195, rot: 0 },
        { cx: 0.500, cy: 0.723, w: 0.720, h: 0.247, rot: 0 }
      ]
    },
    {
      name: "Film Roll 07",
      src: "assets/frames/other-2.png",
      bleed: 0.006,
      slots: [
        { cx: 0.500, cy: 0.154, w: 0.778, h: 0.196, rot: 0 },
        { cx: 0.500, cy: 0.372, w: 0.778, h: 0.196, rot: 0 },
        { cx: 0.500, cy: 0.590, w: 0.778, h: 0.196, rot: 0 }
      ]
    },
    {
      name: "Capture Your Moment",
      src: "assets/frames/other-3.png",
      bleed: 0.002,
      slots: [
        { cx: 0.497, cy: 0.282, w: 0.850, h: 0.171, rot: 0 },
        { cx: 0.497, cy: 0.469, w: 0.850, h: 0.170, rot: 0 },
        { cx: 0.501, cy: 0.733, w: 0.848, h: 0.171, rot: 0 }
      ]
    },
    {
      name: "Pink Scrapbook",
      src: "assets/frames/other-4.png",
      bleed: 0.012,
      slots: [
        { cx: 0.501, cy: 0.203, w: 0.774, h: 0.201, rot: -1.4 },
        { cx: 0.510, cy: 0.459, w: 0.768, h: 0.200, rot: 1.7 },
        { cx: 0.504, cy: 0.712, w: 0.768, h: 0.199, rot: -1.5 }
      ]
    },
    {
      name: "Mint Stamp Memories",
      src: "assets/frames/other-5.png",
      bleed: 0.015,
      slots: [
        { cx: 0.513, cy: 0.219, w: 0.734, h: 0.181, rot: 0 },
        { cx: 0.513, cy: 0.454, w: 0.734, h: 0.180, rot: 0 },
        { cx: 0.513, cy: 0.689, w: 0.734, h: 0.180, rot: 0 }
      ]
    },
    {
      name: "Pop Torn Polaroid",
      src: "assets/frames/other-6.png",
      bleed: 0.025,
      slots: [
        { cx: 0.478, cy: 0.186, w: 0.735, h: 0.182, rot: 3.6 },
        { cx: 0.475, cy: 0.500, w: 0.720, h: 0.183, rot: -2.3 },
        { cx: 0.511, cy: 0.792, w: 0.725, h: 0.182, rot: 4.7 }
      ]
    }
  ]
};

const BASE_STRIP_W = 900;
const DEBUG_SLOTS = new URLSearchParams(window.location.search).has("debug");

/* ==================== STATE APLIKASI ==================== */
const state = {
  ubIndex: 0,
  otherIndex: 0,
  selectedFrame: null,
  photos: [],
  latestResult: null,
  printSlots: { left: null, right: null },
  stream: null,
  isCounting: false
};

const imageCache = new Map();

function loadImage(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return Promise.resolve(imageCache.get(src));

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* ==================== MENU MOBILE (HAMBURGER) ==================== */
const navbarEl = document.getElementById("navbar");
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

function closeMobileMenu() {
  navLinks.classList.remove("open");
  navToggle.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
}

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  navToggle.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

document.addEventListener("click", (e) => {
  if (!navbarEl.contains(e.target)) closeMobileMenu();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) closeMobileMenu();
});

/* ==================== NAVIGASI ANTAR HALAMAN ==================== */
function stopCamera() {
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }
}

function showView(viewId, scrollSectionId = null) {
  closeMobileMenu();

  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  if (viewId !== "view-camera") stopCamera();

  if (viewId === "view-home" && scrollSectionId) {
    setTimeout(() => {
      document.getElementById(scrollSectionId)?.scrollIntoView({ behavior: "smooth" });
    }, 30);
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (viewId === "view-camera") {
    startCamera();
    renderStripCanvas(document.getElementById("live-preview-canvas"));
  }
  if (viewId === "view-print") {
    updatePrintPreviewUI();
  }
}

document.getElementById("nav-brand").addEventListener("click", () => {
  showView("view-home", "sec-hero");
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.target;
    if (target === "about") showView("view-home", "sec-about");
    else if (target === "cara") showView("view-home", "sec-cara");
    else if (target === "aula") showView("view-aula");
    else if (target === "dev") showView("view-dev");
    else if (target === "frame") showView("view-frame");
  });
});

document.getElementById("btn-hero-start").addEventListener("click", () => {
  showView("view-frame");
});

/* ==================== ANIMASI MUNCUL SAAT SCROLL ==================== */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  },
  { threshold: 0.06 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ==================== PILIH FRAME (UB & EXPO + OTHER) ==================== */
function renderFrameCarousel(cat) {
  const list = FRAMES[cat];
  const idx = cat === "ub" ? state.ubIndex : state.otherIndex;
  const item = list[idx];
  const imgEl = document.getElementById(`${cat}-preview-img`);
  const holderEl = document.getElementById(`${cat}-preview-holder`);
  const labelEl = document.getElementById(`${cat}-label`);

  holderEl.classList.remove("loaded");
  imgEl.style.opacity = "0";
  imgEl.src = item.src;
  imgEl.alt = item.name;
  labelEl.textContent = `${item.name} (${idx + 1}/${list.length})`;

  imgEl.onload = () => {
    imgEl.style.opacity = "1";
    holderEl.classList.add("loaded");
  };
  imgEl.onerror = () => {
    imgEl.style.opacity = "0";
    labelEl.textContent = `${item.name} — file belum ada`;
  };
}

["ub", "other"].forEach((cat) => {
  document.getElementById(`${cat}-prev`).addEventListener("click", () => {
    const len = FRAMES[cat].length;
    if (cat === "ub") state.ubIndex = (state.ubIndex - 1 + len) % len;
    else state.otherIndex = (state.otherIndex - 1 + len) % len;
    renderFrameCarousel(cat);
  });

  document.getElementById(`${cat}-next`).addEventListener("click", () => {
    const len = FRAMES[cat].length;
    if (cat === "ub") state.ubIndex = (state.ubIndex + 1) % len;
    else state.otherIndex = (state.otherIndex + 1) % len;
    renderFrameCarousel(cat);
  });

  document.getElementById(`${cat}-select`).addEventListener("click", () => {
    const idx = cat === "ub" ? state.ubIndex : state.otherIndex;
    state.selectedFrame = FRAMES[cat][idx];
    state.photos = [];
    showView("view-camera");
  });
});

renderFrameCarousel("ub");
renderFrameCarousel("other");

/* ==================== RENDER STRIP (MENDUKUNG SLOT MIRING) ==================== */
async function renderStripCanvas(canvas) {
  const frame = state.selectedFrame;
  const frameImg = frame ? await loadImage(frame.src) : null;

  const W = BASE_STRIP_W;
  const H = frameImg
    ? Math.round(W * (frameImg.naturalHeight / frameImg.naturalWidth))
    : W * 3;

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = frameImg ? "#ffffff" : "#b8a086";
  ctx.fillRect(0, 0, W, H);

  const slots = frame ? frame.slots : [];
  const bleed = frame ? (frame.bleed || 0) : 0;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const bw = slot.w * W * (1 + bleed);
    const bh = slot.h * H * (1 + bleed);

    ctx.save();
    ctx.translate(slot.cx * W, slot.cy * H);
    ctx.rotate(((slot.rot || 0) * Math.PI) / 180);

    ctx.beginPath();
    ctx.rect(-bw / 2, -bh / 2, bw, bh);
    ctx.clip();

    if (state.photos[i]) {
      const photoImg = await loadImage(state.photos[i]);
      if (photoImg) drawCover(ctx, photoImg, -bw / 2, -bh / 2, bw, bh);
    } else {
      ctx.fillStyle = "#f0f0f0";
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
    }
    ctx.restore();
  }

  if (frameImg) {
    ctx.drawImage(frameImg, 0, 0, W, H);
  }

  if (DEBUG_SLOTS) {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const sw = slot.w * W;
      const sh = slot.h * H;
      ctx.save();
      ctx.translate(slot.cx * W, slot.cy * H);
      ctx.rotate(((slot.rot || 0) * Math.PI) / 180);
      ctx.strokeStyle = "#ff0044";
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
      ctx.fillStyle = "rgba(255, 0, 68, 0.85)";
      ctx.font = "bold 48px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), 0, 0);
      ctx.restore();
    }
  }
}

/* ==================== KAMERA & HITUNG MUNDUR 3 DETIK ==================== */
async function startCamera() {
  const video = document.getElementById("camera-video");
  const errBox = document.getElementById("camera-error");
  errBox.classList.add("hidden");

  try {
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    video.srcObject = state.stream;
  } catch (err) {
    errBox.textContent = "Kamera tidak dapat diakses. Pastikan izin kamera aktif dan web dibuka lewat HTTPS atau localhost.";
    errBox.classList.remove("hidden");
  }
}

function captureSnapshot() {
  const video = document.getElementById("camera-video");
  const tmp = document.createElement("canvas");
  tmp.width = video.videoWidth || 640;
  tmp.height = video.videoHeight || 480;
  const tctx = tmp.getContext("2d");

  tctx.translate(tmp.width, 0);
  tctx.scale(-1, 1);
  tctx.drawImage(video, 0, 0, tmp.width, tmp.height);

  return tmp.toDataURL("image/png");
}

function triggerFlash() {
  const flash = document.getElementById("flash-overlay");
  flash.classList.add("flash");
  setTimeout(() => flash.classList.remove("flash"), 160);
}

document.getElementById("btn-mulai").addEventListener("click", () => {
  const video = document.getElementById("camera-video");
  if (state.isCounting || state.photos.length >= 3 || !state.stream || !video.videoWidth) return;

  const btnMulai = document.getElementById("btn-mulai");
  const overlay = document.getElementById("countdown-overlay");
  state.isCounting = true;
  btnMulai.disabled = true;

  let count = 3;
  overlay.textContent = count;
  overlay.classList.remove("hidden");

  const timer = setInterval(async () => {
    count -= 1;
    if (count > 0) {
      overlay.textContent = count;
    } else {
      clearInterval(timer);
      overlay.classList.add("hidden");
      triggerFlash();

      state.photos.push(captureSnapshot());
      await renderStripCanvas(document.getElementById("live-preview-canvas"));

      state.isCounting = false;
      btnMulai.disabled = false;

      if (state.photos.length === 3) {
        setTimeout(async () => {
          const resultCanvas = document.getElementById("result-canvas");
          await renderStripCanvas(resultCanvas);
          state.latestResult = resultCanvas.toDataURL("image/png");
          showView("view-results");
        }, 550);
      }
    }
  }, 1000);
});

document.getElementById("btn-ulangi").addEventListener("click", async () => {
  if (state.isCounting || state.photos.length === 0) return;
  state.photos.pop();
  await renderStripCanvas(document.getElementById("live-preview-canvas"));
});

/* ==================== PHOTO RESULTS ==================== */
document.getElementById("btn-download-png").addEventListener("click", () => {
  if (!state.latestResult) return;
  const a = document.createElement("a");
  a.href = state.latestResult;
  a.download = `BRAWbooth-${Date.now()}.png`;
  a.click();
});

document.getElementById("btn-foto-lagi").addEventListener("click", () => {
  state.photos = [];
  showView("view-frame");
});

document.getElementById("btn-print-preview").addEventListener("click", () => {
  showView("view-print");
});

/* ==================== PRINT PREVIEW & SHEET GENERATOR ==================== */
function getPrintSettings() {
  const paper = document.getElementById("paper-size").value;
  const gapMm = Number(document.getElementById("cut-gap").value);
  const marginMm = Number(document.getElementById("outer-margin").value);
  return {
    paper,
    widthMm: paper === "4R" ? 100 : 210,
    heightMm: paper === "4R" ? 150 : 297,
    gapMm,
    marginMm
  };
}

function updatePrintPreviewUI() {
  const { paper, widthMm, gapMm, marginMm } = getPrintSettings();
  document.getElementById("cut-gap-val").textContent = gapMm;
  document.getElementById("outer-margin-val").textContent = marginMm;

  const sheet = document.getElementById("sheet-preview");
  sheet.classList.toggle("paper-4r", paper === "4R");
  sheet.classList.toggle("paper-a4", paper === "A4");

  sheet.style.padding = `${(marginMm / widthMm) * 100}%`;
  sheet.style.columnGap = `${(gapMm / widthMm) * 100}%`;

  ["left", "right"].forEach((side) => {
    const dataUrl = state.printSlots[side];
    const slotEl = document.getElementById(`preview-${side}`);
    const imgEl = slotEl.querySelector(".slot-img");
    const statusEl = document.getElementById(`status-${side}`);

    if (dataUrl) {
      slotEl.classList.remove("empty");
      slotEl.classList.add("filled");
      imgEl.src = dataUrl;
      imgEl.classList.remove("hidden");
      statusEl.textContent = "terisi";
      statusEl.classList.add("status-filled");
    } else {
      slotEl.classList.add("empty");
      slotEl.classList.remove("filled");
      imgEl.classList.add("hidden");
      statusEl.textContent = "kosong";
      statusEl.classList.remove("status-filled");
    }
  });
}

document.getElementById("btn-place-left").addEventListener("click", () => {
  if (!state.latestResult) {
    alert("Belum ada hasil foto. Silakan ambil foto terlebih dahulu.");
    return;
  }
  state.printSlots.left = state.latestResult;
  updatePrintPreviewUI();
});

document.getElementById("btn-place-right").addEventListener("click", () => {
  if (!state.latestResult) {
    alert("Belum ada hasil foto. Silakan ambil foto terlebih dahulu.");
    return;
  }
  state.printSlots.right = state.latestResult;
  updatePrintPreviewUI();
});

document.getElementById("btn-del-left").addEventListener("click", () => {
  state.printSlots.left = null;
  updatePrintPreviewUI();
});

document.getElementById("btn-del-right").addEventListener("click", () => {
  state.printSlots.right = null;
  updatePrintPreviewUI();
});

document.getElementById("btn-swap").addEventListener("click", () => {
  const temp = state.printSlots.left;
  state.printSlots.left = state.printSlots.right;
  state.printSlots.right = temp;
  updatePrintPreviewUI();
});

["paper-size", "cut-gap", "outer-margin"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updatePrintPreviewUI);
});

document.querySelectorAll(".slot-take-btn").forEach((btn) => {
  btn.addEventListener("click", () => showView("view-frame"));
});

function drawStripIntoSheet(ctx, img, side, settings, pxPerMm) {
  const { widthMm, heightMm, gapMm, marginMm } = settings;
  const availW = (widthMm - 2 * marginMm - gapMm) / 2;
  const availH = heightMm - 2 * marginMm;
  const aspect = img.height / img.width;

  let drawW = availW;
  let drawH = drawW * aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH / aspect;
  }

  const xMm = side === "left"
    ? widthMm / 2 - gapMm / 2 - drawW
    : widthMm / 2 + gapMm / 2;
  const yMm = (heightMm - drawH) / 2;

  ctx.drawImage(img, xMm * pxPerMm, yMm * pxPerMm, drawW * pxPerMm, drawH * pxPerMm);
}

async function buildSheetDataUrl() {
  const settings = getPrintSettings();
  const pxPerMm = 12;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(settings.widthMm * pxPerMm);
  canvas.height = Math.round(settings.heightMm * pxPerMm);
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const [leftImg, rightImg] = await Promise.all([
    loadImage(state.printSlots.left),
    loadImage(state.printSlots.right)
  ]);

  if (leftImg) drawStripIntoSheet(ctx, leftImg, "left", settings, pxPerMm);
  if (rightImg) drawStripIntoSheet(ctx, rightImg, "right", settings, pxPerMm);

  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.strokeStyle = "#888888";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL("image/png");
}

document.getElementById("btn-download-sheet").addEventListener("click", async () => {
  const { paper } = getPrintSettings();
  const dataUrl = await buildSheetDataUrl();
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `BRAWbooth-Sheet-${paper}-${Date.now()}.png`;
  a.click();
});

document.getElementById("btn-do-print").addEventListener("click", async () => {
  const { widthMm, heightMm } = getPrintSettings();
  document.getElementById("dynamic-page-size").textContent =
    `@page { size: ${widthMm}mm ${heightMm}mm; margin: 0; }`;

  const dataUrl = await buildSheetDataUrl();
  const img = document.getElementById("print-only-sheet");
  img.onload = () => window.print();
  img.src = dataUrl;
});

/* ==================== PANEL KALIBRASI SLOT (HANYA SAAT ?debug=1) ==================== */
if (DEBUG_SLOTS) {
  let activeSlot = 0;
  const panel = document.createElement("div");
  panel.style.cssText =
    "position:fixed;right:12px;bottom:12px;z-index:2000;width:250px;padding:12px;" +
    "background:rgba(20,20,20,.92);color:#fff;border-radius:10px;font:12px monospace;" +
    "display:none;flex-direction:column;gap:7px;box-shadow:0 8px 24px rgba(0,0,0,.35)";

  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <strong id="dbg-title">Kalibrasi</strong>
      <select id="dbg-slot" style="padding:2px 6px">
        <option value="0">Slot 1</option>
        <option value="1">Slot 2</option>
        <option value="2">Slot 3</option>
      </select>
    </div>
    <label>cx: <span id="v-cx"></span><input id="r-cx" type="range" min="0.30" max="0.70" step="0.001" style="width:100%"></label>
    <label>cy: <span id="v-cy"></span><input id="r-cy" type="range" min="0.05" max="0.95" step="0.001" style="width:100%"></label>
    <label>w:  <span id="v-w"></span><input  id="r-w"  type="range" min="0.40" max="0.95" step="0.001" style="width:100%"></label>
    <label>h:  <span id="v-h"></span><input  id="r-h"  type="range" min="0.10" max="0.35" step="0.001" style="width:100%"></label>
    <label>rot:<span id="v-rot"></span>°<input id="r-rot" type="range" min="-10" max="10" step="0.1" style="width:100%"></label>
    <label>bleed:<span id="v-bleed"></span><input id="r-bleed" type="range" min="0" max="0.06" step="0.001" style="width:100%"></label>
    <button id="dbg-copy" type="button" style="padding:6px;cursor:pointer;font-weight:bold">Salin Koordinat Frame</button>
  `;
  document.body.appendChild(panel);

  const fields = ["cx", "cy", "w", "h", "rot"];
  const syncPanel = () => {
    const f = state.selectedFrame;
    const camActive = document.getElementById("view-camera").classList.contains("active");
    if (!f || !camActive) {
      panel.style.display = "none";
      return;
    }
    panel.style.display = "flex";
    panel.querySelector("#dbg-title").textContent = f.name;
    const s = f.slots[activeSlot];
    fields.forEach((k) => {
      panel.querySelector(`#r-${k}`).value = s[k];
      panel.querySelector(`#v-${k}`).textContent = ` ${s[k]}`;
    });
    panel.querySelector("#r-bleed").value = f.bleed || 0;
    panel.querySelector("#v-bleed").textContent = ` ${f.bleed || 0}`;
  };

  panel.querySelector("#dbg-slot").addEventListener("change", (e) => {
    activeSlot = Number(e.target.value);
    syncPanel();
  });

  fields.forEach((k) => {
    panel.querySelector(`#r-${k}`).addEventListener("input", (e) => {
      const f = state.selectedFrame;
      if (!f) return;
      const val = Number(e.target.value);
      f.slots[activeSlot][k] = val;
      panel.querySelector(`#v-${k}`).textContent = ` ${val}`;
      renderStripCanvas(document.getElementById("live-preview-canvas"));
    });
  });

  panel.querySelector("#r-bleed").addEventListener("input", (e) => {
    const f = state.selectedFrame;
    if (!f) return;
    const val = Number(e.target.value);
    f.bleed = val;
    panel.querySelector("#v-bleed").textContent = ` ${val}`;
    renderStripCanvas(document.getElementById("live-preview-canvas"));
  });

  panel.querySelector("#dbg-copy").addEventListener("click", () => {
    const f = state.selectedFrame;
    if (!f) return;
    const text =
      `name: "${f.name}",\nsrc: "${f.src}",\nbleed: ${f.bleed},\nslots: [\n` +
      f.slots.map((s) => `  { cx: ${s.cx}, cy: ${s.cy}, w: ${s.w}, h: ${s.h}, rot: ${s.rot} }`).join(",\n") +
      `\n]`;
    if (navigator.clipboard) navigator.clipboard.writeText(text);
    panel.querySelector("#dbg-copy").textContent = "Tersalin!";
    setTimeout(() => (panel.querySelector("#dbg-copy").textContent = "Salin Koordinat Frame"), 1200);
  });

  new MutationObserver(syncPanel).observe(document.getElementById("view-camera"), {
    attributes: true,
    attributeFilter: ["class"]
  });
  syncPanel();
}