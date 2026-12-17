const PORTRAIT_MAP = {
  rama: './assets/rama_portrait.png',
  arjuna: './assets/arjuna_portrait.png',
  hanuman: './assets/hanuman_portrait.png',
  krishna: './assets/krishna_portrait.png',
  indrajit: './assets/indrajit_portrait.png',
  ravana: './assets/ravana_portrait.png',
  bhishma: './assets/bhishma_portrait.png',
  karna: './assets/karna_portrait.png'
};

const imgCache = new Map();

export function preloadPortraits() {
  if (typeof Image === 'undefined') return;
  for (const [key, src] of Object.entries(PORTRAIT_MAP)) {
    if (!imgCache.has(key)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      imgCache.set(key, img);
    }
  }
}

export function resolvePortraitKey(name = '') {
  const n = String(name).toLowerCase();
  if (n.includes('rama')) return 'rama';
  if (n.includes('arjuna')) return 'arjuna';
  if (n.includes('hanuman')) return 'hanuman';
  if (n.includes('krishna')) return 'krishna';
  if (n.includes('indrajit') || n.includes('meghanada')) return 'indrajit';
  if (n.includes('ravana') || n.includes('dashanana')) return 'ravana';
  if (n.includes('bhishma')) return 'bhishma';
  if (n.includes('karna') || n.includes('radheya')) return 'karna';
  return null;
}

export function drawWarmBrazier(ctx, x, y, t, scale = 1) {
  const flicker = 0.9 + Math.sin(t * 9.5 + x * 0.03) * 0.08 + Math.cos(t * 15.2 + y * 0.02) * 0.04;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Warm radial firelight pool
  const glowR = 88 * flicker;
  const grad = ctx.createRadialGradient(0, -4, 4, 0, -4, glowR);
  grad.addColorStop(0, 'rgba(255, 198, 92, 0.42)');
  grad.addColorStop(0.45, 'rgba(235, 118, 28, 0.16)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -4, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Brass bowl shadow & body
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b2412';
  ctx.strokeStyle = '#d4a24c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 4, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Outer saffron flame
  ctx.fillStyle = 'rgba(255, 136, 26, 0.92)';
  ctx.beginPath();
  ctx.moveTo(-6, 3);
  ctx.quadraticCurveTo(-8, -9 * flicker, Math.sin(t * 12 + x) * 2, -20 * flicker);
  ctx.quadraticCurveTo(8, -9 * flicker, 6, 3);
  ctx.closePath();
  ctx.fill();

  // Inner bright core flame
  ctx.fillStyle = 'rgba(255, 240, 170, 0.95)';
  ctx.beginPath();
  ctx.moveTo(-3, 2);
  ctx.quadraticCurveTo(-4, -5 * flicker, Math.cos(t * 14 + y) * 1.2, -12 * flicker);
  ctx.quadraticCurveTo(4, -5 * flicker, 3, 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawNamePill(ctx, text, x, y, accent = '#f3c669') {
  if (!text) return;
  ctx.save();
  ctx.font = '600 10px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const label = String(text).toUpperCase();
  const tw = ctx.measureText(label).width;
  const padX = 7;
  const w = tw + padX * 2;
  const h = 16;

  ctx.fillStyle = 'rgba(12, 10, 18, 0.78)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  } else {
    ctx.rect(x - w / 2, y - h / 2, w, h);
  }
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff5d6';
  ctx.fillText(label, x, y + 0.5);
  ctx.restore();
}

export function drawCharacterMedallion(ctx, key, x, y, radius, ringColor = '#f4c55b', t = 0) {
  preloadPortraits();
  const img = imgCache.get(key);
  if (!img || !img.complete || img.naturalWidth === 0) return false;

  const bob = Math.sin(t * 3.8 + x * 0.02) * 2.2;
  ctx.save();

  // Soft ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(x, y + radius * 0.92, radius * 0.88, radius * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y + bob);

  // Subtle aura halo
  const halo = ctx.createRadialGradient(0, 0, radius * 0.7, 0, 0, radius * 1.48);
  halo.addColorStop(0, ringColor);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Circular portrait clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, -radius, -radius, radius * 2, radius * 2);
  ctx.restore();

  // Crisp double metallic rim
  ctx.strokeStyle = 'rgba(15, 10, 20, 0.9)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  return true;
}
export function drawHeroAimChevron(ctx, x, y, radius, angle = 0, color = '#ffe082') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  const dist = radius + 9;
  ctx.beginPath();
  ctx.moveTo(dist + 7, 0);
  ctx.lineTo(dist - 2, -5);
  ctx.lineTo(dist + 1, 0);
  ctx.lineTo(dist - 2, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFloatingHpBar(ctx, x, y, width, hp, maxHp, fill = '#ff4d6d') {
  const ratio = Math.max(0, Math.min(1, (hp || 0) / Math.max(1, maxHp || 1)));
  const h = 5;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 8, 16, 0.85)';
  ctx.strokeStyle = 'rgba(255, 214, 140, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x - width / 2, y, width, h, 3);
  } else {
    ctx.rect(x - width / 2, y, width, h);
  }
  ctx.fill();
  ctx.stroke();

  if (ratio > 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x - width / 2 + 1, y + 1, Math.max(2, (width - 2) * ratio), h - 2, 2);
    } else {
      ctx.rect(x - width / 2 + 1, y + 1, Math.max(2, (width - 2) * ratio), h - 2);
    }
    ctx.fill();
  }
  ctx.restore();
}

export function drawEnemyToken(ctx, e, t = 0) {
  const r = Math.max(15, Math.min(22, (e.radius || 16) + 2));
  const bob = Math.sin(t * 4.5 + e.x * 0.04) * 1.8;
  const isArcher = String(e.type || '').toLowerCase().includes('arch') || String(e.type || '').toLowerCase().includes('range');
  const rimColor = isArcher ? '#c084fc' : '#ff595e';
  const eyeColor = isArcher ? '#f0abfc' : '#ffbe0b';

  ctx.save();
  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
  ctx.beginPath();
  ctx.ellipse(e.x, e.y + r * 0.9, r * 0.85, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(e.x, e.y + bob);

  // Subtle crimson/violet threat aura
  const halo = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.45);
  halo.addColorStop(0, rimColor);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Obsidian medallion disc
  const disc = ctx.createRadialGradient(-r * 0.25, -r * 0.35, 2, 0, 0, r);
  disc.addColorStop(0, '#3a223d');
  disc.addColorStop(0.65, '#19101f');
  disc.addColorStop(1, '#0b0710');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Stylized armored warrior helm & horns silhouette inside disc
  ctx.fillStyle = '#09060c';
  ctx.strokeStyle = 'rgba(235, 195, 120, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.45);
  ctx.lineTo(-r * 0.48, -r * 0.15);
  ctx.lineTo(-r * 0.68, -r * 0.62);
  ctx.lineTo(-r * 0.22, -r * 0.35);
  ctx.lineTo(0, -r * 0.6);
  ctx.lineTo(r * 0.22, -r * 0.35);
  ctx.lineTo(r * 0.68, -r * 0.62);
  ctx.lineTo(r * 0.48, -r * 0.15);
  ctx.lineTo(r * 0.55, r * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing visor eyes
  ctx.fillStyle = eyeColor;
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, -r * 0.04, 2.8, 1.5, 0.2, 0, Math.PI * 2);
  ctx.ellipse(r * 0.2, -r * 0.04, 2.8, 1.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Metallic double rim
  ctx.strokeStyle = 'rgba(10, 6, 14, 0.92)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Floating HP bar
  drawFloatingHpBar(ctx, e.x, e.y - r - 11, 32, e.hp, e.maxHp, rimColor);
}
export function drawBossPhaseAura(ctx, x, y, radius, t = 0, hpRatio = 1) {
  if (hpRatio > 0.5) return;
  const pulse = 0.85 + Math.sin(t * 8.2) * 0.15;
  ctx.save();
  ctx.translate(x, y);

  // Pulsing outer danger ring
  ctx.strokeStyle = 'rgba(255, 77, 109, 0.72)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash([8, 6]);
  ctx.save();
  ctx.rotate(t * 1.4);
  ctx.beginPath();
  ctx.arc(0, 0, radius + 11 * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Inner counter-rotating solar/ember spokes
  ctx.setLineDash([]);
  ctx.rotate(-t * 0.9);
  ctx.strokeStyle = 'rgba(255, 190, 92, 0.58)';
  ctx.lineWidth = 1.6;
  const spikes = 8;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2;
    const r0 = radius + 4;
    const r1 = radius + 14 + (i % 2 === 0 ? 5 : 1) * pulse;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}