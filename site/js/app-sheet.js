// Character sheet view, laid out like the D&D Beyond character sheet (ready to print).
window.SHEET = (function (D, E) {
  const esc = window.STEPS.esc; const sign = E.sign, mod = E.mod;
  const ab = (a) => D.ABIL_NAME[a];
  const H = window.STEPS.H;
  let tab = 'actions';

  function render(app, S) {
    const { sp, cls, sub, bg } = E.parts(S);
    if (!cls || !sp || !bg || !sub) { app.innerHTML = '<section class="parchment"><p>This hero isn\'t finished yet.</p><button class="btn" data-nav="goto:0">Keep building</button></section>'; return; }
    const all = E.validateAll(S); const errs = [].concat(...Object.keys(all).map(k => all[k].map(e => window.APP.STEP_INFO.find(s => s[0] === k)[1] + ': ' + e)));
    const sc = E.scores(S); const PB = D.PB || 2; const prof = E.profSkills(S); const exp = E.expertiseList(S); const saves = E.saveProfs(S);
    const F = S.feats || {}; const featIds = Object.values(F).map(f => f && f.id).filter(Boolean); const asi = S.asi || {}; const spc = S.sp || {};
    const has = (id) => featIds.includes(id) || asi.id === id;
    const skillMod = (s) => { const m = mod(sc[D.SKILLS[s]]); if (exp.includes(s)) return m + 2 * PB; if (prof.has(s)) return m + PB; if (cls.id === 'bard') return m + Math.floor(PB / 2); return m; };
    let speed = sp.speed; if (sp.id === 'elf' && spc.lineage === 'Wood Elf') speed = 35; speed += (cls.speedBonus || 0) + (asi.id === 'speedy' ? 10 : 0);
    const init = mod(sc.dex) + (has('alert') ? PB : 0) + (sub.initWis ? mod(sc.wis) : 0);
    const acv = E.ac(S); const hp = E.hp(S); const atk = E.attacks(S); const eq = E.equipment(S); const ci = E.casterInfo(S);
    const portrait = S.portrait || ('species/' + sp.id);
    const dark = spc.lineage === 'Drow' ? 120 : sp.dark;

    // Defenses (resistances from species)
    const res = [];
    if (sp.id === 'dwarf') res.push('Poison'); if (sp.id === 'aasimar') res.push('Necrotic', 'Radiant');
    if (sp.id === 'dragonborn' && spc.ancestry) { const o = (sp.choices[0].options.find(x => x.v === spc.ancestry) || {}).label || ''; const m = /\((\w+)\)/.exec(o); if (m) res.push(m[1]); }
    if (sp.id === 'tiefling' && spc.legacy) res.push({ Abyssal: 'Poison', Chthonic: 'Necrotic', Infernal: 'Fire' }[spc.legacy]);

    // Spells
    const rows = []; const addSp = (n, from) => { if (n && !rows.some(r => r[0] === n)) rows.push([n, from]); };
    E.alwaysSpells(S).forEach(n => addSp(n, sub.alwaysNote ? 'Always prepared, ' + sub.alwaysNote : 'Always prepared'));
    (S.cantrips || []).forEach(n => addSp(n, sub.caster ? sub.name : cls.name));
    (S.prepared || []).forEach(n => addSp(n, 'Prepared'));
    (S.fightCantrips || []).forEach(n => addSp(n, S.fighting === 'blessed' ? 'Blessed Warrior' : 'Druidic Warrior'));
    if (sp.spells) sp.spells(spc).forEach(x => addSp(x.n, x.note));
    (sub.spells || []).forEach(n => addSp(n, sub.name)); if (sub.forcedCantrip) addSp(sub.forcedCantrip, sub.name);
    Object.values(F).forEach(f => { if (f && f.id === 'magic-initiate') { (f.cantrips || []).forEach(n => addSp(n, 'Magic Initiate')); addSp(f.spell, 'Magic Initiate, free 1/Long Rest'); } });
    if (S.tome && (S.invocations || []).includes('Pact of the Tome')) { (S.tome.cantrips || []).forEach(n => addSp(n, 'Book of Shadows')); (S.tome.rituals || []).forEach(n => addSp(n, 'Book of Shadows, ritual')); }
    if ((S.invocations || []).includes('Pact of the Chain')) addSp('Find Familiar', 'Pact of the Chain');
    if (asi.id === 'fey-touched') { addSp('Misty Step', 'Fey Touched'); addSp(asi.spell, 'Fey Touched'); }
    if (asi.id === 'shadow-touched') { addSp('Invisibility', 'Shadow Touched'); addSp(asi.spell, 'Shadow Touched'); }
    if (asi.id === 'ritual-caster') (asi.rituals || []).forEach(n => addSp(n, 'Ritual Caster'));
    const byLvl = {}; rows.forEach(r => { const l = (E.SP[r[0]] || {}).l || 0; (byLvl[l] = byLvl[l] || []).push(r); });

    // Features
    const sect = (title, list) => list.length ? `<div class="ddb-fsec"><h4>${esc(title)}</h4>${list.map(f => `<div class="ddb-feat"><b>${esc(f[0])}</b>${f[2] ? ' <span class="ddb-src">' + esc(f[2]) + '</span>' : ''}<div>${esc(f[1])}</div></div>`).join('')}</div>` : '';
    const choiceFeats = [];
    if (S.fighting && D.FIGHTING_STYLES[S.fighting]) choiceFeats.push(['Fighting Style: ' + D.FIGHTING_STYLES[S.fighting][0], D.FIGHTING_STYLES[S.fighting][1]]);
    if (S.fighting === 'blessed' || S.fighting === 'druidic') choiceFeats.push([S.fighting === 'blessed' ? 'Blessed Warrior' : 'Druidic Warrior', 'Cantrips: ' + (S.fightCantrips || []).join(', ')]);
    (S.invocations || []).forEach(i => choiceFeats.push(['Invocation: ' + i, D.INVOCATIONS[i].d]));
    (S.metamagic || []).forEach(i => choiceFeats.push(['Metamagic: ' + i, D.METAMAGIC[i]]));
    (S.maneuvers || []).forEach(i => choiceFeats.push(['Maneuver: ' + i, D.MANEUVERS[i]]));
    (S.masteries || []).concat(asi.weapon ? [asi.weapon] : []).forEach(n => { const w = D.WEAPONS[n]; if (w) choiceFeats.push(['Weapon Mastery: ' + w.n + ' (' + w.mastery + ')', D.MASTERY[w.mastery]]); });
    if (S.beasts && S.beasts.length) choiceFeats.push(['Wild Shape forms', S.beasts.join(', ')]);
    const featList = Object.values(F).filter(f => f && f.id).map(f => [D.ORIGIN_FEATS[f.id].name, D.ORIGIN_FEATS[f.id].d, 'Origin feat']);
    if (asi.id === 'asi') featList.push(['Ability Score Improvement', asi.mode === '11' ? '+1 ' + ab(asi.a1) + ', +1 ' + ab(asi.a2) : '+2 ' + ab(asi.a1), 'Level 4']);
    else if (asi.id) featList.push([D.GENERAL_FEATS[asi.id].name, D.GENERAL_FEATS[asi.id].d + (asi.dmg ? ' (' + asi.dmg + ')' : '') + (asi.skill ? ' (' + asi.skill + ')' : ''), 'Level 4 feat']);
    const spTraits = sp.traits.map(t => [t[0], t[1]]);
    if (sp.choices) sp.choices.forEach(c => { const v = spc[c.key]; if (v) spTraits.push([c.label.replace(/^Pick your |^What /, '').replace(/^./, x => x.toUpperCase()), (c.options.find(o => o.v === v) || {}).label || ab(v) || v]); });

    // Proficiencies
    const tr = E.training(S);
    const weaponsTxt = { simple: 'Simple Weapons', martial: 'Simple Weapons, Martial Weapons', rogue: 'Simple Weapons, Martial Weapons with Finesse or Light', monk: 'Simple Weapons, Martial Weapons with Light' }[tr.weapons];
    const armorTxt = ['light', 'medium', 'heavy'].filter(a => tr.armor.has(a)).map(a => a[0].toUpperCase() + a.slice(1) + ' Armor').concat(tr.armor.has('shield') ? ['Shields'] : []).join(', ') || 'None';
    const T = S.toolPicks || {}; const tools = E.uniq([bg.tool || S.bgTool].concat(cls.tools || [], T.cls || [], T.sub || [], ...Object.values(F).map(f => (f && f.tools) || [])));
    const langs = E.uniq(['Common'].concat(cls.langs || [], S.langs || []));

    const range = (w) => { const p = w.props.join(' '); const m = /\((\d+)\/(\d+)\)/.exec(p); const reach = w.props.includes('Reach') ? '10 ft.' : '5 ft.';
      if (w.kind === 'ranged') return m ? m[1] + ' (' + m[2] + ')' : '-'; return m ? reach + ' / ' + m[1] + ' (' + m[2] + ')' : reach; };
    const ordinal = (l) => l === 0 ? 'Cantrip' : ['1st', '2nd'][l - 1] + ' Level';
    const box = (label, inner, cls2) => `<div class="ddb-box ${cls2 || ''}">${inner}<div class="ddb-lbl">${label}</div></div>`;
    const st = S.story || {};
    const tabs = [['actions', 'Actions'], rows.length ? ['spells', 'Spells'] : null, ['inventory', 'Inventory'], ['features', 'Features & Traits'], ['background', 'Background'], ['notes', 'Notes']].filter(Boolean);
    if (!tabs.some(t => t[0] === tab)) tab = 'actions';

    const panels = {
      actions: `<div class="ddb-ph">Actions <span>Attacks per Action: 1</span></div>
        <table class="ddb-table"><tr><th>Attack</th><th>Range</th><th>Hit / DC</th><th>Damage</th><th>Notes</th></tr>
        ${atk.map(a => { const w = D.WEAPONS[a.n]; return `<tr><td><b>${esc(a.n)}</b><div class="ddb-src">${w ? (w.kind === 'ranged' ? 'Ranged' : 'Melee') + ' Weapon' : 'Melee Attack'}${a.prof ? '' : ', not proficient'}</div></td><td>${w ? range(w) : '5 ft.'}</td><td><span class="ddb-pill">${a.hit}</span></td><td>${esc(a.dmg)}</td><td class="ddb-src">${esc([a.props, a.mastery ? 'Mastery: ' + a.mastery : ''].filter(Boolean).join(', '))}</td></tr>`; }).join('')}
        ${!atk.length ? '<tr><td colspan="5">Unarmed Strike: 1 + Strength modifier Bludgeoning. Use your spells!</td></tr>' : ''}</table>
        <div class="ddb-sub">Actions in Combat</div><p class="ddb-small">Attack, Dash, Disengage, Dodge, Help, Hide, Influence, Magic, Ready, Search, Study, Utilize</p>`,
      spells: ci || rows.length ? `${ci ? `<div class="ddb-spellhead">${box('Modifier', '<div class="ddb-v">' + sign(mod(sc[ci.ab])) + '</div>')}${box('Spell Attack', '<div class="ddb-v">' + sign(PB + mod(sc[ci.ab])) + '</div>')}${box('Save DC', '<div class="ddb-v">' + (8 + PB + mod(sc[ci.ab])) + '</div>')}<div class="ddb-small" style="align-self:center">${ab(ci.ab)} spellcasting${ci.pact ? '. Pact slots come back on a Short Rest.' : ''}</div></div>` : '<p class="ddb-small">These spells come from your species or feats and use the ability you picked for them.</p>'}
        ${Object.keys(byLvl).sort().map(l => { const slots = ci && +l > 0 ? ci.slots[l - 1] || 0 : 0;
          return `<div class="ddb-ph">${ordinal(+l)}${slots ? ' <span>' + '☐'.repeat(slots) + ' Slots</span>' : ''}</div><table class="ddb-table"><tr><th>Name</th><th>Time</th><th>Range</th><th>Duration</th></tr>
          ${byLvl[l].map(([n, from]) => { const s = E.SP[n] || {}; return `<tr><td><details><summary><b>${esc(n)}</b>${s.conc ? ' <span class="ddb-tag">C</span>' : ''}${s.rit ? ' <span class="ddb-tag">R</span>' : ''}<div class="ddb-src">${esc(from)}${s.s ? ' · ' + esc(s.s) : ''}</div></summary><div class="ddb-desc">${s.phb ? esc(s.x) : esc(s.x || '')}</div></details></td><td>${esc(s.t || '-')}</td><td>${esc(s.r || '-')}</td><td>${esc(s.d || '-')}</td></tr>`; }).join('')}</table>`; }).join('')}
        ${S.book && S.book.length ? '<div class="ddb-sub">Spellbook</div><p class="ddb-small">' + esc(E.uniq(S.book.concat(S.savant || [])).join(', ')) + '</p>' : ''}` : '',
      inventory: `<div class="ddb-ph">Equipment</div><table class="ddb-table"><tr><th>Name</th><th>Qty</th><th>From</th></tr>
        ${eq.items.map(i => `<tr><td><b>${esc(i.n)}</b>${D.PACKS[i.n] ? '<div class="ddb-src">' + esc(D.PACKS[i.n]) + '</div>' : ''}</td><td>${i.q}</td><td class="ddb-src">${esc(i.from)}</td></tr>`).join('')}</table>
        <div class="ddb-coins"><span class="coin gp">GP</span> <b>${eq.gp}</b> gold pieces</div><p class="ddb-small">Starting equipment from your class and background only. No magic items (party rule).</p>`,
      features: sect(cls.name + ' Features', cls.features.filter(f => f[0] <= 4).map(f => [f[1], f[2], 'Level ' + f[0]])) + sect(sub.name, sub.features || []) + sect(cls.name + ' Choices', choiceFeats) + sect(sp.name + ' Traits', spTraits) + sect('Feats', featList),
      background: `<div class="ddb-ph">${esc(bg.name)}</div><p>${esc(bg.blurb)}</p>
        <p class="ddb-small"><b>Skills:</b> ${esc(bg.skills.join(', '))}<br><b>Tool:</b> ${esc(bg.tool || S.bgTool || '')}<br><b>Origin feat:</b> ${esc(D.ORIGIN_FEATS[bg.feat.id].name)}${bg.feat.list ? ' (' + bg.feat.list + ')' : ''}<br><b>Ability bonuses:</b> ${S.bgBoost && S.bgBoost.mode === '111' ? bg.abil.map(a => '+1 ' + ab(a)).join(', ') : S.bgBoost ? '+2 ' + ab(S.bgBoost.p2) + ', +1 ' + ab(S.bgBoost.p1) : ''}</p>
        <div class="ddb-sub">Characteristics</div><p class="ddb-small"><b>Alignment:</b> ${esc(S.alignment || '')}<br><b>Size:</b> ${esc(spc.size || sp.size)}<br>${st.look ? '<b>Appearance:</b> ' + esc(st.look) + '<br>' : ''}${st.personality ? '<b>Personality:</b> ' + esc(st.personality) : ''}</p>`,
      notes: `<div class="ddb-ph">Notes</div>${st.why ? '<p><b>Why I adventure:</b> ' + esc(st.why) + '</p>' : '<p class="ddb-small">Add a story on the Details step!</p>'}
        <p class="ddb-small"><b>Ability scores:</b> ${S.method === 'point' ? 'Point Buy (27 points)' : 'Standard Array'}, plus background bonus${asi.id === 'asi' ? ' and level 4 Ability Score Improvement' : ''}.<br><b>Hit Dice:</b> 4d${cls.hitDie}</p>`
    };

    app.innerHTML = `<section class="ddb">
      <div class="ddb-check ${errs.length ? 'fail' : 'pass'} no-print-pass">${errs.length ? '⚠️ <div><b>Rules Check: not finished yet</b><ul>' + errs.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul></div>' : '✅ <div><b>Rules Check passed!</b> Level 4 Player\'s Handbook class, subclass, and species · ' + (S.method === 'point' ? 'Point Buy' : 'Standard Array') + ' · starting equipment only, no magic items.</div>'}</div>
      <header class="ddb-head"><img src="img/${esc(portrait)}.webp" alt="${esc(S.name || 'Hero')} portrait">
        <div><div class="ddb-name">${esc(S.name || 'Unnamed Hero')}</div><div class="ddb-meta">${esc(sp.name)}${spc.lineage ? ' (' + esc(spc.lineage) + ')' : spc.legacy ? ' (' + esc(spc.legacy) + ')' : ''} · ${esc(cls.name)} 4 · ${esc(sub.name)}</div><div class="ddb-meta">Level 4 · ${esc(bg.name)}</div></div></header>
      <div class="ddb-top">
        ${D.ABIL.map(a => `<div class="ddb-abil"><div class="ddb-lbl">${ab(a)}</div><div class="ddb-big">${sign(mod(sc[a]))}</div><div class="ddb-score">${sc[a]}</div></div>`).join('')}
        ${box('Proficiency Bonus', '<div class="ddb-big">+' + PB + '</div>', 'ddb-mid')}
        ${box('Walking Speed', '<div class="ddb-big">' + speed + '<small>ft.</small></div>', 'ddb-mid')}
        ${box('Heroic Inspiration', '<div class="ddb-big">☐</div>', 'ddb-mid')}
        <div class="ddb-box ddb-hp"><div class="ddb-hpgrid"><div><div class="ddb-lbl">Current</div><div class="ddb-big">${hp}</div></div><div class="slash">/</div><div><div class="ddb-lbl">Max</div><div class="ddb-big">${hp}</div></div><div><div class="ddb-lbl">Temp</div><div class="ddb-big muted">--</div></div></div><div class="ddb-lbl">Hit Points</div></div>
      </div>
      <div class="ddb-main">
        <div class="ddb-col">
          <div class="ddb-box"><div class="ddb-saves">${D.ABIL.map(a => `<div><span class="ddb-dot ${saves.has(a) ? 'on' : ''}"></span><span class="ddb-ab">${a.toUpperCase()}</span><span class="ddb-pill">${sign(mod(sc[a]) + (saves.has(a) ? PB : 0))}</span></div>`).join('')}</div><div class="ddb-lbl">Saving Throws</div></div>
          <div class="ddb-box"><div class="ddb-list">
            <div><span class="ddb-pill">${10 + skillMod('Perception')}</span> Passive Perception</div>
            <div><span class="ddb-pill">${10 + skillMod('Investigation')}</span> Passive Investigation</div>
            <div><span class="ddb-pill">${10 + skillMod('Insight')}</span> Passive Insight</div>
            ${dark ? '<div class="ddb-small">Darkvision ' + dark + ' ft.</div>' : ''}</div><div class="ddb-lbl">Senses</div></div>
          <div class="ddb-box ddb-profs"><div class="ddb-sub">Armor</div><p>${esc(armorTxt)}</p><div class="ddb-sub">Weapons</div><p>${esc(weaponsTxt)}</p><div class="ddb-sub">Tools</div><p>${esc(tools.join(', ') || 'None')}</p><div class="ddb-sub">Languages</div><p>${esc(langs.join(', '))}</p><div class="ddb-lbl">Proficiencies &amp; Training</div></div>
        </div>
        <div class="ddb-col">
          <div class="ddb-box"><table class="ddb-skills"><tr><th>Prof</th><th>Mod</th><th>Skill</th><th>Bonus</th></tr>
            ${D.ALL_SKILLS.map(s => `<tr><td><span class="ddb-dot ${exp.includes(s) ? 'ex' : prof.has(s) ? 'on' : ''}" title="${exp.includes(s) ? 'Expertise' : prof.has(s) ? 'Proficient' : ''}"></span></td><td class="ddb-ab">${D.SKILLS[s].toUpperCase()}</td><td>${esc(s)}</td><td><span class="ddb-pill">${sign(skillMod(s))}</span></td></tr>`).join('')}</table>
            <div class="ddb-small" style="padding:4px 6px"><span class="ddb-dot on"></span> Proficient <span class="ddb-dot ex"></span> Expertise${cls.id === 'bard' ? ' · Jack of All Trades included' : ''}</div><div class="ddb-lbl">Skills</div></div>
        </div>
        <div class="ddb-col ddb-wide">
          <div class="ddb-combat">
            ${box('Initiative', '<div class="ddb-big">' + sign(init) + '</div>')}
            <div class="ddb-box ddb-ac"><div class="ddb-lbl">Armor</div><div class="ddb-big">${acv.value}</div><div class="ddb-lbl">Class</div></div>
            <div class="ddb-box ddb-def"><div class="ddb-small"><b>Resistances:</b> ${res.length ? esc(res.join(', ')) : 'None'}</div><div class="ddb-small"><b>AC from:</b> ${esc(acv.how)}</div><div class="ddb-lbl">Defenses</div></div>
          </div>
          <div class="ddb-box ddb-tabs">
            <div class="ddb-tabbar no-print" role="tablist">${tabs.map(t => `<button role="tab" class="${t[0] === tab ? 'on' : ''}" aria-selected="${t[0] === tab}" data-ddbtab="${t[0]}">${t[1]}</button>`).join('')}</div>
            ${tabs.map(t => `<div class="ddb-panel ${t[0] === tab ? 'on' : ''}" data-panel="${t[0]}"><div class="ddb-print-title">${t[1]}</div>${panels[t[0]]}</div>`).join('')}
          </div>
        </div>
      </div>
      <div class="sheet-actions no-print">
        <button class="btn gold" data-print="1">🖨️ Print my hero</button>
        <button class="btn" data-nav="goto:0">✏️ Change something</button>
        <button class="btn ghost" data-act="new">➕ Make another hero</button>
        <p class="small" style="width:100%;text-align:center;margin:0">🖨️ Tip: to keep a copy, pick <b>Save as PDF</b> as the printer. Your hero also stays saved on this device.</p>
      </div>
    </section>`;
  }

  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-print]')) return window.print();
    const t = ev.target.closest('[data-ddbtab]'); if (!t) return;
    tab = t.dataset.ddbtab; const root = t.closest('.ddb-tabs');
    root.querySelectorAll('[data-ddbtab]').forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    root.querySelectorAll('.ddb-panel').forEach(p => p.classList.toggle('on', p.dataset.panel === tab));
  });
  window.addEventListener('beforeprint', () => document.querySelectorAll('.ddb details:not([open])').forEach(d => { d.open = true; d.dataset.autoOpen = '1'; }));
  window.addEventListener('afterprint', () => document.querySelectorAll('.ddb details[data-auto-open]').forEach(d => { d.open = false; delete d.dataset.autoOpen; }));
  return { render };
})(window.D, window.E);
