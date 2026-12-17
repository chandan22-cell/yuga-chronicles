import test from 'node:test';
import assert from 'node:assert/strict';
import { YUGA_CAMPAIGNS, UPGRADES, WEAPON_LOADOUTS } from '../docs/src/combatData.js';

test('Treta and Dvapara Yuga 6-stage campaigns, bosses, allies & portraits are strictly separated', () => {
  assert.equal(YUGA_CAMPAIGNS.treta.heroName, 'Shri Rama');
  assert.equal(YUGA_CAMPAIGNS.treta.companion.name, 'Hanuman');
  assert.ok(YUGA_CAMPAIGNS.treta.companion.portrait.includes('hanuman_portrait'));
  assert.ok(YUGA_CAMPAIGNS.treta.stages[5].boss.portrait.includes('ravana_portrait'));

  assert.equal(YUGA_CAMPAIGNS.dvapara.heroName, 'Arjuna');
  assert.equal(YUGA_CAMPAIGNS.dvapara.companion.name, 'Shri Krishna');
  assert.ok(YUGA_CAMPAIGNS.dvapara.companion.portrait.includes('krishna_portrait'));
  assert.ok(YUGA_CAMPAIGNS.dvapara.stages[5].boss.portrait.includes('karna_portrait'));

  assert.equal(YUGA_CAMPAIGNS.treta.stages.length, 6);
  assert.equal(YUGA_CAMPAIGNS.dvapara.stages.length, 6);
});

test('Weapon loadouts, Upgrades and Astras are valid', () => {
  assert.equal(WEAPON_LOADOUTS.length, 3);
  assert.ok(UPGRADES.length >= 5);
  assert.equal(YUGA_CAMPAIGNS.treta.astras.length, 3);
  assert.equal(YUGA_CAMPAIGNS.dvapara.astras.length, 3);
});