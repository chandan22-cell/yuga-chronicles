export const YUGAS = {
  treta: {
    id: "treta",
    title: "Treta Yuga",
    epic: "Ramayana",
    hero: "Shri Rama",
    companion: "Lakshmana",
    chariotName: "Royal Ratha",
    bossName: "Maricha (Mayavi Rakshasa)",
    scoutName: "Rakshasa Scouts",
    dialogue: "Lakshmana: Brother Rama, Rakshasa scouts prowl Dandaka Forest. Beware Maricha's golden illusion near the northern ridge!",
    skyTop: 0x3b6fa0,
    skyHorizon: 0xd9a86c,
    groundHex: 0x264423,
    fogHex: 0x4c6858,
    accentHex: 0xf4b942,
    heroTunic: 0x2c68b8,
    heroCape: 0xf0a830,
    bannerColor: 0xf59e0b
  },
  dvapara: {
    id: "dvapara",
    title: "Dvapara Yuga",
    epic: "Mahabharata",
    hero: "Arjuna",
    companion: "Shri Krishna",
    chariotName: "Kapidhvaja Chariot",
    bossName: "Kaurava Maharathi",
    scoutName: "Kaurava Vanguards",
    dialogue: "Shri Krishna: Partha, lift your Gandiva. Stand firm in Dharma; the Kaurava Maharathi awaits beyond the river!",
    skyTop: 0x1e2b48,
    skyHorizon: 0xc26d4a,
    groundHex: 0x3d3326,
    fogHex: 0x3a3238,
    accentHex: 0xe67e22,
    heroTunic: 0x9b2226,
    heroCape: 0xe6b84c,
    bannerColor: 0xd97706
  }
};

export const ASTRAS = {
  agneyastra: { id: "agneyastra", label: "Agneyastra", cost: 25, damage: 45, radius: 10 },
  varunastra: { id: "varunastra", label: "Varunastra Heal", cost: 20, heal: 30, radius: 8 },
  brahmastra: { id: "brahmastra", label: "Brahmastra", cost: 50, damage: 95, radius: 18 }
};

export function createInitialState(yugaId = "treta") {
  const safeId = YUGAS[yugaId] ? yugaId : "treta";
  return {
    yugaId: safeId,
    hp: 100,
    maxHp: 100,
    tapas: 100,
    maxTapas: 100,
    dharma: 50,
    defeated: 0,
    scoutsDefeated: 0,
    scoutsTotal: 3,
    talkedToCompanion: false,
    rodeChariot: false,
    bossAwakened: false,
    bossDefeated: false,
    bossHp: 220,
    bossMaxHp: 220,
    inChariot: false
  };
}

export function switchYugaState(state, targetYugaId) {
  const nextId = targetYugaId || (state.yugaId === "treta" ? "dvapara" : "treta");
  return createInitialState(nextId);
}

export function canCastAstra(state, astraId) {
  const astra = ASTRAS[astraId];
  if (!astra) return false;
  return state.tapas >= astra.cost;
}

export function castAstraState(state, astraId) {
  const astra = ASTRAS[astraId];
  if (!astra || state.tapas < astra.cost) {
    return { ok: false, state };
  }
  const next = {
    ...state,
    tapas: Math.max(0, state.tapas - astra.cost)
  };
  if (astra.heal) {
    next.hp = Math.min(next.maxHp, next.hp + astra.heal);
  }
  return { ok: true, astra, state: next };
}

export function getChronicleObjectives(state) {
  const yuga = YUGAS[state.yugaId];
  return [
    {
      id: "talk",
      label: `Speak with ${yuga.companion} [F]`,
      done: Boolean(state.talkedToCompanion)
    },
    {
      id: "ratha",
      label: `Ride ${yuga.chariotName} [E]`,
      done: Boolean(state.rodeChariot)
    },
    {
      id: "scouts",
      label: `Repel ${state.scoutsTotal} ${yuga.scoutName} (${Math.min(state.scoutsDefeated, state.scoutsTotal)}/${state.scoutsTotal})`,
      done: state.scoutsDefeated >= state.scoutsTotal
    },
    {
      id: "boss",
      label: `Defeat ${yuga.bossName}`,
      done: Boolean(state.bossDefeated)
    }
  ];
}