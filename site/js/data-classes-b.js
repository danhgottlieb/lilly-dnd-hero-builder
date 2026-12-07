// Classes B: Paladin to Wizard. Level 1-4 numbers come from the SRD 5.2.1 class tables.
// SRD subclasses: Devotion, Hunter, Thief, Draconic, Fiend, Evoker. Others are PHB 2024 summaries.
(function (D) {
  const it = (n, q) => ({ n, q: q || 1 });
  const one = (key, label, options, help) => ({ key, label, help, type: 'one', options });
  const opt = (v, label, desc) => ({ v, label: label || v, desc });
  const savant = (school) => ({ list: 'Wizard', school, count: 2, maxLevel: 2 });

  D.CLASSES.push({
    id: 'paladin', name: 'Paladin', hitDie: 10, primary: 'Strength and Charisma', pa: ['str', 'cha'], saves: ['wis', 'cha'],
    blurb: 'A shining knight bound by a sacred oath to protect others.', difficulty: 'Easy',
    skills: { n: 2, from: ['Athletics', 'Insight', 'Intimidation', 'Medicine', 'Persuasion', 'Religion'] },
    weapons: 'martial', armor: ['light', 'medium', 'heavy', 'shield'],
    equip: [{ id: 'A', items: [it('Chain Mail'), it('Shield'), it('Longsword'), it('Javelin', 6), it('Holy Symbol'), it("Priest's Pack")], gp: 9 }, { id: 'B', items: [], gp: 150 }],
    caster: { list: 'Paladin', ab: 'cha', cantrips: 0, prepared: 5, slots: [3] }, always: ['Divine Smite'],
    mastery: 2, fightingStyle: 'Blessed Warrior',
    array: { str: 15, dex: 10, con: 13, int: 8, wis: 12, cha: 14 },
    features: [
      [1, 'Lay On Hands', 'Bonus Action: touch to heal from a pool of 20 Hit Points (refills on a Long Rest); 5 points can cure poison.'],
      [1, 'Spellcasting', 'Cast Paladin spells using Charisma.'],
      [1, 'Weapon Mastery', 'Use the mastery tricks of 2 weapons.'],
      [2, 'Fighting Style', 'A fighting style feat, or Blessed Warrior (2 Cleric cantrips).'],
      [2, "Paladin's Smite", 'Divine Smite is always prepared; cast it free once per Long Rest.'],
      [3, 'Channel Divinity', '2 uses (regain 1 on a Short Rest): Divine Sense finds celestials, fiends, and undead nearby.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'devotion', name: 'Oath of Devotion', src: 'SRD', blurb: 'The classic knight in shining armor.', always: ['Protection from Evil and Good', 'Shield of Faith'], features: [['Sacred Weapon', 'Channel Divinity: for 10 minutes your weapon glows, adds your Charisma to attack rolls, and can deal Radiant damage.']] },
      { id: 'glory', name: 'Oath of Glory', src: 'PHB', blurb: 'A legendary hero who inspires everyone.', always: ['Guiding Bolt', 'Heroism'], features: [['Inspiring Smite', 'After Divine Smite, spend Channel Divinity to give allies Temporary Hit Points (2d8 + 4).'], ['Peerless Athlete', 'Channel Divinity: Advantage on Athletics and Acrobatics and jump farther for 1 hour.']] },
      { id: 'ancients', name: 'Oath of the Ancients', src: 'PHB', blurb: 'A green knight who protects life and joy.', always: ['Ensnaring Strike', 'Speak with Animals'], features: [["Nature's Wrath", 'Channel Divinity: spectral vines can Restrain nearby foes (Strength save).']] },
      { id: 'vengeance', name: 'Oath of Vengeance', src: 'PHB', blurb: 'A relentless avenger against great evil.', always: ['Bane', "Hunter's Mark"], features: [['Vow of Enmity', 'When you Attack, spend Channel Divinity to get Advantage against one creature for 1 minute.']] }
    ]
  });

  D.CLASSES.push({
    id: 'ranger', name: 'Ranger', hitDie: 10, primary: 'Dexterity and Wisdom', pa: ['dex', 'wis'], saves: ['str', 'dex'],
    blurb: 'A wilderness hunter and tracker with a touch of nature magic.', difficulty: 'Medium',
    skills: { n: 3, from: ['Animal Handling', 'Athletics', 'Insight', 'Investigation', 'Nature', 'Perception', 'Stealth', 'Survival'] },
    weapons: 'martial', armor: ['light', 'medium', 'shield'], expertise: 1, extraLangs: 2,
    equip: [{ id: 'A', items: [it('Studded Leather Armor'), it('Scimitar'), it('Shortsword'), it('Longbow'), it('Arrows', 20), it('Quiver'), it('Druidic Focus (sprig of mistletoe)'), it("Explorer's Pack")], gp: 7 }, { id: 'B', items: [], gp: 150 }],
    caster: { list: 'Ranger', ab: 'wis', cantrips: 0, prepared: 5, slots: [3] }, always: ["Hunter's Mark"],
    mastery: 2, fightingStyle: 'Druidic Warrior',
    array: { str: 12, dex: 15, con: 13, int: 8, wis: 14, cha: 10 },
    features: [
      [1, 'Spellcasting', 'Cast Ranger spells using Wisdom.'],
      [1, 'Favored Enemy', "Hunter's Mark is always prepared; cast it free 2 times per Long Rest."],
      [1, 'Weapon Mastery', 'Use the mastery tricks of 2 weapons.'],
      [2, 'Deft Explorer', 'Expertise in one skill and two extra languages.'],
      [2, 'Fighting Style', 'A fighting style feat, or Druidic Warrior (2 Druid cantrips).'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'beast-master', name: 'Beast Master', src: 'PHB', blurb: 'Fight beside a loyal animal friend.', choices: [one('beast', 'Pick your Primal Companion', [opt('Beast of the Land', 'Beast of the Land', 'A wolf, bear, or big cat that charges and knocks foes down.'), opt('Beast of the Sea', 'Beast of the Sea', 'A shark, octopus, or turtle that swims and grabs foes.'), opt('Beast of the Sky', 'Beast of the Sky', 'A hawk, owl, or bat that flies and swoops.')])], features: [['Primal Companion', 'A magical animal companion that fights with you. It acts on your turn; command it with a Bonus Action.']] },
      { id: 'fey-wanderer', name: 'Fey Wanderer', src: 'PHB', blurb: 'A ranger touched by the magic of the fairy realm.', always: ['Charm Person'], extraSkill: { label: 'Otherworldly Glamour: one skill', from: ['Deception', 'Performance', 'Persuasion'] }, features: [['Dreadful Strikes', 'Your weapon hits deal +1d4 Psychic damage (once per turn per creature).'], ['Otherworldly Glamour', 'Add your Wisdom modifier to Charisma checks, plus one of Deception, Performance, or Persuasion.']] },
      { id: 'gloom-stalker', name: 'Gloom Stalker', src: 'PHB', blurb: 'A shadowy hunter at home in the dark.', always: ['Disguise Self'], initWis: true, features: [['Dread Ambusher', 'Add your Wisdom modifier to Initiative; +10 ft Speed on your first turn; once per turn deal +2d6 Psychic damage a few times per Long Rest.'], ['Umbral Sight', 'Darkvision 60 ft (or +60 ft), and you are invisible to creatures relying on darkvision.']] },
      { id: 'hunter', name: 'Hunter', src: 'SRD', blurb: 'A protector who hunts dangerous monsters.', choices: [one('prey', "Hunter's Prey (you can switch after a rest)", [opt('Colossus Slayer', 'Colossus Slayer', '+1d8 damage once per turn to a hurt creature.'), opt('Horde Breaker', 'Horde Breaker', 'Once per turn, attack a second creature next to your target.')])], features: [["Hunter's Lore", "Know the resistances and weaknesses of a creature marked by Hunter's Mark."], ["Hunter's Prey", 'Colossus Slayer or Horde Breaker.']] }
    ]
  });

  D.CLASSES.push({
    id: 'rogue', name: 'Rogue', hitDie: 8, primary: 'Dexterity', pa: ['dex'], saves: ['dex', 'int'],
    blurb: 'A sneaky expert who strikes from the shadows and picks any lock.', difficulty: 'Easy',
    skills: { n: 4, from: ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Persuasion', 'Sleight of Hand', 'Stealth'] },
    weapons: 'rogue', armor: ['light'], tools: ["Thieves' Tools"], langs: ["Thieves' Cant"], extraLangs: 1, expertise: 2,
    equip: [{ id: 'A', items: [it('Leather Armor'), it('Dagger', 2), it('Shortsword'), it('Shortbow'), it('Arrows', 20), it('Quiver'), it("Thieves' Tools"), it("Burglar's Pack")], gp: 8 }, { id: 'B', items: [], gp: 100 }],
    mastery: 2,
    array: { str: 12, dex: 15, con: 13, int: 14, wis: 10, cha: 8 },
    features: [
      [1, 'Expertise', 'Double your Proficiency Bonus in 2 skills.'],
      [1, 'Sneak Attack', 'Once per turn, deal +2d6 damage with a Finesse or Ranged weapon if you have Advantage or an ally is next to the target.'],
      [1, "Thieves' Cant", "You know Thieves' Cant and one other language."],
      [1, 'Weapon Mastery', 'Use the mastery tricks of 2 weapons.'],
      [2, 'Cunning Action', 'Bonus Action: Dash, Disengage, or Hide.'],
      [3, 'Steady Aim', 'Bonus Action: give yourself Advantage on your next attack if you have not moved.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'arcane-trickster', name: 'Arcane Trickster', src: 'PHB', blurb: 'A magical trickster with an invisible helping hand.', caster: { list: 'Wizard', ab: 'int', cantrips: 3, prepared: 4, slots: [3], forced: ['Mage Hand'] }, features: [['Spellcasting', 'Cast Wizard spells using Intelligence: Mage Hand + 2 cantrips, 4 prepared level 1 spells, 3 level 1 slots.'], ['Mage Hand Legerdemain', 'Your Mage Hand is invisible and can pick locks and pockets.']] },
      { id: 'assassin', name: 'Assassin', src: 'PHB', blurb: 'A master of surprise and disguise.', tools: ['Disguise Kit', "Poisoner's Kit"], features: [['Assassinate', 'Advantage on Initiative, and in the first round hit with Advantage against anyone who has not acted, plus +4 damage on Sneak Attack.'], ["Assassin's Tools", "Disguise Kit and Poisoner's Kit proficiency."]] },
      { id: 'soulknife', name: 'Soulknife', src: 'PHB', blurb: 'Make blades out of pure mind power.', features: [['Psionic Power', '4 Psionic Energy dice (d6) to boost failed checks or talk telepathically.'], ['Psychic Blades', 'Make glowing blades from your mind: 1d6 + Dex Psychic damage, can be thrown 60 ft.']] },
      { id: 'thief', name: 'Thief', src: 'SRD', blurb: 'A classic treasure-hunting adventurer.', features: [['Fast Hands', 'Bonus Action: pick a lock, disarm a trap, or use an object.'], ['Second-Story Work', 'Climb Speed equal to your Speed, and jump using Dexterity.']] }
    ]
  });

  D.CLASSES.push({
    id: 'sorcerer', name: 'Sorcerer', hitDie: 6, primary: 'Charisma', pa: ['cha'], saves: ['con', 'cha'],
    blurb: 'Born with magic in your blood that you can bend and twist.', difficulty: 'Medium',
    skills: { n: 2, from: ['Arcana', 'Deception', 'Insight', 'Intimidation', 'Persuasion', 'Religion'] },
    weapons: 'simple', armor: [],
    equip: [{ id: 'A', items: [it('Spear'), it('Dagger', 2), it('Arcane Focus (crystal)'), it("Dungeoneer's Pack")], gp: 28 }, { id: 'B', items: [], gp: 50 }],
    caster: { list: 'Sorcerer', ab: 'cha', cantrips: 5, prepared: 7, slots: [4, 3] }, metamagic: 2,
    array: { str: 10, dex: 13, con: 14, int: 8, wis: 12, cha: 15 },
    features: [
      [1, 'Spellcasting', 'Cast Sorcerer spells using Charisma.'],
      [1, 'Innate Sorcery', 'Bonus Action: for 1 minute your spell DC is +1 and your spell attacks have Advantage. 2 uses per Long Rest.'],
      [2, 'Font of Magic', '4 Sorcery Points: turn them into spell slots or slots into points.'],
      [2, 'Metamagic', 'Two ways to twist your spells, powered by Sorcery Points.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'aberrant', name: 'Aberrant Sorcery', src: 'PHB', blurb: 'Strange mind magic from beyond the stars.', always: ['Arms of Hadar', 'Calm Emotions', 'Detect Thoughts', 'Dissonant Whispers', 'Mind Sliver'], features: [['Telepathic Speech', 'Talk mind-to-mind with a creature you can see.']] },
      { id: 'clockwork', name: 'Clockwork Sorcery', src: 'PHB', blurb: 'Magic of perfect order and gears.', always: ['Aid', 'Alarm', 'Lesser Restoration', 'Protection from Evil and Good'], features: [['Restore Balance', 'Reaction: cancel Advantage or Disadvantage on a roll nearby. Uses = Charisma modifier per Long Rest.']] },
      { id: 'draconic', name: 'Draconic Sorcery', src: 'SRD', blurb: 'Dragon magic in your blood.', hpBonus: 3, unarmoredCha: true, always: ['Alter Self', 'Chromatic Orb', 'Command', "Dragon's Breath"], features: [['Draconic Resilience', '+3 Hit Points, +1 more at Sorcerer level 4 (+4 total, added). Without armor, AC = 10 + Dexterity + Charisma.'], ['Draconic Spells', 'These dragon spells are always prepared.']] },
      { id: 'wild-magic', name: 'Wild Magic Sorcery', src: 'PHB', blurb: 'Chaotic magic that can do anything!', features: [['Wild Magic Surge', 'Sometimes when you cast a spell, roll on the Wild Magic table for a random surprise effect.'], ['Tides of Chaos', 'Give yourself Advantage on one roll; this may trigger a surge.']] }
    ]
  });

  D.CLASSES.push({
    id: 'warlock', name: 'Warlock', hitDie: 8, primary: 'Charisma', pa: ['cha'], saves: ['wis', 'cha'],
    blurb: 'A spellcaster who made a pact with a mysterious powerful being.', difficulty: 'Medium',
    skills: { n: 2, from: ['Arcana', 'Deception', 'History', 'Intimidation', 'Investigation', 'Nature', 'Religion'] },
    weapons: 'simple', armor: ['light'],
    equip: [{ id: 'A', items: [it('Leather Armor'), it('Sickle'), it('Dagger', 2), it('Arcane Focus (orb)'), it('Book (occult lore)'), it("Scholar's Pack")], gp: 15 }, { id: 'B', items: [], gp: 100 }],
    caster: { list: 'Warlock', ab: 'cha', cantrips: 3, prepared: 5, slots: [0, 2], pact: true }, invocations: 3,
    array: { str: 8, dex: 14, con: 13, int: 12, wis: 10, cha: 15 },
    features: [
      [1, 'Eldritch Invocations', 'Three magical secrets that give you special powers.'],
      [1, 'Pact Magic', '2 spell slots, both level 2, and they come back on a Short Rest!'],
      [2, 'Magical Cunning', 'Once per Long Rest, spend 1 minute to get back 1 Pact Magic slot.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'archfey', name: 'Archfey Patron', src: 'PHB', blurb: 'A pact with a fairy royal.', always: ['Calm Emotions', 'Faerie Fire', 'Misty Step', 'Phantasmal Force', 'Sleep'], features: [['Steps of the Fey', 'Cast Misty Step free a number of times equal to your Charisma modifier per Long Rest, with a fun extra effect.']] },
      { id: 'celestial', name: 'Celestial Patron', src: 'PHB', blurb: 'A pact with a being of light.', always: ['Aid', 'Cure Wounds', 'Guiding Bolt', 'Lesser Restoration', 'Light', 'Sacred Flame'], features: [['Healing Light', 'A pool of 5 d6s to heal creatures as a Bonus Action (refills on a Long Rest).']] },
      { id: 'fiend', name: 'Fiend Patron', src: 'SRD', blurb: 'A pact with a fiery being of the Lower Planes.', always: ['Burning Hands', 'Command', 'Scorching Ray', 'Suggestion'], features: [["Dark One's Blessing", 'When you or an ally next to you defeats an enemy, gain Temporary Hit Points equal to Charisma + 4.']] },
      { id: 'great-old-one', name: 'Great Old One Patron', src: 'PHB', blurb: 'A pact with an ancient, unknowable mind.', always: ['Detect Thoughts', 'Dissonant Whispers', 'Phantasmal Force', 'Hideous Laughter'], features: [['Awakened Mind', 'Talk telepathically with a creature you can see.'], ['Psychic Spells', 'Your Warlock damage spells can deal Psychic damage, and Enchantment/Illusion spells need no somatic or verbal parts.']] }
    ]
  });

  D.CLASSES.push({
    id: 'wizard', name: 'Wizard', hitDie: 6, primary: 'Intelligence', pa: ['int'], saves: ['int', 'wis'],
    blurb: 'A brilliant scholar who learns spells from a magical spellbook.', difficulty: 'Harder',
    skills: { n: 2, from: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Nature', 'Religion'] },
    weapons: 'simple', armor: [], scholar: ['Arcana', 'History', 'Investigation', 'Medicine', 'Nature', 'Religion'],
    equip: [{ id: 'A', items: [it('Dagger', 2), it('Quarterstaff'), it('Robe'), it('Spellbook'), it("Scholar's Pack")], gp: 5, note: 'The Quarterstaff is your Arcane Focus.' }, { id: 'B', items: [], gp: 55 }],
    caster: { list: 'Wizard', ab: 'int', cantrips: 4, prepared: 7, slots: [4, 3], book: 12 },
    array: { str: 8, dex: 12, con: 13, int: 15, wis: 14, cha: 10 },
    features: [
      [1, 'Spellcasting', 'Cast Wizard spells from your spellbook using Intelligence.'],
      [1, 'Ritual Adept', 'Cast ritual spells from your spellbook without preparing them.'],
      [1, 'Arcane Recovery', 'Once per day after a Short Rest, regain spell slots worth up to 2 levels.'],
      [2, 'Scholar', 'Expertise in one study skill.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'abjurer', name: 'Abjurer', src: 'PHB', blurb: 'A master of magic shields and wards.', savant: savant('Abjuration'), features: [['Abjuration Savant', 'Add 2 Abjuration spells to your spellbook for free.'], ['Arcane Ward', 'A magical shield that absorbs damage (12 Hit Points when created: 2 x level + Int).']] },
      { id: 'diviner', name: 'Diviner', src: 'PHB', blurb: 'See the future and bend fate.', savant: savant('Divination'), features: [['Divination Savant', 'Add 2 Divination spells to your spellbook for free.'], ['Portent', 'After each Long Rest, roll two d20s and save them; swap one in for any roll you see!']] },
      { id: 'evoker', name: 'Evoker', src: 'SRD', blurb: 'Fireballs, lightning, and blasting power.', savant: savant('Evocation'), features: [['Evocation Savant', 'Add 2 Evocation spells to your spellbook for free.'], ['Potent Cantrip', 'Your damaging cantrips still do half damage when they miss.']] },
      { id: 'illusionist', name: 'Illusionist', src: 'PHB', blurb: 'Make magic tricks that fool everyone.', savant: savant('Illusion'), forcedCantrip: 'Minor Illusion', features: [['Illusion Savant', 'Add 2 Illusion spells to your spellbook for free.'], ['Improved Illusions', 'Cast illusions without verbal parts; you know Minor Illusion and it creates sound and image together.']] }
    ]
  });

  // Warlock invocations available at level 4 (SRD 5.2.1). dmgCantrip / attackCantrip prerequisites enforced.
  D.INVOCATIONS = {
    'Agonizing Blast': { req: 'dmg', d: 'Add your Charisma modifier to the damage of one damaging Warlock cantrip.' },
    'Armor of Shadows': { d: 'Cast Mage Armor on yourself any time without a spell slot (AC 13 + Dex).', ac: true },
    "Devil's Sight": { d: 'See normally in darkness (even magical darkness) up to 120 feet.' },
    'Eldritch Mind': { d: 'Advantage on saves to keep Concentration.' },
    'Eldritch Spear': { req: 'dmg', d: 'One damaging cantrip reaches much farther (+120 ft at level 4).' },
    'Fiendish Vigor': { d: 'Cast False Life on yourself without a spell slot (max Temporary Hit Points).' },
    'Mask of Many Faces': { d: 'Cast Disguise Self without a spell slot.' },
    'Misty Visions': { d: 'Cast Silent Image without a spell slot.' },
    'Otherworldly Leap': { d: 'Cast Jump on yourself without a spell slot.' },
    'Pact of the Blade': { d: 'Summon a magic weapon you can attack with using Charisma.' },
    'Pact of the Chain': { d: 'Learn Find Familiar and summon special familiars like a pseudodragon or sprite!' },
    'Pact of the Tome': { d: 'A Book of Shadows with 3 extra cantrips and 2 ritual spells from any class.' },
    'Repelling Blast': { req: 'atk', d: 'Push creatures 10 feet with one attack-roll cantrip.' }
  };
  D.DMG_CANTRIPS_WARLOCK = ['Eldritch Blast', 'Chill Touch', 'Poison Spray'];
  D.ATK_CANTRIPS_WARLOCK = ['Eldritch Blast', 'Chill Touch'];

  D.METAMAGIC = {
    'Careful Spell': 'Protect friends from your area spells.', 'Distant Spell': 'Double a spell\'s range.',
    'Empowered Spell': 'Reroll some damage dice.', 'Extended Spell': 'Make a spell last twice as long.',
    'Heightened Spell': 'Give a target Disadvantage on its save.', 'Quickened Spell': 'Cast a spell as a Bonus Action.',
    'Seeking Spell': 'Reroll a missed spell attack.', 'Subtle Spell': 'Cast without words or gestures.',
    'Transmuted Spell': 'Swap a spell\'s damage type.', 'Twinned Spell': 'Hit a second target with a single-target spell.'
  };

  D.MANEUVERS = {
    'Ambush': 'Add a Superiority Die to Stealth or Initiative.', 'Bait and Switch': 'Swap places with an ally and boost AC.',
    "Commander's Strike": 'Let an ally attack with your die added.', 'Commanding Presence': 'Add a die to Intimidation, Performance, or Persuasion.',
    'Disarming Attack': 'Knock a weapon out of a foe\'s hand.', 'Distracting Strike': 'Give the next ally Advantage on the target.',
    'Evasive Footwork': 'Add a die to AC while moving.', 'Feinting Attack': 'Advantage on your next attack plus extra damage.',
    'Goading Attack': 'Make a foe want to attack only you.', 'Lunging Attack': 'Reach 5 feet farther and add damage.',
    'Maneuvering Attack': 'Let an ally move safely.', 'Menacing Attack': 'Frighten your target.',
    'Parry': 'Reduce melee damage you take.', 'Precision Attack': 'Add a die to an attack roll to hit.',
    'Pushing Attack': 'Push a foe 15 feet.', 'Rally': 'Give an ally Temporary Hit Points.',
    'Riposte': 'Counterattack when a foe misses you.', 'Sweeping Attack': 'Damage a second nearby foe.',
    'Tactical Assessment': 'Add a die to History, Insight, or Investigation.', 'Trip Attack': 'Knock a foe Prone.'
  };
})(window.D);
