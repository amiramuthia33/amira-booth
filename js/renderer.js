(function () {
  const { THEMES, getFilterById, buildFilterString, formatDateDot } =
    window.amira;

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function isDarkHex(hex) {
    if (!hex || hex.length < 7) return false;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 145;
  }

  function getContrastInk(frameHex, theme) {
    if (isDarkHex(frameHex)) return "#FBF4EA";
    return theme ? theme.palette.ink : "#3D2B2F";
  }

  function drawPattern(ctx, w, h, pattern, isDark) {
    if (!pattern || pattern === "plain") return;
    ctx.save();
    const color = isDark ? "rgba(255,255,255,0.11)" : "rgba(60,40,45,0.085)";

    if (pattern === "dots") {
      ctx.fillStyle = color;
      const step = 28;
      for (let y = 14; y < h; y += step) {
        for (let x = 14; x < w; x += step) {
          ctx.beginPath();
          ctx.arc(x + (Math.floor(y / step) % 2) * 10, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === "grid") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      const step = 34;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else if (pattern === "stripe") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 10;
      const step = 36;
      for (let x = -h; x < w + h; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.65, h);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawWashiTape(ctx, x, y, width, height, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(40,28,28,0.14)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    const hw = width / 2;
    const hh = height / 2;
    ctx.moveTo(-hw + 3, -hh);
    ctx.lineTo(hw - 3, -hh);
    ctx.lineTo(hw, -hh * 0.4);
    ctx.lineTo(hw - 4, 0);
    ctx.lineTo(hw, hh * 0.45);
    ctx.lineTo(hw - 3, hh);
    ctx.lineTo(-hw + 3, hh);
    ctx.lineTo(-hw, hh * 0.45);
    ctx.lineTo(-hw + 4, 0);
    ctx.lineTo(-hw, -hh * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* ---- Hand-drawn Vector Stickers ---- */
  function drawBow(ctx, x, y, s, color, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = ink;
    ctx.fillStyle = color;

    // Tails
    ctx.beginPath();
    ctx.moveTo(-4, 4);
    ctx.quadraticCurveTo(-12, 16, -15, 22);
    ctx.lineTo(-5, 19);
    ctx.lineTo(-1, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.quadraticCurveTo(12, 16, 15, 22);
    ctx.lineTo(5, 19);
    ctx.lineTo(1, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left loop
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-18, -17, -26, 8, -2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right loop
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(18, -17, 26, 8, 2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Knot
    ctx.beginPath();
    ctx.arc(0, 2, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = "#FFE58A";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawHeart(ctx, x, y, s, color, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-20, -2, -20, -18, 0, -6);
    ctx.bezierCurveTo(20, -18, 20, -2, 0, 12);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.fill();
    ctx.stroke();
    // Little highlight
    ctx.beginPath();
    ctx.arc(-6, -5, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(ctx, x, y, s, color, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(2, -2, 16, 0);
    ctx.quadraticCurveTo(2, 2, 0, 16);
    ctx.quadraticCurveTo(-2, 2, -16, 0);
    ctx.quadraticCurveTo(-2, -2, 0, -16);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawDaisy(ctx, x, y, s, petalColor, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.fillStyle = petalColor;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, -11, 5.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
    ctx.fillStyle = "#FFD95A";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCup(ctx, x, y, s, color, ink) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    // Steam
    [-6, 1, 8].forEach((sx, idx) => {
      ctx.beginPath();
      ctx.moveTo(sx, -14);
      ctx.quadraticCurveTo(sx + (idx % 2 === 0 ? -3 : 3), -20, sx, -26);
      ctx.stroke();
    });
    // Handle
    ctx.beginPath();
    ctx.arc(13, 0, 6.5, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    // Cup body
    ctx.beginPath();
    ctx.moveTo(-13, -9);
    ctx.lineTo(13, -9);
    ctx.lineTo(10, 10);
    ctx.quadraticCurveTo(0, 14, -10, 10);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
    // Saucer
    ctx.beginPath();
    ctx.ellipse(0, 13.5, 16, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF9EE";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawStickersForFrame(ctx, w, h, stickerType, theme, isDark, layout) {
    if (!stickerType || stickerType === "none") return;
    const ink = isDark ? "#FFF6EC" : theme.palette.ink;
    const accent = theme.palette.accent;
    const sec = theme.palette.secondary;

    const spots =
      layout === "strip"
        ? [
            { x: w - 42, y: 50, s: 0.95, r: 0.2 },
            { x: 42, y: h - 102, s: 0.9, r: -0.22 },
            { x: w - 46, y: h * 0.42, s: 0.72, r: 0.16 },
            { x: 34, y: h * 0.28, s: 0.65, r: -0.15 },
          ]
        : [
            { x: w - 46, y: 48, s: 0.96, r: 0.18 },
            { x: 46, y: h - 56, s: 0.94, r: -0.18 },
            { x: w - 48, y: h - 58, s: 0.8, r: 0.14 },
            { x: 40, y: 44, s: 0.72, r: -0.16 },
          ];

    spots.forEach((sp, i) => {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.r);
      if (stickerType === "pita") {
        if (i % 2 === 0) drawBow(ctx, 0, 0, sp.s, accent, ink);
        else drawHeart(ctx, 0, 0, sp.s * 0.85, i === 1 ? "#FF9EB6" : sec, ink);
      } else if (stickerType === "hati") {
        drawHeart(
          ctx,
          0,
          0,
          sp.s * 0.92,
          i % 2 === 0 ? accent : "#FFBAC9",
          ink,
        );
      } else if (stickerType === "bintang") {
        drawSparkle(ctx, 0, 0, sp.s, i % 2 === 0 ? sec : accent, ink);
      } else if (stickerType === "bunga") {
        drawDaisy(ctx, 0, 0, sp.s * 0.85, "#FFFFFF", ink);
      } else if (stickerType === "kafe") {
        if (i % 2 === 0) drawCup(ctx, 0, 0, sp.s * 0.85, sec, ink);
        else drawSparkle(ctx, 0, 0, sp.s * 0.72, accent, ink);
      }
      ctx.restore();
    });
  }

  /* ---- Image Drawing with exact Filter + Lighting ---- */
  function drawFilteredImage(
    ctx,
    img,
    x,
    y,
    w,
    h,
    filterObj,
    lighting,
    isDarkPlaceholder,
    slotIdx,
  ) {
    ctx.save();
    roundRectPath(ctx, x, y, w, h, 8);
    ctx.clip();

    if (!img) {
      ctx.fillStyle = isDarkPlaceholder
        ? "rgba(255,255,255,0.1)"
        : "rgba(60,40,45,0.08)";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = isDarkPlaceholder
        ? "rgba(255,255,255,0.55)"
        : "rgba(60,40,45,0.45)";
      ctx.font = `700 ${Math.max(16, Math.round(w * 0.055))}px Nunito, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`Foto #${slotIdx + 1}`, x + w / 2, y + h / 2);
      ctx.restore();
      return;
    }

    // Cover-crop calculation
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let sx = 0,
      sy = 0,
      sw = img.width,
      sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) / 2;
    }

    // Base CSS-equivalent filter
    const filterStr = buildFilterString(filterObj, lighting);
    ctx.filter = filterStr;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.filter = "none";

    // Warmth / Cool manual tint overlay
    const l = lighting || { glow: 0, warmth: 0 };
    if (filterObj && filterObj.tint && filterObj.tint.alpha > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = filterObj.tint.alpha;
      ctx.fillStyle = filterObj.tint.color;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    if (l.warmth && Math.abs(l.warmth) > 2) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = Math.min(0.24, Math.abs(l.warmth) / 170);
      ctx.fillStyle = l.warmth > 0 ? "#FFB870" : "#80C4FF";
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // Soft glow (purikura diffusion)
    const glowAmount =
      ((filterObj && filterObj.glow) || 0) + (l.glow || 0) / 110;
    if (glowAmount > 0.01) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        x + w / 2,
        y + h * 0.42,
        w * 0.05,
        x + w / 2,
        y + h / 2,
        Math.max(w, h) * 0.72,
      );
      grad.addColorStop(
        0,
        `rgba(255,250,245,${Math.min(0.42, glowAmount * 0.85)})`,
      );
      grad.addColorStop(1, "rgba(255,250,245,0)");
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // Vignette
    if (filterObj && filterObj.vignette > 0.01) {
      ctx.save();
      const vGrad = ctx.createRadialGradient(
        x + w / 2,
        y + h / 2,
        Math.min(w, h) * 0.34,
        x + w / 2,
        y + h / 2,
        Math.max(w, h) * 0.74,
      );
      vGrad.addColorStop(0, "rgba(0,0,0,0)");
      vGrad.addColorStop(
        1,
        `rgba(28,16,14,${Math.min(0.55, filterObj.vignette * 1.4)})`,
      );
      ctx.fillStyle = vGrad;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
    }

    // Subtle analog film grain
    if (filterObj && filterObj.grain > 0.015) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.28, filterObj.grain * 2.2);
      const count = Math.min(900, Math.round((w * h) / 480));
      for (let i = 0; i < count; i++) {
        const gx = x + Math.random() * w;
        const gy = y + Math.random() * h;
        ctx.fillStyle =
          Math.random() > 0.5
            ? "rgba(255,255,255,0.45)"
            : "rgba(20,12,10,0.45)";
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  /* ---- MAIN RENDERER (4 Distinct Frames) ---- */
  async function renderComposition(canvas, options) {
    const {
      slots,
      shotCount,
      themeId,
      frameId,
      frameColor,
      pattern,
      filterId,
      lighting,
      sticker,
      caption,
      showDate,
    } = options;

    const theme = THEMES[themeId] || THEMES.lucu;
    const filterObj = getFilterById(filterId);
    const activeCount = Math.max(1, Math.min(4, shotCount || 4));
    const activeSlots = Array.from(
      { length: activeCount },
      (_, i) => (slots && slots[i]) || null,
    );
    const loadedImgs = await Promise.all(
      activeSlots.map((s) => loadImage(s ? s.dataUrl : null)),
    );

    const bgHex = frameColor || theme.defaultFrameColor;
    const isDark = isDarkHex(bgHex);
    const ink = getContrastInk(bgHex, theme);
    const mutedInk = isDark ? "rgba(251,244,234,0.72)" : "rgba(65,45,45,0.65)";
    const dateStr = formatDateDot(new Date());
    const safeCaption = (caption || "").trim();

    const ctx = canvas.getContext("2d");

    if (frameId === "strip") {
      // Frame 1: Classic vertical Life4Cuts photo strip
      const W = 540;
      const padX = 38;
      const headerH = 56;
      const photoW = W - padX * 2;
      const photoH = Math.round(photoW * 0.72);
      const gap = 18;
      const footerH = 112;
      const H =
        headerH + activeCount * photoH + (activeCount - 1) * gap + footerH;

      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, W, H);
      drawPattern(ctx, W, H, pattern, isDark);

      // Subtle inner edge line
      ctx.strokeStyle = isDark
        ? "rgba(255,255,255,0.18)"
        : "rgba(60,40,45,0.16)";
      ctx.lineWidth = 3;
      roundRectPath(ctx, 12, 12, W - 24, H - 24, 18);
      ctx.stroke();

      // Header stamp
      ctx.fillStyle = mutedInk;
      ctx.font = '600 16px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`AMIRA BOOTH · ${theme.name.toUpperCase()}`, W / 2, 36);

      // Photos
      for (let i = 0; i < activeCount; i++) {
        const py = headerH + i * (photoH + gap);
        ctx.save();
        ctx.fillStyle = isDark ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.08)";
        roundRectPath(ctx, padX, py + 4, photoW, photoH, 10);
        ctx.fill();
        ctx.restore();

        drawFilteredImage(
          ctx,
          loadedImgs[i],
          padX,
          py,
          photoW,
          photoH,
          filterObj,
          lighting,
          isDark,
          i,
        );

        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.38)" : theme.palette.ink;
        ctx.lineWidth = 2.6;
        roundRectPath(ctx, padX, py, photoW, photoH, 10);
        ctx.stroke();
      }

      // Footer caption + date
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = '700 36px "Caveat", cursive';
      ctx.fillText(safeCaption || theme.defaultCaption, W / 2, H - 56);
      if (showDate) {
        ctx.fillStyle = mutedInk;
        ctx.font = '600 15px "IBM Plex Mono", monospace';
        ctx.fillText(dateStr, W / 2, H - 28);
      }

      drawStickersForFrame(ctx, W, H, sticker, theme, isDark, "strip");
    } else if (frameId === "grid") {
      // Frame 2: Scrapbook 2x2 Postcard Collage
      const W = 960;
      const cols = activeCount === 1 ? 1 : 2;
      const rows = Math.ceil(activeCount / cols);
      const pad = 48;
      const gap = 24;
      const cellW = Math.floor((W - pad * 2 - gap * (cols - 1)) / cols);
      const cellH = Math.round(cellW * (activeCount === 1 ? 0.68 : 0.75));
      const headerH = 54;
      const footerH = 114;
      const H = pad + headerH + rows * cellH + (rows - 1) * gap + footerH;

      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, W, H);
      drawPattern(ctx, W, H, pattern, isDark);

      // Dashed postcard border
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = isDark
        ? "rgba(255,255,255,0.28)"
        : "rgba(60,40,45,0.24)";
      ctx.lineWidth = 3;
      roundRectPath(ctx, 20, 20, W - 40, H - 40, 24);
      ctx.stroke();
      ctx.restore();

      // Corner washi tapes
      drawWashiTape(ctx, 88, 32, 118, 28, -0.22, theme.palette.secondary);
      drawWashiTape(ctx, W - 88, 34, 112, 26, 0.2, theme.palette.accent);

      // Header text
      ctx.fillStyle = ink;
      ctx.font = '700 26px "Fredoka", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(`amira Booth · ${theme.subtitle}`, W / 2, 68);

      for (let i = 0; i < activeCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        let px = pad + col * (cellW + gap);
        // Center odd last photo cleanly
        if (activeCount === 3 && i === 2) {
          px = Math.round((W - cellW) / 2);
        }
        const py = pad + headerH + row * (cellH + gap);

        // White sticker border under photo
        ctx.save();
        ctx.fillStyle = "#FFFFFF";
        roundRectPath(ctx, px - 6, py - 6, cellW + 12, cellH + 12, 14);
        ctx.fill();
        ctx.strokeStyle = isDark ? "rgba(255,255,255,0.45)" : theme.palette.ink;
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();

        drawFilteredImage(
          ctx,
          loadedImgs[i],
          px,
          py,
          cellW,
          cellH,
          filterObj,
          lighting,
          isDark,
          i,
        );
      }

      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = '700 44px "Caveat", cursive';
      ctx.fillText(safeCaption || theme.defaultCaption, W / 2, H - 56);
      if (showDate) {
        ctx.fillStyle = mutedInk;
        ctx.font = '600 17px "IBM Plex Mono", monospace';
        ctx.fillText(dateStr, W / 2, H - 26);
      }

      drawStickersForFrame(ctx, W, H, sticker, theme, isDark, "grid");
    } else if (frameId === "film") {
      // Frame 3: 35mm Analog Roll Film
      const W = 580;
      const railW = 58;
      const innerPad = 24;
      const photoW = W - (railW + innerPad) * 2;
      const photoH = Math.round(photoW * 0.72);
      const gap = 34;
      const topPad = 48;
      const bottomPad = 104;
      const H =
        topPad + activeCount * photoH + (activeCount - 1) * gap + bottomPad;

      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, W, H);
      drawPattern(ctx, W, H, pattern, isDark);

      // Sprocket holes along both rails
      const holeW = 24;
      const holeH = 34;
      const holeStep = 58;
      ctx.fillStyle = isDark ? "#F5EFE6" : "#FFFFFF";
      ctx.strokeStyle = isDark ? "rgba(0,0,0,0.28)" : "rgba(60,40,45,0.25)";
      ctx.lineWidth = 2;
      for (let y = 24; y < H - holeH - 10; y += holeStep) {
        roundRectPath(ctx, 18, y, holeW, holeH, 6);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, W - 18 - holeW, y, holeW, holeH, 6);
        ctx.fill();
        ctx.stroke();
      }

      // Film top label
      ctx.fillStyle = isDark ? "#F3B46F" : theme.palette.accentDark;
      ctx.font = '600 14px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText("AMIRA 400 · COLOR NEGATIVE", W / 2, 30);

      for (let i = 0; i < activeCount; i++) {
        const px = railW + innerPad;
        const py = topPad + i * (photoH + gap);

        drawFilteredImage(
          ctx,
          loadedImgs[i],
          px,
          py,
          photoW,
          photoH,
          filterObj,
          lighting,
          isDark,
          i,
        );
        ctx.strokeStyle = isDark
          ? "rgba(255,255,255,0.25)"
          : "rgba(40,28,24,0.45)";
        ctx.lineWidth = 2;
        roundRectPath(ctx, px, py, photoW, photoH, 4);
        ctx.stroke();

        // Frame number marker below each shot
        ctx.fillStyle = isDark ? "#F3B46F" : theme.palette.accentDark;
        ctx.font = '600 13px "IBM Plex Mono", monospace';
        ctx.textAlign = "left";
        ctx.fillText(`0${i + 1}A`, px, py + photoH + 20);
        ctx.textAlign = "right";
        ctx.fillText("▷ 35MM", px + photoW, py + photoH + 20);
      }

      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = '700 34px "Caveat", cursive';
      ctx.fillText(safeCaption || theme.defaultCaption, W / 2, H - 52);
      if (showDate) {
        ctx.fillStyle = isDark ? "#F3B46F" : mutedInk;
        ctx.font = '600 14px "IBM Plex Mono", monospace';
        ctx.fillText(`DATE ${dateStr}`, W / 2, H - 24);
      }

      drawStickersForFrame(ctx, W, H, sticker, theme, isDark, "strip");
    } else {
      // Frame 4: Classic Polaroid Instant Card
      const W = 780;
      const sidePad = 48;
      const topPad = 48;
      const chinH = 178;
      const windowW = W - sidePad * 2;
      const windowH = Math.round(windowW * 0.88);
      const H = topPad + windowH + chinH;

      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, W, H);
      drawPattern(ctx, W, H, pattern, isDark);

      // Outer subtle border
      ctx.strokeStyle = isDark
        ? "rgba(255,255,255,0.22)"
        : "rgba(60,40,45,0.22)";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);

      if (activeCount === 1) {
        drawFilteredImage(
          ctx,
          loadedImgs[0],
          sidePad,
          topPad,
          windowW,
          windowH,
          filterObj,
          lighting,
          isDark,
          0,
        );
      } else {
        // Multi-shot neat Polaroid window mosaic
        const cols = 2;
        const rows = Math.ceil(activeCount / 2);
        const gap = 14;
        const cw = Math.floor((windowW - gap) / 2);
        const ch = Math.floor((windowH - gap * (rows - 1)) / rows);
        for (let i = 0; i < activeCount; i++) {
          const c = i % cols;
          const r = Math.floor(i / cols);
          let cx = sidePad + c * (cw + gap);
          if (activeCount === 3 && i === 2) {
            cx = Math.round(sidePad + (windowW - cw) / 2);
          }
          const cy = topPad + r * (ch + gap);
          drawFilteredImage(
            ctx,
            loadedImgs[i],
            cx,
            cy,
            cw,
            ch,
            filterObj,
            lighting,
            isDark,
            i,
          );
          ctx.strokeStyle = bgHex;
          ctx.lineWidth = 4;
          roundRectPath(ctx, cx, cy, cw, ch, 8);
          ctx.stroke();
        }
      }

      // Inner photo border
      ctx.strokeStyle = isDark
        ? "rgba(255,255,255,0.32)"
        : "rgba(60,40,45,0.32)";
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, sidePad, topPad, windowW, windowH, 6);
      ctx.stroke();

      // Washi tape top center
      drawWashiTape(ctx, W / 2, 22, 138, 28, -0.04, theme.palette.secondary);

      // Handwritten Polaroid chin caption
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = '700 56px "Caveat", cursive';
      ctx.fillText(
        safeCaption || theme.defaultCaption,
        W / 2,
        topPad + windowH + 86,
      );
      if (showDate) {
        ctx.fillStyle = mutedInk;
        ctx.font = '600 18px "IBM Plex Mono", monospace';
        ctx.fillText(
          `${dateStr}  ·  amira booth`,
          W / 2,
          topPad + windowH + 132,
        );
      }

      drawStickersForFrame(ctx, W, H, sticker, theme, isDark, "grid");
    }
  }

  /* ---- Cute Sample Photo Generator (for testing without webcam) ---- */
  function createSamplePhoto(slotIdx, themeId) {
    const theme = THEMES[themeId] || THEMES.lucu;
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 480;
    const ctx = c.getContext("2d");

    const backdrops = [
      ["#FFE3EB", "#FFF5E1", "#F7B7C9"],
      ["#E1EEDD", "#F7F3E3", "#B6D0B0"],
      ["#F9E3C6", "#F4C9B3", "#E8A589"],
      ["#DCEEFB", "#FFF6CC", "#A8D0EC"],
    ];
    const pal =
      backdrops[
        (slotIdx +
          (themeId === "santai"
            ? 1
            : themeId === "retro"
              ? 2
              : themeId === "ceria"
                ? 3
                : 0)) %
          backdrops.length
      ];

    const grad = ctx.createLinearGradient(0, 0, 640, 480);
    grad.addColorStop(0, pal[0]);
    grad.addColorStop(1, pal[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 480);

    // Soft clouds / bokeh circles
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    [
      [110, 95, 58],
      [520, 110, 72],
      [560, 390, 52],
      [95, 385, 64],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute character posing differently per shot
    const cx = 320;
    const cy = 268;
    const tilt = [-0.08, 0.08, -0.04, 0.06][slotIdx % 4];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Shoulders / cozy sweater
    ctx.fillStyle = pal[2];
    ctx.strokeStyle = theme.palette.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 148, 128, 92, 0, Math.PI, 0, false);
    ctx.lineTo(128, 220);
    ctx.lineTo(-128, 220);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute bunny/bear ears
    const isBunny = slotIdx % 2 === 0;
    if (isBunny) {
      [-52, 52].forEach((ex, idx) => {
        ctx.save();
        ctx.translate(ex, -108);
        ctx.rotate(idx === 0 ? -0.18 : 0.18);
        ctx.fillStyle = "#FFFDF9";
        ctx.beginPath();
        ctx.ellipse(0, -18, 26, 62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#FFD1DE";
        ctx.beginPath();
        ctx.ellipse(0, -14, 13, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else {
      [-68, 68].forEach((ex) => {
        ctx.fillStyle = "#FFFDF9";
        ctx.beginPath();
        ctx.arc(ex, -78, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#F7D2BA";
        ctx.beginPath();
        ctx.arc(ex, -78, 15, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Face
    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    ctx.ellipse(0, 0, 102, 88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = "rgba(255,143,171,0.45)";
    ctx.beginPath();
    ctx.ellipse(-54, 18, 20, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(54, 18, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & expressions per slot
    ctx.fillStyle = theme.palette.ink;
    ctx.strokeStyle = theme.palette.ink;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    if (slotIdx % 4 === 0) {
      // Happy round eyes
      ctx.beginPath();
      ctx.arc(-36, -6, 9, 0, Math.PI * 2);
      ctx.arc(36, -6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(-39, -9, 3, 0, Math.PI * 2);
      ctx.arc(33, -9, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (slotIdx % 4 === 1) {
      // Wink
      ctx.beginPath();
      ctx.arc(-36, -6, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(36, -4, 11, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (slotIdx % 4 === 2) {
      // Smiling curved eyes
      [-36, 36].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, -2, 11, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
    } else {
      // Cute sparkle eyes
      ctx.beginPath();
      ctx.arc(-36, -6, 9, 0, Math.PI * 2);
      ctx.arc(36, -6, 9, 0, Math.PI * 2);
      ctx.fill();
      drawSparkle(ctx, -95, -52, 0.9, "#FFE17D", theme.palette.ink);
    }

    // Mouth
    ctx.beginPath();
    ctx.arc(-7, 22, 7, 0, Math.PI);
    ctx.arc(7, 22, 7, 0, Math.PI);
    ctx.stroke();

    // Small prop doodle
    if (slotIdx % 4 === 0)
      drawHeart(ctx, 110, -56, 1.0, theme.palette.accent, theme.palette.ink);
    if (slotIdx % 4 === 1)
      drawSparkle(
        ctx,
        -110,
        -56,
        1.0,
        theme.palette.secondary,
        theme.palette.ink,
      );
    if (slotIdx % 4 === 2)
      drawDaisy(ctx, 108, -50, 0.95, "#FFFFFF", theme.palette.ink);
    if (slotIdx % 4 === 3)
      drawBow(ctx, 0, -96, 0.95, theme.palette.accent, theme.palette.ink);

    ctx.restore();

    // Tiny corner pose tag
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    roundRectPath(ctx, 22, 22, 116, 32, 16);
    ctx.fill();
    ctx.strokeStyle = theme.palette.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = theme.palette.ink;
    ctx.font = '700 14px "IBM Plex Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText(`CONTOH 0${slotIdx + 1}`, 80, 43);

    return c.toDataURL("image/png");
  }

  window.amira = window.amira || {};
  window.amira.renderer = {
    renderComposition,
    createSamplePhoto,
  };
})();
