// Builder step screens (part 1): framework + Species, Class, Subclass, Background, Abilities, Skills.
window.STEPS = (function (D, E) {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (o, p) => p.split('.').reduce((a, k) => a == null ? undefined : a[k], o);
  const set = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
  const R = {};
  const src = (x) => x === 'PHB' ? '<span class="badge" title="From the 2024 Player\'s Handbook, summarized in our own words">Handbook</span>' : '<span class="badge good" title="Official free rules (SRD 5.2.1)">Free Rules</span>';
  const H = {};

  // Generic widgets
  H.chips = (path, items, max, S, opts) => {
    opts = opts || {}; const cur = get(S, path) || [];
    return `<div class="chips">${items.map(it => { const v = typeof it === 'string' ? it : it.v, label = typeof it === 'string' ? it : it.label; const sel = cur.includes(v); const dis = !sel && opts.disabled && opts.disabled(v);
      return `<button class="chip ${sel ? 'sel' : ''}" data-toggle="${esc(path)}" data-v="${esc(v)}" data-max="${max}" ${dis ? 'disabled title="' + esc(dis === true ? 'Already have it' : dis) + '"' : ''} aria-pressed="${sel}">${esc(label)}</button>`; }).join('')}</div>`;
  };
  H.one = (path, options, S) => {
    const cur = get(S, path);
    return `<div class="opts">${options.map(o => `<button class="opt ${cur === o.v ? 'sel' : ''}" data-set="${esc(path)}" data-v="${esc(o.v)}" aria-pressed="${cur === o.v}"><b>${esc(o.label || o.v)}</b>${o.desc ? '<small>' + esc(o.desc) + '</small>' : ''}</button>`).join('')}</div>`;
  };
  H.count = (n, max) => `<span class="count ${n === max ? 'ok' : ''}">${n} / ${max}</span>`;
  H.box = (title, inner, n, max) => `<div class="box"><h3>${title}${max != null ? H.count(n, max) : ''}</h3>${inner}</div>`;
  H.choiceBoxes = (defs, base, S) => (defs || []).map(c => H.box(esc(c.label), (c.help ? '<p class="small">' + esc(c.help) + '</p>' : '') + H.one(base + '.' + c.key, c.options, S))).join('');
  H.spellMeta = (s) => s.phb ? 'Handbook spell' : [s.l === 0 ? 'Cantrip' : 'Level ' + s.l, s.s, s.conc ? 'Concentration' : '', s.rit ? 'Ritual' : ''].filter(Boolean).join(' · ');
  H.spellBody = (s) => s.phb ? esc(s.x) : `<b>Casting time:</b> ${esc(s.t)} · <b>Range:</b> ${esc(s.r)} · <b>Duration:</b> ${esc(s.d)}<br>${esc(s.x)}`;
  H.spells = (path, names, max, S, opts) => {
    opts = opts || {}; const cur = get(S, path) || []; const byL = {};
    names.forEach(n => { const s = E.SP[n]; if (s) (byL[s.l] = byL[s.l] || []).push(s); });
    return Object.keys(byL).sort().map(l => `<h4 style="margin:8px 0 2px">${l === '0' ? 'Cantrips (use any time!)' : 'Level ' + l + ' spells'}</h4>` + byL[l].map(s => {
      const sel = cur.includes(s.n), dis = !sel && opts.disabled && opts.disabled(s.n);
      return `<div class="spell ${sel ? 'sel' : ''}"><div class="row"><button class="pick" data-toggle="${esc(path)}" data-v="${esc(s.n)}" data-max="${max}" ${dis ? 'disabled title="' + esc(dis) + '"' : ''} aria-pressed="${sel}">${sel ? '✓ Picked' : 'Pick'}</button><span class="name">${esc(s.n)}</span><span class="tag">${esc(H.spellMeta(s))}</span></div><details><summary>What does it do?</summary>${H.spellBody(s)}</details></div>`;
    }).join('')).join('');
  };
  H.spellRead = (names, note) => names.map(n => { const s = E.SP[n]; return s ? `<div class="spell"><div class="row"><span class="name">✨ ${esc(n)}</span><span class="tag">${esc(H.spellMeta(s))}</span></div><details><summary>What does it do?</summary>${H.spellBody(s)}</details></div>` : ''; }).join('') + (note ? '<p class="small">' + esc(note) + '</p>' : '');
  H.guide = (text, icon) => `<div class="guide"><span class="icon">${icon || '🧙'}</span><div>${text}</div></div>`;

  // Clearing later choices when an earlier big choice changes
  const RESET = {
    species: ['sp', 'skillPicks.human', 'skillPicks.keen', 'feats.human'],
    cls: ['sub', 'cc', 'skillPicks', 'expertise', 'scholar', 'langs', 'toolPicks', 'cantrips', 'prepared', 'book', 'savant', 'invocations', 'tome', 'metamagic', 'maneuvers', 'beasts', 'masteries', 'fighting', 'fightCantrips', 'equipCls', 'equipTool', 'asi', 'base', 'bgBoost'],
    sub: ['skillPicks.sub', 'skillPicks.lore', 'toolPicks.sub', 'savant', 'maneuvers', 'cantrips', 'prepared', 'book', 'cc.land', 'cc.prey', 'cc.beast'],
    bg: ['bgTool', 'bgBoost', 'feats.bg', 'asi', 'wayGaming']
  };
  function clear(S, p) { const ks = p.split('.'); let a = S; for (let i = 0; i < ks.length - 1; i++) { a = a[ks[i]]; if (!a) return; } delete a[ks[ks.length - 1]]; }
  function setVal(S, path, v) { const old = get(S, path); set(S, path, v); if (old !== v && RESET[path]) RESET[path].forEach(p => clear(S, p)); }

  // ---------- Step renderers ----------
  R.species = (S) => {
    const { sp, cls } = E.parts(S);
    return `${H.guide('Your <b>species</b> is what kind of person your hero is. Each one has special powers. Tap a picture to learn more!', '🧝')}
    <div class="cards">${D.SPECIES.map(s => `<button class="card ${S.species === s.id ? 'sel' : ''}" data-set="species" data-v="${s.id}"><img src="img/species/${s.id}.webp" alt="${esc(s.name)} portrait" loading="lazy"><div class="body"><h3>${s.name}</h3><p>${esc(s.blurb)}</p>${src(s.src)}</div></button>`).join('')}</div>
    ${sp ? `<div class="detail"><h2>${sp.name} powers</h2><p class="small">Size: ${sp.size} · Speed: ${sp.speed} feet${sp.dark ? ' · Darkvision ' + sp.dark + ' ft' : ''}</p>
      ${sp.traits.map(t => `<p class="trait"><b>${esc(t[0])}.</b> ${esc(t[1])}</p>`).join('')}
      <div class="cols">${H.choiceBoxes(sp.choices, 'sp', S)}</div>
      ${sp.choices && sp.choices.some(c => c.key === 'spellAbility') && cls && (cls.caster) ? '<p class="small">💡 Tip: your class uses <b>' + D.ABIL_NAME[cls.caster.ab] + '</b> for magic, so pick that!</p>' : ''}</div>` : ''}`;
  };

  R['class'] = (S) => {
    const { cls } = E.parts(S);
    return `${H.guide('Your <b>class</b> is your hero\'s job: how they fight, help, and solve problems. <b>Easy</b> ones are great for first-timers!', '⚔️')}
    <div class="cards">${D.CLASSES.map(c => `<button class="card ${S.cls === c.id ? 'sel' : ''}" data-set="cls" data-v="${c.id}"><img src="img/classes/${c.id}.webp" alt="${c.name} portrait" loading="lazy"><div class="body"><h3>${c.name}</h3><p>${esc(c.blurb)}</p><span class="badge ${c.difficulty === 'Easy' ? 'good' : c.difficulty === 'Harder' ? 'warn' : ''}">${c.difficulty}</span><span class="badge">${(c.caster ? '✨ Magic' : '🗡️ Weapons')}</span></div></button>`).join('')}</div>
    ${cls ? `<div class="detail"><h2>What a level 4 ${cls.name} can do</h2><p class="small">Most important ability: <b>${cls.primary}</b> · Hit Die: d${cls.hitDie}</p>
      ${cls.features.map(f => `<p class="trait"><b>${esc(f[1])}</b> <span class="small">(level ${f[0]})</span>: ${esc(f[2])}</p>`).join('')}
      <div class="cols">${H.choiceBoxes(cls.choices, 'cc', S)}</div></div>` : ''}`;
  };

  R.subclass = (S) => {
    const { cls, sub } = E.parts(S); if (!cls) return '<p>Pick a class first.</p>';
    return `${H.guide('At level 3 every ' + cls.name + ' picks a <b>subclass</b>: a special path that makes your hero unique. Since you start at level 4, you get to pick one now!', '🌟')}
    <div class="cards">${cls.subclasses.map(s => `<button class="card textcard ${S.sub === s.id ? 'sel' : ''}" data-set="sub" data-v="${s.id}"><h3>${s.name}</h3><p>${esc(s.blurb)}</p>${src(s.src)}</button>`).join('')}</div>
    ${sub ? `<div class="detail"><h2>${sub.name}</h2>${sub.features.map(f => `<p class="trait"><b>${esc(f[0])}.</b> ${esc(f[1])}</p>`).join('')}
      ${(sub.always || []).length ? '<h3 style="font-family:var(--head);color:var(--purple)">Spells you always have' + (sub.alwaysNote ? ' (' + esc(sub.alwaysNote) + ')' : '') + '</h3>' + H.spellRead(sub.always) : ''}
      <div class="cols">${H.choiceBoxes(sub.choices, 'cc', S)}</div></div>` : ''}`;
  };

  R.background = (S) => {
    const { bg } = E.parts(S);
    return `${H.guide('Your <b>background</b> is what your hero did before adventuring. It gives you skills, a special talent (a feat), and some gear.', '🏡')}
    <div class="cards">${D.BACKGROUNDS.map(b => `<button class="card textcard ${S.bg === b.id ? 'sel' : ''}" data-set="bg" data-v="${b.id}"><h3>${b.name}</h3><p>${esc(b.blurb)}</p><p class="small"><b>Skills:</b> ${b.skills.join(', ')}<br><b>Talent:</b> ${D.ORIGIN_FEATS[b.feat.id].name}${b.feat.list ? ' (' + b.feat.list + ')' : ''}<br><b>Boosts:</b> ${b.abil.map(a => D.ABIL_NAME[a]).join(', ')}</p>${src(b.src)}</button>`).join('')}</div>
    ${bg ? `<div class="detail"><h2>${bg.name}</h2><p class="trait"><b>Talent: ${D.ORIGIN_FEATS[bg.feat.id].name}.</b> ${esc(D.ORIGIN_FEATS[bg.feat.id].d)}</p>
      <p class="trait"><b>Tool.</b> ${bg.tool ? esc(bg.tool) : 'Your choice (below)'}</p>
      ${bg.toolChoice ? `<div class="cols">${H.box('Pick your ' + (bg.toolChoice === 'artisan' ? "Artisan's Tools" : bg.toolChoice === 'instrument' ? 'Musical Instrument' : 'Gaming Set'), H.one('bgTool', window.AUTO.listFor(bg.toolChoice).map(v => ({ v })), S))}</div>` : ''}</div>` : ''}`;
  };

  R.abilities = (S) => {
    const { cls, bg } = E.parts(S); const base = E.baseScores(S); const pre = E.preBoostScores(S); const bb = S.bgBoost || {};
    const used = Object.values(S.base || {});
    const spent = D.ABIL.reduce((t, a) => t + (D.POINT_COST[base[a]] || 0), 0);
    const arr = S.method !== 'point';
    const cell = (a) => arr
      ? `<select aria-label="${D.ABIL_NAME[a]} score" data-sel="base.${a}" data-num="1"><option value="">Pick…</option>${D.STANDARD_ARRAY.map(v => `<option value="${v}" ${S.base && S.base[a] === v ? 'selected' : ''}>${v}${S.base && S.base[a] !== v && used.filter(x => x === v).length ? ' (used)' : ''}</option>`).join('')}</select>`
      : `<div class="stepper"><button data-pb="${a}:-1" aria-label="Lower ${D.ABIL_NAME[a]}">−</button><span class="score">${base[a]}</span><button data-pb="${a}:1" aria-label="Raise ${D.ABIL_NAME[a]}">+</button></div>`;
    return `${H.guide('Every hero has six <b>ability scores</b>. Bigger is better! Put your highest numbers in the abilities your class needs most' + (cls ? ' (<b>' + cls.primary + '</b> for a ' + cls.name + ')' : '') + '.', '🎲')}
    <div class="step-head"><div class="toggle" role="group" aria-label="Method"><button class="${arr ? 'on' : ''}" data-method="array">Standard Array</button><button class="${!arr ? 'on' : ''}" data-method="point">Point Buy</button></div>
      <span class="spacer"></span>${cls ? '<button class="btn small gold" data-recommend="1">✨ Use the best setup for a ' + cls.name + '</button>' : ''}</div>
    <p class="small">${arr ? 'Standard Array: use each of <b>15, 14, 13, 12, 10, 8</b> once.' : 'Point Buy: every score starts at 8. You have <b>' + (27 - spent) + '</b> of 27 points left. Scores go from 8 to 15.'}</p>
    <div class="abil-grid">${D.ABIL.map(a => `<div class="abil"><h4>${D.ABIL_NAME[a]}</h4><small>${D.ABIL_KID[a]}</small>${cell(a)}</div>`).join('')}</div>
    ${bg ? `<div class="box" style="margin-top:16px"><h3>Background bonus (${bg.name})</h3><p class="small">Your background lets you add <b>+2 to one and +1 to another</b>, or <b>+1 to all three</b> of: ${bg.abil.map(a => D.ABIL_NAME[a]).join(', ')}.</p>
      <div class="toggle"><button class="${bb.mode !== '111' ? 'on' : ''}" data-set="bgBoost.mode" data-v="21">+2 and +1</button><button class="${bb.mode === '111' ? 'on' : ''}" data-set="bgBoost.mode" data-v="111">+1 / +1 / +1</button></div>
      ${bb.mode !== '111' ? `<div class="cols" style="margin-top:10px"><div><b>+2 goes to:</b>${H.one('bgBoost.p2', bg.abil.map(v => ({ v, label: D.ABIL_NAME[v] })), S)}</div><div><b>+1 goes to:</b>${H.one('bgBoost.p1', bg.abil.filter(v => v !== bb.p2).map(v => ({ v, label: D.ABIL_NAME[v] })), S)}</div></div>` : ''}</div>` : ''}
    <h3 style="font-family:var(--head);color:var(--purple)">Your scores so far</h3>
    <div class="abil-grid">${D.ABIL.map(a => `<div class="abil"><h4>${D.ABIL_NAME[a]}</h4><div class="score">${pre[a]}</div><span class="mod">${E.sign(E.mod(pre[a]))}</span></div>`).join('')}</div>
    <p class="small">The number in the purple bubble is your <b>modifier</b>: what you add to dice rolls. You get one more boost at level 4 later!</p>`;
  };

  R.skills = (S) => {
    const { cls, sp, sub, bg } = E.parts(S); if (!cls) return '<p>Pick a class first.</p>';
    const P = S.skillPicks || {};
    const others = (key) => { const t = Object.assign({}, S, { skillPicks: Object.assign({}, P, { [key]: [] }) }); return E.profSkills(t); };
    const dis = (key) => { const o = others(key); return (v) => o.has(v) ? 'You already have this skill' : ''; };
    const fixed = []; if (bg) fixed.push(...bg.skills.map(s => [s, bg.name])); if (sub && sub.fixedSkills) fixed.push(...sub.fixedSkills.map(s => [s, sub.name]));
    const fromList = (f) => f === 'any' ? D.ALL_SKILLS : f;
    const skillLabel = (s) => ({ v: s, label: s + ' (' + D.ABIL_NAME[D.SKILLS[s]].slice(0, 3) + ')' });
    const prof = [...E.profSkills(S)];
    const nl = 2 + (cls.extraLangs || 0);
    let out = H.guide('<b>Skills</b> are things your hero is trained in, like sneaking or noticing clues. You add +2 to rolls with them.', '🎯');
    out += `<p><b>You already know:</b> ${fixed.map(f => esc(f[0]) + ' <span class="small">(' + esc(f[1]) + ')</span>').join(', ') || 'none yet'}</p><div class="cols">`;
    if (sp && sp.keenSkill) out += H.box('Elf Keen Senses: pick 1', H.chips('skillPicks.keen', sp.keenSkill.map(skillLabel), 1, S, { disabled: dis('keen') }), (P.keen || []).length, 1);
    out += H.box(cls.name + ' skills: pick ' + cls.skills.n, H.chips('skillPicks.cls', fromList(cls.skills.from).map(skillLabel), cls.skills.n, S, { disabled: dis('cls') }), (P.cls || []).length, cls.skills.n);
    if (cls.extraSkill) out += H.box(cls.extraSkill.label, H.chips('skillPicks.primal', cls.extraSkill.from.map(skillLabel), 1, S, { disabled: dis('primal') }), (P.primal || []).length, 1);
    if (sp && sp.extraSkill) out += H.box('Human Skillful: pick any 1 skill', H.chips('skillPicks.human', D.ALL_SKILLS.map(skillLabel), 1, S, { disabled: dis('human') }), (P.human || []).length, 1);
    if (sub && sub.extraSkill) out += H.box(sub.extraSkill.label, H.chips('skillPicks.sub', sub.extraSkill.from.map(skillLabel), 1, S, { disabled: dis('sub') }), (P.sub || []).length, 1);
    if (sub && sub.bonusSkills) out += H.box('College of Lore: pick 3 more skills', H.chips('skillPicks.lore', D.ALL_SKILLS.map(skillLabel), 3, S, { disabled: dis('lore') }), (P.lore || []).length, 3);
    if (cls.expertise) out += H.box('⭐ Expertise: pick ' + cls.expertise + ' (double bonus!)', '<p class="small">Pick from skills you already know. Your bonus becomes +4 instead of +2.</p>' + H.chips('expertise', prof, cls.expertise, S, { disabled: (v) => S.scholar === v ? 'Already Expertise' : '' }), (S.expertise || []).length, cls.expertise);
    if (cls.scholar) out += H.box('⭐ Scholar: pick 1 study skill for Expertise', H.one('scholar', cls.scholar.filter(s => prof.includes(s)).map(v => ({ v })), S) + (cls.scholar.some(s => prof.includes(s)) ? '' : '<p class="small">Pick Arcana, History, Investigation, Medicine, Nature, or Religion as a skill first.</p>'));
    out += H.box('🗣️ Languages: pick ' + nl, '<p class="small">Everyone knows <b>Common</b>' + (cls.langs ? ' and <b>' + cls.langs.join(', ') + '</b>' : '') + '. ' + (cls.extraLangs ? 'At least 2 must be standard languages; the rest can be rare ones.' : 'Pick 2 standard languages.') + '</p>' + H.chips('langs', D.STANDARD_LANGS.concat(cls.extraLangs ? D.RARE_LANGS : []), nl, S), (S.langs || []).length, nl);
    if (cls.toolPick) out += H.box('🛠️ ' + cls.toolPick.label, H.chips('toolPicks.cls', window.AUTO.listFor(cls.toolPick.from), cls.toolPick.count, S), ((S.toolPicks || {}).cls || []).length, cls.toolPick.count);
    if (sub && sub.toolPick) out += H.box('🛠️ ' + sub.toolPick.label, H.chips('toolPicks.sub', window.AUTO.listFor(sub.toolPick.from), sub.toolPick.count, S), ((S.toolPicks || {}).sub || []).length, sub.toolPick.count);
    return out + '</div>';
  };

  // ---------- frame ----------
  function render(app, S, step) {
    const info = window.APP.STEP_INFO; const key = info[step][0];
    const all = E.validateAll(S); const errs = all[key];
    const ready = Object.values(all).every(errors => !errors.length);
    const finalStep = step === info.length - 1;
    const controls = () => `
      <button class="btn ghost" data-nav="back" ${step === 0 ? 'disabled' : ''}>← Back</button>
      <button class="btn gold" data-nav="auto" title="Fill in missing choices on this page">🪄 Fill this page for me</button>
      ${ready || finalStep ? `<button class="btn" data-nav="sheet" ${ready ? '' : 'disabled'}>📄 View and Print Character Sheet →</button>` : `<button class="btn" data-nav="next" ${errs.length ? 'disabled' : ''}>Next: ${esc(info[step + 1][1])} →</button>`}`;
    app.innerHTML = `<nav class="progress no-print" aria-label="Steps">${info.map((s, i) => `<button class="${i === step ? 'cur' : ''} ${!all[s[0]].length ? 'done' : ''}" data-nav="goto:${i}" ${i === step ? 'aria-current="step"' : ''}><span class="n">${!all[s[0]].length && i !== step ? '✓' : i + 1}</span>${s[1]}</button>`).join('')}</nav>
    <section class="parchment">
      <div class="step-head"><h1>${info[step][1]}</h1><span class="spacer"></span><span class="small">Step ${step + 1} of ${info.length}: ${info[step][2]}<br>${window.APP.saveOk ? '<span title="Saved in this browser on this device. Find it later under My Heroes.">💾 Saved on this device</span>' : '<span style="color:var(--red)">⚠️ Not saving in this browser: finish and print!</span>'}</span></div>
      ${ready ? `<div class="completion no-print"><h2>Your hero is ready! One last step: get your character sheet.</h2><p>You need this sheet to play at the party. Open it, then print it or save it as a PDF to bring along.</p><button class="btn" data-nav="sheet">📄 View and Print Character Sheet →</button></div>` : ''}
      ${(R[key] || (() => ''))(S)}
      <div class="todo ${errs.length ? '' : 'ok'}" aria-live="polite">${errs.length ? '<h3>📝 Still to do on this page</h3><ul>' + errs.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>' : '<h3>✅ This page is done!</h3>'}</div>
      ${finalStep && !ready ? `<div class="todo no-print"><h3>Before you get your character sheet</h3><p>Finish these steps first. Tap a step to return to it:</p>${info.filter(s => all[s[0]].length).map(s => `<button class="btn small ghost" data-nav="goto:${info.indexOf(s)}">${esc(s[1])}</button>`).join(' ')}</div>` : ''}
      <nav class="page-nav no-print" aria-label="Page actions">${controls()}</nav>
      <p class="small no-print">${ready ? 'Your character sheet is the finished result. Print it or save a PDF for the party.' : finalStep ? 'Your story is optional. Your name, alignment, and choices on earlier steps must be complete to get your sheet.' : 'Use Next to continue, or Fill this page for me if you need help choosing.'}</p>
    </section>
    <nav class="footer-nav no-print" aria-label="Quick page actions">${controls()}</nav>`;
  }

  // ---------- events ----------
  const app = document.getElementById('app');
  app.addEventListener('click', (ev) => {
    const A = window.APP, S = A.S; if (!S) return;
    const t = ev.target.closest('[data-set],[data-toggle],[data-nav],[data-method],[data-recommend],[data-pb]'); if (!t || t.disabled) return;
    if (t.dataset.set) { setVal(S, t.dataset.set, t.dataset.v); return A.rerender(); }
    if (t.dataset.toggle) {
      const p = t.dataset.toggle, v = t.dataset.v, max = +t.dataset.max; let cur = (get(S, p) || []).slice();
      if (cur.includes(v)) cur = cur.filter(x => x !== v);
      else if (max === 1) cur = [v];
      else if (cur.length >= max) { A.toast('You can only pick ' + max + '. Tap one to unpick it first.'); return; }
      else cur.push(v);
      set(S, p, cur); return A.rerender();
    }
    if (t.dataset.method) { S.method = t.dataset.method; S.base = t.dataset.method === 'point' ? { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } : {}; return A.rerender(); }
    if (t.dataset.recommend) { const c = E.parts(S).cls; S.method = 'array'; S.base = Object.assign({}, c.array); return A.rerender(); }
    if (t.dataset.pb) {
      const [a, d] = t.dataset.pb.split(':'); const b = E.baseScores(S); const nv = b[a] + (+d);
      if (nv < 8 || nv > 15) return A.toast('Point Buy scores must be between 8 and 15.');
      const spent = D.ABIL.reduce((s, k) => s + D.POINT_COST[k === a ? nv : b[k]], 0);
      if (spent > 27) return A.toast('Not enough points left!');
      b[a] = nv; S.base = b; return A.rerender();
    }
    const nav = t.dataset.nav; if (!nav) return;
    const key = A.STEP_INFO[A.step][0];
    if (nav === 'back') return A.setStep(A.step - 1);
    if (nav === 'next') return A.setStep(A.step + 1);
    if (nav === 'sheet') return A.showSheet();
    if (nav.startsWith('goto:')) return A.setStep(+nav.slice(5));
    if (nav === 'auto') {
      try { window.AUTO.run(S, key); } catch (e) { console.error(e); }
      const left = E.V[key](S); A.toast(left.length ? 'Filled in what I could!' : '✨ All picked! Feel free to change anything.'); return A.rerender();
    }
  });
  app.addEventListener('change', (ev) => {
    const t = ev.target; const S = window.APP.S; if (!S || !t.dataset.sel) return;
    let v = t.value; if (t.dataset.num) v = v === '' ? undefined : +v;
    if (t.dataset.sel.startsWith('base.') && v !== undefined) { // swap so each array value is used once
      const b = S.base = S.base || {}; const a = t.dataset.sel.slice(5); const other = D.ABIL.find(k => k !== a && b[k] === v); if (other) b[other] = b[a];
    }
    set(S, t.dataset.sel, v); window.APP.rerender();
  });
  app.addEventListener('input', (ev) => { const t = ev.target; const S = window.APP.S; if (!S || !t.dataset.input) return; set(S, t.dataset.input, t.value); window.APP.save(); });

  return { R, H, render, esc, get, set, src };
})(window.D, window.E);
