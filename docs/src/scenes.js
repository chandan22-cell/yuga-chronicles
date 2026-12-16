export function drawChapterArtwork(canvas, chapterId, yugaId, tick = 0) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;

  const isTreta = yugaId === "treta";
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  if (isTreta) {
    sky.addColorStop(0, "#0c131d");
    sky.addColorStop(0.55, "#2b2116");
    sky.addColorStop(1, "#7c3f18");
  } else {
    sky.addColorStop(0, "#0b0914");
    sky.addColorStop(0.55, "#2d1215");
    sky.addColorStop(1, "#7f1d1d");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Celestial Sun / Moon / Cosmic Mandala
  const sunX = w * 0.72;
  const sunY = h * 0.36;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120);
  halo.addColorStop(0, isTreta ? "rgba(253, 224, 71, 0.85)" : "rgba(251, 146, 60, 0.8)");
  halo.addColorStop(0.4, isTreta ? "rgba(245, 158, 11, 0.25)" : "rgba(220, 38, 38, 0.25)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isTreta ? "#fde047" : "#fb923c";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Distant Mountain Ridges
  ctx.fillStyle = isTreta ? "rgba(18, 22, 24, 0.75)" : "rgba(22, 12, 16, 0.78)";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.62);
  ctx.lineTo(w * 0.18, h * 0.44);
  ctx.lineTo(w * 0.36, h * 0.58);
  ctx.lineTo(w * 0.55, h * 0.38);
  ctx.lineTo(w * 0.78, h * 0.56);
  ctx.lineTo(w, h * 0.46);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Chapter-specific iconic silhouette
  ctx.fillStyle = "#09080a";
  if (chapterId === "treta-exile" || chapterId === "treta-bharata") {
    // Ayodhya Temple Shikhara silhouettes
    for (const [tx, th] of [[w * 0.16, 78], [w * 0.25, 105], [w * 0.34, 72]]) {
      ctx.beginPath();
      ctx.moveTo(tx - 24, h);
      ctx.lineTo(tx, h - th);
      ctx.lineTo(tx + 24, h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (chapterId === "treta-maricha" || chapterId === "treta-jatayu") {
    // Dandaka Forest silhouettes + glowing golden deer / wings glint
    for (let x = 20; x < w; x += 55) {
      ctx.fillRect(x, h * 0.58, 8, h * 0.42);
      ctx.beginPath();
      ctx.arc(x + 4, h * 0.55, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (chapterId === "treta-vibhishana") {
    // Ocean waves
    ctx.fillStyle = "rgba(14, 116, 144, 0.35)";
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
  } else if (chapterId && chapterId.startsWith("dvapara")) {
    // Kurukshetra War Banners & Chariot Wheel silhouette
    for (const bx of [w * 0.14, w * 0.22, w * 0.84, w * 0.91]) {
      ctx.fillRect(bx, h * 0.45, 3, h * 0.55);
      ctx.beginPath();
      ctx.moveTo(bx + 3, h * 0.45);
      ctx.lineTo(bx + 28, h * 0.51);
      ctx.lineTo(bx + 3, h * 0.57);
      ctx.fill();
    }
    ctx.strokeStyle = "#09080a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.88, 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Brahmastra / Divine Chakra Rings on Chapter V
  if (chapterId === "dvapara-brahmastra" || chapterId === "treta-vibhishana") {
    ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44 + Math.sin(tick * 0.04) * 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Soft foreground mist
  const mist = ctx.createLinearGradient(0, h * 0.65, 0, h);
  mist.addColorStop(0, "rgba(0,0,0,0)");
  mist.addColorStop(1, "rgba(12, 10, 9, 0.88)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.65, w, h * 0.35);
}