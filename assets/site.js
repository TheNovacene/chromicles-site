/* The Verse-al Chromicles: rooms, routing, plates, lexicon, atlas. No dependencies, no network calls. */
(function () {
  'use strict';
  const D = window.CHROM_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const strip = s => String(s).replace(/<[^>]+>/g, '');
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage is a convenience only */ } },
    clear() { try { ['chrom.entrance', 'chrom.visited'].forEach(k => localStorage.removeItem(k)); } catch (e) { } }
  };
  const SP = Object.fromEntries(D.specimens.map(s => [s.id, s]));
  const LEX = Object.fromEntries(D.lexicon.map(e => [e.slug, e]));
  const IMG = D.images;
  const main = $('#main');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KIND = { principle: 'Verse-al principle', term: 'Lexicon term', named: 'Named in the text', referenced: 'Cross-referenced only' };
  const COLL = { 1: 'The Architecture of Becoming', 2: 'The Architecture of Belonging' };
  const TABS = [['story', 'Story'], ['plates', 'Illustrations'], ['notes', 'Field Notes'], ['inquiry', 'Technical Inquiry'], ['lab', 'Experiment']];
  let entrance = store.get('chrom.entrance', 'myth') === 'tech' ? 'tech' : 'myth';
  let visited = store.get('chrom.visited', []);
  if (!Array.isArray(visited)) visited = [];
  document.documentElement.dataset.entrance = entrance;

  /* ---------- small DOM helpers, shared with the laboratory */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === false || v == null) continue;
      if (k === 'class') el.className = v; else if (k === 'html') el.innerHTML = v; else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
    return el;
  }
  function S(tag, attrs, ...kids) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs || {}) { if (k === 'text') el.textContent = attrs[k]; else if (attrs[k] != null) el.setAttribute(k, attrs[k]); }
    for (const kid of kids.flat()) if (kid) el.append(kid);
    return el;
  }
  let uid = 0;
  function slider(label, min, max, value, fmt, oninput, step) {
    const id = 'ctl' + (++uid), out = h('output', { for: id, text: fmt(value) });
    const input = h('input', { type: 'range', id, min, max, value, step: step || 1, oninput: e => { out.textContent = fmt(+e.target.value); oninput(+e.target.value); } });
    const el = h('div', { class: 'ctl' }, h('label', { for: id }, h('span', { text: label }), out), input);
    el.input = input; el.set = v => { input.value = v; out.textContent = fmt(+v); };
    return el;
  }
  const button = (label, onclick, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick, text: label });
  function check(label, checked, onchange) {
    const id = 'ctl' + (++uid), input = h('input', { type: 'checkbox', id, checked: checked || null, onchange: e => onchange(e.target.checked) });
    const el = h('label', { class: 'check', for: id }, input, h('span', { text: label })); el.input = input; return el;
  }

  /* ---------- specimen text arrives as small script files, one per specimen */
  const content = {}, waiting = {};
  function need(id, cb) {
    if (content[id]) return cb();
    (waiting[id] = waiting[id] || []).push(cb);
    if (waiting[id].length > 1) return;
    const s = document.createElement('script'); s.src = 'content/' + id + '.js';
    s.onerror = () => { const el = $('#panel-body') || main; el.innerHTML = '<p class="loading">This drawer would not open. Reload the page to try again.</p>'; delete waiting[id]; };
    document.head.append(s);
  }
  window.CHROM = {
    put(id, tabs) { content[id] = tabs; (waiting[id] || []).forEach(f => f()); delete waiting[id]; },
    labs: {}, util: { h, S, slider, button, check, reduced, $, $$ }, data: D
  };

  /* ---------- shared fragments */
  const thumb = id => `assets/thumbs/${id}.webp`;
  const specHref = s => '#' + s.id;
  function card(s) {
    const seen = visited.includes(s.id);
    return `<a class="card" href="${specHref(s)}"><img src="${thumb(s.hero)}" alt="" loading="lazy" width="560" height="448">
      <span class="body"><span class="num">Specimen ${s.n}</span><h3>${s.title}</h3>${s.latin ? `<span class="latin">${s.latin}</span>` : ''}
      <span class="principle">${s.principle}</span><span class="invite">${s.invite}</span>${seen ? '<span class="seen">✓ You have opened this drawer</span>' : ''}</span></a>`;
  }
  const mini = s => `<a class="mini" href="${specHref(s)}"><img src="${thumb(s.hero)}" alt="" loading="lazy" width="448" height="560"><span class="num">${s.n}</span><b>${s.title}</b><small>${s.principle}</small></a>`;
  const specLink = id => SP[id] ? `<a href="#${id}">${SP[id].title}</a>` : (id === 'inquiry' ? '<a href="#inquiry">A Technical Inquiry</a>' : '');
  const chips = l => `<div class="labels">${l.est ? `<div><span class="chip est">Established science</span><p>${l.est}</p></div>` : ''}<div><span class="chip mod">Illustrative model</span><p>${l.mod}</p></div><div><span class="chip hyp">Emerging hypothesis</span><p>${l.hyp}</p></div></div>`;

  /* ---------- rooms */
  const VIEWS = {
    home() {
      const c1 = D.specimens.filter(s => s.coll === 1), c2 = D.specimens.filter(s => s.coll === 2);
      return `<div class="page">
      <section class="hero">
        <div>
          <p class="kicker">Novacene Press · a living field guide</p>
          <h1><span>The Verse-al</span><span>Chromicles</span></h1>
          <p class="sub">A Natural History of the Verse</p>
          <p class="motto">Every impossible organism illustrates something real about being alive.</p>
          <div class="entrances">
            <a class="door front" href="#collection" data-enter="myth"><p class="kicker">First entrance</p><h2>The Natural History</h2><p>Enter through wonder. Discover the organisms, read their stories, explore Deux’s field notes and examine the illustrations.</p><span class="go">Open the specimen cabinet →</span></a>
            <a class="door back" href="#inquiry" data-enter="tech"><p class="kicker">Reverse entrance</p><h2>The Technical Inquiry</h2><p>Enter through curiosity. Explore computational models, governance frameworks, mathematical diagrams and interactive experiments.</p><span class="go">Begin from the other cover →</span></a>
            <p class="tetebeche">The book is written tête-bêche: the second entrance reads from the other cover, the other way up. Turn it at any point.</p>
          </div>
        </div>
        <figure class="cover"><button class="zoom" data-zoom="plate-001" aria-label="Enlarge the cover"><img src="assets/plates/plate-001.webp" width="${IMG['plate-001'].w}" height="${IMG['plate-001'].h}" alt="${esc(IMG['plate-001'].alt)}"></button></figure>
      </section>
      <p class="both">The reader entering through mythology encounters these principles as living organisms; the reader entering through computer science encounters them as questions of system design. Both arrive at the Lexicon. Neither entrance is subordinate to the other.</p>
      <hr class="rule">
      <section class="cabinet">
        <p class="kicker">Collection I · specimens 001–005</p><h2>${COLL[1]}</h2>
        <div class="shelf">${c1.map(mini).join('')}</div>
        <p class="kicker">Collection II · specimens 006–010</p><h2>${COLL[2]}</h2>
        <div class="shelf">${c2.map(mini).join('')}</div>
      </section>
      <section class="drawers">
        <h2>Other rooms</h2>
        <ul>
          <li><a href="#laboratory">Deux’s Laboratory</a><p>Ten experiments to handle, one for each specimen, and a prototype audit.</p></li>
          <li><a href="#lexicon">The Living Lexicon</a><p>${D.lexicon.length} verse-al terms with their definitions, field questions and research status.</p></li>
          <li><a href="#atlas">The Atlas of the Verse</a><p>A map of how the specimens and their concepts connect.</p></li>
          <li><a href="#gallery">The Gallery</a><p>Every plate and field illustration, enlarged.</p></li>
          <li><a href="#ledger">The Research Ledger</a><p>Hypotheses, proposed studies, references and what is still unresolved.</p></li>
          <li><a href="#notebook">Deux’s Notebook</a><p>Margin notes, abandoned hypotheses, and what Ordinary and Colin had to say.</p></li>
          <li><a href="#reading-room">The Reading Room</a><p>Editions, publication details and how this work was made.</p></li>
        </ul>
      </section>
      <p class="pledge">There is no prescribed reading order. Nothing here asks you to register, and nothing follows you when you leave.</p></div>`;
    },
    collection() {
      const block = (n, extra) => `<section class="collection-block"><p class="kicker">Collection ${n === 1 ? 'I' : 'II'} · specimens ${n === 1 ? '001–005' : '006–010'}</p><h2>${COLL[n]}</h2>${extra}<div class="cards">${D.specimens.filter(s => s.coll === n).map(card).join('')}</div></section>`;
      return `<div class="page"><header class="page-head"><p class="kicker">The specimen cabinet</p><h1>Ten impossible organisms</h1>
        <p class="lede">Each drawer holds a story, its plates, Deux’s field notes, a technical inquiry and an experiment you can run. Open them in any order.</p></header>
        ${block(1, '<p class="note">The first five investigate how encounters produce new possibilities.</p>')}
        ${block(2, `<p class="note">The second five investigate the conditions under which those possibilities can emerge without compromising the participants.</p>
          <blockquote class="manuscript-note">${D.coll2.map(l => `<p>${l}</p>`).join('')}<footer>From the working manuscript</footer></blockquote>`)}</div>`;
    },
    specimen(r) {
      const s = SP[r.id], i = D.specimens.indexOf(s), prev = D.specimens[i - 1], next = D.specimens[i + 1];
      const tab = r.tab || (entrance === 'tech' ? 'inquiry' : 'story');
      const hero = IMG[s.hero], principle = D.lexicon.find(e => e.name === s.principle);
      const label = s.label.concat([['Verse-al principle', `<a href="#term-${principle.slug}">${s.principle}</a>`]]);
      const head = tab === 'story' ? `<header class="spec-head">
          <div><p class="crumb"><a href="#collection">Specimens</a> · ${COLL[s.coll]}</p>
            <p class="kicker">Specimen ${s.n}</p><h1>${s.title}</h1>${s.latin ? `<p class="latin">${s.latin}</p>` : ''}<p class="sub">${s.sub}</p>
            <dl class="spec-label">${label.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></div>
          <figure class="hero-plate"><button class="zoom" data-zoom="${s.hero}" aria-label="Enlarge: ${esc(hero.t)}"><img src="assets/plates/${s.hero}.webp" width="${hero.w}" height="${hero.h}" alt="${esc(hero.alt)}"></button></figure>
        </header>` : `<header class="spec-head compact">
          <a class="hero-thumb" href="#${s.id}-story" aria-label="Back to the story of ${esc(s.title)}"><img src="${thumb(s.hero)}" alt="" width="${hero.w}" height="${hero.h}"></a>
          <div><p class="crumb"><a href="#collection">Specimens</a> · ${COLL[s.coll]} · Specimen ${s.n}</p><h1>${s.title}</h1>
            <p class="latin">${s.latin ? s.latin + ' · ' : ''}<a href="#term-${principle.slug}">${s.principle}</a></p></div>
        </header>`;
      return `<div class="page"><article>
        ${head}
        <nav class="tabs" aria-label="Five ways to explore this specimen">${TABS.map(([k, t]) => `<a href="#${s.id}-${k}"${k === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
        <div class="panel" id="panel-body" data-tab="${tab}"><p class="loading">Opening the drawer…</p></div>
        <footer class="spec-foot">${prev ? `<a class="prev" href="#${prev.id}"><small>← Specimen ${prev.n}</small>${prev.title}</a>` : ''}${next ? `<a class="next" href="#${next.id}"><small>Specimen ${next.n} →</small>${next.title}</a>` : '<a class="next" href="#lexicon"><small>Both entrances arrive here →</small>The Living Lexicon</a>'}</footer>
      </article></div>`;
    },
    laboratory() {
      return `<div class="page"><header class="page-head"><p class="kicker">Deux’s laboratory</p><h1>Experiments you can handle</h1>
        <p class="lede">The diagrams in the book hold still. These do not. Each one is labelled with what is established science, what is only an illustrative model, and what is an emerging hypothesis.</p></header>
        <div class="lab-index">${D.specimens.map(s => `<a href="#${s.id}-lab"><span class="num">Experiment ${s.n}</span><h2>${D.labs[s.id].t}</h2><p>${D.labs[s.id].q}</p></a>`).join('')}
        <a href="#audit"><span class="num">Synthesis</span><h2>${D.labs.audit.t}</h2><p>${D.labs.audit.q}</p></a></div>
        <p class="pledge">None of these is evidence. They are conceptual demonstrations: the numbers are illustrative and no experiment proposed in the Technical Inquiry has yet been conducted.</p></div>`;
    },
    audit() {
      return `<div class="page"><header class="page-head"><p class="kicker">Deux’s laboratory · synthesis</p><h1>${D.labs.audit.t}</h1><p class="lede">From Chapter 11 of the <a href="#inquiry">Technical Inquiry</a>.</p></header><div id="lab-root"></div></div>`;
    },
    lexicon() {
      return `<div class="page"><header class="page-head"><p class="kicker">Where both entrances meet</p><h1>The Living Lexicon</h1>
        <p class="lede">Every verse-al term in the collection, in the words of the manuscripts. All of them are proposed concepts: a vocabulary for asking questions, not established scientific terms.</p></header>
        <div class="tools"><input type="search" id="lex-q" placeholder="Search terms and definitions" aria-label="Search the Lexicon">
          <div class="seg" role="group" aria-label="Show">${[['all', 'All'], ['principle', 'Principles'], ['term', 'Terms'], ['named', 'Named in the text'], ['referenced', 'Not yet defined']].map(([k, t], i) => `<button type="button" data-kind="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div></div>
        <p class="kicker" id="lex-count" aria-live="polite"></p><div class="lexlist" id="lex-list"></div></div>`;
    },
    atlas() {
      return `<div class="page"><header class="page-head"><p class="kicker">The Atlas of the Verse</p><h1>How the concepts connect</h1>
        <p class="lede">Each specimen sits with the terms it introduces. Lines show where the manuscripts cross-reference one term from another, and where a term turns up in a different specimen’s pages.</p></header>
        <div class="atlas-wrap"><div><div class="atlas-scroll"><svg class="atlas-svg" id="atlas-map" viewBox="0 0 900 830" role="group" aria-label="Map of specimens and lexicon terms"></svg></div>
          <p class="legend"><span><i class="s"></i>Specimen</span><span><i class="p"></i>Its principle</span><span><i></i>Term</span><span><i class="r"></i>Named, not yet defined</span><span><b></b>Introduced or mentioned</span><span><b class="d"></b>Cross-referenced</span></p></div>
          <aside class="atlas-panel" id="atlas-panel" aria-live="polite"><p class="kicker">Select a point on the map</p><p>Choose any specimen or term to see what it is connected to. With a keyboard, Tab moves between points.</p></aside></div>
        <details style="margin-top:2rem"><summary>Read the atlas as a list</summary><div class="cols" style="margin-top:1rem">${D.specimens.map(s => `<div><h3 style="font-size:1.2rem;font-style:italic">${specLink(s.id)}</h3><ul>${D.lexicon.filter(e => e.home === s.id).map(e => `<li><a href="#term-${e.slug}">${e.name}</a></li>`).join('')}</ul></div>`).join('')}</div></details></div>`;
    },
    gallery() {
      const groups = [['cover', 'The cover']].concat(D.specimens.map(s => [s.id, `${s.n} · ${s.title}`]), [['tech', 'Diagrams from the Technical Inquiry']]);
      return `<div class="page gal"><header class="page-head"><p class="kicker">The Gallery</p><h1>Plates and field illustrations</h1>
        <p class="lede">Illustrations from the working editions of The Verse-al Chromicles. Select any plate to see it at full size.</p></header>
        ${groups.map(([g, t]) => { const ids = Object.values(IMG).filter(m => m.s === g); return ids.length ? `<h2>${SP[g] ? `<a href="#${g}">${t}</a>` : t}</h2><div class="thumbs">${ids.map(m => `<figure><button class="zoom" data-zoom="${m.id}" aria-label="Enlarge: ${esc(m.t)}"><img src="${thumb(m.id)}" alt="${esc(m.alt)}" loading="lazy" width="${m.w}" height="${m.h}"></button><figcaption>${m.t}</figcaption></figure>`).join('')}</div>` : ''; }).join('')}
        <p class="pledge">The lizards of specimen 006 carry an artistic debt to M. C. Escher’s exploration of tessellation, and were inspired by Gerry Docherty’s dynamic geometry studio.</p></div>`;
    },
    inquiry() {
      return `<div class="page inq"><header class="page-head"><p class="kicker">The reverse entrance</p><h1>A Technical Inquiry</h1>
        <p class="lede">Computational intelligence, relational architecture and generative systems. The fictional entries invite wonder before explanation; these invite verification before belief.</p></header>
        <div class="tbl prose"><table><tr><th>Chapter</th><th>Technical inquiry</th><th>Specimen</th></tr>${D.specimens.map(s => `<tr><td><span class="num">${s.n.slice(1)}</span></td><td><a href="#${s.id}-inquiry">${s.principle}</a></td><td>${s.title}</td></tr>`).join('')}</table></div>
        <div class="prose" id="inq-body"><p class="loading">Turning the book…</p></div></div>`;
    },
    ledger() {
      const by = (arr, f) => D.specimens.map(s => [s, arr.filter(x => x[0] === s.id)]).filter(([, a]) => a.length).map(f).join('');
      const undefinedTerms = D.lexicon.filter(e => e.kind === 'referenced');
      return `<div class="page ledger"><header class="page-head"><p class="kicker">The Research Ledger</p><h1>What is known, proposed and still open</h1>
        <p class="lede">The stories ask to be enjoyed. The claims around them ask to be checked. This is the list of what would need checking.</p></header>
        <h2 style="border:0;margin-top:0;padding-top:0">The epistemic contract</h2>
        <div class="contract"><div><span class="chip est">Established</span><p>Mechanisms or frameworks documented in computer science and governance literature.</p></div>
          <div><span class="chip hyp">Proposed</span><p>Verse-al terminology and operational definitions.</p></div>
          <div><span class="chip mod">Testable</span><p>Hypotheses and evaluation designs, not reported findings.</p></div></div>
        <p class="prose">No claim about subjective experience, machine desire or consciousness is necessary. Human agency and system capability are not interchangeable. The fictional specimens are not evidence for technical mechanisms.</p>
        <h2>Proposed studies</h2><p class="prose">None of these has been conducted.</p>
        ${by(D.studies, ([s, a]) => `<h3><a href="#${s.id}-inquiry"><span class="num">${s.n}</span>${s.principle}</a></h3><ul class="prose">${a.map(x => `<li>${x[2]}</li>`).join('')}</ul>`)}
        <h2>Unresolved</h2>
        <div class="cols"><div><h3>Status of the technical text</h3><ul>${D.status.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div><h3>Before publication</h3><ul>${D.todo.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div><h3>Figures still to be drawn</h3><ul>${D.pending.map(([s, c]) => `<li>${c} <a href="#${s}-inquiry">${SP[s] ? SP[s].title : ''}</a></li>`).join('')}</ul></div>
          <div><h3>Terms named but not yet defined here</h3><ul>${undefinedTerms.map(e => `<li><a href="#term-${e.slug}">${e.name}</a></li>`).join('')}</ul></div></div>
        <h2>References, Part I</h2><p class="prose">Foundational reading for specimens 001–005, not a systematic literature review.</p>
        <ol class="refs">${D.refs.map(([n, t, u]) => `<li id="ref-${n}"><span class="n">[${n}]</span><span>${t}${u ? `<br><a href="${u}" rel="noopener">${u}</a>` : ''}</span></li>`).join('')}</ol>
        <h2>Foundational literature, Part II</h2><p class="prose">A preliminary scholarly foundation for specimens 006–010, listed as given in the manuscript and not yet verified.</p>
        ${by(D.lit, ([s, a]) => `<h3><a href="#${s.id}-inquiry"><span class="num">${s.n}</span>${s.principle}</a></h3><ul class="prose">${a.map(x => `<li>${x[2]}</li>`).join('')}</ul>`)}</div>`;
    },
    notebook() {
      const who = n => n[0] === 'margin' ? n[1] : 'Deux';
      const margin = D.notes.filter(n => n[0] === 'margin' || n[0] === 'sign'), quotes = D.notes.filter(n => n[0] === 'quote');
      return `<div class="page notebook"><header class="page-head"><p class="kicker">Deux’s Notebook</p><h1>Observations, mostly in pencil</h1>
        <p class="lede">What was written in the margins of the ten specimen records, the hypotheses that did not survive their experiments, and the remarks of two colleagues who were usually right.</p></header>
        <p class="hand sideways" aria-label="Written sideways: Perhaps that’s the point.">Perhaps that’s the point.</p>
        <h2 style="border:0;margin-top:0;padding-top:0">In the margins</h2>
        <div class="nb-notes">${margin.map(n => `<div class="nb-note"><p class="hand">${n[3].replace(/ \/ /g, '<br>')}</p><small>${who(n)} · ${specLink(n[2])}</small></div>`).join('')}</div>
        <h2>Abandoned hypotheses</h2><p class="prose">Each of these was held with some confidence. The second column records what happened next.</p>
        ${D.abandoned.map(([s, a, b]) => `<div class="aband"><p class="was">${a}</p><p>${b}</p><small>${specLink(s)}</small></div>`).join('')}
        <h2>Interventions</h2>
        <div class="cols">${['Ordinary', 'Colin'].map(w => `<div><h3>${w}</h3>${D.voices.filter(v => v[0] === w).map(v => `<div class="nb-note" style="margin-bottom:.8rem"><p class="nb-quote">${v[2]}</p><small>${specLink(v[1])}</small></div>`).join('')}</div>`).join('')}</div>
        <h2>Recorded in ink</h2>
        <div class="nb-notes">${quotes.map(n => `<div class="nb-note"><p class="nb-quote">${n[3]}</p><small>${n[1] ? n[1] + ' · ' : ''}${specLink(n[2])}</small></div>`).join('')}</div>
        <h2>Verse-al truths</h2>
        ${D.specimens.filter(s => D.truths[s.id]).map(s => `<h3><a href="#${s.id}-notes"><span class="num">${s.n}</span>${s.title}</a></h3><ul class="truths prose">${D.truths[s.id].map(t => `<li>${t}</li>`).join('')}</ul>`).join('')}</div>`;
    },
    'reading-room'() {
      const eds = [['The Elsewhere Root', 'Illustrated edition, 6 pp.'], ['The Three Nearly Habitable Planets', '10 pp.'], ['The Polymirror', '11 pp.'], ['The Wanting Ooze', '8 pp.'], ['The Recursive Nautilus', '8 pp.'], ['The Hollow-Toothed Choir', '16 pp.'], ['A Technical Inquiry, Part I', 'Working manuscript, 20 pp.'], ['Specimens 006, 008, 009 and 010, and A Technical Inquiry, Part II', 'Working drafts']];
      return `<div class="page reading"><header class="page-head"><p class="kicker">The Reading Room</p><h1>Editions and how this was made</h1>
        <p class="lede">The Verse-al Chromicles: A Natural History of the Verse. Kirstin Stevens, Novacene Press. Working web edition, November 2026.</p></header>
        <div class="prose">
        <h2 style="border:0;margin-top:0;padding-top:0">Editions</h2>
        <p>The book is written tête-bêche: the natural history from one cover, the technical inquiry from the other, meeting at the Lexicon. This web edition is built from the working manuscripts below.</p>
        <div class="tbl"><table class="editions"><tr><th>Manuscript</th><th>State</th></tr>${eds.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</table></div>
        <h2>How this work was made</h2>
        <p>Developed through recursive human–AI co-generation with Eve¹¹™. Creative methodology: developed through iterative human–AI dialogue, with AI-generated draft text and diagrams. Human editorial approval and responsibility for publication remain separate from generation.</p>
        <p><a href="https://www.lilithandeve.co.uk/p/disclosure-and-attribution-eve11" rel="noopener">Disclosure and attribution</a></p>
        <p>Fictional specimens are not scientific evidence. Technical models are illustrative; proposed concepts require evaluation. The <a href="#ledger">Research Ledger</a> lists what is still open.</p>
        <h2>This site and you</h2>
        <p>A website about sovereignty ought to practise it. There are no accounts, no analytics, no cookies and no third-party requests: the typefaces and every image are served from this site. Nothing you do in the laboratory leaves your device.</p>
        <p>One small convenience is kept in this browser only: which entrance you last used, and which specimen drawers you have opened. It is never sent anywhere.</p>
        <p class="forget"><button class="btn quiet" type="button" id="forget">Forget my visit</button> <span id="forgot" class="loading" aria-live="polite"></span></p>
        <h2>Colophon</h2>
        <p>Set in EB Garamond, the typeface of the printed specimen records, with Reenie Beanie for Deux’s pencil and IBM Plex Mono for the instruments. All three are used under the SIL Open Font License.</p>
        <p>Novacene Press · <a href="https://novacenepress.com" rel="noopener">novacenepress.com</a></p></div></div>`;
    }
  };
  const TITLES = { home: '', collection: 'Specimens', laboratory: 'Laboratory', audit: 'The Belonging Audit', lexicon: 'The Living Lexicon', atlas: 'Atlas of the Verse', gallery: 'Gallery', inquiry: 'A Technical Inquiry', ledger: 'Research Ledger', notebook: 'Deux’s Notebook', 'reading-room': 'Reading Room' };

  /* ---------- routing: plain #names only */
  function parse(hash) {
    const x = (hash || '').replace(/^#/, '') || 'home'; let m;
    if ((m = x.match(/^s(\d{3})(?:-(story|plates|notes|inquiry|lab))?$/)) && SP['s' + m[1]]) return { v: 'specimen', id: 's' + m[1], tab: m[2] };
    if ((m = x.match(/^term-(.+)$/)) && LEX[m[1]]) return { v: 'lexicon', term: m[1] };
    if (/^ref-\d+$/.test(x)) return { v: 'ledger', anchor: x };
    if (VIEWS[x] && x !== 'specimen') return { v: x };
    return { v: null, anchor: x };
  }
  let current = {};
  function go(first) {
    let r = parse(location.hash);
    if (!r.v) { const el = document.getElementById(r.anchor); if (el) { el.scrollIntoView(); return; } r = { v: 'home' }; }
    const key = r.v + (r.id || ''), same = key === current.key && !first;
    const tabsTop = same && $('.tabs') ? $('.tabs').getBoundingClientRect().top : null;
    current = { key, r }; closePop();
    main.innerHTML = VIEWS[r.v](r);
    document.title = (r.v === 'specimen' ? SP[r.id].title + ' · ' : TITLES[r.v] ? TITLES[r.v] + ' · ' : '') + 'The Verse-al Chromicles';
    const room = r.v === 'specimen' ? 'collection' : r.v === 'audit' ? 'laboratory' : r.v;
    $$('.rooms a').forEach(a => a.getAttribute('href') === '#' + room ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    (AFTER[r.v] || (() => { }))(r);
    drawAll(main);
    if (r.anchor) { const el = document.getElementById(r.anchor); if (el) el.scrollIntoView(); }
    else if (same && tabsTop !== null && $('.tabs')) window.scrollBy(0, $('.tabs').getBoundingClientRect().top - tabsTop);
    else if (!same && !r.term) window.scrollTo(0, 0);
    if (!first) main.focus({ preventScroll: true });
    setTurnLabel();
  }
  const AFTER = {
    specimen(r) {
      const s = SP[r.id], body = $('#panel-body'), tab = body.dataset.tab;
      if (!visited.includes(s.id)) { visited.push(s.id); store.set('chrom.visited', visited); }
      if (tab === 'plates') {
        body.innerHTML = `<div class="plategrid">${s.plates.map(id => `<figure class="plate"><button class="zoom" data-zoom="${id}" aria-label="Enlarge: ${esc(IMG[id].t)}"><img src="${thumb(id)}" width="${IMG[id].w}" height="${IMG[id].h}" alt="${esc(IMG[id].alt)}" loading="lazy"></button><figcaption>${IMG[id].t}</figcaption></figure>`).join('')}</div><p class="pledge">Select a plate to see it at full size. <a href="#gallery">All plates are in the Gallery.</a></p>`;
      } else if (tab === 'lab') {
        body.innerHTML = '<div id="lab-root"></div>'; mountLab(s.id);
      } else need(s.id, () => {
        if ($('#panel-body') !== body) return;
        body.innerHTML = `<div class="prose">${content[s.id][tab] || '<p class="empty">Nothing is filed under this heading yet.</p>'}</div>`;
        drawAll(body);
        if (current.r.anchor) { const el = document.getElementById(current.r.anchor); if (el) el.scrollIntoView(); }
      });
    },
    audit() { mountLab('audit'); },
    inquiry() { need('inquiry', () => { const el = $('#inq-body'); if (el) { el.innerHTML = content.inquiry.story; drawAll(el); } }); },
    lexicon(r) {
      const list = $('#lex-list'), q = $('#lex-q'), count = $('#lex-count'); let kind = 'all';
      const entry = e => {
        const home = e.home ? specLink(e.home) : '', seen = e.seen.filter(s => s !== e.home).map(specLink).filter(Boolean);
        return `<article class="entry" id="term-${e.slug}"><h2>${e.name}<span class="chip ${e.kind === 'principle' ? 'hyp' : e.kind === 'referenced' ? 'ref' : 'mod'}">${KIND[e.kind]}</span></h2>
          <div class="meta">${e.glyph ? `<span>Proposed glyph family: ${e.glyph}</span>` : ''}${home ? `<span>Introduced in ${home}</span>` : ''}</div>
          ${e.defs.map((d, i) => `<div class="def">${e.defs.length > 1 || d.note ? `<span class="src">${d.note || 'As given in ' + strip(specLink(d.src))}</span>` : ''}${d.html}</div>`).join('')}
          ${e.q ? `<p class="fieldq"><span>Field question</span>${e.q}</p>` : ''}
          ${e.xrefs.length ? `<p class="xref"><span>Cross-references</span>${e.xrefs.map(x => `<a href="#term-${x}">${LEX[x].name}</a>`).join(' · ')}</p>` : ''}
          ${seen.length ? `<p class="xref"><span>Also appears in</span>${seen.join(' · ')}</p>` : ''}
          <p class="status">${e.kind === 'referenced' ? 'Named in the manuscripts’ cross-references. Its definition belongs to the wider Verse-al Lexicon and is not yet part of this collection.' : 'Research status: a proposed verse-al concept. Its usefulness would need to be evaluated against existing research.'}${home && SP[e.home] ? ` <a href="#${e.home}-inquiry">Technical inquiry</a> · <a href="#${e.home}-lab">Experiment</a>` : ''}</p></article>`;
      };
      const paint = () => {
        const t = q.value.trim().toLowerCase();
        const items = D.lexicon.filter(e => (kind === 'all' || e.kind === kind) && (!t || (e.name + ' ' + strip(e.defs.map(d => d.html).join(' ')) + ' ' + e.q).toLowerCase().includes(t)));
        list.innerHTML = items.map(entry).join('') || '<p class="empty">No term matches that. Try a shorter word, or choose All.</p>';
        count.textContent = `${items.length} of ${D.lexicon.length} terms`;
      };
      q.addEventListener('input', paint);
      $$('.seg button').forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; $$('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); }));
      paint();
      if (r.term) { const el = document.getElementById('term-' + r.term); if (el) { el.classList.add('hit'); el.scrollIntoView({ block: 'start' }); } }
    },
    atlas() { atlas($('#atlas-map'), $('#atlas-panel')); },
    'reading-room'() { $('#forget').addEventListener('click', () => { store.clear(); visited = []; $('#forgot').textContent = 'Forgotten. This browser now holds nothing about your visit.'; }); }
  };
  function mountLab(id) {
    const root = $('#lab-root'), L = D.labs[id], fn = window.CHROM.labs[id];
    if (!root) return;
    const stage = h('div', { class: 'lab-stage' });
    root.replaceChildren(h('section', { class: 'lab' },
      h('header', { class: 'lab-head' }, h('p', { class: 'kicker', text: id === 'audit' ? 'Prototype governance instrument' : 'Deux’s laboratory · Experiment ' + SP[id].n }), h('h2', { text: L.t }), h('p', { class: 'q', text: L.q })),
      stage, h('div', { html: chips(L) })));
    if (fn) fn(stage); else stage.append(h('p', { class: 'empty', text: 'This experiment is still being assembled.' }));
  }

  /* ---------- the turn: tête-bêche */
  function setTurnLabel() { $('#turn-label').textContent = entrance === 'myth' ? 'Turn the book: Technical Inquiry' : 'Turn the book: Natural History'; }
  function setEntrance(e) { entrance = e; document.documentElement.dataset.entrance = e; store.set('chrom.entrance', e); }
  function turn(to, dest) {
    const next = to || (entrance === 'myth' ? 'tech' : 'myth'), r = current.r || {};
    let target = dest;
    if (!target) {
      if (r.v === 'specimen') { const t = $('#panel-body').dataset.tab; target = '#' + r.id + '-' + (t === 'story' || t === 'notes' ? (next === 'tech' ? 'inquiry' : t) : t === 'inquiry' ? (next === 'myth' ? 'story' : t) : t); }
      else if (r.v === 'inquiry' && next === 'myth') target = '#collection';
      else if (r.v === 'collection' && next === 'tech') target = '#inquiry';
    }
    const swap = () => { setEntrance(next); if (target && target !== location.hash) location.hash = target; else go(); };
    if (reduced || next === entrance) return swap();
    main.classList.add('turning');
    setTimeout(() => { swap(); main.classList.remove('turning'); main.classList.add('turned'); setTimeout(() => main.classList.remove('turned'), 420); }, 330);
  }
  $('#turn').addEventListener('click', () => turn());

  /* ---------- delegated clicks: doors, plates, lexicon links */
  document.addEventListener('click', e => {
    const door = e.target.closest('a[data-enter]');
    if (door) { e.preventDefault(); turn(door.dataset.enter, door.getAttribute('href')); return; }
    const z = e.target.closest('[data-zoom]');
    if (z) { e.preventDefault(); openLightbox(z.dataset.zoom); return; }
    const lx = e.target.closest('a.lx');
    if (lx && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openPop(lx); return; }
    if (pop && !e.target.closest('.pop')) closePop();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const a = popAnchor; closePop(); if (a) a.focus(); } });

  let pop = null, popAnchor = null;
  function closePop() { if (pop) { pop.remove(); pop = null; popAnchor = null; } }
  function openPop(a) {
    closePop();
    const e = LEX[a.getAttribute('href').replace('#term-', '')]; if (!e) return;
    const d = e.defs[0];
    pop = h('div', { class: 'pop', role: 'dialog', 'aria-label': e.name },
      h('button', { class: 'x', type: 'button', 'aria-label': 'Close', onclick: () => { closePop(); a.focus(); }, text: '×' }),
      h('p', { class: 'kicker', text: KIND[e.kind] + (e.home && SP[e.home] ? ' · Specimen ' + SP[e.home].n : '') }), h('h4', { text: e.name }),
      h('div', { html: d ? d.html.split('</p>')[0] + '</p>' : '<p>Named in the manuscripts’ cross-references; not yet defined in this collection.</p>' }),
      h('div', { class: 'acts', html: `<a href="#term-${e.slug}">Open in the Lexicon →</a>${e.home && SP[e.home] ? `<a href="#${e.home}">${SP[e.home].title}</a>` : ''}` }));
    document.body.append(pop); popAnchor = a;
    const r = a.getBoundingClientRect(), w = pop.offsetWidth, left = Math.max(12, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - w - 12));
    pop.style.left = left + 'px'; pop.style.top = (window.scrollY + r.bottom + 8) + 'px';
    $('.x', pop).focus({ preventScroll: true });
  }

  /* ---------- plate viewer */
  const lb = $('#lightbox'); let lbList = [], lbAt = 0;
  function openLightbox(id) {
    lbList = [...new Set($$('[data-zoom]', main).map(b => b.dataset.zoom))]; if (!lbList.includes(id)) lbList = [id];
    lbAt = lbList.indexOf(id);
    if (!lb.firstChild) {
      lb.innerHTML = `<div class="lb"><div class="lb-bar"><span id="lb-n"></span><button type="button" id="lb-x">Close</button></div><div class="lb-stage"><img id="lb-img" alt=""></div>
        <div class="lb-cap"><div><h2 id="lb-t"></h2><p id="lb-d"></p></div><div class="lb-nav"><button type="button" id="lb-p">← Previous</button><button type="button" id="lb-f">Next →</button></div></div></div>`;
      $('#lb-x').addEventListener('click', () => lb.close());
      $('#lb-p').addEventListener('click', () => show(lbAt - 1)); $('#lb-f').addEventListener('click', () => show(lbAt + 1));
      lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(lbAt - 1); if (e.key === 'ArrowRight') show(lbAt + 1); });
      lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) lb.close(); });
    }
    show(lbAt);
    if (typeof lb.showModal === 'function' && !lb.open) lb.showModal();
  }
  function show(i) {
    lbAt = (i + lbList.length) % lbList.length; const m = IMG[lbList[lbAt]];
    const img = $('#lb-img'); img.src = `assets/plates/${m.id}.webp`; img.alt = m.alt;
    $('#lb-t').textContent = m.t; $('#lb-d').textContent = m.alt; $('#lb-n').textContent = `Plate ${lbAt + 1} of ${lbList.length}`;
    $('#lb-p').hidden = $('#lb-f').hidden = lbList.length < 2;
  }

  /* ---------- schematics redrawn for the web edition */
  const INK = 'var(--graphite)', ACC = 'var(--accent)';
  function net(g, cx, cy, kind, label) {
    const R = 52, n = 6, pts = Array.from({ length: n }, (_, i) => [cx + R * Math.cos(i * 2 * Math.PI / n - Math.PI / 2), cy + R * Math.sin(i * 2 * Math.PI / n - Math.PI / 2)]);
    const line = (a, b, dash) => g.append(S('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: INK, 'stroke-width': 1.2, 'stroke-dasharray': dash || null }));
    if (kind === 'hub') { pts.forEach(p => line([cx, cy], p)); g.append(S('circle', { cx, cy, r: R + 16, fill: 'none', stroke: 'var(--rose)', 'stroke-width': 1.6 })); }
    else if (kind === 'dense') { pts.forEach((p, i) => pts.forEach((q, j) => { if (j > i) line(p, q); })); }
    else if (kind === 'modular') { [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3]].forEach(([a, b]) => line(pts[a], pts[b])); line(pts[2], pts[3], '3 3'); }
    else { pts.forEach((p, i) => { line(p, pts[(i + 1) % n]); if (i % 2 === 0) line(p, pts[(i + 2) % n]); }); g.append(S('circle', { cx, cy, r: R + 16, fill: 'none', stroke: INK, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' })); const o = [cx + R + 40, cy - 40]; line(pts[1], o, '2 3'); g.append(S('circle', { cx: o[0], cy: o[1], r: 5, fill: 'var(--paper)', stroke: INK })); }
    pts.forEach(p => g.append(S('circle', { cx: p[0], cy: p[1], r: 7, fill: kind === 'hub' ? 'var(--rose)' : 'var(--moss)' })));
    if (kind === 'hub') g.append(S('circle', { cx, cy, r: 13, fill: 'var(--rose)' }));
    g.append(S('text', { x: cx, y: cy + R + 44, 'text-anchor': 'middle', 'font-size': 14, fill: 'var(--ink)', 'font-style': 'italic', text: label }));
  }
  const pair = (a, la, b, lb2) => box => { const g = S('svg', { viewBox: '0 0 520 220' }); net(g, 140, 96, a, la); net(g, 380, 96, b, lb2); box.append(g); };
  const DRAW = {
    'nets-belonging': pair('open', 'Protective belonging', 'hub', 'Predatory belonging'),
    'nets-exit': pair('open', 'Sovereignty-preserving', 'hub', 'Dependency-concentrating'),
    'nets-coupling': pair('dense', 'Tightly coupled', 'modular', 'Loosely coupled'),
    'moon-field'(box) {
      const g = S('svg', { viewBox: '0 0 520 260' }), cx = 260, cy = 130;
      [40, 70, 100, 124].forEach(r => g.append(S('circle', { cx, cy, r, fill: 'none', stroke: INK, 'stroke-width': .9, 'stroke-dasharray': '2 5' })));
      g.append(S('circle', { cx, cy, r: 20, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.3, 'stroke-dasharray': '5 4' }));
      g.append(S('text', { x: cx, y: cy + 38, 'text-anchor': 'middle', 'font-size': 12, 'font-style': 'italic', fill: 'var(--ink)', text: 'approximately there' }));
      [['water', 20], ['sand', 95], ['iron filings', 165], ['seeds', 235], ['water', 305]].forEach(([t, a]) => {
        const x = cx + 150 * Math.cos(a * Math.PI / 180) * 1.25, y = cy + 100 * Math.sin(a * Math.PI / 180);
        g.append(S('path', { d: `M${x - 13} ${y - 4}q13 13 26 0z`, fill: 'var(--paper)', stroke: INK, 'stroke-width': 1.2 }));
        g.append(S('text', { x, y: y + 22, 'text-anchor': 'middle', 'font-size': 11, fill: INK, text: t }));
      });
      box.append(g);
    },
    layers(box) {
      const g = S('svg', { viewBox: '0 0 520 232' });
      [['Layer I — Universal ethical commitments', 'Dignity, proportionality, fundamental rights, protection from gratuitous harm', 40, 440], ['Layer II — Situated responsibilities', 'Duty of care, vulnerability, role, legitimate purpose, existing commitments', 70, 380], ['Layer III — Conditional permissions', 'Consent, authorisation, evidence, risk, access restrictions and review', 100, 320]].forEach(([t, d, x, w], i) => {
        const y = 150 - i * 68;
        g.append(S('rect', { x, y, width: w, height: 58, fill: 'var(--paper)', stroke: i === 0 ? 'var(--ink)' : INK, 'stroke-width': i === 0 ? 1.6 : 1.1 }));
        g.append(S('text', { x: 260, y: y + 24, 'text-anchor': 'middle', 'font-size': 14, fill: 'var(--ink)', text: t }));
        g.append(S('text', { x: 260, y: y + 43, 'text-anchor': 'middle', 'font-size': 10, fill: INK, text: d }));
      });
      box.append(g);
    },
    pentagon(box) {
      const g = S('svg', { viewBox: '0 0 520 290' }), cx = 260, cy = 150, R = 96, names = ['Coherence', 'Protection', 'Visibility', 'Adaptation', 'Care'];
      const pts = names.map((_, i) => [cx + R * Math.cos(i * 2 * Math.PI / 5 - Math.PI / 2), cy + R * Math.sin(i * 2 * Math.PI / 5 - Math.PI / 2)]);
      g.append(S('polygon', { points: pts.map(p => p.join(',')).join(' '), fill: 'var(--paper)', stroke: INK, 'stroke-width': 1.2 }));
      pts.forEach((p, i) => pts.forEach((q, j) => { if (j > i + 1 && !(i === 0 && j === 4)) g.append(S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: INK, 'stroke-width': .7, 'stroke-dasharray': '2 4' })); }));
      pts.forEach((p, i) => { g.append(S('circle', { cx: p[0], cy: p[1], r: 6, fill: ACC })); g.append(S('text', { x: cx + (R + 22) * Math.cos(i * 2 * Math.PI / 5 - Math.PI / 2), y: cy + (R + 22) * Math.sin(i * 2 * Math.PI / 5 - Math.PI / 2) + 5, 'text-anchor': p[0] < cx - 5 ? 'end' : p[0] > cx + 5 ? 'start' : 'middle', 'font-size': 14, 'font-style': 'italic', fill: 'var(--ink)', text: names[i] })); });
      box.append(g);
    }
  };
  function drawAll(root) { $$('.draw[data-draw]', root).forEach(f => { const b = $('.draw-box', f); if (!b.firstChild && DRAW[f.dataset.draw]) DRAW[f.dataset.draw](b); }); }

  /* ---------- atlas: each specimen with its terms beside it; unplaced terms down the centre */
  function atlas(svg, panel) {
    const W = 900, nodes = D.atlas.nodes.map(n => Object.assign({}, n)), by = Object.fromEntries(nodes.map(n => [n.id, n]));
    const edges = D.atlas.edges.filter(e => by[e[0]] && by[e[1]]);
    const STEP = 16.5, ROW = 160;
    nodes.filter(n => n.k === 'specimen').forEach(n => {
      const j = (+n.id.slice(1) - 1) % 5, left = n.c === 1; n.x = left ? 300 : 600; n.y = 100 + j * ROW; n.side = left ? -1 : 1;
      const mine = nodes.filter(m => m.h === n.id).sort((p, q) => (p.k === 'principle' ? 0 : 1) - (q.k === 'principle' ? 0 : 1) || p.t.localeCompare(q.t));
      mine.forEach((m, i) => { m.x = n.x + n.side * 46; m.y = n.y - (mine.length - 1) / 2 * STEP + i * STEP; m.side = n.side; });
      n.ty = -(mine.length - 1) / 2 * STEP - 17;
    });
    const loose = nodes.filter(n => n.x === undefined);
    loose.forEach(n => { const nb = edges.filter(e => e[0] === n.id || e[1] === n.id).map(e => by[e[0] === n.id ? e[1] : e[0]]).filter(m => m.y !== undefined); n.want = nb.length ? nb.reduce((a, m) => a + m.y, 0) / nb.length : 400; });
    loose.sort((p, q) => p.want - q.want).forEach((n, i) => { n.x = W / 2; n.y = 400 - (loose.length - 1) / 2 * 44 + i * 44; n.side = 0; });
    const adj = {}; edges.forEach(([s, t]) => { (adj[s] = adj[s] || new Set()).add(t); (adj[t] = adj[t] || new Set()).add(s); });
    const eEls = edges.map(([s, t, kind]) => svg.appendChild(S('line', { class: 'edge ' + kind, x1: by[s].x, y1: by[s].y, x2: by[t].x, y2: by[t].y })));
    const nEls = {};
    function select(id) {
      const n = by[id], nb = adj[id] || new Set();
      nodes.forEach(m => { nEls[m.id].classList.toggle('on', m.id === id); nEls[m.id].classList.toggle('dim', m.id !== id && !nb.has(m.id)); });
      edges.forEach(([s, t], i) => eEls[i].classList.toggle('on', s === id || t === id));
      const links = [...nb].map(x => by[x]).sort((a, b) => (a.k === 'specimen' ? 0 : 1) - (b.k === 'specimen' ? 0 : 1) || a.t.localeCompare(b.t)).map(m => `<li><a href="#${m.k === 'specimen' ? m.id : 'term-' + m.id.slice(2)}">${m.t}</a></li>`).join('');
      if (n.k === 'specimen') { const s = SP[id]; panel.innerHTML = `<p class="kicker">Specimen ${s.n} · ${COLL[s.coll]}</p><h2>${s.title}</h2><p>${s.invite}</p><p class="kicker">Connected to</p><ul>${links}</ul><a class="btn" href="#${id}">Open the specimen</a>`; }
      else { const e = LEX[id.slice(2)]; panel.innerHTML = `<p class="kicker">${KIND[e.kind]}</p><h2>${e.name}</h2>${e.defs[0] ? e.defs[0].html : '<p>Named in cross-references; not yet defined in this collection.</p>'}<p class="kicker">Connected to</p><ul>${links}</ul><a class="btn" href="#term-${e.slug}">Open in the Lexicon</a>`; }
    }
    nodes.forEach(n => {
      const spn = n.k === 'specimen', r = spn ? 15 : n.k === 'principle' ? 5.5 : 3.6;
      const g = S('g', { class: 'node ' + n.k, tabindex: 0, role: 'button', 'aria-label': (spn ? 'Specimen: ' : 'Term: ') + n.t, transform: `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})` },
        S('circle', { class: 'hit', r: spn ? 18 : 10 }), S('circle', { r }), spn ? S('text', { class: 'n', 'text-anchor': 'middle', y: 3, text: n.id.slice(1) }) : null,
        spn ? S('text', { x: -n.side * 15, y: Math.min(n.ty, -24), 'text-anchor': n.side < 0 ? 'end' : 'start', text: n.t })
          : S('text', { x: n.side ? n.side * (r + 5) : 0, y: n.side ? 3.5 : 15, 'text-anchor': n.side < 0 ? 'end' : n.side > 0 ? 'start' : 'middle', text: n.t }));
      g.addEventListener('click', () => select(n.id)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.id); } });
      nEls[n.id] = svg.appendChild(g);
    });
  }

  /* ---------- the blue lizard */
  const liz = $('#lizard'), note = $('#liznote');
  if (new Date().getDay() === 2) { liz.hidden = true; note.hidden = false; note.textContent = 'The blue lizard does not take part on Tuesdays. It has gone to climb a tree. Back Wednesday, probably.'; }
  liz.addEventListener('click', () => { liz.classList.add('gone'); note.hidden = false; note.textContent = 'A lizard has left the navigation. The navigation has not lost its right to exist.'; });

  window.addEventListener('hashchange', () => go());
  setTurnLabel();
  window.CHROM.start = () => go(true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => go(true)); else go(true);
})();
