import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { YUGA_CAMPAIGNS, UPGRADES, WEAPON_LOADOUTS, VYUHA_FORMATIONS } from '../docs/src/combatData.js';
import { DHARMA_CHAPTERS, applyDharmaChoice, computeSagaEnding } from '../docs/src/dharmaStories.js';
import { createInitialState, switchRoleState, castAstraState, getChronicleObjectives, PLAYABLE_ROLES } from '../docs/src/gameState.js';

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

test('Weapon loadouts, Upgrades, Vyuhas and Astras are valid', () => {
  assert.equal(WEAPON_LOADOUTS.length, 3);
  assert.ok(UPGRADES.length >= 6);
  assert.equal(YUGA_CAMPAIGNS.treta.astras.length, 3);
  assert.equal(YUGA_CAMPAIGNS.dvapara.astras.length, 3);
  assert.ok(VYUHA_FORMATIONS.ring && VYUHA_FORMATIONS.wedge);
});

test('Ramayana & Mahabharata 7-chapter Dharma stories, multi-axis karma, playable roles and endings work', () => {
  assert.equal(DHARMA_CHAPTERS.treta.length, 7);
  assert.equal(DHARMA_CHAPTERS.dvapara.length, 7);
  assert.equal(PLAYABLE_ROLES.treta.length, 3);
  assert.equal(PLAYABLE_ROLES.dvapara.length, 3);

  let st = createInitialState('treta', 'rama');
  assert.equal(st.roleId, 'rama');
  st = switchRoleState(st, 'hanuman');
  assert.equal(st.roleId, 'hanuman');
  assert.equal(st.maxHp, 155);

  const ch = DHARMA_CHAPTERS.treta[0].choices[0];
  st = applyDharmaChoice(st, ch);
  assert.ok(st.dharma > 50);
  assert.ok(st.karuna > 50);
  assert.ok(st.flags[ch.flag]);

  const ult = castAstraState({ ...st, tapas: 100 }, 'ultimate');
  assert.equal(ult.ok, true);
  assert.equal(ult.state.ultimateTimer, 8.0);

  const highEnding = computeSagaEnding('dvapara', { dharma: 90, karuna: 80, kshatra: 60 });
  assert.match(highEnding.title, /PARTHASARATHI/i);
  const darkEnding = computeSagaEnding('dvapara', { dharma: 35, karuna: 30, kshatra: 85 });
  assert.match(darkEnding.title, /ASHES/i);
});

test('All Ramayana & Mahabharata chapters, objectives, and Android PWA manifest are valid', () => {
  for (const yugaId of ['treta', 'dvapara']) {
    for (const ch of DHARMA_CHAPTERS[yugaId]) {
      assert.ok(ch.title && ch.dilemma);
      assert.ok(Array.isArray(ch.choices) && ch.choices.length >= 2);
      for (const c of ch.choices) {
        assert.ok(c.label && c.flag);
      }
    }
    const obj = getChronicleObjectives(createInitialState(yugaId));
    assert.equal(obj.length, 5);
  }
  const manifestUrl = new URL('../docs/manifest.json', import.meta.url);
  const manifest = JSON.parse(fs.readFileSync(manifestUrl, 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.match(manifest.name, /Yuga Chronicles/);
});
