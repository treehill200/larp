// One small working model per course. Each gets an empty element and fills it.
{
  const dial = (id, label, min, max, step, value) => `<label for="${id}"><span>${label}<output id="${id}-o"></output></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  const wire = (el, draw) => { el.addEventListener('input', draw); draw(); };
  const $ = id => document.getElementById(id), num = id => +$(id).value;
  const out = (id, t) => { $(id + '-o').textContent = t; };

  // F1: you start 1.5 s behind, stop first, and the rival stops two laps later.
  LARP.demos.undercut = el => {
    const car = (x, y, fill, name) => `<g transform="translate(${x} ${y})"><g fill="var(--ink)"><rect x="-31" y="-13" width="12" height="6" rx="2"/><rect x="-31" y="7" width="12" height="6" rx="2"/><rect x="14" y="-12" width="10" height="5" rx="2"/><rect x="14" y="7" width="10" height="5" rx="2"/></g><path fill="${fill}" stroke="var(--ink)" d="M-37-9h4v5l12-3 14-2 8 5 22 2 4-6h5V8h-5l-4-6-22 2-8 5-14-2-12-3v5h-4z"/><text y="-22" text-anchor="middle">${name}</text></g>`;
    el.innerHTML = `<svg viewBox="0 0 640 118" role="img" aria-label="Track position after both cars have stopped"></svg><output class="big" id="uc-r"></output>
      <div class="dials">${dial('uc-d', 'Pace their old tyres have lost', 0, 2.5, .1, 1.4)}${dial('uc-w', 'Time you lose warming new tyres', 0, 3, .1, .6)}</div>
      <p class="note">Simplified: you begin 1.5 s behind and stop now. They stop two laps later. Both stops take the same time.</p>`;
    wire(el, () => {
      const d = num('uc-d'), w = num('uc-w'), gap = 2 * d - w - 1.5, a = Math.abs(gap).toFixed(1);
      out('uc-d', d.toFixed(1) + ' s a lap'); out('uc-w', w.toFixed(1) + ' s');
      $('uc-r').textContent = a === '0.0' ? 'Dead level. This is why they rehearse pit stops.' : gap > 0 ? `The undercut works. You come out ${a} s ahead.` : `It fails. You’re still ${a} s behind.`;
      const x = 320, s = Math.max(-1, Math.min(1, gap / 4.5)) * 225;
      el.querySelector('svg').innerHTML = `<path d="M0 34H640M0 104H640" stroke="var(--ink)" stroke-width="1.5"/><path d="M0 69H640" stroke="var(--line)" stroke-width="2" stroke-dasharray="16 14"/>${car(x, 52, 'var(--well)', '')}${car(x + s, 87, 'var(--halo)', '')}<text x="${x}" y="24" text-anchor="middle">Rival</text><text x="${x + s + (s > 0 ? 46 : -46)}" y="92" text-anchor="${s > 0 ? 'start' : 'end'}">You</text>`;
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
    const X = e => 62 + (e - 14) / 12 * 560, Y = t => 214 - (t - .8) / 1 * 200;
    wire(el, () => {
      const g = num('ex-g'), r = num('ex-w'), E = 14.6 + g / 100 * 10.8, T = E / (r - 2);
      out('ex-g', g < 34 ? 'Coarse' : g < 67 ? 'Medium' : 'Fine'); out('ex-w', r + ' g');
      const taste = E < 18 ? 'Sour. Grind finer.' : E > 22 ? 'Bitter. Grind coarser.' : T > 1.35 ? 'Balanced, but strong. Add water.' : T < 1.15 ? 'Balanced, but weak. Use less water.' : 'That’s a good cup. Stop touching it.';
      $('ex-r').textContent = taste;
      const cy = Math.max(12, Math.min(214, Y(T)));
      el.querySelector('svg').innerHTML = `<rect x="${X(18)}" y="${Y(1.35)}" width="${X(22) - X(18)}" height="${Y(1.15) - Y(1.35)}" fill="var(--halo)" fill-opacity=".24" stroke="var(--halo)" stroke-width="1.5"/>
        <path d="M62 14V214H622" fill="none" stroke="var(--ink)" stroke-width="1.5"/>${[14, 16, 18, 20, 22, 24, 26].map(e => `<path d="M${X(e)} 214v6" stroke="var(--ink)"/><text x="${X(e)}" y="235" text-anchor="middle">${e}%</text>`).join('')}${[.8, 1, 1.2, 1.4, 1.6, 1.8].map(t => `<path d="M62 ${Y(t)}h-6" stroke="var(--ink)"/><text x="50" y="${Y(t) + 4}" text-anchor="end">${t.toFixed(1)}%</text>`).join('')}
        <text x="622" y="256" text-anchor="end">Extraction: how much of the coffee dissolved</text><text x="74" y="22">Strength</text><text x="${X(16)}" y="204" text-anchor="middle">Sour</text><text x="${X(24)}" y="204" text-anchor="middle">Bitter</text>
        <circle cx="${X(E)}" cy="${cy}" r="9" fill="var(--ink)" stroke="#fff" stroke-width="2.5"/>`;
    });
  };

  // Film: a real perspective model. Focal length follows distance, so the figure never changes size.
  LARP.demos.dolly = el => {
    el.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="A figure in a corridor. The corridor stretches while the figure stays the same size."></svg>
      <div class="dials">${dial('dz', 'Camera distance', 0, 100, 1, 78)}</div><div class="row" style="align-items:center"><p class="note" id="dz-n" style="flex:1 1 260px"></p><button class="btn" id="dz-p" type="button">Play the shot</button></div>`;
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
      const top = Math.max(c, ...pts), X = i => 8 + i / 36 * 624, Y = v => 158 - v / top * 132, line = pts.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
      const col = fate === 'dead' ? 'var(--bad)' : 'var(--halo)', e = fate === 'dead' ? pts.length - 1 : fate ? at - 1 : pts.length - 1;
      el.querySelector('svg').innerHTML = `<path d="${line}L${X(pts.length - 1)} 158L8 158z" fill="${col}" fill-opacity=".2"/><path d="${line}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/><path d="M8 158H632" stroke="var(--ink)" stroke-width="1.5"/>${[0, 6, 12, 18, 24, 30, 36].map(i => `<path d="M${X(i)} 158v6" stroke="var(--ink)"/><text x="${X(i)}" y="180" text-anchor="${i ? i === 36 ? 'end' : 'middle' : 'start'}">${i ? i : 'Now'}</text>`).join('')}<circle cx="${X(e)}" cy="${Y(pts[e])}" r="7" fill="${col}" stroke="#fff" stroke-width="2.5"/><text x="632" y="18" text-anchor="end">Cash, by month</text>`;
    });
  };
}
