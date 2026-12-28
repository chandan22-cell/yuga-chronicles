# Yuga Chronicles

A mythic Action-RPG vertical slice celebrating the Ramayana (Treta Yuga) and Mahabharata (Dvapara Yuga) with strictly separated timelines, real-time combat, moral Dharma-Sankata boons, and boss-reactive audio.

Live Playable Build: https://chandan22-cell.github.io/yuga-chronicles/

## Features
- Treta Yuga (Shri Rama) — Ally: Hanuman | Mini-Boss: Indrajit (Meghanada) | Final Boss: Ravana (Dashanana)
- Dvapara Yuga (Arjuna) — Ally: Shri Krishna | Mini-Boss: Bhishma Pitamaha | Final Boss: Karna (Radheya)
- Weapon Loadouts: Celestial Bow, Vajra-Gada (+40 HP, heavy cleave), Asi-Khadga (+18% crit, fast combos)
- Combat: 3-hit melee combos, projectile parry (Right-Click / K), i-frame dash (Space), 3 Divyastras (1-3)
- Progression: Persistent Punya upgrades & Endless Yuddha mode
- Audio: Tanpura drone, Shankha conch, boss-reactive Tabla percussion
- Mobile Touch UI toggle

## Controls
- Move: WASD / Arrow Keys
- Shoot Bow: Left-Click (hold) / J
- Melee Combo: F or E
- Parry Projectile: Right-Click / K
- Dash: Space / Shift
- Divyastras: 1, 2, 3

## Local Run & Tests
Run: node --test test/gameState.test.js
Serve: node server.js (http://127.0.0.1:4060)

## Connected to Uranium's Brain
- **CI (`.github/workflows/ci.yml`):** Syntax-checks `server.js` and `docs/src/*.js` and runs unit + QA tests on every push and PR.
- **QA & Monitoring (`.github/workflows/uraniums-brain-qa.yml`):** Scheduled every 6 hours on unlimited free public GitHub Actions minutes; validates assets, PWA manifest, offline/CDN advisories, and captures Playwright desktop/mobile smoke screenshots into `artifacts/brain-qa/` while updating `brain/HEALTH_REPORT.md` and `brain/status.json`.
- **Brain Hub:** Managed alongside DharmaVerse and Uranium Body in [`chandan22-cell/dharmaverse`](https://github.com/chandan22-cell/dharmaverse).