import test from 'node:test';
import assert from 'node:assert/strict';
import { YUGA_CAMPAIGNS, UPGRADES, WEAPON_LOADOUTS } from '../docs/src/combatData.js';

test('Treta and Dvapara Yuga 6-stage campaigns, bosses, allies & portraits are strictly separated', () => {
  assert.equal(YUGA_CAMPAIGNS.treta.heroName, 'Shri Rama');
  assert.equal(YUGA_CAMPAIGNS.treta.companion.name, 'Hanuman');
  assert.equal(YUGA_CAMPAIGNS.dvapara.heroName, 'Arjuna');
  assert.equal(YUGA_CAMPAIGNS.dvapara.companion.name, 'Shri Krishna');
  assert.equal(YUGA_CAMPAIGNS.treta.stages.length, 6);
  assert.equal(YUGA_CAMPAIGNS.dvapara.stages.length, 6);
  assert.ok(YUGA_CAMPAIGNS.treta.stages[2].boss.name.includes('Indrajit'));
  assert.ok(YUGA_CAMPAIGNS.treta.stages[5].boss.name.includes('Ravana'));
  assert.ok(YUGA_CAMPAIGNS.dvapara.stages[2].boss.name.includes('Bhishma'));
  assert.ok(YUGA_CAMPAIGNS.dvapara.stages[5].boss.name.includes('Karna'));
  assert.ok(YUGA_CAMPAIGNS.treta.portrait.includes('rama_portrait'));
  assert.ok(YUGA_CAMPAIGNS.dvapara.portrait.includes('arjuna_portrait'));
});

test('Weapon loadouts, Upgrades and Astras are valid', () => {
  assert.equal(WEAPON_LOADOUTS.length, 3);
  assert.ok(UPGRADES.length >= 5);
  assert.equal(YUGA_CAMPAIGNS.treta.astras.length, 3);
  assert.equal(YUGA_CAMPAIGNS.dvapara.astras.length, 3);
});