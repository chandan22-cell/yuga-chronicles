export function drawHero(ctx, p, campaign, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.invuln > 0 && Math.floor(time * 18) % 2 === 0) ctx.globalAlpha = 0.45;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Divine Halo
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -10, 22, 0, Math.PI * 2);
  ctx.stroke();

  const stride = Math.sin(p.walkPhase * 9) * (p.moving ? 6 : 0.8);
  const facing = Math.cos(p.angle) >= 0 ? 1 : -1;

  // Flowing Angavastram / Cape
  ctx.fillStyle = campaign.capeColor;
  ctx.beginPath();
  ctx.moveTo(-4 * facing, -8);
  ctx.quadraticCurveTo(-24 * facing, 2 + Math.sin(time * 6) * 4, -22 * facing, 18);
  ctx.lineTo(2 * facing, 14);
  ctx.closePath();
  ctx.fill();

  // Legs / Dhoti stride
  ctx.strokeStyle = '#f4f4f5';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 6);
  ctx.lineTo(-5 - stride, 18);
  ctx.moveTo(4, 6);
  ctx.lineTo(5 + stride, 18);
  ctx.stroke();

  // Armored Torso
  ctx.fillStyle = campaign.heroColor;
  ctx.beginPath();
  ctx.roundRect(-9, -10, 18, 19, 5);
  ctx.fill();
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Head & Mukuta (Crown)
  ctx.fillStyle = campaign.id === 'treta' ? '#38bdf8' : '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, -16, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(0, -30);
  ctx.lineTo(6, -20);
  ctx.closePath();
  ctx.fill();

  // Aiming Arm & Bow / Khadga
  ctx.rotate(p.angle);
  if (p.meleeTimer > 0) {
    // Khadga / Gada swing pose
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(30, 0);
    ctx.stroke();
  } else {
    // Radiant Bow
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, 0, 16, -Math.PI * 0.44, Math.PI * 0.44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10 + Math.cos(-Math.PI * 0.44) * 16, Math.sin(-Math.PI * 0.44) * 16);
    ctx.lineTo(6, 0);
    ctx.lineTo(10 + Math.cos(Math.PI * 0.44) * 16, Math.sin(Math.PI * 0.44) * 16);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCompanion(ctx, comp, yugaId, time) {
  ctx.save();
  ctx.translate(comp.x, comp.y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Aura ring
  ctx.strokeStyle = comp.aura;
  ctx.globalAlpha = 0.35 + Math.sin(time * 4) * 0.15;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -4, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (yugaId === 'treta') {
    // Hanuman: Tail, Gada & Saffron-Gold Warrior Form
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.quadraticCurveTo(-22, -6 + Math.sin(time * 7) * 5, -14, -22);
    ctx.stroke();

    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.roundRect(-8, -8, 16, 17, 5);
    ctx.fill();

    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -14, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Golden Gada
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(18, -12);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(19, -13, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Shri Krishna: Peacock Plume, Azure Form & Orbiting Sudarshana Chakra
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(-8, -8, 16, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, -14, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Peacock feather crown
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(2, -23, 3.5, 6, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Sudarshana Chakra
    const cx = Math.cos(time * 4.5) * 20;
    const cy = Math.sin(time * 4.5) * 14 - 6;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.font = '600 10px Inter, sans-serif';
  ctx.fillStyle = comp.aura;
  ctx.textAlign = 'center';
  ctx.fillText(comp.name, 0, -29);
  ctx.restore();
}

export function drawEnemy(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);

  const s = e.isBoss ? 1.85 : e.type === 'brute' ? 1.35 : 1.0;
  ctx.scale(s, s);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 16, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const flash = e.flash > 0;
  const bob = Math.sin(time * 6 + e.x * 0.05) * 2;

  // Torso
  ctx.fillStyle = flash ? '#ffffff' : e.color;
  ctx.beginPath();
  ctx.roundRect(-9, -9 + bob, 18, 18, 4);
  ctx.fill();
  ctx.strokeStyle = e.isBoss ? '#fde047' : '#27272a';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Head
  ctx.fillStyle = flash ? '#ffffff' : '#18181b';
  ctx.beginPath();
  ctx.arc(0, -15 + bob, 6.5, 0, Math.PI * 2);
  ctx.fill();

  if (e.isBoss) {
    // Multi-headed / Crowned Boss Silhouette
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(-12, -18 + bob);
    ctx.lineTo(-6, -28 + bob);
    ctx.lineTo(0, -21 + bob);
    ctx.lineTo(6, -28 + bob);
    ctx.lineTo(12, -18 + bob);
    ctx.closePath();
    ctx.fill();
    // Glowing Eyes
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-3, -16 + bob, 2, 2);
    ctx.fillRect(1, -16 + bob, 2, 2);
  } else {
    // Warrior Horns / Plume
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
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 16, bw, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(e.x - bw / 2, e.y - e.radius - 16, bw * Math.max(0, e.hp / e.maxHp), 4);
  }
}

export function drawMeleeArc(ctx, slash) {
  ctx.save();
  ctx.translate(slash.x, slash.y);
  ctx.globalAlpha = Math.max(0, slash.life / slash.maxLife);
  ctx.strokeStyle = slash.heavy ? '#fde047' : '#fb923c';
  ctx.lineWidth = slash.heavy ? 12 : 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, slash.radius, slash.angle - 1.05, slash.angle + 1.05);
  ctx.stroke();
  ctx.restore();
}