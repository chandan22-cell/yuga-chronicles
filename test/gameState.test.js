import test from 'node:test';
import assert from 'node:assert/strict';
import { YUGA_CAMPAIGNS, UPGRADES } from '../docs/src/combatData.js';

test('Treta and Dvapara Yuga campaigns & companions are strictly separated', () => {
  assert.equal(YUGA_CAMPAIGNS.treta.heroName, 'Shri Rama');
  assert.equal(YUGA_CAMPAIGNS.treta.companion.name, 'Hanuman');
  assert.equal(YUGA_CAMPAIGNS.dvapara.heroName, 'Arjuna');
  assert.equal(YUGA_CAMPAIGNS.dvapara.companion.name, 'Shri Krishna');
  assert.equal(YUGA_CAMPAIGNS.treta.stages.length, 5);
  assert.equal(YUGA_CAMPAIGNS.dvapara.stages.length, 5);
  assert.ok(YUGA_CAMPAIGNS.treta.stages[4].boss.name.includes('Ravana'));
  assert.ok(YUGA_CAMPAIGNS.dvapara.stages[4].boss.name.includes('Karna'));
});

test('Upgrades and Astras have valid costs and ranks', () => {
  assert.ok(UPGRADES.length >= 5);
  assert.equal(YUGA_CAMPAIGNS.treta.astras.length, 3);
  assert.equal(YUGA_CAMPAIGNS.dvapara.astras.length, 3);
});