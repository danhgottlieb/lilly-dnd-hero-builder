// App core: state, saving, routing, home page, saved heroes, rules page.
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
    if (where === 'start') { newHero(); view = 'build'; }
    else view = where;
    render(); window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }

  function render() {
    if (view === 'home') return renderHome();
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
            .map(([img, h, p]) => `<div class="journey-step"><img src="img/${img}.webp" alt="" loading="lazy"><h3>${h}</h3><p>${p}</p></div>`).join('')}
        </div>
      </div>
    </section>`;
  }

  function renderSaved() {
    const hs = Object.values(store.heroes).sort((a, b) => (b.updated || 0) - (a.updated || 0));
    app.innerHTML = `<section class="parchment">
      <div class="step-head"><h1>📖 My Heroes</h1><span class="spacer"></span><button class="btn small" data-act="new">+ New Hero</button></div>
      <p class="small muted">💾 Heroes save automatically in this browser on this device only. Each person sees just their own heroes. Clearing browser data or using private/incognito mode erases them, so print your finished sheet!</p>
      ${hs.length ? `<div class="saved-list">${hs.map(h => { const p = E.parts(h); const ok = Object.values(E.validateAll(h)).every(a => !a.length);
        return `<div class="saved-item"><img src="img/${p.cls ? 'classes/' + p.cls.id : 'species/human'}.webp" alt=""><div class="grow"><b>${esc(h.name || 'Unnamed hero')}</b><br><span class="small">${[p.sp && p.sp.name, p.cls && p.cls.name, p.sub && p.sub.name].filter(Boolean).join(' · ') || 'Just started'}</span> ${ok ? '<span class="badge good">Ready to play</span>' : '<span class="badge warn">Not finished</span>'}</div>
        <button class="btn small" data-open="${h.id}">${ok ? 'View Character Sheet' : 'Keep Building'}</button><button class="btn small ghost" data-del="${h.id}" aria-label="Delete ${esc(h.name || 'hero')}">🗑️</button></div>`; }).join('')}</div>` : '<p>No heroes yet. Create your first one!</p>'}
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
    const t = ev.target.closest('[data-go],[data-act],[data-open],[data-del]'); if (!t) return;
    if (t.dataset.go) return go(t.dataset.go);
    if (t.dataset.act === 'new') { newHero(); view = 'build'; return render(); }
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
