// Classes A: Barbarian to Monk. Level 1-4 numbers come from the SRD 5.2.1 class tables.
// SRD subclasses: Berserker, Lore, Life, Land, Champion, Open Hand. Others are PHB 2024 summaries.
(function (D) {
  const it = (n, q) => ({ n, q: q || 1 });
  D.CLASSES = D.CLASSES || [];
  const one = (key, label, options, help) => ({ key, label, help, type: 'one', options });
  const opt = (v, label, desc) => ({ v, label: label || v, desc });

  D.CLASSES.push({
    id: 'barbarian', name: 'Barbarian', hitDie: 12, primary: 'Strength', pa: ['str'], saves: ['str', 'con'],
    blurb: 'A mighty warrior powered by a wild, unstoppable Rage.', difficulty: 'Easy',
    skills: { n: 2, from: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'] },
    extraSkill: { label: 'Primal Knowledge: one more Barbarian skill', from: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'] },
    weapons: 'martial', armor: ['light', 'medium', 'shield'], unarmored: 'con',
    equip: [{ id: 'A', items: [it('Greataxe'), it('Handaxe', 4), it("Explorer's Pack")], gp: 15 }, { id: 'B', items: [], gp: 75 }],
    mastery: 3, masteryKind: 'melee',
    array: { str: 15, dex: 13, con: 14, int: 10, wis: 12, cha: 8 },
    features: [
      [1, 'Rage', 'Bonus Action: Rage for up to 10 minutes. You resist Bludgeoning, Piercing, and Slashing damage, add +2 to Strength damage, and have Advantage on Strength checks and saves. No spells while raging. Uses: 3 per Long Rest (regain 1 on a Short Rest).'],
      [1, 'Unarmored Defense', 'Without armor, your AC = 10 + Dexterity + Constitution (a shield is OK).'],
      [1, 'Weapon Mastery', 'Use the special mastery tricks of 3 melee weapons.'],
      [2, 'Danger Sense', 'Advantage on Dexterity saves (unless Incapacitated).'],
      [2, 'Reckless Attack', 'Attack with Advantage on Strength attacks this turn, but enemies get Advantage against you until your next turn.'],
      [3, 'Primal Knowledge', 'One more skill; while raging, some skill checks can use Strength.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost (chosen in the Level 4 Boost step).']
    ],
    subclasses: [
      { id: 'berserker', name: 'Path of the Berserker', src: 'SRD', blurb: 'Pure, wild fury in battle.', features: [['Frenzy', 'While raging, if you use Reckless Attack, the first target you hit each turn takes an extra 2d6 damage.']] },
      { id: 'wild-heart', name: 'Path of the Wild Heart', src: 'PHB', blurb: 'Channel the spirits of animals.', features: [['Animal Speaker', 'Cast Beast Sense and Speak with Animals as rituals (Wisdom).'], ['Rage of the Wilds', 'Each Rage pick: Bear (resist almost all damage), Eagle (Dash and Disengage as a Bonus Action), or Wolf (allies get Advantage on enemies next to you).']], always: ['Beast Sense', 'Speak with Animals'] },
      { id: 'world-tree', name: 'Path of the World Tree', src: 'PHB', blurb: 'Draw life from the great cosmic tree.', features: [['Vitality of the Tree', 'When you Rage, gain 4 Temporary Hit Points; each turn while raging, give a nearby ally Temporary Hit Points (2d6).']] },
      { id: 'zealot', name: 'Path of the Zealot', src: 'PHB', blurb: 'A warrior fueled by divine power.', features: [['Divine Fury', 'While raging, the first creature you hit each turn takes an extra 1d6 + 2 Necrotic or Radiant damage.'], ['Warrior of the Gods', 'A pool of four d12s you can spend as a Bonus Action to heal yourself (refills on a Long Rest).']] }
    ]
  });

  D.CLASSES.push({
    id: 'bard', name: 'Bard', hitDie: 8, primary: 'Charisma', pa: ['cha'], saves: ['dex', 'cha'],
    blurb: 'A magical performer whose music and words inspire friends and baffle foes.', difficulty: 'Medium',
    skills: { n: 3, from: 'any' }, expertise: 2,
    weapons: 'simple', armor: ['light'], toolPick: { label: 'Pick 3 Musical Instruments you can play', count: 3, from: 'instrument' },
    equip: [{ id: 'A', items: [it('Leather Armor'), it('Dagger', 2), it('@instrument'), it("Entertainer's Pack")], gp: 19 }, { id: 'B', items: [], gp: 90 }],
    caster: { list: 'Bard', ab: 'cha', cantrips: 3, prepared: 7, slots: [4, 3] },
    array: { str: 8, dex: 14, con: 12, int: 13, wis: 10, cha: 15 },
    features: [
      [1, 'Bardic Inspiration', 'Bonus Action: give an ally a d6 to add to a failed d20 Test. Uses = your Charisma modifier per Long Rest.'],
      [1, 'Spellcasting', 'Cast Bard spells using Charisma.'],
      [2, 'Expertise', 'Double your Proficiency Bonus in 2 skills.'],
      [2, 'Jack of All Trades', 'Add +1 to ability checks with skills you are not proficient in.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'dance', name: 'College of Dance', src: 'PHB', blurb: 'Fight and cast with dazzling dance moves.', unarmoredBard: true, features: [['Dazzling Footwork', 'Without armor or shield: AC = 10 + Dexterity + Charisma, Advantage on dance Performance checks, and when you use Bardic Inspiration you can also make a flashy Unarmed Strike (Bardic die + Dexterity damage).']] },
      { id: 'glamour', name: 'College of Glamour', src: 'PHB', blurb: 'Fey-touched charm and dazzling beauty.', always: ['Charm Person', 'Mirror Image'], features: [['Beguiling Magic', 'After casting an Enchantment or Illusion spell with a slot, Charm or Frighten a creature nearby (Wisdom save). Once per Long Rest, or spend a Bardic Inspiration.'], ['Mantle of Inspiration', 'Bonus Action: spend a Bardic Inspiration to give allies Temporary Hit Points and let them move without being attacked.']] },
      { id: 'lore', name: 'College of Lore', src: 'SRD', blurb: 'Collect secrets, spells, and clever words.', bonusSkills: 3, features: [['Bonus Proficiencies', 'Gain 3 more skills of your choice.'], ['Cutting Words', 'Reaction: spend Bardic Inspiration to subtract the die from an enemy\'s attack, check, or damage roll.']] },
      { id: 'valor', name: 'College of Valor', src: 'PHB', blurb: 'A singing warrior of legend.', addWeapons: 'martial', addArmor: ['medium', 'shield'], features: [['Combat Inspiration', 'Your Bardic Inspiration can also boost an ally\'s damage or their AC against one hit.'], ['Martial Training', 'Proficiency with Martial weapons and training with Medium armor and Shields.']] }
    ]
  });

  D.CLASSES.push({
    id: 'cleric', name: 'Cleric', hitDie: 8, primary: 'Wisdom', pa: ['wis'], saves: ['wis', 'cha'],
    blurb: 'A holy champion who heals friends and calls down divine power.', difficulty: 'Medium',
    skills: { n: 2, from: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'] },
    weapons: 'simple', armor: ['light', 'medium', 'shield'],
    equip: [{ id: 'A', items: [it('Chain Shirt'), it('Shield'), it('Mace'), it('Holy Symbol'), it("Priest's Pack")], gp: 7 }, { id: 'B', items: [], gp: 110 }],
    caster: { list: 'Cleric', ab: 'wis', cantrips: 4, prepared: 7, slots: [4, 3] },
    array: { str: 14, dex: 8, con: 13, int: 10, wis: 15, cha: 12 },
    choices: [one('divineOrder', 'Divine Order: what kind of cleric are you?', [opt('Protector', 'Protector', 'Martial weapons and Heavy armor training. Great for front-line fighting.'), opt('Thaumaturge', 'Thaumaturge', 'One extra cantrip, and add your Wisdom to Arcana and Religion checks.')])],
    features: [
      [1, 'Spellcasting', 'Cast Cleric spells using Wisdom.'],
      [1, 'Divine Order', 'Protector or Thaumaturge (your choice).'],
      [2, 'Channel Divinity', '2 uses per Long Rest (regain 1 on a Short Rest): Divine Spark (heal or harm with 1d8 + Wisdom) or Turn Undead.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'life', name: 'Life Domain', src: 'SRD', blurb: 'The best healer in the land.', always: ['Aid', 'Bless', 'Cure Wounds', 'Lesser Restoration'], features: [['Disciple of Life', 'Healing spells from slots heal an extra 2 + the slot\'s level.'], ['Preserve Life', 'Channel Divinity: split 20 Hit Points of healing among Bloodied allies nearby.']] },
      { id: 'light', name: 'Light Domain', src: 'PHB', blurb: 'Blazing sunlight and fire.', always: ['Burning Hands', 'Faerie Fire', 'Scorching Ray', 'See Invisibility'], features: [['Radiance of the Dawn', 'Channel Divinity: a burst of light deals 2d10 + 4 Radiant damage to foes within 30 ft (Constitution save for half).'], ['Warding Flare', 'Reaction: give an attacker Disadvantage. Uses = Wisdom modifier per Long Rest.']] },
      { id: 'trickery', name: 'Trickery Domain', src: 'PHB', blurb: 'A sneaky cleric of mischief and illusion.', always: ['Charm Person', 'Disguise Self', 'Invisibility', 'Pass without Trace'], features: [['Blessing of the Trickster', 'Give yourself or an ally Advantage on Stealth checks.'], ['Invoke Duplicity', 'Channel Divinity: create an illusion copy of yourself that distracts foes and lets you cast spells from its spot.']] },
      { id: 'war', name: 'War Domain', src: 'PHB', blurb: 'A divine warrior who leads the charge.', always: ['Guiding Bolt', 'Magic Weapon', 'Shield of Faith', 'Spiritual Weapon'], features: [['Guided Strike', 'Channel Divinity: add +10 to an attack roll that missed (yours or an ally\'s).'], ['War Priest', 'Bonus Action weapon attack. Uses = Wisdom modifier per Short or Long Rest.']] }
    ]
  });

  D.CLASSES.push({
    id: 'druid', name: 'Druid', hitDie: 8, primary: 'Wisdom', pa: ['wis'], saves: ['int', 'wis'],
    blurb: 'A guardian of nature who can turn into animals and command the wild.', difficulty: 'Harder',
    skills: { n: 2, from: ['Animal Handling', 'Arcana', 'Insight', 'Medicine', 'Nature', 'Perception', 'Religion', 'Survival'] },
    weapons: 'simple', armor: ['light', 'shield'], tools: ['Herbalism Kit'], langs: ['Druidic'],
    equip: [{ id: 'A', items: [it('Leather Armor'), it('Shield'), it('Sickle'), it('Quarterstaff'), it("Explorer's Pack"), it('Herbalism Kit')], gp: 9, note: 'The Quarterstaff is your Druidic Focus.' }, { id: 'B', items: [], gp: 50 }],
    caster: { list: 'Druid', ab: 'wis', cantrips: 3, prepared: 7, slots: [4, 3] }, always: ['Speak with Animals'],
    wildShape: 6,
    array: { str: 8, dex: 12, con: 14, int: 13, wis: 15, cha: 10 },
    choices: [one('primalOrder', 'Primal Order: what kind of druid are you?', [opt('Magician', 'Magician', 'One extra cantrip, and add your Wisdom to Arcana and Nature checks.'), opt('Warden', 'Warden', 'Martial weapons and Medium armor training.')])],
    features: [
      [1, 'Spellcasting', 'Cast Druid spells using Wisdom.'],
      [1, 'Druidic', 'You know the secret Druidic language and always have Speak with Animals prepared.'],
      [1, 'Primal Order', 'Magician or Warden (your choice).'],
      [2, 'Wild Shape', 'Bonus Action: turn into a beast you know for up to 2 hours, gaining 4 Temporary Hit Points. 2 uses (regain 1 on a Short Rest). You know 6 beast forms.'],
      [2, 'Wild Companion', 'Spend a spell slot or Wild Shape use to summon a nature-spirit familiar (Find Familiar).'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'land', name: 'Circle of the Land', src: 'SRD', blurb: 'Magic drawn from the land you love.', features: [['Circle of the Land Spells', 'After each Long Rest choose a land type; you get its spells prepared for free.'], ["Land's Aid", 'Spend a Wild Shape use: flowers and thorns deal 2d6 Necrotic to foes (Constitution save for half) and heal an ally 2d6.']],
        choices: [one('land', 'Pick your favorite land (you can switch after a Long Rest)', [opt('Arid', 'Arid (desert)', 'Blur, Burning Hands, Fire Bolt'), opt('Polar', 'Polar (icy)', 'Fog Cloud, Hold Person, Ray of Frost'), opt('Temperate', 'Temperate (forest and fields)', 'Misty Step, Shocking Grasp, Sleep'), opt('Tropical', 'Tropical (jungle)', 'Acid Splash, Ray of Sickness, Web')])],
        alwaysFn: (c) => ({ Arid: ['Blur', 'Burning Hands', 'Fire Bolt'], Polar: ['Fog Cloud', 'Hold Person', 'Ray of Frost'], Temperate: ['Misty Step', 'Shocking Grasp', 'Sleep'], Tropical: ['Acid Splash', 'Ray of Sickness', 'Web'] }[c.land] || []) },
      { id: 'moon', name: 'Circle of the Moon', src: 'PHB', blurb: 'Turn into fierce, powerful beasts.', moon: true, always: ['Cure Wounds', 'Moonbeam', 'Starry Wisp'], features: [['Circle Forms', 'Wild Shape into beasts up to Challenge Rating 1. Your beast AC is at least 13 + Wisdom, and you gain 12 Temporary Hit Points (3 x level).'], ['Circle of the Moon Spells', 'These spells are always prepared, and you can cast them while in Wild Shape.']] },
      { id: 'sea', name: 'Circle of the Sea', src: 'PHB', blurb: 'Command the crashing waves and storms.', always: ['Fog Cloud', 'Gust of Wind', 'Ray of Frost', 'Shatter', 'Thunderwave'], features: [['Wrath of the Sea', 'Spend a Wild Shape use: an aura of ocean spray around you for 10 minutes. Bonus Action: blast a creature for Cold damage (d6s = your Wisdom modifier) and push it 15 ft (Constitution save).']] },
      { id: 'stars', name: 'Circle of the Stars', src: 'PHB', blurb: 'Magic written in the constellations.', always: ['Guidance', 'Guiding Bolt'], alwaysNote: 'while holding your Star Map', features: [['Star Map', 'While holding your Star Map, Guidance and Guiding Bolt are prepared. Cast Guiding Bolt free a few times per Long Rest (Wisdom modifier).'], ['Starry Form', 'Spend a Wild Shape use to glow with starlight for 10 minutes as the Archer (light arrows), Chalice (bonus healing), or Dragon (steady concentration).']] }
    ]
  });

  D.CLASSES.push({
    id: 'fighter', name: 'Fighter', hitDie: 10, primary: 'Strength or Dexterity', pa: ['str', 'dex'], saves: ['str', 'con'],
    blurb: 'A master of weapons and armor who never backs down.', difficulty: 'Easy',
    skills: { n: 2, from: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Persuasion', 'Perception', 'Survival'] },
    weapons: 'martial', armor: ['light', 'medium', 'heavy', 'shield'],
    equip: [
      { id: 'A', items: [it('Chain Mail'), it('Greatsword'), it('Flail'), it('Javelin', 8), it("Dungeoneer's Pack")], gp: 4, label: 'Heavy fighter' },
      { id: 'B', items: [it('Studded Leather Armor'), it('Scimitar'), it('Shortsword'), it('Longbow'), it('Arrows', 20), it('Quiver'), it("Dungeoneer's Pack")], gp: 11, label: 'Archer and dual blades' },
      { id: 'C', items: [], gp: 155 }],
    mastery: 4, fightingStyle: true,
    array: { str: 15, dex: 14, con: 13, int: 8, wis: 10, cha: 12 },
    features: [
      [1, 'Fighting Style', 'Pick a fighting style feat.'],
      [1, 'Second Wind', 'Bonus Action: heal 1d10 + 4. Uses: 3 per Long Rest (regain 1 on a Short Rest).'],
      [1, 'Weapon Mastery', 'Use the mastery tricks of 4 weapons.'],
      [2, 'Action Surge', 'Once per Short or Long Rest, take one extra action on your turn!'],
      [2, 'Tactical Mind', 'When you fail an ability check, spend a Second Wind use to add 1d10.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'battle-master', name: 'Battle Master', src: 'PHB', blurb: 'A clever tactician with special combat moves.', maneuvers: 3, extraSkill: { label: 'Student of War: one Fighter skill', from: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Persuasion', 'Perception', 'Survival'] }, toolPick: { label: "Student of War: one kind of Artisan's Tools", count: 1, from: 'artisan' }, features: [['Combat Superiority', '4 Superiority Dice (d8). Spend one to power a maneuver. Regain them on a Short or Long Rest.'], ['Student of War', "One Artisan's Tools and one Fighter skill."]] },
      { id: 'champion', name: 'Champion', src: 'SRD', blurb: 'Pure athletic excellence and crushing hits.', features: [['Improved Critical', 'You score a Critical Hit on a 19 or 20!'], ['Remarkable Athlete', 'Advantage on Initiative and Athletics checks; after a Critical Hit, move half your Speed safely.']] },
      { id: 'eldritch-knight', name: 'Eldritch Knight', src: 'PHB', blurb: 'A knight who mixes swordplay with wizard magic.', caster: { list: 'Wizard', ab: 'int', cantrips: 2, prepared: 4, slots: [3] }, features: [['Spellcasting', 'Cast Wizard spells using Intelligence: 2 cantrips, 4 prepared level 1 spells, 3 level 1 slots.'], ['War Bond', 'Bond with up to 2 weapons: you can\'t be disarmed and can summon them to your hand.']] },
      { id: 'psi-warrior', name: 'Psi Warrior', src: 'PHB', blurb: 'A warrior with mind powers.', features: [['Psionic Power', '4 Psionic Energy dice (d6): Protective Field (reduce damage), Psionic Strike (extra Force damage), Telekinetic Movement (move objects or allies 30 ft).']] }
    ]
  });

  D.CLASSES.push({
    id: 'monk', name: 'Monk', hitDie: 8, primary: 'Dexterity and Wisdom', pa: ['dex', 'wis'], saves: ['str', 'dex'],
    blurb: 'A lightning-fast martial artist powered by inner focus.', difficulty: 'Medium',
    skills: { n: 2, from: ['Acrobatics', 'Athletics', 'History', 'Insight', 'Religion', 'Stealth'] },
    weapons: 'monk', armor: [], unarmored: 'wis', speedBonus: 10,
    toolPick: { label: "Pick one Artisan's Tools or Musical Instrument", count: 1, from: 'artisan+instrument' },
    equip: [{ id: 'A', items: [it('Spear'), it('Dagger', 5), it('@monktool'), it("Explorer's Pack")], gp: 11 }, { id: 'B', items: [], gp: 50 }],
    array: { str: 12, dex: 15, con: 13, int: 10, wis: 14, cha: 8 },
    features: [
      [1, 'Martial Arts', 'Unarmed Strikes and Monk weapons can use Dexterity and deal 1d6. Bonus Action: make an Unarmed Strike.'],
      [1, 'Unarmored Defense', 'Without armor or shield, AC = 10 + Dexterity + Wisdom.'],
      [2, "Monk's Focus", '4 Focus Points (refill on a Short Rest): Flurry of Blows (2 extra punches), Patient Defense (Disengage and Dodge), Step of the Wind (Dash and Disengage, jump far).'],
      [2, 'Unarmored Movement', '+10 feet Speed without armor or shield.'],
      [2, 'Uncanny Metabolism', 'Once per Long Rest when you roll Initiative, regain all Focus Points and heal.'],
      [3, 'Deflect Attacks', 'Reaction: reduce damage from an attack; if it drops to 0, spend 1 Focus to bounce it back.'],
      [4, 'Slow Fall', 'Reaction: reduce falling damage by 20.'],
      [4, 'Ability Score Improvement', 'Your level 4 boost.']
    ],
    subclasses: [
      { id: 'mercy', name: 'Warrior of Mercy', src: 'PHB', blurb: 'A masked healer who can also harm.', fixedSkills: ['Insight', 'Medicine'], tools: ['Herbalism Kit'], features: [['Hand of Harm', 'Once per turn, spend 1 Focus to add 1d6 + Wisdom Necrotic damage to an Unarmed Strike.'], ['Hand of Healing', 'Spend 1 Focus to heal 1d6 + Wisdom (or swap it for a Flurry punch for free).'], ['Implements of Mercy', 'Proficiency in Insight, Medicine, and the Herbalism Kit.']] },
      { id: 'shadow', name: 'Warrior of Shadow', src: 'PHB', blurb: 'A ninja-like warrior of darkness.', features: [['Shadow Arts', 'Spend 1 Focus to cast Darkness (and you can see through it). Gain Darkvision 60 ft (or +60 ft) and the Minor Illusion cantrip.']], spells: ['Minor Illusion', 'Darkness'] },
      { id: 'elements', name: 'Warrior of the Elements', src: 'PHB', blurb: 'Punch with fire, ice, and lightning.', features: [['Elemental Attunement', 'Spend 1 Focus: for 10 minutes your punches reach 10 ft farther, deal elemental damage, and can push or pull foes.'], ['Manipulate Elements', 'You know the Elementalism cantrip.']], spells: ['Elementalism'] },
      { id: 'open-hand', name: 'Warrior of the Open Hand', src: 'SRD', blurb: 'Master of unarmed combat.', features: [['Open Hand Technique', 'Flurry of Blows hits can stop reactions, push a foe 15 ft, or knock it Prone.']] }
    ]
  });
})(window.D);
