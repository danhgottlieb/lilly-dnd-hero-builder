// Character sheet view: the finished level 4 hero, ready to print.
window.SHEET = (function (D, E) {
  const esc = window.STEPS.esc; const sign = E.sign, mod = E.mod;
  const ab = (a) => D.ABIL_NAME[a];

  function render(app, S) {
    const { sp, cls, sub, bg } = E.parts(S);
    if (!cls || !sp || !bg) { app.innerHTML = '<section class="parchment"><p>This hero isn\'t finished yet.</p><button class="btn" data-nav="goto:0">Keep building</button></section>'; return; }
    const all = E.validateAll(S); const errs = [].concat(...Object.keys(all).map(k => all[k].map(e => window.APP.STEP_INFO.find(s => s[0] === k)[1] + ': ' + e)));
    const sc = E.scores(S); const PB = D.PB || 2; const prof = E.profSkills(S); const exp = E.expertiseList(S); const saves = E.saveProfs(S);
    const F = S.feats || {}; const featIds = Object.values(F).map(f => f && f.id).filter(Boolean); const asi = S.asi || {};
    const has = (id) => featIds.includes(id) || asi.id === id;
    const skillMod = (s) => { const m = mod(sc[D.SKILLS[s]]); if (exp.includes(s)) return m + 2 * PB; if (prof.has(s)) return m + PB; if (cls.id === 'bard') return m + Math.floor(PB / 2); return m; };
    let speed = sp.speed; if (sp.id === 'elf' && (S.sp || {}).lineage === 'Wood Elf') speed = 35; speed += (cls.speedBonus || 0) + (asi.id === 'speedy' ? 10 : 0);
    let init = mod(sc.dex) + (has('alert') ? PB : 0) + (sub && sub.initWis ? mod(sc.wis) : 0);
    const passive = 10 + skillMod('Perception');
    const acv = E.ac(S); const hp = E.hp(S); const atk = E.attacks(S); const eq = E.equipment(S); const ci = E.casterInfo(S);
    const portrait = S.portrait || ('species/' + sp.id);

    // Spells
    const spellRows = []; const addSp = (n, from) => { if (n && !spellRows.some(r => r[0] === n)) spellRows.push([n, from]); };
    E.alwaysSpells(S).forEach(n => addSp(n, 'Always prepared'));
    (S.cantrips || []).forEach(n => addSp(n, cls.name + (sub && sub.caster ? ' (' + sub.name + ')' : '')));
    (S.prepared || []).forEach(n => addSp(n, 'Prepared'));
    (S.fightCantrips || []).forEach(n => addSp(n, S.fighting === 'blessed' ? 'Blessed Warrior' : 'Druidic Warrior'));
    if (sp.spells) sp.spells(S.sp || {}).forEach(x => addSp(x.n, x.note));
    (sub.spells || []).forEach(n => addSp(n, sub.name)); if (sub.forcedCantrip) addSp(sub.forcedCantrip, sub.name);
    Object.values(F).forEach(f => { if (f && f.id === 'magic-initiate') { (f.cantrips || []).forEach(n => addSp(n, 'Magic Initiate (' + f.list + ')')); addSp(f.spell, 'Magic Initiate, free once per Long Rest'); } });
    if (S.tome && (S.invocations || []).includes('Pact of the Tome')) { (S.tome.cantrips || []).forEach(n => addSp(n, 'Book of Shadows')); (S.tome.rituals || []).forEach(n => addSp(n, 'Book of Shadows (ritual)')); }
    if ((S.invocations || []).includes('Pact of the Chain')) addSp('Find Familiar', 'Pact of the Chain');
    if (asi.id === 'fey-touched') { addSp('Misty Step', 'Fey Touched'); addSp(asi.spell, 'Fey Touched'); }
    if (asi.id === 'shadow-touched') { addSp('Invisibility', 'Shadow Touched'); addSp(asi.spell, 'Shadow Touched'); }
    if (asi.id === 'ritual-caster') (asi.rituals || []).forEach(n => addSp(n, 'Ritual Caster'));
    spellRows.sort((a, b) => ((E.SP[a[0]] || {}).l || 0) - ((E.SP[b[0]] || {}).l || 0) || a[0].localeCompare(b[0]));

    // Features
    const feats = [];
    sp.traits.forEach(t => feats.push([t[0], t[1], sp.name]));
    cls.features.filter(f => f[0] <= 4).forEach(f => feats.push([f[1], f[2], cls.name + ' ' + f[0]]));
    (sub.features || []).forEach(f => feats.push([f[0], f[1], sub.name]));
    Object.values(F).forEach(f => { if (f && f.id) feats.push([D.ORIGIN_FEATS[f.id].name, D.ORIGIN_FEATS[f.id].d, 'Feat']); });
    if (asi.id && asi.id !== 'asi') feats.push([D.GENERAL_FEATS[asi.id].name, D.GENERAL_FEATS[asi.id].d + (asi.dmg ? ' (' + asi.dmg + ')' : '') + (asi.weapon ? ' (' + asi.weapon + ')' : ''), 'Level 4 feat']);
    if (S.fighting && D.FIGHTING_STYLES[S.fighting]) feats.push([D.FIGHTING_STYLES[S.fighting][0], D.FIGHTING_STYLES[S.fighting][1], 'Fighting Style']);
    (S.invocations || []).forEach(i => feats.push([i, D.INVOCATIONS[i].d, 'Invocation']));
    (S.metamagic || []).forEach(i => feats.push([i, D.METAMAGIC[i], 'Metamagic']));
    (S.maneuvers || []).forEach(i => feats.push([i, D.MANEUVERS[i], 'Maneuver']));
    (S.masteries || []).concat(asi.weapon ? [asi.weapon] : []).forEach(n => { const w = D.WEAPONS[n]; if (w) feats.push([w.n + ' mastery: ' + w.mastery, D.MASTERY[w.mastery], 'Weapon Mastery']); });
    if (S.beasts && S.beasts.length) feats.push(['Wild Shape forms', S.beasts.join(', '), 'Druid']);
    if (sp.choices) sp.choices.forEach(c => { const v = (S.sp || {})[c.key]; if (v && c.key !== 'spellAbility') feats.push([c.label.replace(/^Pick your |^What /, '').replace(/^./, x => x.toUpperCase()), (c.options.find(o => o.v === v) || {}).label || v, sp.name]); });

    // Proficiencies
    const tr = E.training(S);
    const weaponsTxt = { simple: 'Simple weapons', martial: 'Simple and Martial weapons', rogue: 'Simple weapons, Martial weapons with Finesse or Light', monk: 'Simple weapons, Martial weapons with Light' }[tr.weapons];
    const armorTxt = ['light', 'medium', 'heavy'].filter(a => tr.armor.has(a)).map(a => a[0].toUpperCase() + a.slice(1)).join(', ') + (tr.armor.has('shield') ? (tr.armor.size > 1 ? ' armor, Shields' : 'Shields') : (tr.armor.size ? ' armor' : '')) || 'None';
    const T = S.toolPicks || {}; const tools = E.uniq([bg.tool || S.bgTool].concat(cls.tools || [], T.cls || [], T.sub || [], ...Object.values(F).map(f => (f && f.tools) || [])));
    const langs = E.uniq(['Common'].concat(cls.langs || [], S.langs || []));

    const stat = (v, l) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`;
    const dot = (s) => exp.includes(s) ? '<span class="dot ex" title="Expertise"></span>' : prof.has(s) ? '<span class="dot on" title="Proficient"></span>' : '<span class="dot"></span>';
    const st = S.story || {};

    app.innerHTML = `<section class="parchment sheet">
      <div class="top"><img class="portrait" src="img/${esc(portrait)}.webp" alt="${esc(S.name || 'Hero')} portrait">
        <div><h1>${esc(S.name || 'Unnamed Hero')}</h1>
          <div class="sub">Level 4 ${esc(sp.name)}${(S.sp || {}).lineage ? ' (' + esc(S.sp.lineage) + ')' : ''} ${esc(cls.name)} · ${esc(sub.name)}</div>
          <div class="small">${esc(bg.name)} background · ${esc(S.alignment || '')} · Proficiency Bonus +${PB}</div></div></div>
      <div class="rulecheck ${errs.length ? 'fail' : 'pass'}">${errs.length ? '⚠️ <div><b>Rules Check: not finished yet</b><ul class="small">' + errs.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>' : '✅ <div><b>Rules Check passed!</b><br><span class="small">Level 4, Player\'s Handbook class, subclass, and species, ' + (S.method === 'point' ? 'Point Buy' : 'Standard Array') + ' scores, and only starting equipment. Ready to play!</span></div>'}</div>
      <div class="stats">${stat(acv.value, 'Armor Class')}${stat(hp, 'Hit Points')}${stat(speed + ' ft', 'Speed')}${stat(sign(init), 'Initiative')}${stat('+' + PB, 'Proficiency')}${stat(passive, 'Passive Perception')}${stat('4d' + cls.hitDie, 'Hit Dice')}</div>
      <p class="small" style="text-align:center">AC from: ${esc(acv.how)}${sp.dark || (sp.id === 'elf' && (S.sp || {}).lineage === 'Drow') ? ' · Darkvision ' + ((S.sp || {}).lineage === 'Drow' ? 120 : sp.dark) + ' ft' : ''}</p>
      <div class="abils">${D.ABIL.map(a => `<div class="stat"><div class="l">${ab(a)}</div><div class="v">${sign(mod(sc[a]))}</div><div class="m">Score ${sc[a]}</div><div class="m">${saves.has(a) ? '<span class="dot on"></span>' : '<span class="dot"></span>'}Save ${sign(mod(sc[a]) + (saves.has(a) ? PB : 0))}</div></div>`).join('')}</div>
      <div class="grid2">
        <div class="box"><h3>🎯 Skills</h3><table>${D.ALL_SKILLS.map(s => `<tr><td>${dot(s)}${esc(s)} <span class="small muted">(${ab(D.SKILLS[s]).slice(0, 3)})</span></td><td><b>${sign(skillMod(s))}</b></td></tr>`).join('')}</table>
          <p class="small"><span class="dot on"></span>Proficient <span class="dot ex"></span>Expertise${cls.id === 'bard' ? ' · Jack of All Trades adds +1 to the rest' : ''}</p></div>
        <div>
          <div class="box"><h3>⚔️ Attacks</h3>${atk.length ? `<table><tr><th>Weapon</th><th>To hit</th><th>Damage</th></tr>${atk.map(a => `<tr><td>${esc(a.n)}${a.mastery ? ' <span class="badge">' + esc(a.mastery) + '</span>' : ''}${a.prof ? '' : ' <span class="small">(not proficient)</span>'}<br><span class="small muted">${esc(a.props)}</span></td><td><b>${a.hit}</b></td><td>${esc(a.dmg)}</td></tr>`).join('')}</table>` : '<p class="small">No weapons. Use your spells!</p>'}</div>
          <div class="box" style="margin-top:14px"><h3>🧰 Proficiencies</h3><p class="small"><b>Armor:</b> ${esc(armorTxt)}<br><b>Weapons:</b> ${esc(weaponsTxt)}<br><b>Tools:</b> ${esc(tools.join(', ') || 'None')}<br><b>Languages:</b> ${esc(langs.join(', '))}</p></div>
        </div>
      </div>
      ${spellRows.length ? `<div class="box" style="margin-top:14px"><h3>🔮 Spells</h3>${ci ? `<p class="small"><b>Spellcasting ability:</b> ${ab(ci.ab)} · <b>Spell save DC:</b> ${8 + PB + mod(sc[ci.ab])} · <b>Spell attack:</b> ${sign(PB + mod(sc[ci.ab]))} · <b>Spell slots:</b> ${ci.slots.map((n, i) => n ? n + ' × level ' + (i + 1) : '').filter(Boolean).join(', ')}${ci.pact ? ' (back on a Short Rest)' : ''}</p>` : '<p class="small">Spells from your species or feats. Each one uses the ability you picked for it.</p>'}
        ${spellRows.map(([n, from]) => { const s = E.SP[n]; return s ? `<div class="spell"><div class="row"><span class="name">${esc(n)}</span><span class="tag">${esc(window.STEPS.H.spellMeta(s))} · ${esc(from)}</span></div><details><summary>What does it do?</summary>${window.STEPS.H.spellBody(s)}</details></div>` : `<div class="spell"><div class="row"><span class="name">${esc(n)}</span><span class="tag">${esc(from)}</span></div></div>`; }).join('')}
        ${S.book && S.book.length ? '<p class="small"><b>Spellbook:</b> ' + esc(E.uniq(S.book.concat(S.savant || [])).join(', ')) + '</p>' : ''}</div>` : ''}
      <div class="box" style="margin-top:14px"><h3>🌟 Features and Traits</h3>${feats.map(f => `<p class="feat"><b>${esc(f[0])}</b> <span class="small muted">(${esc(f[2])})</span>: ${esc(f[1])}</p>`).join('')}</div>
      <div class="grid2">
        <div class="box"><h3>🎒 Equipment</h3><ul class="items">${eq.items.map(i => `<li>${i.q > 1 ? i.q + ' × ' : ''}${esc(i.n)}${D.PACKS[i.n] ? '<br><span class="small muted">' + esc(D.PACKS[i.n]) + '</span>' : ''}</li>`).join('')}</ul><p><b>Gold:</b> ${eq.gp} GP</p><p class="small">No magic items (party rule).</p></div>
        <div class="box"><h3>📜 Story</h3>${['look', 'personality', 'why'].some(k => st[k]) ? `${st.look ? '<p><b>Looks:</b> ' + esc(st.look) + '</p>' : ''}${st.personality ? '<p><b>Personality:</b> ' + esc(st.personality) + '</p>' : ''}${st.why ? '<p><b>Why I adventure:</b> ' + esc(st.why) + '</p>' : ''}` : '<p class="small">No story yet. You can add one on the Details step!</p>'}
          <p class="small"><b>Ability scores:</b> ${S.method === 'point' ? 'Point Buy' : 'Standard Array'}, plus background bonus${asi.id === 'asi' ? ' and level 4 Ability Score Improvement' : ''}.</p></div>
      </div>
      <div class="sheet-actions no-print">
        <button class="btn gold" data-print="1">🖨️ Print my hero</button>
        <button class="btn" data-nav="goto:0">✏️ Change something</button>
        <button class="btn ghost" data-act="new">➕ Make another hero</button>
      </div>
    </section>`;
  }

  document.addEventListener('click', (ev) => { if (ev.target.closest('[data-print]')) window.print(); });
  return { render };
})(window.D, window.E);
