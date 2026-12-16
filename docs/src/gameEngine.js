import { YUGA_CAMPAIGNS } from './combatData.js';
import { drawHero, drawCompanion, drawEnemy, drawMeleeArc } from './renderer.js';

export class YugaGame {
  constructor(canvas, sound, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound;
    this.cb = callbacks;

    this.keys = {};
    this.mouse = { x: 0, y: 0, down: false };
    this.touchMove = { x: 0, y: 0 };
    this.touchFire = false;
    this.running = false;
    this.paused = false;
    this.hitStop = 0;
    this.shake = 0;
    this.lastTime = 0;

    this.bgImg = new Image();
    this.bindInputs();
  }

  bindInputs() {
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      this.keys[k] = true;
      if (!this.running || this.paused) return;
      if (k === ' ' || k === 'shift') { e.preventDefault(); this.tryDash(); }
      if (k === 'k') this.tryParry();
      if (k === 'f' || k === 'e') this.tryMelee();
      if (k === '1') this.tryAstra(0);
      if (k === '2') this.tryAstra(1);
      if (k === '3') this.tryAstra(2);
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left;
      this.mouse.y = e.clientY - r.top;
    });
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.running || this.paused) return;
      if (e.button === 0) this.mouse.down = true;
      if (e.button === 2) this.tryParry();
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  setTouchMove(dx, dy) {
    this.touchMove.x = dx;
    this.touchMove.y = dy;
  }

  setTouchFire(active) {
    this.touchFire = active;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start(yugaId, upgrades, endless = false) {
    this.resize();
    this.campaign = YUGA_CAMPAIGNS[yugaId];
    this.endless = endless;
    this.bgImg.src = this.campaign.bgImage;

    const maxHp = 120 + (upgrades.maxHp || 0) * 25;
    this.player = {
      x: this.w / 2,
      y: this.h * 0.65,
      radius: 18,
      hp: maxHp,
      maxHp,
      tapas: 100,
      maxTapas: 100,
      tapasRegenMult: 1 + (upgrades.tapasRegen || 0) * 0.25,
      baseSpeed: 265,
      speedMult: 1,
      damageMult: 1 + (upgrades.damage || 0) * 0.15,
      fireRateMult: 1,
      multishot: 1 + (upgrades.multishot || 0),
      pierce: 0,
      critChance: 0.12,
      parryHeal: 0,
      dashCdMax: Math.max(0.4, 1.05 * (1 - (upgrades.dashCd || 0) * 0.12)),
      dashCd: 0,
      dashTimer: 0,
      dashDir: { x: 0, y: 0 },
      parryCd: 0,
      parryTimer: 0,
      fireCd: 0,
      meleeCd: 0,
      meleeTimer: 0,
      comboStep: 0,
      comboReset: 0,
      invuln: 0,
      angle: 0,
      walkPhase: 0,
      moving: false,
      astraCds: [0, 0, 0],
      afterimages: []
    };

    this.companion = {
      name: this.campaign.companion.name,
      aura: this.campaign.companion.aura,
      x: this.w / 2 - 55,
      y: this.h * 0.65 + 20,
      atkCd: 1.2,
      supportCd: 9.0
    };

    this.stageIdx = 0;
    this.waveIdx = 0;
    this.endlessWave = 1;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.punyaEarned = 0;

    this.arrows = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.particles = [];
    this.texts = [];
    this.aoes = [];
    this.slashes = [];

    this.running = true;
    this.paused = false;
    this.sound.startDrone();
    this.sound.playShankha();
    this.spawnWave();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  spawnWave() {
    this.enemies = [];
    this.enemyBullets = [];
    if (this.endless) {
      const count = 4 + Math.floor(this.endlessWave * 1.6);
      const pool = ['rakshasa', 'archer', 'brute', 'illusionist'];
      for (let i = 0; i < count; i++) {
        this.spawnEnemy(pool[i % pool.length], 1 + this.endlessWave * 0.12);
      }
      if (this.endlessWave % 5 === 0) {
        const b = this.campaign.stages[4].boss;
        this.spawnBoss({ ...b, hp: Math.floor(b.hp * (1 + this.endlessWave * 0.15)) });
      }
      this.cb.onHud(this.getHudState());
      return;
    }

    const stage = this.campaign.stages[this.stageIdx];
    if (stage.boss) {
      this.spawnBoss(stage.boss);
    } else {
      const count = 4 + this.stageIdx * 2 + this.waveIdx * 2;
      for (let i = 0; i < count; i++) {
        const type = stage.enemies[i % stage.enemies.length];
        this.spawnEnemy(type, 1 + this.stageIdx * 0.15);
      }
    }
    this.cb.onHud(this.getHudState());
  }

  spawnEnemy(type, scale) {
    const edge = Math.floor(Math.random() * 4);
    let x = this.w / 2, y = 80;
    if (edge === 0) { x = Math.random() * this.w; y = 70; }
    if (edge === 1) { x = this.w - 40; y = 80 + Math.random() * (this.h - 160); }
    if (edge === 2) { x = Math.random() * this.w; y = this.h - 50; }
    if (edge === 3) { x = 40; y = 80 + Math.random() * (this.h - 160); }

    const defs = {
      rakshasa: { hp: 55, speed: 135, radius: 16, color: '#ef4444', range: 28, cd: 1.1 },
      kshatriya: { hp: 60, speed: 140, radius: 16, color: '#f97316', range: 28, cd: 1.0 },
      archer: { hp: 42, speed: 95, radius: 15, color: '#a855f7', range: 340, cd: 1.9 },
      brute: { hp: 135, speed: 82, radius: 24, color: '#b91c1c', range: 44, cd: 1.6 },
      illusionist: { hp: 55, speed: 120, radius: 15, color: '#ec4899', range: 260, cd: 2.1 }
    };
    const d = defs[type] || defs.rakshasa;
    this.enemies.push({
      type,
      x,
      y,
      hp: Math.round(d.hp * scale),
      maxHp: Math.round(d.hp * scale),
      speed: d.speed,
      radius: d.radius,
      color: d.color,
      range: d.range,
      cd: Math.random() * d.cd,
      maxCd: d.cd,
      flash: 0,
      isBoss: false
    });
  }

  spawnBoss(bossDef) {
    this.enemies.push({
      type: 'boss',
      name: bossDef.name,
      title: bossDef.title,
      x: this.w / 2,
      y: 130,
      hp: bossDef.hp,
      maxHp: bossDef.hp,
      speed: bossDef.speed,
      radius: bossDef.radius,
      color: bossDef.color,
      cd: 1.4,
      phase: 1,
      pattern: 0,
      flash: 0,
      isBoss: true
    });
  }

  tryMelee() {
    const p = this.player;
    if (p.meleeCd > 0) return;
    p.comboStep = (p.comboStep % 3) + 1;
    p.comboReset = 0.85;
    const heavy = p.comboStep === 3;
    p.meleeCd = (heavy ? 0.42 : 0.24) / p.fireRateMult;
    p.meleeTimer = 0.16;

    const range = heavy ? 135 : 105;
    this.slashes.push({ x: p.x, y: p.y, angle: p.angle, radius: range * 0.72, heavy, life: 0.16, maxLife: 0.16 });
    this.sound.playHit(heavy);
    if (heavy) {
      this.spawnRing(p.x, p.y, 130, '#fde047', 0.28);
      this.shake = Math.max(this.shake, 7);
    }

    // Cleave enemy bullets in front arc
    this.enemyBullets = this.enemyBullets.filter((b) => {
      const dist = Math.hypot(b.x - p.x, b.y - p.y);
      const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(b.y - p.y, b.x - p.x) - p.angle), Math.cos(Math.atan2(b.y - p.y, b.x - p.x) - p.angle)));
      return !(dist <= range && diff <= 1.25);
    });

    // Hit enemies
    this.enemies.forEach((e) => {
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      const ang = Math.atan2(e.y - p.y, e.x - p.x);
      const diff = Math.abs(Math.atan2(Math.sin(ang - p.angle), Math.cos(ang - p.angle)));
      if (dist <= range + e.radius && (heavy || diff <= 1.2)) {
        const dmg = Math.round((heavy ? 78 : 42) * p.damageMult);
        this.damageEnemy(e, dmg, heavy, heavy ? 'GADA SMASH!' : null);
        e.x += Math.cos(ang) * (heavy ? 55 : 25);
        e.y += Math.sin(ang) * (heavy ? 55 : 25);
      }
    });
  }

  tryDash() {
    const p = this.player;
    if (p.dashCd > 0 || p.dashTimer > 0) return;
    let dx = this.touchMove.x, dy = this.touchMove.y;
    if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
    if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) dx += 1;
    if (Math.hypot(dx, dy) < 0.1) {
      dx = Math.cos(p.angle);
      dy = Math.sin(p.angle);
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len; dy /= len;
    }
    p.dashDir = { x: dx, y: dy };
    p.dashTimer = 0.16;
    p.invuln = 0.24;
    p.dashCd = p.dashCdMax;
    this.sound.playDash();
    this.spawnBurst(p.x, p.y, this.campaign.accent, 10);
  }

  tryParry() {
    const p = this.player;
    if (p.parryCd > 0) return;
    p.parryTimer = 0.28;
    p.parryCd = 0.9;
    this.spawnRing(p.x, p.y, 44, '#fde047', 0.22);
  }

  tryAstra(idx) {
    const p = this.player;
    const astra = this.campaign.astras[idx];
    if (!astra || p.astraCds[idx] > 0 || p.tapas < astra.cost) return;
    p.tapas -= astra.cost;
    p.astraCds[idx] = astra.cd;
    this.sound.playAstra();
    this.shake = Math.max(this.shake, 10);

    if (idx === 0) {
      const tx = this.mouse.x || p.x + Math.cos(p.angle) * 140;
      const ty = this.mouse.y || p.y + Math.sin(p.angle) * 140;
      this.spawnRing(tx, ty, 130, astra.color, 0.45);
      this.spawnBurst(tx, ty, astra.color, 32);
      this.enemies.forEach((e) => {
        if (Math.hypot(e.x - tx, e.y - ty) <= 135 + e.radius) {
          this.damageEnemy(e, Math.round(95 * p.damageMult), true, astra.name.toUpperCase() + '!');
        }
      });
    } else if (idx === 1) {
      this.spawnRing(p.x, p.y, 210, astra.color, 0.45);
      this.enemies.forEach((e) => {
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= 220) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.x += Math.cos(ang) * 90;
          e.y += Math.sin(ang) * 90;
          this.damageEnemy(e, Math.round(55 * p.damageMult), false);
        }
      });
      this.enemyBullets = [];
    } else if (idx === 2) {
      for (let i = 0; i < 12; i++) {
        const ang = (Math.PI * 2 * i) / 12;
        this.arrows.push({
          x: p.x, y: p.y,
          vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
          dmg: Math.round(68 * p.damageMult),
          pierce: 2, homing: true, color: astra.color, life: 1.8
        });
      }
    }
  }

  fireArrows() {
    const p = this.player;
    p.fireCd = 0.24 / p.fireRateMult;
    this.sound.playBow();
    const count = p.multishot;
    const spread = 0.13;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spread;
      const ang = p.angle + offset;
      this.arrows.push({
        x: p.x + Math.cos(ang) * 18,
        y: p.y + Math.sin(ang) * 18,
        vx: Math.cos(ang) * 700,
        vy: Math.sin(ang) * 700,
        dmg: Math.round(28 * p.damageMult),
        pierce: p.pierce,
        homing: false,
        color: this.campaign.heroColor,
        life: 1.3
      });
    }
  }

  damageEnemy(e, dmg, isCrit, label = null) {
    const crit = isCrit || Math.random() < this.player.critChance;
    const finalDmg = crit ? Math.round(dmg * 1.65) : dmg;
    e.hp -= finalDmg;
    e.flash = 0.1;
    this.combo += 1;
    this.comboTimer = 2.6;
    this.score += finalDmg * (1 + Math.floor(this.combo / 5));
    this.sound.playHit(crit);
    this.spawnBurst(e.x, e.y, crit ? '#fde047' : e.color, crit ? 10 : 5);
    this.texts.push({
      x: e.x + (Math.random() - 0.5) * 18,
      y: e.y - e.radius,
      text: label || (crit ? `${finalDmg}!` : `${finalDmg}`),
      color: crit ? '#fde047' : '#ffffff',
      size: crit ? 18 : 14,
      life: 0.75
    });
    if (crit) {
      this.hitStop = 0.03;
      this.shake = Math.max(this.shake, 4);
    }
  }

  spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 210;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.3 + Math.random() * 0.3
      });
    }
  }

  spawnRing(x, y, maxR, color, life) {
    this.aoes.push({ x, y, r: 10, maxR, color, life, maxLife: life });
  }

  loop(now) {
    if (!this.running) return;
    const rawDt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.paused) {
      if (this.hitStop > 0) {
        this.hitStop -= rawDt;
      } else {
        this.update(rawDt);
      }
      this.render(now / 1000);
    }
    requestAnimationFrame((t) => this.loop(t));
  }

  updateCompanion(dt) {
    const c = this.companion;
    const p = this.player;
    let target = null;
    let bestDist = Infinity;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d < bestDist) { bestDist = d; target = e; }
    }

    const goalX = target && this.campaign.id === 'treta' ? target.x - 42 : p.x - 52;
    const goalY = target && this.campaign.id === 'treta' ? target.y : p.y + 18;
    c.x += (goalX - c.x) * Math.min(1, dt * 3.2);
    c.y += (goalY - c.y) * Math.min(1, dt * 3.2);

    c.atkCd -= dt;
    if (c.atkCd <= 0 && target) {
      c.atkCd = this.campaign.id === 'treta' ? 1.55 : 1.35;
      if (this.campaign.id === 'treta') {
        // Hanuman Gada Leap Strike
        this.spawnRing(c.x, c.y, 75, '#fb923c', 0.3);
        if (Math.hypot(target.x - c.x, target.y - c.y) < 95 + target.radius) {
          this.damageEnemy(target, Math.round(34 * p.damageMult), false, 'BAJRANG!');
        }
      } else {
        // Shri Krishna Sudarshana Bolt
        const ang = Math.atan2(target.y - c.y, target.x - c.x);
        this.arrows.push({
          x: c.x, y: c.y,
          vx: Math.cos(ang) * 580, vy: Math.sin(ang) * 580,
          dmg: Math.round(26 * p.damageMult),
          pierce: 0, homing: true, color: '#fde047', life: 1.4
        });
      }
    }

    c.supportCd -= dt;
    if (c.supportCd <= 0) {
      c.supportCd = 9.0;
      p.hp = Math.min(p.maxHp, p.hp + 8);
      p.tapas = Math.min(p.maxTapas, p.tapas + 12);
      this.spawnRing(p.x, p.y, 55, c.aura, 0.35);
      this.texts.push({ x: p.x, y: p.y - 34, text: '+8 PRANA', color: '#86efac', size: 13, life: 0.9 });
    }
  }

  update(dt) {
    const p = this.player;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    p.tapas = Math.min(p.maxTapas, p.tapas + dt * 9 * p.tapasRegenMult);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.parryCd = Math.max(0, p.parryCd - dt);
    p.parryTimer = Math.max(0, p.parryTimer - dt);
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.meleeCd = Math.max(0, p.meleeCd - dt);
    p.meleeTimer = Math.max(0, p.meleeTimer - dt);
    if (p.comboReset > 0) {
      p.comboReset -= dt;
      if (p.comboReset <= 0) p.comboStep = 0;
    }
    p.invuln = Math.max(0, p.invuln - dt);
    p.astraCds = p.astraCds.map((c) => Math.max(0, c - dt));

    // Auto-aim nearest enemy on touch fire, else mouse cursor
    if (this.touchFire && this.enemies.length > 0) {
      const t = this.enemies[0];
      p.angle = Math.atan2(t.y - p.y, t.x - p.x);
    } else if (this.mouse.x || this.mouse.y) {
      p.angle = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
    }

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.x += p.dashDir.x * 760 * dt;
      p.y += p.dashDir.y * 760 * dt;
      p.afterimages.push({ x: p.x, y: p.y, life: 0.22 });
      p.moving = true;
    } else {
      let dx = this.touchMove.x, dy = this.touchMove.y;
      if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
      if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
      if (this.keys['d'] || this.keys['arrowright']) dx += 1;
      const mag = Math.hypot(dx, dy);
      p.moving = mag > 0.08;
      if (p.moving) {
        p.x += (dx / mag) * p.baseSpeed * p.speedMult * dt;
        p.y += (dy / mag) * p.baseSpeed * p.speedMult * dt;
        p.walkPhase += dt;
      }
      if ((this.mouse.down || this.keys['j'] || this.touchFire) && p.fireCd <= 0) {
        this.fireArrows();
      }
    }
    p.x = Math.max(28, Math.min(this.w - 28, p.x));
    p.y = Math.max(70, Math.min(this.h - 28, p.y));
    p.afterimages = p.afterimages.filter((a) => (a.life -= dt) > 0);

    this.updateCompanion(dt);

    // Update Arrows
    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      if (a.homing && this.enemies.length > 0) {
        const target = this.enemies[0];
        const want = Math.atan2(target.y - a.y, target.x - a.x);
        const spd = Math.hypot(a.vx, a.vy);
        a.vx = a.vx * 0.9 + Math.cos(want) * spd * 0.1;
        a.vy = a.vy * 0.9 + Math.sin(want) * spd * 0.1;
      }
      a.x += a.vx * dt;
      a.y += a.vy * dt;

      let hit = false;
      for (const e of this.enemies) {
        if (Math.hypot(e.x - a.x, e.y - a.y) <= e.radius + 7) {
          this.damageEnemy(e, a.dmg, false);
          if (a.pierce > 0) a.pierce -= 1; else hit = true;
          break;
        }
      }
      if (hit || a.life <= 0 || a.x < 0 || a.x > this.w || a.y < 0 || a.y > this.h) {
        this.arrows.splice(i, 1);
      }
    }

    // Update Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.punyaEarned += e.isBoss ? 80 : 10;
        this.spawnBurst(e.x, e.y, e.color, e.isBoss ? 40 : 14);
        this.enemies.splice(i, 1);
        continue;
      }
      e.flash = Math.max(0, e.flash - dt);
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      const ang = Math.atan2(p.y - e.y, p.x - e.x);

      if (e.isBoss) {
        if (e.hp < e.maxHp * 0.5 && e.phase === 1) {
          e.phase = 2;
          this.spawnRing(e.x, e.y, 180, '#fde047', 0.5);
          this.texts.push({ x: e.x, y: e.y - 50, text: 'PHASE II · DIVYA FURY!', color: '#fde047', size: 20, life: 1.4 });
        }
        e.x += Math.cos(ang) * e.speed * (e.phase === 2 ? 1.25 : 1) * dt;
        e.y += Math.sin(ang) * e.speed * (e.phase === 2 ? 1.25 : 1) * dt;
        e.cd -= dt;
        if (e.cd <= 0) {
          e.pattern = (e.pattern + 1) % 3;
          e.cd = e.phase === 2 ? 1.35 : 1.85;
          if (e.pattern === 0) {
            const shots = e.phase === 2 ? 12 : 8;
            for (let s = 0; s < shots; s++) {
              const ba = (Math.PI * 2 * s) / shots + performance.now() * 0.001;
              this.enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 260, vy: Math.sin(ba) * 260, dmg: 16, r: 7, color: e.color });
            }
          } else if (e.pattern === 1) {
            for (let s = -2; s <= 2; s++) {
              const ba = ang + s * 0.16;
              this.enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 340, vy: Math.sin(ba) * 340, dmg: 18, r: 8, color: '#fde047' });
            }
          } else {
            e.x += Math.cos(ang) * 110;
            e.y += Math.sin(ang) * 110;
            this.spawnRing(e.x, e.y, 110, e.color, 0.35);
            if (Math.hypot(p.x - e.x, p.y - e.y) < 110 && p.invuln <= 0) this.hitPlayer(22);
          }
        }
      } else {
        if (dist > e.range) {
          e.x += Math.cos(ang) * e.speed * dt;
          e.y += Math.sin(ang) * e.speed * dt;
        }
        e.cd -= dt;
        if (e.cd <= 0 && dist <= e.range + 40) {
          e.cd = e.maxCd;
          if (e.type === 'archer' || e.type === 'illusionist') {
            this.enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ang) * 290, vy: Math.sin(ang) * 290, dmg: 14, r: 6, color: e.color });
          } else if (p.invuln <= 0) {
            this.hitPlayer(e.type === 'brute' ? 20 : 12);
          }
        }
      }
      e.x = Math.max(30, Math.min(this.w - 30, e.x));
      e.y = Math.max(70, Math.min(this.h - 30, e.y));
    }

    // Update Enemy Bullets & Parry
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dist = Math.hypot(b.x - p.x, b.y - p.y);
      if (dist <= p.radius + b.r + 14 && p.parryTimer > 0) {
        this.sound.playParry();
        this.hitStop = 0.04;
        if (p.parryHeal > 0) p.hp = Math.min(p.maxHp, p.hp + p.parryHeal);
        this.texts.push({ x: p.x, y: p.y - 26, text: 'PARRIED!', color: '#fde047', size: 17, life: 0.8 });
        this.arrows.push({
          x: b.x, y: b.y,
          vx: -b.vx * 2.1, vy: -b.vy * 2.1,
          dmg: Math.round(55 * p.damageMult),
          pierce: 1, homing: true, color: '#fde047', life: 1.5
        });
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (dist <= p.radius + b.r && p.invuln <= 0) {
        this.hitPlayer(b.dmg);
        this.enemyBullets.splice(i, 1);
        continue;
      }
      if (b.x < 0 || b.x > this.w || b.y < 0 || b.y > this.h) {
        this.enemyBullets.splice(i, 1);
      }
    }

    this.particles = this.particles.filter((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; return (pt.life -= dt) > 0; });
    this.texts = this.texts.filter((t) => { t.y -= 32 * dt; return (t.life -= dt) > 0; });
    this.aoes = this.aoes.filter((a) => { a.life -= dt; a.r = a.maxR * (1 - a.life / a.maxLife); return a.life > 0; });
    this.slashes = this.slashes.filter((s) => (s.life -= dt) > 0);

    // Wave / Stage progression
    if (this.enemies.length === 0) {
      if (this.endless) {
        this.endlessWave += 1;
        this.spawnWave();
      } else {
        const stage = this.campaign.stages[this.stageIdx];
        if (!stage.boss && this.waveIdx + 1 < stage.waves) {
          this.waveIdx += 1;
          this.spawnWave();
        } else if (this.stageIdx + 1 < this.campaign.stages.length) {
          this.paused = true;
          this.cb.onChooseBoon(this.campaign.boons);
        } else {
          this.running = false;
          this.sound.playShankha();
          this.cb.onVictory(this.score, this.punyaEarned + 120);
        }
      }
    }
    this.cb.onHud(this.getHudState());
  }

  applyBoonAndNextStage(boon) {
    boon.apply(this.player);
    this.stageIdx += 1;
    this.waveIdx = 0;
    this.paused = false;
    this.spawnWave();
  }

  hitPlayer(dmg) {
    const p = this.player;
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 0.55;
    this.combo = 0;
    this.shake = 10;
    this.sound.playHit(false);
    this.spawnBurst(p.x, p.y, '#ef4444', 12);
    if (p.hp <= 0) {
      this.running = false;
      this.cb.onGameOver(this.score, this.punyaEarned);
    }
  }

  getHudState() {
    const p = this.player;
    const boss = this.enemies.find((e) => e.isBoss);
    const stageName = this.endless
      ? `Endless Yuddha · Wave ${this.endlessWave}`
      : `${this.campaign.stages[this.stageIdx].name} (${this.waveIdx + 1}/${this.campaign.stages[this.stageIdx].waves || 1})`;
    return {
      hp: Math.ceil(p.hp),
      maxHp: p.maxHp,
      tapas: Math.floor(p.tapas),
      maxTapas: p.maxTapas,
      score: this.score,
      combo: this.combo,
      punya: this.punyaEarned,
      stageName,
      companionName: this.companion.name,
      astraCds: p.astraCds,
      astras: this.campaign.astras,
      boss: boss ? { name: boss.name, title: boss.title, hp: boss.hp, maxHp: boss.maxHp } : null
    };
  }

  render(time) {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, this.w, this.h);
    if (this.bgImg.complete && this.bgImg.naturalWidth > 0) {
      ctx.globalAlpha = 0.34;
      const scale = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(this.w / 2, this.h / 2 + 20, Math.min(this.w, this.h) * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    this.aoes.forEach((a) => {
      ctx.strokeStyle = a.color;
      ctx.globalAlpha = Math.max(0, a.life / a.maxLife);
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    this.slashes.forEach((s) => drawMeleeArc(ctx, s));

    const p = this.player;
    p.afterimages.forEach((a) => {
      ctx.globalAlpha = a.life * 2;
      ctx.fillStyle = this.campaign.accent;
      ctx.beginPath();
      ctx.arc(a.x, a.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    });

    drawCompanion(ctx, this.companion, this.campaign.id, time);
    this.enemies.forEach((e) => drawEnemy(ctx, e, time));
    drawHero(ctx, p, this.campaign, time);

    this.arrows.forEach((a) => {
      const ang = Math.atan2(a.vy, a.vx);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(ang);
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.restore();
    });

    this.enemyBullets.forEach((b) => {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    this.particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    this.texts.forEach((t) => {
      ctx.globalAlpha = Math.max(0, t.life);
      ctx.font = `bold ${t.size}px Cinzel, serif`;
      ctx.fillStyle = t.color;
      ctx.textAlign = 'center';
      ctx.fillText(t.text, t.x, t.y);
    });
    ctx.globalAlpha = 1;

    if (this.mouse.x || this.mouse.y) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.mouse.x, this.mouse.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}