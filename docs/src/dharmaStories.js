export const DHARMA_CHAPTERS = {
  treta: [
    {
      id: "treta-exile",
      title: "Chapter I · The Vow of Ayodhya",
      speaker: "Shri Rama & Lakshmana",
      dilemma: "On the morning of your coronation, Kaikeyi claims her two boons: fourteen years of forest exile for you, and the crown for Bharata. Lakshmana's hand rests on his bow, urging you to seize the throne. What path do you choose?",
      choices: [
        {
          label: "Honor Father's word with serenity and depart for Dandaka",
          dharmaDelta: +20,
          tapasDelta: +15,
          hpDelta: 0,
          wisdom: "Pitru-Vakya-Palana: True sovereignty is mastery over desire, not a crown. Keeping one's word sustains cosmic order (Rta)."
        },
        {
          label: "Contest the decree to protect Ayodhya's immediate stability",
          dharmaDelta: -15,
          tapasDelta: -10,
          hpDelta: 0,
          wisdom: "Power gained by breaking a sacred promise fractures trust across generations."
        }
      ]
    },
    {
      id: "treta-bharata",
      title: "Chapter II · Bharata at Chitrakuta",
      speaker: "Bharata & Shri Rama",
      dilemma: "Bharata arrives at Chitrakuta weeping, begging you to return and rule Ayodhya. The ministers and citizens await your word.",
      choices: [
        {
          label: "Console Bharata, teach him Rajadharma, and entrust your Padukas",
          dharmaDelta: +20,
          tapasDelta: +15,
          hpDelta: +10,
          wisdom: "Rajadharma & Brotherhood: Neither brother covets the throne—both compete only in sacrifice and duty."
        },
        {
          label: "Return early to Ayodhya and set aside the fourteen-year vow",
          dharmaDelta: -20,
          tapasDelta: -15,
          hpDelta: 0,
          wisdom: "Bending Dharma for convenience weakens the moral foundation of the kingdom."
        }
      ]
    },
    {
      id: "treta-maricha",
      title: "Chapter III · The Golden Deer of Dandaka",
      speaker: "Shri Rama & Lakshmana",
      dilemma: "A radiant golden deer lures the ashram. Lakshmana warns it is Mayavi Maricha's illusion. How do you uphold Dharma?",
      choices: [
        {
          label: "Entrust Lakshmana to guard Sita and pursue the illusion with vigilance",
          dharmaDelta: +15,
          tapasDelta: +5,
          hpDelta: +10,
          wisdom: "Viveka (Discernment): Even when fulfilling a loved one's wish, never leave the vulnerable unprotected."
        },
        {
          label: "Charge recklessly alone without setting any guard",
          dharmaDelta: -15,
          tapasDelta: -15,
          hpDelta: -15,
          wisdom: "Illusion (Maya) succeeds when haste overrides discernment."
        }
      ]
    },
    {
      id: "treta-jatayu",
      title: "Chapter IV · Jatayu's Sacrifice",
      speaker: "Shri Rama & Jatayu",
      dilemma: "You find the aged eagle-king Jatayu mortally wounded after fighting Ravana to protect Sita. He breathes his last in your arms.",
      choices: [
        {
          label: "Honor Jatayu as a father and perform his final rites with reverence",
          dharmaDelta: +20,
          tapasDelta: +15,
          hpDelta: +10,
          wisdom: "Gratitude & Kinship: Dharma sees no boundary of species or rank—only courage and selfless love."
        },
        {
          label: "Leave immediately in blind rage without honoring his sacrifice",
          dharmaDelta: -15,
          tapasDelta: -10,
          hpDelta: 0,
          wisdom: "Anger that forgets gratitude blinds even a righteous warrior."
        }
      ]
    },
    {
      id: "treta-vibhishana",
      title: "Chapter V · Sharanagata Dharma",
      speaker: "Shri Rama & Sugriva",
      dilemma: "Vibhishana, brother of Ravana, crosses the ocean seeking refuge. Sugriva fears he is a spy. Will you grant him sanctuary?",
      choices: [
        {
          label: "Grant refuge: 'I never turn away one who seeks shelter in sincerity'",
          dharmaDelta: +25,
          tapasDelta: +20,
          hpDelta: +15,
          wisdom: "Sharanagata Vatsalya: Compassion for the sincere seeker rises above fear and suspicion."
        },
        {
          label: "Imprison him immediately as an enemy spy",
          dharmaDelta: -20,
          tapasDelta: -10,
          hpDelta: 0,
          wisdom: "Suspicion without mercy closes the door to righteousness even within enemy ranks."
        }
      ]
    }
  ],
  dvapara: [
    {
      id: "dvapara-vishada",
      title: "Chapter I · Kurukshetra Vishada",
      speaker: "Arjuna & Shri Krishna",
      dilemma: "Seeing teachers, grandsire Bhishma, and kin arrayed for battle, your Gandiva slips from your hand, Arjuna. Shri Krishna speaks of Nishkama Karma.",
      choices: [
        {
          label: "Rise and act with detachment—fulfilling duty without hatred or greed",
          dharmaDelta: +25,
          tapasDelta: +20,
          hpDelta: +10,
          wisdom: "Bhagavad Gita 2.47: You have a right to action alone, never to its fruits. Act as an instrument of Dharma."
        },
        {
          label: "Abandon the field out of personal grief and attachment",
          dharmaDelta: -20,
          tapasDelta: -15,
          hpDelta: 0,
          wisdom: "Bhagavad Gita 2.3: Yielding to despair when justice depends on you is Moha (delusion), not compassion."
        }
      ]
    },
    {
      id: "dvapara-bhishma",
      title: "Chapter II · Facing Grandsire Bhishma",
      speaker: "Shri Krishna & Arjuna",
      dilemma: "Even as Bhishma's arrows rain like fire, your heart hesitates to strike the elder who raised you.",
      choices: [
        {
          label: "Fight with full resolve while bowing inwardly in reverence",
          dharmaDelta: +20,
          tapasDelta: +15,
          hpDelta: +5,
          wisdom: "Bhagavad Gita 11.33: Respect for elders lives in the heart; duty on the field must still be unshakeable."
        },
        {
          label: "Hold back your bow and let your allies fall",
          dharmaDelta: -15,
          tapasDelta: -15,
          hpDelta: -15,
          wisdom: "Hesitation in a righteous duty shifts the burden onto those who depend on you."
        }
      ]
    },
    {
      id: "dvapara-jayadratha",
      title: "Chapter III · The Vow Before Sunset",
      speaker: "Arjuna & Shri Krishna",
      dilemma: "After Abhimanyu's tragic fall inside the Chakravyuha, grief threatens to consume your discipline as sunset nears.",
      choices: [
        {
          label: "Channel grief into steady, disciplined focus guided by Krishna",
          dharmaDelta: +20,
          tapasDelta: +15,
          hpDelta: +10,
          wisdom: "Sthitaprajna: Even in unbearable sorrow, steady wisdom conquers what blind fury cannot."
        },
        {
          label: "Lose yourself in reckless rage",
          dharmaDelta: -15,
          tapasDelta: -15,
          hpDelta: -15,
          wisdom: "Bhagavad Gita 2.63: From anger arises delusion; from delusion, loss of reason."
        }
      ]
    },
    {
      id: "dvapara-karna",
      title: "Chapter IV · The Code of the Maharathi",
      speaker: "Shri Krishna & Arjuna",
      dilemma: "Across the battlefield, Karna's chariot wheel sinks into the Kurukshetra mud. A moment of reckoning arrives.",
      choices: [
        {
          label: "Remember the unbroken chain of Karma and strike as Dharma demands",
          dharmaDelta: +15,
          tapasDelta: +10,
          hpDelta: 0,
          wisdom: "Karma-Phala: Every past choice—Draupadi's humiliation, Abhimanyu's encirclement—ripples into the final hour."
        },
        {
          label: "Let personal arrogance cloud your focus in the duel",
          dharmaDelta: -15,
          tapasDelta: -10,
          hpDelta: -15,
          wisdom: "Ego (Ahamkara) weakens even the greatest archer."
        }
      ]
    },
    {
      id: "dvapara-brahmastra",
      title: "Chapter V · Restraint of the Brahmastra",
      speaker: "Shri Krishna & Arjuna",
      dilemma: "A cosmic Astra threatens to scorch the entire world. You know how to both unleash and recall the Brahmastra.",
      choices: [
        {
          label: "Recall and neutralize the Astra to protect the innocent",
          dharmaDelta: +25,
          tapasDelta: +15,
          hpDelta: +15,
          wisdom: "Ahimsa & Restraint: True power is knowing when to withhold a weapon you are fully capable of using."
        },
        {
          label: "Unleash full devastation to end the battle instantly",
          dharmaDelta: -25,
          tapasDelta: -30,
          hpDelta: -20,
          wisdom: "Unchecked escalation destroys the very world Dharma seeks to preserve."
        }
      ]
    }
  ]
};

export function applyDharmaChoice(state, choice) {
  return {
    ...state,
    dharma: Math.max(0, Math.min(100, state.dharma + (choice.dharmaDelta || 0))),
    tapas: Math.max(0, Math.min(state.maxTapas, state.tapas + (choice.tapasDelta || 0))),
    hp: Math.max(1, Math.min(state.maxHp, state.hp + (choice.hpDelta || 0)))
  };
}