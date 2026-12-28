// LARP Academy. Routes: #skills  #f1-1 (a card)  #f1-quiz  #f1-result  #cards  #sources
const LARP = (() => {
  const skills = [], byId = {}, app = document.getElementById('app');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Saved progress. The key and shape are unchanged from v1, so old cards still load.
  const KEY = 'larp-academy-v1', PASS = 0.7;
  const OLD = { phil: ['Philosophy', 'a philosophy person'] };
  let store = { xp: 0, completed: {} };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  store.runs = store.runs || {}; store.read = store.read || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  let front = 0; // which skill is at the front of the home stack

  // ---------- Skills ----------
  function status(s) {
    const c = store.completed[s.id], run = store.runs[s.id];
    if (run && run.picks.length && run.picks.length < s.quiz.length) return ['Carry on', `#${s.id}-quiz`, `Question ${run.picks.length + 1} of ${s.quiz.length}`];
    if (c) return ['Go again', `#${s.id}-1`, `Passed with ${c.score} of ${c.total}`];
    const n = store.read[s.id] || 0;
    return n > 1 ? ['Carry on', `#${s.id}-${n}`, `Card ${n} of ${s.lessons.length}`] : ['Start', `#${s.id}-1`, `${s.lessons.length} cards, then ${s.quiz.length} questions`];
  }
  function home() {
    app.innerHTML = `<div class="home"><div class="sheet" aria-hidden="true"></div>
      <div class="intro"><h1 tabindex="-1">Pick something to pretend you know about</h1>
        <p>Read four cards, get grilled with the follow-up questions a real fan would ask, and walk away with a certificate that proves nothing.</p>
        <div class="tokens" role="group" aria-label="Choose a skill">${skills.map((s, i) => `<button class="token" data-pick="${i}">${esc(s.name)}</button>`).join('')}</div></div>
      <div class="stack" style="--n:${Math.min(skills.length, 5) - 1}"></div></div>`;
    deal(true);
  }
  function deal(fresh) {
    const box = app.querySelector('.stack'), shown = Math.min(skills.length, 5);
    if (fresh) box.innerHTML = skills.map((s, i) => `<article class="slab" data-i="${i}"></article>`).join('');
    app.querySelectorAll('.token').forEach((b, i) => b.setAttribute('aria-pressed', i === front));
    box.querySelectorAll('.slab').forEach(el => {
      const i = +el.dataset.i, s = skills[i], d = (i - front + skills.length) % skills.length;
      el.style.setProperty('--d', d); el.dataset.d = d; el.hidden = d >= shown;
      const [go, href, note] = status(s);
      el.innerHTML = d ? `<button class="tab" data-pick="${i}">${esc(s.name)}</button>`
        : `<div class="face"><h2>${esc(s.name)}</h2><p class="hook">${esc(s.hook)}</p><div class="foot"><a class="btn go" href="${href}">${go}</a><span class="meta">${note}</span></div></div>`;
    });
  }

  // ---------- Course ----------
  function ruler(s, at, picks) { // at: 1..n for a card, 'quiz' or 'result'
    const n = s.lessons.length, onCard = typeof at === 'number';
    const li = (cls, cur, inner) => `<li class="${cls}"${cur ? ' aria-current="step"' : ''}>${inner}</li>`;
    return `<aside class="rule"><h3>${esc(s.name)}</h3><ol aria-label="Progress">${
      s.lessons.map((l, i) => li(!onCard || i + 1 < at ? 'done' : '', at === i + 1, `<a href="#${s.id}-${i + 1}">${esc(l.title)}</a>`)).join('')}${
      li('', false, `<a href="#${s.id}-quiz">Follow-up questions</a>`)}${
      s.quiz.map((q, i) => li('q' + (picks && i < picks.length ? (picks[i] ? ' miss' : ' done') : ''), at === 'quiz' && i === picks.length, '')).join('')}</ol></aside>`;
  }
  function lesson(s, k) {
    const L = s.lessons[k - 1], n = s.lessons.length;
    store.read[s.id] = Math.max(store.read[s.id] || 0, k); save();
    const next = s.lessons.slice(k, k + 2).map((l, i) => [l.title, `#${s.id}-${k + 1 + i}`]);
    if (next.length < 2) next.push(['Follow-up questions', `#${s.id}-quiz`]);
    app.innerHTML = `<div class="course">${ruler(s, k)}<div class="stack" style="--n:${next.length}">
      ${next.map(([t, h], i) => `<div class="slab" data-d="${i + 1}" style="--d:${i + 1}"><a class="tab" href="${h}">${esc(t)}</a></div>`).reverse().join('')}
      <article class="slab page lesson" data-d="0" style="--d:0">
        <h2 tabindex="-1">${esc(L.title)}</h2>
        <div class="body">${L.body.map(p => `<p>${esc(p)}</p>`).join('')}</div>
        ${L.demo ? `<div class="demo" data-demo="${L.demo}"></div>` : ''}
        <dl class="terms">${L.terms.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>
        <div class="lines"><div class="say"><h3>Say this</h3><p>“${esc(L.say)}”</p></div><div class="not"><h3>This gets you caught</h3><p>${esc(L.avoid)}</p></div></div>
        <p class="src">Checked ${esc(s.checked)} against ${L.src.map(i => `<a href="${s.sources[i][1]}" target="_blank" rel="noopener">${esc(s.sources[i][0])}</a>`).join(', ')}.</p>
        <div class="row">${k > 1 ? `<a class="btn" href="#${s.id}-${k - 1}">Back</a>` : ''}<a class="btn go" href="#${s.id}-${k < n ? k + 1 : 'quiz'}">${k < n ? 'Next card' : 'Take the questions'}</a></div>
      </article></div></div>`;
    const d = app.querySelector('[data-demo]'); if (d) LARP.demos[L.demo](d);
  }

  // ---------- Questions ----------
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function newRun(s) { store.runs[s.id] = { order: s.quiz.map(q => shuffle(q.a.map((_, i) => i))), picks: [] }; save(); return store.runs[s.id]; }
  function quiz(s) {
    let run = store.runs[s.id];
    if (!run || run.picks.length >= s.quiz.length || run.order.length !== s.quiz.length) run = newRun(s);
    const i = run.picks.length, Q = s.quiz[i], left = Math.min(2, s.quiz.length - 1 - i);
    app.innerHTML = `<div class="course">${ruler(s, 'quiz', run.picks)}<div class="stack" style="--n:${left}">
      ${[2, 1].filter(d => d <= left).map(d => `<div class="slab" data-d="${d}" style="--d:${d}" aria-hidden="true"></div>`).join('')}
      <section class="slab page ask" data-d="0" style="--d:0">
        ${Q.ctx ? `<p class="ctx">${esc(Q.ctx)}</p>` : ''}<h2 tabindex="-1">${esc(Q.q)}</h2>
        <div class="answers">${run.order[i].map(o => `<button data-o="${o}"><span>${esc(Q.a[o])}</span></button>`).join('')}</div>
        <div class="after" aria-live="polite"><span class="meta">Question ${i + 1} of ${s.quiz.length}</span></div>
      </section></div></div>`;
  }
  function answer(btn) {
    const s = byId[location.hash.slice(1).split('-')[0]], run = store.runs[s.id], i = run.picks.length, Q = s.quiz[i], o = +btn.dataset.o;
    run.picks.push(o); save();
    app.querySelectorAll('.answers button').forEach(b => {
      b.disabled = true;
      if (b.dataset.o === '0') { b.className = 'right'; b.insertAdjacentHTML('beforeend', `<b>${o ? 'The answer' : 'Holds up'}</b>`); }
      else if (b === btn) { b.className = 'wrong'; b.insertAdjacentHTML('beforeend', '<b>Caught</b>'); }
    });
    const last = i + 1 === s.quiz.length;
    app.querySelector('.after').innerHTML = `<p>${esc(Q.why)}</p><button class="btn go" data-next="${s.id}">${last ? 'See how you did' : 'Next question'}</button>`;
    app.querySelectorAll('.rule li.q')[i].classList.add(o ? 'miss' : 'done');
    if (last) finish(s, run);
    app.querySelector('[data-next]').focus({ preventScroll: true });
  }
  function finish(s, run) {
    const total = s.quiz.length, score = run.picks.filter(p => p === 0).length, pct = Math.round(score / total * 100), prev = store.completed[s.id];
    if (score / total >= PASS && (!prev || pct > prev.pct)) {
      store.xp += prev ? pct - prev.pct : 40 + score * 10;
      store.completed[s.id] = Object.assign({}, prev, { score, total, pct, date: today() });
      save(); count();
    }
  }

  // ---------- Result and cards ----------
  function cert(id) {
    const c = store.completed[id], s = byId[id], as = s ? s.as : (OLD[id] || [id, id])[1];
    return `<article class="slab cert"><p class="who">${esc(store.name || 'Name withheld')}</p><p class="as">can pass as ${esc(as)}, briefly, in good lighting</p>
      <div class="foot"><span><b>${c.score} of ${c.total}</b>${esc(c.date)}</span><span>Passed. Not vetted.</span></div></article>`;
  }
  function result(s) {
    const run = store.runs[s.id];
    if (!run || run.picks.length < s.quiz.length) { location.replace(`#${s.id}-quiz`); return; }
    const total = s.quiz.length, score = run.picks.filter(p => p === 0).length, ok = score / total >= PASS, missed = s.quiz.filter((q, i) => run.picks[i] !== 0);
    app.innerHTML = `<div class="course">${ruler(s, 'result', run.picks)}<section class="slab page result">
      <div class="head" style="padding:0"><h2 tabindex="-1">${ok ? `Your cover held for ${score === total ? `all ${total}` : `${score} of ${total}`} questions` : `They caught you on ${total - score} of ${total}`}</h2>
      <p>${ok ? 'You’ve earned a certificate. Who should we make it out to?' : `You need ${Math.ceil(total * PASS)} to pass. Read what tripped you up, then go again.`}</p></div>
      ${ok ? `<form class="named" novalidate><label for="who">Name on the certificate</label><div class="f"><input id="who" name="who" autocomplete="name" maxlength="40" placeholder="Your name, or someone else’s" aria-describedby="err" value="${esc(store.name || '')}"><button class="btn go">Make it official</button></div><p class="err" id="err" role="alert"></p></form>` : ''}
      ${missed.length ? `<div class="missed"><h3>Where you slipped</h3><ul class="missed" style="border:0;padding:0">${missed.map(q => `<li><b>${esc(q.q)}</b><span>${esc(q.a[0])}. ${esc(q.why)}</span></li>`).join('')}</ul></div>` : ''}
      <div class="row"><a class="btn" href="#${s.id}-1">Read the cards again</a><button class="btn${ok ? '' : ' go'}" data-again="${s.id}">Try the questions again</button></div></section></div>`;
  }
  function cards() {
    const ids = Object.keys(store.completed);
    app.innerHTML = `<div class="head"><h1 tabindex="-1">${ids.length ? 'Things you can pass as' : 'No certificates yet'}</h1>${ids.length ? `<p>${ids.length} of ${skills.length + ids.filter(i => !byId[i]).length} earned, ${store.xp} XP. None of them would survive a second conversation.</p>` : ''}</div>
      ${ids.length ? `<div class="cards">${ids.map(cert).join('')}${skills.filter(s => !store.completed[s.id]).map(s => `<a class="ghost" href="${status(s)[1]}"><b>${esc(s.name)}</b><span>Not earned yet</span></a>`).join('')}</div>` : `<div class="slab page empty"><p>Pass a set of follow-up questions and your certificate appears here. Six out of eight is enough.</p><a class="btn go" href="#skills">Pick a skill</a></div>`}`;
  }
  function sources() {
    app.innerHTML = `<div class="head"><h1 tabindex="-1">Where this came from</h1><p>Every card was written from the pages below, read on the date shown. If a course looks out of date, start here.</p></div>
      <div class="srcs">${skills.map(s => `<section class="slab page"><h2>${esc(s.name)}</h2><p class="meta">Checked ${esc(s.checked)}</p><ul>${s.sources.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>`).join('')}</div>`;
  }

  // ---------- Routing and events ----------
  const count = () => { const n = Object.keys(store.completed).length; document.getElementById('count').textContent = n ? ` (${n})` : ''; };
  function route(first) {
    const [id, part] = location.hash.slice(1).split('-'), s = byId[id];
    if (s) front = skills.indexOf(s);
    if (s && part === 'quiz') quiz(s);
    else if (s && part === 'result') result(s);
    else if (s) lesson(s, Math.min(Math.max(+part || 1, 1), s.lessons.length));
    else if (id === 'cards') cards();
    else if (id === 'sources') sources();
    else home();
    document.querySelectorAll('nav a').forEach(a => a.getAttribute('href') === '#' + (s || !id ? 'skills' : id) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (first !== true) { scrollTo(0, 0); app.querySelector('h1,h2[tabindex]')?.focus({ preventScroll: true }); }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-pick],[data-o],[data-next],[data-again]'); if (!t) return;
    if (t.dataset.pick) { front = +t.dataset.pick; deal(); app.querySelector('.stack .go').focus({ preventScroll: true }); }
    else if (t.dataset.o) answer(t);
    else if (t.dataset.next) { const s = byId[t.dataset.next]; if (store.runs[s.id].picks.length >= s.quiz.length) location.hash = `${s.id}-result`; else route(); }
    else if (t.dataset.again) { newRun(byId[t.dataset.again]); location.hash = `${t.dataset.again}-quiz`; }
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target.who, v = f.value.trim();
    f.setAttribute('aria-invalid', !v);
    if (!v) { document.getElementById('err').textContent = 'Type a name first. It doesn’t have to be yours.'; f.focus(); return; }
    store.name = v; save(); location.hash = 'cards';
  });
  document.addEventListener('keydown', e => {
    if (!/^[1-9]$/.test(e.key) || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const b = app.querySelectorAll('.answers button:enabled')[e.key - 1]; if (b) b.click();
  });

  return {
    demos: {},
    add(s) { skills.push(s); byId[s.id] = s; },
    start() { count(); addEventListener('hashchange', route); route(true); }
  };
})();
