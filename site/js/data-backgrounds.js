// Backgrounds (2024 PHB; Acolyte, Criminal, Sage, Soldier are in SRD 5.2.1) and feats.
(function (D) {
  const it = (n, q) => ({ n, q: q || 1 });
  const bg = (id, name, src, abil, feat, skills, tool, items, gp, blurb, toolChoice) => ({ id, name, src, abil, feat, skills, tool, items, gp, blurb, toolChoice });
  D.BACKGROUNDS = [
    bg('acolyte', 'Acolyte', 'SRD', ['int', 'wis', 'cha'], { id: 'magic-initiate', list: 'Cleric' }, ['Insight', 'Religion'], "Calligrapher's Supplies",
      [it("Calligrapher's Supplies"), it('Book (prayers)'), it('Holy Symbol'), it('Parchment (sheets)', 10), it('Robe')], 8, 'You grew up serving in a temple.'),
    bg('artisan', 'Artisan', 'PHB', ['str', 'dex', 'int'], { id: 'crafter' }, ['Investigation', 'Persuasion'], null,
      [it('@tool'), it('Pouch', 2), it("Traveler's Clothes")], 32, 'You learned to make beautiful things in a workshop.', 'artisan'),
    bg('charlatan', 'Charlatan', 'PHB', ['dex', 'con', 'cha'], { id: 'skilled' }, ['Deception', 'Sleight of Hand'], 'Forgery Kit',
      [it('Forgery Kit'), it('Costume'), it('Fine Clothes')], 15, 'A sneaky trickster who talked your way in and out of trouble.'),
    bg('criminal', 'Criminal', 'SRD', ['dex', 'con', 'int'], { id: 'alert' }, ['Sleight of Hand', 'Stealth'], "Thieves' Tools",
      [it('Dagger', 2), it("Thieves' Tools"), it('Crowbar'), it('Pouch', 2), it("Traveler's Clothes")], 16, 'You grew up in the shadowy alleys, picking locks.'),
    bg('entertainer', 'Entertainer', 'PHB', ['str', 'dex', 'cha'], { id: 'musician' }, ['Acrobatics', 'Performance'], null,
      [it('@tool'), it('Costume', 2), it('Mirror'), it('Perfume'), it("Traveler's Clothes")], 11, 'You performed for crowds: songs, juggling, and acrobatics.', 'instrument'),
    bg('farmer', 'Farmer', 'PHB', ['str', 'con', 'wis'], { id: 'tough' }, ['Animal Handling', 'Nature'], "Carpenter's Tools",
      [it('Sickle'), it("Carpenter's Tools"), it("Healer's Kit"), it('Iron Pot'), it('Shovel'), it("Traveler's Clothes")], 30, 'You grew up close to the land, caring for animals and crops.'),
    bg('guard', 'Guard', 'PHB', ['str', 'int', 'wis'], { id: 'alert' }, ['Athletics', 'Perception'], null,
      [it('Spear'), it('Light Crossbow'), it('Bolts', 20), it('@tool'), it('Hooded Lantern'), it('Manacles'), it('Quiver'), it("Traveler's Clothes")], 12, 'You stood watch on the city walls, always alert.', 'gaming'),
    bg('guide', 'Guide', 'PHB', ['dex', 'con', 'wis'], { id: 'magic-initiate', list: 'Druid' }, ['Stealth', 'Survival'], "Cartographer's Tools",
      [it('Shortbow'), it('Arrows', 20), it("Cartographer's Tools"), it('Bedroll'), it('Quiver'), it('Tent'), it("Traveler's Clothes")], 3, 'You led travelers safely through the wild.'),
    bg('hermit', 'Hermit', 'PHB', ['con', 'wis', 'cha'], { id: 'healer' }, ['Medicine', 'Religion'], 'Herbalism Kit',
      [it('Quarterstaff'), it('Herbalism Kit'), it('Bedroll'), it('Book (philosophy)'), it('Lamp'), it('Oil (flasks)', 3), it("Traveler's Clothes")], 16, 'You lived alone in a quiet place, thinking big thoughts.'),
    bg('merchant', 'Merchant', 'PHB', ['con', 'int', 'cha'], { id: 'lucky' }, ['Animal Handling', 'Persuasion'], "Navigator's Tools",
      [it("Navigator's Tools"), it('Pouch', 2), it("Traveler's Clothes")], 22, 'You traveled with caravans buying and selling treasures.'),
    bg('noble', 'Noble', 'PHB', ['str', 'int', 'cha'], { id: 'skilled' }, ['History', 'Persuasion'], null,
      [it('@tool'), it('Fine Clothes'), it('Perfume')], 29, 'You grew up in a castle with fancy manners.', 'gaming'),
    bg('sage', 'Sage', 'SRD', ['con', 'int', 'wis'], { id: 'magic-initiate', list: 'Wizard' }, ['Arcana', 'History'], "Calligrapher's Supplies",
      [it('Quarterstaff'), it("Calligrapher's Supplies"), it('Book (history)'), it('Parchment (sheets)', 8), it('Robe')], 8, 'You spent years studying in libraries.'),
    bg('sailor', 'Sailor', 'PHB', ['str', 'dex', 'wis'], { id: 'tavern-brawler' }, ['Acrobatics', 'Perception'], "Navigator's Tools",
      [it('Dagger'), it("Navigator's Tools"), it('Rope'), it("Traveler's Clothes")], 20, 'You sailed the seas and climbed the rigging.'),
    bg('scribe', 'Scribe', 'PHB', ['dex', 'int', 'wis'], { id: 'skilled' }, ['Investigation', 'Perception'], "Calligrapher's Supplies",
      [it("Calligrapher's Supplies"), it('Fine Clothes'), it('Lamp'), it('Oil (flasks)', 3), it('Parchment (sheets)', 12)], 23, 'You copied books and noticed every tiny detail.'),
    bg('soldier', 'Soldier', 'SRD', ['str', 'dex', 'con'], { id: 'savage-attacker' }, ['Athletics', 'Intimidation'], null,
      [it('Spear'), it('Shortbow'), it('Arrows', 20), it('@tool'), it("Healer's Kit"), it('Quiver'), it("Traveler's Clothes")], 14, 'You trained with an army and know how to fight.', 'gaming'),
    bg('wayfarer', 'Wayfarer', 'PHB', ['dex', 'wis', 'cha'], { id: 'lucky' }, ['Insight', 'Stealth'], "Thieves' Tools",
      [it('Dagger', 2), it("Thieves' Tools"), it('@wgaming'), it('Bedroll'), it('Pouch', 2), it("Traveler's Clothes")], 16, 'You grew up on the streets and learned to survive.')
  ];

  // Origin feats (Alert, Magic Initiate, Savage Attacker, Skilled are in the SRD; others PHB summaries).
  D.ORIGIN_FEATS = {
    'alert': { name: 'Alert', d: 'Add your Proficiency Bonus to Initiative, and you can swap Initiative with a willing ally.' },
    'crafter': { name: 'Crafter', d: 'Proficiency with 3 kinds of Artisan\'s Tools, 20% off nonmagical gear, and you can craft quick items during a Long Rest.', pick: { type: 'tools', count: 3, from: 'artisan' } },
    'healer': { name: 'Healer', d: 'Use a Healer\'s Kit to heal an ally (spend one of their Hit Dice + your Proficiency Bonus); reroll 1s on healing dice.' },
    'lucky': { name: 'Lucky', d: '2 Luck Points per Long Rest: give yourself Advantage on a d20 Test or give an attacker Disadvantage against you.' },
    'magic-initiate': { name: 'Magic Initiate', d: 'Learn 2 cantrips and one level 1 spell (cast it free once per Long Rest).', pick: { type: 'magic' } },
    'musician': { name: 'Musician', d: 'Proficiency with 3 Musical Instruments; after a rest, play a song to give allies Heroic Inspiration.', pick: { type: 'tools', count: 3, from: 'instrument' } },
    'savage-attacker': { name: 'Savage Attacker', d: 'Once per turn when you hit with a weapon, roll the damage twice and use the higher roll.' },
    'skilled': { name: 'Skilled', d: 'Gain proficiency in 3 skills of your choice.', pick: { type: 'skills', count: 3 } },
    'tavern-brawler': { name: 'Tavern Brawler', d: 'Unarmed Strikes deal 1d4 + Strength, reroll damage 1s, use improvised weapons, and shove when you punch.' },
    'tough': { name: 'Tough', d: '+2 Hit Points per level (+8 at level 4). Already added to your sheet.' }
  };

  // General feats (all require level 4+). ab = ability score options (+1). req = prerequisite.
  const g = (name, ab, req, d) => ({ name, ab, req, d });
  const SD = ['str', 'dex'], MENTAL = ['int', 'wis', 'cha'];
  D.GENERAL_FEATS = {
    'asi': g('Ability Score Improvement', null, null, '+2 to one ability, or +1 to two abilities (max 20). Great choice for new players!'),
    'actor': g('Actor', ['cha'], { min: { cha: 13 } }, 'Great at impressions and disguises.'),
    'athlete': g('Athlete', SD, { minAny: { str: 13, dex: 13 } }, 'Climb fast, stand up quickly, and jump with a running start of only 5 ft.'),
    'charger': g('Charger', SD, { minAny: { str: 13, dex: 13 } }, 'Dash faster and hit harder or shove when you charge in.'),
    'chef': g('Chef', ['con', 'wis'], null, 'Cook tasty treats that heal your friends and give Temporary Hit Points.'),
    'crossbow-expert': g('Crossbow Expert', ['dex'], { min: { dex: 13 } }, 'Ignore Loading on crossbows and shoot them up close without Disadvantage.'),
    'crusher': g('Crusher', ['str', 'con'], null, 'Bludgeoning hits can push foes, and critical hits give allies Advantage.'),
    'defensive-duelist': g('Defensive Duelist', ['dex'], { min: { dex: 13 } }, 'Use your Reaction to add your Proficiency Bonus to AC while holding a Finesse weapon.'),
    'dual-wielder': g('Dual Wielder', SD, { minAny: { str: 13, dex: 13 } }, 'Fight with two weapons more effectively.'),
    'durable': g('Durable', ['con'], null, 'Advantage on Death Saves and heal faster with a Bonus Action.'),
    'elemental-adept': g('Elemental Adept', MENTAL, { caster: true }, 'Your spells of one element punch through resistance.'),
    'fey-touched': g('Fey Touched', MENTAL, null, 'Learn Misty Step plus one level 1 Divination or Enchantment spell (each free once per Long Rest).'),
    'grappler': g('Grappler', SD, { minAny: { str: 13, dex: 13 } }, 'Grab and hold enemies more easily.'),
    'great-weapon-master': g('Great Weapon Master', ['str'], { min: { str: 13 } }, 'Heavy weapons deal extra damage, and big hits earn you an extra attack.'),
    'heavily-armored': g('Heavily Armored', ['con', 'str'], { armor: 'medium' }, 'Gain training with Heavy armor.'),
    'heavy-armor-master': g('Heavy Armor Master', ['con', 'str'], { armor: 'heavy' }, 'Take less damage from weapons while wearing Heavy armor.'),
    'inspiring-leader': g('Inspiring Leader', ['wis', 'cha'], { minAny: { wis: 13, cha: 13 } }, 'Give a pep talk that grants Temporary Hit Points to your friends.'),
    'keen-mind': g('Keen Mind', ['int'], { min: { int: 13 } }, 'Gain a knowledge skill and study things quickly.'),
    'lightly-armored': g('Lightly Armored', SD, null, 'Gain training with Light armor and Shields.'),
    'mage-slayer': g('Mage Slayer', SD, null, 'Break enemy spellcasters\' concentration and resist their mind magic.'),
    'martial-weapon-training': g('Martial Weapon Training', SD, null, 'Gain proficiency with Martial weapons.'),
    'medium-armor-master': g('Medium Armor Master', SD, { armor: 'medium' }, 'Add up to +3 Dexterity to AC in Medium armor.'),
    'moderately-armored': g('Moderately Armored', SD, { armor: 'light' }, 'Gain training with Medium armor.'),
    'mounted-combatant': g('Mounted Combatant', ['str', 'dex', 'wis'], null, 'Fight better while riding a mount.'),
    'observant': g('Observant', ['int', 'wis'], { minAny: { int: 13, wis: 13 } }, 'Notice hidden things and search quickly.'),
    'piercer': g('Piercer', SD, null, 'Piercing attacks reroll a damage die and crit harder.'),
    'poisoner': g('Poisoner', ['dex', 'int'], null, 'Make and use poisons that ignore resistance.'),
    'polearm-master': g('Polearm Master', SD, { minAny: { str: 13, dex: 13 } }, 'Extra jab with the butt of a spear or staff, and strike foes who come close.'),
    'resilient': g('Resilient', D.ABIL, null, 'Pick an ability you don\'t have save proficiency in: +1 to it and proficiency in its saves.'),
    'ritual-caster': g('Ritual Caster', MENTAL, { minAny: { int: 13, wis: 13, cha: 13 } }, 'Learn ritual spells you can cast without spell slots.'),
    'sentinel': g('Sentinel', SD, { minAny: { str: 13, dex: 13 } }, 'Stop enemies in their tracks when they try to get past you.'),
    'shadow-touched': g('Shadow Touched', MENTAL, null, 'Learn Invisibility plus one level 1 Illusion or Necromancy spell (each free once per Long Rest).'),
    'sharpshooter': g('Sharpshooter', ['dex'], { min: { dex: 13 } }, 'Shoot farther and ignore cover.'),
    'shield-master': g('Shield Master', ['str'], { armor: 'shield' }, 'Bash with your shield and protect yourself from explosions.'),
    'skill-expert': g('Skill Expert', D.ABIL, null, 'Gain a skill and become an expert in one skill.'),
    'skulker': g('Skulker', ['dex'], { min: { dex: 13 } }, 'Hide better and see in the dark with Blindsight 10 ft.'),
    'slasher': g('Slasher', SD, null, 'Slashing hits slow enemies down and crits weaken them.'),
    'speedy': g('Speedy', ['dex', 'con'], { minAny: { dex: 13, con: 13 } }, '+10 ft Speed and dash over rough ground.'),
    'spell-sniper': g('Spell Sniper', MENTAL, { caster: true }, 'Spell attacks reach farther and ignore cover.'),
    'telekinetic': g('Telekinetic', MENTAL, null, 'Invisible Mage Hand and shove creatures with your mind.'),
    'telepathic': g('Telepathic', MENTAL, null, 'Talk mind-to-mind and cast Detect Thoughts once per Long Rest.'),
    'war-caster': g('War Caster', MENTAL, { caster: true }, 'Keep concentration better and cast spells as Opportunity Attacks.'),
    'weapon-master': g('Weapon Master', SD, null, 'Learn the mastery property of one more weapon.')
  };

  // Fighting Style feats (2024 PHB; Archery, Defense, Great Weapon Fighting, Two-Weapon Fighting are in the SRD)
  D.FIGHTING_STYLES = {
    'archery': ['Archery', '+2 to attack rolls with Ranged weapons. (Added to your sheet.)'],
    'blind-fighting': ['Blind Fighting', 'You can "see" creatures within 10 feet even in darkness (Blindsight 10 ft).'],
    'defense': ['Defense', '+1 AC while wearing armor. (Added to your sheet.)'],
    'dueling': ['Dueling', '+2 damage with a melee weapon in one hand and no other weapons.'],
    'great-weapon-fighting': ['Great Weapon Fighting', 'Treat 1s and 2s on damage dice as 3s with two-handed weapons.'],
    'interception': ['Interception', 'Reaction: reduce damage to a nearby ally by 1d10 + your Proficiency Bonus.'],
    'protection': ['Protection', 'Reaction with a shield: give an attacker Disadvantage against a nearby ally.'],
    'thrown-weapon-fighting': ['Thrown Weapon Fighting', '+2 damage with thrown weapons.'],
    'two-weapon-fighting': ['Two-Weapon Fighting', 'Add your ability modifier to the damage of your extra light-weapon attack.'],
    'unarmed-fighting': ['Unarmed Fighting', 'Your punches deal 1d6 (1d8 with free hands) and hurt grappled foes.']
  };
})(window.D);
