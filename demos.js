// One small working model per course. Each gets an empty element and fills it.
{
  const dial = (id, label, min, max, step, value) => `<label for="${id}"><span>${label}<output id="${id}-o"></output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const wire = (el, draw) => { el.addEventListener('input', draw); draw(); };
  const $ = id => document.getElementById(id), num = id => +$(id).value;
  // Narrow screens get a 320-wide drawing, and labels never shrink below about 12px.
  const fit = (el, h = 0, hSmall = h, wSmall = 320) => {
    const s = el.querySelector('svg'), w = s.clientWidth || 640, small = w < 420, W = small ? wSmall : 640;
    if (h) s.setAttribute('viewBox', `0 0 ${W} ${small ? hSmall : h}`);
    s.style.setProperty('--t', Math.max(13, 12 * W / w).toFixed(1) + 'px');
    return [W, small];
  };
  const out = (id, t) => { $(id + '-o').textContent = t; };

  // F1: you start 1.5 s behind, stop first, and the rival stops two laps later.
  LARP.demos.undercut = el => {
    const car = (x, y, fill, name) => `<g transform="translate(${x} ${y})"><g fill="var(--ink)"><rect x="-31" y="-13" width="12" height="6" rx="2"/><rect x="-31" y="7" width="12" height="6" rx="2"/><rect x="14" y="-12" width="10" height="5" rx="2"/><rect x="14" y="7" width="10" height="5" rx="2"/></g><path fill="${fill}" stroke="var(--ink)" d="M-37-9h4v5l12-3 14-2 8 5 22 2 4-6h5V8h-5l-4-6-22 2-8 5-14-2-12-3v5h-4z"/><text y="-22" text-anchor="middle">${name}</text></g>`;
    el.innerHTML = `<svg viewBox="0 0 640 118" role="img" aria-label="Track position after both cars have stopped"></svg><output class="big" id="uc-r"></output>
      <div class="dials">${dial('uc-d', 'Pace their old tyres have lost', 0, 2.5, .1, 1.4)}${dial('uc-w', 'Time you lose warming new tyres', 0, 3, .1, .6)}</div>
      <p class="note">Simplified: you begin 1.5 s behind and stop now. They stop two laps later. Both stops take the same time.</p>`;
    const [W, small] = fit(el, 118);
    wire(el, () => {
      const d = num('uc-d'), w = num('uc-w'), gap = 2 * d - w - 1.5, a = Math.abs(gap).toFixed(1);
      out('uc-d', d.toFixed(1) + ' s a lap'); out('uc-w', w.toFixed(1) + ' s');
      $('uc-r').textContent = a === '0.0' ? 'Dead level. This is why they rehearse pit stops.' : gap > 0 ? `The undercut works. You come out ${a} s ahead.` : `It fails. You’re still ${a} s behind.`;
      const x = W / 2, s = Math.max(-1, Math.min(1, gap / 4.5)) * (small ? 80 : 225);
      el.querySelector('svg').innerHTML = `<path d="M0 34H${W}M0 104H${W}" stroke="var(--ink)" stroke-width="1.5"/><path d="M0 69H${W}" stroke="var(--line)" stroke-width="2" stroke-dasharray="16 14"/>${car(x, 52, 'var(--well)', '')}${car(x + s, 87, 'var(--halo)', '')}<text x="${x}" y="24" text-anchor="middle">Rival</text><text x="${x + s + (s > 0 ? 46 : -46)}" y="92" text-anchor="${s > 0 ? 'start' : 'end'}">You</text>`;
    });
  };

  // Wine: nearest typical profile for what you feel. acid 1-3, tannin 0-3, body 1-3.
  LARP.demos.grapes = el => {
    const G = [['Cabernet Sauvignon', 2, 3, 3, 'Full, firm and built to age.'], ['Nebbiolo', 3, 3, 2, 'The grape of Barolo. High acid and high tannin at once is the giveaway.'], ['Syrah from somewhere hot', 1, 2, 3, 'Also called Shiraz. Jammy, with softer tannin.'],
      ['Pinot Noir', 3, 1, 2, 'Pale and light on tannin. Red cherry, raspberry.'], ['Chablis', 3, 0, 2, 'Chardonnay grown somewhere cool. Green apple.'], ['Riesling', 3, 0, 1, 'Sharp and perfumed. Older ones can smell of petrol, and that’s a compliment.'], ['Buttery Chardonnay', 1, 0, 3, 'The butter comes from malolactic fermentation, not the grape.']];
    const lv = ['', 'Low', 'Medium', 'High'], tn = ['None', 'Soft', 'Firm', 'Grippy'], bd = ['', 'Light', 'Medium', 'Full'];
    el.innerHTML = `<div class="dials">${dial('gr-a', 'How much does it make your mouth water?', 1, 3, 1, 3)}${dial('gr-t', 'How much does it grip your gums?', 0, 3, 1, 1)}${dial('gr-b', 'How heavy is it?', 1, 3, 1, 2)}</div>
      <div><output class="big" id="gr-r"></output><p id="gr-n"></p></div><p class="note">Typical styles. Climate and winemaking move all of these around.</p>`;
    wire(el, () => {
      const a = num('gr-a'), t = num('gr-t'), b = num('gr-b');
      out('gr-a', lv[a]); out('gr-t', tn[t]); out('gr-b', bd[b]);
      const g = G.map(x => [x, (x[1] - a) ** 2 + 1.6 * (x[2] - t) ** 2 + (x[3] - b) ** 2]).sort((p, q) => p[1] - q[1])[0];
      $('gr-r').textContent = (g[1] === 0 ? 'I’d say ' : 'Closest guess: ') + g[0][0]; $('gr-n').textContent = g[0][4];
    });
  };

  // Coffee: the brewing control chart. Strength = extraction / (water:coffee ratio - 2 g held in the grounds).
  LARP.demos.extraction = el => {
    el.innerHTML = `<svg viewBox="0 0 640 262" role="img" aria-label="Brewing chart of extraction against strength"></svg><output class="big" id="ex-r"></output>
      <div class="dials">${dial('ex-g', 'Grind', 0, 100, 1, 24)}${dial('ex-w', 'Water for each gram of coffee', 13, 22, .5, 18)}</div>
      <p class="note">Everything else held still. Real brewers also change time and temperature.</p>`;
    const [W, small] = fit(el, 262), L = small ? 54 : 62, R = W - 18;
    const X = e => L + (e - 14) / 12 * (R - L), Y = t => 214 - (t - .8) / 1 * 200;
    wire(el, () => {
      const g = num('ex-g'), r = num('ex-w'), E = 14.6 + g / 100 * 10.8, T = E / (r - 2);
      out('ex-g', g < 34 ? 'Coarse' : g < 67 ? 'Medium' : 'Fine'); out('ex-w', r + ' g');
      const taste = E < 18 ? 'Sour. Grind finer.' : E > 22 ? 'Bitter. Grind coarser.' : T > 1.35 ? 'Balanced, but strong. Add water.' : T < 1.15 ? 'Balanced, but weak. Use less water.' : 'That’s a good cup. Stop touching it.';
      $('ex-r').textContent = taste;
      const cy = Math.max(12, Math.min(214, Y(T)));
      el.querySelector('svg').innerHTML = `<rect x="${X(18)}" y="${Y(1.35)}" width="${X(22) - X(18)}" height="${Y(1.15) - Y(1.35)}" fill="var(--halo)" fill-opacity=".24" stroke="var(--halo)" stroke-width="1.5"/>
        <path d="M${L} 14V214H${R}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>${(small ? [14, 18, 22, 26] : [14, 16, 18, 20, 22, 24, 26]).map(e => `<path d="M${X(e)} 214v6" stroke="var(--ink)"/><text x="${X(e)}" y="235" text-anchor="middle">${e}%</text>`).join('')}${[.8, 1, 1.2, 1.4, 1.6, 1.8].map(t => `<path d="M${L} ${Y(t)}h-6" stroke="var(--ink)"/><text x="${L - 9}" y="${Y(t) + 4}" text-anchor="end">${t.toFixed(1)}%</text>`).join('')}
        <text x="${R}" y="256" text-anchor="end">Extraction${small ? '' : ': how much of the coffee dissolved'}</text><text x="${L + 12}" y="24">Strength</text><text x="${X(16)}" y="204" text-anchor="middle">Sour</text><text x="${X(24)}" y="204" text-anchor="middle">Bitter</text>
        <circle cx="${X(E)}" cy="${cy}" r="9" fill="var(--ink)" stroke="#fff" stroke-width="2.5"/>`;
    });
  };

  // Film: a real perspective model. Focal length follows distance, so the figure never changes size.
  LARP.demos.dolly = el => {
    el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="A figure in a corridor. The corridor stretches while the figure stays the same size."></svg>
      <div class="dials">${dial('dz', 'Camera distance', 0, 100, 1, 78)}</div><div class="row" style="align-items:center"><p class="note" id="dz-n" style="flex:1 1 260px"></p><button class="btn" id="dz-p" type="button">Play the shot</button></div>`;
    if (fit(el)[1]) el.querySelector('svg').setAttribute('viewBox', '130 0 400 300');
    const P = 74;
    const draw = () => {
      const v = num('dz') / 100, D = 1.1 * Math.pow(16, v), cx = 400, eye = 128;
      const at = z => { const k = P * D / (D + z); return [cx - 2.9 * k, cx + 2.9 * k, eye - 1.75 * k, eye + 2.05 * k]; };
      let h = '<rect width="640" height="300" fill="#dcecf8"/>';
      const zs = [-.5 * D, 2, 4.5, 7, 9.5, 12, 14.5];
      for (let i = 0; i < zs.length - 1; i++) {
        const [l, r, t, b] = at(zs[i]), [l2, r2, t2, b2] = at(zs[i + 1]), o = i % 2;
        h += `<path fill="${o ? '#a9cbe6' : '#bcd8ee'}" d="M${l} ${t}L${l2} ${t2}V${b2}L${l} ${b}zM${r} ${t}L${r2} ${t2}V${b2}L${r} ${b}z"/><path fill="${o ? '#e4f1fb' : '#f3f9fd'}" d="M${l} ${t}H${r}L${r2} ${t2}H${l2}z"/><path fill="${o ? '#4d86b1' : '#5f97c0'}" d="M${l} ${b}H${r}L${r2} ${b2}H${l2}z"/>`;
        if (i) { // a door on each wall
          const q = (z, f) => { const [a, c, d, e] = at(z); return [a, c, e - (e - d) * f, e]; }, m = zs[i] + .7, n = zs[i] + 1.8, A = q(m, .66), B = q(n, .66);
          h += `<path fill="#1f5580" d="M${A[0]} ${A[3]}V${A[2]}L${B[0]} ${B[2]}V${B[3]}zM${A[1]} ${A[3]}V${A[2]}L${B[1]} ${B[2]}V${B[3]}z"/>`;
        }
      }
      const [l, r, t, b] = at(14.5), w = (r - l) / 2, H = b - t;
      h += `<rect x="${l}" y="${t}" width="${r - l}" height="${H}" fill="#8fbde0"/><rect x="${cx - w * .3}" y="${b - H * .68}" width="${w * .6}" height="${H * .68}" fill="#fffdf4"/>`;
      h += `<ellipse cx="236" cy="281" rx="50" ry="7" fill="#0a2134" opacity=".35"/><g fill="#0a2134"><ellipse cx="236" cy="102" rx="15" ry="18.5"/><path d="M228 114h16v12c3 4 12 5 20 9 7 3 10 9 11 17l7 56c1 7-8 9-10 2l-10-46-3 34 2 80h-20l-5-62-5 62h-20l2-80-3-34-10 46c-2 7-11 5-10-2l7-56c1-8 4-14 11-17 8-4 17-5 20-9z"/></g><path fill="none" stroke="#8fd0ff" stroke-width="2.2" stroke-linecap="round" d="M249 91c4 8 4 17 0 24M257 132c9 3 15 7 17 17l7 57"/>`;
      el.querySelector('svg').innerHTML = h;
      out('dz', v < .3 ? 'Close, wide lens' : v < .7 ? 'Middle' : 'Far, long lens');
      $('dz-n').textContent = v < .3 ? 'Close up on a wide lens, the corridor runs away behind them.' : v < .7 ? 'Watch the doorway at the end, not the person.' : 'From far away on a long lens, the end wall looms right behind them.';
    };
    wire(el, draw);
    let raf; $('dz-p').onclick = () => {
      cancelAnimationFrame(raf); const s = $('dz');
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) { s.value = num('dz') > 50 ? 5 : 95; draw(); return; }
      const from = num('dz') > 50 ? 100 : 0, t0 = performance.now();
      const step = t => { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / 2600), e = k * k * (3 - 2 * k); s.value = from ? 100 - e * 100 : e * 100; draw(); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
  };

  // Startups: Graham's test. Costs flat, revenue compounding.
  LARP.demos.runway = el => {
    const k = v => v >= 1000 ? '$' + (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'm' : '$' + Math.round(v) + 'k';
    el.innerHTML = `<output class="big" id="rw-r"></output><svg viewBox="0 0 640 190" role="img" aria-label="Cash in the bank by month"></svg>
      <div class="dials two">${dial('rw-c', 'Cash in the bank', 200, 5000, 100, 1200)}${dial('rw-b', 'Costs a month', 20, 400, 10, 130)}${dial('rw-m', 'Revenue a month', 0, 200, 5, 30)}${dial('rw-g', 'Revenue growth a month', 0, 25, 1, 8)}</div>
      <p class="note">Costs stay flat and growth stays steady. That’s the test, not a forecast.</p>`;
    const [W, small] = fit(el, 190);
    wire(el, () => {
      const c = num('rw-c'), b = num('rw-b'), g = num('rw-g') / 100; let m = num('rw-m'), cash = c, pts = [c], fate = '', at = 0;
      out('rw-c', k(c)); out('rw-b', k(b)); out('rw-m', k(m)); out('rw-g', num('rw-g') + '%');
      for (let i = 1; i <= 36; i++) {
        if (m >= b && !fate) { fate = 'alive'; at = i; }
        cash += m - b; m *= 1 + g;
        if (cash < 0) { if (!fate) { fate = 'dead'; at = i; } pts.push(0); break; }
        pts.push(cash);
      }
      $('rw-r').textContent = fate === 'alive' ? (at === 1 ? 'Already profitable. Why are you here?' : `Default alive. Profitable in month ${at}, with ${k(pts[at - 1])} left.`) : fate === 'dead' ? `Default dead. The money runs out in month ${at}.` : 'Three years in and still neither. Technically alive.';
      const top = Math.max(c, ...pts), X = i => 8 + i / 36 * (W - 16), Y = v => 158 - v / top * 132, line = pts.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      const col = fate === 'dead' ? 'var(--bad)' : 'var(--halo)', e = fate === 'dead' ? pts.length - 1 : fate ? at - 1 : pts.length - 1;
      el.querySelector('svg').innerHTML = `<path d="${line}L${X(pts.length - 1)} 158L8 158z" fill="${col}" fill-opacity=".2"/><path d="${line}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/><path d="M8 158H${W - 8}" stroke="var(--ink)" stroke-width="1.5"/>${(small ? [0, 12, 24, 36] : [0, 6, 12, 18, 24, 30, 36]).map(i => `<path d="M${X(i)} 158v6" stroke="var(--ink)"/><text x="${X(i)}" y="180" text-anchor="${i ? i === 36 ? 'end' : 'middle' : 'start'}">${i ? i : 'Now'}</text>`).join('')}<circle cx="${X(e)}" cy="${Y(pts[e])}" r="7" fill="${col}" stroke="#fff" stroke-width="2.5"/><text x="${W - 8}" y="18" text-anchor="end">Cash, by month</text>`;
    });
  };

  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const toggle = (id, label, on) => `<button class="btn" type="button" id="${id}" aria-pressed="${on}">${label}</button>`;
  const flip = (id, draw) => { $(id).onclick = () => { $(id).setAttribute('aria-pressed', !isOn(id)); draw(); }; };
  const isOn = id => $(id).getAttribute('aria-pressed') === 'true';

  // Philosophy: swap 30 parts one at a time. The collector rebuilds from what's thrown away.
  LARP.demos.theseus = el => {
    const N = 30, order = Array.from({ length: N }, (_, i) => i * 11 % N); // every part once, scattered
    const hull = 'M16 62Q34 80 62 82H212Q246 80 268 52L262 92Q250 122 212 124H74Q34 122 16 62Z';
    const ship = (x, y, state) => { // state(i): 'old' | 'new' | null (missing)
      const ink = i => ({ old: 'var(--ink)', new: 'var(--halo)' })[state(i)] || 'none';
      let h = `<g transform="translate(${x} ${y + 14})"><path d="M140 82V8M92 16H188" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" fill="none" opacity=".55"/><path d="M96 18H184Q196 44 184 70H96Q108 44 96 18Z" fill="var(--well)" stroke="var(--ink)" stroke-width="1.5"/>`;
      for (let i = 0; i < 6; i++) h += `<path d="M${84 + i * 24} 108l-16 44" stroke="${ink(i) === 'none' ? 'var(--line)' : ink(i)}" stroke-width="4.5" stroke-linecap="round"/>`;
      h += '<g clip-path="url(#th-c)">';
      for (let i = 0; i < 24; i++) { const r = i / 6 | 0, c = i % 6; h += `<rect x="${12 + c * 43 + (r % 2 ? -9 : 0)}" y="${52 + r * 19}" width="42" height="18" fill="${ink(i + 6)}" fill-opacity="${state(i + 6) === 'old' ? .62 + i % 4 * .1 : .8 + i % 3 * .1}"/>`; }
      return h + `</g><path d="${hull}" fill="none" stroke="var(--ink)" stroke-width="2"/><path d="M16 62Q4 40 22 30Q34 26 34 38M268 52q8-12 4-22" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/></g>`;
    };
    el.innerHTML = `<svg viewBox="0 0 640 196" role="img" aria-label="A wooden ship whose parts are being replaced"></svg><output class="big" id="th-r"></output>
      <div class="dials">${dial('th-n', 'Parts replaced', 0, N, 1, 12)}</div><div class="row" style="align-items:center"><p class="note" style="flex:1 1 240px">Dark is original wood. Blue is new.</p>${toggle('th-m', 'Keep the old parts', false)}</div>`;
    const [W, small] = fit(el), svg = el.querySelector('svg');
    const wave = y => `<path d="M0 ${y + 156}q20-9 40 0${'t40 0'.repeat(W / 40 - 1)}" fill="none" stroke="var(--halo)" stroke-width="2"/>`;
    const draw = () => {
      const n = num('th-n'), two = isOn('th-m'), gone = i => order.indexOf(i) < n;
      out('th-n', `${n} of ${N}`);
      $('th-r').textContent = two
        ? n === N ? 'Two ships. One has the history, the other has the wood. Pick one and defend it.' : n ? `Someone has kept ${n} old ${n === 1 ? 'part' : 'parts'}. That isn’t a ship. Yet.` : 'Nothing to keep yet.'
        : n === N ? 'Not one original part left. Is it the same ship?' : n > 20 ? 'Mostly new wood. Still the same ship?' : n > 9 ? 'Getting awkward. When would you stop being sure?' : n ? 'That’s just a repair. Nobody minds.' : 'Theseus’s ship. No argument so far.';
      const x2 = small ? 20 : 340, y2 = small ? 196 : 0;
      svg.setAttribute('viewBox', `0 0 ${W} ${196 + (two ? y2 : 0)}`);
      svg.innerHTML = `<defs><clipPath id="th-c"><path d="${hull}"/></clipPath></defs>${ship(small ? 20 : two ? 24 : 180, 0, i => gone(i) ? 'new' : 'old')}${wave(0)}${two ? `${ship(x2, y2, i => gone(i) ? 'old' : null)}${small ? wave(y2) : ''}<text x="${small ? 160 : 164}" y="188" text-anchor="middle">The one in the harbour</text><text x="${x2 + 140}" y="${y2 + 188}" text-anchor="middle">The one made of old parts</text>` : ''}`;
    };
    wire(el, draw); flip('th-m', draw);
  };

  // Matcha: everything follows from millilitres of water per gram.
  LARP.demos.bowl = el => {
    el.innerHTML = `<svg viewBox="0 0 640 236" role="img" aria-label="A bowl of matcha seen from above"></svg><output class="big" id="bw-r"></output>
      <div class="dials">${dial('bw-g', 'Matcha', 1, 6, .5, 2)}${dial('bw-w', 'Water', 20, 120, 5, 100)}</div>
      <div class="row" style="align-items:center"><p class="note" style="flex:1 1 240px">Ippodo’s thin tea is 2 g to 60 ml. The other cut-offs are rough.</p>${toggle('bw-s', 'Sift the matcha', false)}</div>`;
    if (fit(el, 0, 0, 352)[1]) el.querySelector('svg').setAttribute('viewBox', '206 0 352 236');
    const dots = Array.from({ length: 150 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt(i / 150) * 82; return [320 + r * Math.cos(a), 116 + r * Math.sin(a), 1.4 + i * 7 % 5 * .75]; });
    const draw = () => {
      const g = num('bw-g'), w = num('bw-w'), r = w / g, sift = isOn('bw-s');
      out('bw-g', g + ' g'); out('bw-w', w + ' ml');
      const [text, tea, foam] = r < 6 ? ['That’s a paste. Add water.', '#36591c', 0] : r <= 14 ? ['Koicha, or thick tea. Knead it slowly.', '#44701f', 0] : r < 22 ? ['In between. Too thin for koicha, too thick to foam well.', '#5b8a2b', .35]
        : r <= 40 ? ['Usucha, or thin tea. Whisk hard for 15 seconds.', '#7fae3f', 1] : r <= 60 ? ['A bit weak. More matcha or less water.', '#a3c56b', .4] : ['Green water.', '#c9dba4', 0];
      $('bw-r').textContent = text + (sift ? '' : ' And it’s lumpy.');
      el.querySelector('svg').innerHTML = `<ellipse cx="326" cy="128" rx="116" ry="106" fill="#0a2134" opacity=".18"/><circle cx="320" cy="116" r="108" fill="#22384a"/><circle cx="320" cy="116" r="100" fill="#31506a"/><circle cx="320" cy="116" r="88" fill="${tea}"/>
        ${foam ? `<circle cx="320" cy="116" r="86" fill="#cfe39a" fill-opacity="${foam * .55}"/>${dots.filter((_, i) => i % 10 < foam * 10).map(([x, y, s]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s}" fill="#eef6cf" fill-opacity=".75"/>`).join('')}` : `<path d="M262 82q22-36 62-38" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`}
        ${sift ? '' : [[286, 92, 8], [352, 142, 10], [330, 78, 6], [300, 150, 7], [368, 100, 6], [272, 128, 5]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}" fill="#2f4f17"/><circle cx="${x - s * .3}" cy="${y - s * .3}" r="${s * .35}" fill="#5f8a35"/>`).join('')}
        <g transform="translate(500 34)"><path d="M10 0h28v62H10z" fill="#e6cf97" stroke="#0a2134" stroke-width="1.5"/><path d="M10 60h28" stroke="#0a2134" stroke-width="4"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${11 + i * 2.6} 62Q${-10 + i * 6.8} 100 ${2 + i * 4.4} 142" fill="none" stroke="#c9a95f" stroke-width="2.2"/>`).join('')}</g><text x="524" y="202" text-anchor="middle">Chasen</text>`;
    };
    wire(el, draw); flip('bw-s', draw);
  };

  // DJing: 32 beats of each track, starting together. Lines join beats that should land at once.
  LARP.demos.beatmatch = el => {
    const A = 124, B0 = 128;
    el.innerHTML = `<svg viewBox="0 0 640 176" role="img" aria-label="The beats of two tracks over one phrase"></svg><output class="big" id="bm-r"></output>
      <div class="dials">${dial('bm-p', 'Pitch fader on the new track', -6, 6, .1, 0)}</div><div class="row" style="align-items:center"><p class="note" style="flex:1 1 240px">One phrase: 32 beats. The first track plays at ${A} beats a minute.</p><button class="btn" id="bm-l" type="button">Listen</button></div>`;
    const [W, small] = fit(el, 176), X = t => 20 + t * (W - 40) / 32, bw = small ? 3 : 5; // t in beats of the first track
    let ctx, raf;
    const bpm = () => B0 * (1 + num('bm-p') / 100);
    const stop = () => { cancelAnimationFrame(raf); if (ctx) ctx.close(); ctx = null; if (el.isConnected) { $('bm-l').textContent = 'Listen'; el.querySelector('.head-line').setAttribute('opacity', 0); } };
    const draw = () => {
      if (ctx) stop();
      const b = bpm(), k = A / b, off = 32 * (b / A - 1), p = num('bm-p');
      out('bm-p', `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p).toFixed(1)}%, ${b.toFixed(1)} BPM`);
      const by = Math.abs(off).toFixed(1);
      $('bm-r').textContent = Math.abs(off) < .06 ? 'Locked. That holds for the whole phrase.' : `Too ${off > 0 ? 'fast' : 'slow'}. By the end it’s ${by} ${by === '1.0' ? 'beat' : 'beats'} ${off > 0 ? 'ahead' : 'behind'}.`;
      let h = '<text x="20" y="16">Playing now</text><text x="20" y="172">New track</text>';
      for (let i = 0; i < 32; i++) {
        const xa = X(i), xb = X(i * k), H = i % 4 ? 26 : 40;
        h += `<path d="M${xa} 66L${Math.min(xb, W - 4)} 110" stroke="var(--line)" stroke-width="1.5"/><rect x="${xa - bw / 2}" y="${66 - H}" width="${bw}" height="${H}" rx="2" fill="var(--ink)"/>`;
        if (xb < W - 6) h += `<rect x="${xb - bw / 2}" y="110" width="${bw}" height="${H}" rx="2" fill="var(--halo)"/>`;
      }
      el.querySelector('svg').innerHTML = h + '<path class="head-line" d="M0 22V154" stroke="var(--bad)" stroke-width="2" opacity="0"/>';
    };
    wire(el, draw);
    $('bm-l').onclick = () => {
      if (ctx) { stop(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { $('bm-r').textContent = 'This browser can’t play the sound. The lines show the same thing.'; return; }
      const c = ctx = new AC(), t0 = c.currentTime + .12, end = 32 * 60 / A;
      const kick = (t, f, v) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f / 3.2, t + .1); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .18); };
      for (let i = 0; i < 32; i++) { kick(t0 + i * 60 / A, 160, .55); const tb = i * 60 / bpm(); if (tb < end) kick(t0 + tb, 330, .4); }
      $('bm-l').textContent = 'Stop';
      const line = el.querySelector('.head-line'); line.setAttribute('opacity', 1);
      const step = () => { if (ctx !== c) return; const t = c.currentTime - t0; if (!el.isConnected || t > end) { stop(); return; } line.setAttribute('transform', `translate(${X(Math.max(0, t) * A / 60)} 0)`); raf = requestAnimationFrame(step); };
      step();
    };
  };

  // Watches: the same second, cut into as many steps as the movement makes.
  LARP.demos.sweep = el => {
    const M = [[1, 'Quartz', 'Quartz. One step a second.'], [5, '18,000 an hour', 'Mechanical, five steps a second.'], [6, '21,600 an hour', 'Mechanical, six steps a second.'], [8, '28,800 an hour', 'Mechanical, eight steps a second.'], [10, '36,000 an hour', 'Mechanical, ten steps a second.'], [0, 'Spring Drive', 'Seiko’s Spring Drive. No steps at all.']];
    const big = f => (f - .5) * 52, hand = a => `<path d="M450 208V62" transform="rotate(${a} 450 330)"`;
    el.innerHTML = `<svg viewBox="0 0 640 232" role="img" aria-label="A watch dial, with one second of the hand’s travel enlarged beside it"></svg><output class="big" id="sw-r"></output>
      <div class="dials">${dial('sw', 'What’s inside', 0, 5, 1, 0)}</div><p class="note"><span id="sw-w">On the right</span> is one second, enlarged. Each line is a place the hand stops.</p>`;
    const [W, small] = fit(el, 240, 452), cx = small ? 160 : 120;
    if (small) $('sw-w').textContent = 'Underneath';
    let n = 1;
    const place = t => { const f = t % 1, q = n ? Math.floor(f * n + 1e-6) / n : f, H = el.querySelector('.sec'), Z = el.querySelector('.zoom'); H.setAttribute('transform', `rotate(${(Math.floor(t) % 60 + q) * 6} ${cx} 116)`); Z.setAttribute('transform', `rotate(${big(q)} 450 330)`); };
    wire(el, () => {
      const m = M[num('sw')]; n = m[0]; out('sw', m[1]); $('sw-r').textContent = m[2];
      let h = `<circle cx="${cx}" cy="116" r="104" fill="var(--well)" stroke="var(--ink)" stroke-width="2.5"/>`;
      for (let i = 0; i < 60; i++) h += `<path d="M${cx} ${i % 5 ? 18 : 17}V${i % 5 ? 24 : 32}" stroke="var(--ink)" stroke-width="${i % 5 ? 1 : 3}" transform="rotate(${i * 6} ${cx} 116)"/>`;
      h += `<path d="M${cx} 116V62" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" transform="rotate(304 ${cx} 116)"/><path d="M${cx} 116V36" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" transform="rotate(52 ${cx} 116)"/><path class="sec" d="M${cx} 138V24" stroke="var(--halo)" stroke-width="2.5" stroke-linecap="round"/><circle cx="${cx}" cy="116" r="5" fill="var(--halo)"/>`;
      h += small ? '<g transform="translate(-290 212)">' : '<g>';
      const p = (a, r) => { const t = a * Math.PI / 180; return `${(450 + r * Math.sin(t)).toFixed(1)} ${(330 - r * Math.cos(t)).toFixed(1)}`; };
      h += `<path d="M${p(-26, 282)}A282 282 0 0 1 ${p(26, 282)}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
      if (n) for (let i = 0; i <= n; i++) h += `${hand(big(i / n))} stroke="var(--ink)" stroke-opacity=".38" stroke-width="2.5"/>`;
      else h += `<path d="M${p(-26, 268)}A268 268 0 0 1 ${p(26, 268)}L${p(26, 122)}A122 122 0 0 0 ${p(-26, 122)}Z" fill="var(--ink)" fill-opacity=".16"/>`;
      el.querySelector('svg').innerHTML = h + '<path class="zoom" d="M450 208V56" stroke="var(--halo)" stroke-width="4" stroke-linecap="round"/><text x="450" y="236" text-anchor="middle">One second</text></g>';
      place(8.4);
    });
    if (still.matches) return;
    const step = t => { if (!el.isConnected) return; place(t / 1000); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  // Run club: your pace against 1:59:30.
  LARP.demos.pace = el => {
    const KM = 42.195, REC = 7170;
    const hms = s => { s = Math.round(s); const h = s / 3600 | 0, m = (s % 3600) / 60 | 0, r = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`; };
    const who = (x, fill, up, label) => `<g transform="translate(${x} 0)"><path d="M0 ${up ? 62 : 82}V${up ? 46 : 98}" stroke="${fill}" stroke-width="2"/><circle cy="72" r="9" fill="${fill}" stroke="#fff" stroke-width="2.5"/><text y="${up ? 38 : 114}" text-anchor="${x > W - 90 ? 'end' : x < 50 ? 'start' : 'middle'}" x="${x > W - 90 ? 9 : x < 50 ? -9 : 0}">${label}</text></g>`;
    el.innerHTML = `<svg viewBox="0 0 640 152" role="img" aria-label="Where you are on the course when Sawe finishes"></svg><output class="big" id="pc-r"></output><p id="pc-t"></p>
      <div class="dials">${dial('pc', 'Your pace', 210, 510, 5, 360)}</div><div class="row" style="align-items:center"><p class="note" style="flex:1 1 240px">Assumes you hold the same pace to the end. You won’t.</p><button class="btn" id="pc-g" type="button">Run the race</button></div>`;
    const [W] = fit(el, 152), X = k => 24 + k / KM * (W - 56);
    let raf;
    const course = t => {
      const p = num('pc');
      el.querySelector('svg').innerHTML = `<path d="M${X(0)} 72H${X(KM)}" stroke="var(--ink)" stroke-width="2.5"/>${[[0, 'Start'], [10, '10'], [21.1, 'Half'], [30, '30'], [KM, '42.2 km']].map(([k, l]) => `<path d="M${X(k)} 66v12" stroke="var(--ink)" stroke-width="2"/><text x="${k === KM ? X(k) + 9 : k ? X(k) : 15}" y="144" text-anchor="${k === KM ? 'end' : k ? 'middle' : 'start'}">${l}</text>`).join('')}${who(X(t / p), 'var(--halo)', false, 'You')}${who(X(t / REC * KM), 'var(--ink)', true, t === REC ? 'Sawe, 1:59:30' : 'Sawe')}`;
    };
    wire(el, () => {
      cancelAnimationFrame(raf);
      const p = num('pc'), left = KM - REC / p;
      out('pc', `${hms(p)} /km, ${hms(p * 1.609344)} /mile`);
      $('pc-r').textContent = `A ${hms(p * KM)} marathon. When Sawe finishes, you still have ${left.toFixed(1)} km to go.`;
      $('pc-t').textContent = `That’s 5 km in ${hms(p * 5)}, 10 km in ${hms(p * 10)} and a half marathon in ${hms(p * KM / 2)}.`;
      course(REC);
    });
    $('pc-g').onclick = () => {
      cancelAnimationFrame(raf); if (still.matches) return;
      const t0 = performance.now(), step = t => { if (!el.isConnected) return; const k = Math.min(1, Math.max(0, t - t0) / 3200); course(k === 1 ? REC : k * REC); if (k < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
  };
}
