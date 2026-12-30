/* Every screen of the mock. A page returns its HTML; `after` runs once it is on the screen. */
const PAGES = {};
const WHO = { fee: ['Számlavezetési díj', 'Account fee'], wages: ['Bérek', 'Wages'], payroll: ['Bérjárulékok', 'Payroll taxes'], vat: ['Áfa', 'VAT'] };
// jan. 18–24. / 18–24 Jan
const range = (a, b) => a.slice(0, 7) === b.slice(0, 7) ? (L === 'hu' ? day(a).slice(0, -1) + '–' + D(b).getUTCDate() + '.' : D(a).getUTCDate() + '–' + day(b)) : day(a) + ' – ' + day(b);
const whoOf = x => WHO[x.who] ? tr(...WHO[x.who]) : x.who;
const catOf = id => { const c = CATS.find(c => c.id === id); return c ? tr(c.hu, c.en) : tr('Besorolásra vár', 'To be sorted'); };
const est = () => tr('tervezési becslés', 'planning estimate'), never = () => tr('Az Ön jóváhagyása nélkül semmi nem megy ki.', 'Nothing is sent without your approval.');
const KIND = { soft: ['Udvarias emlékeztető', 'Soft check'], notice: ['Fizetési felszólítás', 'Formal notice'], headsup: ['Előzetes jelzés', 'Heads-up'] };
const perName = p => p === 'jan' ? tr('január', 'January') : tr('december', 'December'), perLong = p => p === 'jan' ? tr('2027. január 1–19.', '1–19 January 2027') : tr('2026. december', 'December 2026');
const status = r => { const d = dayDiff(TODAY, r.due); return d > 0 ? tr(d + ' napja lejárt', d + (d === 1 ? ' day' : ' days') + ' overdue') : tr('esedékes ' + day(r.due), 'due ' + day(r.due)); };
const waitN = n => n ? tr(n + ' levél vár jóváhagyásra', n + (n === 1 ? ' letter waits' : ' letters wait') + ' for your approval') : tr('Nincs több jóváhagyandó levél', 'No letters left to approve');
const bankAt = () => tr('Bank frissítve ma ' + UPDATED, 'Bank updated today ' + UPDATED);
const mailText = k => { const m = LETTERS[k][L]; return { s: m.s, b: S.edits[k + L] ?? `${tr('Tisztelt Partnerünk!', 'Dear Partner,')}\n\n${m.b}\n\n${tr('Üdvözlettel:', 'Kind regards,')}\n${ORG}` }; };
const nb = s => s.replace(/(\d) (?=\d{3}\b)/g, '$1\u00a0').replace(/(\d) (?=Ft)/g, '$1\u00a0'), paras = s => esc(nb(s)).split(/\n\n+/).map(x => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('');

const top_ = (left, right = '') => `<header class="top in" style="--d:500">${left}<i></i>${right}<span class="tag">${tr('Mintaadatok', 'Sample data')}</span>${langBtn()}${themeSw()}</header>`;
const crumb = (to, txt) => `<button class="crumb" data-go="${to}">${ico('left', 18)}${txt}</button>`;
const periods = () => `<div class="seg" role="group" aria-label="${tr('Időszak', 'Period')}">${['jan', 'dec'].map(p => `<button data-per="${p}" aria-pressed="${S.per === p}">${p === 'jan' ? tr('Január eddig', 'January so far') : tr('December', 'December')}</button>`).join('')}</div>`;
const chart = (title, n) => `<section class="wc"><div class="wh in" style="--d:900"><h2>${title}</h2><p class="legend"><span>${tr('Várható', 'Expected')}</span><span class="c">${tr('Óvatos', 'Cautious')}</span></p></div><p class="read in" style="--d:1500"></p>
  <div class="water" role="slider" tabindex="0" aria-label="${title}" aria-valuemin="0" aria-valuemax="${n}"><i class="nowline" hidden></i></div><div class="ticks in" style="--d:1500"></div></section>`;
function readOf(p) {
  const v = (a, b) => `<span class="v">${a} <b class="n">${ft(b)}</b></span>`;
  if (p.past || p.now) return `<strong>${p.now ? tr('Ma', 'Today') : day(p.date)}</strong>${v(tr('Egyenleg', 'Balance'), p.e)}`;
  return `<strong>${p.w === LOW ? tr('Legszűkebb hét', 'Tightest week') + ', ' : ''}${day(p.date)}</strong>${v(tr('Várható', 'Expected'), p.e)}${v(tr('Óvatos', 'Cautious'), p.c)}<button class="lnk" data-sheet="week:${p.w}">${tr('Mi van ebben a hétben?', 'What is in this week?')}</button>`;
}
const mountChart = (el, pts, sel) => { C.chart = new Chart($('.wc', el), pts, sel, p => $('.read', el).innerHTML = readOf(p)); C.chart.size(); };

/* ---------- Home ---------- */
const fig = (act, name, val, sub, bar) => `<button class="fig" ${act}><span class="fn">${name}</span><b class="n">${val}</b>${bar == null ? '' : `<i class="bar"><i style="width:${bar}%"></i></i>`}<small>${sub}</small></button>`;
PAGES.home = {
  html() {
    const m = totals('jan'), v = vatOf('dec'), mx = Math.max(m.in, m.out);
    return `${top_(`<p class="when"><b>${tr('2027. január 19., kedd', 'Tuesday 19 January 2027')}</b><time id="clock">${clock()}</time></p><span class="org">${ORG}</span>`)}
    <section class="hero"><div class="in" style="--d:200"><p>${tr('Egyenleg az összes számlán', 'Balance on all accounts')}</p><h1><button class="num" data-sheet="cash"><span id="big">${num(BALANCE)}</span>&nbsp;Ft</button></h1><p class="mute">${bankAt()}</p></div>
      <ul class="accs in" style="--d:700">${ACCOUNTS.map((a, i) => `<li><button data-sheet="acct:${i}"><span>${tr(a.hu, a.en)}<small>${a.bank}</small></span><b class="n">${ft(a.amt)}</b></button></li>`).join('')}</ul></section>
    ${chart(tr('Cash-flow, következő 8 hét', 'Cash flow, next 8 weeks'), 8)}
    <section class="figs in" style="--d:1700">
      <div class="panel"><h2>${tr('Január eddig', 'January so far')}</h2>${fig('data-go="/money/items/in"', tr('Bevétel', 'Income'), ft(m.in), tr(m.nIn + ' beérkezett utalás', m.nIn + ' payments received'), m.in / mx * 100)}${fig('data-go="/money/items/out"', tr('Kiadás', 'Spending'), ft(m.out), tr(m.nOut + ' kifizetés', m.nOut + ' payments made'), m.out / mx * 100)}</div>
      <div class="panel"><h2>${tr('Tartozások', 'Debts')}</h2>${fig('data-go="/debts"', tr('Ön tartozik', 'You owe'), ft(SUMS.owe), tr(`ebből ${ft(SUMS.week)} ezen a héten esedékes`, `${ft(SUMS.week)} of it is due this week`))}${fig('data-go="/debts"', tr('Önnek tartoznak', 'Owed to you'), ft(SUMS.owed), tr(`ebből ${ft(SUMS.late)} lejárt`, `${ft(SUMS.late)} of it is overdue`))}</div>
      <div class="panel wide"><h2>${tr('Adó', 'Tax')} <small>${est()}</small></h2><div class="three">${fig('data-sheet="vat:dec"', tr('Befizetendő áfa', 'VAT to pay'), ft(v.pay), tr('holnapig, ' + day(v.due), 'by tomorrow, ' + day(v.due)))}${fig('data-sheet="vat:dec"', tr('Levonható áfa', 'VAT you can reclaim'), ft(v.inp), tr('a decemberi bejövő számlákból', 'from December supplier invoices'))}${fig('data-sheet="tax"', tr('Adótartalék', 'Tax reserve'), ft(SUMS.tax), tr('február végéig', 'to the end of February'))}</div></div>
    </section>
    <section class="mails" id="mails"><div class="sh"><h2>${waitN(S.open.length)}</h2><p class="mute">${never()}</p></div><div class="ml">${S.open.map(k => { const r = RECEIVABLES[LETTERS[k].inv], m = mailText(k); return `<article class="mailc" data-k="${k}"><header><h3>${tr(...KIND[k])}</h3><b class="n">${ft(r.amt)}</b></header><p class="mute">${r.who}, ${status(r)}</p><div class="tx"><p class="mute">${tr('Címzett', 'To')}: ${LETTERS[k].email}</p><b>${nb(m.s)}</b>${paras(m.b)}</div><footer><button class="btn" data-ok="${k}">${tr('Jóváhagyom és küldöm', 'Approve and send')}</button><button class="btn q" data-sheet="letter:${k}">${tr('Részletek', 'Details')}</button></footer></article>`; }).join('')}</div></section>`;
  },
  after(el) { countUp($('#big', el), BALANCE, 200, 1700); mountChart(el, NEXT, LOW + 1); },
};

/* ---------- Money ---------- */
const weeksOf = p => { const o = []; let a = PERIODS[p][0]; const z = p === 'jan' ? TODAY : PERIODS[p][1]; while (a <= z) { let b = a; while (D(b).getUTCDay() !== 0 && b < z) b = addD(b, 1); const x = inP(p).filter(t => t.date >= a && t.date <= b); o.push({ from: a, to: b, in: sum(x.filter(t => t.amt > 0)), out: -sum(x.filter(t => t.amt < 0)) }); a = addD(b, 1); } return o; };
PAGES.money = {
  html() {
    const m = totals(S.per), w = weeksOf(S.per), mx = Math.max(...w.flatMap(x => [x.in, x.out])), cats = byCat(S.per).filter(c => c.n), wait = TX.filter(t => t.ask && !t.cat).length, miss = inP('dec').filter(t => !t.doc).length;
    const wid = (k, name, val, n, act) => `<button class="panel widget" data-go="/money/items/${k}"><span class="wt"><span class="fn">${name}</span>${ico('right', 22)}</span><b class="n">${ft(val)}</b><span class="cols" aria-hidden="true">${w.map(x => `<i><i class="${x[k] ? '' : 'z'}" style="height:${x[k] / mx * 100}%"></i><small>${day(x.from).replace(/\.$/, '')}</small></i>`).join('')}</span><span class="mute">${n}</span></button>`;
    return `${top_(`<h1>${tr('Pénz', 'Money')}</h1>`, periods())}
    ${chart(tr('Cash-flow, az elmúlt 7 és a következő 8 hét', 'Cash flow, the past 7 and the next 8 weeks'), 16)}
    <section class="two">${wid('in', tr('Bevétel', 'Income') + ', ' + perName(S.per), m.in, tr(`${m.nIn} beérkezett utalás, hetente`, `${m.nIn} payments received, by week`))}${wid('out', tr('Kiadás', 'Spending') + ', ' + perName(S.per), m.out, tr(`${m.nOut} kifizetés, hetente`, `${m.nOut} payments made, by week`))}</section>
    <section class="split"><div><div class="sh"><h2>${tr('Kiadások kategóriánként', 'Spending by category')}</h2><button class="lnk" data-go="/money/categories">${tr('Mind a ' + CATS.length + ' kategória', 'All ' + CATS.length + ' categories')}</button></div><ul class="cats short">${cats.slice(0, 5).map(catRow).join('')}</ul></div>
      <button class="panel pack" data-go="/money/accountant"><span class="wt"><h2>${tr('Könyvelői összesítő', 'Summary for the accountant')}</h2>${ico('right', 22)}</span><p>${tr('2026. december letölthető: kategóriák, áfa, tételek.', 'December 2026 is ready to download: categories, VAT, items.')}</p><p class="mute">${tr(miss + ' tételhez hiányzik a bizonylat.', miss + ' item has no document yet.')}</p></button></section>`;
  },
  after(el) { mountChart(el, [...PAST, ...NEXT], PAST.length); },
};
const catRow = c => `<li><button data-go="/money/items/cat-${c.id || 'none'}"><b class="p">${c.n ? pct(c.p) : '0%'}</b><span class="cn">${tr(c.hu, c.en)}</span><i class="bar"><i style="width:${c.p}%"></i></i><span class="n a">${ft(c.amt)}</span><span class="mute k">${tr(c.n + ' tétel', c.n + (c.n === 1 ? ' item' : ' items'))}</span></button></li>`;

/* ---------- Money › items, the Loupe ---------- */
PAGES.items = {
  html(sub) {
    const cat = sub && sub.startsWith('cat-') ? sub.slice(4) : null, f = cat ? 'out' : sub || 'all', all = inP(S.per), m = totals(S.per);
    const rows = this.rows = all.filter(t => cat ? t.amt < 0 && (t.cat || 'none') === cat : f === 'in' ? t.amt > 0 : f === 'out' ? t.amt < 0 : true).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : b.i - a.i);
    const c = cat && byCat(S.per).find(x => (x.id || 'none') === cat), bal = t => BALANCE - sum(TX.filter(x => x.i > t.i));
    const side = [[tr('Nyitó egyenleg', 'Opening balance'), num(m.open)], [tr('Bevétel', 'Income'), '+' + num(m.in), 'in'], [tr('Kiadás', 'Spending'), num(-m.out), 'out'], [S.per === 'jan' ? tr('Egyenleg ma', 'Balance today') : tr('Záró egyenleg', 'Closing balance'), num(m.close)]];
    const chip = (k, a) => `<button data-go="/money/items${k ? '/' + k : ''}" aria-pressed="${!cat && (f === (k || 'all'))}">${a}</button>`;
    return `${top_(crumb(cat ? '/money/categories' : '/money', cat ? tr('Kategóriák', 'Categories') : tr('Pénz', 'Money')), periods())}
    <div class="ph"><h1>${cat ? catOf(cat === 'none' ? null : cat) : f === 'in' ? tr('Bevételek', 'Income') : f === 'out' ? tr('Kiadások', 'Spending') : tr('Minden tétel', 'All items')}</h1><div class="seg" role="group" aria-label="${tr('Szűrő', 'Filter')}">${chip('', tr('Mind', 'All'))}${chip('in', tr('Bevétel', 'Income'))}${chip('out', tr('Kiadás', 'Spending'))}</div></div>
    <div class="lay"><section class="ledger mono"><div class="hd" aria-hidden="true"><span>${tr('Dátum', 'Date')}</span><span>${tr('Tétel', 'Item')}</span><span class="kc">${tr('Kategória', 'Category')}</span><span class="r">${tr('Összeg', 'Amount')}</span><span class="r bc">${tr('Egyenleg', 'Balance')}</span></div>
      ${rows.length ? `<div class="lw" tabindex="0" role="listbox" aria-label="${tr('Tételek', 'Items')}"><ol role="presentation">${rows.map((t, i) => `<li role="option" id="r${i}" data-i="${i}"><span class="d">${day(t.date)}</span><span class="w">${whoOf(t)}</span><span class="kc">${t.amt > 0 ? tr('Bevétel', 'Income') : catOf(t.cat)}</span><span class="r a">${sgn(t.amt)}</span><span class="r bc">${num(bal(t))}</span></li>`).join('')}</ol>
      <div class="loupe" aria-hidden="true"><div class="strip">${rows.map(t => `<div class="bg"><span class="d">${day(t.date)}</span><span class="w"><b>${whoOf(t)}</b><small>${t.no || why(t)}</small></span><span class="kc">${t.amt > 0 ? tr('Bevétel', 'Income') : catOf(t.cat)}</span><span class="r a"><b>${sgn(t.amt)}</b></span><span class="r bc">${num(bal(t))}</span></div>`).join('')}</div></div></div>` : `<p class="empty">${tr('Ebben az időszakban nincs ilyen tétel.', 'No such item in this period.')}</p>`}</section>
      <aside class="panel sum"><h2>${tr('Összegzés', 'Summary')}</h2><p class="mute">${perLong(S.per)}</p>${c ? `<div class="share"><b>${pct(c.p)}</b><p>${tr('az összes kiadásból', 'of all spending')}</p><i class="bar"><i style="width:${c.p}%"></i></i><p class="mute">${tr(`${ft(c.amt)}, ${c.n} tétel`, `${ft(c.amt)}, ${c.n} items`)}</p></div>` : ''}<dl class="mono">${side.map(([a, b, k]) => `<div class="${k && k === f && !cat ? 'on' : ''}"><dt>${a}</dt><dd>${b}&nbsp;Ft</dd></div>`).join('')}</dl><button class="btn t" data-go="/money/accountant">${tr('Könyvelői összesítő', 'Summary for the accountant')}</button></aside></div>`;
  },
  after(el) {
    const w = $('.lw', el); if (!w) return; const self = this, ol = $('ol', w), lis = $$('li', ol), lp = $('.loupe', w), st = $('.strip', w), n = this.rows.length; let sel = 0, pos = still ? 0 : -1.2, vel = 0, old = null, P = 44, H = 92, G = 26;
    const pick = i => { sel = clamp(i, 0, n - 1); w.setAttribute('aria-activedescendant', 'r' + sel); $$('li', ol).forEach((x, k) => x.setAttribute('aria-selected', k === sel)); };
    const open = () => openSheet('tx:' + self.rows[sel].i);
    // the rows make room for the loupe, so nothing is ever hidden behind it
    const rowAt = e => { const y = e.clientY - w.getBoundingClientRect().top, m = G + (pos + .5) * P; return Math.abs(y - m) < H / 2 ? null : Math.floor((y < m ? y : y - 2 * G) / P); };
    w.onpointermove = e => { const r = e.pointerType === 'mouse' ? rowAt(e) : null; if (r != null) pick(r); };
    w.onclick = e => { const r = rowAt(e); r == null ? open() : pick(r); };
    w.onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(sel + d); $('#r' + sel).scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter') { e.preventDefault(); open(); } };
    pick(0);
    C.tick = dt => { if (still) pos = sel; else for (let k = 0; k < 2; k++) { const h = dt / 2; vel += ((sel - pos) * 210 - vel * 23) * h; pos += vel * h; } if (old !== null && Math.abs(pos - old) < 1e-4) return; old = pos; const y = G + (pos + .5) * P - H / 2; lis.forEach((l, i) => l.style.transform = `translateY(${(clamp(i - pos, -1, 1) * G).toFixed(2)}px)`); lp.style.transform = `translateY(${y}px) scaleY(${1 + Math.min(.05, Math.abs(vel) * .003)})`; st.style.transform = `translateY(${-pos * H}px)`; ol.style.setProperty('--a', y + 'px'); ol.style.setProperty('--b', y + H + 'px'); };
    C.fit = () => { P = lis[0].offsetHeight; H = lp.offsetHeight; old = null; C.tick(0); }; C.fit();
  },
};
const why = t => t.ask && !t.cat ? tr('besorolásra vár', 'waiting to be sorted') : { fee: tr('bankköltség', 'bank fee'), wages: tr('bérutalás', 'wages'), payroll: tr('adófizetés', 'tax payment'), vat: tr('adófizetés', 'tax payment') }[t.who] || (t.card ? tr('kártyás vásárlás', 'card payment') : tr('bizonylat hiányzik', 'document missing'));

/* ---------- Money › categories ---------- */
PAGES.categories = {
  html() {
    const c = byCat(S.per), m = totals(S.per), w = TX.filter(t => t.ask && !t.cat && S.per === 'jan');
    return `${top_(crumb('/money', tr('Pénz', 'Money')), periods())}<div class="ph"><h1>${tr('Kiadások kategóriánként', 'Spending by category')}</h1><p><b class="n">${ft(m.out)}</b> <span class="mute">${perLong(S.per)}</span></p></div>
    ${w.length ? `<section class="panel sort"><div class="sh"><h2>${tr(w.length + ' tétel vár besorolásra', w.length + (w.length === 1 ? ' item waits' : ' items wait') + ' to be sorted')}</h2><p class="mute">${tr('Az AI javasol, Ön dönt.', 'The AI suggests, you decide.')}</p></div><ul>${w.map(t => `<li><span class="w"><b>${t.who}</b><small>${day(t.date)}, ${why({ ...t, ask: 0 })}</small></span><span class="n mono">${sgn(t.amt)} Ft</span><span class="ac"><button class="btn t" data-cat="${t.i}:${t.ask}">${ico('ok', 18)}${catOf(t.ask)}</button><button class="btn q" data-sheet="tx:${t.i}">${tr('Más kategória', 'Another category')}</button></span></li>`).join('')}</ul></section>` : ''}
    <ul class="cats">${c.map(catRow).join('')}</ul>`;
  },
};

/* ---------- Money › summary for the accountant ---------- */
const packData = p => { const m = totals(p), v = vatOf(p), c = byCat(p).filter(c => c.n), items = inP(p), miss = items.filter(t => !t.doc); return { m, v, c, items, miss }; };
PAGES.accountant = {
  html() {
    const { m, v, c, items, miss } = packData(S.per), row = (a, b, cls = '') => `<tr class="${cls}"><th scope="row">${a}</th><td>${b}</td></tr>`;
    return `${top_(crumb('/money', tr('Pénz', 'Money')), periods())}<div class="ph"><h1>${tr('Könyvelői összesítő', 'Summary for the accountant')}</h1><div class="acts"><button class="btn" data-x="xlsx">${ico('down', 18)}Excel</button><button class="btn t" data-x="csv">CSV</button><button class="btn t" data-x="pdf">${tr('Nyomtatás, PDF', 'Print, PDF')}</button></div></div>
    ${S.per === 'jan' ? `<p class="note">${tr('A január még nem zárult le, ez a 19-ig tartó állapot.', 'January is not closed yet, this shows it up to the 19th.')}</p>` : ''}
    <article class="paper"><header><div><b>${ORG}</b><p>${perLong(S.per)}</p></div><p>${tr('Mintaadatok. Előkészítő összesítő, nem könyvelés.', 'Sample data. A preparation, not bookkeeping.')}</p></header>
      <div class="pcols"><section><h2>${tr('Pénzmozgás', 'Money movements')}</h2><table class="mono">${row(tr('Nyitó egyenleg', 'Opening balance'), ft(m.open))}${row(tr('Bevétel', 'Income') + ` (${m.nIn})`, ft(m.in))}${row(tr('Kiadás', 'Spending') + ` (${m.nOut})`, ft(-m.out))}${row(tr('Záró egyenleg', 'Closing balance'), ft(m.close), 'tt')}</table>
        <h2>${tr('Áfa a számlák alapján', 'VAT from invoices')} <small>${est()}</small></h2><table class="mono">${row(tr('Kiállított számlák áfája', 'VAT on invoices issued'), ft(v.out))}${row(tr('Levonható áfa', 'Reclaimable VAT'), ft(-v.inp))}${row(tr('Befizetendő', 'To pay') + ', ' + day(v.due), ft(v.pay), 'tt')}</table>
        <h2>${tr('Hiányzó bizonylat', 'Missing documents')}</h2>${miss.length ? `<table class="mono">${miss.map(t => row(`${day(t.date)} ${whoOf(t)}`, ft(t.amt))).join('')}</table>` : `<p>${tr('Nincs hiányzó bizonylat.', 'Nothing is missing.')}</p>`}</section>
      <section><h2>${tr('Kiadások kategóriánként', 'Spending by category')}</h2><table class="mono">${c.map(x => `<tr><th scope="row">${tr(x.hu, x.en)}</th><td>${pct(x.p)}</td><td>${ft(x.amt)}</td></tr>`).join('')}<tr class="tt"><th scope="row">${tr('Összesen', 'Total')}</th><td>100%</td><td>${ft(m.out)}</td></tr></table></section></div>
      <p class="mute">${tr(`Az Excel- és a CSV-fájlban mind a ${items.length} tétel benne van.`, `The Excel and CSV files contain all ${items.length} items.`)}</p></article>`;
  },
};

/* ---------- Debts ---------- */
PAGES.debts = {
  html() {
    const g = [[tr('30 napnál régebben lejárt', 'Overdue for over 30 days'), LATE.filter(r => dayDiff(TODAY, r.due) > 30), 'a'], [tr('1–30 napja lejárt', 'Overdue for 1–30 days'), LATE.filter(r => dayDiff(TODAY, r.due) <= 30), 'b'], [tr('Még nem járt le', 'Not due yet'), NOTDUE, 'c']];
    const pay = [[tr('Ezen a héten', 'This week'), DUEWK, 'a'], [tr('Később', 'Later'), PAYABLES.filter(p => !DUEWK.includes(p)), 'c']];
    const col = (t, tot, gs, r) => `<section class="panel debt"><h2>${t}</h2><p class="big n">${ft(tot)}</p><div class="stack" aria-hidden="true">${gs.map(x => `<i class="${x[2]}" style="flex:${sum(x[1])}"></i>`).join('')}</div>${gs.map(x => `<h3><span class="${x[2]}">${x[0]}</span><span class="n">${ft(sum(x[1]))}</span></h3><ul>${x[1].map(r).join('')}</ul>`).join('')}</section>`;
    return `${top_(`<h1>${tr('Tartozások', 'Debts')}</h1>`)}<div class="two debts">${col(tr('Ön tartozik', 'You owe'), SUMS.owe, pay, r => `<li><button data-sheet="partner:${r.who}"><span>${r.who}<small>${r.no}, ${status(r)}</small></span><span class="n mono">${ft(r.amt)}</span></button></li>`)}
      ${col(tr('Önnek tartoznak', 'Owed to you'), SUMS.owed, g, r => `<li><button data-sheet="${r.k && S.open.includes(r.k) ? 'letter:' + r.k : 'partner:' + r.who}"><span>${r.who}<small>${r.no}, ${status(r)}${r.promise ? '. ' + tr('Ígéret: január 22.', 'Promised for 22 January') : ''}</small></span><span class="n mono">${ft(r.amt)}</span>${r.k && S.open.includes(r.k) ? `<em>${tr('levél vár', 'letter waits')}</em>` : ''}</button></li>`)}</div>
      <p class="note">${tr('A kiegyenlített számlák a bankszámla alapján tűnnek el innen.', 'Paid invoices leave this list when the money shows up in the bank.')}</p>`;
  },
};

/* ---------- Cash-flow ---------- */
PAGES.cash = {
  html() {
    return `${top_(`<h1>Cash-flow</h1>`)}${chart(tr('Következő 8 hét', 'Next 8 weeks'), 8)}<p class="note">${tr('38 kifizetett számla alapján számolva. Az óvatos vonal későbbi befizetésekkel és a régen lejárt számla nélkül számol.', 'Based on 38 paid invoices. The cautious line expects later payments and leaves out the long overdue invoice.')}</p>
    <section class="split"><div><h2>${tr('Hétről hétre', 'Week by week')}</h2><table class="wk mono"><thead><tr><th>${tr('Hét', 'Week')}</th><th>${tr('Bejön', 'In')}</th><th>${tr('Kimegy', 'Out')}</th><th>${tr('Várható', 'Expected')}</th><th>${tr('Óvatos', 'Cautious')}</th></tr></thead><tbody>${FE.map((w, i) => `<tr class="${i === LOW ? 'low' : ''}" data-sheet="week:${i}"><th scope="row"><button data-sheet="week:${i}">${range(w.from, w.to)}${i === LOW ? `<small>${tr('legszűkebb', 'tightest')}</small>` : ''}</button></th><td data-l="${tr('Bejön', 'In')}">${sgn(sum(w.items.filter(x => x.amt > 0)))}</td><td data-l="${tr('Kimegy', 'Out')}">${num(sum(w.items.filter(x => x.amt < 0)))}</td><td data-l="${tr('Várható', 'Expected')}"><b>${num(w.end)}</b></td><td data-l="${tr('Óvatos', 'Cautious')}">${num(FC[i].end)}</td></tr>`).join('')}</tbody></table></div>
      <aside class="panel cal"><h2>${tr('Adónaptár', 'Tax calendar')} <small>${est()}</small></h2><ul>${TAXES.map(x => `<li><span><b>${day(x.due)}</b>${whoOf({ who: x.key })}</span><span class="n mono">${ft(x.amt)}</span></li>`).join('')}</ul></aside></section>`;
  },
  after(el) { mountChart(el, NEXT, LOW + 1); },
};

/* ---------- Partners ---------- */
PAGES.partners = {
  html() {
    const openOf = p => sum((p.type === 'c' ? RECEIVABLES : PAYABLES).filter(r => r.who === p.who));
    const tb = (type, h, last) => `<section class="plist"><h2>${h}</h2><table class="mono"><thead><tr><th>${tr('Partner', 'Partner')}</th><th>${type === 'c' ? tr('Forgalom, 12 hónap', 'Revenue, 12 months') : tr('Vásárlás, 12 hónap', 'Purchases, 12 months')}</th><th>${tr('Nyitott', 'Open')}</th><th>${last}</th></tr></thead><tbody>${PARTNERS.filter(p => p.type === type).map(p => `<tr data-name="${p.who.toLowerCase()}" data-sheet="partner:${p.who}"><th scope="row"><button data-sheet="partner:${p.who}">${p.who}</button></th><td data-l="${tr('12 hónap', '12 months')}">${num(p.rev)}</td><td data-l="${tr('Nyitott', 'Open')}">${openOf(p) ? num(openOf(p)) : '0'}</td><td data-l="${last}">${type === 'c' ? tr(p.avg + ' nap', p.avg + (p.avg === 1 ? ' day' : ' days')) : p.n}</td></tr>`).join('')}</tbody></table></section>`;
    return `${top_(`<h1>${tr('Partnerek', 'Partners')}</h1>`)}<div class="ph2"><label class="find">${ico('find', 20)}<span class="sr">${tr('Keresés', 'Search')}</span><input id="find" type="search" placeholder="${tr('Partner keresése', 'Find a partner')}"></label><p class="mute">${tr('Csak tények a számlákból és a bankból, minősítés nélkül.', 'Only facts from invoices and the bank, no ratings.')}</p></div>${tb('c', tr('Vevők', 'Customers'), tr('Átlagos késés', 'Average delay'))}${tb('s', tr('Szállítók', 'Suppliers'), tr('Számlák', 'Invoices'))}<p class="empty" id="nof" hidden>${tr('Nincs ilyen nevű partner.', 'No partner with this name.')}</p>`;
  },
  after(el) { $('#find', el).oninput = e => { const q = e.target.value.trim().toLowerCase(); let k = 0; $$('tr[data-name]', el).forEach(r => { r.hidden = !r.dataset.name.includes(q); k += !r.hidden; }); $$('.plist', el).forEach(s => s.hidden = !$('tr[data-name]:not([hidden])', s)); $('#nof', el).hidden = !!k; }; },
};

/* ---------- Settings ---------- */
PAGES.settings = {
  html() {
    const r = (a, b, c = '') => `<li><span><b>${a}</b><small>${b}</small></span>${c}</li>`, tg = (k, a, b) => r(a, b, `<button class="tg" role="switch" aria-checked="${!!S.set[k]}" aria-label="${a}" data-set="${k}"><i></i></button>`), g = (h, x) => `<section class="panel"><h2>${h}</h2><ul class="rows">${x}</ul></section>`;
    return `${top_(`<h1>${tr('Beállítások', 'Settings')}</h1>`)}<div class="sets">
    ${g(tr('Kapcsolatok', 'Connections'), r('NAV Online Számla', tr('csak lekérdezés, módosítani nem tud', 'read-only, it cannot change anything'), `<em>${tr('él', 'live')}</em>`) + ['A bank', 'B bank'].map(b => r(b, tr(`hozzájárulás ${dayL(ACCOUNTS.find(a => a.bank === b).till)}`, `consent until ${dayL(ACCOUNTS.find(a => a.bank === b).till)}`), `<em>${tr('él', 'live')}</em>`)).join(''))}
    ${g(tr('Emberek', 'People'), r(tr('Tulajdonos', 'Owner'), tr('mindent lát, ő hagy jóvá', 'sees everything and approves')) + r(tr('Könyvelő', 'Accountant'), tr('megnézhet és letölthet, jóvá nem hagyhat', 'can view and download, cannot approve')))}
    ${g(tr('Értesítések', 'Notifications'), tg('brief', tr('Reggeli összefoglaló', 'Morning brief'), tr('minden nap 6:30-kor, e-mailben', 'every day at 6:30, by email')) + tg('tax', tr('Adóhatáridők', 'Tax deadlines'), tr('a határidő előtt', 'before the deadline')))}
    ${g(tr('Biztonság', 'Security'), r(tr('Kétlépcsős belépés', 'Two-step login'), tr('mindenkinek kötelező', 'required for everyone'), `<em>${tr('bekapcsolva', 'on')}</em>`) + `<li><button class="rw" data-sheet="log"><span><b>${tr('Jóváhagyások naplója', 'Approval log')}</b><small>${tr('ki, mit és mikor hagyott jóvá', 'who approved what, and when')}</small></span>${ico('right', 20)}</button></li>`)}
    ${g(tr('Megjelenés', 'Appearance'), r(tr('Színek', 'Colours'), tr('világos és sötét témával', 'each with a light and a dark theme'), `<span class="seg">${[['forest', tr('Erdő', 'Forest')], ['royal', tr('Királykék', 'Royal')]].map(([p, n]) => `<button data-pal="${p}" aria-pressed="${S.pal === p}">${n}</button>`).join('')}</span>`) + r(tr('Téma', 'Theme'), S.mode === 'dark' ? tr('sötét', 'dark') : tr('világos', 'light'), themeSw()) + r(tr('Nyelv', 'Language'), tr('magyar', 'English'), `<button class="btn t" data-act="lang">${tr('English', 'Magyar')}</button>`))}
    ${g(tr('Adatok', 'Data'), `<li><button class="rw" data-say="${tr('A mintában nincs valódi adat, amit le lehetne tölteni.', 'The mock holds no real data to download.')}"><span><b>${tr('Minden adat letöltése', 'Download all data')}</b><small>${tr('géppel olvasható fájlban', 'in a machine-readable file')}</small></span>${ico('down', 20)}</button></li><li><button class="rw" data-say="${tr('A mintában nincs valódi adat, amit törölni lehetne.', 'The mock holds no real data to delete.')}"><span><b>${tr('Minden adat törlése', 'Delete all data')}</b><small>${tr('csak a tulajdonos indíthatja', 'only the owner can start it')}</small></span>${ico('right', 20)}</button></li>`)}</div>`;
  },
};
