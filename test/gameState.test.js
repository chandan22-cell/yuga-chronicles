import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, switchYugaState, castAstraState, getChronicleObjectives } from "../docs/src/gameState.js";
import { DHARMA_CHAPTERS, applyDharmaChoice } from "../docs/src/dharmaStories.js";

test("strict timeline separation between Treta and Dvapara Yuga", () => {
  const treta = createInitialState("treta");
  const tretaObjs = getChronicleObjectives(treta).map((o) => o.label).join(" ");
  assert.match(tretaObjs, /Lakshmana/);
  assert.doesNotMatch(tretaObjs, /Krishna/);

  const dvapara = switchYugaState(treta, "dvapara");
  const dvaparaObjs = getChronicleObjectives(dvapara).map((o) => o.label).join(" ");
  assert.match(dvaparaObjs, /Shri Krishna/);
  assert.doesNotMatch(dvaparaObjs, /Lakshmana/);
});

test("Astra casting consumes Tapas and Varunastra heals", () => {
  let state = createInitialState("treta");
  state.hp = 60;
  const healRes = castAstraState(state, "varunastra");
  assert.equal(healRes.ok, true);
  assert.equal(healRes.state.hp, 90);
  assert.equal(healRes.state.tapas, 80);
});

test("Dharma-Sankata choices shift Dharma and Tapas within bounds", () => {
  const s = createInitialState("dvapara");
  const ch = DHARMA_CHAPTERS.dvapara[0];
  const next = applyDharmaChoice(s, ch.choices[0]);
  assert.equal(next.dharma, 75);
  assert.equal(next.tapas, 100);
});