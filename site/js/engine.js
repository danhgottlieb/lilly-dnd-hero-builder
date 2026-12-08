// Rules engine: derives a level-4 character from the builder state and checks every rule.
window.E = (function (D) {
  const SP = {}; (window.SPELLS || []).forEach(s => { SP[s.n] = s; });
  Object.keys(D.PHB_SPELLS).forEach(n => { if (!SP[n]) SP[n] = { n, l: D.PHB_SPELLS[n].l, x: D.PHB_SPELLS[n].x, c: [], phb: true, s: '', t: '', r: '', v: '', d: '' }; });
  const mod = (v) => Math.floor((v - 10) / 2);
  const sign = (n) => (n >= 0 ? '+' : '') + n;
  const byId = (arr, id) => arr.find(x => x.id === id);
  const uniq = (a) => [...new Set(a.filter(Boolean))];
  const SAVE_PROF_FEATS = { resilient: true };

  function parts(S) {
    const sp = byId(D.SPECIES, S.species), cls = byId(D.CLASSES, S.cls), bg = byId(D.BACKGROUNDS, S.bg);
    const sub = cls && byId(cls.subclasses, S.sub);
    return { sp, cls, bg, sub };
  }

  function featSlots(S) {
    const { sp, bg } = parts(S); const slots = [];
    if (bg) slots.push({ key: 'bg', fixed: bg.feat.id, list: bg.feat.list, label: 'Background feat' });
    if (sp && sp.originFeat) slots.push({ key: 'human', label: 'Human Versatile feat (any Origin feat)' });
    return slots;
  }

  function baseScores(S) {
    const b = {}; D.ABIL.forEach(a => { b[a] = (S.base && S.base[a]) || 8; }); return b;
  }
  function preBoostScores(S) {
    const b = baseScores(S), bb = S.bgBoost || {};
    if (bb.mode === '111') { (parts(S).bg || { abil: [] }).abil.forEach(a => { b[a] += 1; }); }
    else { if (bb.p2) b[bb.p2] += 2; if (bb.p1) b[bb.p1] += 1; }
    return b;
  }
  function scores(S) {
    const b = preBoostScores(S), a = S.asi || {};
    if (a.id === 'asi') { if (a.mode === '11') { if (a.a1) b[a.a1] += 1; if (a.a2) b[a.a2] += 1; } else if (a.a1) b[a.a1] += 2; }
    else if (a.id && a.ab) b[a.ab] += 1;
    D.ABIL.forEach(k => { b[k] = Math.min(b[k], 20); });
    return b;
  }

  function training(S) {
    const { cls, sub } = parts(S); const c = S.cc || {};
    let weapons = cls ? cls.weapons : 'simple'; const armor = new Set(cls ? cls.armor : []);
    if (c.divineOrder === 'Protector' || c.primalOrder === 'Warden' || (sub && sub.addWeapons) || (S.asi && S.asi.id === 'martial-weapon-training')) weapons = 'martial';
    if (c.divineOrder === 'Protector') armor.add('heavy');
    if (c.primalOrder === 'Warden') armor.add('medium');
    (sub && sub.addArmor || []).forEach(x => armor.add(x));
    const af = S.asi && S.asi.id;
    if (af === 'lightly-armored') { armor.add('light'); armor.add('shield'); }
    if (af === 'moderately-armored') armor.add('medium');
    if (af === 'heavily-armored') armor.add('heavy');
    return { weapons, armor };
  }
  function weaponProf(S, w) {
    const t = training(S).weapons;
    if (w.cat === 'simple') return true;
    if (t === 'martial') return true;
    if (t === 'rogue') return w.props.some(p => p === 'Finesse' || p === 'Light');
    if (t === 'monk') return w.props.includes('Light');
    return false;
  }

  function skillSources(S) {
    const { sp, cls, bg, sub } = parts(S); const out = [];
    (bg ? bg.skills : []).forEach(s => out.push([s, 'Background', true]));
    (sub && sub.fixedSkills || []).forEach(s => out.push([s, sub.name, true]));
    const P = S.skillPicks || {};
    if (sp && sp.keenSkill) (P.keen || []).forEach(s => out.push([s, 'Elf Keen Senses']));
    (P.cls || []).forEach(s => out.push([s, cls ? cls.name : 'Class']));
    (P.primal || []).forEach(s => out.push([s, 'Primal Knowledge']));
    (P.human || []).forEach(s => out.push([s, 'Human Skillful']));
    (P.sub || []).forEach(s => out.push([s, sub ? sub.name : 'Subclass']));
    (P.lore || []).forEach(s => out.push([s, 'College of Lore']));
    const F = S.feats || {};
    Object.keys(F).forEach(k => { const f = F[k]; if (f && f.id === 'skilled') (f.skills || []).forEach(s => out.push([s, 'Skilled feat'])); });
    const a = S.asi || {};
    if (a.id === 'skill-expert' && a.skill) out.push([a.skill, 'Skill Expert']);
    if ((a.id === 'keen-mind' || a.id === 'observant') && a.skill) out.push([a.skill, D.GENERAL_FEATS[a.id].name, false, true]);
    return out;
  }
  function profSkills(S) {
    const set = new Set();
    skillSources(S).forEach(([s, , , maybe]) => { if (!maybe || !set.has(s)) set.add(s); });
    return set;
  }
  function expertiseList(S) {
    const e = [...(S.expertise || [])]; const a = S.asi || {};
    if (S.scholar) e.push(S.scholar);
    if (a.id === 'skill-expert' && a.exp) e.push(a.exp);
    if (a.id === 'keen-mind' || a.id === 'observant') {
      const before = new Set(skillSources(Object.assign({}, S, { asi: {} })).map(x => x[0]));
      if (a.skill && before.has(a.skill)) e.push(a.skill);
    }
    return e;
  }

  function casterInfo(S) {
    const { cls, sub } = parts(S);
    const c = (sub && sub.caster) || (cls && cls.caster); if (!c) return null;
    const cc = S.cc || {}; let cantrips = c.cantrips;
    if (cc.divineOrder === 'Thaumaturge' || cc.primalOrder === 'Magician') cantrips += 1;
    const maxLvl = c.slots.length;
    return Object.assign({}, c, { cantrips, maxLvl });
  }
  function alwaysSpells(S) {
    const { cls, sub } = parts(S); let a = [].concat(cls && cls.always || [], sub && sub.always || []);
    if (sub && sub.alwaysFn) a = a.concat(sub.alwaysFn(S.cc || {}));
    return uniq(a);
  }
  function spellsFor(list, lvl, filter) {
    return (window.SPELLS || []).filter(s => s.c.includes(list) && s.l === lvl && (!filter || filter(s))).sort((a, b) => a.n.localeCompare(b.n));
  }

  function hp(S) {
    const { cls, sp, sub } = parts(S); if (!cls) return 0;
    const con = mod(scores(S).con), per = cls.hitDie / 2 + 1;
    let t = Math.max(1, cls.hitDie + con) + 3 * Math.max(1, per + con);
    if (sp && sp.id === 'dwarf') t += 4;
    if (Object.values(S.feats || {}).some(f => f && f.id === 'tough')) t += 8;
    if (sub && sub.id === 'draconic') t += 4;
    return t;
  }

  function equipment(S) {
    const { cls, bg } = parts(S); const items = []; let gp = 0;
    const sub = (n) => n === '@tool' ? (S.bgTool || 'Tool (choose)') : n === '@instrument' ? (S.equipTool || 'Musical Instrument (choose)')
      : n === '@monktool' ? ((S.toolPicks && S.toolPicks.cls && S.toolPicks.cls[0]) || 'Tool (choose)') : n === '@wgaming' ? (S.wayGaming || 'Gaming Set (choose)') : n;
    if (cls) { const o = cls.equip.find(e => e.id === (S.equipCls || 'A')) || cls.equip[0]; o.items.forEach(i => items.push({ n: sub(i.n), q: i.q, from: cls.name })); gp += o.gp; }
    if (bg) { if ((S.equipBg || 'A') === 'A') { bg.items.forEach(i => items.push({ n: sub(i.n), q: i.q, from: bg.name })); gp += bg.gp; } else gp += 50; }
    return { items, gp };
  }

  function ac(S) {
    const { cls, sub } = parts(S); const sc = scores(S), dx = mod(sc.dex); const tr = training(S);
    const names = equipment(S).items.map(i => i.n);
    const shield = names.includes('Shield') && tr.armor.has('shield');
    const opts = [];
    names.filter(n => D.ARMOR[n]).forEach(n => {
      const a = D.ARMOR[n]; if (!tr.armor.has(a.cat)) return;
      let v = a.base + Math.min(dx, a.dex) + (shield ? 2 : 0) + (S.fighting === 'defense' ? 1 : 0);
      opts.push([v, n + (shield ? ' + Shield' : '') + (S.fighting === 'defense' ? ' + Defense style' : '')]);
    });
    const sh = shield ? 2 : 0;
    opts.push([10 + dx + sh, 'No armor' + (shield ? ' + Shield' : '')]);
    if (cls && cls.unarmored === 'con') opts.push([10 + dx + mod(sc.con) + sh, 'Unarmored Defense' + (shield ? ' + Shield' : '')]);
    if (cls && cls.unarmored === 'wis') opts.push([10 + dx + mod(sc.wis), 'Unarmored Defense (no shield)']);
    if (sub && sub.unarmoredCha) opts.push([10 + dx + mod(sc.cha) + sh, 'Draconic Resilience' + (shield ? ' + Shield' : '')]);
    if (sub && sub.unarmoredBard) opts.push([10 + dx + mod(sc.cha), 'Dazzling Footwork (no armor or shield)']);
    if ((S.invocations || []).includes('Armor of Shadows')) opts.push([13 + dx + sh, 'Mage Armor (Armor of Shadows)' + (shield ? ' + Shield' : '')]);
    opts.sort((a, b) => b[0] - a[0]);
    return { value: opts[0][0], how: opts[0][1] };
  }

  function attacks(S) {
    const sc = scores(S), out = []; const seen = new Set(); const { cls } = parts(S);
    equipment(S).items.forEach(i => {
      const w = D.WEAPONS[i.n]; if (!w || seen.has(w.n)) return; seen.add(w.n);
      const prof = weaponProf(S, w); let abil = w.kind === 'ranged' ? 'dex' : 'str';
      if (w.props.includes('Finesse')) abil = sc.dex > sc.str ? 'dex' : 'str';
      if (cls && cls.id === 'monk' && w.kind === 'melee' && (w.cat === 'simple' || w.props.includes('Light')) && sc.dex > sc.str) abil = 'dex';
      const m = mod(sc[abil]); let hit = m + (prof ? D.PB : 0); if (w.kind === 'ranged' && S.fighting === 'archery') hit += 2;
      out.push({ n: w.n, hit: sign(hit), dmg: w.dmg + (m ? ' ' + sign(m).replace('+', '+ ').replace('-', '- ') : '') + ' ' + w.type, props: w.props.join(', '), mastery: (S.masteries || []).includes(w.n) ? w.mastery : '', prof });
    });
    if (cls && cls.id === 'monk') { const m = mod(Math.max(sc.str, sc.dex)); out.unshift({ n: 'Unarmed Strike', hit: sign(m + 2), dmg: '1d6 ' + sign(m) + ' Bludgeoning', props: 'Martial Arts', mastery: '', prof: true }); }
    return out;
  }

  function saveProfs(S) {
    const { cls } = parts(S); const s = new Set(cls ? cls.saves : []);
    if (S.asi && S.asi.id === 'resilient' && S.asi.ab) s.add(S.asi.ab); return s;
  }

  // ---------- validation ----------
  function need(list, cond, msg) { if (!cond) list.push(msg); }
  function checkChoices(errs, defs, vals, who) { (defs || []).forEach(c => need(errs, vals && vals[c.key], who + ': ' + c.label)); }

  const V = {};
  V.species = (S) => { const e = [], { sp } = parts(S); need(e, sp, 'Pick a species'); if (sp) checkChoices(e, sp.choices, S.sp, sp.name); return e; };
  V['class'] = (S) => { const e = [], { cls } = parts(S); need(e, cls, 'Pick a class'); if (cls) checkChoices(e, cls.choices, S.cc, cls.name); return e; };
  V.subclass = (S) => { const e = [], { cls, sub } = parts(S); need(e, cls, 'Pick a class first'); need(e, sub, 'Pick a subclass'); if (sub) checkChoices(e, sub.choices, S.cc, sub.name); return e; };
  V.background = (S) => {
    const e = [], { bg } = parts(S); need(e, bg, 'Pick a background'); if (!bg) return e;
    if (bg.toolChoice) need(e, S.bgTool, 'Pick your background tool');
    return e;
  };
  V.abilities = (S) => {
    const e = [], b = S.base || {}; const vals = D.ABIL.map(a => b[a]);
    need(e, vals.every(v => typeof v === 'number'), 'Give every ability a score');
    if (vals.every(v => typeof v === 'number')) {
      if (S.method === 'point') {
        need(e, vals.every(v => v >= 8 && v <= 15), 'Point Buy scores must be 8 to 15');
        const cost = vals.reduce((t, v) => t + (D.POINT_COST[v] || 0), 0);
        need(e, cost <= D.POINT_TOTAL, 'You spent ' + cost + ' points; the limit is 27');
      } else {
        need(e, vals.slice().sort((x, y) => y - x).join() === D.STANDARD_ARRAY.join(), 'Use each Standard Array number (15, 14, 13, 12, 10, 8) exactly once');
      }
    }
    const bg = parts(S).bg, bb = S.bgBoost || {};
    if (bg) {
      if (bb.mode === '111') { /* ok */ }
      else { need(e, bb.p2 && bb.p1, 'Choose your background bonuses (+2 and +1)'); if (bb.p2 && bb.p1) { need(e, bb.p2 !== bb.p1, 'The +2 and +1 must go to different abilities'); need(e, bg.abil.includes(bb.p2) && bg.abil.includes(bb.p1), 'Background bonuses must go to ' + bg.abil.map(a => D.ABIL_NAME[a]).join(', ')); } }
    }
    return e;
  };
  V.skills = (S) => {
    const e = [], { cls, sp, sub } = parts(S); if (!cls) return ['Pick a class first'];
    const P = S.skillPicks || {}; const src = skillSources(S).filter(x => !x[3]); const names = src.map(x => x[0]);
    const dup = names.filter((n, i) => names.indexOf(n) !== i && !src[i][2]);
    need(e, !dup.length, 'You picked the same skill twice: ' + uniq(dup).join(', '));
    need(e, (P.cls || []).length === cls.skills.n, 'Pick ' + cls.skills.n + ' class skills');
    if (cls.skills.from !== 'any') need(e, (P.cls || []).every(s => cls.skills.from.includes(s)), 'Class skills must come from the ' + cls.name + ' list');
    if (cls.extraSkill) need(e, (P.primal || []).length === 1, 'Pick your Primal Knowledge skill');
    if (sp && sp.extraSkill) need(e, (P.human || []).length === 1, 'Pick your Human Skillful skill');
    if (sp && sp.keenSkill) { need(e, (P.keen || []).length === 1, 'Pick your Elf Keen Senses skill'); need(e, (P.keen || []).every(s => sp.keenSkill.includes(s)), 'Keen Senses must be Insight, Perception, or Survival'); }
    if (sub && sub.extraSkill) { need(e, (P.sub || []).length === 1, 'Pick your ' + sub.name + ' skill'); need(e, (P.sub || []).every(s => sub.extraSkill.from.includes(s)), 'Subclass skill must come from its list'); }
    if (sub && sub.bonusSkills) need(e, (P.lore || []).length === 3, 'Pick 3 College of Lore skills');
    const prof = profSkills(S); const ex = S.expertise || [];
    if (cls.expertise) { need(e, ex.length === cls.expertise, 'Pick ' + cls.expertise + ' Expertise skill' + (cls.expertise > 1 ? 's' : '')); need(e, ex.every(s => prof.has(s)), 'Expertise must be in skills you are proficient in'); }
    if (cls.scholar) { need(e, S.scholar, 'Pick your Scholar Expertise skill'); need(e, !S.scholar || (cls.scholar.includes(S.scholar) && prof.has(S.scholar)), 'Scholar must be a study skill you are proficient in'); }
    const exAll = expertiseList(S); need(e, exAll.length === uniq(exAll).length, 'You picked Expertise in the same skill twice');
    const langs = S.langs || []; const nl = 2 + (cls.extraLangs || 0);
    need(e, langs.length === nl, 'Pick ' + nl + ' languages'); need(e, langs.length === uniq(langs).length, 'Pick different languages');
    need(e, langs.filter(l => D.STANDARD_LANGS.includes(l)).length >= 2, 'At least 2 languages must be Standard languages');
    const T = S.toolPicks || {};
    if (cls.toolPick) need(e, (T.cls || []).length === cls.toolPick.count, cls.toolPick.label);
    if (sub && sub.toolPick) need(e, (T.sub || []).length === sub.toolPick.count, sub.toolPick.label);
    return e;
  };
  V.feats = (S) => {
    const e = []; const F = S.feats || {};
    featSlots(S).forEach(sl => {
      const f = F[sl.key] || {}; const id = sl.fixed || f.id; need(e, id, 'Choose your ' + sl.label); if (!id) return;
      const def = D.ORIGIN_FEATS[id]; const pk = def.pick;
      if (pk && pk.type === 'skills') { need(e, (f.skills || []).length === 3, def.name + ': pick 3 skills'); }
      if (pk && pk.type === 'tools') need(e, (f.tools || []).length === 3, def.name + ': pick 3 tools');
      if (pk && pk.type === 'magic') {
        const list = sl.list || f.list; need(e, list, 'Magic Initiate: pick a spell list'); need(e, f.ab, 'Magic Initiate: pick a spellcasting ability');
        need(e, (f.cantrips || []).length === 2, 'Magic Initiate: pick 2 cantrips'); need(e, f.spell, 'Magic Initiate: pick a level 1 spell');
        if (list) need(e, (f.cantrips || []).concat(f.spell ? [f.spell] : []).every(n => SP[n] && SP[n].c.includes(list)), 'Magic Initiate spells must come from the ' + list + ' list');
      }
    });
    if (F.human && F.bg) {
      const bgId = featSlots(S)[0].fixed; const hid = F.human.id;
      if (hid === bgId && hid !== 'skilled' && hid !== 'magic-initiate') e.push('You already have ' + D.ORIGIN_FEATS[hid].name + ' from your background; pick a different Human feat');
      if (hid === 'magic-initiate' && bgId === 'magic-initiate' && F.human.list === featSlots(S)[0].list) e.push('Your second Magic Initiate must use a different spell list');
    }
    return e;
  };
  V.powers = (S) => {
    const e = [], { cls, sub } = parts(S); if (!cls || !sub) return ['Pick a class and subclass first'];
    const ci = casterInfo(S); const always = alwaysSpells(S);
    if (cls.fightingStyle) {
      need(e, S.fighting, 'Pick a Fighting Style');
      if (S.fighting === 'blessed' || S.fighting === 'druidic') {
        const L = S.fighting === 'blessed' ? 'Cleric' : 'Druid'; const fc = S.fightCantrips || [];
        need(e, fc.length === 2 && fc.every(n => SP[n] && SP[n].c.includes(L) && SP[n].l === 0), 'Pick 2 ' + L + ' cantrips for your Fighting Style');
      }
    }
    if (cls.mastery) {
      const m = S.masteries || []; need(e, m.length === cls.mastery, 'Pick ' + cls.mastery + ' Weapon Mastery weapons');
      need(e, m.every(n => D.WEAPONS[n] && weaponProf(S, D.WEAPONS[n]) && (cls.masteryKind !== 'melee' || D.WEAPONS[n].kind === 'melee')), 'Weapon Mastery weapons must be ones you are proficient with' + (cls.masteryKind === 'melee' ? ' (melee only)' : ''));
    }
    if (ci) {
      const forced = ci.forced || [];
      const can = S.cantrips || []; need(e, can.length === ci.cantrips, 'Pick ' + ci.cantrips + ' cantrips');
      need(e, can.every(n => SP[n] && SP[n].l === 0 && SP[n].c.includes(ci.list)), 'Cantrips must be ' + ci.list + ' cantrips');
      forced.forEach(f => need(e, can.includes(f), 'Your cantrips must include ' + f));
      const prep = S.prepared || []; need(e, prep.length === ci.prepared, 'Prepare ' + ci.prepared + ' spells');
      need(e, prep.every(n => !always.includes(n)), 'Do not prepare spells you already always have');
      if (ci.book) {
        const book = S.book || []; need(e, book.length === ci.book, 'Your spellbook needs ' + ci.book + ' spells');
        need(e, book.every(n => SP[n] && SP[n].c.includes('Wizard') && SP[n].l >= 1 && SP[n].l <= 2), 'Spellbook spells must be level 1 or 2 Wizard spells');
        need(e, book.filter(n => SP[n] && SP[n].l === 2).length <= 4, 'Only 4 spellbook spells can be level 2 (you learn those at levels 3 and 4)');
        const sv = sub.savant; const svs = S.savant || [];
        if (sv) { need(e, svs.length === 2, 'Pick 2 free ' + sv.school + ' spells'); need(e, svs.every(n => SP[n] && SP[n].s === sv.school && SP[n].c.includes('Wizard') && SP[n].l >= 1 && SP[n].l <= 2 && !book.includes(n)), 'Savant spells must be new level 1 or 2 Wizard ' + sv.school + ' spells'); }
        need(e, prep.every(n => book.includes(n) || svs.includes(n)), 'Prepared spells must be in your spellbook');
      } else {
        need(e, prep.every(n => SP[n] && SP[n].c.includes(ci.list) && SP[n].l >= 1 && SP[n].l <= ci.maxLvl), 'Prepared spells must be level 1' + (ci.maxLvl > 1 ? ' to ' + ci.maxLvl : '') + ' ' + ci.list + ' spells');
      }
    }
    if (cls.invocations) {
      const inv = S.invocations || []; need(e, inv.length === cls.invocations, 'Pick ' + cls.invocations + ' Eldritch Invocations');
      const can = S.cantrips || [];
      inv.forEach(i => { const d = D.INVOCATIONS[i]; if (!d) return e.push('Unknown invocation'); if (d.req === 'dmg') need(e, can.some(c => D.DMG_CANTRIPS_WARLOCK.includes(c)), i + ' needs a damaging Warlock cantrip (like Eldritch Blast)'); if (d.req === 'atk') need(e, can.some(c => D.ATK_CANTRIPS_WARLOCK.includes(c)), i + ' needs an attack cantrip (like Eldritch Blast)'); });
      need(e, inv.filter(i => i.startsWith('Pact of')).length <= 3, '');
      if (inv.includes('Pact of the Tome')) { const t = S.tome || {}; need(e, (t.cantrips || []).length === 3, 'Pact of the Tome: pick 3 cantrips'); need(e, (t.rituals || []).length === 2 && (t.rituals || []).every(n => SP[n] && SP[n].l === 1 && SP[n].rit), 'Pact of the Tome: pick 2 level 1 ritual spells'); }
    }
    if (cls.metamagic) need(e, (S.metamagic || []).length === cls.metamagic, 'Pick ' + cls.metamagic + ' Metamagic options');
    if (sub.maneuvers) need(e, (S.maneuvers || []).length === sub.maneuvers, 'Pick ' + sub.maneuvers + ' maneuvers');
    if (cls.wildShape) {
      const maxCR = sub.moon ? 1 : 0.5; const cr = (c) => c.includes('/') ? 1 / +c.split('/')[1] : +c;
      const bs = S.beasts || []; need(e, bs.length === cls.wildShape, 'Pick ' + cls.wildShape + ' Wild Shape animals');
      need(e, bs.every(n => { const b = D.BEASTS.find(x => x[0] === n); return b && cr(b[1]) <= maxCR; }), 'Wild Shape animals must be Challenge Rating ' + (sub.moon ? '1' : '1/2') + ' or lower');
    }
    return e.filter(Boolean).concat(['cantrips', 'prepared', 'book', 'savant', 'invocations', 'metamagic', 'maneuvers', 'beasts', 'masteries', 'fightCantrips'].filter(k => (S[k] || []).length !== uniq(S[k] || []).length).map(k => 'You picked the same thing twice (' + k + ')'));
  };
  V.boost = (S) => {
    const e = [], a = S.asi || {}; need(e, a.id, 'Choose your level 4 boost'); if (!a.id) return e;
    const pre = preBoostScores(S);
    if (a.id === 'asi') {
      if (a.mode === '11') { need(e, a.a1 && a.a2 && a.a1 !== a.a2, 'Pick two different abilities for +1 each'); }
      else need(e, a.a1, 'Pick an ability for +2');
      ['a1', 'a2'].forEach(k => { if (a[k]) need(e, pre[a[k]] + (a.mode === '11' ? 1 : 2) <= 20, D.ABIL_NAME[a[k]] + ' can\'t go above 20'); });
      return e;
    }
    const f = D.GENERAL_FEATS[a.id]; if (!f) return ['Unknown feat'];
    const why = featBlocked(S, a.id); if (why) e.push(f.name + ': ' + why);
    if (f.ab) { need(e, a.ab && f.ab.includes(a.ab), f.name + ': pick which ability gets +1'); if (a.ab) need(e, pre[a.ab] < 20, 'That ability is already 20'); }
    if (a.id === 'resilient' && a.ab) need(e, !(parts(S).cls || { saves: [] }).saves.includes(a.ab), 'Resilient must be an ability you don\'t already have save proficiency in');
    if (a.id === 'skill-expert') { need(e, a.skill, 'Skill Expert: pick a new skill'); need(e, a.exp, 'Skill Expert: pick an Expertise skill'); }
    if (a.id === 'keen-mind' || a.id === 'observant') need(e, a.skill, f.name + ': pick a skill');
    if (a.id === 'fey-touched' || a.id === 'shadow-touched') need(e, a.spell, f.name + ': pick a level 1 spell');
    if (a.id === 'elemental-adept') need(e, a.dmg, 'Elemental Adept: pick a damage type');
    if (a.id === 'ritual-caster') need(e, (a.rituals || []).length === 2, 'Ritual Caster: pick 2 level 1 ritual spells');
    if (a.id === 'weapon-master') need(e, a.weapon, 'Weapon Master: pick a weapon');
    return e;
  };
  V.equipment = (S) => {
    const e = [], { cls, bg } = parts(S); if (!cls || !bg) return ['Pick a class and background first'];
    const o = cls.equip.find(x => x.id === (S.equipCls || 'A'));
    need(e, o && o.items.length, 'Pick one of your class\'s starting gear kits');
    need(e, (S.equipBg || 'A') === 'A', 'Take your background\'s starting gear');
    if (o && o.items.some(i => i.n === '@instrument')) need(e, S.equipTool, 'Pick which instrument you carry');
    if ((S.equipBg || 'A') === 'A' && bg.items.some(i => i.n === '@wgaming')) need(e, S.wayGaming, 'Pick your gaming set');
    return e;
  };
  V.details = (S) => { const e = []; need(e, (S.name || '').trim(), 'Give your hero a name'); need(e, S.alignment, 'Pick an alignment'); return e; };

  function featBlocked(S, id) {
    const f = D.GENERAL_FEATS[id]; if (!f || !f.req) return '';
    const pre = preBoostScores(S), r = f.req, tr = training(S);
    if (r.min) for (const k in r.min) if (pre[k] < r.min[k]) return 'needs ' + D.ABIL_NAME[k] + ' ' + r.min[k] + '+';
    if (r.minAny && !Object.keys(r.minAny).some(k => pre[k] >= r.minAny[k])) return 'needs ' + Object.keys(r.minAny).map(k => D.ABIL_NAME[k]).join(' or ') + ' 13+';
    if (r.armor && !tr.armor.has(r.armor)) return 'needs ' + r.armor + ' armor training';
    if (r.caster && !casterInfo(S)) return 'needs the Spellcasting or Pact Magic feature';
    return '';
  }

  const STEPS = ['species', 'class', 'subclass', 'background', 'abilities', 'skills', 'feats', 'powers', 'boost', 'equipment', 'details'];
  function validateAll(S) { const r = {}; STEPS.forEach(k => { r[k] = V[k](S); }); return r; }

  return { SP, mod, sign, parts, scores, baseScores, preBoostScores, training, weaponProf, profSkills, expertiseList, casterInfo, alwaysSpells, spellsFor, hp, equipment, ac, attacks, saveProfs, featSlots, featBlocked, V, STEPS, validateAll, uniq, byId };
})(window.D);
