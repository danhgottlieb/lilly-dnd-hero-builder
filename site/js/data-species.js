// Species from the 2024 Player's Handbook. Nine are in SRD 5.2.1; Aasimar is PHB-only (original summary).
(function (D) {
  const abilityChoice = (key) => ({ key, label: 'Which ability powers your species magic?', help: 'Pick the same one your class uses for spells if you have one. Not sure? Pick Charisma.', type: 'one', options: ['int', 'wis', 'cha'].map(v => ({ v, label: D.ABIL_NAME[v] })) });
  const sizeChoice = (small) => ({ key: 'size', label: 'What size are you?', type: 'one', options: [{ v: 'Medium', label: 'Medium (average height)' }, { v: 'Small', label: 'Small (' + small + ')' }] });

  D.SPECIES = [
    {
      id: 'aasimar', name: 'Aasimar', src: 'PHB', size: 'Medium or Small', speed: 30, dark: 60,
      blurb: 'Heroes touched by the heavens, with a spark of angel-like light inside.',
      traits: [
        ['Celestial Resistance', 'You resist Necrotic and Radiant damage (you take half).'],
        ['Darkvision', 'See in the dark up to 60 feet.'],
        ['Healing Hands', 'Once per Long Rest, touch someone to heal them: roll d4s equal to your Proficiency Bonus (2d4).'],
        ['Light Bearer', 'You know the Light cantrip (uses Charisma).'],
        ['Celestial Revelation', 'Once per Long Rest, transform for 1 minute: glowing Heavenly Wings (fly), Inner Radiance (searing light), or Necrotic Shroud (frighten foes). Once on each of your turns while transformed, deal +2 extra Radiant or Necrotic damage.']
      ],
      choices: [sizeChoice('about 2 to 4 feet tall')],
      spells: () => [{ n: 'Light', note: 'Aasimar, Charisma' }]
    },
    {
      id: 'dragonborn', name: 'Dragonborn', src: 'SRD', size: 'Medium', speed: 30, dark: 60,
      blurb: 'Proud dragon-folk who breathe magical energy like their dragon ancestors.',
      traits: [
        ['Draconic Ancestry', 'Your dragon color sets your breath and resistance type.'],
        ['Breath Weapon', 'Replace one attack with a 15-ft cone or 30-ft line: Dexterity save (DC 8 + Con mod + 2) or take 1d10 damage (half on a save). Uses: 2 per Long Rest.'],
        ['Damage Resistance', 'You take half damage from your ancestry\'s damage type.'],
        ['Darkvision', 'See in the dark up to 60 feet.']
      ],
      choices: [{ key: 'ancestry', label: 'Pick your dragon ancestor', type: 'one', options: [['Black', 'Acid'], ['Blue', 'Lightning'], ['Brass', 'Fire'], ['Bronze', 'Lightning'], ['Copper', 'Acid'], ['Gold', 'Fire'], ['Green', 'Poison'], ['Red', 'Fire'], ['Silver', 'Cold'], ['White', 'Cold']].map(([c, t]) => ({ v: c, label: c + ' dragon (' + t + ')' })) }]
    },
    {
      id: 'dwarf', name: 'Dwarf', src: 'SRD', size: 'Medium', speed: 30, dark: 120,
      blurb: 'Sturdy mountain folk, tough as stone and great at sensing the earth.',
      traits: [
        ['Darkvision', 'See in the dark up to 120 feet.'],
        ['Dwarven Resilience', 'You resist Poison damage and have Advantage on saves against being Poisoned.'],
        ['Dwarven Toughness', '+1 Hit Point per level (+4 at level 4). Already added to your sheet.'],
        ['Stonecunning', 'Bonus Action: sense movement through stone (Tremorsense 60 ft) for 10 minutes. Uses: 2 per Long Rest.']
      ]
    },
    {
      id: 'elf', name: 'Elf', src: 'SRD', size: 'Medium', speed: 30, dark: 60,
      blurb: 'Graceful, long-lived people with a touch of fey magic.',
      traits: [
        ['Darkvision', 'See in the dark up to 60 feet (120 for Drow).'],
        ['Elven Lineage', 'Your lineage gives you a cantrip now and a spell at level 3 (cast once per Long Rest for free).'],
        ['Fey Ancestry', 'Advantage on saves against being Charmed.'],
        ['Keen Senses', 'Proficiency in Insight, Perception, or Survival.'],
        ['Trance', 'Magic can\'t put you to sleep; a Long Rest takes you only 4 hours.']
      ],
      choices: [
        { key: 'lineage', label: 'Pick your elf lineage', type: 'one', options: [
          { v: 'Drow', label: 'Drow', desc: 'Darkvision 120 ft. Dancing Lights cantrip; Faerie Fire at level 3.' },
          { v: 'High Elf', label: 'High Elf', desc: 'Prestidigitation cantrip; Detect Magic at level 3.' },
          { v: 'Wood Elf', label: 'Wood Elf', desc: 'Speed 35 ft. Druidcraft cantrip; Longstrider at level 3.' }] },
        abilityChoice('spellAbility')
      ],
      keenSkill: ['Insight', 'Perception', 'Survival'],
      spells: (c) => {
        const m = { 'Drow': ['Dancing Lights', 'Faerie Fire'], 'High Elf': ['Prestidigitation', 'Detect Magic'], 'Wood Elf': ['Druidcraft', 'Longstrider'] }[c.lineage];
        return m ? [{ n: m[0], note: 'Elf cantrip' }, { n: m[1], note: 'Elf, free once per Long Rest' }] : [];
      }
    },
    {
      id: 'gnome', name: 'Gnome', src: 'SRD', size: 'Small', speed: 30, dark: 60,
      blurb: 'Small, clever, curious tinkerers and illusion-makers.',
      traits: [
        ['Darkvision', 'See in the dark up to 60 feet.'],
        ['Gnomish Cunning', 'Advantage on Intelligence, Wisdom, and Charisma saving throws.'],
        ['Gnomish Lineage', 'Forest Gnomes talk to animals; Rock Gnomes build tiny clockwork toys with magic.']
      ],
      choices: [
        { key: 'lineage', label: 'Pick your gnome lineage', type: 'one', options: [
          { v: 'Forest Gnome', label: 'Forest Gnome', desc: 'Minor Illusion cantrip; cast Speak with Animals free 2 times per Long Rest.' },
          { v: 'Rock Gnome', label: 'Rock Gnome', desc: 'Mending and Prestidigitation cantrips; build up to 3 tiny clockwork gadgets.' }] },
        abilityChoice('spellAbility')
      ],
      spells: (c) => c.lineage === 'Forest Gnome' ? [{ n: 'Minor Illusion', note: 'Gnome cantrip' }, { n: 'Speak with Animals', note: 'Gnome, free 2 times per Long Rest' }]
        : c.lineage === 'Rock Gnome' ? [{ n: 'Mending', note: 'Gnome cantrip' }, { n: 'Prestidigitation', note: 'Gnome cantrip' }] : []
    },
    {
      id: 'goliath', name: 'Goliath', src: 'SRD', size: 'Medium', speed: 35, dark: 0,
      blurb: 'Towering mountain giants\' descendants with a gift of giant power.',
      traits: [
        ['Giant Ancestry', 'A giant power you can use 2 times per Long Rest.'],
        ['Powerful Build', 'Advantage to escape being Grappled; you count as one size bigger for carrying.'],
        ['Speed', 'You move 35 feet per turn.']
      ],
      choices: [{ key: 'giant', label: 'Pick your giant ancestry', type: 'one', options: [
        { v: "Cloud's Jaunt", label: "Cloud's Jaunt (Cloud Giant)", desc: 'Bonus Action: teleport up to 30 feet.' },
        { v: "Fire's Burn", label: "Fire's Burn (Fire Giant)", desc: 'When you hit, add 1d10 Fire damage.' },
        { v: "Frost's Chill", label: "Frost's Chill (Frost Giant)", desc: 'When you hit, add 1d6 Cold damage and slow the target by 10 ft.' },
        { v: "Hill's Tumble", label: "Hill's Tumble (Hill Giant)", desc: 'When you hit a Large or smaller creature, knock it Prone.' },
        { v: "Stone's Endurance", label: "Stone's Endurance (Stone Giant)", desc: 'Reaction when hurt: reduce the damage by 1d12 + Con mod.' },
        { v: "Storm's Thunder", label: "Storm's Thunder (Storm Giant)", desc: 'Reaction when a creature within 60 ft hurts you: deal it 1d8 Thunder damage.' }] }]
    },
    {
      id: 'halfling', name: 'Halfling', src: 'SRD', size: 'Small', speed: 30, dark: 0,
      blurb: 'Small, brave, and famously lucky.',
      traits: [
        ['Brave', 'Advantage on saves against being Frightened.'],
        ['Halfling Nimbleness', 'You can move through the space of creatures bigger than you.'],
        ['Luck', 'When you roll a 1 on a d20 Test, reroll it!'],
        ['Naturally Stealthy', 'You can hide behind a creature bigger than you.']
      ]
    },
    {
      id: 'human', name: 'Human', src: 'SRD', size: 'Medium or Small', speed: 30, dark: 0,
      blurb: 'Adaptable and ambitious; humans can become anything.',
      traits: [
        ['Resourceful', 'You gain Heroic Inspiration every time you finish a Long Rest (reroll any die once).'],
        ['Skillful', 'One extra skill of your choice.'],
        ['Versatile', 'An extra Origin feat of your choice (Skilled is recommended).']
      ],
      choices: [sizeChoice('about 2 to 4 feet tall')],
      originFeat: true, extraSkill: true
    },
    {
      id: 'orc', name: 'Orc', src: 'SRD', size: 'Medium', speed: 30, dark: 120,
      blurb: 'Strong, energetic, and incredibly hard to knock down.',
      traits: [
        ['Adrenaline Rush', 'Bonus Action: Dash and gain 2 Temporary Hit Points. Uses: 2 per Short or Long Rest.'],
        ['Darkvision', 'See in the dark up to 120 feet.'],
        ['Relentless Endurance', 'Once per Long Rest, when you drop to 0 Hit Points, drop to 1 instead.']
      ]
    },
    {
      id: 'tiefling', name: 'Tiefling', src: 'SRD', size: 'Medium or Small', speed: 30, dark: 60,
      blurb: 'Horned, tailed heroes with a fiery magical legacy.',
      traits: [
        ['Darkvision', 'See in the dark up to 60 feet.'],
        ['Fiendish Legacy', 'Your legacy gives you a resistance, a cantrip, and a spell at level 3 (once per Long Rest for free).'],
        ['Otherworldly Presence', 'You know the Thaumaturgy cantrip.']
      ],
      choices: [
        sizeChoice('about 3 to 4 feet tall'),
        { key: 'legacy', label: 'Pick your fiendish legacy', type: 'one', options: [
          { v: 'Abyssal', label: 'Abyssal', desc: 'Resist Poison. Poison Spray cantrip; Ray of Sickness at level 3.' },
          { v: 'Chthonic', label: 'Chthonic', desc: 'Resist Necrotic. Chill Touch cantrip; False Life at level 3.' },
          { v: 'Infernal', label: 'Infernal', desc: 'Resist Fire. Fire Bolt cantrip; Hellish Rebuke at level 3.' }] },
        abilityChoice('spellAbility')
      ],
      spells: (c) => {
        const m = { Abyssal: ['Poison Spray', 'Ray of Sickness'], Chthonic: ['Chill Touch', 'False Life'], Infernal: ['Fire Bolt', 'Hellish Rebuke'] }[c.legacy];
        return [{ n: 'Thaumaturgy', note: 'Tiefling cantrip' }].concat(m ? [{ n: m[0], note: 'Tiefling cantrip' }, { n: m[1], note: 'Tiefling, free once per Long Rest' }] : []);
      }
    }
  ];
})(window.D);
