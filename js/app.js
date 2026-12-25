(function () {
  const {
    THEMES,
    FRAMES,
    PATTERNS,
    STICKERS,
    getFiltersForTheme,
    getFilterById,
    buildFilterString,
    formatDateDot,
    sound,
    renderer,
  } = window.amira;

  const GALLERY_KEY = "amira_booth_gallery_v1";

  const state = {
    screen: "theme", // theme | booth | result
    themeId: "lucu",
    shotCount: 4,
    slots: [null, null, null, null], // { dataUrl }
    targetSlot: 0, // which slot gets filled next (manual retake or next empty)
    retakeMode: false,

    // Camera settings
    stream: null,
    demoMode: false,
    demoIndex: 0,
    mirror: true,
    timerSec: 3, // 0, 3, 5, 10
    showGrid: false,
    busy: false,

    // Look settings
    filterId: THEMES.lucu.defaultFilter,
    lighting: {
      brightness: 0,
      contrast: 0,
      saturate: 0,
      warmth: 0,
      glow: 0,
    },
    ringLightOn: false,
    ringColor: THEMES.lucu.ringColors[0].hex,
    ringPower: 70,

    // Frame & Decor
    frameId: THEMES.lucu.defaultFrame,
    frameColor: THEMES.lucu.defaultFrameColor,
    pattern: THEMES.lucu.defaultPattern,
    sticker: THEMES.lucu.defaultSticker,
    caption: THEMES.lucu.defaultCaption,
    showDate: true,
  };

  /* ---------- DOM HELPERS ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  /* ---------- GALLERY STORAGE ---------- */
  function readGallery() {
    try {
      const raw = localStorage.getItem(GALLERY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function writeGallery(items) {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(items.slice(0, 12)));
    } catch {
      showToast("Ruang penyimpanan browser penuh.");
    }
    updateGalleryCounts();
  }

  function updateGalleryCounts() {
    const count = readGallery().length;
    [
      "#landing-gallery-count",
      "#booth-gallery-count",
      "#result-gallery-count",
    ].forEach((sel) => {
      const el = $(sel);
      if (el) el.textContent = String(count);
    });
  }

  function renderGalleryModal() {
    const list = $("#gallery-list");
    const items = readGallery();
    if (!items.length) {
      list.innerHTML = `<div class="gallery-empty">Belum ada foto yang disimpan. Yuk jepret dulu lalu tekan "Simpan ke Galeri"!</div>`;
      return;
    }
    list.innerHTML = items
      .map(
        (item) => `
      <div class="gallery-item" data-gid="${item.id}">
        <img src="${item.dataUrl}" alt="Foto booth tersimpan" />
        <div class="gallery-item-meta">
          <span>${item.themeName}</span>
          <span>${item.date}</span>
        </div>
        <div class="gallery-item-actions">
          <button class="btn-secondary btn-sm" data-gallery-dl="${item.id}" type="button">Unduh</button>
          <button class="btn-chip-xs" data-gallery-del="${item.id}" type="button" title="Hapus">Hapus</button>
        </div>
      </div>
    `,
      )
      .join("");

    list.querySelectorAll("[data-gallery-dl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = readGallery().find((x) => x.id === btn.dataset.galleryDl);
        if (!found) return;
        triggerDownload(found.dataUrl, `amira-booth-${found.id}.png`);
        sound.playPop();
      });
    });

    list.querySelectorAll("[data-gallery-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = readGallery().filter(
          (x) => x.id !== btn.dataset.galleryDel,
        );
        writeGallery(next);
        renderGalleryModal();
        sound.playDelete();
        showToast("Foto dihapus dari galeri.");
      });
    });
  }

  /* ---------- THEME APPLICATION ---------- */
  function applyTheme(themeId, syncDefaults) {
    const theme = THEMES[themeId] || THEMES.lucu;
    state.themeId = theme.id;
    document.documentElement.setAttribute("data-theme", theme.id);

    if (syncDefaults) {
      state.filterId = theme.defaultFilter;
      state.frameId = theme.defaultFrame;
      state.frameColor = theme.defaultFrameColor;
      state.pattern = theme.defaultPattern;
      state.sticker = theme.defaultSticker;
      state.caption = theme.defaultCaption;
      state.ringColor = theme.ringColors[0].hex;
    }

    // Update landing summary
    const summary = $("#selected-theme-summary");
    if (summary) summary.textContent = `${theme.name} — ${theme.subtitle}`;

    const badge = $("#booth-theme-tag");
    if (badge) badge.textContent = theme.name;

    $$(".theme-pill").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.themeSwitch === theme.id);
    });

    $$(".theme-card").forEach((c) => {
      c.classList.toggle("is-selected", c.dataset.themeId === theme.id);
      c.setAttribute(
        "aria-checked",
        c.dataset.themeId === theme.id ? "true" : "false",
      );
    });

    const filterNote = $("#filter-theme-note");
    if (filterNote) {
      filterNote.textContent = `Rekomendasi teratas disesuaikan untuk tema ${theme.name} (${theme.subtitle}).`;
    }

    const capInput = $("#input-caption");
    const resCapInput = $("#result-caption-input");
    if (capInput && syncDefaults) capInput.value = state.caption;
    if (resCapInput && syncDefaults) resCapInput.value = state.caption;

    renderFilterGrid();
    renderFrameGrid();
    renderColorSwatches();
    renderPatternChips();
    renderStickerGrid();
    renderRingLightSwatches();
    applyLivePreviewEffects();
    updateDemoStageImage();
    updateMiniPreview();
    if (state.screen === "result") {
      renderResultControls();
      renderResultCanvas();
    }
  }

  /* ---------- LANDING THEME CARDS ---------- */
  function renderThemeCards() {
    const grid = $("#theme-grid");
    if (!grid) return;

    grid.innerHTML = Object.values(THEMES)
      .map((t) => {
        const fObj = getFilterById(t.defaultFilter);
        const isDarkFrame = t.defaultFrameColor === "#2B2320";
        const frameInk = isDarkFrame ? "#F6EADB" : t.palette.ink;
        const sample1 = renderer.createSamplePhoto(0, t.id);
        const sample2 = renderer.createSamplePhoto(2, t.id);
        const filterCss = buildFilterString(fObj, null);

        return `
        <button
          type="button"
          class="theme-card ${state.themeId === t.id ? "is-selected" : ""}"
          role="radio"
          aria-checked="${state.themeId === t.id ? "true" : "false"}"
          data-theme-id="${t.id}"
          style="
            --card-bg: ${t.palette.bg};
            --card-surface: ${t.palette.surface};
            --card-ink: ${t.palette.ink};
            --card-accent: ${t.palette.accent};
            --card-secondary: ${t.palette.secondary};
            --card-dot: ${t.palette.dot};
            --card-frame: ${t.defaultFrameColor};
            --card-frame-ink: ${frameInk};
          "
        >
          <span class="theme-card-badge">${t.badge}</span>
          <div class="theme-mini-stage">
            <div class="mini-strip">
              <div class="mini-strip-photo">
                <img src="${sample1}" alt="" style="width:100%;height:100%;object-fit:cover;filter:${filterCss}" />
              </div>
              <div class="mini-strip-photo">
                <img src="${sample2}" alt="" style="width:100%;height:100%;object-fit:cover;filter:${filterCss}" />
              </div>
              <div class="mini-strip-caption">${t.defaultCaption}</div>
            </div>
            <div class="mini-strip-side">
              <span class="mini-filter-chip">${fObj.name}</span>
              <span class="mini-filter-chip">${t.defaultFrame === "strip" ? "Strip 4" : t.defaultFrame === "grid" ? "Kolase" : t.defaultFrame === "film" ? "Roll Film" : "Polaroid"}</span>
            </div>
          </div>
          <div class="theme-card-title-row">
            <h3>${t.name}</h3>
            <span class="theme-subtitle">${t.subtitle}</span>
          </div>
          <p>${t.tagline}</p>
          <div class="theme-swatches">
            <div class="swatch-dots">
              <i style="background:${t.palette.bg}"></i>
              <i style="background:${t.palette.accent}"></i>
              <i style="background:${t.palette.secondary}"></i>
            </div>
            <span class="theme-check">${state.themeId === t.id ? "Dipilih ✓" : "Pilih tema"}</span>
          </div>
        </button>
      `;
      })
      .join("");

    grid.querySelectorAll(".theme-card").forEach((card) => {
      card.addEventListener("click", () => {
        sound.playPop();
        applyTheme(card.dataset.themeId, true);
        // Update check labels cleanly
        grid.querySelectorAll(".theme-card").forEach((c) => {
          const active = c.dataset.themeId === state.themeId;
          c.classList.toggle("is-selected", active);
          c.setAttribute("aria-checked", active ? "true" : "false");
          const lbl = c.querySelector(".theme-check");
          if (lbl) lbl.textContent = active ? "Dipilih ✓" : "Pilih tema";
        });
      });
    });
  }

  /* ---------- SCREEN SWITCHING ---------- */
  function goToScreen(name) {
    state.screen = name;
    $$(".screen").forEach((s) => s.classList.remove("is-active"));
    const target = $(`#screen-${name}`);
    if (target) target.classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (name === "booth") {
      if (!state.stream && !state.demoMode) {
        startCamera();
      }
      renderSlots();
      applyLivePreviewEffects();
      updateMiniPreview();
    } else if (name === "result") {
      renderResultControls();
      renderResultSlots();
      renderResultCanvas();
    }
  }

  /* ---------- CAMERA LIFECYCLE ---------- */
  async function startCamera() {
    const statusDot = $("#cam-status-dot");
    const statusText = $("#cam-status-text");
    const fallback = $("#camera-fallback");
    const fallbackMsg = $("#camera-fallback-msg");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      state.demoMode = false;
      statusDot.className = "status-dot";
      statusText.textContent = "Kamera tidak didukung";
      fallbackMsg.textContent =
        "Browser ini belum mendukung akses kamera langsung. Kamu bisa unggah foto sendiri atau pakai mode contoh.";
      fallback.hidden = false;
      return;
    }

    statusDot.className = "status-dot";
    statusText.textContent = "Menyiapkan kamera...";
    fallback.hidden = true;

    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      state.stream = stream;
      state.demoMode = false;
      const video = $("#video-feed");
      video.srcObject = stream;
      await video.play().catch(() => {});
      $(".viewfinder-frame").classList.remove("is-demo-mode");
      statusDot.className = "status-dot is-live";
      statusText.textContent = "Kamera aktif";
      fallback.hidden = true;
    } catch (err) {
      statusDot.className = "status-dot";
      statusText.textContent = "Kamera belum aktif";
      if (err && err.name === "NotAllowedError") {
        fallbackMsg.textContent =
          "Izin kamera ditolak. Aktifkan izin kamera di browser, atau unggah foto / pakai mode contoh dulu.";
      } else {
        fallbackMsg.textContent =
          "Kamera tidak ditemukan di perangkat ini. Kamu tetap bisa unggah foto atau coba mode contoh.";
      }
      fallback.hidden = false;
    }
  }

  function stopCamera() {
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }
  }

  function enableDemoMode() {
    stopCamera();
    state.demoMode = true;
    $("#camera-fallback").hidden = true;
    $(".viewfinder-frame").classList.add("is-demo-mode");
    $("#cam-status-dot").className = "status-dot is-demo";
    $("#cam-status-text").textContent = "Mode contoh aktif";
    updateDemoStageImage();
    showToast("Mode contoh aktif! Klik Jepret untuk coba frame & filter.");
  }

  function updateDemoStageImage() {
    if (!state.demoMode) return;
    const img = $("#sample-stage-img");
    if (img)
      img.src = renderer.createSamplePhoto(state.demoIndex % 4, state.themeId);
  }

  /* ---------- LIVE PREVIEW EFFECTS ---------- */
  function applyLivePreviewEffects() {
    const fObj = getFilterById(state.filterId);
    const filterCss = buildFilterString(fObj, state.lighting);
    const video = $("#video-feed");
    const demoImg = $("#sample-stage-img");

    [video, demoImg].forEach((el) => {
      if (!el) return;
      el.style.filter = filterCss;
      el.classList.toggle("is-mirrored", state.mirror);
    });

    // Tint layer
    const tintEl = $("#vf-tint");
    if (fObj.tint && fObj.tint.alpha > 0) {
      tintEl.style.backgroundColor = fObj.tint.color;
      tintEl.style.opacity = String(Math.min(0.45, fObj.tint.alpha * 1.8));
    } else if (Math.abs(state.lighting.warmth) > 4) {
      tintEl.style.backgroundColor =
        state.lighting.warmth > 0 ? "#FFB870" : "#80C4FF";
      tintEl.style.opacity = String(
        Math.min(0.28, Math.abs(state.lighting.warmth) / 140),
      );
    } else {
      tintEl.style.opacity = "0";
    }

    // Soft glow
    const glowVal = (fObj.glow || 0) + state.lighting.glow / 100;
    $("#vf-glow").style.opacity = String(Math.min(0.65, glowVal * 1.25));

    // Vignette
    $("#vf-vignette").style.opacity = String(
      Math.min(0.75, (fObj.vignette || 0) * 1.9),
    );

    // Grain
    $("#vf-grain").style.opacity = String(
      Math.min(0.45, (fObj.grain || 0) * 3),
    );

    // Grid
    $("#vf-grid").classList.toggle("is-on", state.showGrid);

    // Ring light bezel
    const vfWrap = $("#viewfinder-wrap");
    vfWrap.classList.toggle("has-ring-light", state.ringLightOn);
    vfWrap.style.setProperty("--ring-color", state.ringColor);
    vfWrap.style.setProperty("--ring-power", String(state.ringPower / 100));

    // Active filter pill
    const pill = $("#active-filter-pill");
    if (pill) pill.textContent = `Filter: ${fObj.name}`;

    // Mirror & Grid & Ring buttons
    $("#btn-mirror").classList.toggle("is-on", state.mirror);
    $("#btn-grid").classList.toggle("is-on", state.showGrid);
    $("#btn-ring").classList.toggle("is-on", state.ringLightOn);

    const ringSwitch = $("#btn-ring-switch");
    if (ringSwitch) {
      ringSwitch.classList.toggle("is-on", state.ringLightOn);
      ringSwitch.setAttribute(
        "aria-pressed",
        state.ringLightOn ? "true" : "false",
      );
      ringSwitch.textContent = state.ringLightOn ? "Nyala" : "Mati";
    }
  }

  /* ---------- CAPTURE & AUTO-SHOOT ---------- */
  function findNextEmptySlot() {
    for (let i = 0; i < state.shotCount; i++) {
      if (!state.slots[i]) return i;
    }
    return -1;
  }

  function updateTargetIndicator() {
    const pill = $("#target-slot-pill");
    const banner = $("#vf-retake-banner");
    const numEl = $("#retake-slot-num");
    const filled = countFilledSlots();

    if (state.retakeMode) {
      banner.hidden = false;
      numEl.textContent = String(state.targetSlot + 1);
      pill.textContent = `Ulang Kotak ${state.targetSlot + 1}`;
    } else {
      banner.hidden = true;
      if (filled >= state.shotCount) {
        pill.textContent = `Semua terisi (${filled}/${state.shotCount})`;
      } else {
        pill.textContent = `Kotak ${state.targetSlot + 1} dari ${state.shotCount}`;
      }
    }

    const prog = $("#slot-progress-text");
    if (prog) prog.textContent = `${filled}/${state.shotCount}`;

    const btnRes = $("#btn-go-result");
    if (btnRes) btnRes.disabled = filled === 0;

    const btnClear = $("#btn-clear-all-slots");
    if (btnClear) btnClear.disabled = filled === 0;

    const btnAuto = $("#btn-auto-shoot");
    if (btnAuto) {
      const remaining = state.shotCount - filled;
      btnAuto.disabled = state.busy || remaining <= 0;
      btnAuto.querySelector("span").textContent =
        remaining > 0 ? `Otomatis (${remaining})` : "Lengkap ✓";
    }
  }

  function countFilledSlots() {
    let n = 0;
    for (let i = 0; i < state.shotCount; i++) {
      if (state.slots[i]) n++;
    }
    return n;
  }

  function triggerFlash() {
    const flash = $("#vf-flash");
    flash.classList.remove("is-flashing");
    void flash.offsetWidth;
    flash.classList.add("is-flashing");
  }

  function captureRawFrame() {
    const canvas = $("#capture-canvas");
    const ctx = canvas.getContext("2d");

    if (state.demoMode || !state.stream) {
      const dataUrl = renderer.createSamplePhoto(
        state.demoIndex % 4,
        state.themeId,
      );
      state.demoIndex = (state.demoIndex + 1) % 4;
      updateDemoStageImage();
      return dataUrl;
    }

    const video = $("#video-feed");
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    canvas.width = vw;
    canvas.height = vh;
    ctx.save();
    if (state.mirror) {
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, vw, vh);
    ctx.restore();
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function runCountdown(seconds) {
    return new Promise((resolve) => {
      if (!seconds || seconds <= 0) {
        resolve();
        return;
      }
      const el = $("#vf-countdown");
      let left = seconds;
      const tick = () => {
        if (left <= 0) {
          el.classList.remove("is-visible");
          el.textContent = "";
          resolve();
          return;
        }
        el.textContent = String(left);
        el.classList.add("is-visible");
        sound.playTick(left === 1);
        left--;
        setTimeout(tick, 880);
      };
      tick();
    });
  }

  async function takeSingleShot() {
    if (state.busy) return;
    if (!state.stream && !state.demoMode) {
      showToast(
        "Aktifkan kamera, unggah foto, atau pakai mode contoh dulu ya.",
      );
      return;
    }

    // If all slots filled and not retaking, notify neatly
    let idx = state.targetSlot;
    if (!state.retakeMode && state.slots[idx]) {
      const nextEmpty = findNextEmptySlot();
      if (nextEmpty === -1) {
        showToast(
          "Semua kotak penuh! Klik Hapus/Ulang di foto yang ingin diganti.",
        );
        return;
      }
      idx = nextEmpty;
      state.targetSlot = idx;
    }

    state.busy = true;
    $("#btn-shutter").disabled = true;
    $("#btn-auto-shoot").disabled = true;

    await runCountdown(state.timerSec);
    triggerFlash();
    sound.playShutter();
    const dataUrl = captureRawFrame();
    state.slots[idx] = { dataUrl };

    const wasRetake = state.retakeMode;
    state.retakeMode = false;

    const nextEmpty = findNextEmptySlot();
    state.targetSlot =
      nextEmpty === -1 ? Math.min(idx, state.shotCount - 1) : nextEmpty;

    state.busy = false;
    $("#btn-shutter").disabled = false;

    renderSlots();
    updateMiniPreview();

    if (wasRetake) {
      showToast(`Foto kotak ${idx + 1} berhasil diganti!`);
    } else if (nextEmpty === -1) {
      sound.playSuccess();
      showToast('Semua foto selesai! Klik "Lihat Hasil" untuk simpan.');
    }
  }

  async function runAutoShoot() {
    if (state.busy) return;
    if (!state.stream && !state.demoMode) {
      showToast("Aktifkan kamera atau pakai mode contoh dulu ya.");
      return;
    }
    const emptyCount = state.shotCount - countFilledSlots();
    if (emptyCount <= 0) {
      showToast("Semua kotak sudah terisi!");
      return;
    }
    const origTimer = state.timerSec;
    const shootTimer = origTimer === 0 ? 2 : Math.min(origTimer, 3);
    state.timerSec = shootTimer;

    while (findNextEmptySlot() !== -1) {
      state.targetSlot = findNextEmptySlot();
      renderSlots();
      await takeSingleShot();
      if (findNextEmptySlot() !== -1) {
        await new Promise((r) => setTimeout(r, 650));
      }
    }
    state.timerSec = origTimer;
    updateTimerButton();
  }

  /* ---------- SLOT RENDERING (DELETE & RETAKE PER PHOTO) ---------- */
  function deleteSlot(idx) {
    if (!state.slots[idx]) return;
    state.slots[idx] = null;
    state.targetSlot = idx;
    state.retakeMode = true;
    sound.playDelete();
    renderSlots();
    updateMiniPreview();
    if (state.screen === "result") {
      renderResultSlots();
      renderResultCanvas();
    }
    showToast(`Foto ${idx + 1} dihapus. Siap untuk foto ulang!`);
  }

  function startRetakeSlot(idx) {
    state.targetSlot = idx;
    state.retakeMode = true;
    sound.playPop();
    if (state.screen === "result") {
      goToScreen("booth");
    }
    renderSlots();
    showToast(`Fokus foto ulang untuk kotak ${idx + 1}. Tekan Jepret!`);
  }

  function renderSlots() {
    const grid = $("#slot-grid");
    if (!grid) return;

    const filterCss = buildFilterString(
      getFilterById(state.filterId),
      state.lighting,
    );
    const items = [];
    for (let i = 0; i < state.shotCount; i++) {
      const slot = state.slots[i];
      const isTarget = i === state.targetSlot && (state.retakeMode || !slot);
      items.push(`
        <div class="slot-card ${slot ? "" : "is-empty"} ${isTarget ? "is-target" : ""}">
          <div class="slot-thumb" data-slot-select="${i}" title="Pilih kotak ${i + 1}">
            <span class="slot-num">#${i + 1}</span>
            ${
              slot
                ? `<img src="${slot.dataUrl}" alt="Foto kotak ${i + 1}" style="filter:${filterCss}" />`
                : `<span class="slot-placeholder">${isTarget ? "Siap<br>Jepret" : "Kosong"}</span>`
            }
          </div>
          <div class="slot-actions">
            <button type="button" class="slot-btn" data-slot-retake="${i}" title="Foto ulang kotak ${i + 1}">
              Ulang
            </button>
            <button type="button" class="slot-btn is-delete" data-slot-delete="${i}" ${slot ? "" : "disabled"} title="Hapus foto kotak ${i + 1}">
              Hapus
            </button>
          </div>
        </div>
      `);
    }
    grid.style.gridTemplateColumns =
      state.shotCount <= 2
        ? `repeat(${state.shotCount}, minmax(0, 1fr))`
        : state.shotCount === 3
          ? "repeat(3, minmax(0, 1fr))"
          : "repeat(4, minmax(0, 1fr))";
    grid.innerHTML = items.join("");

    grid.querySelectorAll("[data-slot-select]").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = Number(el.dataset.slotSelect);
        state.targetSlot = idx;
        state.retakeMode = Boolean(state.slots[idx]);
        renderSlots();
        sound.playPop();
      });
    });

    grid.querySelectorAll("[data-slot-retake]").forEach((btn) => {
      btn.addEventListener("click", () =>
        startRetakeSlot(Number(btn.dataset.slotRetake)),
      );
    });

    grid.querySelectorAll("[data-slot-delete]").forEach((btn) => {
      btn.addEventListener("click", () =>
        deleteSlot(Number(btn.dataset.slotDelete)),
      );
    });

    updateTargetIndicator();
  }

  /* ---------- PANEL RENDERERS ---------- */
  function renderFilterGrid() {
    const grid = $("#filter-grid");
    if (!grid) return;
    const list = getFiltersForTheme(state.themeId);

    grid.innerHTML = list
      .map((f) => {
        const isRec = f.id !== "asli" && f.themes.includes(state.themeId);
        const css = buildFilterString(f, null);
        return `
        <button type="button" class="filter-card ${state.filterId === f.id ? "is-active" : ""}" data-filter-id="${f.id}">
          <div class="filter-swatch" style="filter:${css}">
            <div class="filter-swatch-inner">
              <span class="filter-swatch-dot" style="background:#F7A8B8"></span>
              <span class="filter-swatch-dot" style="background:#FFE18C"></span>
              <span class="filter-swatch-dot" style="background:#93C7A9"></span>
            </div>
            ${isRec ? `<span class="filter-rec-badge">Cocok</span>` : ""}
          </div>
          <div class="filter-card-meta">
            <span class="filter-card-name">${f.name}</span>
            <span class="filter-card-tag">${f.tag}</span>
          </div>
        </button>
      `;
      })
      .join("");

    grid.querySelectorAll(".filter-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterId = btn.dataset.filterId;
        sound.playPop();
        renderFilterGrid();
        applyLivePreviewEffects();
        renderSlots();
        updateMiniPreview();
      });
    });
  }

  function frameThumbSvg(id) {
    if (id === "strip") {
      return `<svg viewBox="0 0 60 66" width="54" height="58" fill="none">
        <rect x="16" y="4" width="28" height="58" rx="4" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.2"/>
        <rect x="20" y="9" width="20" height="10" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
        <rect x="20" y="22" width="20" height="10" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
        <rect x="20" y="35" width="20" height="10" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
        <rect x="20" y="48" width="20" height="8" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.6"/>
      </svg>`;
    }
    if (id === "grid") {
      return `<svg viewBox="0 0 70 64" width="60" height="56" fill="none">
        <rect x="8" y="6" width="54" height="52" rx="6" fill="var(--soft)" stroke="var(--ink)" stroke-width="2.2" stroke-dasharray="4 3"/>
        <rect x="14" y="13" width="19" height="16" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.7"/>
        <rect x="37" y="13" width="19" height="16" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.7"/>
        <rect x="14" y="33" width="19" height="16" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.7"/>
        <rect x="37" y="33" width="19" height="16" rx="2" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.7"/>
        <rect x="4" y="3" width="18" height="7" transform="rotate(-18 4 3)" fill="var(--secondary)" stroke="var(--ink)" stroke-width="1.2"/>
      </svg>`;
    }
    if (id === "film") {
      return `<svg viewBox="0 0 64 66" width="56" height="58" fill="none">
        <rect x="11" y="4" width="42" height="58" rx="3" fill="var(--ink)" stroke="var(--ink)" stroke-width="2"/>
        <rect x="15" y="9" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="15" y="21" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="15" y="33" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="15" y="45" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="45" y="9" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="45" y="21" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="45" y="33" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="45" y="45" width="4" height="6" rx="1" fill="var(--surface)"/>
        <rect x="22" y="9" width="20" height="13" rx="1.5" fill="var(--soft)"/>
        <rect x="22" y="25" width="20" height="13" rx="1.5" fill="var(--soft)"/>
        <rect x="22" y="41" width="20" height="13" rx="1.5" fill="var(--soft)"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 64 66" width="56" height="58" fill="none">
      <rect x="11" y="4" width="42" height="58" rx="4" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.2"/>
      <rect x="16" y="10" width="32" height="34" rx="2" fill="var(--soft)" stroke="var(--ink)" stroke-width="1.8"/>
      <path d="M23 53h18" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`;
  }

  function renderFrameGrid() {
    const grid = $("#frame-grid");
    if (!grid) return;
    grid.innerHTML = FRAMES.map(
      (fr) => `
      <button type="button" class="frame-card ${state.frameId === fr.id ? "is-active" : ""}" data-frame-id="${fr.id}">
        <div class="frame-svg-box">${frameThumbSvg(fr.id)}</div>
        <strong>${fr.name}</strong>
        <span>${fr.desc}</span>
      </button>
    `,
    ).join("");

    grid.querySelectorAll(".frame-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.frameId = btn.dataset.frameId;
        sound.playPop();
        renderFrameGrid();
        updateMiniPreview();
        if (state.screen === "result") {
          renderResultControls();
          renderResultCanvas();
        }
      });
    });
  }

  function renderColorSwatches() {
    const theme = THEMES[state.themeId] || THEMES.lucu;
    const container = $("#frame-color-swatches");
    if (!container) return;
    container.innerHTML = theme.frameColors
      .map(
        (c) => `
      <button
        type="button"
        class="color-swatch ${state.frameColor === c.hex ? "is-active" : ""}"
        style="background:${c.hex}"
        title="${c.name}"
        aria-label="${c.name}"
        data-frame-color="${c.hex}"
      ></button>
    `,
      )
      .join("");
    container.querySelectorAll("[data-frame-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.frameColor = btn.dataset.frameColor;
        sound.playPop();
        renderColorSwatches();
        updateMiniPreview();
        if (state.screen === "result") {
          renderResultControls();
          renderResultCanvas();
        }
      });
    });
  }

  function renderRingLightSwatches() {
    const theme = THEMES[state.themeId] || THEMES.lucu;
    const container = $("#ring-color-swatches");
    if (!container) return;
    container.innerHTML = theme.ringColors
      .map(
        (c) => `
      <button
        type="button"
        class="color-swatch ${state.ringColor === c.hex ? "is-active" : ""}"
        style="background:${c.hex}"
        title="Lampu ${c.name}"
        aria-label="Lampu ${c.name}"
        data-ring-color="${c.hex}"
      ></button>
    `,
      )
      .join("");
    container.querySelectorAll("[data-ring-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ringColor = btn.dataset.ringColor;
        state.ringLightOn = true;
        sound.playPop();
        renderRingLightSwatches();
        applyLivePreviewEffects();
      });
    });
  }

  function renderPatternChips() {
    const container = $("#pattern-chips");
    if (!container) return;
    container.innerHTML = PATTERNS.map(
      (p) => `
      <button type="button" class="opt-chip ${state.pattern === p.id ? "is-active" : ""}" data-pattern-id="${p.id}">${p.name}</button>
    `,
    ).join("");
    container.querySelectorAll("[data-pattern-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pattern = btn.dataset.patternId;
        sound.playPop();
        renderPatternChips();
        updateMiniPreview();
        if (state.screen === "result") renderResultCanvas();
      });
    });
  }

  function stickerIconSvg(id) {
    if (id === "pita")
      return `<svg viewBox="0 0 28 22" width="24" height="19" fill="var(--accent)" stroke="var(--ink)" stroke-width="1.8"><path d="M14 11C7 3 2 12 12 14M14 11c7-8 12 1 2 3"/><circle cx="14" cy="11" r="2.8" fill="var(--secondary)"/></svg>`;
    if (id === "hati")
      return `<svg viewBox="0 0 24 22" width="20" height="19" fill="var(--accent)" stroke="var(--ink)" stroke-width="1.8"><path d="M12 19S3 13 3 7.5A4.5 4.5 0 0112 6a4.5 4.5 0 019 1.5C21 13 12 19 12 19z"/></svg>`;
    if (id === "bintang")
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="var(--secondary)" stroke="var(--ink)" stroke-width="1.8"><path d="M12 2.5Q13 11 21.5 12Q13 13 12 21.5Q11 13 2.5 12Q11 11 12 2.5z"/></svg>`;
    if (id === "bunga")
      return `<svg viewBox="0 0 24 24" width="20" height="20" fill="#fff" stroke="var(--ink)" stroke-width="1.6"><circle cx="12" cy="6.5" r="3.4"/><circle cx="17" cy="9.5" r="3.4"/><circle cx="17" cy="14.8" r="3.4"/><circle cx="12" cy="17.8" r="3.4"/><circle cx="7" cy="14.8" r="3.4"/><circle cx="7" cy="9.5" r="3.4"/><circle cx="12" cy="12" r="3.4" fill="var(--secondary)"/></svg>`;
    if (id === "kafe")
      return `<svg viewBox="0 0 24 22" width="20" height="19" fill="var(--secondary)" stroke="var(--ink)" stroke-width="1.7"><path d="M5 9h12l-1.5 8h-9z"/><path d="M17 11a2.5 2.5 0 010 4" fill="none"/><path d="M9 5c0-1.5 1-2 1-3M13 5c0-1.5 1-2 1-3" fill="none" stroke-linecap="round"/></svg>`;
    return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="var(--ink)" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M7 17L17 7"/></svg>`;
  }

  function renderStickerGrid() {
    const grid = $("#sticker-grid");
    if (!grid) return;
    grid.innerHTML = STICKERS.map(
      (s) => `
      <button type="button" class="sticker-btn ${state.sticker === s.id ? "is-active" : ""}" data-sticker-id="${s.id}">
        ${stickerIconSvg(s.id)}
        <span>${s.name}</span>
      </button>
    `,
    ).join("");
    grid.querySelectorAll("[data-sticker-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sticker = btn.dataset.stickerId;
        sound.playPop();
        renderStickerGrid();
        updateMiniPreview();
        if (state.screen === "result") {
          renderResultControls();
          renderResultCanvas();
        }
      });
    });
  }

  function updateMiniPreview() {
    const canvas = $("#mini-frame-preview");
    if (!canvas) return;
    renderer.renderComposition(canvas, {
      slots: state.slots,
      shotCount: state.shotCount,
      themeId: state.themeId,
      frameId: state.frameId,
      frameColor: state.frameColor,
      pattern: state.pattern,
      filterId: state.filterId,
      lighting: state.lighting,
      sticker: state.sticker,
      caption: state.caption,
      showDate: state.showDate,
    });
  }

  /* ---------- RESULT STUDIO ---------- */
  function renderResultCanvas() {
    const canvas = $("#result-canvas");
    if (!canvas) return;
    renderer.renderComposition(canvas, {
      slots: state.slots,
      shotCount: state.shotCount,
      themeId: state.themeId,
      frameId: state.frameId,
      frameColor: state.frameColor,
      pattern: state.pattern,
      filterId: state.filterId,
      lighting: state.lighting,
      sticker: state.sticker,
      caption: state.caption,
      showDate: state.showDate,
    });
  }

  function renderResultControls() {
    const theme = THEMES[state.themeId] || THEMES.lucu;

    const frameBox = $("#result-frame-chips");
    frameBox.innerHTML = FRAMES.map(
      (f) => `
      <button type="button" class="opt-chip ${state.frameId === f.id ? "is-active" : ""}" data-rf="${f.id}">${f.name}</button>
    `,
    ).join("");
    frameBox.querySelectorAll("[data-rf]").forEach((b) => {
      b.addEventListener("click", () => {
        state.frameId = b.dataset.rf;
        sound.playPop();
        renderResultControls();
        renderFrameGrid();
        renderResultCanvas();
      });
    });

    const colorBox = $("#result-color-swatches");
    colorBox.innerHTML = theme.frameColors
      .map(
        (c) => `
      <button type="button" class="color-swatch ${state.frameColor === c.hex ? "is-active" : ""}" style="background:${c.hex}" title="${c.name}" data-rc="${c.hex}"></button>
    `,
      )
      .join("");
    colorBox.querySelectorAll("[data-rc]").forEach((b) => {
      b.addEventListener("click", () => {
        state.frameColor = b.dataset.rc;
        sound.playPop();
        renderResultControls();
        renderColorSwatches();
        renderResultCanvas();
      });
    });

    const filterBox = $("#result-filter-chips");
    filterBox.innerHTML = getFiltersForTheme(state.themeId)
      .map(
        (f) => `
      <button type="button" class="opt-chip ${state.filterId === f.id ? "is-active" : ""}" data-rfilt="${f.id}">${f.name}</button>
    `,
      )
      .join("");
    filterBox.querySelectorAll("[data-rfilt]").forEach((b) => {
      b.addEventListener("click", () => {
        state.filterId = b.dataset.rfilt;
        sound.playPop();
        renderResultControls();
        renderFilterGrid();
        applyLivePreviewEffects();
        renderResultCanvas();
      });
    });

    const stickerBox = $("#result-sticker-chips");
    stickerBox.innerHTML = STICKERS.map(
      (s) => `
      <button type="button" class="opt-chip ${state.sticker === s.id ? "is-active" : ""}" data-rst="${s.id}">${s.name}</button>
    `,
    ).join("");
    stickerBox.querySelectorAll("[data-rst]").forEach((b) => {
      b.addEventListener("click", () => {
        state.sticker = b.dataset.rst;
        sound.playPop();
        renderResultControls();
        renderStickerGrid();
        renderResultCanvas();
      });
    });

    $("#result-caption-input").value = state.caption;
  }

  function renderResultSlots() {
    const list = $("#result-slots");
    const items = [];
    for (let i = 0; i < state.shotCount; i++) {
      const slot = state.slots[i];
      items.push(`
        <div class="result-slot-item">
          ${
            slot
              ? `<img src="${slot.dataUrl}" alt="Foto ${i + 1}" />`
              : `<div class="result-slot-empty">Kotak ${i + 1} kosong</div>`
          }
          <div class="slot-actions">
            <button type="button" class="slot-btn" data-res-retake="${i}">Ulang</button>
            <button type="button" class="slot-btn is-delete" data-res-del="${i}" ${slot ? "" : "disabled"}>Hapus</button>
          </div>
        </div>
      `);
    }
    list.innerHTML = items.join("");

    list.querySelectorAll("[data-res-retake]").forEach((b) => {
      b.addEventListener("click", () =>
        startRetakeSlot(Number(b.dataset.resRetake)),
      );
    });
    list.querySelectorAll("[data-res-del]").forEach((b) => {
      b.addEventListener("click", () => deleteSlot(Number(b.dataset.resDel)));
    });
  }

  /* ---------- DOWNLOAD & SAVE ---------- */
  function triggerDownload(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadResult(format) {
    const canvas = $("#result-canvas");
    const isJpg = format === "jpg";
    const mime = isJpg ? "image/jpeg" : "image/png";
    const dataUrl = canvas.toDataURL(mime, 0.94);
    const stamp = formatDateDot(new Date()).replace(/\./g, "-");
    triggerDownload(
      dataUrl,
      `amira-booth-${state.themeId}-${state.frameId}-${stamp}.${isJpg ? "jpg" : "png"}`,
    );
    sound.playSuccess();
    showToast(`Foto berhasil disimpan (${isJpg ? "JPG" : "PNG"})!`);
  }

  function saveToGallery() {
    const canvas = $("#result-canvas");
    // Save compact sharp preview so localStorage stays happy
    const thumbCanvas = document.createElement("canvas");
    const maxSide = 760;
    const ratio = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
    thumbCanvas.width = Math.round(canvas.width * ratio);
    thumbCanvas.height = Math.round(canvas.height * ratio);
    const tctx = thumbCanvas.getContext("2d");
    tctx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

    const items = readGallery();
    items.unshift({
      id: String(Date.now()),
      themeName: THEMES[state.themeId].name,
      date: formatDateDot(new Date()),
      dataUrl: thumbCanvas.toDataURL("image/jpeg", 0.86),
    });
    writeGallery(items);
    sound.playSuccess();
    showToast("Tersimpan di Galeri Kenangan!");
  }

  /* ---------- UPLOAD PHOTO ---------- */
  function handleFileUpload(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const idx = state.retakeMode
        ? state.targetSlot
        : findNextEmptySlot() === -1
          ? 0
          : findNextEmptySlot();
      state.slots[idx] = { dataUrl: e.target.result };
      state.retakeMode = false;
      const next = findNextEmptySlot();
      state.targetSlot = next === -1 ? idx : next;
      sound.playShutter();
      renderSlots();
      updateMiniPreview();
      showToast(`Foto dimasukkan ke kotak ${idx + 1}.`);
    };
    reader.readAsDataURL(file);
  }

  /* ---------- TIMER LABEL ---------- */
  function updateTimerButton() {
    const lbl = $("#timer-label");
    if (lbl)
      lbl.textContent = state.timerSec === 0 ? "Mati" : `${state.timerSec} dtk`;
    $("#btn-timer").classList.toggle("is-on", state.timerSec > 0);
  }

  /* ---------- EVENT WIRING ---------- */
  function bindEvents() {
    // Landing -> Booth
    $("#btn-enter-booth").addEventListener("click", () => {
      sound.playPop();
      goToScreen("booth");
    });

    // Back to theme picker
    $("#btn-back-theme").addEventListener("click", () => {
      sound.playPop();
      goToScreen("theme");
    });

    // Quick theme switcher in booth topbar
    $$(".theme-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        sound.playPop();
        applyTheme(pill.dataset.themeSwitch, true);
        showToast(`Tema diganti ke ${THEMES[state.themeId].name}!`);
      });
    });

    // Sound toggle
    $("#btn-toggle-sound").addEventListener("click", () => {
      const next = !sound.isMuted();
      sound.setMuted(next);
      $(".icon-sound-on").style.display = next ? "none" : "";
      $(".icon-sound-off").style.display = next ? "" : "none";
      if (!next) sound.playPop();
      showToast(next ? "Suara dimatikan" : "Suara diaktifkan");
    });

    // Camera quick tools
    $("#btn-mirror").addEventListener("click", () => {
      state.mirror = !state.mirror;
      sound.playPop();
      applyLivePreviewEffects();
    });

    $("#btn-timer").addEventListener("click", () => {
      const seq = [3, 5, 10, 0];
      const nextIdx = (seq.indexOf(state.timerSec) + 1) % seq.length;
      state.timerSec = seq[nextIdx];
      sound.playPop();
      updateTimerButton();
    });

    $("#btn-grid").addEventListener("click", () => {
      state.showGrid = !state.showGrid;
      sound.playPop();
      applyLivePreviewEffects();
    });

    const toggleRing = () => {
      state.ringLightOn = !state.ringLightOn;
      sound.playPop();
      applyLivePreviewEffects();
    };
    $("#btn-ring").addEventListener("click", toggleRing);
    $("#btn-ring-switch").addEventListener("click", toggleRing);

    // Fallback buttons
    $("#btn-retry-camera").addEventListener("click", startCamera);
    $("#btn-demo-mode").addEventListener("click", () => {
      sound.playPop();
      enableDemoMode();
    });
    $("#btn-upload-fallback").addEventListener("click", () => {
      $("#input-upload-photo").click();
    });
    $("#input-upload-photo").addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        handleFileUpload(e.target.files[0]);
        e.target.value = "";
      }
    });

    // Shot count selector
    $$("[data-shot-count]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.shotCount = Number(btn.dataset.shotCount);
        $$("[data-shot-count]").forEach((b) =>
          b.classList.toggle(
            "is-active",
            Number(b.dataset.shotCount) === state.shotCount,
          ),
        );
        state.retakeMode = false;
        const next = findNextEmptySlot();
        state.targetSlot = next === -1 ? 0 : next;
        sound.playPop();
        renderSlots();
        updateMiniPreview();
      });
    });

    // Shutter & Auto-shoot
    $("#btn-shutter").addEventListener("click", takeSingleShot);
    $("#btn-auto-shoot").addEventListener("click", runAutoShoot);
    $("#btn-cancel-retake").addEventListener("click", () => {
      state.retakeMode = false;
      const next = findNextEmptySlot();
      if (next !== -1) state.targetSlot = next;
      renderSlots();
      sound.playPop();
    });

    // Inline clear-all confirm in booth tray
    $("#btn-clear-all-slots").addEventListener("click", () => {
      $("#clear-all-confirm").hidden = false;
    });
    $("#btn-cancel-clear-all").addEventListener("click", () => {
      $("#clear-all-confirm").hidden = true;
    });
    $("#btn-confirm-clear-all").addEventListener("click", () => {
      state.slots = [null, null, null, null];
      state.targetSlot = 0;
      state.retakeMode = false;
      $("#clear-all-confirm").hidden = true;
      sound.playDelete();
      renderSlots();
      updateMiniPreview();
      showToast("Semua foto dihapus. Yuk mulai ulang!");
    });

    // Go to result
    $("#btn-go-result").addEventListener("click", () => {
      sound.playPop();
      goToScreen("result");
    });
    $("#btn-back-booth").addEventListener("click", () => {
      sound.playPop();
      goToScreen("booth");
    });

    // Panel Tabs
    $$(".panel-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const name = tab.dataset.tab;
        $$(".panel-tab").forEach((t) => {
          const active = t.dataset.tab === name;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        $$(".tab-pane").forEach((p) =>
          p.classList.toggle("is-active", p.id === `tab-${name}`),
        );
        sound.playPop();
        if (name === "decor") updateMiniPreview();
      });
    });

    // Lighting sliders
    ["brightness", "contrast", "saturate", "warmth", "glow"].forEach((key) => {
      const sl = $(`#sl-${key}`);
      const out = $(`#out-${key}`);
      sl.addEventListener("input", () => {
        state.lighting[key] = Number(sl.value);
        out.textContent =
          Number(sl.value) > 0 && key !== "glow" ? `+${sl.value}` : sl.value;
        applyLivePreviewEffects();
        renderSlots();
      });
    });

    $("#btn-reset-lighting").addEventListener("click", () => {
      state.lighting = {
        brightness: 0,
        contrast: 0,
        saturate: 0,
        warmth: 0,
        glow: 0,
      };
      ["brightness", "contrast", "saturate", "warmth", "glow"].forEach(
        (key) => {
          $(`#sl-${key}`).value = "0";
          $(`#out-${key}`).textContent = "0";
        },
      );
      sound.playPop();
      applyLivePreviewEffects();
      renderSlots();
      showToast("Pencahayaan dikembalikan normal.");
    });

    $("#sl-ring-power").addEventListener("input", (e) => {
      state.ringPower = Number(e.target.value);
      $("#out-ring-power").textContent = `${state.ringPower}%`;
      applyLivePreviewEffects();
    });

    // Caption & Date
    const syncCaption = (val) => {
      state.caption = val;
      $("#input-caption").value = val;
      $("#result-caption-input").value = val;
      updateMiniPreview();
      if (state.screen === "result") renderResultCanvas();
    };
    $("#input-caption").addEventListener("input", (e) =>
      syncCaption(e.target.value),
    );
    $("#result-caption-input").addEventListener("input", (e) =>
      syncCaption(e.target.value),
    );

    $("#btn-toggle-date").addEventListener("click", () => {
      state.showDate = !state.showDate;
      const btn = $("#btn-toggle-date");
      btn.classList.toggle("is-on", state.showDate);
      btn.setAttribute("aria-pressed", state.showDate ? "true" : "false");
      btn.textContent = state.showDate ? "Aktif" : "Mati";
      sound.playPop();
      updateMiniPreview();
      if (state.screen === "result") renderResultCanvas();
    });

    // Result actions
    $("#btn-download-png").addEventListener("click", () =>
      downloadResult("png"),
    );
    $("#btn-download-jpg").addEventListener("click", () =>
      downloadResult("jpg"),
    );
    $("#btn-save-gallery").addEventListener("click", saveToGallery);

    $("#btn-result-retake-all").addEventListener("click", () => {
      $("#result-slot-confirm").hidden = false;
    });
    $("#btn-cancel-result-reset").addEventListener("click", () => {
      $("#result-slot-confirm").hidden = true;
    });
    $("#btn-confirm-result-reset").addEventListener("click", () => {
      state.slots = [null, null, null, null];
      state.targetSlot = 0;
      state.retakeMode = false;
      $("#result-slot-confirm").hidden = true;
      sound.playDelete();
      goToScreen("booth");
      showToast("Siap untuk sesi foto baru!");
    });

    // Gallery modal
    const openGallery = () => {
      renderGalleryModal();
      $("#modal-gallery").hidden = false;
      sound.playPop();
    };
    [
      "#btn-landing-gallery",
      "#btn-open-gallery",
      "#btn-open-gallery-result",
    ].forEach((sel) => {
      $(sel).addEventListener("click", openGallery);
    });
    $("#btn-close-gallery").addEventListener("click", () => {
      $("#modal-gallery").hidden = true;
    });
    $("#modal-gallery").addEventListener("click", (e) => {
      if (e.target.id === "modal-gallery") $("#modal-gallery").hidden = true;
    });

    // Keyboard shortcut: Space to shutter while in booth
    window.addEventListener("keydown", (e) => {
      if (state.screen !== "booth") return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
        return;
      if (e.code === "Space" && $("#modal-gallery").hidden) {
        e.preventDefault();
        takeSingleShot();
      }
    });
  }

  /* ---------- INIT ---------- */
  function init() {
    $("#date-preview-label").textContent = formatDateDot(new Date());
    renderThemeCards();
    applyTheme(state.themeId, true);
    updateTimerButton();
    updateGalleryCounts();
    renderSlots();
    bindEvents();
  }

  init();
})();
