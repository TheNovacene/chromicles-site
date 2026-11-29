/* Deux's laboratory: one experiment per specimen. Conceptual demonstrations only; every number is illustrative. */
(function () {
  'use strict';
  const { h, S, slider, button, check, reduced } = window.CHROM.util, L = window.CHROM.labs;
  const say = () => h('p', { class: 'say', 'aria-live': 'polite' });
  const sub = t => h('h3', { class: 'lab-sub', text: t });
  function readout(labels) {
    const el = h('div', { class: 'readout' }), cells = labels.map(t => { const b = h('b', { text: '–' }); el.append(h('div', {}, b, t)); return b; });
    el.set = (...v) => v.forEach((x, i) => { cells[i].textContent = x; }); return el;
  }
  const rad = d => d * Math.PI / 180;
  const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

  /* 001 — The Elsewhere Root */
  L.s001 = root => {
    let st;
    const svg = S('svg', { viewBox: '0 0 520 310', role: 'img', 'aria-label': 'Two potted plants. Their distance, leaves and flowers follow the controls.' });
    const msg = say(), ro = readout(['Lilac: leaves grown alone', 'Lilac: leaves after the other flowered', 'Golden: leaves grown alone', 'Golden: leaves after the other flowered']);
    const dist = slider('Distance between the pots', 0, 100, 100, v => v <= 10 ? 'side by side' : v > 66 ? 'separate places' : 'nearer', v => { st.d = v; draw(place()); });
    const place = () => st.d <= 10 ? 'Side by side. Both flourish. Nothing intertwines; neither plant surrenders a root.' : st.d > 66 ? 'Separate pots. Both flourish independently. No measurable distress. At this distance the exchange is intermittent; neither ceases to be itself.' : 'Nearer. Both continue growing.';
    function plant(x, p, col, dark) {
      const g = S('g', { transform: `translate(${x},0)` }), n = Math.min(9, p.own + p.got), top = 204 - n * 13;
      g.append(S('path', { d: `M0 214V${top}`, stroke: '#5f7a52', 'stroke-width': 3, fill: 'none' }));
      for (let i = 0; i < n; i++) { const y = 206 - i * 13, s = i % 2 ? 1 : -1; g.append(S('path', { d: `M0 ${y}q${s * 20}-13 ${s * 34} 1q${-s * 15} 11 ${-s * 34}-1z`, fill: i >= p.own ? '#a9cfae' : '#7f9f72', stroke: '#4f6b45', 'stroke-width': 1 })); }
      if (p.fl) for (let k = 0; k < 5; k++) g.append(S('ellipse', { cx: 0, cy: top - 13, rx: 7, ry: 15, fill: col, stroke: dark, 'stroke-width': 1, transform: `rotate(${k * 72} 0 ${top})` }));
      if (p.fl) g.append(S('circle', { cx: 0, cy: top, r: 4, fill: '#d9a93a' }));
      g.append(S('path', { d: 'M-34 236h68l-10 56h-48z', fill: '#c9986c', stroke: '#7a5a3a', 'stroke-width': 1.5 }));
      g.append(S('ellipse', { cx: 0, cy: 230, rx: 27, ry: 17, fill: '#eadfc6', stroke: '#7a5a3a', 'stroke-width': 1.3 }));
      return g;
    }
    function draw(text) {
      const off = 62 + st.d * 1.3, xa = 260 - off, xb = 260 + off;
      svg.replaceChildren(S('line', { x1: 10, y1: 292, x2: 510, y2: 292, stroke: '#8f877a', 'stroke-width': 1 }));
      if (st.pulse) svg.append(S('path', { d: `M${xa} 120Q260 ${40 + st.d * .4} ${xb} 120`, fill: 'none', stroke: '#2f6590', 'stroke-width': 1.6, 'stroke-dasharray': st.d > 66 ? '1 12' : '2 6', 'stroke-linecap': 'round' }));
      svg.append(plant(xa, st.a, '#b7a3d9', '#6d5a96'), plant(xb, st.b, '#f0d778', '#a8862a'));
      if (st.third) svg.append(S('path', { d: 'M260 292V236', stroke: '#5f7a52', 'stroke-width': 2.4 }), S('path', { d: 'M260 236l-5-22 5-12 5 12z', fill: '#d9a93a', stroke: '#7a5a1e' }), S('path', { d: 'M256 226q-22-12-30 2q16 4 30 4zM264 226q22-12 30 2q-16 4-30 4z', fill: '#fbf7ee', stroke: '#7a5a3a', 'stroke-width': 1 }));
      ro.set(st.a.own, st.a.got, st.b.own, st.b.got);
      if (text) msg.innerHTML = text;
    }
    function flower(me, other, name, otherName) {
      me.fl = true; st.count++;
      const reaches = st.d <= 66 || st.count % 2 === 0; st.pulse = reaches;
      let t = `The ${name} one flowers. `;
      if (reaches && other.own + other.got < 9) { other.got++; t += `The ${otherName} one grows a new leaf.`; } else if (reaches) t += `The ${otherName} one is already full of leaves, and seems terribly pleased.`; else t += `Nothing arrives this time. The ${otherName} one carries on growing anyway.`;
      if (st.a.fl && st.b.fl) t += ' The flowers are entirely different. Neither attempts to resemble the other.';
      if (!st.third && st.d <= 10 && st.a.fl && st.b.fl) { st.third = true; t += ' <em>An unfamiliar shoot appears in the space between them. It does not belong to either plant.</em>'; }
      draw(t);
    }
    function reset() { st = { d: 100, a: { own: 3, got: 0, fl: false }, b: { own: 3, got: 0, fl: false }, count: 0, pulse: false, third: false }; dist.set(100); draw(place()); }
    root.append(h('div', { class: 'stage' }, svg, h('div', { class: 'controls' }, dist,
      h('div', { class: 'row' }, button('The lilac one flowers', () => flower(st.a, st.b, 'lilac', 'golden')), button('The golden one flowers', () => flower(st.b, st.a, 'golden', 'lilac'))),
      h('div', { class: 'row' }, button('Let a day pass', () => { [st.a, st.b].forEach(p => { if (p.own + p.got < 9) p.own++; }); st.pulse = false; draw('A day passes. Each grows a leaf of its own, wherever it is.'); }, 'quiet'), button('Reset', reset, 'quiet')))),
      msg, ro, h('p', { class: 'caption', style: 'margin-top:1rem', text: 'Conclusion: The arrangement changes. The benefit need not.' }));
    reset();
  };

  /* 002 — The Three Nearly Habitable Planets */
  L.s002 = root => {
    const P = [{ n: 'I', name: 'The first planet', says: 'TOO HOT', col: '#e59a4a', line: '“Not for us,” said the inhabitants, who were small glass moths and had never been warmer.' },
    { n: 'II', name: 'The second planet', says: 'TOO COLD', col: '#a9c4dd', line: '“Would you mind?” asked a passing glacier. “We’re trying to preserve something.”' },
    { n: 'III', name: 'The third planet', says: 'JUST RIGHT', col: '#8fb59a', line: 'Atmosphere: breathable. Gravity: agreeable. Temperature: just right.' }];
    const F = [['Subject', 'Goldilocks, a small spacecraft'], ['Action', 'To land'], ['Resource', 'This surface, where a moon is resting while its orbit is repaired'], ['Purpose', 'To stay a while'], ['Context', 'The moon, the planet and the inhabitants are affected'], ['Expiry', 'Until Wednesday. Then ask again']];
    let st;
    const svg = S('svg', { viewBox: '0 0 520 300', role: 'img', 'aria-label': 'A planet, a small moon and a spacecraft' });
    const msg = say(), ro = readout(['The computer’s reading', 'Permission']);
    const list = h('div', { class: 'tbl' }), pick = h('div', { class: 'seg', role: 'group', 'aria-label': 'Planet' });
    const permitted = () => st.asked === 6 && !st.expired;
    const bAsk = button('Ask the planet', () => {
      if (st.broken) return draw('The planet is looking at its moon. Put that back first.');
      if (st.expired) { st.expired = false; st.asked = 5; }
      if (st.asked < 6) st.asked++;
      draw(st.asked < 6 ? `The planet answers one question: ${F[st.asked - 1][0].toLowerCase()}. Required information is still missing, so the answer to landing is still no.` : 'Everything required is now agreed. <em>“Ask me on Wednesday,” said the planet.</em>');
    });
    const bLand = button('Land', () => {
      const p = P[st.p];
      if (st.landed) return draw('Goldilocks is already on the surface.');
      if (st.p !== 2) return draw(`The computer will not land here: ${p.says}. That is an opinion about the spacecraft, not a fact about the planet.`);
      if (st.broken) return draw('There is a broken moon where the landing site used to be.');
      st.landed = true;
      if (permitted()) draw('Landed, by agreement. Nothing is broken. The grant runs until Wednesday; after that the question is asked again.');
      else { st.broken = true; st.repair = 0; draw('“Perfect,” said Goldilocks, and landed. The landing broke a small moon. The planet opened one eye. <em>“Did you ask?” “I checked the temperature.” “That wasn’t what I asked.”</em>'); }
    });
    const bFix = button('Help put the moon back', () => {
      if (!st.broken) return draw('The moon is in one piece.');
      st.repair++;
      if (st.repair < 3) draw(['Day one. Two ladders.', 'Day two. A remarkably patient asteroid.'][st.repair - 1]);
      else { st.broken = false; st.landed = false; draw('Day three. The moon is back. “Am I allowed to stay?” “We can discuss it.” Repair can be a form of belonging; it is still not permission.'); }
    }, 'quiet');
    const bWeek = button('Let a week pass', () => { if (st.asked === 6 && !st.expired) { st.expired = true; st.landed = false; draw('It is past Wednesday. The grant has lapsed. Suitability has not changed. Permission has.'); } else draw('A week passes. The temperature is still just right. Nothing has been agreed.'); }, 'quiet');
    function draw(text) {
      const p = P[st.p];
      svg.replaceChildren(S('circle', { cx: 230, cy: 178, r: 108, fill: p.col, stroke: '#5c564d', 'stroke-width': 1.5 }));
      svg.append(st.broken ? S('path', { d: 'M186 150q20 8 40 0', fill: 'none', stroke: '#2b2823', 'stroke-width': 2 }) : S('path', { d: 'M186 152q20-9 40 0', fill: 'none', stroke: '#2b2823', 'stroke-width': 2 }));
      if (st.broken) svg.append(S('circle', { cx: 206, cy: 158, r: 5, fill: '#2b2823' }));
      svg.append(S('path', { d: 'M240 152q20-9 40 0', fill: 'none', stroke: '#2b2823', 'stroke-width': 2 }));
      if (st.p === 2) {
        svg.append(S('circle', { cx: 360, cy: 92, r: 30, fill: '#ddd5c4', stroke: '#5c564d', 'stroke-width': 1.5 }));
        if (st.broken) { svg.append(S('path', { d: 'M344 70l12 18-8 10 14 18', fill: 'none', stroke: '#2b2823', 'stroke-width': 1.6 })); for (let i = 0; i < st.repair; i++) svg.append(S('path', { d: `M${382 + i * 9} 130V62M${388 + i * 9} 130V62` + [70, 84, 98, 112].map(y => `M${382 + i * 9} ${y}h6`).join(''), stroke: '#7a5a3a', 'stroke-width': 1.2, fill: 'none' })); }
      }
      const cx = st.landed ? 348 : 452, cy = st.landed ? 74 : 44;
      svg.append(S('path', { d: `M${cx - 14} ${cy + 10}h28l-14-30z`, fill: '#c9a15f', stroke: '#5c564d', 'stroke-width': 1.3, transform: st.landed ? `rotate(24 ${cx} ${cy})` : '' }));
      svg.append(S('text', { x: 20, y: 30, 'font-size': 15, 'font-style': 'italic', fill: '#2b2823', text: p.name }));
      ro.set(p.says, permitted() ? 'ALLOW until Wed.' : 'DENY');
      list.innerHTML = '<table class="kv">' + F.map(([k, v], i) => `<tr><th scope="row">${k}</th><td>${st.p === 2 && i < st.asked ? (st.expired && i === 5 ? 'Lapsed' : v) : '—'}</td></tr>`).join('') + '</table>';
      [...pick.children].forEach((b, i) => b.setAttribute('aria-pressed', i === st.p));
      msg.innerHTML = text || p.line;
    }
    function reset(p) { st = { p: p == null ? 2 : p, asked: 0, expired: false, landed: false, broken: false, repair: 0 }; draw(); }
    P.forEach((p, i) => pick.append(h('button', { type: 'button', text: p.n + (i === 2 ? ' · Just right?' : i ? ' · Too cold' : ' · Too hot'), onclick: () => reset(i) })));
    root.append(pick, h('div', { class: 'stage', style: 'margin-top:1rem' }, svg, h('div', { class: 'controls' }, ro, h('p', { class: 'formula', style: 'white-space:normal;font-size:.76rem;margin:.2rem 0;padding:.45rem .5rem', text: 'permit = policy(subject, action, resource, purpose, context, expiry)' }), list,
      h('div', { class: 'row' }, bAsk, bLand), h('div', { class: 'row' }, bFix, bWeek, button('Start again', () => reset(), 'quiet')))), msg);
    reset();
  };

  /* 003 — The Polymirror */
  L.s003 = root => {
    const R = ['Engineer', 'Poet', 'Biscuit maker', 'Biscuit'];
    let st;
    const svg = S('svg', { viewBox: '0 0 520 330', role: 'img', 'aria-label': 'Colin standing in a ring of mirrors' });
    const msg = say(), ro = readout(['Mirrors in the circle', 'Different reflections showing']);
    const echo = slider('How strongly each mirror repeats the commonest reflection', 0, 100, 0, v => v + '%', v => { st.echo = v; });
    const dis = check('Colin may disagree with a reflection', true, v => { st.dis = v; });
    const common = () => { const c = [0, 0, 0, 0]; st.m.forEach(x => c[x]++); return c.indexOf(Math.max(...c)); };
    const kinds = () => new Set(st.m).size;
    function draw(text) {
      svg.replaceChildren();
      const n = st.m.length;
      st.m.forEach((x, i) => {
        const a = rad(i * 360 / n - 90), cx = 260 + 180 * Math.cos(a), cy = 165 + 118 * Math.sin(a);
        const pts = Array.from({ length: 6 }, (_, k) => `${cx + 46 * Math.cos(rad(k * 60))},${cy + 34 * Math.sin(rad(k * 60))}`).join(' ');
        svg.append(S('polygon', { points: pts, fill: st.inside ? '#eef3f6' : '#e4d8be', stroke: '#5c564d', 'stroke-width': 1.3 }));
        if (st.inside) svg.append(S('text', { x: cx, y: cy + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-style': 'italic', fill: '#1f4a6c', text: R[x] }));
      });
      const cx = st.inside ? 260 : 486, cy = st.inside ? 165 : 296;
      svg.append(S('ellipse', { cx, cy: cy + 6, rx: 17, ry: 21, fill: '#9b978e', stroke: '#4a463f' }), S('circle', { cx, cy: cy - 18, r: 10, fill: '#8c887f', stroke: '#4a463f' }), S('path', { d: `M${cx - 12} ${cy - 23}q12-12 25 0l4 2h-30z`, fill: '#6e5a45' }), S('path', { d: `M${cx + 9} ${cy - 17}l9 3-9 2z`, fill: '#c9986c' }));
      svg.append(S('text', { x: cx, y: cy + 44, 'text-anchor': 'middle', 'font-size': 12, fill: '#5c564d', text: 'Colin' }));
      ro.set(n, st.inside ? `${kinds()} of 4` : 'none');
      if (text) msg.innerHTML = text;
    }
    function look() {
      if (!st.inside) return draw('The mirrors are blank. There is nobody in the circle to reflect.');
      const c = common();
      st.m = st.m.map(() => Math.random() * 100 < st.echo ? c : Math.floor(Math.random() * 4));
      if (st.dis && kinds() === 1 && st.m.length > 1) st.m[Math.floor(Math.random() * st.m.length)] = (st.m[0] + 1 + Math.floor(Math.random() * 3)) % 4;
      const k = kinds();
      draw(k === 1 ? `Every mirror now shows the ${R[st.m[0]].toLowerCase()}. One reflection has become so authoritative that it crowds out the rest. The lexicon calls this <em>mirror capture</em>.` : st.dis && st.echo > 70 ? 'The mirrors lean towards one reflection. Colin disagrees with it, and one facet changes. Correction keeps more than one account alive.' : 'Several reflections may be meaningful at once. None must defeat the others in order to exist.');
    }
    function reset() { st = { m: [0, 1, 2, 3], echo: 0, dis: true, inside: true }; echo.set(0); dis.input.checked = true; step.textContent = 'Step out of the circle'; draw('Four facets, four Colins. No individual reflection constitutes a complete account.'); }
    const step = button('Step out of the circle', () => {
      st.inside = !st.inside; step.textContent = st.inside ? 'Step out of the circle' : 'Step back in';
      draw(st.inside ? 'Colin steps back in. The mirrors resume.' : `“I already know where I’m going,” said Colin. “Out.” All ${words[st.m.length]} mirrors went blank. <em>Deux recorded this as a failure of the apparatus. Ordinary recorded it as a successful walk.</em>`);
    });
    root.append(h('div', { class: 'stage' }, svg, h('div', { class: 'controls' },
      h('div', { class: 'row' }, button('Add a mirror', () => { if (st.m.length < 8) { st.m.push(Math.floor(Math.random() * 4)); draw(st.m.length === 8 ? 'Deux fetched an eighth. More mirrors; no more Colin than before.' : 'Another mirror. Another reflection; not a more complete Colin.'); } else draw('“How many of these have you got?” asked Colin.'); }), button('Take one away', () => { if (st.m.length > 1) { st.m.pop(); draw('One mirror fewer.'); } }, 'quiet')),
      echo, dis, h('div', { class: 'row' }, button('Look again', look), step, button('Reset', reset, 'quiet')))), msg, ro);
    reset();
  };

  /* 004 — The Wanting Ooze */
  L.s004 = root => {
    const O = { feather: ['A feather', 'The ooze touched the feather and grew a sail. It was not a feather. It was not quite a sail either.', 'a sail, not quite', 'Schlurrp.'],
      fork: ['A tuning fork', 'Seven bubbles appeared, each with a different pitch. The eighth made no sound at all, but changed colour.', 'seven bubbles and an eighth', 'Plip.'],
      biscuit: ['A biscuit', 'The ooze grew a tiny translucent staircase around the biscuit without eating it. Colin was delighted.', 'a translucent staircase', 'Squelch.'],
      question: ['A question', '“What would you be if nobody had ever seen you?” The ooze produced two spirals and a third thing for which Deux had no word.', 'two spirals and a third thing', 'Frrrp. Pop.'] };
    let recent = [], grey = false, timer = null;
    const blob = h('div', { class: 'blob', role: 'img', 'aria-label': 'The ooze' }), made = h('div', { class: 'made', 'aria-live': 'polite' }), msg = say(), snd = h('p', { class: 'sound', 'aria-hidden': 'true', html: '&nbsp;' });
    const rest = button('Put the instruments away', () => {
      if (!grey) { msg.textContent = 'The instruments are put away. The ooze moves towards the warmth, then changes its mind and moves towards the shade.'; return; }
      msg.textContent = 'They put the instruments away. Colin sat beside it, eating his biscuit very quietly. For a long while nothing happened.';
      clearTimeout(timer);
      timer = setTimeout(() => { if (!root.isConnected) return; grey = false; blob.classList.remove('grey'); made.append(h('span', { class: 'arch', text: 'a little blue arch' })); snd.textContent = 'Plop.'; msg.innerHTML = 'Then, quite without assistance, the ooze grew a little blue arch. <em>Rest appears to be an active ingredient. And it is allowed to do nothing.</em>'; }, reduced ? 800 : 5200);
    }, 'quiet');
    function overwhelm(text) { grey = true; blob.classList.add('grey'); snd.innerHTML = '&nbsp;'; msg.innerHTML = text + ' The ooze went grey. It folded itself into a small, unremarkable blob. <em>“It has stopped being creative,” said Deux. “It has stopped being available,” said Ordinary.</em>'; }
    function offer(k) {
      if (grey) { clearTimeout(timer); msg.textContent = 'It is not available. Whatever was beginning has stopped. Put the instruments away, and wait.'; return; }
      const now = Date.now(); recent = recent.filter(t => now - t < 9000); recent.push(now);
      if (recent.length >= 4) { recent = []; return overwhelm('Four offerings, one straight after another.'); }
      made.append(h('span', { text: O[k][2] })); snd.textContent = O[k][3]; msg.textContent = O[k][1];
    }
    root.append(h('div', { class: 'stage one' }, h('div', {}, blob, snd, made),
      h('div', { class: 'controls' }, h('div', { class: 'row' }, Object.keys(O).map(k => button(O[k][0], () => offer(k)))),
        h('div', { class: 'row' }, button('Everything at once', () => { if (!grey) overwhelm('A bell, a poem, three feathers and seventeen questions at once.'); }, 'quiet'), rest, button('Clear the bench', () => { clearTimeout(timer); grey = false; recent = []; blob.classList.remove('grey'); made.replaceChildren(); snd.innerHTML = '&nbsp;'; msg.textContent = 'It has no eyes, no ears and no recognisable brain. It does, however, have an opinion about the windowsill.'; }, 'quiet')))), msg);
    msg.textContent = 'It has no eyes, no ears and no recognisable brain. It does, however, have an opinion about the windowsill.';
  };

  /* 005 — The Recursive Nautilus */
  L.s005 = root => {
    const NOUN = { feather: 'sail', bell: 'bell', biscuit: 'pantry', question: 'staircase' }, PRE = { bell: 'singing' }, SUF = { feather: 'with wings', biscuit: 'with shelves', question: 'that leads somewhere' };
    const NAME = { feather: 'A feather', bell: 'A bell', biscuit: 'A biscuit', question: 'A question' };
    let seq = [], refused = false;
    const compose = s => { if (!s.length) return 'a grain of sand'; const pre = [...new Set(s.slice(1).filter(x => PRE[x]).map(x => PRE[x]))], suf = [...new Set(s.slice(1).filter(x => SUF[x]).map(x => SUF[x]))]; return ['a', ...pre, NOUN[s[0]], suf.join(' and ')].filter(Boolean).join(' '); };
    const svgA = S('svg', { viewBox: '0 0 250 230', role: 'img' }), svgB = S('svg', { viewBox: '0 0 250 230', role: 'img' });
    const listA = h('ol', {}), listB = h('ol', {}), msg = say();
    function shell(svg, s, label) {
      svg.replaceChildren(); svg.setAttribute('aria-label', `${label}: ${s.length + 1} chambers, the newest holding ${compose(s)}`);
      let d = ''; for (let a = 0; a <= 560; a += 10) { const r = 10 + a * .16, x = 125 + r * Math.cos(rad(a)), y = 118 + r * Math.sin(rad(a)); d += (a ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
      svg.append(S('path', { d, fill: 'none', stroke: '#b89a5a', 'stroke-width': 2 }));
      for (let i = 0; i <= s.length + 1; i++) {
        const a = 60 + i * 78, r = 10 + a * .16, x = 125 + r * Math.cos(rad(a)), y = 118 + r * Math.sin(rad(a)), next = i === s.length + 1;
        svg.append(S('circle', { cx: x, cy: y, r: 11, fill: next ? 'none' : '#fbf7ee', stroke: '#5c564d', 'stroke-width': 1.2, 'stroke-dasharray': next ? '3 3' : null }));
        svg.append(S('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#5c564d', text: next ? '?' : i + 1 }));
      }
      svg.append(S('text', { x: 8, y: 20, 'font-size': 14, 'font-style': 'italic', fill: '#2b2823', text: label }));
    }
    function draw(text) {
      const rev = seq.slice().reverse();
      shell(svgA, seq, 'First shell'); shell(svgB, rev, 'Second shell');
      const items = s => [h('li', { text: 'a grain of sand' })].concat(s.map((_, i) => h('li', { text: compose(s.slice(0, i + 1)) + '  (' + NAME[s[i]].toLowerCase() + ')' })));
      listA.replaceChildren(...items(seq)); listB.replaceChildren(...items(rev));
      const a = compose(seq), b = compose(rev);
      msg.innerHTML = text || (seq.length === 0 ? 'Two young shells, each beside an identical grain of sand. Offer them something.' : seq.length === 1 ? `Both shells grew ${a}. With one offering there is only one order.` : a === b ? `Both shells ended with ${a}. This time the order made no difference.` : `One grew <em>${a}</em>. The other grew <em>${b}</em>. “Same ingredients,” said Deux. “Different afternoons,” said Ordinary.`);
    }
    const again = button('Start again', () => {
      if (!refused && seq.length) { refused = true; again.textContent = 'Fetch two young shells'; return draw('Neither specimen could be persuaded to start again.'); }
      seq = []; refused = false; again.textContent = 'Start again'; draw();
    }, 'quiet');
    root.append(h('p', { class: 'caption', text: 'Each offering goes to the first shell in the order you choose, and to the second shell in the opposite order.' }),
      h('div', { class: 'row', style: 'margin:.6rem 0 1rem' }, Object.keys(NAME).map(k => button(NAME[k], () => { if (seq.length < 5) { seq.push(k); draw(); } else draw('The shell is still forming its outermost chamber. Five offerings is enough for one afternoon.'); })),
        button('Ask for the original input', () => draw('“I only need the original input,” said the scientist. Both shells began with the same grain of sand. Colin looked at him. <em>“Wey aye, pet. That’s not how shells work.”</em>'), 'quiet'), again),
      h('div', { class: 'stage', style: 'grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))' }, h('div', {}, svgA, listA), h('div', {}, svgB, listB)), msg);
    draw();
  };

  /* 006 — The Tessellating Lizards */
  L.s006 = root => {
    const N = 9, BLUE = 4 * N + 6, G = ['❀', '⌂', '♪', '✶', '❦'];
    let space = 0, away = false, emerged = false, busy = false;
    const grid = h('div', { class: 'grid-liz', role: 'img', 'aria-label': 'A colony of interlocking lizards', style: `grid-template-columns:repeat(${N},1fr)` });
    const cells = Array.from({ length: N * N }, (_, i) => grid.appendChild(h('i', { class: i === BLUE ? 'blue' : '' })));
    const msg = say(), ro = readout(['Space between participants', 'How far a sneeze can travel']);
    const reach = () => space === 0 ? Infinity : Math.ceil(3 / (space / 8));
    function paint(text) {
      grid.style.setProperty('--gap', space / 2.4 + 'px');
      cells.forEach((c, i) => { const on = emerged && space >= 6 && (i * 7 + 3) % 5 === 0 && i !== BLUE; c.classList.toggle('grown', on); if (on) c.dataset.g = G[i % G.length]; });
      cells[BLUE].classList.toggle('away', away);
      ro.set(space + ' units', space === 0 ? 'the whole enclosure' : Math.min(16, reach()) + (reach() === 1 ? ' lizard' : ' lizards'));
      if (text) msg.innerHTML = text;
    }
    const sp = slider('Space between participants', 0, 24, 0, v => v, v => { space = v; paint(v === 0 ? 'No gaps. No overlaps. The pattern is flawless.' : emerged && v >= 6 ? 'Something is growing in the gaps. It does not belong to any individual lizard.' : 'A small amount of unoccupied space.'); });
    const em = check('Allow gardens and staircases to emerge', false, v => { emerged = v; paint(v ? (space >= 6 ? 'Some gaps become gardens. Some become passageways. One becomes an extremely unsuccessful biscuit shop. <em>The colony has ceased to be a mathematically exact tessellation. It has become an ecosystem.</em>' : 'There is no room for anything to grow. Leave some space first.') : 'The gaps are empty again.'); });
    const lv = check('Allow a lizard to leave the collective', false, v => { away = v; paint(v ? 'The blue lizard has gone to climb a tree. <em>Deux has lost a lizard. The collective has not lost its right to exist.</em>' + (space === 0 ? ' Its absence leaves a distinctly lizard-shaped hole in the pattern. Several senior lizards gather around the vacancy.' : '') : 'The blue lizard has come back. It brought a leaf, a small seed and something resembling a piece of sky. The other lizards moved slightly to accommodate them.'); });
    const sneeze = button('A lizard sneezes', () => {
      if (busy) return; busy = true; cells.forEach(c => c.classList.remove('fell'));
      const r = reach(), far = Math.min(r, 16);
      cells.forEach((c, i) => { const d = (i % N) + Math.floor(i / N); if (d <= r && !(i === BLUE && away)) { setTimeout(() => c.classList.add('hit'), reduced ? 0 : d * 70); setTimeout(() => c.classList.remove('hit'), (reduced ? 0 : d * 70) + 380); } });
      setTimeout(() => { busy = false; if (!root.isConnected) return; if (r >= 16) { cells[N * N - 1].classList.add('fell'); paint('Its left elbow expanded by three millimetres. The disturbance travelled across the enclosure until a lizard in the opposite corner fell off the table.'); } else paint(`Its neighbours shifted slightly. The disturbance travelled ${words[far] || far} ${far === 1 ? 'lizard' : 'lizards'} and disappeared. Nobody fell off anything.`); }, (reduced ? 0 : far * 70) + 420);
    });
    // the manuscript's capacity model: S = C − D
    let dem = 80, extra = 15;
    const bar = h('div', { class: 'bar', role: 'img' }), ro2 = readout(['Initial spare capacity', 'Unmet demand']), msg2 = say();
    function cap() {
      const slack = 100 - dem, absorbed = Math.min(extra, slack), over = Math.max(0, extra - slack), total = 100 + over, w = x => (x / total * 100) + '%';
      bar.replaceChildren(h('span', { class: 'a', style: 'width:' + w(dem) }), h('span', { class: 'b', style: 'width:' + w(absorbed) }), h('span', { class: 'd', style: 'width:' + w(slack - absorbed) }), h('span', { class: 'c', style: 'width:' + w(over) }));
      bar.setAttribute('aria-label', `Normal demand ${dem}, disturbance absorbed ${absorbed}, slack left ${slack - absorbed}, overflow ${over}`);
      ro2.set(slack + ' units', over + ' units');
      msg2.textContent = over ? `The disturbance exceeds the spare capacity by ${over} units. An architecture operating permanently at maximum capacity has little immediate tolerance for unexpected additional demand.` : 'The system accommodates the disturbance within its available capacity.';
    }
    root.append(h('div', { class: 'stage' }, grid, h('div', { class: 'controls' }, sp, h('div', { class: 'row' }, sneeze), em, lv)), msg, ro,
      sub('Deux’s resilience experiment'), h('p', { class: 'caption', text: 'Illustrative model. Total capacity: 100 units. Spare capacity S = C − D.' }),
      h('div', { class: 'stage', style: 'margin-top:.8rem' }, h('div', {}, bar, h('p', { class: 'keys', html: '<span><i style="background:#8fa9b8"></i>Normal demand</span><span><i style="background:#c9a15f"></i>Disturbance absorbed</span><span><i style="background:#a9bf9a"></i>Slack remaining</span><span><i style="background:#96463c"></i>Overflow</span>' })),
        h('div', { class: 'controls' }, slider('Normal resource demand', 0, 100, 80, v => v + '%', v => { dem = v; cap(); }), slider('Unexpected additional demand', 0, 40, 15, v => v + ' units', v => { extra = v; cap(); }))), msg2, ro2);
    paint('No gaps. No overlaps. The pattern is flawless.'); cap();
  };

  /* 007 — The Hollow-Toothed Choir */
  L.s007 = root => {
    const COST = [['f', 'Money'], ['s', 'Friends and standing'], ['d', 'Your history and data'], ['a', 'Nowhere else offers this'], ['r', 'Retaliation']];
    const SONG = { family: 'To a creature without a family, it sounded like a family.', protection: 'To a creature without protection, it sounded like strength.', audience: 'To a creature that had never been listened to, it sounded like an audience.' };
    let topo = 'hub', costs = new Set(['s', 'a', 'd']), left = false;
    const svg = S('svg', { viewBox: '0 0 520 300', role: 'img' }), msg = say(), song = say(), ro = readout(['Daily participation', 'Conditions attached to leaving']);
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Architecture' });
    const boxes = COST.map(([k, t]) => { const c = check(t, costs.has(k), v => { v ? costs.add(k) : costs.delete(k); left = false; draw(); }); c.key = k; return c; });
    function draw(text) {
      svg.replaceChildren(); svg.setAttribute('aria-label', topo === 'hub' ? 'A community arranged around a single centre' : 'A community of many separate relationships');
      const cx = 230, cy = 150, R = 96, n = 7, pts = Array.from({ length: n }, (_, i) => [cx + R * Math.cos(rad(i * 360 / n - 90)), cy + R * Math.sin(rad(i * 360 / n - 90))]);
      const me = left ? [452, 70] : pts[1], line = (a, b, o) => svg.append(S('line', Object.assign({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#5c564d', 'stroke-width': 1.2 }, o || {})));
      svg.append(S('circle', { cx, cy, r: R + 30, fill: 'none', stroke: topo === 'hub' ? '#96463c' : '#5c564d', 'stroke-width': topo === 'hub' ? 2 : 1.2, 'stroke-dasharray': topo === 'hub' ? null : '5 6' }));
      if (topo === 'hub') pts.forEach((p, i) => { if (!(i === 1 && left)) line([cx, cy], p); });
      else pts.forEach((p, i) => { if (i === 1 && left) return; [1, 2].forEach(k => { const j = (i + k) % n; if (!(j === 1 && left)) line(p, pts[j]); }); });
      if (!left) [...costs].forEach((k, i) => { const t = (i + 1) / 6, x = me[0] + (cx - me[0]) * t * .7, y = me[1] + (cy - me[1]) * t * .7; svg.append(S('path', { d: `M${x - 5} ${y - 7}l5 15 5-15z`, fill: '#fbf7ee', stroke: '#96463c', 'stroke-width': 1.3 })); });
      if (topo === 'hub') svg.append(S('circle', { cx, cy, r: 17, fill: '#96463c' }));
      pts.forEach((p, i) => { if (i !== 1) svg.append(S('circle', { cx: p[0], cy: p[1], r: 9, fill: topo === 'hub' ? '#b98078' : '#7f9f72' })); });
      if (topo === 'open') { line(pts[3], [452, 230], { 'stroke-dasharray': '2 4' }); svg.append(S('circle', { cx: 452, cy: 230, r: 7, fill: '#fbf7ee', stroke: '#5c564d' })); }
      svg.append(S('circle', { cx: me[0], cy: me[1], r: 11, fill: '#2f6590' }), S('text', { x: me[0] + 16, y: me[1] + 4, 'font-size': 13, 'font-style': 'italic', fill: '#2b2823', text: 'one member' }));
      ro.set('97%', `${costs.size} of 5`);
      [...seg.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.t === topo));
      go.textContent = left ? 'Come back' : 'Try to leave';
      msg.innerHTML = text || (topo === 'hub' ? 'Centralised dependency, restrictive boundaries and costly withdrawal.' : 'Distributed relationships, permeable boundaries and freedom of movement.') + ' The participation reading is the same in both. <em>Engagement is not equivalent to flourishing.</em>';
    }
    const go = button('Try to leave', () => {
      if (left) { left = false; return draw('The following evening, the creature returned. Nobody mentioned its absence.'); }
      if (!costs.size) { left = true; return draw('It walked away. When it departed, they did not pursue it. They did not demand that it return.'); }
      draw('Leaving is no longer a simple matter of walking away. It would cost: ' + COST.filter(([k]) => costs.has(k)).map(([, t]) => t.toLowerCase()).join('; ') + '. <em>“Why don’t you leave?” The creature looked at its teeth. “Where would I go?”</em>');
    });
    [['hub', 'Centralised dependency'], ['open', 'Distributed relationships']].forEach(([t, label]) => seg.append(h('button', { type: 'button', 'data-t': t, text: label, onclick: () => { topo = t; left = false; costs = new Set(t === 'hub' ? ['s', 'a', 'd'] : []); boxes.forEach(b => { b.input.checked = costs.has(b.key); }); draw(); } })));
    const sel = h('select', { id: 'choir-missing', onchange: e => { song.textContent = SONG[e.target.value]; } }, Object.entries({ family: 'A family', protection: 'Protection', audience: 'Someone who listens' }).map(([k, t]) => h('option', { value: k, text: t })));
    root.append(sub('The call'), h('div', { class: 'row', style: 'align-items:center' }, h('label', { for: 'choir-missing', text: 'What is the listener missing?' }), sel,
      button('Play the recording back with nobody there', () => { song.textContent = 'Nothing but a low, irregular humming. The beautiful song had apparently required a listener.'; }, 'quiet')), song,
      sub('Staying, and leaving'), seg, h('div', { class: 'stage', style: 'margin-top:1rem' }, svg, h('div', { class: 'controls' }, h('p', { class: 'kicker', text: 'What would leaving cost this member?' }), boxes, h('div', { class: 'row' }, go))), msg, ro,
      h('p', { class: 'caption', style: 'margin-top:1rem', text: 'The five conditions are kept apart on purpose. This is a multidimensional audit framework, not a validated numerical index, and network shape alone cannot establish whether a community is safe.' }));
    song.textContent = SONG.family; draw();
  };

  /* 008 — The Moon That Was Not There */
  L.s008 = root => {
    const OBS = [{ n: 'Moths', at: 90, how: 'see a pale blue disc' }, { n: 'Mermaids', at: 210, how: 'see it green' }, { n: 'Beetles', at: 330, how: 'feel a low vibration through their feet' }];
    let ang = 330, garden = false, share = false;
    const svg = S('svg', { viewBox: '0 0 560 430', role: 'img', 'aria-label': 'A planet with observers around it, each beside a dish of water' }), msg = say(), ro = readout(['Observed by', 'Water moves for']);
    const diff = a => { let d = Math.abs(a - ang) % 360; return d > 180 ? 360 - d : d; };
    function draw() {
      svg.replaceChildren(); const cx = 280, cy = 215, RO = 188, list = garden ? OBS.concat([{ n: 'The garden', at: 150, how: 'has a flower that opens', g: 1 }]) : OBS, seen = [];
      svg.append(S('circle', { cx, cy, r: RO, fill: 'none', stroke: '#8f877a', 'stroke-width': .9, 'stroke-dasharray': '2 7' }), S('circle', { cx, cy, r: 50, fill: '#c9d6c2', stroke: '#5c564d', 'stroke-width': 1.4 }));
      list.forEach(o => {
        const a = rad(o.at), d = diff(o.at), vis = d < 45, co = Math.cos(a), si = Math.sin(a), dx = cx + 92 * co, dy = cy - 92 * si;
        if (vis) seen.push(o);
        const tilt = 17 * Math.sin(rad(ang - o.at)) * (d < 90 ? 1 : .6);
        svg.append(S('line', { x1: cx + 50 * co, y1: cy - 50 * si, x2: dx, y2: dy, stroke: '#8f877a', 'stroke-width': .8 }));
        const g = S('g', { transform: `translate(${dx},${dy}) scale(1.4)` });
        g.append(S('path', { d: 'M-17 -3q17 20 34 0z', fill: '#fbf7ee', stroke: '#5c564d', 'stroke-width': 1 }), S('line', { x1: -14, y1: 0, x2: 14, y2: 0, stroke: '#2f6590', 'stroke-width': 1.8, transform: `rotate(${tilt.toFixed(1)})` }), S('path', { d: 'M-4 -2l4-7 4 7z', fill: '#fbf7ee', stroke: '#5c564d', 'stroke-width': .8, transform: `translate(${(tilt * .5).toFixed(1)},0)` }));
        if (o.g) g.append(S('circle', { cx: 0, cy: -17, r: vis ? 7 : 3, fill: vis ? '#fbf7ee' : '#7f9f72', stroke: '#5c564d' }));
        svg.append(g);
        const tx = cx + 146 * co, ty = cy - 146 * si + (si < -.3 ? 12 : si > .8 ? -8 : 0), anchor = co > .3 ? 'start' : co < -.3 ? 'end' : 'middle';
        svg.append(S('text', { x: tx, y: ty, 'text-anchor': anchor, 'font-size': 15, 'font-style': 'italic', fill: '#2b2823', text: o.n }), S('text', { x: tx, y: ty + 16, 'text-anchor': anchor, 'font-size': 11.5, fill: vis ? '#1f4a6c' : '#5c564d', 'font-weight': vis ? 600 : 400, text: o.g ? (vis ? 'Open' : 'Closed') : (vis ? 'Visible' : 'Not visible') }));
        if (share) svg.append(S('line', { x1: dx, y1: dy, x2: cx + RO * Math.cos(rad(ang)), y2: cy - RO * Math.sin(rad(ang)), stroke: '#2f6590', 'stroke-width': .9, 'stroke-dasharray': '3 4' }));
      });
      if (share) { const mx = cx + RO * Math.cos(rad(ang)), my = cy - RO * Math.sin(rad(ang)); svg.append(S('circle', { cx: mx, cy: my, r: 13, fill: 'var(--paper-2)', stroke: '#2b2823', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }), S('text', { x: Math.max(64, Math.min(496, mx)), y: my + (my > cy ? -20 : 28), 'text-anchor': 'middle', 'font-size': 11, 'font-style': 'italic', fill: '#2b2823', text: 'approximately there' })); }
      ro.set(seen.length ? seen.map(o => o.n).join(', ') : 'nobody', garden ? 'all four' : 'all three');
      msg.innerHTML = seen.length ? `Only ${seen.map(o => o.n === 'The garden' ? 'the garden' : 'the ' + o.n.toLowerCase()).join(' and ')} ${seen.length > 1 ? 'register it' : seen[0].how}. The water moves in every dish.` : 'Every observatory reports an absence. The water still moves. <em>Absence of observation is not necessarily observation of absence.</em>';
      if (share) msg.innerHTML += ' Comparing measurements, not conclusions, places it <em>approximately there</em>.';
    }
    root.append(h('div', { class: 'stage' }, svg, h('div', { class: 'controls' }, slider('Move the moon around the planet', 0, 359, 330, v => v + '°', v => { ang = v; draw(); }),
      check('Add the fifth window: a garden', false, v => { garden = v; draw(); }), check('Share measurements, not conclusions', false, v => { share = v; draw(); }),
      h('p', { class: 'caption', text: 'The moon is not drawn. This is the one specimen whose central organism is never illustrated: only its consequences.' }))), msg, ro);
    draw();
  };

  /* 009 — The Rebounding Continent */
  L.s009 = root => {
    let tf = 8, ts = 65, t = 25, timer = null; const DUE = 40, AF = .4, AS = .6;
    const chart = S('svg', { viewBox: '0 0 520 230', role: 'img' }), land = S('svg', { viewBox: '0 0 520 150', role: 'img' }), msg = say(), ro = readout(['Initiating load', 'Combined residual', 'Fast component', 'Slow component']);
    const X = v => 44 + v / 200 * 456, Y = v => 196 - v * 170, f = x => AF * Math.exp(-x / tf), s = x => AS * Math.exp(-x / ts);
    const path = fn => { let d = ''; for (let x = 0; x <= 200; x += 2) d += (x ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(fn(x)).toFixed(1); return d; };
    function draw() {
      const R = f(t) + s(t);
      chart.replaceChildren(S('path', { d: `M44 20V196H504`, fill: 'none', stroke: '#5c564d', 'stroke-width': 1 }));
      [.25, .5, .75, 1].forEach(v => chart.append(S('line', { x1: 44, x2: 504, y1: Y(v), y2: Y(v), stroke: '#cbbd9c', 'stroke-width': .7 }), S('text', { x: 38, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 10, fill: '#5c564d', text: v * 100 + '%' })));
      [0, 50, 100, 150, 200].forEach(v => chart.append(S('text', { x: X(v), y: 212, 'text-anchor': 'middle', 'font-size': 10, fill: '#5c564d', text: v })));
      chart.append(S('text', { x: 504, y: 226, 'text-anchor': 'end', 'font-size': 10, fill: '#5c564d', text: 'time since the weight left' }));
      chart.append(S('line', { x1: X(DUE), x2: X(DUE), y1: 24, y2: 196, stroke: '#96463c', 'stroke-width': 1, 'stroke-dasharray': '4 3' }), S('text', { x: X(DUE) + 5, y: 34, 'font-size': 10, fill: '#96463c', text: 'Department’s due date' }));
      chart.append(S('path', { d: path(f), fill: 'none', stroke: '#c9a15f', 'stroke-width': 1.3 }), S('path', { d: path(s), fill: 'none', stroke: '#8fa9b8', 'stroke-width': 1.3 }), S('path', { d: path(x => f(x) + s(x)), fill: 'none', stroke: '#2b2823', 'stroke-width': 2 }));
      chart.append(S('circle', { cx: X(t), cy: Y(R), r: 5, fill: '#2f6590' }));
      chart.setAttribute('aria-label', `Residual deformation over time. At time ${t} the combined residual is ${(R * 100).toFixed(1)} percent.`);
      const dip = 46 * R, bulge = 12 * R, isl = Math.max(0, (.3 - R) / .3) * 16;
      land.replaceChildren(S('path', { d: 'M150 40q20-34 60-30q30-12 70 0q50-6 76 30', fill: 'none', stroke: '#8f877a', 'stroke-width': 1, 'stroke-dasharray': '2 5' }), S('text', { x: 255, y: 34, 'text-anchor': 'middle', 'font-size': 10, 'font-style': 'italic', fill: '#5c564d', text: 'where the sleeper lay' }));
      land.append(S('rect', { x: 0, y: 92, width: 520, height: 58, fill: '#dde8f0' }));
      land.append(S('path', { d: `M0 150V92h40Q90 ${92 - bulge * 2} 140 ${90 - bulge}Q255 ${90 + dip * 2.1} 370 ${90 - bulge}Q410 ${92 - bulge * 2} 440 92V150z`, fill: '#d9c9a4', stroke: '#5c564d', 'stroke-width': 1.3 }));
      if (isl > .5) land.append(S('path', { d: `M462 92q14-${isl * 2} 30 0z`, fill: '#a9bf9a', stroke: '#5c564d', 'stroke-width': 1.1 }), S('text', { x: 477, y: 112, 'text-anchor': 'middle', 'font-size': 9.5, fill: '#1f4a6c', text: 'not on any map' }));
      land.setAttribute('aria-label', 'Cross-section of the land: the central depression is ' + (R > .5 ? 'still deep' : R > .15 ? 'shallower' : 'almost gone') + (isl > .5 ? ', and a new island has emerged offshore' : ''));
      ro.set('0%', (R * 100).toFixed(1) + '%', (f(t) * 100).toFixed(1) + '%', (s(t) * 100).toFixed(1) + '%');
      msg.innerHTML = t < 1 ? 'The creature has wandered into the sea. By Thursday, everybody expected things to be normal.' : (t >= DUE && R > .05 ? 'The Department’s calendar says recovery is complete. The land is still moving, and is classified as insufficiently recovered. <em>The movement is part of its recovery.</em>' : 'The weight has gone. Its consequences have not: the absence of the weight is not the end of its history.') + (isl > .5 ? ' A piece of land is emerging beyond the eastern shore. It is not a recovered territory. It is new.' : '');
    }
    const time = slider('Time elapsed', 0, 200, 25, v => v, v => { t = v; draw(); });
    const play = button('Let time pass', () => {
      clearInterval(timer); if (t >= 200) t = 0;
      timer = setInterval(() => { if (!root.isConnected || t >= 200) return clearInterval(timer); t = Math.min(200, t + (reduced ? 25 : 2)); time.set(t); draw(); }, reduced ? 500 : 60);
    });
    root.append(h('div', { class: 'stage' }, h('div', {}, chart, h('p', { class: 'keys', html: '<span><i style="background:#c9a15f"></i>Fast component</span><span><i style="background:#8fa9b8"></i>Slow component</span><span><i style="background:#2b2823"></i>Combined residual</span>' }), land),
      h('div', { class: 'controls' }, slider('Fast relaxation time', 1, 40, 8, v => v, v => { tf = v; draw(); }), slider('Slow relaxation time', 20, 160, 65, v => v, v => { ts = v; draw(); }), time,
        h('div', { class: 'row' }, play, button('Stop', () => clearInterval(timer), 'quiet')), h('p', { class: 'caption', text: 'Two systems may experience the same unloading event whilst exhibiting very different subsequent trajectories. Their differences need not indicate a failure of recovery.' }))), msg, ro);
    draw();
  };

  /* 010 — The Two-Nested Bird */
  L.s010 = root => {
    const v = { c: 80, t: 60, a: 60, o: 60 }, msg = say();
    const bars = h('div', { role: 'img' });
    function draw(moved) {
      const row = (label, val, cls, fixed) => `<div style="display:grid;grid-template-columns:11rem 1fr 3rem;gap:.6rem;align-items:center;margin:.35rem 0;font-size:.95rem"><span>${label}</span><div class="bar"><span class="${cls}" style="width:${val}%"></span></div><span style="font-family:var(--mono);font-size:.8rem">${fixed ? 'fixed' : val}</span></div>`;
      bars.innerHTML = row('Fundamental dignity', 100, 'd', true) + row('Compassionate consideration', v.c, 'a') + row('Trust', v.t, 'a') + row('Permitted access', v.a, 'b') + row('Direct obligation', v.o, 'b');
      bars.setAttribute('aria-label', `Dignity fixed. Compassion ${v.c}, trust ${v.t}, access ${v.a}, obligation ${v.o}.`);
      msg.innerHTML = moved === 'c' && v.c >= 70 && v.a < 70 ? 'Compassion rose. Access did not move. <em>An increase in compassion does not automatically authorise an increase in access.</em>'
        : v.c >= 60 && v.a <= 30 ? 'You may wish another creature well without wishing it nearer.'
        : v.a >= 70 && v.t <= 30 ? 'The nest is open to a visitor the bird does not trust. In the story the bird issued a warning instead: it permitted neither nest to be disturbed.'
        : v.c <= 20 ? 'Fundamental dignity remains unchanged. It is not a variable to be earned through compliance.'
        : 'These dimensions may influence one another but need not increase or decrease together.';
    }
    const mk = (k, label) => slider(label, 0, 100, v[k], x => x, x => { v[k] = x; draw(k); });
    // the winter of insufficient moss
    const w = { cap: 100, pri: 65, add: 55, con: 20 }, bar = h('div', { class: 'bar', role: 'img' }), ro = readout(['Available capacity', 'Required care', 'Unmet primary obligation', 'Total unmet care']), msg2 = say();
    function winter(text) {
      const avail = w.cap + w.con, need = w.pri + w.add, p = Math.min(w.pri, avail), a = Math.min(w.add, avail - p), un = need - p - a, total = Math.max(avail, need), W = x => (x / total * 100) + '%';
      bar.replaceChildren(h('span', { class: 'a', style: 'width:' + W(p) }), h('span', { class: 'b', style: 'width:' + W(a) }), h('span', { class: 'd', style: 'width:' + W(avail - p - a) }), h('span', { class: 'c', style: 'width:' + W(un) }));
      bar.setAttribute('aria-label', `Eastern nest ${p} units met, western nest ${a} units met, ${un} units unmet`);
      ro.set(avail + ' units', need + ' units', (w.pri - p) + ' units', un + ' units');
      msg2.innerHTML = text || (un === 0 ? 'Both stated requirements can be accommodated within the available resources.' : w.pri - p > 0 ? 'Even the primary obligation cannot be met. The bird attends to its own nest first, and calls for help.' : `The primary obligation is met; ${un} units of additional care are not. The appropriate response may not be to demand greater self-sacrifice from the existing caregiver. <em>It may be to increase collective capacity.</em>`);
    }
    const con = slider('Contribution from other participants', 0, 80, 20, x => x + ' units', x => { w.con = x; winter(); });
    root.append(h('div', { class: 'stage' }, bars, h('div', { class: 'controls' }, mk('c', 'Compassionate consideration'), mk('t', 'Trust'), mk('a', 'Permitted access'), mk('o', 'Direct obligation'))), msg,
      sub('The winter of insufficient moss'), h('p', { class: 'caption', text: 'Illustrative resource allocation with a protected primary commitment. Resources are pooled and the eastern nest is provided for first.' }),
      h('div', { class: 'stage', style: 'margin-top:.8rem' }, h('div', {}, bar, h('p', { class: 'keys', html: '<span><i style="background:#8fa9b8"></i>Eastern nest (primary duty)</span><span><i style="background:#c9a15f"></i>Western nest (additional care)</span><span><i style="background:#a9bf9a"></i>Spare</span><span><i style="background:#96463c"></i>Unmet</span>' })),
        h('div', { class: 'controls' }, slider('Initial care capacity', 40, 140, 100, x => x + ' units', x => { w.cap = x; winter(); }), slider('Primary duty of care', 0, 120, 65, x => x + ' units', x => { w.pri = x; winter(); }), slider('Additional care requirement', 0, 120, 55, x => x + ' units', x => { w.add = x; winter(); }), con,
          h('div', { class: 'row' }, button('Call to other birds', () => { w.con = Math.min(80, w.con + 10); con.set(w.con); winter(w.con >= 80 ? null : 'Some ignored the call. Others arrived carrying feathers, dry grass and small pieces of wool. Colin contributed the lining of an old flat cap.'); })))), msg2, ro);
    draw(); winter();
  };

  /* Synthesis — the Belonging Audit */
  L.audit = root => {
    const OPT = ['Supported by evidence', 'Partially supported', 'Evidence of a deficiency', 'Insufficient information'], A = window.CHROM.data.audit, ans = {};
    const ro = readout(['Requirements evidenced', 'Identified deficiencies', 'Unanswered or unknown']), form = h('form', { class: 'audit', onsubmit: e => e.preventDefault() }), outp = h('div', {}), msg = say();
    function total() {
      const vals = A.map((_, i) => ans[i]), ev = vals.filter(x => x === 0).length, def = vals.filter(x => x === 2).length, unk = vals.filter(x => x === undefined || x === 3).length;
      ro.set(`${ev}/5`, def, unk);
      msg.textContent = def ? 'A deficiency is not offset by strength elsewhere. Some ethical requirements need to operate as constraints rather than compensatory performance metrics.' : 'Unanswered or unknown dimensions must not be interpreted as evidence of compliance.';
    }
    A.forEach(([name, q], i) => form.append(h('fieldset', {}, h('legend', { text: `${i + 1}. ${name}` }), h('p', { class: 'qq', text: q }),
      h('div', { class: 'opts' }, OPT.map((o, k) => { const id = `aud-${i}-${k}`; return h('label', { class: 'check', for: id }, h('input', { type: 'radio', name: 'aud' + i, id, onchange: () => { ans[i] = k; total(); } }), h('span', { text: o })); })))));
    const text = () => 'The Verse-al Belonging Audit (prototype; not a certification or validated assessment tool)\n' + A.map(([n, q], i) => `${i + 1}. ${n}: ${ans[i] === undefined ? 'Not answered' : OPT[ans[i]]}\n   ${q}`).join('\n') + '\nNo aggregate score is produced. Unanswered or unknown dimensions must not be interpreted as evidence of compliance.';
    const copy = button('Copy audit findings', () => {
      const t = text(), fallback = () => { outp.replaceChildren(h('textarea', { class: 'copyout', readonly: true, 'aria-label': 'Audit findings, ready to copy', text: t })); outp.firstChild.select(); msg.textContent = 'Copying is not available here. The findings are in the box below: select and copy them.'; };
      try { navigator.clipboard.writeText(t).then(() => { msg.textContent = 'Findings copied. Nothing was sent anywhere: they are on your clipboard only.'; }, fallback); } catch (e) { fallback(); }
    });
    root.append(h('p', { class: 'caption', text: 'Select an organisation or system mentally and assess the evidence available for each requirement.' }), form, ro, msg, h('div', { class: 'row', style: 'margin-top:1rem' }, copy, button('Clear', () => { form.reset(); Object.keys(ans).forEach(k => delete ans[k]); outp.replaceChildren(); total(); }, 'quiet')), outp);
    total();
  };
})();
