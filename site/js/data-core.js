// Core rules data for a 2024 (5.5e) level-4 character.
// Mechanics come from the System Reference Document 5.2.1 (CC-BY-4.0) where available;
// Player's Handbook-only options are short original summaries (marked src:'PHB').
window.D = window.D || {};
(function (D) {
  D.LEVEL = 4;
  D.PB = 2;
  D.ABIL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
  D.ABIL_NAME = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
  D.ABIL_KID = {
    str: 'How strong you are: lifting, climbing, hitting hard',
    dex: 'How quick and nimble you are: dodging, sneaking, archery',
    con: 'How tough you are: more Hit Points, staying healthy',
    int: 'How smart and book-wise you are: memory, magic study',
    wis: 'How wise and aware you are: noticing things, nature, intuition',
    cha: 'How confident and charming you are: talking, leading, inner magic'
  };
  D.STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];
  D.POINT_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
  D.POINT_TOTAL = 27;
  D.SKILLS = {
    'Acrobatics': 'dex', 'Animal Handling': 'wis', 'Arcana': 'int', 'Athletics': 'str', 'Deception': 'cha',
    'History': 'int', 'Insight': 'wis', 'Intimidation': 'cha', 'Investigation': 'int', 'Medicine': 'wis',
    'Nature': 'int', 'Perception': 'wis', 'Performance': 'cha', 'Persuasion': 'cha', 'Religion': 'int',
    'Sleight of Hand': 'dex', 'Stealth': 'dex', 'Survival': 'wis'
  };
  D.ALL_SKILLS = Object.keys(D.SKILLS);
  D.STANDARD_LANGS = ['Common Sign Language', 'Draconic', 'Dwarvish', 'Elvish', 'Giant', 'Gnomish', 'Goblin', 'Halfling', 'Orc'];
  D.RARE_LANGS = ['Abyssal', 'Celestial', 'Deep Speech', 'Infernal', 'Primordial', 'Sylvan', 'Undercommon'];
  D.ARTISAN_TOOLS = ["Alchemist's Supplies", "Brewer's Supplies", "Calligrapher's Supplies", "Carpenter's Tools", "Cartographer's Tools", "Cobbler's Tools", "Cook's Utensils", "Glassblower's Tools", "Jeweler's Tools", "Leatherworker's Tools", "Mason's Tools", "Painter's Supplies", "Potter's Tools", "Smith's Tools", "Tinker's Tools", "Weaver's Tools", "Woodcarver's Tools"];
  D.INSTRUMENTS = ['Bagpipes', 'Drum', 'Dulcimer', 'Flute', 'Horn', 'Lute', 'Lyre', 'Pan Flute', 'Shawm', 'Viol'];
  D.GAMING_SETS = ['Dice', 'Dragonchess', 'Playing Cards', 'Three-Dragon Ante'];
  D.ALIGNMENTS = ['Lawful Good', 'Neutral Good', 'Chaotic Good', 'Lawful Neutral', 'Neutral', 'Chaotic Neutral'];
  D.ALIGN_KID = {
    'Lawful Good': 'A hero who keeps promises and follows the rules to help others',
    'Neutral Good': 'A kind hero who does what is best for everyone',
    'Chaotic Good': 'A free spirit who helps others in their own wild way',
    'Lawful Neutral': 'Believes rules and order matter most',
    'Neutral': 'Stays balanced and does not pick sides',
    'Chaotic Neutral': 'Follows their heart and loves freedom'
  };

  // Weapons (SRD 5.2.1 Weapons table)
  const W = (n, dmg, type, cat, kind, props, mastery) => ({ n, dmg, type, cat, kind, props, mastery });
  D.WEAPONS = {};
  [
    W('Club', '1d4', 'Bludgeoning', 'simple', 'melee', ['Light'], 'Slow'),
    W('Dagger', '1d4', 'Piercing', 'simple', 'melee', ['Finesse', 'Light', 'Thrown (20/60)'], 'Nick'),
    W('Greatclub', '1d8', 'Bludgeoning', 'simple', 'melee', ['Two-Handed'], 'Push'),
    W('Handaxe', '1d6', 'Slashing', 'simple', 'melee', ['Light', 'Thrown (20/60)'], 'Vex'),
    W('Javelin', '1d6', 'Piercing', 'simple', 'melee', ['Thrown (30/120)'], 'Slow'),
    W('Light Hammer', '1d4', 'Bludgeoning', 'simple', 'melee', ['Light', 'Thrown (20/60)'], 'Nick'),
    W('Mace', '1d6', 'Bludgeoning', 'simple', 'melee', [], 'Sap'),
    W('Quarterstaff', '1d6', 'Bludgeoning', 'simple', 'melee', ['Versatile (1d8)'], 'Topple'),
    W('Sickle', '1d4', 'Slashing', 'simple', 'melee', ['Light'], 'Nick'),
    W('Spear', '1d6', 'Piercing', 'simple', 'melee', ['Thrown (20/60)', 'Versatile (1d8)'], 'Sap'),
    W('Dart', '1d4', 'Piercing', 'simple', 'ranged', ['Finesse', 'Thrown (20/60)'], 'Vex'),
    W('Light Crossbow', '1d8', 'Piercing', 'simple', 'ranged', ['Ammunition (80/320)', 'Loading', 'Two-Handed'], 'Slow'),
    W('Shortbow', '1d6', 'Piercing', 'simple', 'ranged', ['Ammunition (80/320)', 'Two-Handed'], 'Vex'),
    W('Sling', '1d4', 'Bludgeoning', 'simple', 'ranged', ['Ammunition (30/120)'], 'Slow'),
    W('Battleaxe', '1d8', 'Slashing', 'martial', 'melee', ['Versatile (1d10)'], 'Topple'),
    W('Flail', '1d8', 'Bludgeoning', 'martial', 'melee', [], 'Sap'),
    W('Glaive', '1d10', 'Slashing', 'martial', 'melee', ['Heavy', 'Reach', 'Two-Handed'], 'Graze'),
    W('Greataxe', '1d12', 'Slashing', 'martial', 'melee', ['Heavy', 'Two-Handed'], 'Cleave'),
    W('Greatsword', '2d6', 'Slashing', 'martial', 'melee', ['Heavy', 'Two-Handed'], 'Graze'),
    W('Halberd', '1d10', 'Slashing', 'martial', 'melee', ['Heavy', 'Reach', 'Two-Handed'], 'Cleave'),
    W('Lance', '1d10', 'Piercing', 'martial', 'melee', ['Heavy', 'Reach', 'Two-Handed (unless mounted)'], 'Topple'),
    W('Longsword', '1d8', 'Slashing', 'martial', 'melee', ['Versatile (1d10)'], 'Sap'),
    W('Maul', '2d6', 'Bludgeoning', 'martial', 'melee', ['Heavy', 'Two-Handed'], 'Topple'),
    W('Morningstar', '1d8', 'Piercing', 'martial', 'melee', [], 'Sap'),
    W('Pike', '1d10', 'Piercing', 'martial', 'melee', ['Heavy', 'Reach', 'Two-Handed'], 'Push'),
    W('Rapier', '1d8', 'Piercing', 'martial', 'melee', ['Finesse'], 'Vex'),
    W('Scimitar', '1d6', 'Slashing', 'martial', 'melee', ['Finesse', 'Light'], 'Nick'),
    W('Shortsword', '1d6', 'Piercing', 'martial', 'melee', ['Finesse', 'Light'], 'Vex'),
    W('Trident', '1d8', 'Piercing', 'martial', 'melee', ['Thrown (20/60)', 'Versatile (1d10)'], 'Topple'),
    W('Warhammer', '1d8', 'Bludgeoning', 'martial', 'melee', ['Versatile (1d10)'], 'Push'),
    W('War Pick', '1d8', 'Piercing', 'martial', 'melee', ['Versatile (1d10)'], 'Sap'),
    W('Whip', '1d4', 'Slashing', 'martial', 'melee', ['Finesse', 'Reach'], 'Slow'),
    W('Blowgun', '1', 'Piercing', 'martial', 'ranged', ['Ammunition (25/100)', 'Loading'], 'Vex'),
    W('Hand Crossbow', '1d6', 'Piercing', 'martial', 'ranged', ['Ammunition (30/120)', 'Light', 'Loading'], 'Vex'),
    W('Heavy Crossbow', '1d10', 'Piercing', 'martial', 'ranged', ['Ammunition (100/400)', 'Heavy', 'Loading', 'Two-Handed'], 'Push'),
    W('Longbow', '1d8', 'Piercing', 'martial', 'ranged', ['Ammunition (150/600)', 'Heavy', 'Two-Handed'], 'Slow')
  ].forEach(w => { D.WEAPONS[w.n] = w; });

  D.MASTERY = {
    Cleave: 'Hit a creature and you can swing again at a second enemy next to it (once per turn).',
    Graze: 'Even if you miss, the target still takes damage equal to your attack ability modifier.',
    Nick: 'Your extra light-weapon attack happens as part of your Attack action instead of a Bonus Action.',
    Push: 'On a hit you can shove a Large or smaller target 10 feet away.',
    Sap: 'On a hit, the target has Disadvantage on its next attack roll.',
    Slow: 'On a hit, the target\'s Speed drops by 10 feet until your next turn.',
    Topple: 'On a hit, the target must make a Constitution save or fall Prone.',
    Vex: 'On a hit, you get Advantage on your next attack against that target.'
  };

  // Armor (SRD 5.2.1 Armor table)
  D.ARMOR = {
    'Padded Armor': { base: 11, dex: 99, cat: 'light', stealth: true },
    'Leather Armor': { base: 11, dex: 99, cat: 'light' },
    'Studded Leather Armor': { base: 12, dex: 99, cat: 'light' },
    'Hide Armor': { base: 12, dex: 2, cat: 'medium' },
    'Chain Shirt': { base: 13, dex: 2, cat: 'medium' },
    'Scale Mail': { base: 14, dex: 2, cat: 'medium', stealth: true },
    'Breastplate': { base: 14, dex: 2, cat: 'medium' },
    'Ring Mail': { base: 14, dex: 0, cat: 'heavy', stealth: true },
    'Chain Mail': { base: 16, dex: 0, cat: 'heavy', str: 13, stealth: true },
    'Splint Armor': { base: 17, dex: 0, cat: 'heavy', str: 15, stealth: true },
    'Plate Armor': { base: 18, dex: 0, cat: 'heavy', str: 15, stealth: true }
  };

  D.PACKS = {
    "Burglar's Pack": 'Backpack, Ball Bearings, Bell, 10 Candles, Crowbar, Hooded Lantern, 7 flasks of Oil, 5 days of Rations, Rope, Tinderbox, Waterskin',
    "Dungeoneer's Pack": 'Backpack, Caltrops, Crowbar, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, Waterskin',
    "Entertainer's Pack": 'Backpack, Bedroll, Bell, Bullseye Lantern, 3 Costumes, Mirror, 8 flasks of Oil, 9 days of Rations, Tinderbox, Waterskin',
    "Explorer's Pack": 'Backpack, Bedroll, 2 flasks of Oil, 10 days of Rations, Rope, Tinderbox, 10 Torches, Waterskin',
    "Priest's Pack": 'Backpack, Blanket, Holy Water, Lamp, 7 days of Rations, Robe, Tinderbox',
    "Scholar's Pack": 'Backpack, Book, Ink, Ink Pen, Lamp, 10 flasks of Oil, 10 sheets of Parchment, Tinderbox'
  };

  // Druid Wild Shape: SRD Beasts with CR 1/2 or lower and no Fly Speed (Moon adds CR 1).
  D.BEASTS = [['Ape', '1/2'], ['Baboon', '0'], ['Badger', '0'], ['Black Bear', '1/2'], ['Boar', '1/4'], ['Camel', '1/8'], ['Cat', '0'], ['Constrictor Snake', '1/4'], ['Crab', '0'], ['Crocodile', '1/2'], ['Deer', '0'], ['Draft Horse', '1/4'], ['Elk', '1/4'], ['Frog', '0'], ['Giant Badger', '1/4'], ['Giant Centipede', '1/4'], ['Giant Crab', '1/8'], ['Giant Fire Beetle', '0'], ['Giant Frog', '1/4'], ['Giant Goat', '1/2'], ['Giant Lizard', '1/4'], ['Giant Rat', '1/8'], ['Giant Seahorse', '1/2'], ['Giant Venomous Snake', '1/4'], ['Giant Weasel', '1/8'], ['Giant Wolf Spider', '1/4'], ['Goat', '0'], ['Hyena', '0'], ['Jackal', '0'], ['Lizard', '0'], ['Mastiff', '1/8'], ['Mule', '1/8'], ['Octopus', '0'], ['Panther', '1/4'], ['Piranha', '0'], ['Pony', '1/8'], ['Rat', '0'], ['Reef Shark', '1/2'], ['Riding Horse', '1/4'], ['Scorpion', '0'], ['Seahorse', '0'], ['Spider', '0'], ['Venomous Snake', '1/8'], ['Warhorse', '1/2'], ['Weasel', '0'], ['Wolf', '1/4'],
    ['Brown Bear', '1'], ['Dire Wolf', '1'], ['Giant Hyena', '1'], ['Giant Octopus', '1'], ['Giant Spider', '1'], ['Giant Toad', '1'], ['Lion', '1'], ['Tiger', '1']];

  // Spells granted by features that are not in the free SRD (original one-line summaries).
  D.PHB_SPELLS = {
    'Arms of Hadar': { l: 1, x: 'Dark tendrils burst out around you; nearby creatures make a Strength save or take Necrotic damage and can\'t take Reactions. (Player\'s Handbook)' },
    'Mind Sliver': { l: 0, x: 'A psychic jab: the target makes an Intelligence save or takes Psychic damage and is a bit worse at its next save. (Player\'s Handbook)' },
    'Beast Sense': { l: 2, x: 'Touch a willing animal and see and hear through its senses. (Player\'s Handbook)' }
  };
})(window.D);
