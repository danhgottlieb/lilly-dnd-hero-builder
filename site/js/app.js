// App core: state, saving, routing, home page, quiz, saved heroes, rules page.
window.APP = (function (D, E) {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'lilly-heroes-v1';
  const app = $('#app');
  let S = null, step = 0, view = 'home';

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { heroes: {}, current: null }; } catch (e) { return { heroes: {}, current: null }; } };
  const store = load();
  let warned = false;
  function save() {
    if (!S) return; S.updated = Date.now(); store.heroes[S.id] = S; store.current = S.id;
    try { localStorage.setItem(KEY, JSON.stringify(store)); APP_SAVE_OK = true; }
    catch (e) { APP_SAVE_OK = false; if (!warned) { warned = true; setTimeout(() => toast('⚠️ This browser can\'t save (private mode?). Finish in one go and print your sheet!'), 50); } }
  }
  let APP_SAVE_OK = true;
  function newHero() { S = { id: 'h' + Date.now().toString(36), created: Date.now(), method: 'array' }; step = 0; save(); }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }

  const STEP_INFO = [
    ['species', 'Species', 'Who are your people?'], ['class', 'Class', 'What kind of hero are you?'], ['subclass', 'Subclass', 'Your special path'],
    ['background', 'Background', 'Where did you grow up?'], ['abilities', 'Abilities', 'Your six scores'], ['skills', 'Skills', 'What are you good at?'],
    ['feats', 'Feats', 'Special talents'], ['powers', 'Powers', 'Spells and fighting tricks'], ['boost', 'Level 4 Boost', 'Get stronger!'],
    ['equipment', 'Equipment', 'Pack your bag'], ['details', 'Details', 'Name and story']
  ];

  function go(where) {
    view = where;
    if (where === 'start') { if (!S || store.current !== S.id) newHero(); view = 'quizOrPick'; }
    render(); window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }

  function render() {
    if (view === 'home') return renderHome();
    if (view === 'quizOrPick') return renderStart();
    if (view === 'quiz') return renderQuiz();
    if (view === 'saved') return renderSaved();
    if (view === 'rules') return renderRules();
    if (view === 'build') return window.STEPS.render(app, S, step);
    if (view === 'sheet') return window.SHEET.render(app, S);
  }

  function renderHome() {
    const has = Object.keys(store.heroes).length;
    app.innerHTML = `
    <section class="home">
      <div class="home-hero">
        <h1 class="title big">Lilly's</h1>
        <h1 class="title big"><span class="d20">11</span>th Birthday</h1>
        <h1 class="title big">Adventure</h1>
        <p class="subtitle"><span class="flourish">✦</span> Create Your Hero <span class="flourish">✦</span></p>
        <div class="home-buttons">
          <button class="btn" data-act="new">⚔️ Create Your Hero</button>
          ${has ? '<button class="btn" data-go="saved">📖 Continue My Hero</button>' : ''}
          <button class="btn" data-go="rules">📜 The Party Rules</button>
        </div>
        <p class="tagline">Build a Level 4 hero for Lilly's party. Everything follows the party rules, so your hero is ready to play!</p>
        <p class="savenote">💾 <b>Your hero saves by itself</b> on this phone, tablet, or computer. Come back on the <b>same device and browser</b> to keep going (tap <b>My Heroes</b>). Nobody else can see it. Tip: print your sheet when you're done!</p>
      </div>
      <div class="journey parchment">
        <button class="ribbon" data-act="new">⚔️ Build Your Character →</button>
        <div class="journey-steps">
          ${[['species/elf', 'Species', 'Choose your people: Elf, Dwarf, Dragonborn, and more'], ['classes/fighter', 'Class', 'Pick your role: Fighter, Wizard, Rogue...'], ['species/halfling', 'Background', 'Your story: Sailor, Sage, Guide...'], ['classes/wizard', 'Character Sheet', 'See your complete hero and print it!']]
            .map(([img, h, p]) => `<button class="journey-step" data-act="new"><img src="img/${img}.webp" alt="" loading="lazy"><h3>${h}</h3><p>${p}</p></button>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function renderStart() {
    app.innerHTML = `<section class="parchment">
      <div class="step-head"><h1>How do you want to start?</h1></div>
      <p class="lead">Never played before? No problem! Pick one:</p>
      <div class="cols">
        <button class="card textcard" data-act="quiz"><h3>🔮 Help me choose!</h3><p>Answer a few fun questions and we'll suggest heroes that match you. You can still pick anything you want.</p></button>
        <button class="card textcard" data-act="build"><h3>🗺️ I know what I want!</h3><p>Jump right in and explore every species, class, and subclass yourself.</p></button>
      </div>
    </section>`;
  }

  // ---- Quiz ----
  const QUIZ = [
    { q: 'In a big adventure, what do you most want to do?', a: [
      ['Charge in and protect my friends', { fighter: 2, barbarian: 2, paladin: 2 }], ['Cast amazing spells', { wizard: 2, sorcerer: 2, warlock: 2 }],
      ['Heal and help everyone', { cleric: 3, druid: 1, paladin: 1, bard: 1 }], ['Sneak around and find secrets', { rogue: 3, ranger: 1, monk: 1 }]] },
    { q: 'Pick a superpower!', a: [
      ['Turn into animals', { druid: 3, ranger: 1 }], ['Super speed and kung-fu moves', { monk: 3, rogue: 1 }],
      ['Magic music that makes people dance', { bard: 3 }], ['Super strength and a giant axe', { barbarian: 3, fighter: 1 }]] },
    { q: 'Where would you rather explore?', a: [
      ['A deep, wild forest', { ranger: 2, druid: 2 }], ['An ancient library full of spell books', { wizard: 3 }],
      ['A shining castle', { paladin: 2, cleric: 1, fighter: 1 }], ['A spooky tower with a mysterious voice', { warlock: 3, sorcerer: 1 }]] },
    { q: 'Your magic comes from...', a: [
      ['Studying really hard', { wizard: 3 }], ['I was born with it!', { sorcerer: 3 }],
      ['A secret deal with a powerful being', { warlock: 3 }], ['I would rather use weapons than magic', { fighter: 2, barbarian: 2, rogue: 2, monk: 1 }]] },
    { q: 'How do you want to look?', a: [
      ['Graceful with pointy ears', { _sp: 'elf' }], ['Part dragon!', { _sp: 'dragonborn' }],
      ['Small and clever', { _sp: 'gnome' }], ['Horns and a tail', { _sp: 'tiefling' }], ['Glowing and angelic', { _sp: 'aasimar' }],
      ['Short, strong, and bearded (or not!)', { _sp: 'dwarf' }], ['Super tall and strong', { _sp: 'goliath' }], ['Tiny and lucky', { _sp: 'halfling' }]] }
  ];
  let quizAns = [];
  function renderQuiz() {
    const scores = {}; let sp = null;
    quizAns.forEach((ai, qi) => { if (ai == null) return; const w = QUIZ[qi].a[ai][1]; for (const k in w) { if (k === '_sp') sp = w[k]; else scores[k] = (scores[k] || 0) + w[k]; } });
    const done = QUIZ.every((_, i) => quizAns[i] != null);
    const top = Object.keys(scores).sort((a, b) => scores[b] - scores[a]).slice(0, 3);
    app.innerHTML = `<section class="parchment">
      <div class="step-head"><h1>🔮 Help Me Choose</h1></div>
      <p class="lead">Pick the answer that sounds most fun. There are no wrong answers!</p>
      ${QUIZ.map((q, qi) => `<div class="quiz-q"><h3>${qi + 1}. ${esc(q.q)}</h3><div class="chips">${q.a.map((a, ai) => `<button class="chip ${quizAns[qi] === ai ? 'sel' : ''}" data-quiz="${qi}:${ai}">${esc(a[0])}</button>`).join('')}</div></div>`).join('')}
      ${done ? `<h2 style="font-family:var(--head);color:var(--purple)">✨ Heroes that might fit you:</h2>
        <div class="suggest">${top.map(id => { const c = E.byId(D.CLASSES, id); return `<button class="card" data-suggest="${id}"><img src="img/classes/${id}.webp" alt=""><div class="body"><h3>${c.name}</h3><p>${esc(c.blurb)}</p><span class="badge good">Pick this!</span></div></button>`; }).join('')}</div>
        <p class="small">${sp ? 'We will also start you as a <b>' + E.byId(D.SPECIES, sp).name + '</b>. ' : ''}You can change anything later.</p>` : ''}
    </section>`;
    app._quizSp = sp;
  }

  function renderSaved() {
    const hs = Object.values(store.heroes).sort((a, b) => (b.updated || 0) - (a.updated || 0));
    app.innerHTML = `<section class="parchment">
      <div class="step-head"><h1>📖 My Heroes</h1><span class="spacer"></span><button class="btn small" data-act="new">+ New Hero</button></div>
      <p class="small muted">💾 Heroes save automatically in this browser on this device only. Each person sees just their own heroes. Clearing browser data or using private/incognito mode erases them, so print your finished sheet!</p>
      ${hs.length ? `<div class="saved-list">${hs.map(h => { const p = E.parts(h); const ok = Object.values(E.validateAll(h)).every(a => !a.length);
        return `<div class="saved-item"><img src="img/${p.cls ? 'classes/' + p.cls.id : 'species/human'}.webp" alt=""><div class="grow"><b>${esc(h.name || 'Unnamed hero')}</b><br><span class="small">${[p.sp && p.sp.name, p.cls && p.cls.name, p.sub && p.sub.name].filter(Boolean).join(' · ') || 'Just started'}</span> ${ok ? '<span class="badge good">Ready to play</span>' : '<span class="badge warn">Not finished</span>'}</div>
        <button class="btn small" data-open="${h.id}">Open</button><button class="btn small ghost" data-del="${h.id}" aria-label="Delete ${esc(h.name || 'hero')}">🗑️</button></div>`; }).join('')}</div>` : '<p>No heroes yet. Create your first one!</p>'}
    </section>`;
  }

  function renderRules() {
    app.innerHTML = `<section class="parchment">
      <div class="step-head"><h1>📜 The Party Rules</h1></div>
      <p class="lead">There will be ready-made heroes at the party. If you want to make your own, it must follow these rules. This site follows every one of them for you:</p>
      <div class="cols">
        <div class="box"><h3>⭐ Level 4 class and subclass from the Player's Handbook</h3><p>Every hero is level 4. You can only pick the 12 classes and 48 subclasses in the 2024 Player's Handbook.</p></div>
        <div class="box"><h3>🧝 Species from the Player's Handbook</h3><p>Only the 10 Player's Handbook species: Aasimar, Dragonborn, Dwarf, Elf, Gnome, Goliath, Halfling, Human, Orc, and Tiefling.</p></div>
        <div class="box"><h3>🎲 Standard Array or Point Buy</h3><p>Use 15, 14, 13, 12, 10, 8 once each, or spend 27 points (scores 8 to 15). No rolling dice for scores.</p></div>
        <div class="box"><h3>🎒 Starting equipment, no magic items</h3><p>You get only the starting gear kits from your class and background. There are no magic items to choose.</p></div>
      </div>
      <div class="guide"><span class="icon">🧙</span><div><b>Which Handbook?</b> The party rules allow the 5th edition Player's Handbook <i>or</i> the 2024 Player's Handbook. This builder uses the <b>2024 Player's Handbook</b> for everything (classes, species, backgrounds, feats, and spells), so all the pieces fit together.</div></div>
      <h2 style="font-family:var(--head);color:var(--purple)">Where the rules come from</h2>
      <p>Spells, most species, classes, and the core rules come straight from the free official <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">System Reference Document 5.2.1</a>. Options marked <span class="badge">Handbook</span> are extra choices from the 2024 Player's Handbook, explained in our own words. Ask the grown-up running the game if you want to read the full Handbook text on <a href="https://www.dndbeyond.com/sources/dnd/phb-2024" target="_blank" rel="noopener">D&amp;D Beyond</a>.</p>
      <p>When you finish, your character sheet shows a <b>Rules Check</b>. If it is green, your hero follows every rule!</p>
      <button class="btn" data-act="new">⚔️ Create Your Hero</button>
    </section>`;
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-go],[data-act],[data-quiz],[data-suggest],[data-open],[data-del]'); if (!t) return;
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.act === 'new') { newHero(); quizAns = []; view = 'quizOrPick'; return render(); }
    if (t.dataset.act === 'quiz') { quizAns = []; view = 'quiz'; return render(); }
    if (t.dataset.act === 'build') { view = 'build'; step = 0; return render(); }
    if (t.dataset.quiz) { const [q, a] = t.dataset.quiz.split(':').map(Number); quizAns[q] = a; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (t.dataset.suggest) { S.cls = t.dataset.suggest; if (app._quizSp) S.species = app._quizSp; S.quizPicked = true; save(); view = 'build'; step = 0; render(); window.scrollTo(0, 0); return; }
    if (t.dataset.open) { S = store.heroes[t.dataset.open]; store.current = S.id; step = 0; const v = E.validateAll(S); view = Object.values(v).every(a => !a.length) ? 'sheet' : 'build'; if (view === 'build') step = Math.max(0, E.STEPS.findIndex(k => v[k].length)); render(); window.scrollTo(0, 0); return; }
    if (t.dataset.del) { const h = store.heroes[t.dataset.del]; if (confirm('Delete ' + (h.name || 'this hero') + '? This cannot be undone.')) { delete store.heroes[t.dataset.del]; if (S && S.id === t.dataset.del) S = null; localStorage.setItem(KEY, JSON.stringify(store)); render(); } }
  });

  if (store.current && store.heroes[store.current]) S = store.heroes[store.current];
  render();

  return {
    get S() { return S; }, set S(v) { S = v; }, get step() { return step; },
    setStep(i) { step = Math.max(0, Math.min(STEP_INFO.length - 1, i)); view = 'build'; render(); window.scrollTo(0, 0); app.focus({ preventScroll: true }); },
    showSheet() { view = 'sheet'; save(); render(); window.scrollTo(0, 0); },
    rerender() { const y = window.scrollY; save(); render(); window.scrollTo(0, y); },
    save, toast, esc, STEP_INFO, go, get saveOk() { return APP_SAVE_OK; }
  };
})(window.D, window.E);
