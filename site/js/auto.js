// "Pick for me" helpers: fill any missing choices on a step with good, rules-legal defaults.
window.AUTO = (function (D, E) {
  const PRIORITY = ['Eldritch Blast', 'Fire Bolt', 'Sacred Flame', 'Vicious Mockery', 'Produce Flame', 'Starry Wisp', 'Guidance', 'Light', 'Mage Hand', 'Prestidigitation', 'Ray of Frost', 'Shillelagh', 'Dancing Lights', 'Thaumaturgy', 'Druidcraft', 'Minor Illusion', 'Spare the Dying', 'Shocking Grasp', 'Elementalism', 'Message', 'Mending',
    'Cure Wounds', 'Healing Word', 'Magic Missile', 'Shield', 'Bless', 'Guiding Bolt', 'Thunderwave', 'Sleep', 'Faerie Fire', 'Entangle', 'Goodberry', 'Hex', "Hunter's Mark", 'Shield of Faith', 'Heroism', 'Charm Person', 'Color Spray', 'Dissonant Whispers', 'Burning Hands', 'Feather Fall', 'Mage Armor', 'Find Familiar', 'Detect Magic', 'Speak with Animals', 'Jump', 'Longstrider', 'Fog Cloud', 'Command', 'Divine Favor', 'Protection from Evil and Good',
    'Misty Step', 'Invisibility', 'Spiritual Weapon', 'Scorching Ray', 'Hold Person', 'Aid', 'Lesser Restoration', 'Mirror Image', 'Moonbeam', 'Flaming Sphere', 'Barkskin', 'Spider Climb', 'Shatter', 'Web', 'Levitate', 'Darkvision', 'Enhance Ability', 'Suggestion', 'Prayer of Healing'];
  const rank = (n) => { const i = PRIORITY.indexOf(n); return i < 0 ? 999 : i; };
  const best = (names, k, exclude) => names.filter(n => !(exclude || []).includes(n)).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b)).slice(0, k);
  const fill = (cur, pool, k) => { pool = [...new Set(pool)]; cur = [...new Set((cur || []).filter(x => pool.includes(x)))].slice(0, k); return cur.concat(best(pool, k - cur.length, cur)); };
  const P = (S) => E.parts(S);
  const firstOpts = (defs, obj, S) => { (defs || []).forEach(c => { if (!obj[c.key]) obj[c.key] = c.options[0].v; }); };
  const listFor = (type) => type === 'artisan' ? D.ARTISAN_TOOLS : type === 'instrument' ? D.INSTRUMENTS : type === 'gaming' ? D.GAMING_SETS : D.ARTISAN_TOOLS.concat(D.INSTRUMENTS);
  const order = (S) => { const c = P(S).cls; return c ? D.ABIL.slice().sort((a, b) => c.array[b] - c.array[a]) : D.ABIL; };

  const A = {};
  A.species = (S) => {
    if (!S.species) S.species = 'human'; S.sp = S.sp || {}; const sp = P(S).sp; const c = P(S).cls;
    firstOpts(sp.choices, S.sp, S);
    if (sp.choices && sp.choices.some(x => x.key === 'spellAbility')) { const ci = c && c.caster; if (ci) S.sp.spellAbility = ci.ab; }
  };
  A['class'] = (S) => { if (!S.cls) S.cls = 'fighter'; S.cc = S.cc || {}; firstOpts(P(S).cls.choices, S.cc, S); };
  A.subclass = (S) => { const c = P(S).cls; if (!S.sub) S.sub = c.subclasses[0].id; S.cc = S.cc || {}; firstOpts(P(S).sub.choices, S.cc, S); };
  A.background = (S) => {
    const o = order(S);
    if (!S.bg) { const bgs = D.BACKGROUNDS.slice().sort((x, y) => o.indexOf(x.abil.slice().sort((a, b) => o.indexOf(a) - o.indexOf(b))[0]) - o.indexOf(y.abil.slice().sort((a, b) => o.indexOf(a) - o.indexOf(b))[0])); S.bg = bgs[0].id; }
    const bg = P(S).bg; if (bg.toolChoice && !S.bgTool) S.bgTool = listFor(bg.toolChoice)[0];
  };
  A.abilities = (S) => {
    const c = P(S).cls, bg = P(S).bg;
    if (!S.base || E.V.abilities(Object.assign({}, S, { bgBoost: { mode: '111' } })).length) { S.method = 'array'; S.base = Object.assign({}, c ? c.array : { str: 15, dex: 14, con: 13, int: 12, wis: 10, cha: 8 }); }
    const bb = S.bgBoost || {};
    if (bg && bb.mode !== '111' && !(bb.p2 && bb.p1 && bb.p2 !== bb.p1)) { const ab = bg.abil.slice().sort((a, b) => order(S).indexOf(a) - order(S).indexOf(b)); S.bgBoost = { mode: '21', p2: ab[0], p1: ab[1] }; }
  };
  A.skills = (S) => {
    const { cls, sp, sub } = P(S); S.skillPicks = S.skillPicks || {}; const K = S.skillPicks;
    const taken = () => new Set(E.profSkills(S));
    const pick = (key, n, from) => { K[key] = (K[key] || []).slice(0, n); const t = taken(); (from === 'any' ? D.ALL_SKILLS : from).forEach(s => { if (K[key].length < n && !t.has(s) && !K[key].includes(s)) K[key].push(s); }); };
    const pref = (list) => list === 'any' ? D.ALL_SKILLS.slice().sort((a, b) => order(S).indexOf(D.SKILLS[a]) - order(S).indexOf(D.SKILLS[b])) : list.slice().sort((a, b) => order(S).indexOf(D.SKILLS[a]) - order(S).indexOf(D.SKILLS[b]));
    if (sp && sp.keenSkill) pick('keen', 1, sp.keenSkill);
    pick('cls', cls.skills.n, pref(cls.skills.from));
    if (cls.extraSkill) pick('primal', 1, cls.extraSkill.from);
    if (sp && sp.extraSkill) pick('human', 1, pref('any'));
    if (sub && sub.extraSkill) pick('sub', 1, sub.extraSkill.from);
    if (sub && sub.bonusSkills) pick('lore', 3, pref('any'));
    const prof = [...E.profSkills(S)];
    if (cls.expertise) { const pr = ['Stealth', 'Perception', 'Persuasion', 'Performance', 'Sleight of Hand', 'Survival']; S.expertise = (S.expertise || []).filter(x => prof.includes(x)).slice(0, cls.expertise); prof.slice().sort((a, b) => (pr.indexOf(a) + 99) % 99 - (pr.indexOf(b) + 99) % 99).forEach(s => { if (S.expertise.length < cls.expertise && !S.expertise.includes(s)) S.expertise.push(s); }); }
    if (cls.scholar && !(S.scholar && prof.includes(S.scholar))) S.scholar = cls.scholar.find(s => prof.includes(s) && !(S.expertise || []).includes(s));
    const nl = 2 + (cls.extraLangs || 0); S.langs = (S.langs || []).slice(0, nl);
    ['Elvish', 'Dwarvish', 'Draconic', 'Halfling', 'Gnomish', 'Giant', 'Orc', 'Goblin', 'Sylvan'].forEach(l => { if (S.langs.length < nl && !S.langs.includes(l)) S.langs.push(l); });
    S.toolPicks = S.toolPicks || {};
    if (cls.toolPick) S.toolPicks.cls = fill(S.toolPicks.cls, listFor(cls.toolPick.from), cls.toolPick.count);
    if (sub && sub.toolPick) S.toolPicks.sub = fill(S.toolPicks.sub, listFor(sub.toolPick.from), sub.toolPick.count);
  };
  A.feats = (S) => {
    S.feats = S.feats || {}; const ci = E.casterInfo(S);
    E.featSlots(S).forEach(sl => {
      const f = S.feats[sl.key] = S.feats[sl.key] || {}; if (!sl.fixed && !f.id) f.id = 'skilled';
      const id = sl.fixed || f.id; const pk = D.ORIGIN_FEATS[id].pick; if (!pk) return;
      if (pk.type === 'skills') { const t = E.profSkills(Object.assign({}, S, { feats: Object.assign({}, S.feats, { [sl.key]: {} }) })); f.skills = fill(f.skills, D.ALL_SKILLS.filter(s => !t.has(s)), 3); }
      if (pk.type === 'tools') f.tools = fill(f.tools, listFor(pk.from), 3);
      if (pk.type === 'magic') {
        const other = Object.keys(S.feats).filter(k => k !== sl.key).map(k => S.feats[k]).find(x => x && (x.id === 'magic-initiate'));
        const used = E.featSlots(S).find(x => x.fixed === 'magic-initiate');
        let list = sl.list || f.list || ['Cleric', 'Druid', 'Wizard'].find(l => !(used && used.list === l) && !(other && other.list === l));
        f.list = list; if (!f.ab) f.ab = ci && ['int', 'wis', 'cha'].includes(ci.ab) ? ci.ab : (list === 'Wizard' ? 'int' : 'wis');
        f.cantrips = fill(f.cantrips, E.spellsFor(list, 0).map(s => s.n), 2);
        if (!f.spell) f.spell = best(E.spellsFor(list, 1).map(s => s.n), 1)[0];
      }
    });
  };
  A.powers = (S) => {
    const { cls, sub } = P(S); const ci = E.casterInfo(S); const always = E.alwaysSpells(S);
    if (cls.fightingStyle && !S.fighting) S.fighting = cls.id === 'ranger' ? 'archery' : 'defense';
    if (S.fighting === 'blessed' || S.fighting === 'druidic') S.fightCantrips = fill(S.fightCantrips, E.spellsFor(S.fighting === 'blessed' ? 'Cleric' : 'Druid', 0).map(s => s.n), 2);
    if (cls.mastery) {
      const eq = E.equipment(S).items.map(i => i.n);
      const ok = Object.values(D.WEAPONS).filter(w => E.weaponProf(S, w) && (cls.masteryKind !== 'melee' || w.kind === 'melee')).map(w => w.n);
      const cur = (S.masteries || []).filter(n => ok.includes(n)); ok.sort((a, b) => (eq.includes(b) ? 1 : 0) - (eq.includes(a) ? 1 : 0)).forEach(n => { if (cur.length < cls.mastery && !cur.includes(n)) cur.push(n); }); S.masteries = cur;
    }
    if (ci) {
      const cpool = E.spellsFor(ci.list, 0).map(s => s.n);
      S.cantrips = (S.cantrips || []).filter(n => cpool.includes(n)).slice(0, ci.cantrips);
      (ci.forced || []).forEach(f => { if (!S.cantrips.includes(f)) { if (S.cantrips.length >= ci.cantrips) S.cantrips.pop(); S.cantrips.unshift(f); } });
      S.cantrips = S.cantrips.concat(best(cpool, ci.cantrips - S.cantrips.length, S.cantrips));
      if (ci.book) {
        const l1 = E.spellsFor('Wizard', 1).map(s => s.n), l2 = E.spellsFor('Wizard', 2).map(s => s.n);
        let book = (S.book || []).filter(n => l1.includes(n) || l2.includes(n)).slice(0, 12);
        const n2 = book.filter(n => l2.includes(n)).length; book = book.concat(best(l2, Math.max(0, Math.min(4 - n2, 12 - book.length)), book)); book = book.concat(best(l1, 12 - book.length, book)); S.book = book;
        if (sub.savant) { const pool = l1.concat(l2).filter(n => E.SP[n].s === sub.savant.school && !book.includes(n)); S.savant = fill(S.savant, pool, 2); }
        S.prepared = fill(S.prepared, book.concat(S.savant || []).filter(n => !always.includes(n)), ci.prepared);
      } else {
        let pool = []; for (let l = 1; l <= ci.maxLvl; l++) pool = pool.concat(E.spellsFor(ci.list, l).map(s => s.n));
        S.prepared = fill(S.prepared, pool.filter(n => !always.includes(n)), ci.prepared);
      }
    }
    if (cls.invocations) {
      if (!S.cantrips.includes('Eldritch Blast')) { S.cantrips.pop(); S.cantrips.unshift('Eldritch Blast'); }
      S.invocations = fill(S.invocations, ['Agonizing Blast', 'Armor of Shadows', 'Pact of the Chain'].concat(Object.keys(D.INVOCATIONS)), 3);
      if (S.invocations.includes('Pact of the Tome')) { S.tome = S.tome || {}; S.tome.cantrips = fill(S.tome.cantrips, (window.SPELLS).filter(s => s.l === 0 && !S.cantrips.includes(s.n)).map(s => s.n), 3); S.tome.rituals = fill(S.tome.rituals, window.SPELLS.filter(s => s.l === 1 && s.rit && !S.prepared.includes(s.n)).map(s => s.n), 2); }
    }
    if (cls.metamagic) S.metamagic = fill(S.metamagic, ['Quickened Spell', 'Twinned Spell'].concat(Object.keys(D.METAMAGIC)), cls.metamagic);
    if (sub.maneuvers) S.maneuvers = fill(S.maneuvers, ['Trip Attack', 'Precision Attack', 'Riposte'].concat(Object.keys(D.MANEUVERS)), sub.maneuvers);
    if (cls.wildShape) { const ok = D.BEASTS.filter(b => sub.moon || b[1] !== '1').map(b => b[0]); S.beasts = fill(S.beasts, (sub.moon ? ['Brown Bear', 'Dire Wolf', 'Lion'] : []).concat(['Wolf', 'Riding Horse', 'Spider', 'Rat', 'Cat', 'Black Bear', 'Panther']).concat(ok).filter(n => ok.includes(n)), cls.wildShape); }
  };
  A.boost = (S) => {
    if (S.asi && !E.V.boost(S).length) return;
    const pre = E.preBoostScores(S); const o = order(S).filter(a => pre[a] < 20);
    if (pre[o[0]] <= 18) S.asi = { id: 'asi', mode: '2', a1: o[0] }; else S.asi = { id: 'asi', mode: '11', a1: o[0], a2: o[1] };
  };
  A.equipment = (S) => { const c = P(S).cls; const o = c && c.equip.find(x => x.id === S.equipCls); if (!o || !o.items.length) S.equipCls = 'A'; S.equipBg = 'A'; if (!S.equipTool) S.equipTool = (S.toolPicks && S.toolPicks.cls && S.toolPicks.cls[0]) || 'Lute'; if (!S.wayGaming) S.wayGaming = 'Dice'; };
  A.details = (S) => { if (!(S.name || '').trim()) S.name = 'Hero'; if (!S.alignment) S.alignment = 'Neutral Good'; };

  function run(S, step) { if (A[step]) A[step](S); return S; }
  function all(S) { E.STEPS.forEach(k => run(S, k)); return S; }
  return { run, all, PRIORITY, listFor };
})(window.D, window.E);
