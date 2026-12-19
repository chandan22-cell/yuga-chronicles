export const WEAPON_LOADOUTS = [
  { id: 'bow', name: 'Celestial Bow (Kodanda / Gandiva)', desc: 'Fast volleys · Balanced range & Astra resonance', hpBonus: 0, dmgMult: 1.0, fireRate: 1.0, critBonus: 0, meleeMult: 1.0 },
  { id: 'gada', name: 'Vajra-Gada', desc: '+45 Max HP · Heavy Chakravyuha shockwave cleave', hpBonus: 45, dmgMult: 0.94, fireRate: 0.88, critBonus: 0.06, meleeMult: 1.6 },
  { id: 'khadga', name: 'Asi-Khadga & Chakra', desc: '+20% Crit · Rapid blade combos & deflect window', hpBonus: 15, dmgMult: 1.1, fireRate: 1.24, critBonus: 0.2, meleeMult: 1.35 }
];

export const UPGRADES = [
  { id: 'maxHp', name: 'Prana Vayu', desc: '+25 Max HP per rank', baseCost: 40, maxRank: 5, perRank: 25 },
  { id: 'damage', name: 'Astra Mastery', desc: '+15% Bow & Melee Damage', baseCost: 50, maxRank: 5, perRank: 0.15 },
  { id: 'multishot', name: 'Sahasra-Bana', desc: '+1 Extra Arrow per volley', baseCost: 120, maxRank: 2, perRank: 1 },
  { id: 'tapasRegen', name: 'Dhyana Flow', desc: '+25% Tapas (Astra Energy) regen', baseCost: 45, maxRank: 4, perRank: 0.25 },
  { id: 'dashCd', name: 'Vayu-Gati', desc: '-12% Dash Cooldown', baseCost: 45, maxRank: 4, perRank: 0.12 },
  { id: 'parryMastery', name: 'Sthitaprajna Parry', desc: '+15% Reflect Damage & +5 HP on Deflect', baseCost: 60, maxRank: 3, perRank: 1 }
];

export const VYUHA_FORMATIONS = {
  wedge: { name: 'Garuda Vyuha', desc: 'Eagle-wedge swift assault' },
  ring: { name: 'Chakravyuha', desc: 'Spinning multi-ring encirclement' },
  lotus: { name: 'Padma Vyuha', desc: 'Layered illusion & archer petals' },
  citadel: { name: 'Asura Phalanx', desc: 'Armored vanguard shielding ranged casters' }
};

export const YUGA_CAMPAIGNS = {
  treta: {
    id: 'treta',
    title: 'Treta Yuga · Ramayana',
    heroName: 'Shri Rama',
    heroTitle: 'Kodanda-Pani · Maryada Purushottama',
    companion: { name: 'Hanuman', role: 'Vayuputra · Gada Vanguard', portrait: './assets/hanuman_portrait.png', color: '#f97316', aura: '#fde047' },
    subtitle: 'Mithila & Ayodhya to Lanka — Live Every Kanda, Uphold Dharma against Maya',
    bgImage: './assets/treta_scene.png',
    portrait: './assets/rama_portrait.png',
    accent: '#f59e0b',
    heroColor: '#fbbf24',
    skinColor: '#38bdf8',
    capeColor: '#ea580c',
    ultimateName: 'Aditya Hridayam · Surya-Roopa',
    astras: [
      { key: '1', name: 'Agneyastra', cost: 28, cd: 5, color: '#f97316', desc: 'Explosive solar firestorm around cursor' },
      { key: '2', name: 'Varunastra', cost: 24, cd: 6, color: '#38bdf8', desc: 'Tidal shockwave pushing & slowing foes + 18 Prana' },
      { key: '3', name: 'Brahmastra', cost: 55, cd: 11, color: '#fef08a', desc: 'Homing celestial barrage across the arena' }
    ],
    stages: [
      { name: 'Ayodhya & Dandaka Outskirts', kanda: 'Bala & Ayodhya Kanda', vyuha: 'wedge', waves: 2, enemies: ['rakshasa', 'archer'] },
      { name: 'Panchavati Maya Ambush', kanda: 'Aranya Kanda', vyuha: 'lotus', waves: 2, enemies: ['rakshasa', 'archer', 'illusionist'] },
      {
        name: 'Nikumbhila Grove · Meghanada',
        kanda: 'Yuddha Kanda · Indrajit',
        vyuha: 'lotus',
        boss: {
          name: 'Indrajit · Meghanada', portrait: './assets/indrajit_portrait.png',
          title: 'Master of Maya & Nagapasha',
          hp: 1050,
          speed: 126,
          radius: 30,
          color: '#a855f7',
          isMiniBoss: true
        }
      },
      { name: 'Kishkindha & Ram Setu Crossing', kanda: 'Kishkindha & Sundara Kanda', vyuha: 'wedge', waves: 3, enemies: ['rakshasa', 'brute', 'archer'] },
      { name: 'Lanka Outer Ramparts', kanda: 'Yuddha Kanda · Assault', vyuha: 'citadel', waves: 3, enemies: ['brute', 'illusionist', 'archer'] },
      {
        name: 'Golden Citadel of Lanka',
        kanda: 'Yuddha Kanda · Finale',
        vyuha: 'citadel',
        boss: {
          name: 'Ravana · Dashanana', portrait: './assets/ravana_portrait.png',
          title: 'Ten-Headed Lord of Lanka',
          hp: 1850,
          speed: 110,
          radius: 38,
          color: '#dc2626',
          isMiniBoss: false
        }
      }
    ],
    storyBeats: [
      { speaker: 'Sage Vishwamitra', quote: 'Steady your breath, Raghava. Pinaka shattered not by muscle, but by stillness of mind.' },
      { speaker: 'Jatayu', quote: 'Wings broken or not, I stand in the path of adharma. Strike swift as Garuda before dusk consumes the ridge.' },
      { speaker: 'Vibhishana', quote: 'Indrajit weaves Maya from the unseen sky. Parry his bolts cleanly and turn illusion upon itself.' },
      { speaker: 'Hanuman', quote: 'From Kishkindha across the roaring ocean to Ashok Vatika—the Vanara Sena marches behind Dharma!' },
      { speaker: 'Agastya Muni', quote: 'Recite the Aditya Hridayam: the sun within never sets. Press [4] when Tapas surges to awaken Surya-Roopa.' }
    ],
    boons: [
      {
        dilemma: 'Vibhishana seeks shelter under Kshatriya Sharanagata Dharma.',
        title: 'Abhaya-Dana (Sanctuary)',
        effectText: '+35% Tapas Regen & Parries heal 10 Prana',
        apply: (p) => { p.tapasRegenMult += 0.35; p.parryHeal += 10; }
      },
      {
        dilemma: 'Hanuman leaps across the ocean, carrying the speed of Vayu.',
        title: 'Vayuputra-Vega (Swiftness)',
        effectText: '+24% Move Speed & +20% Fire/Melee Rate',
        apply: (p) => { p.speedMult += 0.24; p.fireRateMult += 0.2; }
      },
      {
        dilemma: 'Agastya Muni imparts the solar Aditya Hridayam before Lanka.',
        title: 'Surya-Tejas (Solar Piercing)',
        effectText: '+28% Damage & Arrows pierce 1 enemy',
        apply: (p) => { p.damageMult += 0.28; p.pierce += 1; }
      },
      {
        dilemma: 'Lakshmana guards the flank through fourteen sleepless years.',
        title: 'Kodanda-Vajra (Critical Focus)',
        effectText: '+22% Crit Chance & +45 Max HP',
        apply: (p) => { p.critChance += 0.22; p.maxHp += 45; p.hp = Math.min(p.maxHp, p.hp + 45); }
      }
    ]
  },
  dvapara: {
    id: 'dvapara',
    title: 'Dvapara Yuga · Mahabharata',
    heroName: 'Arjuna',
    heroTitle: 'Gandiva-Dhari · Savyasachi',
    companion: { name: 'Shri Krishna', role: 'Parthasarathi · Sudarshana Guard', portrait: './assets/krishna_portrait.png', color: '#38bdf8', aura: '#fef08a' },
    subtitle: 'Hastinapura to Kurukshetra — Live the Gita, Breach the Chakravyuha, Shape the Yuga',
    bgImage: './assets/dvapara_scene.png',
    portrait: './assets/arjuna_portrait.png',
    accent: '#38bdf8',
    heroColor: '#60a5fa',
    skinColor: '#e2e8f0',
    capeColor: '#1d4ed8',
    ultimateName: 'Vishwaroopa · Cosmic Resonance',
    astras: [
      { key: '1', name: 'Indrastra', cost: 28, cd: 5, color: '#38bdf8', desc: 'Lightning storm striking around cursor' },
      { key: '2', name: 'Vayavyastra', cost: 24, cd: 6, color: '#a7f3d0', desc: 'Cyclone gale knocking back & slowing foes + 18 Prana' },
      { key: '3', name: 'Pashupatastra', cost: 55, cd: 11, color: '#e879f9', desc: 'Unstoppable cosmic volleys seeking all foes' }
    ],
    stages: [
      { name: 'Kurukshetra Dawn · Gita Vishada', kanda: 'Bhishma Parva', vyuha: 'wedge', waves: 2, enemies: ['kshatriya', 'archer'] },
      { name: 'Seven Rings of Chakravyuha', kanda: 'Drona Parva', vyuha: 'ring', waves: 2, enemies: ['kshatriya', 'archer', 'illusionist'] },
      {
        name: 'Line of the Grandsire',
        kanda: 'Bhishma Parva · Sharashayya',
        vyuha: 'citadel',
        boss: {
          name: 'Bhishma Pitamaha', portrait: './assets/bhishma_portrait.png',
          title: 'Vow-Bound Devavrata',
          hp: 1150,
          speed: 102,
          radius: 34,
          color: '#e2e8f0',
          isMiniBoss: true
        }
      },
      { name: 'Vow Before Sunset · Jayadratha', kanda: 'Drona Parva · Sunset', vyuha: 'ring', waves: 3, enemies: ['kshatriya', 'brute', 'archer'] },
      { name: 'Night of Ghatotkacha & Crimson Dusk', kanda: 'Karna Parva Eve', vyuha: 'lotus', waves: 3, enemies: ['brute', 'illusionist', 'archer'] },
      {
        name: 'Heart of Kurukshetra · Radheya',
        kanda: 'Karna & Sauptika Parva',
        vyuha: 'wedge',
        boss: {
          name: 'Karna · Radheya', portrait: './assets/karna_portrait.png',
          title: 'Wielder of Vijaya & Kavacha',
          hp: 1950,
          speed: 120,
          radius: 36,
          color: '#f59e0b',
          isMiniBoss: false
        }
      }
    ],
    storyBeats: [
      { speaker: 'Shri Krishna', quote: 'You have a right to action alone, Partha, never to its fruits. Steady the Gandiva and enter Kurukshetra.' },
      { speaker: 'Abhimanyu', quote: 'The Chakravyuha spins seven rings deep—break its rhythm with Vayu speed and never hesitate inside the ring!' },
      { speaker: 'Bhishma Pitamaha', quote: 'Bound by my vow I raise my bow, yet my heart blesses Dharma. Show me the resolve of a true Kshatriya.' },
      { speaker: 'Shri Krishna', quote: 'As sunset races Jayadratha, press [4] to awaken Vishwaroopa Resonance and bend the battlefield!' },
      { speaker: 'Karna', quote: 'At last our chariots meet under the crimson sky. Raise your Gandiva, Arjuna—let eternity judge this duel!' }
    ],
    boons: [
      {
        dilemma: 'Shri Krishna speaks of Nishkama Karma amidst the blowing conches.',
        title: 'Nishkama Karma',
        effectText: '+35% Tapas Regen & Parries heal 10 Prana',
        apply: (p) => { p.tapasRegenMult += 0.35; p.parryHeal += 10; }
      },
      {
        dilemma: 'The white steeds of Kapidhvaja thunder across Kurukshetra.',
        title: 'Vayu-Ratha (Chariot Momentum)',
        effectText: '+24% Move Speed & +20% Fire/Melee Rate',
        apply: (p) => { p.speedMult += 0.24; p.fireRateMult += 0.2; }
      },
      {
        dilemma: 'Gandiva sings like thunder across all ten directions.',
        title: 'Gandiva-Dhvani (Thunder Volley)',
        effectText: '+28% Damage & Arrows pierce 1 enemy',
        apply: (p) => { p.damageMult += 0.28; p.pierce += 1; }
      },
      {
        dilemma: 'Remembering Drona’s test—seeing only the eye of the bird.',
        title: 'Ekagrata (Unbroken Focus)',
        effectText: '+22% Crit Chance & +45 Max HP',
        apply: (p) => { p.critChance += 0.22; p.maxHp += 45; p.hp = Math.min(p.maxHp, p.hp + 45); }
      }
    ]
  }
};
