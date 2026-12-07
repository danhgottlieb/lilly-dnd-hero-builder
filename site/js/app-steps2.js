// Builder step screens (part 2): Feats, Powers, Level 4 Boost, Equipment, Details.
(function (D, E, ST) {
  const { R, H, esc, get, set } = ST;
  const ab = (a) => D.ABIL_NAME[a];
  const skillLabel = (s) => ({ v: s, label: s + ' (' + ab(D.SKILLS[s]).slice(0, 3) + ')' });
  const head = (t) => `<h3 style="font-family:var(--head);color:var(--purple);margin:14px 0 6px">${t}</h3>`;

  // Single-pick spell list (stores a string, not an array)
  H.spellOne = (path, names, S) => {
    const cur = get(S, path);
    return names.map(n => E.SP[n]).filter(Boolean).map(s => `<div class="spell ${cur === s.n ? 'sel' : ''}"><div class="row"><button class="pick" data-set="${esc(path)}" data-v="${esc(s.n)}" aria-pressed="${cur === s.n}">${cur === s.n ? '✓ Picked' : 'Pick'}</button><span class="name">${esc(s.n)}</span><span class="tag">${esc(H.spellMeta(s))}</span></div><details><summary>What does it do?</summary>${H.spellBody(s)}</details></div>`).join('');
  };
  // Multi-pick list with descriptions
  H.optList = (path, entries, max, S, disabled) => {
    const cur = get(S, path) || [];
    return `<div class="opts">${entries.map(([v, d]) => { const sel = cur.includes(v); const why = !sel && disabled ? disabled(v) : '';
      return `<button class="opt ${sel ? 'sel' : ''}" data-toggle="${esc(path)}" data-v="${esc(v)}" data-max="${max}" aria-pressed="${sel}" ${why ? 'disabled title="' + esc(why) + '"' : ''}><b>${sel ? '✓ ' : ''}${esc(v)}</b><small>${esc(why ? why : d)}</small></button>`; }).join('')}</div>`;
  };
  const len = (p, S) => (get(S, p) || []).length;

  // ---------- Feats ----------
  function featPicks(S, sl, id) {
    const def = D.ORIGIN_FEATS[id]; const pk = def.pick; const base = 'feats.' + sl.key; const f = get(S, base) || {};
    if (!pk) return '';
    if (pk.type === 'skills') {
      const others = E.profSkills(Object.assign({}, S, { feats: Object.assign({}, S.feats, { [sl.key]: {} }) }));
      return H.box('Skilled: pick 3 new skills', H.chips(base + '.skills', D.ALL_SKILLS.map(skillLabel), 3, S, { disabled: (v) => others.has(v) ? 'You already have this skill' : '' }), len(base + '.skills', S), 3);
    }
    if (pk.type === 'tools') return H.box(def.name + ': pick 3', H.chips(base + '.tools', window.AUTO.listFor(pk.from), 3, S), len(base + '.tools', S), 3);
    if (pk.type === 'magic') {
      const list = sl.list || f.list; let out = '';
      if (!sl.list) out += H.box('Magic Initiate: which kind of magic?', H.one(base + '.list', ['Cleric', 'Druid', 'Wizard'].map(v => ({ v, label: v + ' spells' })), S));
      out += H.box('Magic Initiate: which ability powers it?', '<p class="small">Pick the ability your hero is best at among these.</p>' + H.one(base + '.ab', ['int', 'wis', 'cha'].map(v => ({ v, label: ab(v) + ' (' + E.scores(S)[v] + ')' })), S));
      if (list) {
        out += H.box('Pick 2 ' + list + ' cantrips', H.spells(base + '.cantrips', E.spellsFor(list, 0).map(s => s.n), 2, S), len(base + '.cantrips', S), 2);
        out += H.box('Pick 1 level 1 ' + list + ' spell', H.spellOne(base + '.spell', E.spellsFor(list, 1).map(s => s.n), S), f.spell ? 1 : 0, 1);
      }
      return out;
    }
    return '';
  }
  R.feats = (S) => {
    const slots = E.featSlots(S); if (!slots.length) return '<p>Pick a species and background first.</p>';
    S.feats = S.feats || {};
    let out = H.guide('A <b>feat</b> is a special talent. Your background gives you one' + (slots.some(s => s.key === 'human') ? ', and Humans get a second one!' : '.'), '🏅');
    slots.forEach(sl => {
      out += '<div class="detail">';
      if (sl.fixed) {
        const d = D.ORIGIN_FEATS[sl.fixed]; S.feats[sl.key] = S.feats[sl.key] || {}; S.feats[sl.key].id = sl.fixed;
        out += `<h2>${esc(d.name)}${sl.list ? ' (' + sl.list + ')' : ''}</h2><p class="small">From your background</p><p class="trait">${esc(d.d)}</p>`;
      } else {
        const cur = (S.feats[sl.key] || {}).id;
        out += `<h2>${esc(sl.label)}</h2><div class="opts">${Object.keys(D.ORIGIN_FEATS).map(k => `<button class="opt ${cur === k ? 'sel' : ''}" data-hfeat="${sl.key}" data-v="${k}" aria-pressed="${cur === k}"><b>${esc(D.ORIGIN_FEATS[k].name)}</b><small>${esc(D.ORIGIN_FEATS[k].d)}</small></button>`).join('')}</div>`;
      }
      const id = sl.fixed || (S.feats[sl.key] || {}).id;
      if (id) out += '<div class="cols">' + featPicks(S, sl, id) + '</div>';
      out += '</div>';
    });
    return out;
  };

  // ---------- Powers ----------
  R.powers = (S) => {
    const { cls, sub, sp } = E.parts(S); if (!cls || !sub) return '<p>Pick a class and subclass first.</p>';
    const ci = E.casterInfo(S); const always = E.alwaysSpells(S); let out = '';
    out += H.guide('Time for the fun stuff: your <b>' + cls.name + '</b> powers! Tap "What does it do?" to read about anything. Not sure? Tap <b>🪄 Pick for me</b>.', '✨');

    // Free spells you already have
    const freebies = [];
    if (sp && sp.spells) sp.spells(S.sp || {}).forEach(x => freebies.push(x.n));
    (sub.spells || []).forEach(n => freebies.push(n)); if (sub.forcedCantrip) freebies.push(sub.forcedCantrip);
    const known = E.uniq(always.concat(freebies));
    if (known.length) out += H.box('🎁 Spells you get for free', H.spellRead(known, 'These are already yours and don\'t count against your picks.'));

    if (cls.fightingStyle) {
      const opts = Object.keys(D.FIGHTING_STYLES).map(k => ({ v: k, label: D.FIGHTING_STYLES[k][0], desc: D.FIGHTING_STYLES[k][1] }));
      if (cls.fightingStyle === 'Blessed Warrior') opts.unshift({ v: 'blessed', label: 'Blessed Warrior', desc: 'Instead of a fighting style, learn 2 Cleric cantrips (they use Charisma).' });
      if (cls.fightingStyle === 'Druidic Warrior') opts.unshift({ v: 'druidic', label: 'Druidic Warrior', desc: 'Instead of a fighting style, learn 2 Druid cantrips (they use Wisdom).' });
      out += H.box('🛡️ Fighting Style: pick 1', H.one('fighting', opts, S));
      if (S.fighting === 'blessed' || S.fighting === 'druidic') { const L = S.fighting === 'blessed' ? 'Cleric' : 'Druid'; out += H.box('Pick 2 ' + L + ' cantrips', H.spells('fightCantrips', E.spellsFor(L, 0).map(s => s.n), 2, S), len('fightCantrips', S), 2); }
    }
    if (cls.mastery) {
      const ok = Object.values(D.WEAPONS).filter(w => E.weaponProf(S, w) && (cls.masteryKind !== 'melee' || w.kind === 'melee'));
      const picked = (S.masteries || []).map(n => D.WEAPONS[n]).filter(Boolean);
      out += H.box('⚔️ Weapon Mastery: pick ' + cls.mastery + ' weapons', '<p class="small">Each weapon has a special trick you can use with it. Pick weapons you\'ll carry (see Equipment).</p>' +
        H.chips('masteries', ok.map(w => ({ v: w.n, label: w.n + ' (' + w.mastery + ')' })), cls.mastery, S) +
        picked.map(w => `<p class="trait"><b>${esc(w.n)}: ${esc(w.mastery)}.</b> ${esc(D.MASTERY[w.mastery])}</p>`).join(''), picked.length, cls.mastery);
    }
    if (ci) {
      out += head('🔮 Your magic (' + ci.list + ' spells, using ' + ab(ci.ab) + ')');
      if (ci.cantrips) out += H.box('Cantrips: pick ' + ci.cantrips + (ci.forced ? ' (must include ' + ci.forced.join(', ') + ')' : ''), '<p class="small">Cantrips are little spells you can cast as often as you like.</p>' + H.spells('cantrips', E.spellsFor(ci.list, 0).map(s => s.n).filter(n => !known.includes(n)), ci.cantrips, S), len('cantrips', S), ci.cantrips);
      if (ci.book) {
        const l2n = (S.book || []).filter(n => E.SP[n] && E.SP[n].l === 2).length;
        const pool = E.spellsFor('Wizard', 1).concat(E.spellsFor('Wizard', 2)).map(s => s.n);
        out += H.box('📖 Spellbook: pick ' + ci.book + ' spells (up to 4 can be level 2)', H.spells('book', pool, ci.book, S, { disabled: (n) => E.SP[n].l === 2 && l2n >= 4 ? 'You already have 4 level 2 spells' : '' }), len('book', S), ci.book);
        if (sub.savant) out += H.box('🎓 ' + sub.savant.school + ' Savant: 2 free ' + sub.savant.school + ' spells', H.spells('savant', pool.filter(n => E.SP[n].s === sub.savant.school && !(S.book || []).includes(n)), 2, S), len('savant', S), 2);
        const prepPool = E.uniq((S.book || []).concat(S.savant || [])).filter(n => !always.includes(n));
        out += H.box('Prepare ' + ci.prepared + ' spells from your spellbook', prepPool.length ? H.spells('prepared', prepPool, ci.prepared, S) : '<p class="small">Fill your spellbook first.</p>', len('prepared', S), ci.prepared);
      } else {
        let pool = []; for (let l = 1; l <= ci.maxLvl; l++) pool = pool.concat(E.spellsFor(ci.list, l).map(s => s.n));
        out += H.box('Prepared spells: pick ' + ci.prepared, '<p class="small">These use spell slots. You have ' + ci.slots.map((n, i) => n ? n + ' level ' + (i + 1) + ' slot' + (n > 1 ? 's' : '') : '').filter(Boolean).join(' and ') + (ci.pact ? ' (they come back on a Short Rest!)' : '') + '.</p>' + H.spells('prepared', pool.filter(n => !always.includes(n)), ci.prepared, S), len('prepared', S), ci.prepared);
      }
    }
    if (cls.invocations) {
      const can = S.cantrips || [];
      const why = (i) => { const d = D.INVOCATIONS[i]; if (d.req === 'dmg' && !can.some(c => D.DMG_CANTRIPS_WARLOCK.includes(c))) return 'Needs a damage cantrip like Eldritch Blast'; if (d.req === 'atk' && !can.some(c => D.ATK_CANTRIPS_WARLOCK.includes(c))) return 'Needs an attack cantrip like Eldritch Blast'; return ''; };
      out += H.box('👁️ Eldritch Invocations: pick ' + cls.invocations, H.optList('invocations', Object.keys(D.INVOCATIONS).map(k => [k, D.INVOCATIONS[k].d]), cls.invocations, S, why), len('invocations', S), cls.invocations);
      if ((S.invocations || []).includes('Pact of the Tome')) {
        out += H.box('📕 Book of Shadows: pick 3 cantrips (any class)', H.spells('tome.cantrips', window.SPELLS.filter(s => s.l === 0 && !can.includes(s.n)).map(s => s.n), 3, S), len('tome.cantrips', S), 3);
        out += H.box('📕 Book of Shadows: pick 2 level 1 ritual spells', H.spells('tome.rituals', window.SPELLS.filter(s => s.l === 1 && s.rit).map(s => s.n), 2, S), len('tome.rituals', S), 2);
      }
    }
    if (cls.metamagic) out += H.box('🌀 Metamagic: pick ' + cls.metamagic, H.optList('metamagic', Object.entries(D.METAMAGIC), cls.metamagic, S), len('metamagic', S), cls.metamagic);
    if (sub.maneuvers) out += H.box('🎯 Maneuvers: pick ' + sub.maneuvers, H.optList('maneuvers', Object.entries(D.MANEUVERS), sub.maneuvers, S), len('maneuvers', S), sub.maneuvers);
    if (cls.wildShape) {
      const maxCR = sub.moon ? 1 : 0.5; const cr = (c) => c.includes('/') ? 1 / +c.split('/')[1] : +c;
      out += H.box('🐺 Wild Shape: pick ' + cls.wildShape + ' animals you can turn into', '<p class="small">Animals with Challenge Rating ' + (sub.moon ? '1' : '1/2') + ' or lower and no flying.</p>' +
        H.chips('beasts', D.BEASTS.filter(b => cr(b[1]) <= maxCR).map(b => ({ v: b[0], label: b[0] + ' (CR ' + b[1] + ')' })), cls.wildShape, S), len('beasts', S), cls.wildShape);
    }
    if (out.split('class="box"').length <= 2 && !ci) out += '<p>Your ' + cls.name + ' powers are all automatic! They will show up on your character sheet.</p>';
    return out;
  };

  // ---------- Level 4 Boost ----------
  R.boost = (S) => {
    const { cls } = E.parts(S); if (!cls) return '<p>Pick a class first.</p>';
    const a = S.asi || {}; const pre = E.preBoostScores(S); let out = '';
    out += H.guide('At level 4 you get stronger! Most new players pick <b>Ability Score Improvement</b> to raise their best ability. Or pick a special feat.', '💪');
    out += `<div class="opts">${Object.keys(D.GENERAL_FEATS).map(k => { const f = D.GENERAL_FEATS[k]; const why = E.featBlocked(S, k); const sel = a.id === k;
      return `<button class="opt ${sel ? 'sel' : ''}" data-asi="${k}" aria-pressed="${sel}" ${why && !sel ? 'disabled' : ''}><b>${k === 'asi' ? '⭐ ' : ''}${esc(f.name)}</b><small>${esc(why ? 'Locked: ' + why : f.d)}</small></button>`; }).join('')}</div>`;
    if (!a.id) return out;
    const abOpt = (list, inc) => list.map(v => ({ v, label: ab(v) + ' ' + pre[v] + (pre[v] + inc <= 20 ? ' → ' + (pre[v] + inc) : ' (max)') }));
    out += '<div class="detail"><h2>' + esc(D.GENERAL_FEATS[a.id].name) + '</h2><div class="cols">';
    if (a.id === 'asi') {
      out += H.box('How do you want to boost?', `<div class="toggle"><button class="${a.mode !== '11' ? 'on' : ''}" data-set="asi.mode" data-v="2">+2 to one</button><button class="${a.mode === '11' ? 'on' : ''}" data-set="asi.mode" data-v="11">+1 to two</button></div>`);
      if (a.mode === '11') { out += H.box('First +1', H.one('asi.a1', abOpt(D.ABIL.filter(x => x !== a.a2), 1), S)); out += H.box('Second +1', H.one('asi.a2', abOpt(D.ABIL.filter(x => x !== a.a1), 1), S)); }
      else out += H.box('+2 goes to', H.one('asi.a1', abOpt(D.ABIL, 2), S));
    } else {
      const f = D.GENERAL_FEATS[a.id];
      if (f.ab) { let list = f.ab; if (a.id === 'resilient') list = list.filter(x => !cls.saves.includes(x)); out += H.box('+1 goes to', H.one('asi.ab', abOpt(list, 1), S)); }
      const prof = E.profSkills(Object.assign({}, S, { asi: { id: a.id } }));
      if (a.id === 'skill-expert') {
        out += H.box('Pick a new skill', H.one('asi.skill', D.ALL_SKILLS.filter(s => !prof.has(s)).map(v => ({ v })), S));
        const ex = E.expertiseList(Object.assign({}, S, { asi: {} }));
        out += H.box('Pick a skill for Expertise', H.one('asi.exp', [...prof].concat(a.skill ? [a.skill] : []).filter(s => !ex.includes(s)).map(v => ({ v })), S));
      }
      if (a.id === 'keen-mind') out += H.box('Pick a knowledge skill', '<p class="small">If you already know it, you get Expertise instead!</p>' + H.one('asi.skill', ['Arcana', 'History', 'Investigation', 'Nature', 'Religion'].map(v => ({ v })), S));
      if (a.id === 'observant') out += H.box('Pick a noticing skill', '<p class="small">If you already know it, you get Expertise instead!</p>' + H.one('asi.skill', ['Insight', 'Investigation', 'Perception'].map(v => ({ v })), S));
      if (a.id === 'elemental-adept') out += H.box('Pick an element', H.one('asi.dmg', ['Acid', 'Cold', 'Fire', 'Lightning', 'Thunder'].map(v => ({ v })), S));
      if (a.id === 'fey-touched' || a.id === 'shadow-touched') {
        const schools = a.id === 'fey-touched' ? ['Divination', 'Enchantment'] : ['Illusion', 'Necromancy'];
        out += '</div>' + H.box('Pick a level 1 ' + schools.join(' or ') + ' spell (you also get ' + (a.id === 'fey-touched' ? 'Misty Step' : 'Invisibility') + ')', H.spellOne('asi.spell', window.SPELLS.filter(s => s.l === 1 && schools.includes(s.s)).map(s => s.n), S), a.spell ? 1 : 0, 1) + '<div class="cols">';
      }
      if (a.id === 'ritual-caster') out += '</div>' + H.box('Pick 2 level 1 ritual spells', H.spells('asi.rituals', window.SPELLS.filter(s => s.l === 1 && s.rit).map(s => s.n), 2, S), len('asi.rituals', S), 2) + '<div class="cols">';
      if (a.id === 'weapon-master') out += H.box('Pick a weapon to master', H.one('asi.weapon', Object.values(D.WEAPONS).filter(w => E.weaponProf(S, w) && !(S.masteries || []).includes(w.n)).map(w => ({ v: w.n, label: w.n + ' (' + w.mastery + ')' })), S));
    }
    return out + '</div></div>';
  };

  // ---------- Equipment ----------
  const itemList = (items) => items.length ? '<ul class="items">' + items.map(i => `<li>${i.q > 1 ? i.q + ' × ' : ''}${esc(i.n.startsWith('@') ? ({ '@tool': 'Your tool', '@instrument': 'A musical instrument', '@monktool': 'Your chosen tool or instrument', '@wgaming': 'A gaming set' }[i.n]) : i.n)}</li>`).join('') + '</ul>' : '';
  R.equipment = (S) => {
    const { cls, bg } = E.parts(S); if (!cls || !bg) return '<p>Pick a class and background first.</p>';
    if (!S.equipCls) S.equipCls = 'A'; if (!S.equipBg) S.equipBg = 'A';
    let out = H.guide('Pack your bag! Pick the gear your <b>class</b> and <b>background</b> give you. (No magic items: you might find some on the adventure!)', '🎒');
    out += head('From your class (' + cls.name + ')') + `<div class="opts">${cls.equip.map(o => `<button class="opt ${S.equipCls === o.id ? 'sel' : ''}" data-set="equipCls" data-v="${o.id}" aria-pressed="${S.equipCls === o.id}"><b>Option ${o.id}${o.label ? ': ' + esc(o.label) : o.items.length ? ': Starter kit' : ': Just gold'}</b>${itemList(o.items)}<small>${o.gp} gold pieces${o.note ? '. ' + esc(o.note) : ''}${!o.items.length ? ' (buy gear with the DM later)' : ''}</small></button>`).join('')}</div>`;
    out += head('From your background (' + bg.name + ')') + `<div class="opts"><button class="opt ${S.equipBg === 'A' ? 'sel' : ''}" data-set="equipBg" data-v="A"><b>Option A: Background kit</b>${itemList(bg.items)}<small>${bg.gp} gold pieces</small></button><button class="opt ${S.equipBg === 'B' ? 'sel' : ''}" data-set="equipBg" data-v="B"><b>Option B: Just gold</b><small>50 gold pieces</small></button></div>`;
    const o = cls.equip.find(x => x.id === S.equipCls) || cls.equip[0];
    out += '<div class="cols">';
    if (o.items.some(i => i.n === '@instrument')) { const mine = (S.toolPicks && S.toolPicks.cls) || []; const list = mine.filter(t => D.INSTRUMENTS.includes(t)); out += H.box('🎵 Which instrument do you carry?', H.one('equipTool', (list.length ? list : D.INSTRUMENTS).map(v => ({ v })), S)); }
    if (S.equipBg === 'A' && bg.items.some(i => i.n === '@wgaming')) out += H.box('🎲 Pick your gaming set', H.one('wayGaming', D.GAMING_SETS.map(v => ({ v })), S));
    out += '</div>';
    const eq = E.equipment(S); const packs = eq.items.filter(i => D.PACKS[i.n]);
    out += `<div class="box"><h3>🎒 Your bag</h3>${itemList(eq.items)}<p><b>Gold:</b> ${eq.gp} GP</p>${packs.map(p => `<p class="small"><b>${esc(p.n)} contains:</b> ${esc(D.PACKS[p.n])}</p>`).join('')}</div>`;
    return out;
  };

  // ---------- Details ----------
  R.details = (S) => {
    const { sp, cls } = E.parts(S); const st = S.story || {};
    const pics = [sp && ['species/' + sp.id, sp.name], cls && ['classes/' + cls.id, cls.name]].filter(Boolean);
    if (!S.portrait && pics.length) S.portrait = pics[0][0];
    const area = (k, label, ph) => `<label class="field"><b>${label}</b><textarea rows="2" data-input="story.${k}" placeholder="${esc(ph)}">${esc(st[k] || '')}</textarea></label>`;
    return `${H.guide('Almost done! Give your hero a <b>name</b> and a little story. Be creative!', '📜')}
    <label class="field"><b>Hero name</b><input type="text" maxlength="40" data-input="name" value="${esc(S.name || '')}" placeholder="Like Elara Moonwhisper or Thorn Ironfist" autocomplete="off"></label>
    ${H.box('🧭 Alignment: how does your hero act?', H.one('alignment', D.ALIGNMENTS.map(v => ({ v, desc: D.ALIGN_KID && D.ALIGN_KID[v] })), S))}
    ${pics.length ? H.box('🖼️ Pick a picture for your sheet', `<div class="cards small-cards">${pics.map(p => `<button class="card ${S.portrait === p[0] ? 'sel' : ''}" data-set="portrait" data-v="${p[0]}"><img src="img/${p[0]}.webp" alt="${esc(p[1])}"><div class="body"><h3>${esc(p[1])}</h3></div></button>`).join('')}</div>`) : ''}
    <div class="box"><h3>✍️ Your story (optional)</h3>
      ${area('look', 'What do you look like?', 'Silver hair, a green cloak, and a scar from a goblin fight...')}
      ${area('personality', 'What is your personality?', 'Brave, funny, and always hungry...')}
      ${area('why', 'Why are you adventuring?', 'To find my lost sister, or to become a legend...')}
    </div>`;
  };

  // ---------- extra events ----------
  const app = document.getElementById('app');
  app.addEventListener('click', (ev) => {
    const A = window.APP, S = A.S; if (!S) return;
    const t = ev.target.closest('[data-asi],[data-hfeat]'); if (!t || t.disabled) return;
    if (t.dataset.asi) { if (!S.asi || S.asi.id !== t.dataset.asi) S.asi = { id: t.dataset.asi, mode: '2' }; return A.rerender(); }
    if (t.dataset.hfeat) { S.feats = S.feats || {}; const k = t.dataset.hfeat; if (!S.feats[k] || S.feats[k].id !== t.dataset.v) S.feats[k] = { id: t.dataset.v }; return A.rerender(); }
  });
  // Magic Initiate list change clears its spells
  app.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-set]'); if (!t) return; const m = /^feats\.(\w+)\.list$/.exec(t.dataset.set); if (!m) return;
    const f = window.APP.S.feats[m[1]]; if (f && f.list !== t.dataset.v) { f.cantrips = []; delete f.spell; }
  }, true);
  // Update Next button live while typing the name
  app.addEventListener('input', (ev) => {
    const t = ev.target; if (t.dataset.input !== 'name') return; const S = window.APP.S;
    const was = t.dataset.ok === '1', ok = !!(S.name || '').trim(); t.dataset.ok = ok ? '1' : '0';
    if (was !== ok) { const pos = t.selectionStart; window.APP.rerender(); const n = app.querySelector('[data-input="name"]'); if (n) { n.dataset.ok = ok ? '1' : '0'; n.focus(); n.setSelectionRange(pos, pos); } }
  });
})(window.D, window.E, window.STEPS);
