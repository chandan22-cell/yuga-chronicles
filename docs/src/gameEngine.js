import { YUGA_CAMPAIGNS, WEAPON_LOADOUTS, VYUHA_FORMATIONS } from './combatData.js';
import { PLAYABLE_ROLES } from './gameState.js';
import { DHARMA_CHAPTERS, applyDharmaChoice, computeSagaEnding } from './dharmaStories.js';
import { drawArenaFloor, drawHero, drawCompanion, drawEnemy, drawMeleeArc } from './renderer.js';

export class YugaGame {
  constructor(canvas, sound, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sound = sound;
    this.cb = callbacks;

    this.keys = {};
    this.mouse = { x: 0, y: 0, down: false, active: false };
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
      if (k === 'k' || k === 'q') this.tryParry();
      if (k === 'f' || k === 'e') this.tryMelee();
      if (k === '1') this.tryAstra(0);
      if (k === '2') this.tryAstra(1);
      if (k === '3') this.tryAstra(2);
      if (k === '4') this.tryUltimate();
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
    this.canvas.addEventListener('mousemove', (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - r.left;
      this.mouse.y = e.clientY - r.top;
      this.mouse.active = (this.mouse.y > 48);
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

  setTouchMove(dx, dy) { this.touchMove.x = dx; this.touchMove.y = dy; }
  setTouchFire(active) { this.touchFire = active; }

  triggerShake(mag = 6, duration = 0.14) {
    if (!this.shakeOffset) this.shakeOffset = { x: 0, y: 0 };
    if (mag >= (this.shakeMag || 0) || (this.shakeTime || 0) <= 0) {
      this.shakeMag = mag;
      this.shakeDuration = Math.max(duration, 0.01);
      this.shakeTime = Math.max(this.shakeTime || 0, duration);
    } else {
      this.shakeTime = Math.max(this.shakeTime || 0, duration);
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  start(yugaId, upgrades, endless = false, weaponId = 'bow', roleId = null) {
    this.shakeMag = 0; this.shakeDuration = 0.01; this.shakeOffset = { x: 0, y: 0 };
    this.shakeTime = 0;
    this.resize();
    if (typeof window !== 'undefined' && !this._resizeBound) {
      this._resizeBound = true;
      window.addEventListener('beforeprint', () => this.resize());
      window.addEventListener('orientationchange', () => this.resize());
    }
    if (typeof ResizeObserver !== 'undefined' && this.canvas && !this._ro) {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this.canvas);
    }

    this.campaign = YUGA_CAMPAIGNS[yugaId];
    this.endless = endless;
    this.bgImg.src = this.campaign.bgImage;

    const roles = PLAYABLE_ROLES[yugaId] || PLAYABLE_ROLES.treta;
    this.role = roles.find((r) => r.id === roleId) || roles[0];
    this.effectiveCampaign = {
      ...this.campaign,
      heroName: this.role.name,
      portrait: this.role.portrait
    };

    const loadout = WEAPON_LOADOUTS.find((w) => w.id === weaponId) || WEAPON_LOADOUTS[0];
    this.loadout = loadout;
    const maxHp = this.role.maxHp + (upgrades.maxHp || 0) * 25 + loadout.hpBonus;
    const parryRank = upgrades.parryMastery || 0;

    this.player = {
      x: this.w / 2,
      y: this.h * 0.65,
      radius: 18,
      hp: maxHp,
      maxHp,
      tapas: 100,
      maxTapas: 100,
      tapasRegenMult: 1 + (upgrades.tapasRegen || 0) * 0.25,
      baseSpeed: 270 * this.role.speedMult,
      speedMult: 1,
      damageMult: (1 + (upgrades.damage || 0) * 0.15) * loadout.dmgMult * this.role.dmgMult,
      meleeMult: loadout.meleeMult * this.role.meleeMult,
      fireRateMult: loadout.fireRate,
      multishot: 1 + (upgrades.multishot || 0),
      pierce: 0,
      critChance: 0.14 + loadout.critBonus,
      parryHeal: parryRank * 5,
      parryReflectMult: 1 + parryRank * 0.15,
      dashCdMax: Math.max(0.38, 1.05 * (1 - (upgrades.dashCd || 0) * 0.12)),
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
      ultimateCd: 0,
      ultimateTimer: 0,
      afterimages: []
    };

    this.karma = {
      dharma: 50,
      karuna: 50,
      kshatra: 50,
      maxTapas: 100,
      tapas: 100,
      maxHp: this.player.maxHp,
      hp: this.player.hp,
      flags: {},
      choicesMade: []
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
        const b = this.campaign.stages[this.campaign.stages.length - 1].boss;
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
      const vyuha = stage.vyuha || 'wedge';
      for (let i = 0; i < count; i++) {
        const type = stage.enemies[i % stage.enemies.length];
        const pos = this.getVyuhaSpawn(vyuha, i, count);
        this.spawnEnemy(type, 1 + this.stageIdx * 0.14, pos);
      }
      const vMeta = VYUHA_FORMATIONS[vyuha];
      if (vMeta) {
        this.texts.push({ x: this.w / 2, y: 120, text: `${vMeta.name.toUpperCase()} FORMATION!`, color: '#fbbf24', size: 18, life: 1.8 });
      }
    }
    this.cb.onHud(this.getHudState());
  }

  getVyuhaSpawn(vyuha, i, total) {
    const cx = this.w / 2;
    const cy = this.h / 2;
    if (vyuha === 'ring') {
      const ang = (Math.PI * 2 * i) / total;
      const rad = Math.min(this.w, this.h) * 0.36;
      return { x: Math.max(40, Math.min(this.w - 40, cx + Math.cos(ang) * rad)), y: Math.max(80, Math.min(this.h - 40, cy + Math.sin(ang) * rad)) };
    }
    if (vyuha === 'lotus') {
      const ang = (Math.PI * 2 * i) / total;
      const rad = (i % 2 === 0 ? 0.38 : 0.25) * Math.min(this.w, this.h);
      return { x: Math.max(40, Math.min(this.w - 40, cx + Math.cos(ang) * rad)), y: Math.max(80, Math.min(this.h - 40, cy + Math.sin(ang) * rad)) };
    }
    if (vyuha === 'wedge') {
      const lane = i - (total - 1) / 2;
      return { x: Math.max(40, Math.min(this.w - 40, cx + lane * 64)), y: Math.max(76, 92 + Math.abs(lane) * 28) };
    }
    return null;
  }

  spawnEnemy(type, scale, customPos = null) {
    let x = this.w / 2, y = 80;
    if (customPos) {
      x = customPos.x;
      y = customPos.y;
    } else {
      const edge = Math.floor(Math.random() * 4);
      if (edge === 0) { x = Math.random() * this.w; y = 70; }
      if (edge === 1) { x = this.w - 40; y = 80 + Math.random() * (this.h - 160); }
      if (edge === 2) { x = Math.random() * this.w; y = this.h - 50; }
      if (edge === 3) { x = 40; y = 80 + Math.random() * (this.h - 160); }
    }

    const defs = {
      rakshasa: { hp: 55, speed: 135, radius: 16, color: '#ef4444', range: 28, cd: 1.1 },
      kshatriya: { hp: 60, speed: 140, radius: 16, color: '#f97316', range: 28, cd: 1.0 },
      archer: { hp: 42, speed: 95, radius: 15, color: '#a855f7', range: 340, cd: 1.9 },
      brute: { hp: 135, speed: 82, radius: 24, color: '#b91c1c', range: 44, cd: 1.6 },
      illusionist: { hp: 55, speed: 120, radius: 15, color: '#ec4899', range: 260, cd: 2.1 }
    };
    const d = defs[type] || defs.rakshasa;
    this.enemies.push({
      type, x, y,
      hp: Math.round(d.hp * scale),
      maxHp: Math.round(d.hp * scale),
      speed: d.speed, radius: d.radius, color: d.color,
      range: d.range, cd: Math.random() * d.cd, maxCd: d.cd,
      flash: 0, isBoss: false
    });
  }

  spawnBoss(bossDef) {
    this.enemies.push({
      type: 'boss',
      name: bossDef.name,
      title: bossDef.title,
      isMiniBoss: !!bossDef.isMiniBoss, portrait: bossDef.portrait || '',
      x: this.w / 2, y: 135,
      hp: bossDef.hp, maxHp: bossDef.hp,
      speed: bossDef.speed, radius: bossDef.radius, color: bossDef.color,
      cd: 1.4, phase: 1, pattern: 0, flash: 0, isBoss: true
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

    const range = heavy ? 146 : 112;
    this.slashes.push({ x: p.x, y: p.y, angle: p.angle, radius: range * 0.74, heavy, life: 0.18, maxLife: 0.18 });
    this.sound.playHit(heavy);
    this.triggerShake(4, 0.08);
    if (heavy) {
      this.spawnRing(p.x, p.y, 144, '#fde047', 0.3);
      this.spawnBurst(p.x + Math.cos(p.angle) * 60, p.y + Math.sin(p.angle) * 60, '#fde047', 16);
      this.shake = Math.max(this.shake, 8);
    }

    this.enemyBullets = this.enemyBullets.filter((b) => {
      const dist = Math.hypot(b.x - p.x, b.y - p.y);
      const diff = Math.abs(Math.atan2(Math.sin(Math.atan2(b.y - p.y, b.x - p.x) - p.angle), Math.cos(Math.atan2(b.y - p.y, b.x - p.x) - p.angle)));
      return !(dist <= range && diff <= 1.25);
    });

    this.enemies.forEach((e) => {
      const dist = Math.hypot(e.x - p.x, e.y - p.y);
      const ang = Math.atan2(e.y - p.y, e.x - p.x);
      const diff = Math.abs(Math.atan2(Math.sin(ang - p.angle), Math.cos(ang - p.angle)));
      if (dist <= range + e.radius && (heavy || diff <= 1.2)) {
        const dmg = Math.round((heavy ? 88 : 46) * p.damageMult * (p.meleeMult || 1));
        this.damageEnemy(e, dmg, heavy, heavy ? 'VAJRA SMASH!' : null);
        e.x += Math.cos(ang) * (heavy ? 58 : 26);
        e.y += Math.sin(ang) * (heavy ? 58 : 26);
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
    this.spawnBurst(p.x, p.y, this.campaign.accent, 12);
  }

  tryParry() {
    const p = this.player;
    if (p.parryCd > 0) return;
    p.parryTimer = 0.34;
    p.parryCd = 0.8;
    this.spawnRing(p.x, p.y, 52, '#fde047', 0.24);
  }

  tryUltimate() {
    const p = this.player;
    if (p.ultimateCd > 0 || p.tapas < 70) return;
    p.tapas -= 70;
    p.ultimateCd = 16;
    p.ultimateTimer = 7.5;
    p.hp = Math.min(p.maxHp, p.hp + 20);
    this.sound.playShankha();
    this.sound.playAstra();
    this.triggerShake(13, 0.32);
    this.spawnRing(p.x, p.y, 260, '#fef08a', 0.55);
    this.texts.push({ x: p.x, y: p.y - 44, text: `${this.role.ultimateName.toUpperCase()}!`, color: '#fef08a', size: 21, life: 1.5 });
  }

  tryAstra(idx) {
    const p = this.player;
    const astra = this.campaign.astras[idx];
    if (!astra || p.astraCds[idx] > 0 || p.tapas < astra.cost) return;
    p.tapas -= astra.cost;
    p.astraCds[idx] = astra.cd;
    this.sound.playAstra();
    this.triggerShake(11, 0.24);
    this.shake = Math.max(this.shake, 11);

    if (idx === 0) {
      const tx = this.mouse.x || p.x + Math.cos(p.angle) * 140;
      const ty = this.mouse.y || p.y + Math.sin(p.angle) * 140;
      this.spawnRing(tx, ty, 145, astra.color, 0.45);
      this.spawnBurst(tx, ty, astra.color, 38);
      this.enemies.forEach((e) => {
        if (Math.hypot(e.x - tx, e.y - ty) <= 145 + e.radius) {
          this.damageEnemy(e, Math.round(110 * p.damageMult), true, astra.name.toUpperCase() + '!');
        }
      });
    } else if (idx === 1) {
      p.hp = Math.min(p.maxHp, p.hp + 18);
      this.spawnRing(p.x, p.y, 225, astra.color, 0.45);
      this.enemies.forEach((e) => {
        const dist = Math.hypot(e.x - p.x, e.y - p.y);
        if (dist <= 235) {
          const ang = Math.atan2(e.y - p.y, e.x - p.x);
          e.x += Math.cos(ang) * 98;
          e.y += Math.sin(ang) * 98;
          this.damageEnemy(e, Math.round(65 * p.damageMult), false);
        }
      });
      this.enemyBullets = [];
    } else if (idx === 2) {
      for (let i = 0; i < 14; i++) {
        const ang = (Math.PI * 2 * i) / 14;
        this.arrows.push({
          x: p.x, y: p.y,
          vx: Math.cos(ang) * 540, vy: Math.sin(ang) * 540,
          dmg: Math.round(74 * p.damageMult),
          pierce: 2, homing: true, color: astra.color, life: 1.85, trail: []
        });
      }
    }
  }

  fireArrows() {
    const p = this.player;
    const ultBoost = p.ultimateTimer > 0 ? 1.35 : 1.0;
    p.fireCd = 0.23 / (p.fireRateMult * ultBoost);
    this.sound.playBow();
    const count = p.multishot + (p.ultimateTimer > 0 ? 1 : 0);
    const spread = 0.12;
    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spread;
      const ang = p.angle + offset;
      this.arrows.push({
        x: p.x + Math.cos(ang) * 18,
        y: p.y + Math.sin(ang) * 18,
        vx: Math.cos(ang) * 740,
        vy: Math.sin(ang) * 740,
        dmg: Math.round(32 * p.damageMult * ultBoost),
        pierce: p.pierce, homing: p.ultimateTimer > 0,
        color: p.ultimateTimer > 0 ? '#fef08a' : this.campaign.heroColor,
        life: 1.3, trail: []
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
    this.spawnBurst(e.x, e.y, crit ? '#fde047' : e.color, crit ? 12 : 6);
    this.texts.push({
      x: e.x + (Math.random() - 0.5) * 18,
      y: e.y - e.radius,
      text: label || (crit ? `${finalDmg}!` : `${finalDmg}`),
      color: crit ? '#fde047' : '#ffffff',
      size: crit ? 18 : 14,
      life: 0.78
    });
    if (crit) {
      this.hitStop = Math.max(this.hitStop || 0, 0.03);
      this.shake = Math.max(this.shake, 4.5);
    }
  }

  spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 220;
      this.particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.8, color, life: 0.3 + Math.random() * 0.3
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
      if (this.hitStop > 0) this.hitStop = Math.max(0, this.hitStop - rawDt);
      else this.update(rawDt);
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
    const goalX = target && this.campaign.id === 'treta' ? target.x - 68 : p.x - 74;
    const goalY = target && this.campaign.id === 'treta' ? target.y + 16 : p.y + 26;
    c.x += (goalX - c.x) * Math.min(1, dt * 3.4);
    c.y += (goalY - c.y) * Math.min(1, dt * 3.4);

    c.atkCd -= dt;
    if (c.atkCd <= 0 && target) {
      c.atkCd = this.campaign.id === 'treta' ? 1.45 : 1.25;
      if (this.campaign.id === 'treta') {
        this.spawnRing(c.x, c.y, 84, '#fb923c', 0.3);
        if (Math.hypot(target.x - c.x, target.y - c.y) < 106 + target.radius) {
          this.damageEnemy(target, Math.round(38 * p.damageMult), false, 'BAJRANG!');
        }
      } else {
        const ang = Math.atan2(target.y - c.y, target.x - c.x);
        this.arrows.push({
          x: c.x, y: c.y, vx: Math.cos(ang) * 620, vy: Math.sin(ang) * 620,
          dmg: Math.round(30 * p.damageMult), pierce: 0, homing: true, color: '#fde047', life: 1.4, trail: []
        });
      }
    }

    c.supportCd -= dt;
    if (c.supportCd <= 0) {
      c.supportCd = 9.0;
      p.hp = Math.min(p.maxHp, p.hp + 9);
      p.tapas = Math.min(p.maxTapas, p.tapas + 15);
      this.spawnRing(p.x, p.y, 60, c.aura, 0.35);
      this.texts.push({ x: p.x, y: p.y - 34, text: '+9 PRANA', color: '#86efac', size: 13, life: 0.9 });
    }
  }

  update(dt) {
    if (this.shakeTime > 0) { this.shakeTime = Math.max(0, this.shakeTime - dt); if (this.shakeTime === 0) this.shakeMag = 0; this.shakeDuration = 0.01; this.shakeOffset = { x: 0, y: 0 }; }
    const p = this.player;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    p.tapas = Math.min(p.maxTapas, p.tapas + dt * 10.5 * p.tapasRegenMult);
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.parryCd = Math.max(0, p.parryCd - dt);
    p.parryTimer = Math.max(0, p.parryTimer - dt);
    p.fireCd = Math.max(0, p.fireCd - dt);
    p.meleeCd = Math.max(0, p.meleeCd - dt);
    p.meleeTimer = Math.max(0, p.meleeTimer - dt);
    p.ultimateCd = Math.max(0, p.ultimateCd - dt);
    if (p.ultimateTimer > 0) {
      p.ultimateTimer = Math.max(0, p.ultimateTimer - dt);
      this.enemies.forEach((e) => {
        if (Math.hypot(e.x - p.x, e.y - p.y) < 92 + e.radius && Math.random() < dt * 8) {
          this.damageEnemy(e, Math.round(16 * p.damageMult), false);
        }
      });
    }
    if (p.comboReset > 0) {
      p.comboReset -= dt;
      if (p.comboReset <= 0) p.comboStep = 0;
    }
    p.invuln = Math.max(0, p.invuln - dt);
    p.astraCds = p.astraCds.map((c) => Math.max(0, c - dt));

    if (this.touchFire && this.enemies.length > 0) {
      const t = this.enemies[0];
      p.angle = Math.atan2(t.y - p.y, t.x - p.x);
    } else if (this.mouse.active && this.mouse.y > 48) {
      p.angle = Math.atan2(this.mouse.y - p.y, this.mouse.x - p.x);
    }

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      p.x += p.dashDir.x * 790 * dt;
      p.y += p.dashDir.y * 790 * dt;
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

    for (let i = this.arrows.length - 1; i >= 0; i--) {
      const a = this.arrows[i];
      a.life -= dt;
      a.trail.push({ x: a.x, y: a.y });
      if (a.trail.length > 6) a.trail.shift();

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

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.punyaEarned += e.isBoss ? (e.isMiniBoss ? 50 : 90) : 10;
        this.spawnBurst(e.x, e.y, e.color, e.isBoss ? 44 : 15);
        this.enemies.splice(i, 1);
        continue;
      }
      e.flash = Math.max(0, e.flash - dt);
      const dist = Math.hypot(p.x - e.x, p.y - e.y);
      // YC-2D-41: zero-allocation wind-up telegraph ramp (0..1) before enemy/boss attacks
      const telWin = e.isBoss ? (e.phase === 2 ? 0.34 : 0.45) : 0.32;
      const inTelRange = e.isBoss || dist <= e.range + 65;
      e.telegraph = (e.cd > 0 && e.cd <= telWin && inTelRange) ? (1 - e.cd / telWin) : 0;
      const ang = Math.atan2(p.y - e.y, p.x - e.x);

      if (e.isBoss) {
        if (e.hp < e.maxHp * 0.5 && e.phase === 1) {
          e.phase = 2;
          this.spawnRing(e.x, e.y, 190, '#fde047', 0.5);
          this.texts.push({ x: e.x, y: e.y - 52, text: 'PHASE II · DIVYA FURY!', color: '#fde047', size: 20, life: 1.4 });
        }
        e.x += Math.cos(ang) * e.speed * (e.phase === 2 ? 1.25 : 1) * dt;
        e.y += Math.sin(ang) * e.speed * (e.phase === 2 ? 1.25 : 1) * dt;
        e.cd -= dt;
        if (e.cd <= 0) {
          e.pattern = (e.pattern + 1) % 3;
          e.cd = e.phase === 2 ? 1.3 : 1.8;
          if (e.pattern === 0) {
            const shots = e.phase === 2 ? 12 : 8;
            for (let s = 0; s < shots; s++) {
              const ba = (Math.PI * 2 * s) / shots + performance.now() * 0.001;
              this.enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 265, vy: Math.sin(ba) * 265, dmg: 16, r: 7, color: e.color });
            }
          } else if (e.pattern === 1) {
            for (let s = -2; s <= 2; s++) {
              const ba = ang + s * 0.16;
              this.enemyBullets.push({ x: e.x, y: e.y, vx: Math.cos(ba) * 340, vy: Math.sin(ba) * 340, dmg: 18, r: 8, color: '#fde047' });
            }
          } else {
            e.x += Math.cos(ang) * 112;
            e.y += Math.sin(ang) * 112;
            this.spawnRing(e.x, e.y, 112, e.color, 0.35);
            if (Math.hypot(p.x - e.x, p.y - e.y) < 112 && p.invuln <= 0) this.hitPlayer(22);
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
      if (!e.isBoss && dist < e.radius + p.radius + 14 && dist > 0.1) {
        const push = (e.radius + p.radius + 14 - dist) * 0.35;
        e.x -= Math.cos(ang) * push;
        e.y -= Math.sin(ang) * push;
      }
      e.x = Math.max(30, Math.min(this.w - 30, e.x));
      for (let j = i - 1; j >= 0; j--) {
        const o = this.enemies[j];
        const sdx = e.x - o.x;
        const sdy = e.y - o.y;
        const sd = Math.hypot(sdx, sdy);
        const minSep = e.radius + o.radius + 14;
        if (sd > 0.1 && sd < minSep) {
          const push = (minSep - sd) * 0.25;
          e.x += (sdx / sd) * push;
          e.y += (sdy / sd) * push;
          o.x -= (sdx / sd) * push;
          o.y -= (sdy / sd) * push;
        }
      }
      e.y = Math.max(70, Math.min(this.h - 30, e.y));
    }

    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dist = Math.hypot(b.x - p.x, b.y - p.y);
      if (dist <= p.radius + b.r + 18 && p.parryTimer > 0) {
        this.sound.playParry();
        this.triggerShake(7, 0.14);
        this.hitStop = Math.max(this.hitStop || 0, 0.045);
        this.spawnBurst(b.x, b.y, '#fef08a', 14);
        if (p.parryHeal > 0) p.hp = Math.min(p.maxHp, p.hp + p.parryHeal);
        this.texts.push({ x: p.x, y: p.y - 28, text: 'PARRIED!', color: '#fde047', size: 17, life: 0.85 });
        this.arrows.push({
          x: b.x, y: b.y, vx: -b.vx * 2.15, vy: -b.vy * 2.15,
          dmg: Math.round(60 * p.damageMult * p.parryReflectMult), pierce: 1, homing: true, color: '#fde047', life: 1.5, trail: []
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
          const story = this.campaign.storyBeats[this.stageIdx % this.campaign.storyBeats.length];
          const chapters = DHARMA_CHAPTERS[this.campaign.id] || [];
          const chapter = chapters[this.stageIdx % chapters.length] || null;
          this.cb.onChooseBoon(this.campaign.boons, story, chapter);
        } else {
          this.running = false;
          if (this.sound.setBossMode) this.sound.setBossMode(false);
          this.sound.playShankha();
          const ending = computeSagaEnding(this.campaign.id, this.karma);
          this.cb.onVictory(this.score, this.punyaEarned + 160, ending, this.karma);
        }
      }
    }
    this.cb.onHud(this.getHudState());
  }

  applyBoonAndNextStage(boon, chapterChoice = null) {
    if (boon && boon.apply) boon.apply(this.player);
    if (chapterChoice) {
      this.karma = applyDharmaChoice(this.karma, chapterChoice);
      this.player.maxHp = Math.max(this.player.maxHp, this.karma.maxHp);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.max(0, chapterChoice.hpDelta || 0));
      if (this.sound.playSitarPluck) this.sound.playSitarPluck();
    }
    this.stageIdx += 1;
    this.waveIdx = 0;
    this.paused = false;
    this.spawnWave();
  }

  hitPlayer(dmg) {
    const p = this.player;
    // YC-2D-208: 150ms Perfect Parry (first 0.15s of 0.34s parryTimer) + late Guard
    if (p.parryTimer > 0) {
      if (p.parryTimer >= 0.19) {
        p.parryTimer = 0;
        p.invuln = Math.max(p.invuln || 0, 0.35);
        if (p.parryHeal > 0) p.hp = Math.min(p.maxHp || p.hp, p.hp + p.parryHeal);
        this.hitStop = Math.max(this.hitStop || 0, 0.065);
        this.shake = Math.max(this.shake || 0, 5);
        this.shakeDuration = Math.max(this.shakeDuration || 0, 0.18);
        this.spawnRing(p.x, p.y, 76, '#fde047', 0.3);
        this.spawnBurst(p.x, p.y, '#fde047', 16);
        this.texts.push({ x: p.x, y: p.y - 36, text: 'PERFECT PARRY!', color: '#fde047', size: 18, life: 0.9 });
        if (this.sound.playParry) this.sound.playParry();
        else this.sound.playHit(true);
        return;
      }
      dmg = Math.max(1, Math.round(dmg * 0.5));
      p.parryTimer = 0;
      p.invuln = Math.max(p.invuln || 0, 0.3);
      this.spawnRing(p.x, p.y, 48, '#e2e8f0', 0.22);
      this.texts.push({ x: p.x, y: p.y - 32, text: 'GUARDED', color: '#e2e8f0', size: 15, life: 0.7 });
      p.hp = Math.max(0, p.hp - dmg);
      this.sound.playHit(false);
      if (p.hp <= 0) {
        this.running = false;
        if (this.sound.setBossMode) this.sound.setBossMode(false);
        this.cb.onGameOver(this.score, this.punyaEarned, this.karma);
      }
      return;
    }
    p.hp = Math.max(0, p.hp - dmg);
    p.invuln = 0.55;
    this.combo = 0;
    this.shake = Math.max(this.shake || 0, 10);
    this.shakeDuration = Math.max(this.shakeDuration || 0, 0.25);
    this.sound.playHit(false);
    this.spawnBurst(p.x, p.y, '#ef4444', 12);
    if (p.hp <= 0) {
      this.running = false;
      if (this.sound.setBossMode) this.sound.setBossMode(false);
      this.cb.onGameOver(this.score, this.punyaEarned, this.karma);
    }
  }

  getHudState() {
    const p = this.player;
    const boss = this.enemies.find((e) => e.isBoss);
    if (this.sound && this.sound.setBossMode) this.sound.setBossMode(!!boss);
    const stage = this.campaign.stages[this.stageIdx];
    const stageName = this.endless
      ? `Endless Yuddha · Wave ${this.endlessWave}`
      : `${stage.kanda ? stage.kanda + ' · ' : ''}${stage.name} (${this.waveIdx + 1}/${stage.waves || 1})`;
    return {
      hp: Math.ceil(p.hp), maxHp: p.maxHp,
      tapas: Math.floor(p.tapas), maxTapas: p.maxTapas,
      score: this.score, combo: this.combo, punya: this.punyaEarned,
      dharma: this.karma.dharma, karuna: this.karma.karuna, kshatra: this.karma.kshatra,
      stageName, companionName: this.companion.name, companionPortrait: this.campaign.companion.portrait || '',
      astraCds: p.astraCds, astras: this.campaign.astras,
      ultimateCd: p.ultimateCd, ultimateName: this.role.ultimateName, ultimateActive: p.ultimateTimer > 0,
      boss: boss ? { name: boss.name, title: boss.title, hp: boss.hp, maxHp: boss.maxHp, portrait: boss.portrait || '' } : null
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
      ctx.globalAlpha = 0.36;
      const scale = Math.max(this.w / this.bgImg.naturalWidth, this.h / this.bgImg.naturalHeight);
      const dw = this.bgImg.naturalWidth * scale;
      const dh = this.bgImg.naturalHeight * scale;
      ctx.drawImage(this.bgImg, (this.w - dw) / 2, (this.h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }

    const __ycShake = this.shakeTime > 0;
    if (__ycShake) {
      if (!this.shakeOffset) this.shakeOffset = { x: 0, y: 0 };
      const _t = Math.min(1, Math.max(0, this.shakeTime / Math.max(this.shakeDuration || 0.14, 0.01)));
      const _amp = this.shakeMag * _t * _t;
      this.shakeOffset.x = (Math.random() * 2 - 1) * _amp;
      this.shakeOffset.y = (Math.random() * 2 - 1) * _amp;
      ctx.save();
      ctx.translate(this.shakeOffset.x, this.shakeOffset.y);
    }
    drawArenaFloor(ctx, this.w, this.h, time, this.campaign.id);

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

    if (p.ultimateTimer > 0) {
      for (let i = 0; i < 4; i++) {
        const a = time * 5.2 + (Math.PI * 2 * i) / 4;
        const cx = p.x + Math.cos(a) * 64;
        const cy = p.y + Math.sin(a) * 64;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    drawCompanion(ctx, this.companion, this.campaign.id, time);
    this.enemies.forEach((e) => drawEnemy(ctx, e, time));
    drawHero(ctx, p, this.effectiveCampaign, time);

    this.arrows.forEach((a) => {
      if (a.trail && a.trail.length > 1) {
        ctx.strokeStyle = a.color;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(a.trail[0].x, a.trail[0].y);
        for (let t = 1; t < a.trail.length; t++) ctx.lineTo(a.trail[t].x, a.trail[t].y);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const ang = Math.atan2(a.vy, a.vx);
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(ang);
      ctx.shadowColor = a.color;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = a.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;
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

    if (this.mouse.active && this.mouse.y > 48) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.mouse.x, this.mouse.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    if (__ycShake) ctx.restore();
  }
}
