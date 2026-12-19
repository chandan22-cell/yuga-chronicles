export const DHARMA_CHAPTERS = {
  treta: [
    {
      id: "treta-mithila",
      kanda: "Bala Kanda",
      title: "Chapter I · The Breaking of Pinaka",
      location: "Mithila Swayamvara Hall",
      speaker: "Sage Vishwamitra & Shri Rama",
      playableRole: "rama",
      unlocksWeapon: "Kodanda Celestial Bow",
      dilemma:
        "Before King Janaka's court, the colossal Shiva-Dhanush Pinaka rests unmoved by kings. Vishwamitra nods to you. When the bow snaps like thunder, Parashurama storms in, trembling with cosmic wrath. How do you meet fury?",
      choices: [
        {
          id: "mithila_humility",
          label: "Bow with serene humility: 'I am merely a servant of Dharma, O Bhargava'",
          dharmaDelta: +18,
          karunaDelta: +15,
          tapasDelta: +20,
          kshatraDelta: +5,
          hpDelta: +10,
          flag: "parashurama_blessing",
          boonSummary: "+20 Tapas · Unlocks Vaishnava Bow Mastery (+15% Astra Damage)",
          consequence:
            "Parashurama's wrath dissolves into awe; he entrusts his Vaishnava energy to you before departing for Mahendragiri.",
          wisdom:
            "Vinaya (Humility): True strength never needs to boast; serenity disarms even cosmic anger."
        },
        {
          id: "mithila_challenge",
          label: "Raise the shattered bow-stave in Kshatriya pride to match his fire",
          dharmaDelta: -10,
          karunaDelta: -5,
          tapasDelta: -10,
          kshatraDelta: +22,
          hpDelta: 0,
          flag: "parashurama_rivalry",
          boonSummary: "+22 Kshatra · +18% Melee Strike Fury, -10 Tapas",
          consequence:
            "Your martial fire forces Parashurama back, yet the court trembles—word spreads of a fierce prince who yields to none.",
          wisdom:
            "Pride wins applause for an hour, but humility wins the ages."
        }
      ]
    },
    {
      id: "treta-exile",
      kanda: "Ayodhya Kanda",
      title: "Chapter II · The Fourteen-Year Vow",
      location: "Ayodhya Royal Chamber",
      speaker: "Shri Rama, Kaikeyi & Lakshmana",
      playableRole: "rama",
      dilemma:
        "On the morning of your coronation, Kaikeyi invokes her two boons: fourteen years in Dandaka Forest for you, and the crown for Bharata. Lakshmana's eyes blaze—he begs you to seize the throne by force. What defines a king?",
      choices: [
        {
          id: "ayodhya_vow",
          label: "Honor Father Dasharatha's word with calm grace and don bark robes",
          dharmaDelta: +22,
          karunaDelta: +15,
          tapasDelta: +18,
          kshatraDelta: +8,
          hpDelta: +10,
          flag: "maryada_vow",
          boonSummary: "+22 Dharma · Bharata's Devotion & +20 Max Prana",
          consequence:
            "Bharata refuses the crown and places your Padukas on the throne; Guha and the sages of Chitrakuta rally to your path.",
          wisdom:
            "Pitru-Vakya-Palana: Sovereignty is mastery over oneself, not possession of a palace."
        },
        {
          id: "ayodhya_seize",
          label: "Contest the decree and keep the army ready at Ayodhya's gates",
          dharmaDelta: -18,
          karunaDelta: -10,
          tapasDelta: -15,
          kshatraDelta: +20,
          hpDelta: 0,
          flag: "ayodhya_fractured",
          boonSummary: "+20 Kshatra · Heavy Guard Armor, -18 Dharma",
          consequence:
            "Ayodhya divides in silent grief. Though you march outward with steel, the sages withhold their secret mantras until penance is earned.",
          wisdom:
            "A throne taken by breaking a sacred promise rests upon shifting sand."
        }
      ]
    },
    {
      id: "treta-maricha",
      kanda: "Aranya Kanda",
      title: "Chapter III · The Golden Deer & Jatayu",
      location: "Panchavati Ashram",
      speaker: "Shri Rama, Sita & Jatayu",
      playableRole: "lakshmana",
      dilemma:
        "Mayavi Maricha lures the ashram as a radiant golden deer. When a false cry echoes in Rama's voice, Sita implores Lakshmana to leave her post. Soon, aged Jatayu falls defending her against Ravana's aerial chariot.",
      choices: [
        {
          id: "aranya_rekha",
          label: "Draw the sacred Lakshmana Rekha, honor dying Jatayu's rites with reverence",
          dharmaDelta: +20,
          karunaDelta: +25,
          tapasDelta: +15,
          kshatraDelta: +10,
          hpDelta: +15,
          flag: "jatayu_blessing",
          boonSummary: "+25 Karuna · Jatayu's Feather (+25% Movement & Dash Recovery)",
          consequence:
            "Before ascending to heaven, Jatayu reveals Ravana flew south toward Lanka and blesses your wings of resolve.",
          wisdom:
            "Gratitude & Vigilance: Dharma honors every selfless sacrifice, great or small."
        },
        {
          id: "aranya_fury",
          label: "Rush blindly into the forest in rage, leaving ashram & rites behind",
          dharmaDelta: -15,
          karunaDelta: -15,
          tapasDelta: -12,
          kshatraDelta: +18,
          hpDelta: -10,
          flag: "maya_shadow",
          boonSummary: "+18 Kshatra · +20% Crit Damage, Enemy Maya intensifies",
          consequence:
            "Ravana's Rakshasa illusions thicken in Dandaka; only fierce battle clears the darkening canopy.",
          wisdom:
            "Maya triumphs when haste silences discernment."
        }
      ]
    },
    {
      id: "treta-kishkindha",
      kanda: "Kishkindha Kanda",
      title: "Chapter IV · The Pact of Kishkindha",
      location: "Rishyamuka & Kishkindha",
      speaker: "Hanuman, Sugriva & Vali",
      playableRole: "hanuman",
      dilemma:
        "Mighty Vali possesses a boon that drains half his opponent's strength in face-to-face combat. As Sugriva falters, you must decide how Dharma answers unrighteous might, and Hanuman prepares to leap the hundred-yojana ocean.",
      choices: [
        {
          id: "kishkindha_alliance",
          label: "Answer Vali's questions with truth, awaken Hanuman's forgotten powers",
          dharmaDelta: +18,
          karunaDelta: +12,
          tapasDelta: +20,
          kshatraDelta: +15,
          hpDelta: +15,
          flag: "vanara_sena",
          boonSummary: "+20 Tapas · Hanuman Bajrang Aura (+25% Ally Damage & Heal)",
          consequence:
            "Vali attains peace and entrusts Angada to you; Hanuman swells to mountain-size and leaps toward Lanka.",
          wisdom:
            "Self-doubt vanishes the moment a true friend reminds you of your own divinity."
        },
        {
          id: "kishkindha_ambush",
          label: "Strike swiftly without dialogue to secure the Vanara army at once",
          dharmaDelta: -12,
          karunaDelta: -10,
          tapasDelta: -5,
          kshatraDelta: +22,
          hpDelta: 0,
          flag: "ruthless_march",
          boonSummary: "+22 Kshatra · +25% Bow & Gada Velocity",
          consequence:
            "Kishkindha submits instantly, though whispers of ruthless justice follow the Vanara march to the sea.",
          wisdom:
            "Victory without explanation leaves questions that return in the next age."
        }
      ]
    },
    {
      id: "treta-sundara",
      kanda: "Sundara Kanda",
      title: "Chapter V · Ashok Vatika & Lanka Ablaze",
      location: "Ashok Vatika, Lanka",
      speaker: "Hanuman & Mata Sita",
      playableRole: "hanuman",
      dilemma:
        "As Hanuman, you find Mata Sita beneath the Ashoka tree, unbroken by Ravana's threats. When captured by Indrajit's Brahmastra, your tail is set ablaze. Lanka's golden spires lie below you.",
      choices: [
        {
          id: "sundara_restraint",
          label: "Spare the innocent quarters and Mata Sita's grove; burn only Lanka's arsenals",
          dharmaDelta: +20,
          karunaDelta: +22,
          tapasDelta: +20,
          kshatraDelta: +12,
          hpDelta: +15,
          flag: "sita_chudamani",
          boonSummary: "+22 Karuna · Chudamani Jewel (+35% Tapas Regen)",
          consequence:
            "Sita's Chudamani crest-jewel radiates hope back to Rama; Ravana's sages realize doom approaches.",
          wisdom:
            "Even righteous fire must know where to stop."
        },
        {
          id: "sundara_inferno",
          label: "Unleash total Vayu-Agni fury across all ramparts to break Ravana's morale",
          dharmaDelta: -10,
          karunaDelta: -12,
          tapasDelta: +5,
          kshatraDelta: +25,
          hpDelta: 0,
          flag: "lanka_scarred",
          boonSummary: "+25 Kshatra · Agneyastra Burn Radius +40%",
          consequence:
            "Golden Lanka smolders in terror; Ravana fortifies Nikumbhila with desperate dark rituals.",
          wisdom:
            "Fear hardens an adversary's heart as easily as it shakes it."
        }
      ]
    },
    {
      id: "treta-vibhishana",
      kanda: "Yuddha Kanda · Act I",
      title: "Chapter VI · Sharanagata & Ram Setu",
      location: "Dhanushkodi Ocean Shore",
      speaker: "Shri Rama, Vibhishana & Nala-Neela",
      playableRole: "rama",
      dilemma:
        "Vibhishana abandons Ravana's injustice and seeks sanctuary. Sugriva warns he may be a spy. Ahead, the churning ocean bars the crossing to Lanka.",
      choices: [
        {
          id: "yuddha_sanctuary",
          label: "Grant Vibhishana fearless refuge and honor Samudra to build Ram Setu",
          dharmaDelta: +25,
          karunaDelta: +25,
          tapasDelta: +18,
          kshatraDelta: +10,
          hpDelta: +20,
          flag: "vibhishana_counsel",
          boonSummary: "+25 Dharma · Vibhishana's Secret (Reveals Ravana's Navel Weakpoint)",
          consequence:
            "Vibhishana reveals the secrets of Indrajit's Nikumbhila yajna and Ravana's celestial nectar; floating stones bridge the sea.",
          wisdom:
            "Sharanagata Vatsalya: Never turn away one who seeks shelter in sincerity."
        },
        {
          id: "yuddha_chain",
          label: "Keep Vibhishana under guard and draw Brahmastra immediately against the sea",
          dharmaDelta: -18,
          karunaDelta: -15,
          tapasDelta: -15,
          kshatraDelta: +24,
          hpDelta: 0,
          flag: "ocean_wrath",
          boonSummary: "+24 Kshatra · Instant Boss Aggression, +20% Crit",
          consequence:
            "The ocean parts in fear, but without Vibhishana's full trust, Indrajit's illusions strike harder.",
          wisdom:
            "Suspicion builds walls where compassion would have built an army."
        }
      ]
    },
    {
      id: "treta-ravana",
      kanda: "Yuddha Kanda · Finale",
      title: "Chapter VII · Aditya Hridayam & Dashanana",
      location: "Golden Citadel of Lanka",
      speaker: "Agastya Muni & Shri Rama",
      playableRole: "rama",
      dilemma:
        "Ravana's severed heads regenerate tenfold as battle rages across sky and earth. Exhausted, you face the master of three worlds. Agastya Muni appears with the eternal solar hymn—Aditya Hridayam.",
      choices: [
        {
          id: "ravana_aditya",
          label: "Chant Aditya Hridayam, forgive Ravana's scholars, and loose the Brahmastra with stillness",
          dharmaDelta: +25,
          karunaDelta: +20,
          tapasDelta: +25,
          kshatraDelta: +15,
          hpDelta: +30,
          flag: "aditya_hridayam",
          boonSummary: "+25 Tapas · Unlocks Ultimate 'Surya-Vishwaroopa' + Full Prana Restore",
          consequence:
            "The solar radiance pierces Ravana's amrita core; Lakshmana learns final statecraft from the dying scholar-king, ushering Ram Rajya.",
          wisdom:
            "Aditya Hridayam: The sun of righteousness shines unbroken within the calm heart."
        },
        {
          id: "ravana_vengeance",
          label: "Unleash relentless wrath to crush Lanka's lineage forever",
          dharmaDelta: -20,
          karunaDelta: -20,
          tapasDelta: -15,
          kshatraDelta: +28,
          hpDelta: +10,
          flag: "iron_peace",
          boonSummary: "+28 Kshatra · Massive Damage Surge, Dark Victory Path",
          consequence:
            "Ravana falls beneath unforgiving steel, yet the ashes of Lanka linger over the dawn of Ayodhya.",
          wisdom:
            "Conquest without inner peace merely postpones the next war."
        }
      ]
    }
  ],
  dvapara: [
    {
      id: "dvapara-rangabhoomi",
      parva: "Adi Parva",
      title: "Chapter I · Gurukul & The Rangabhoomi",
      location: "Hastinapura Arena",
      speaker: "Dronacharya, Arjuna & Karna",
      playableRole: "arjuna",
      dilemma:
        "Only you saw the bird's eye alone in Drona's test. Now at the royal tournament, radiant Karna steps onto the sand, matching every feat of your bow—only to be mocked for his charioteer upbringing.",
      choices: [
        {
          id: "adi_honor",
          label: "Respect Karna's skill as a fellow archer and vow a fair duel of merit",
          dharmaDelta: +18,
          karunaDelta: +20,
          tapasDelta: +15,
          kshatraDelta: +10,
          hpDelta: +10,
          flag: "karna_respect",
          boonSummary: "+20 Karuna · Ekagrata Aim (+18% Crit & Piercing Arrows)",
          consequence:
            "Even as Duryodhana crowns Karna king of Anga, a noble tension binds your fates toward Kurukshetra.",
          wisdom:
            "Ekagrata & Merit: True nobility measures a warrior by character, never birth."
        },
        {
          id: "adi_scorn",
          label: "Dismiss Karna from the royal duel to uphold Kuru rank",
          dharmaDelta: -15,
          karunaDelta: -18,
          tapasDelta: -5,
          kshatraDelta: +20,
          hpDelta: 0,
          flag: "karna_vendetta",
          boonSummary: "+20 Kshatra · Karna Enraged in Finale (+25% Boss Speed)",
          consequence:
            "Wounded pride seals Karna's lifelong oath to Duryodhana—setting the fiercest rivalry in motion.",
          wisdom:
            "A single moment of humiliation can forge an enemy for a lifetime."
        }
      ]
    },
    {
      id: "dvapara-dyuta",
      parva: "Sabha Parva",
      title: "Chapter II · The Shattered Dice Hall",
      location: "Hastinapura Sabha",
      speaker: "Draupadi, Bhima & Arjuna",
      playableRole: "bhima",
      dilemma:
        "Shakuni's loaded dice strip the Pandavas of kingdom and freedom. When Draupadi is dragged into the Sabha and elders bow their heads in silence, Bhima trembles with fury while Yudhishthira asks for patience.",
      choices: [
        {
          id: "sabha_oath",
          label: "Shield Draupadi's dignity, accept exile to preserve Yudhishthira's word, and forge an unbreakable oath",
          dharmaDelta: +20,
          karunaDelta: +20,
          tapasDelta: +22,
          kshatraDelta: +15,
          hpDelta: +15,
          flag: "draupadi_oath",
          boonSummary: "+22 Tapas · Unyielding Resolve (+30 Max Prana & +20% Parry Heal)",
          consequence:
            "Shri Krishna answers Draupadi's prayer; twelve years of forest Tapasya transform you from princes into Astra-masters.",
          wisdom:
            "Silent complicity with injustice is the seed from which great wars grow."
        },
        {
          id: "sabha_revolt",
          label: "Burn the Sabha in immediate rebellion regardless of the king's vow",
          dharmaDelta: -16,
          karunaDelta: -5,
          tapasDelta: -15,
          kshatraDelta: +25,
          hpDelta: 0,
          flag: "sabha_rage",
          boonSummary: "+25 Kshatra · Gada Cleave +35%, -15 Tapas",
          consequence:
            "Civil war erupts prematurely without allies or Pashupatastra; every battle carries darker blood.",
          wisdom:
            "Untempered wrath burns allies and enemies alike."
        }
      ]
    },
    {
      id: "dvapara-vana",
      parva: "Vana & Virata Parva",
      title: "Chapter III · Kirata Trial & Yaksha Prashna",
      location: "Indrakila Peak & Enchanted Lake",
      speaker: "Lord Shiva (Kirata) & Arjuna",
      playableRole: "arjuna",
      dilemma:
        "In austere penance on Indrakila Mountain, you duel a mysterious forest hunter—only to discover he is Lord Shiva himself. Later, the Yaksha asks: 'What is swifter than wind? What is the greatest wonder?'",
      choices: [
        {
          id: "vana_pashupata",
          label: "Bow at Shiva's feet and answer the Yaksha: 'The mind is swifter than wind; Dharma alone accompanies the soul'",
          dharmaDelta: +22,
          karunaDelta: +15,
          tapasDelta: +25,
          kshatraDelta: +12,
          hpDelta: +15,
          flag: "pashupatastra_blessed",
          boonSummary: "+25 Tapas · Pashupatastra Empowered (+35% Cosmic Damage)",
          consequence:
            "Mahadeva grants the Pashupatastra; the Yaksha revives your four fallen brothers in awe of your wisdom.",
          wisdom:
            "Dharma eva hato hanti, dharmo rakshati rakshitah — Dharma protects those who protect it."
        },
        {
          id: "vana_stubborn",
          label: "Refuse to yield in the Kirata duel until your quiver runs dry",
          dharmaDelta: -8,
          karunaDelta: -10,
          tapasDelta: +5,
          kshatraDelta: +24,
          hpDelta: -10,
          flag: "unyielding_bow",
          boonSummary: "+24 Kshatra · Rapid Bow Reload (+25% Fire Rate)",
          consequence:
            "Shiva smiles at your grit, yet warns that unyielding ego will test you sorely at Kurukshetra.",
          wisdom:
            "Knowing when to surrender to truth is higher than stubborn pride."
        }
      ]
    },
    {
      id: "dvapara-udyoga",
      parva: "Udyoga Parva",
      title: "Chapter IV · Narayana or Narayani Sena",
      location: "Dwaraka Palace",
      speaker: "Shri Krishna & Arjuna",
      playableRole: "krishna",
      dilemma:
        "War looms. Shri Krishna offers two choices to Arjuna and Duryodhana: either his invincible Narayani army of a million warriors, or Krishna himself—unarmed, acting only as charioteer.",
      choices: [
        {
          id: "udyoga_krishna",
          label: "Choose unarmed Shri Krishna as Parthasarathi: 'Where Dharma and Yoga stand, victory dwells'",
          dharmaDelta: +25,
          karunaDelta: +18,
          tapasDelta: +25,
          kshatraDelta: +10,
          hpDelta: +20,
          flag: "parthasarathi_bond",
          boonSummary: "+25 Dharma · Sudarshana Guard (+35% Ally Cooldown & Shield)",
          consequence:
            "Duryodhana departs rejoicing with the army, blind to the truth that the charioteer holds the cosmos.",
          wisdom:
            "Yatra Yogeshvarah Krishno yatra Partho dhanurdharah — Wisdom guiding action is invincible."
        },
        {
          id: "udyoga_army",
          label: "Demand the Narayani Sena legions for sheer battlefield numbers",
          dharmaDelta: -20,
          karunaDelta: -12,
          tapasDelta: -20,
          kshatraDelta: +22,
          hpDelta: 0,
          flag: "army_without_light",
          boonSummary: "+22 Kshatra · Extra Vanguard Strikes, -20 Tapas",
          consequence:
            "Numbers swell your camp, yet in the darkest hour of the Gita, you stand without the highest counsel.",
          wisdom:
            "Armies win skirmishes; clarity of spirit wins destiny."
        }
      ]
    },
    {
      id: "dvapara-vishada",
      parva: "Bhishma Parva",
      title: "Chapter V · Bhagavad Gita & Bhishma's Vow",
      location: "Between the Armies, Kurukshetra",
      speaker: "Shri Krishna & Arjuna",
      playableRole: "arjuna",
      dilemma:
        "Seeing Grandsire Bhishma and Guru Drona across the dust, your Gandiva slips from trembling fingers. Shri Krishna reveals the cosmic Vishwaroopa and speaks the Song Celestial.",
      choices: [
        {
          id: "bhishma_nishkama",
          label: "Rise in Nishkama Karma—bow inwardly to Bhishma while upholding justice on the field",
          dharmaDelta: +25,
          karunaDelta: +20,
          tapasDelta: +25,
          kshatraDelta: +15,
          hpDelta: +25,
          flag: "gita_awakened",
          boonSummary: "+25 Dharma · Gita Clarity (Unlocks Ultimate 'Vishwaroopa' Form)",
          consequence:
            "Bhishma secretly reveals how his vow can be honored; when he falls upon a bed of arrows, he imparts the Shanti Parva wisdom.",
          wisdom:
            "Bhagavad Gita 2.47: You have a right to action alone, never to its fruits."
        },
        {
          id: "bhishma_hesitate",
          label: "Fight half-heartedly in sorrow or strike out in personal bitterness",
          dharmaDelta: -15,
          karunaDelta: -10,
          tapasDelta: -15,
          kshatraDelta: +15,
          hpDelta: -15,
          flag: "clouded_mind",
          boonSummary: "+15 Kshatra · -15 Tapas & Harder Chakravyuha Phase",
          consequence:
            "Doubt weakens the Pandava line until Abhimanyu's sacrifice jolts the camp awake.",
          wisdom:
            "Moha (delusion) disguises itself as mercy when duty calls."
        }
      ]
    },
    {
      id: "dvapara-chakravyuha",
      parva: "Drona Parva",
      title: "Chapter VI · The Seven Rings of Chakravyuha",
      location: "Kurukshetra Center",
      speaker: "Abhimanyu, Krishna & Arjuna",
      playableRole: "arjuna",
      dilemma:
        "Young Abhimanyu pierced six rings of the spinning Chakravyuha alone before falling surrounded by seven Maharathis. Grief threatens to consume your focus as sunset approaches on Jayadratha's vow.",
      choices: [
        {
          id: "drona_sthitaprajna",
          label: "Transform grief into Sthitaprajna—breach the Chakravyuha with Krishna's precision before dusk",
          dharmaDelta: +20,
          karunaDelta: +18,
          tapasDelta: +22,
          kshatraDelta: +18,
          hpDelta: +20,
          flag: "chakravyuha_mastered",
          boonSummary: "+22 Tapas · +25% Speed & Chakravyuha Breaker Shockwave",
          consequence:
            "Krishna's solar eclipse strategy draws Jayadratha out; Ghatotkacha sacrifices himself to exhaust Karna's Vasavi Shakti.",
          wisdom:
            "Sthitaprajna: Steady wisdom channels unbearable sorrow into unstoppable clarity."
        },
        {
          id: "drona_fury",
          label: "Charge recklessly into the spinning formation without strategy",
          dharmaDelta: -14,
          karunaDelta: -10,
          tapasDelta: -12,
          kshatraDelta: +26,
          hpDelta: -15,
          flag: "reckless_charge",
          boonSummary: "+26 Kshatra · Heavy Burst Damage, -15 Prana",
          consequence:
            "You break the outer vanguard through sheer fury, paying heavily in wounds before Karna's chariot arrives.",
          wisdom:
            "From unchecked anger arises delusion; from delusion, loss of judgment."
        }
      ]
    },
    {
      id: "dvapara-finale",
      parva: "Karna & Sauptika Parva",
      title: "Chapter VII · The Sunken Wheel & Brahmastra Restraint",
      location: "Crimson Dusk of Kurukshetra",
      speaker: "Shri Krishna, Karna & Arjuna",
      playableRole: "arjuna",
      dilemma:
        "Karna's chariot wheel sinks into the earth. Later, Ashwatthama hurls an unrecallable Brahmastra toward the unborn child Parikshit. You know how to summon and withdraw the cosmic weapon.",
      choices: [
        {
          id: "karna_restraint",
          label: "Honor Karna's tragic greatness, fulfill Krishna's reckoning, and recall your Brahmastra to save the world",
          dharmaDelta: +25,
          karunaDelta: +25,
          tapasDelta: +25,
          kshatraDelta: +15,
          hpDelta: +30,
          flag: "parikshit_saved",
          boonSummary: "+25 Dharma · Cosmic Restraint (+40% Ultimate Power & Full Heal)",
          consequence:
            "Peace descends over Kurukshetra; Krishna shields Parikshit, and Yudhishthira ascends to mend a broken world.",
          wisdom:
            "True mastery is knowing when to withhold the weapon capable of ending all life."
        },
        {
          id: "karna_escalation",
          label: "Let the twin Brahmastras collide across the sky to leave no survivor",
          dharmaDelta: -25,
          karunaDelta: -22,
          tapasDelta: -25,
          kshatraDelta: +28,
          hpDelta: -15,
          flag: "scorched_kurukshetra",
          boonSummary: "+28 Kshatra · Cataclysmic Finale, Ashen Ending",
          consequence:
            "Victory arrives atop a charred plain—reminding every age of the terrible cost of unrestrained war.",
          wisdom:
            "When two cosmic weapons collide without restraint, even victory tastes of ashes."
        }
      ]
    }
  ]
};

export function applyDharmaChoice(state, choice) {
  const flags = { ...(state.flags || {}) };
  if (choice.flag) flags[choice.flag] = true;
  const choicesMade = [...(state.choicesMade || []), { id: choice.id || choice.label, label: choice.label, flag: choice.flag || null }];
  return {
    ...state,
    dharma: Math.max(0, Math.min(100, (state.dharma ?? 50) + (choice.dharmaDelta || 0))),
    karuna: Math.max(0, Math.min(100, (state.karuna ?? 50) + (choice.karunaDelta || 0))),
    tapas: Math.max(0, Math.min(state.maxTapas || 100, (state.tapas ?? 100) + (choice.tapasDelta || 0))),
    kshatra: Math.max(0, Math.min(100, (state.kshatra ?? 50) + (choice.kshatraDelta || 0))),
    hp: Math.max(1, Math.min(state.maxHp || 100, (state.hp ?? 100) + (choice.hpDelta || 0))),
    flags,
    choicesMade
  };
}

export function computeSagaEnding(yugaId, axes = {}) {
  const dharma = axes.dharma ?? 50;
  const karuna = axes.karuna ?? 50;
  const kshatra = axes.kshatra ?? 50;
  if (yugaId === "treta") {
    if (dharma >= 80 && karuna >= 70) {
      return {
        title: "MARYADA PURUSHOTTAMA · DAWN OF RAM RAJYA",
        subtitle: "Your compassion, restraint, and fidelity to every vow healed Lanka and crowned Ayodhya in golden peace.",
        tier: "Mythic Dharma Ending"
      };
    }
    if (kshatra >= 75 && dharma < 55) {
      return {
        title: "THE IRON CONQUEROR OF LANKA",
        subtitle: "Ravana fell before your unstoppable wrath, yet Ayodhya rules by awe and steel rather than gentle harmony.",
        tier: "Fierce Kshatra Ending"
      };
    }
    return {
      title: "VICTOR OF THE TRETA CHRONICLE",
      subtitle: "Through trial and tempest you shattered Lanka's Maya and restored the path of righteousness.",
      tier: "Balanced Saga Ending"
    };
  }
  if (dharma >= 80 && karuna >= 70) {
    return {
      title: "PARTHASARATHI'S LIGHT · NISHKAMA VICTORY",
      subtitle: "Guided by the Song Celestial, you mastered grief, pierced the Chakravyuha, and saved the future lineage of Bharata.",
      tier: "Mythic Gita Ending"
    };
  }
  if (kshatra >= 75 && dharma < 55) {
    return {
      title: "ASHES OF KURUKSHETRA",
      subtitle: "No Kaurava maharathi survived your fury, yet the scorched plain echoes the heavy price of unchecked escalation.",
      tier: "Tragic Valor Ending"
    };
  }
  return {
    title: "CHAMPION OF DVAPARA YUGA",
    subtitle: "Across eighteen days of storm and sacrifice, your Gandiva upheld the turning of the Yuga.",
    tier: "Balanced Saga Ending"
  };
}
