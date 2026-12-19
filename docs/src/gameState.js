export const YUGAS = {
  treta: {
    id: "treta",
    title: "Treta Yuga",
    epic: "Ramayana",
    hero: "Shri Rama",
    companion: "Hanuman",
    chariotName: "Royal Ratha",
    vimanaName: "Pushpaka Vimana",
    bossName: "Ravana · Dashanana",
    miniBossName: "Indrajit · Meghanada",
    scoutName: "Rakshasa Vanguards",
    dialogue:
      "Hanuman: Prabhu, Lanka's Maya thickens across Dandaka and the Ram Setu shore. Speak with me [F] to walk the Dharma Chapters, mount the Ratha [E], or soar in the Pushpaka Vimana [V]!",
    skyTop: 0x3b6fa0,
    skyHorizon: 0xd9a86c,
    groundHex: 0x264423,
    fogHex: 0x4c6858,
    accentHex: 0xf4b942,
    heroTunic: 0x2c68b8,
    heroCape: 0xf0a830,
    bannerColor: 0xf59e0b,
    zones: [
      { id: "ayodhya", name: "Ayodhya & Mithila Mandapa", center: [0, 12], radius: 26 },
      { id: "dandaka", name: "Dandaka Banyan Forest", center: [-26, -16], radius: 28 },
      { id: "ramsetu", name: "Dhanushkodi & Ram Setu", center: [0, -36], radius: 24 },
      { id: "lanka", name: "Golden Citadel of Lanka", center: [0, -64], radius: 30 }
    ]
  },
  dvapara: {
    id: "dvapara",
    title: "Dvapara Yuga",
    epic: "Mahabharata",
    hero: "Arjuna",
    companion: "Shri Krishna",
    chariotName: "Kapidhvaja Chariot",
    vimanaName: "Garuda-Vega Aerial Ratha",
    bossName: "Karna · Radheya",
    miniBossName: "Bhishma Pitamaha",
    scoutName: "Kaurava Maharathis",
    dialogue:
      "Shri Krishna: Partha, lift your Gandiva. Stand between the armies, face the Chakravyuha [Vyuha Ring], and choose Dharma without attachment to fruit!",
    skyTop: 0x1e2b48,
    skyHorizon: 0xc26d4a,
    groundHex: 0x3d3326,
    fogHex: 0x3a3238,
    accentHex: 0xe67e22,
    heroTunic: 0x9b2226,
    heroCape: 0xe6b84c,
    bannerColor: 0xd97706,
    zones: [
      { id: "hastinapura", name: "Hastinapura Dharma Sabha", center: [0, 12], radius: 26 },
      { id: "kurukshetra", name: "Kurukshetra Dust Plain", center: [-24, -14], radius: 28 },
      { id: "chakravyuha", name: "Seven-Ring Chakravyuha", center: [0, -38], radius: 24 },
      { id: "dusk", name: "Horizon of the Final Duel", center: [0, -64], radius: 30 }
    ]
  }
};

export const PLAYABLE_ROLES = {
  treta: [
    {
      id: "rama",
      name: "Shri Rama",
      title: "Maryada Purushottama",
      glb: "rama.glb",
      portrait: "./assets/rama_portrait.png",
      tunicHex: 0x2c68b8,
      speedMult: 1.05,
      dmgMult: 1.1,
      meleeMult: 1.0,
      maxHp: 120,
      ultimateName: "Aditya Hridayam",
      desc: "Balanced Kodanda celestial archery & radiant Dharma parry"
    },
    {
      id: "hanuman",
      name: "Hanuman",
      title: "Vayuputra · Sankatmochan",
      glb: "companion.glb",
      portrait: "./assets/hanuman_portrait.png",
      tunicHex: 0xea580c,
      speedMult: 1.22,
      dmgMult: 0.95,
      meleeMult: 1.55,
      maxHp: 155,
      ultimateName: "Panchamukhi Vayu Slam",
      desc: "High-speed leap, crushing Gada shockwaves & immense Prana"
    },
    {
      id: "lakshmana",
      name: "Lakshmana",
      title: "Sheshanaga Avatar",
      glb: "rama.glb",
      portrait: "./assets/rama_portrait.png",
      tunicHex: 0xca8a04,
      speedMult: 1.15,
      dmgMult: 1.18,
      meleeMult: 1.25,
      maxHp: 115,
      ultimateName: "Aindrastra Barrage",
      desc: "Fierce rapid-fire volleys & lethal close-quarters blade combos"
    }
  ],
  dvapara: [
    {
      id: "arjuna",
      name: "Arjuna",
      title: "Gandiva-Dhari · Savyasachi",
      glb: "arjuna.glb",
      portrait: "./assets/arjuna_portrait.png",
      tunicHex: 0x9b2226,
      speedMult: 1.08,
      dmgMult: 1.15,
      meleeMult: 1.0,
      maxHp: 120,
      ultimateName: "Pashupatastra Resonance",
      desc: "Pinpoint Ekagrata bow mastery & all-seeking Astra storms"
    },
    {
      id: "krishna",
      name: "Shri Krishna",
      title: "Parthasarathi · Yogeshwara",
      glb: "companion.glb",
      portrait: "./assets/krishna_portrait.png",
      tunicHex: 0x1d4ed8,
      speedMult: 1.12,
      dmgMult: 1.2,
      meleeMult: 1.15,
      maxHp: 135,
      ultimateName: "Vishwaroopa Sudarshana",
      desc: "Cosmic Sudarshana Chakra orbit, rapid Tapas & Gita enlightenment"
    },
    {
      id: "bhima",
      name: "Bhima",
      title: "Vrikodara · Gada Colossus",
      glb: "companion.glb",
      portrait: "./assets/bhishma_portrait.png",
      tunicHex: 0x7c2d12,
      speedMult: 0.96,
      dmgMult: 0.92,
      meleeMult: 1.65,
      maxHp: 170,
      ultimateName: "Vayu-Kshatra Earthbreaker",
      desc: "Unmatched Gada cleave, massive health pool & Chakravyuha shatter"
    }
  ]
};

export const ASTRAS = {
  agneyastra: { id: "agneyastra", label: "Agneyastra", cost: 25, damage: 48, radius: 11 },
  varunastra: { id: "varunastra", label: "Varunastra Heal", cost: 20, heal: 34, radius: 9 },
  brahmastra: { id: "brahmastra", label: "Brahmastra", cost: 50, damage: 110, radius: 19 },
  ultimate: { id: "ultimate", label: "Divya-Roopa Ultimate", cost: 70, damage: 165, radius: 26 }
};

export function createInitialState(yugaId = "treta", roleId = null) {
  const safeId = YUGAS[yugaId] ? yugaId : "treta";
  const roles = PLAYABLE_ROLES[safeId];
  const role = roles.find((r) => r.id === roleId) || roles[0];
  return {
    yugaId: safeId,
    roleId: role.id,
    hp: role.maxHp,
    maxHp: role.maxHp,
    tapas: 100,
    maxTapas: 100,
    dharma: 50,
    karuna: 50,
    kshatra: 50,
    posture: 100,
    maxPosture: 100,
    defeated: 0,
    scoutsDefeated: 0,
    scoutsTotal: 6,
    talkedToCompanion: false,
    chaptersCompleted: 0,
    totalChapters: 7,
    rodeChariot: false,
    flewVimana: false,
    miniBossDefeated: false,
    bossAwakened: false,
    bossDefeated: false,
    bossHp: 380,
    bossMaxHp: 380,
    inChariot: false,
    inVimana: false,
    ultimateTimer: 0,
    currentZone: YUGAS[safeId].zones[0].name,
    flags: {},
    choicesMade: []
  };
}

export function switchYugaState(state, targetYugaId) {
  const nextId = targetYugaId || (state.yugaId === "treta" ? "dvapara" : "treta");
  return createInitialState(nextId);
}

export function switchRoleState(state, roleId) {
  const roles = PLAYABLE_ROLES[state.yugaId] || PLAYABLE_ROLES.treta;
  const role = roles.find((r) => r.id === roleId);
  if (!role) return state;
  const hpRatio = state.hp / Math.max(1, state.maxHp);
  return {
    ...state,
    roleId: role.id,
    maxHp: role.maxHp,
    hp: Math.max(1, Math.round(role.maxHp * hpRatio))
  };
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
  if (astraId === "ultimate") {
    next.ultimateTimer = 8.0;
    next.hp = Math.min(next.maxHp, next.hp + 20);
  }
  return { ok: true, astra, state: next };
}

export function getChronicleObjectives(state) {
  const yuga = YUGAS[state.yugaId];
  return [
    {
      id: "chapters",
      label: `Live Dharma Chapters (${state.chaptersCompleted || 0}/${state.totalChapters || 7}) [C/F]`,
      done: (state.chaptersCompleted || 0) >= (state.totalChapters || 7)
    },
    {
      id: "ratha",
      label: `Command ${yuga.chariotName} [E] or Vimana [V]`,
      done: Boolean(state.rodeChariot || state.flewVimana)
    },
    {
      id: "scouts",
      label: `Break Vyuha & Defeat ${yuga.scoutName} (${Math.min(state.scoutsDefeated, state.scoutsTotal)}/${state.scoutsTotal})`,
      done: state.scoutsDefeated >= state.scoutsTotal
    },
    {
      id: "miniboss",
      label: `Defeat ${yuga.miniBossName}`,
      done: Boolean(state.miniBossDefeated)
    },
    {
      id: "boss",
      label: `Defeat ${yuga.bossName}`,
      done: Boolean(state.bossDefeated)
    }
  ];
}
