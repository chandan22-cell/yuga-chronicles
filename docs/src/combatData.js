export const WEAPON_LOADOUTS = [
  { id: 'bow', name: 'Celestial Bow', desc: 'Fast volleys · Balanced range & damage', hpBonus: 0, dmgMult: 1.0, fireRate: 1.0, critBonus: 0, meleeMult: 1.0 },
  { id: 'gada', name: 'Vajra-Gada', desc: '+40 Max HP · Heavy shockwave melee', hpBonus: 40, dmgMult: 0.92, fireRate: 0.85, critBonus: 0.05, meleeMult: 1.55 },
  { id: 'khadga', name: 'Asi-Khadga', desc: '+18% Crit · Rapid blade combos', hpBonus: 10, dmgMult: 1.08, fireRate: 1.22, critBonus: 0.18, meleeMult: 1.32 }
];
export const UPGRADES = [
  { id: 'maxHp', name: 'Prana Vayu', desc: '+25 Max HP per rank', baseCost: 40, maxRank: 5, perRank: 25 },
  { id: 'damage', name: 'Astra Mastery', desc: '+15% Bow & Melee Damage', baseCost: 50, maxRank: 5, perRank: 0.15 },
  { id: 'multishot', name: 'Sahasra-Bana', desc: '+1 Extra Arrow per volley', baseCost: 120, maxRank: 2, perRank: 1 },
  { id: 'tapasRegen', name: 'Dhyana Flow', desc: '+25% Tapas (Astra Energy) regen', baseCost: 45, maxRank: 4, perRank: 0.25 },
  { id: 'dashCd', name: 'Vayu-Gati', desc: '-12% Dash Cooldown', baseCost: 45, maxRank: 4, perRank: 0.12 }
];

export const YUGA_CAMPAIGNS = {
  treta: {
    id: 'treta',
    title: 'Treta Yuga · Ramayana',
    heroName: 'Shri Rama',
    heroTitle: 'Kodanda-Pani',
    companion: { name: 'Hanuman', role: 'Vayuputra · Gada Vanguard', portrait: './assets/hanuman_portrait.png', color: '#f97316', aura: '#fde047' },
    subtitle: 'Dandaka to Lanka — Uphold Dharma against Maya and Tyranny',
    bgImage: './assets/treta_scene.png',
    portrait: './assets/rama_portrait.png',
    accent: '#f59e0b',
    heroColor: '#fbbf24',
    skinColor: '#38bdf8',
    capeColor: '#ea580c',
    astras: [
      { key: '1', name: 'Agneyastra', cost: 30, cd: 5, color: '#f97316', desc: 'Explosive solar firestorm around cursor' },
      { key: '2', name: 'Varunastra', cost: 25, cd: 6, color: '#38bdf8', desc: 'Tidal shockwave pushing & slowing foes' },
      { key: '3', name: 'Brahmastra', cost: 60, cd: 12, color: '#fef08a', desc: 'Homing celestial barrage across the arena' }
    ],
    stages: [
      { name: 'Dandaka Outskirts', waves: 2, enemies: ['rakshasa', 'archer'] },
      { name: 'Panchavati Ambush', waves: 2, enemies: ['rakshasa', 'archer', 'illusionist'] },
      {
        name: 'Nikumbhila Grove',
        boss: {
          name: 'Indrajit · Meghanada', portrait: './assets/indrajit_portrait.png',
          title: 'Master of Maya',
          hp: 950,
          speed: 125,
          radius: 30,
          color: '#a855f7',
          isMiniBoss: true
        }
      },
      { name: 'Kishkindha Pass', waves: 3, enemies: ['rakshasa', 'brute', 'archer'] },
      { name: 'Lanka Outer Ramparts', waves: 3, enemies: ['brute', 'illusionist', 'archer'] },
      {
        name: 'Golden Citadel of Lanka',
        boss: {
          name: 'Ravana · Dashanana', portrait: './assets/ravana_portrait.png',
          title: 'Lord of Lanka',
          hp: 1650,
          speed: 108,
          radius: 38,
          color: '#dc2626',
          isMiniBoss: false
        }
      }
    ],
    storyBeats: [
      { speaker: 'Lakshmana', quote: 'Brother, the shadows of Dandaka stir with Maya. Keep your bow drawn—Dharma endures only through vigilance.' },
      { speaker: 'Jatayu', quote: 'Wings broken or not, I stand in the path of adharma. Strike swift as Garuda before dusk consumes the ridge.' },
      { speaker: 'Vibhishana', quote: 'Indrajit wields the veil of illusion. True sight belongs to the calm mind—parry his bolts and turn Maya upon itself.' },
      { speaker: 'Agastya Muni', quote: 'Recite the Aditya Hridayam: the sun within never sets. Let every arrow carry steady resolve.' },
      { speaker: 'Hanuman', quote: 'The golden gates of Lanka tremble! Stand firm, Prabhu—I shall shatter their vanguard with this Gada.' }
    ],
    boons: [
      {
        dilemma: 'A wounded Rakshasa scout begs for shelter under Kshatriya law.',
        title: 'Abhaya-Dana (Grant Sanctuary)',
        effectText: '+30% Tapas Regen & Parries heal 8 HP',
        apply: (p) => { p.tapasRegenMult += 0.3; p.parryHeal += 8; }
      },
      {
        dilemma: 'Jatayu urges swiftness before Maya clouds the forest.',
        title: 'Garuda-Vega (Swiftness)',
        effectText: '+22% Move Speed & +18% Fire/Melee Rate',
        apply: (p) => { p.speedMult += 0.22; p.fireRateMult += 0.18; }
      },
      {
        dilemma: 'Agastya Muni offers the Aditya Hridayam mantra before battle.',
        title: 'Surya-Tejas (Solar Piercing)',
        effectText: '+25% Damage & Arrows pierce 1 enemy',
        apply: (p) => { p.damageMult += 0.25; p.pierce += 1; }
      },
      {
        dilemma: 'Lakshmana warns of hidden traps along the southern ridge.',
        title: 'Kodanda-Vajra (Critical Focus)',
        effectText: '+20% Crit Chance & +40 Max HP',
        apply: (p) => { p.critChance += 0.2; p.maxHp += 40; p.hp = Math.min(p.maxHp, p.hp + 40); }
      }
    ]
  },
  dvapara: {
    id: 'dvapara',
    title: 'Dvapara Yuga · Mahabharata',
    heroName: 'Arjuna',
    heroTitle: 'Gandiva-Dhari',
    companion: { name: 'Shri Krishna', role: 'Parthasarathi · Sudarshana Guard', portrait: './assets/krishna_portrait.png', color: '#38bdf8', aura: '#fef08a' },
    subtitle: 'Kurukshetra — Pierce Illusion and Stand Beyond Attachment',
    bgImage: './assets/dvapara_scene.png',
    portrait: './assets/arjuna_portrait.png',
    accent: '#38bdf8',
    heroColor: '#60a5fa',
    skinColor: '#e2e8f0',
    capeColor: '#1d4ed8',
    astras: [
      { key: '1', name: 'Indrastra', cost: 30, cd: 5, color: '#38bdf8', desc: 'Lightning storm striking around cursor' },
      { key: '2', name: 'Vayavyastra', cost: 25, cd: 6, color: '#a7f3d0', desc: 'Cyclone gale knocking back & slowing foes' },
      { key: '3', name: 'Pashupatastra', cost: 60, cd: 12, color: '#e879f9', desc: 'Unstoppable cosmic volleys seeking all foes' }
    ],
    stages: [
      { name: 'Kurukshetra Dawn', waves: 2, enemies: ['kshatriya', 'archer'] },
      { name: 'Chakravyuha Rim', waves: 2, enemies: ['kshatriya', 'archer', 'illusionist'] },
      {
        name: 'Line of the Grandsire',
        boss: {
          name: 'Bhishma Pitamaha', portrait: './assets/bhishma_portrait.png',
          title: 'Vow-Bound Devavrata',
          hp: 1050,
          speed: 100,
          radius: 34,
          color: '#e2e8f0',
          isMiniBoss: true
        }
      },
      { name: 'Kaurava Vanguard', waves: 3, enemies: ['kshatriya', 'brute', 'archer'] },
      { name: 'Crimson Dusk', waves: 3, enemies: ['brute', 'illusionist', 'archer'] },
      {
        name: 'Heart of Kurukshetra',
        boss: {
          name: 'Karna · Radheya', portrait: './assets/karna_portrait.png',
          title: 'Wielder of Vijaya',
          hp: 1750,
          speed: 118,
          radius: 36,
          color: '#f59e0b',
          isMiniBoss: false
        }
      }
    ],
    storyBeats: [
      { speaker: 'Shri Krishna', quote: 'You have a right to action alone, Partha, never to its fruits. Steady the Gandiva and enter the field.' },
      { speaker: 'Shri Krishna', quote: 'The Chakravyuha turns on hesitation. Move like the wind of Vayu and strike where the formation opens.' },
      { speaker: 'Bhishma Pitamaha', quote: 'Even bound by my vow, I bless your steady hand, grandson. Show Kurukshetra the resolve of a true Kshatriya.' },
      { speaker: 'Shri Krishna', quote: 'When doubt clouds the eye, remember the eternal Self—unburnt by fire, unshaken by steel.' },
      { speaker: 'Karna', quote: 'At last our chariots meet under the dying sun. Raise your Gandiva, Arjuna—let this dusk remember us both!' }
    ],
    boons: [
      {
        dilemma: 'Shri Krishna reminds you: act without attachment to the fruit.',
        title: 'Nishkama Karma',
        effectText: '+30% Tapas Regen & Parries heal 8 HP',
        apply: (p) => { p.tapasRegenMult += 0.3; p.parryHeal += 8; }
      },
      {
        dilemma: 'The white steeds of Kapidhvaja surge across the plain.',
        title: 'Vayu-Ratha (Chariot Momentum)',
        effectText: '+22% Move Speed & +18% Fire/Melee Rate',
        apply: (p) => { p.speedMult += 0.22; p.fireRateMult += 0.18; }
      },
      {
        dilemma: 'Gandiva hums with the resonance of a thousand strings.',
        title: 'Gandiva-Dhvani (Thunder Volley)',
        effectText: '+25% Damage & Arrows pierce 1 enemy',
        apply: (p) => { p.damageMult += 0.25; p.pierce += 1; }
      },
      {
        dilemma: 'You see only the eye of the bird amidst the dust storm.',
        title: 'Ekagrata (Unbroken Focus)',
        effectText: '+20% Crit Chance & +40 Max HP',
        apply: (p) => { p.critChance += 0.2; p.maxHp += 40; p.hp = Math.min(p.maxHp, p.hp + 40); }
      }
    ]
  }
};