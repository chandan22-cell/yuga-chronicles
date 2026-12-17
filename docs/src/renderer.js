export function drawHero(ctx, p, campaign, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;

  // Ground shadow + soft divine pool
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  const auraGrad = ctx.createRadialGradient(0, -4, 4, 0, -4, 34);
  auraGrad.addColorStop(0, campaign.id === 'treta' ? 'rgba(251,191,36,0.28)' : 'rgba(56,189,248,0.28)');
  auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, -4, 34, 0, Math.PI * 2);
  ctx.fill();

  // Ornate spinning Prabhamandala halo
  ctx.save();
  ctx.translate(0, -12);
  ctx.rotate(time * 0.7);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  const stride = Math.sin(p.walkPhase * 10) * (p.moving ? 7 : 0.8);
  const facing = Math.cos(p.angle) >= 0 ? 1 : -1;
  const sway = Math.sin(time * 7) * 5;

  // Dual flowing Angavastram ribbons
  ctx.fillStyle = campaign.capeColor;
  ctx.beginPath();
  ctx.moveTo(-4 * facing, -9);
  ctx.quadraticCurveTo(-24 * facing, 2 + sway, -28 * facing, 19);
  ctx.lineTo(-4 * facing, 15);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(-3 * facing, -7);
  ctx.quadraticCurveTo(-18 * facing, 5 - sway * 0.7, -20 * facing, 17);
  ctx.lineTo(-10 * facing, 15);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Quiver on back
  ctx.fillStyle = '#78350f';
  ctx.save();
  ctx.rotate(-0.35 * facing);
  ctx.fillRect(-10 * facing - 3, -18, 6, 15);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-10 * facing - 3, -21, 6, 3);
  ctx.restore();

  // Legs / Armored Greaves
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-6 - stride, 19);
  ctx.moveTo(4, 6);
  ctx.lineTo(6 + stride, 19);
  ctx.stroke();

  // Golden waist sash (Kamarbandh)
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-10, 4, 20, 5);

  // Armored Torso (Kavacha)
  const armorGrad = ctx.createLinearGradient(-10, -10, 10, 10);
  armorGrad.addColorStop(0, '#fef08a');
  armorGrad.addColorStop(0.5, campaign.heroColor);
  armorGrad.addColorStop(1, '#92400e');
  ctx.fillStyle = armorGrad;
  ctx.beginPath();
  ctx.roundRect(-10, -11, 20, 18, 5);
  ctx.fill();
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Shoulder Pauldrons
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(-10, -8, 4.5, 0, Math.PI * 2);
  ctx.arc(10, -8, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = campaign.skinColor;
  ctx.beginPath();
  ctx.arc(0, -17, 7.2, 0, Math.PI * 2);
  ctx.fill();

  // Tilaka / Forehead mark
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-1, -20, 2, 4);

  // Ornate Mukuta (Crown)
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-7, -21);
  ctx.lineTo(-4, -27);
  ctx.lineTo(0, -33);
  ctx.lineTo(4, -27);
  ctx.lineTo(7, -21);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Weapon Arm: Kodanda/Gandiva Bow or Khadga/Gada Melee
  ctx.rotate(p.angle);
  if (p.meleeTimer > 0) {
    // Glowing Khadga/Gada Slash Weapon
    ctx.strokeStyle = '#fef08a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(36, 0);
    ctx.stroke();
    ctx.shadowBlur = 0;
  } else {
    // Ornate Curved Celestial Bow
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = campaign.accent;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(10, 0, 18, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tensioned Bowstring
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.1;
    const drawBack = p.fireCd > 0.12 ? 4 : 8;
    ctx.beginPath();
    ctx.moveTo(10 + Math.cos(-Math.PI * 0.45) * 18, Math.sin(-Math.PI * 0.45) * 18);
    ctx.lineTo(drawBack, 0);
    ctx.lineTo(10 + Math.cos(Math.PI * 0.45) * 18, Math.sin(Math.PI * 0.45) * 18);
    ctx.stroke();

    // Nocked glowing arrow tip
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(26, 0);
    ctx.lineTo(20, -3);
    ctx.lineTo(20, 3);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawCompanion(ctx, comp, yugaId, time) {
  ctx.save();
  ctx.translate(comp.x, comp.y);

  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = comp.aura;
  ctx.globalAlpha = 0.35 + Math.sin(time * 4.5) * 0.18;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -4, 23, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (yugaId === 'treta') {
    // Hanuman: Saffron-Gold Warrior, Curving Tail, Heavy Spiked Gada
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.quadraticCurveTo(-24, -6 + Math.sin(time * 8) * 6, -15, -24);
    ctx.stroke();

    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.roundRect(-9, -9, 18, 18, 5);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -15, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Small golden crown
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-5, -20);
    ctx.lineTo(0, -26);
    ctx.lineTo(5, -20);
    ctx.closePath();
    ctx.fill();

    // Golden Gada
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(19, -13);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(20, -14, 6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shri Krishna: Pitambara Gold-Azure, Peacock Feather, Orbiting Sudarshana Chakra
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(-9, 3, 18, 9, 3);
    ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(-8.5, -9, 17, 15, 5);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -15, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Peacock plume
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(2, -25, 3.8, 6.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.arc(2.5, -26, 2, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Sudarshana Chakra with glow
    const cx = Math.cos(time * 5) * 22;
    const cy = Math.sin(time * 5) * 14 - 6;
    ctx.strokeStyle = '#fde047';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.font = '700 10px Cinzel, serif';
  ctx.fillStyle = comp.aura;
  ctx.textAlign = 'center';
  ctx.fillText(comp.name, 0, -32);
  ctx.restore();
}

export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);

  const s = e.isBoss ? (e.isMiniBoss ? 1.55 : 1.95) : e.type === 'brute' ? 1.38 : 1.0;
  ctx.scale(s, s);

  ctx.fillStyle = 'rgba(0,0,0,0.48)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.flash > 0;
  const bob = Math.sin(time * 6.5 + e.x * 0.05) * 2;

  if (e.isBoss) {
    // Boss Aura Ring
    ctx.strokeStyle = e.color;
    ctx.globalAlpha = 0.4 + Math.sin(time * 5) * 0.15;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Shoulders & Armored Torso
  ctx.fillStyle = flash ? '#ffffff' : e.color;
  ctx.beginPath();
  ctx.roundRect(-10, -9 + bob, 20, 19, 4);
  ctx.fill();
  ctx.strokeStyle = e.isBoss ? '#fde047' : '#27272a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Enemy Weapon Silhouette
  ctx.strokeStyle = e.isBoss ? '#fde047' : '#a1a1aa';
  ctx.lineWidth = 2.2;
  if (e.type === 'archer' || e.type === 'illusionist') {
    ctx.beginPath();
    ctx.arc(10, -2 + bob, 9, -1.2, 1.2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(10, 6 + bob);
    ctx.lineTo(17, -14 + bob);
    ctx.stroke();
  }

  // Head
  ctx.fillStyle = flash ? '#ffffff' : '#18181b';
  ctx.beginPath();
  ctx.arc(0, -15 + bob, 6.8, 0, Math.PI * 2);
  ctx.fill();

  if (e.isBoss) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-13, -18 + bob);
    ctx.lineTo(-7, -29 + bob);
    ctx.lineTo(0, -21 + bob);
    ctx.lineTo(7, -29 + bob);
    ctx.lineTo(13, -18 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-3.5, -16 + bob, 2.2, 2.2);
    ctx.fillRect(1.5, -16 + bob, 2.2, 2.2);
  } else {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -19 + bob);
    ctx.lineTo(-9, -25 + bob);
    ctx.moveTo(5, -19 + bob);
    ctx.lineTo(9, -25 + bob);
    ctx.stroke();
  }

  ctx.restore();

  if (!e.isBoss) {
    const bw = e.radius * 2.1;
    ctx.fillStyle = 'rgba(0,0,0,0.68)';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 17, bw, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 17, bw * Math.max(0, e.hp / e.maxHp), 4);
  }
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