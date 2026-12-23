import { preloadPortraits, resolvePortraitKey, drawWarmBrazier, drawNamePill, drawCharacterMedallion, drawEnemyToken, drawHeroAimChevron, drawFloatingHpBar, drawBossPhaseAura } from './visualPolish.js';
export function drawArenaFloor(ctx, w, h, time, yugaId) {
  const cx = w / 2;
  const cy = h / 2 + 24;
  const baseR = Math.min(w, h) * 0.36;

  // Warm corner diya / brazier light pools to ground the arena
  const glowColor = yugaId === 'treta' ? '245, 158, 11' : '56, 189, 248';
  const corners = [
    [90, 110], [w - 90, 110], [90, h - 90], [w - 90, h - 90]
  ];
  corners.forEach(([x, y], i) => {
    const pulse = 0.14 + Math.sin(time * 3.5 + i * 1.7) * 0.04;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 160);
    g.addColorStop(0, `rgba(${glowColor}, ${pulse})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 160, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  });

  // Concentric carved mandala ring
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = `rgba(${glowColor}, 0.16)`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, baseR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = `rgba(${glowColor}, 0.09)`;
  ctx.beginPath();
  ctx.arc(0, 0, baseR * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  // 8-spoke compass petals
  ctx.strokeStyle = `rgba(${glowColor}, 0.08)`;
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * baseR * 0.25, Math.sin(a) * baseR * 0.25);
    ctx.lineTo(Math.cos(a) * baseR, Math.sin(a) * baseR);
    ctx.stroke();
  }
  ctx.restore();

  preloadPortraits();
  drawWarmBrazier(ctx, 58, 132, time, 0.95);
  drawWarmBrazier(ctx, w - 58, 132, time, 0.95);
  drawWarmBrazier(ctx, 58, h - 96, time, 1.08);
  drawWarmBrazier(ctx, w - 58, h - 96, time, 1.08);
}

export function drawHero(ctx, p, campaign, time) {
  const _heroKey = resolvePortraitKey(campaign?.heroName || '');
  if (_heroKey && drawCharacterMedallion(ctx, _heroKey, p.x, p.y, 24, '#ffd166', time)) {
    drawHeroAimChevron(ctx, p.x, p.y, 24, p.aimAngle ?? p.angle ?? 0, '#ffe082');
    if (p.invuln && p.invuln > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(255, 240, 180, 0.75)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, 31, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    return;
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.18, 1.18);
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;

  // Grounded contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath();
  ctx.ellipse(0, 22, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle divine aura
  const auraGrad = ctx.createRadialGradient(0, -2, 4, 0, -2, 34);
  auraGrad.addColorStop(0, campaign.id === 'treta' ? 'rgba(251,191,36,0.28)' : 'rgba(56,189,248,0.28)');
  auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, -2, 34, 0, Math.PI * 2);
  ctx.fill();

  // Spinning Prabhamandala halo
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(time * 0.8);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const stride = Math.sin(p.walkPhase * 11) * (p.moving ? 7 : 0.8);
  const facing = Math.cos(p.angle) >= 0 ? 1 : -1;
  const sway = Math.sin(time * 7.5) * 5;

  // Flowing Angavastram cloak
  ctx.fillStyle = campaign.capeColor;
  ctx.beginPath();
  ctx.moveTo(-4 * facing, -10);
  ctx.quadraticCurveTo(-24 * facing, 2 + sway, -27 * facing, 20);
  ctx.lineTo(-4 * facing, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.moveTo(-3 * facing, -8);
  ctx.quadraticCurveTo(-18 * facing, 5 - sway * 0.6, -20 * facing, 18);
  ctx.lineTo(-10 * facing, 15);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Dhoti / Legs in warrior stance
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-7 - stride, 21);
  ctx.moveTo(4, 6);
  ctx.lineTo(7 + stride, 21);
  ctx.stroke();

  // Golden sash
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-10, 4, 20, 4.5);

  // Armored chest (tapered warrior silhouette, not a box)
  const armorGrad = ctx.createLinearGradient(-11, -12, 11, 10);
  armorGrad.addColorStop(0, '#fef08a');
  armorGrad.addColorStop(0.55, campaign.heroColor);
  armorGrad.addColorStop(1, '#78350f');
  ctx.fillStyle = armorGrad;
  ctx.beginPath();
  ctx.moveTo(-11, -11);
  ctx.lineTo(11, -11);
  ctx.lineTo(7, 6);
  ctx.lineTo(-7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Shoulder pauldrons
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-11, -9, 4.4, 0, Math.PI * 2);
  ctx.arc(11, -9, 4.4, 0, Math.PI * 2);
  ctx.fill();

  // Head + Neck + Mukuta Crown
  ctx.fillStyle = campaign.skinColor;
  ctx.fillRect(-2.5, -14, 5, 4);
  ctx.beginPath();
  ctx.arc(0, -18, 6.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-7, -21);
  ctx.lineTo(-4, -27);
  ctx.lineTo(0, -34);
  ctx.lineTo(4, -27);
  ctx.lineTo(7, -21);
  ctx.closePath();
  ctx.fill();

  // Aiming Arm & Celestial Bow / Melee Blade
  ctx.rotate(p.angle);
  if (p.meleeTimer > 0) {
    ctx.strokeStyle = '#fef08a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(38, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else {
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = campaign.accent;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 0, 17, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.1;
    const drawBack = p.fireCd > 0.12 ? 4 : 8;
    ctx.beginPath();
    ctx.moveTo(10 + Math.cos(-Math.PI * 0.45) * 17, Math.sin(-Math.PI * 0.45) * 17);
    ctx.lineTo(drawBack, 0);
    ctx.lineTo(10 + Math.cos(Math.PI * 0.45) * 17, Math.sin(Math.PI * 0.45) * 17);
    ctx.stroke();
  }

  ctx.restore();

  { const _hk = resolvePortraitKey(campaign?.heroName || ''); if (_hk) { drawCharacterMedallion(ctx, _hk, p.x, p.y - 4, 24, '#ffd166', time); } }
}

export function drawCompanion(ctx, comp, yugaId, time) {
  ctx.save();
  ctx.translate(comp.x, comp.y);
  ctx.scale(1.12, 1.12);

  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(0, 19, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = comp.aura;
  ctx.globalAlpha = 0.3 + Math.sin(time * 4.5) * 0.15;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, -3, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (yugaId === 'treta') {
    // Hanuman: Tapered warrior stance, tail, golden Gada
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 5);
    ctx.quadraticCurveTo(-24, -6 + Math.sin(time * 8) * 6, -15, -24);
    ctx.stroke();

    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, 5); ctx.lineTo(-6, 18);
    ctx.moveTo(3, 5); ctx.lineTo(6, 18);
    ctx.stroke();

    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-10, -9); ctx.lineTo(10, -9); ctx.lineTo(6, 6); ctx.lineTo(-6, 6);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -15, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(8, 2); ctx.lineTo(19, -13);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(20, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shri Krishna: Pitambara dhoti, azure torso, peacock plume, orbiting Sudarshana
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-7, 4); ctx.lineTo(7, 4); ctx.lineTo(9, 17); ctx.lineTo(-9, 17);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-9, -9); ctx.lineTo(9, -9); ctx.lineTo(6, 4); ctx.lineTo(-6, 4);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -15, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(2, -25, 3.6, 6.2, 0.25, 0, Math.PI * 2);
    ctx.fill();

    const cx = Math.cos(time * 5.2) * 23;
    const cy = Math.sin(time * 5.2) * 14 - 6;
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.font = '700 9px Cinzel, serif';
  ctx.fillStyle = comp.aura;
  ctx.textAlign = 'center';
  { const _pk = resolvePortraitKey(comp.name); const _mt = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001; if (_pk) drawCharacterMedallion(ctx, _pk, 0, -4, 21, comp.color || '#f4c55b', _mt); }
    drawNamePill(ctx, comp.name, 0, -34, comp.color || '#f4c55b');
  ctx.restore();
}

export function drawEnemy(ctx, e, time) {
  // YC-2D-41: lightweight zero-allocation attack telegraph ring (no per-frame ctx.filter)
  if (e?.telegraph > 0) {
    const t = e.telegraph;
    const baseR = e.isBoss ? 36 : e.type === 'brute' ? 25 : 20;
    const ringR = baseR + (1 - t) * 18;
    ctx.save();
    ctx.globalAlpha = 0.25 + t * 0.7;
    ctx.strokeStyle = t > 0.65 ? '#ff4d6d' : '#fff7ed';
    ctx.lineWidth = 2 + t * 2.5;
    ctx.beginPath();
    ctx.arc(e.x, e.y, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const _ek = resolvePortraitKey(e?.name || '');
  if (_ek || e?.isBoss) {
    const _r = e?.isBoss ? 32 : 24;
    const _hpR = Math.max(0, Math.min(1, (e.hp || 0) / Math.max(1, e.maxHp || 1)));
    const _p2 = _hpR <= 0.5;
    drawBossPhaseAura(ctx, e.x, e.y, _r, time, _hpR);
    if (_ek && drawCharacterMedallion(ctx, _ek, e.x, e.y, _r, _p2 ? '#ffbe0b' : '#ff6b6b', time)) {
      if (e?.name) drawNamePill(ctx, _p2 ? (e.name + ' · II') : e.name, e.x, e.y - _r - 18, _p2 ? '#ffbe0b' : '#ff7b7b');
      drawFloatingHpBar(ctx, e.x, e.y + _r + 8, _r * 1.9, e.hp, e.maxHp, _p2 ? '#ffbe0b' : '#ff4d6d');
      return;
    }
  }
  if (!e?.isBoss) {
    drawEnemyToken(ctx, e, time);
    return;
  }

  ctx.save();
  ctx.translate(e.x, e.y);

  const s = e.isBoss ? (e.isMiniBoss ? 1.65 : 2.05) : e.type === 'brute' ? 1.4 : 1.12;
  ctx.scale(s, s);

  ctx.fillStyle = 'rgba(0,0,0,0.58)';
  ctx.beginPath();
  ctx.ellipse(0, 19, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.flash > 0;
  const bob = Math.sin(time * 6.5 + e.x * 0.05) * 2;
  const stride = Math.sin(time * 9 + e.y * 0.04) * 3;

  if (e.isBoss) {
    ctx.strokeStyle = e.color;
    ctx.globalAlpha = 0.45 + Math.sin(time * 5) * 0.15;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Dark warrior cloak/skirt
  ctx.fillStyle = flash ? '#ffffff' : '#18181b';
  ctx.beginPath();
  ctx.moveTo(-8, 3 + bob);
  ctx.lineTo(8, 3 + bob);
  ctx.lineTo(10, 17 + bob);
  ctx.lineTo(-10, 17 + bob);
  ctx.closePath();
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-4, 11 + bob); ctx.lineTo(-5 - stride, 19);
  ctx.moveTo(4, 11 + bob); ctx.lineTo(5 + stride, 19);
  ctx.stroke();

  // Tapered Armored Torso (no more purple bean boxes!)
  ctx.fillStyle = flash ? '#ffffff' : e.color;
  ctx.beginPath();
  ctx.moveTo(-11, -10 + bob);
  ctx.lineTo(11, -10 + bob);
  ctx.lineTo(7, 5 + bob);
  ctx.lineTo(-7, 5 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = e.isBoss ? '#fde047' : 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Weapon silhouette
  ctx.strokeStyle = e.isBoss ? '#fde047' : '#d4d4d8';
  ctx.lineWidth = 2.2;
  if (e.type === 'archer' || e.type === 'illusionist') {
    ctx.beginPath();
    ctx.arc(11, -2 + bob, 9.5, -1.25, 1.25);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(10, 8 + bob);
    ctx.lineTo(18, -15 + bob);
    ctx.stroke();
  }

  // Head + Crown / Horns
  ctx.fillStyle = flash ? '#ffffff' : '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -16 + bob, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing hostile eyes
  ctx.fillStyle = e.isBoss ? '#fde047' : '#fb7185';
  ctx.fillRect(-3, -17 + bob, 2, 2);
  ctx.fillRect(1, -17 + bob, 2, 2);

  if (e.isBoss) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-13, -19 + bob);
    ctx.lineTo(-7, -30 + bob);
    ctx.lineTo(0, -22 + bob);
    ctx.lineTo(7, -30 + bob);
    ctx.lineTo(13, -19 + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.strokeStyle = e.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -20 + bob); ctx.lineTo(-9, -26 + bob);
    ctx.moveTo(5, -20 + bob); ctx.lineTo(9, -26 + bob);
    ctx.stroke();
  }

  ctx.restore();

  if (!e.isBoss) {
    const bw = e.radius * 2.2;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 20, bw, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 20, bw * Math.max(0, e.hp / e.maxHp), 4);
  }

  { const _ek = resolvePortraitKey(e?.name || ''); if (_ek || e?.isBoss) { const _r = e?.isBoss ? 32 : 24; if (_ek) { drawCharacterMedallion(ctx, _ek, e.x, e.y - 4, _r, '#ff6b6b', time); } if (e?.name) { drawNamePill(ctx, e.name, e.x, e.y - _r - 18, '#ff7b7b'); } } }
}

export function drawMeleeArc(ctx, slash) {
  ctx.save();
  ctx.translate(slash.x, slash.y);
  const ratio = Math.max(0, slash.life / slash.maxLife);
  ctx.globalAlpha = ratio;
  ctx.shadowColor = slash.heavy ? '#fde047' : '#f97316';
  ctx.shadowBlur = slash.heavy ? 18 : 10;
  ctx.strokeStyle = slash.heavy ? '#fef08a' : '#fb923c';
  ctx.lineWidth = (slash.heavy ? 15 : 9) * ratio;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, slash.radius, slash.angle - 1.12, slash.angle + 1.12);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
}