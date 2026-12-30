/* The frame of the mock: language, side tab bar, sheets, moving between pages, review bar. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const eOut = x => 1 - Math.pow(1 - clamp(x), 3), eIO = x => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, FRAME = /[?&]frame=1/.test(location.hash);
const fresh = () => ({ open: ['soft', 'notice', 'headsup'], edits: {}, log: [], chats: null, chat: null, per: 'jan', set: { brief: 1, tax: 1 } });
const S = { pal: 'forest', mode: 'light', lang: 'hu', bar: 1, rail: 0, ...fresh() }, C = {}, SORTED = TX.map(t => t.cat);
let L = 'hu', lastPointer = 'mouse';
const tr = (hu, en) => L === 'hu' ? hu : en, mob = () => innerWidth <= 760;
const day = d => { const x = D(d), m = x.getUTCMonth(), n = x.getUTCDate(); return L === 'hu' ? `${MH[m]}\u00a0${n}.` : `${n}\u00a0${ME[m]}`; };
const FULL = ['január', 'február', 'március', 'április', 'május', 'június', 'július', 'augusztus', 'szeptember', 'október', 'november', 'december'], FULLE = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayL = d => { const x = D(d), m = x.getUTCMonth(), n = x.getUTCDate(), y = x.getUTCFullYear(); return L === 'hu' ? `${y}. ${FULL[m]} ${n}-ig` : `${n} ${FULLE[m]} ${y}`; };
const till = d => { const x = D(d); return L === 'hu' ? `${FULL[x.getUTCMonth()]} ${x.getUTCDate()}-ig` : `${x.getUTCDate()} ${FULLE[x.getUTCMonth()]}`; };
const clock = () => { const n = new Date(), h = n.getHours(); return `${h < 7 ? 8 : h}:${String(n.getMinutes()).padStart(2, '0')}`; };   // the date is the sample's, the time is the computer's
const stage = $('#stage'), scroll = $('#scroll'), app = $('#app'), rail = $('#rail'), sheet = $('#sheet'), veil = $('#veil'), toastEl = $('#toast');

/* ---------- pieces ---------- */
const svgSun = '<svg class="su" viewBox="0 0 16 16"><circle cx="8" cy="8" r="2.8"/><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3.05 3.05l1.1 1.1M11.85 11.85l1.1 1.1M3.05 12.95l1.1-1.1M11.85 4.15l1.1-1.1"/></svg>';
const svgMoon = '<svg class="mo" viewBox="0 0 16 16"><path d="M13.5 9.7A5.900 5.900 0 0 1 6.3 2.500a5.900 5.900 0 1 0 7.2 7.200Z"/></svg>';
const themeSw = () => `<button class="sw lq" data-act="mode" role="switch" aria-checked="${S.mode === 'dark'}" aria-label="${tr('Sötét téma', 'Dark theme')}"><i></i>${svgSun}${svgMoon}</button>`;
const langBtn = () => `<button class="langb" data-act="lang" lang="${L === 'hu' ? 'en' : 'hu'}" aria-label="${L === 'hu' ? 'English' : 'Magyar'}">${mob() ? (L === 'hu' ? 'EN' : 'HU') : L === 'hu' ? 'English' : 'Magyar'}</button>`;
const ICON = {
  home: '<path d="M3 9.5 11 3l8 6.500V19h-5.500v-5.500h-5V19H3z"/>', money: '<path d="M3 7.500h16v10.500H3zM3 7.5 14.5 3.500v4"/><circle cx="14.8" cy="12.7" r="1.1"/>',
  debts: '<path d="M4 7.500h12.500M13 4l3.500 3.500L13 11M18 14.500H5.500M9 11l-3.500 3.500L9 18"/>', ai: '<path d="M4 4.500h14v10.500h-7.500L6.5 18.500V15H4z"/><path d="M11 7l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  cash: '<path d="M2.500 9c2.100-2.600 4.200-2.600 6.300 0s4.200 2.600 6.300 0 3.200-2.300 4.400-1.300M2.500 14.500c2.100-2.600 4.200-2.600 6.300 0s4.200 2.600 6.300 0 3.200-2.300 4.400-1.300"/>',
  partners: '<circle cx="8.200" cy="7.500" r="3"/><path d="M2.500 18c.4-3.600 2.600-5.500 5.700-5.500s5.300 1.900 5.700 5.500M14 4.800a3 3 0 0 1 0 5.400M16 12.900c2 .7 3.200 2.400 3.500 5.100"/>',
  settings: '<path d="M3 6.500h8M15.500 6.500H19M3 15.500h3.500M11 15.500h8"/><circle cx="13.2" cy="6.500" r="2.200"/><circle cx="8.700" cy="15.500" r="2.200"/>',
  chev: '<path d="m5.500 8.500 5.500 5.500 5.500-5.500"/>', right: '<path d="M4 11h13.500M12.5 6l5 5-5 5"/>', left: '<path d="M18 11H4.500M9.500 6l-5 5 5 5"/>', up: '<path d="M11 18V4.500M6 9.500l5-5 5 5"/>', down: '<path d="M11 3.500V14M6.500 9.800 11 14l4.500-4.200M4 18h14"/>', ok: '<path d="m4.500 11.500 4.300 4.300L17.500 7"/>', find: '<circle cx="9.800" cy="9.800" r="5.800"/><path d="m14.200 14.200 4.300 4.300"/>' };
const ico = (n, s = 22) => `<svg viewBox="0 0 22 22" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
let t0 = -1e6; const opening = () => performance.now() - t0 < 3000;
function countUp(el, to, delay, dur) { if (!opening()) return; const s = performance.now() + delay; const step = n => { const k = clamp((n - s) / dur); el.textContent = num(to * eOut(k)); if (k < 1 && el.isConnected) requestAnimationFrame(step); }; el.textContent = num(0); requestAnimationFrame(step); }


/* Lens for fixed controls (dock, switch, sheet): bends the page itself at the rim.
   Chromium can run an SVG displacement map as a backdrop filter; other browsers get plain frosted glass. */
const canBend = !!(navigator.userAgentData && navigator.userAgentData.brands.some(b => b.brand === 'Chromium'));
let lensId = 0;
function bend(el, { depth = 16, power = 34, blur = 5 } = {}) {
  if (!canBend) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.cssText = 'position:absolute;pointer-events:none';
  const id = 'lens' + (++lensId); el.append(svg);
  const make = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || !h) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) {
      const px = i + .5 - w / 2, py = j + .5 - h / 2, qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r;
      let nx = 0, ny = 0, dist;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l * Math.sign(px); ny = qy / l * Math.sign(py); }
      else if (qx > qy) { dist = qx - r; nx = Math.sign(px); } else { dist = qy - r; ny = Math.sign(py); }
      const k = Math.pow(Math.max(0, 1 + dist / depth), 2); d[o] = 128 - 127 * nx * k; d[o + 1] = 128 - 127 * ny * k; d[o + 2] = 128; d[o + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="b" in2="m" scale="${power}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    el.style.backdropFilter = `url(#${id}) saturate(1.5)`;
  };
  make(); new ResizeObserver(make).observe(el);
}

/* ---------- the side tab bar ---------- */
const NAV = [['home', 'Kezdőlap', 'Home'], ['money', 'Pénz', 'Money'], ['debts', 'Tartozások', 'Debts'], ['ai', 'AI', 'AI'], ['cash', 'Cash-flow', 'Cash flow'], ['partners', 'Partnerek', 'Partners'], ['settings', 'Beállítások', 'Settings']];
const pill = { y: 0, v: 0, set: false };
function drawRail() {
  const cur = route()[0]; if (!rail.dataset.l || rail.dataset.l !== L) {
    rail.dataset.l = L; rail.setAttribute('aria-label', tr('Fő menü', 'Main menu'));
    rail.innerHTML = `<i class="pill" aria-hidden="true"></i>${NAV.map(([k, hu, en]) => `<div class="it" data-k="${k}"><div><button data-go="/${k}">${ico(k)}<span>${tr(hu, en)}</span>${k === 'home' ? '<b class="bdg"></b>' : ''}</button></div></div>`).join('')}<button class="more" data-act="rail"><i>${ico('chev', 20)}</i><span></span></button>`; if (!FRAME || !mob()) bend(rail, { depth: 20, power: 40, blur: 7 });
  }
  rail.classList.toggle('open', !!S.rail); $('.more', rail).setAttribute('aria-expanded', !!S.rail); $('.more span', rail).textContent = S.rail ? tr('Kevesebb', 'Less') : tr('Több', 'More'); $('.more', rail).setAttribute('aria-label', S.rail ? tr('Kevesebb menüpont', 'Fewer pages') : tr('Minden menüpont', 'All pages'));
  $$('.it', rail).forEach((it, i) => { const on = it.dataset.k === cur; it.classList.toggle('off', !(i < 3 || S.rail || on)); const b = $('button', it); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
  const g = $('.bdg', rail); g.hidden = !S.open.length; g.innerHTML = `${S.open.length}<span class="sr"> ${tr('levél vár jóváhagyásra', 'letters wait for approval')}</span>`;
}
function movePill(dt) { // the active mark slides like a drop and stretches with its speed
  const it = $(`.it[data-k="${route()[0]}"]`, rail), p = $('.pill', rail); if (!it) return; const y = it.offsetTop; if (!pill.set || still) { pill.y = y; pill.v = 0; pill.set = true; }
  for (let i = 0; i < 3; i++) { const h = dt / 3; pill.v += ((y - pill.y) * 260 - pill.v * 24) * h; pill.y += pill.v * h; } const s = Math.min(.5, Math.abs(pill.v) * .0006); p.style.transform = `translateY(${pill.y.toFixed(2)}px) scale(${1 - s * .35},${1 + s})`;
}
const toggleRail = on => { if (!!S.rail === on) return; S.rail = on ? 1 : 0; drawRail(); saveHash(); };

/* ---------- the sheet: what stands behind a number ---------- */
const li = (a, b, c) => `<li><span>${a}</span><span class="n mono">${b}</span>${c ? `<span>${c}</span>` : ''}</li>`, h3 = (a, b) => `<h3><span>${a}</span><span class="n mono">${b}</span></h3>`;
const SHEETS = {
  cash: () => { const y = TX.filter(t => t.date === '2027-01-18' && t.amt > 0); return `<h2>${tr('Egyenleg az összes számlán', 'Balance on all accounts')}</h2><p class="tot n">${ft(BALANCE)}</p><p class="mute">${bankAt()}</p><ul style="margin-top:18px">${ACCOUNTS.map(a => li(tr(a.hu, a.en), ft(a.amt), a.bank)).join('')}</ul><h3>${tr('Tegnap érkezett', 'Arrived yesterday')}</h3><ul>${y.map(t => li(t.who, '+' + ft(t.amt), t.no)).join('')}</ul>`; },
  acct: i => { const a = ACCOUNTS[i]; return `<h2>${tr(a.hu, a.en)}</h2><p class="tot n">${ft(a.amt)}</p><p class="mute">${a.bank}. ${bankAt()}</p><dl style="margin-top:22px"><dt>${tr('Hozzáférés', 'Access')}</dt><dd>${tr('csak olvasás', 'read-only')}</dd><dt>${tr('Banki hozzájárulás', 'Bank consent')}</dt><dd>${tr(dayL(a.till), 'until ' + dayL(a.till))}</dd></dl>`; },
  tax: () => `<h2>${tr('Adótartalék február végéig', 'Tax reserve to the end of February')}</h2><p class="tot n">${ft(SUMS.tax)}</p><p class="mute">${est()}</p><ul style="margin-top:18px">${TAXRES.map(r => li(whoOf({ who: r.key }), ft(r.amt), tr('esedékes ', 'due ') + day(r.due))).join('')}</ul><p class="mute" style="margin-top:16px">${tr('Ennyit érdemes félretenni a számlákon lévő pénzből.', 'This is how much of the money on the accounts is worth setting aside.')}</p>`,
  vat: p => { const v = vatOf(p), w = vatOf('jan'), row = (x, s) => li(`${x.rate}%`, ft(s * x.base * x.rate / 100), tr('nettó ', 'net ') + ft(x.base)); return `<h2>${tr('Áfa, 2026. december', 'VAT, December 2026')}</h2><p class="tot n">${ft(v.pay)}</p><p class="mute">${tr('befizetendő ', 'to pay by ') + till(v.due)}, ${est()}</p>${h3(tr('Kiállított számlák áfája', 'VAT on invoices issued'), ft(v.out))}<ul>${VAT[p].out.map(x => row(x, 1)).join('')}</ul>${h3(tr('Levonható áfa', 'VAT you can reclaim'), ft(-v.inp))}<ul>${VAT[p].inp.map(x => row(x, -1)).join('')}</ul>
    ${h3(tr('Január eddig', 'January so far'), ft(w.pay))}<ul>${li(tr('Kiállított számlák', 'Invoices issued'), ft(w.out))}${li(tr('Levonható', 'Reclaimable'), ft(-w.inp))}</ul><p class="mute" style="margin-top:16px">${tr('A számlák alapján számolva, nem a banki mozgásokból. A bevallást a könyvelője készíti.', 'Worked out from the invoices, not from the bank. Your accountant prepares the return.')}</p>`; },
  week: i => { i = +i; const w = FE[i], c = FC[i], inn = w.items.filter(x => x.amt > 0), out = w.items.filter(x => x.amt < 0), row = x => li(whoOf(x), sgn(x.amt), day(x.date) + (x.kind === 'tax' ? ', ' + est() : '') + (x.kind === 'in' && !x.r.cau ? ', ' + tr('óvatosan nem számolunk vele', 'left out of the cautious line') : ''));
    return `<h2>${range(w.from, w.to)}</h2><p class="tot n">${ft(w.end)}</p><p class="legend"><span>${tr('Várható', 'Expected')}</span><span class="c">${tr('Óvatos', 'Cautious')}: ${ft(c.end)}</span></p><ul style="margin-top:18px">${li(tr('Hét eleji egyenleg', 'Balance at the start'), num(w.open))}</ul>${inn.length ? h3(tr('Bejön', 'Coming in'), sgn(sum(inn))) + `<ul>${inn.map(row).join('')}</ul>` : ''}${out.length ? h3(tr('Kimegy', 'Going out'), sgn(sum(out))) + `<ul>${out.map(row).join('')}</ul>` : ''}${w.items.length ? '' : `<p class="mute" style="margin-top:14px">${tr('Erre a hétre nincs ismert tétel.', 'No known items for this week.')}</p>`}`; },
  letter: k => { const m = LETTERS[k], r = RECEIVABLES[m.inv], x = mailText(k), p = PARTNERS.find(p => p.who === r.who); return `<h2>${tr(...KIND[k])}</h2><p class="mute" style="margin-top:4px">${r.who}, ${ft(r.amt)}, ${status(r)}</p><div class="mail"><span class="mute">${tr('Címzett', 'To')}: ${m.email}</span><b>${nb(x.s)}</b>${S.editing === k ? `<textarea aria-label="${tr('A levél szövege', 'Text of the letter')}">${esc(x.b)}</textarea>` : paras(x.b)}</div>
    <div class="acts">${S.editing === k ? `<button class="btn" data-edit="save:${k}">${tr('Módosítás mentése', 'Save changes')}</button><button class="btn q" data-edit="off:${k}">${tr('Mégse', 'Cancel')}</button>` : `<button class="btn" data-ok="${k}">${tr('Jóváhagyom és küldöm', 'Approve and send')}</button><button class="btn q" data-edit="on:${k}">${tr('Szerkesztés', 'Edit')}</button><button class="btn q" data-drop="skip:${k}">${tr('Kihagyom', 'Skip')}</button><button class="btn q" data-drop="disp:${k}">${tr('Vitatott', 'Disputed')}</button>`}</div>
    ${h3(tr('Tények a vevőről', 'Facts about this customer'), '')}<dl><dt>${tr('Forgalom, 12 hónap', 'Revenue, 12 months')}</dt><dd class="n">${ft(p.rev)}</dd><dt>${tr('Átlagos késés', 'Average delay')}</dt><dd>${tr(p.avg + ' nap', p.avg + ' days')}</dd><dt>${tr('Kifizetett számlák', 'Paid invoices')}</dt><dd>${p.n}</dd></dl>`; },
  tx: i => { const t = TX[i], out = t.amt < 0; return `<h2>${whoOf(t)}</h2><p class="tot n">${sgn(t.amt)}&nbsp;Ft</p><dl style="margin-top:18px"><dt>${tr('Dátum', 'Date')}</dt><dd>${day(t.date)}</dd>${t.no ? `<dt>${tr('Számla', 'Invoice')}</dt><dd>${t.no}</dd>` : ''}<dt>${tr('Bizonylat', 'Document')}</dt><dd>${t.doc ? tr('megvan', 'on file') : tr('hiányzik', 'missing')}</dd>${out ? `<dt>${tr('Kategória', 'Category')}</dt><dd>${catOf(t.cat)}</dd>` : ''}</dl>${out ? `<h3>${t.cat ? tr('Áthelyezés másik kategóriába', 'Move to another category') : tr('Melyik kategóriába tartozik?', 'Which category does it belong to?')}</h3>${!t.cat && t.ask ? `<p class="mute">${tr('Az AI javaslata: ', 'The AI suggests: ') + catOf(t.ask)}</p>` : ''}<div class="pickc">${CATS.map(c => `<button class="btn ${c.id === (t.cat || t.ask) ? '' : 't'}" data-cat="${i}:${c.id}" ${c.id === t.cat ? 'aria-pressed="true"' : ''}>${tr(c.hu, c.en)}</button>`).join('')}</div>` : `<div class="acts"><button class="btn t" data-sheet="partner:${t.who}">${tr('A vevő adatai', 'About this customer')}</button></div>`}`; },
  partner: w => { const p = PARTNERS.find(p => p.who === w), c = p ? p.type === 'c' : TX.some(t => t.who === w && t.amt > 0), o = (c ? RECEIVABLES : PAYABLES).filter(r => r.who === w), x = TX.filter(t => t.who === w).reverse(); return `<h2>${w}</h2><p class="mute">${c ? tr('Vevő', 'Customer') : tr('Szállító', 'Supplier')}</p>${p ? `<dl style="margin-top:20px"><dt>${c ? tr('Forgalom, 12 hónap', 'Revenue, 12 months') : tr('Vásárlás, 12 hónap', 'Purchases, 12 months')}</dt><dd class="n">${ft(p.rev)}</dd>${c ? `<dt>${tr('Átlagos késés', 'Average delay')}</dt><dd>${tr(p.avg + ' nap', p.avg + ' days')}</dd>` : ''}<dt>${tr('Kifizetett számlák', 'Paid invoices')}</dt><dd>${p.n}</dd></dl>` : ''}
    ${h3(tr('Nyitott számlák', 'Open invoices'), ft(sum(o)))}${o.length ? `<ul>${o.map(r => li(r.no, ft(r.amt), status(r))).join('')}</ul>` : `<p class="mute">${tr('Nincs nyitott számla.', 'No open invoices.')}</p>`}${x.length ? `${h3(tr('Mozgások a bankban', 'Movements in the bank'), '')}<ul>${x.map(t => li(day(t.date), sgn(t.amt) + ' Ft', t.no)).join('')}</ul>` : ''}`; },
  log: () => `<h2>${tr('Jóváhagyások naplója', 'Approval log')}</h2>${S.log.length ? `<ul style="margin-top:18px">${S.log.map(x => li(tr(...KIND[x.k]), x.at, `${RECEIVABLES[LETTERS[x.k].inv].who}, ${tr(...x.what)}, ${tr('Tulajdonos', 'Owner')}`)).join('')}</ul>` : `<p class="mute" style="margin-top:12px">${tr('Még nincs bejegyzés. Hagyjon jóvá egy levelet a Kezdőlapon, és itt megjelenik.', 'Nothing here yet. Approve a letter on the Home page and it shows up here.')}</p><div class="acts"><button class="btn t" data-go="/home#mails">${tr('Levelek megnyitása', 'Open the letters')}</button></div>`}`,
};
let sheetFrom = null, sheetId = null;
function openSheet(id, keep) {
  const i = id.indexOf(':'), k = i < 0 ? id : id.slice(0, i), a = i < 0 ? '' : id.slice(i + 1); sheetId = id; if (!keep) S.editing = null; const bd = $('.bd', sheet); bd.innerHTML = SHEETS[k](a); bd.scrollTop = 0; $('.x', sheet).setAttribute('aria-label', tr('Bezárás', 'Close')); sheet.setAttribute('aria-label', $('h2', bd).textContent);
  if (!sheet.classList.contains('on')) sheetFrom = document.activeElement; sheet.classList.add('on'); veil.classList.add('on'); scroll.inert = rail.inert = true; (keep ? $('textarea', bd) || $('.x', sheet) : $('.x', sheet)).focus({ preventScroll: true });
}
function closeSheet() { if (!sheet.classList.contains('on')) return; sheet.classList.remove('on'); veil.classList.remove('on'); scroll.inert = rail.inert = false; S.editing = sheetId = null; sheetFrom && sheetFrom.isConnected && sheetFrom.focus({ preventScroll: true }); }
let toastT; function toast(m) { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 3400); }
function settle(k, what) {
  const W = { ok: [['jóváhagyva', 'approved'], tr('Jóváhagyva. Ez mintaadat, levél nem ment ki.', 'Approved. This is sample data, no email was sent.')], skip: [['kihagyva', 'skipped'], tr('Kihagyva, holnap újra megjelenik.', 'Skipped, it comes back tomorrow.')], disp: [['vitatottként jelölve', 'marked as disputed'], tr('Vitatottként jelölve, az emlékeztetők szünetelnek.', 'Marked as disputed, reminders are paused.')] }[what];
  S.open = S.open.filter(x => x !== k); S.log.unshift({ k, at: clock(), what: W[0] }); closeSheet(); toast(W[1]); mount({ keep: 1 });
}

/* ---------- moving between pages ---------- */
const PATHS = { '/home': 'home', '/money': 'money', '/money/items': 'items', '/money/categories': 'categories', '/money/accountant': 'accountant', '/debts': 'debts', '/ai': 'ai', '/cash': 'cash', '/partners': 'partners', '/settings': 'settings' };
// '#/money/items/out?p=royal' → [tab, path, sub, page]
function route() { const p = (location.hash.slice(1).split('?')[0] || '/home').split('/').filter(Boolean); for (let n = Math.min(p.length, 2); n; n--) { const k = '/' + p.slice(0, n).join('/'); if (PATHS[k]) return [p[0], k, p[n], PATHS[k]]; } return ['home', '/home', undefined, 'home']; }
const params = () => `?p=${S.pal}&m=${S.mode}&l=${S.lang}&t=${S.per}${S.rail ? '&all=1' : ''}${S.bar ? '' : '&bar=0'}${FRAME ? '&frame=1' : ''}`, here = () => '#' + (location.hash.slice(1).split('?')[0] || '/home');
function saveHash() { try { history.replaceState(null, '', here() + params()); } catch (e) { /* some browsers refuse this for a local file; nothing depends on it */ } }
function readHash() { const q = new URLSearchParams(location.hash.split('?')[1] || ''), g = (k, r, f) => r.test(q.get(k)) && f(q.get(k)); g('p', /^(forest|royal)$/, v => S.pal = v); g('m', /^(light|dark)$/, v => S.mode = v); g('l', /^(hu|en)$/, v => S.lang = v); g('t', /^(jan|dec)$/, v => S.per = v); g('all', /^1$/, () => S.rail = 1); if (q.get('bar') === '0' || FRAME) S.bar = 0; }
let anchor = null;
function go(to) { const [p, a] = to.split('#'); anchor = a || null; closeSheet(); if (mob()) toggleRail(false); if ('#' + p === here()) return mount({ same: 1 }); location.hash = '#' + p + params(); }
function mount({ keep, start, same } = {}) { // keep: the same page again, with new data and without moving
  L = S.lang; document.documentElement.lang = L; const y = scroll.scrollTop, [, , sub, page] = route(), P = PAGES[page]; C.chart = C.tick = C.fit = null;
  stage.className = `pal-${S.pal} ${S.mode} p-${page}${water.ok ? '' : ' nogl'}${start && !still ? ' opening' : ''}`; if (start && !still) { t0 = performance.now(); water.live = 0; setTimeout(() => stage.classList.remove('opening'), 3400); } else if (!keep) { stage.classList.remove('opening'); t0 = -1e6; }
  const id = keep && document.activeElement && document.activeElement.id; app.innerHTML = P.html(sub); app.className = keep ? '' : 'pg'; void app.offsetWidth; $$('.sw', app).forEach(e => bend(e, { depth: 12, power: 20, blur: 3 })); drawRail(); P.after && P.after(app, sub); bar(); if (id && $('#' + id)) $('#' + id).focus({ preventScroll: true });
  const el = anchor && $('#' + anchor); anchor = null; if (el) el.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); else scroll.scrollTop = keep ? y : 0; document.title = `${$('h1', app)?.textContent.trim() && page !== 'home' ? $('h1', app).textContent.trim() + ', ' : ''}${ORG}`; saveHash(); idle = 0;
}

/* ---------- the picture, frame by frame ---------- */
const PAL = { 'forest light': ['#ffffff', '#dcf3e7', '#a9dcc2', '#14532d'], 'forest dark': ['#08271a', '#11432d', '#1f6a48', '#c4f3d9'], 'royal light': ['#f8f9fb', '#d8e0eb', '#a9b8cc', '#2347d6'], 'royal dark': ['#141c29', '#243247', '#3c5170', '#7c9bff'] };
const target = () => PAL[S.pal + ' ' + S.mode].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
let pal = target(), darkK = 0, time = 0, last = 0, idle = 0, skip = false, acc = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = now - last; last = now; if (document.hidden || $('#phone').classList.contains('on')) return; const dt = Math.min(.05, raw / 1000), open = (now - t0) / 1000; time += still ? 0 : dt; idle += dt;
  movePill(dt); C.tick && C.tick(dt); if (idle > 6) { skip = !skip; if (skip) return; }          // rest at half speed when nobody touches it
  const tg = target(), k = still ? 1 : 1 - Math.exp(-dt * 7); pal = pal.map((c, i) => c.map((x, j) => lerp(x, tg[i][j], k))); darkK = lerp(darkK, S.mode === 'dark' ? 1 : 0, k);
  const c = C.chart; if (!c || scroll.scrollTop > c.box.offsetTop + c.h + 400) return; c.frame(dt, open, time, pal, darkK);
  if (raw < 400 && idle < 6) { acc += raw; if (++frames === 40) { if (acc / 40 > 30 && water.scale > .6) { water.scale *= .8; c.size(); } acc = frames = 0; } }   // a slow computer gets a coarser picture, not a slower one
}

/* ---------- input ---------- */
document.addEventListener('pointerdown', e => { lastPointer = e.pointerType; idle = 0; if (mob() && S.rail && !rail.contains(e.target) && stage.contains(e.target)) toggleRail(false); }, true); stage.addEventListener('pointermove', () => idle = 0); scroll.addEventListener('scroll', () => idle = 0);
stage.addEventListener('click', e => {
  const b = e.target.closest('[data-go],[data-sheet],[data-ok],[data-drop],[data-edit],[data-cat],[data-per],[data-act],[data-say],[data-x],[data-ask],[data-chat],[data-set],[data-pal]'); if (!b) return; const d = b.dataset;
  if (d.setper) S.per = d.setper;
  if (d.go) go(d.go); else if (d.sheet) openSheet(d.sheet); else if (d.ok) settle(d.ok, 'ok'); else if (d.drop) { const [w, k] = d.drop.split(':'); settle(k, w); }
  else if (d.edit) { const [w, k] = d.edit.split(':'); if (w === 'save') S.edits[k + L] = $('textarea', sheet).value; S.editing = w === 'on' ? k : null; openSheet('letter:' + k, 1); if (w === 'save') { toast(tr('Mentve. A levél még nem ment ki.', 'Saved. The letter has not been sent.')); if (route()[3] === 'home') { scroll.inert = false; mount({ keep: 1 }); scroll.inert = true; } } }
  else if (d.cat) { const [i, c] = d.cat.split(':'); TX[i].cat = c; closeSheet(); toast(`${whoOf(TX[i])}: ${catOf(c)}`); mount({ keep: 1 }); }
  else if (d.per) { S.per = d.per; mount({ keep: 1 }); } else if (d.say) toast(d.say); else if (d.x) exportPack(d.x, S.per); else if (d.ask) ask(d.ask);
  else if (d.chat) { S.chat = d.chat === 'new' ? null : +d.chat; S.focusAsk = d.chat === 'new'; route()[2] ? go('/ai') : mount({ keep: 1 }); }
  else if (d.set) { S.set[d.set] = S.set[d.set] ? 0 : 1; b.setAttribute('aria-checked', !!S.set[d.set]); } else if (d.pal) setPal(d.pal);
  else if (d.act === 'mode') setMode(S.mode === 'dark' ? 'light' : 'dark'); else if (d.act === 'lang') { S.lang = L === 'hu' ? 'en' : 'hu'; S.chats = null; S.chat = null; mount({ keep: 1 }); } else if (d.act === 'rail') toggleRail(!S.rail);
});
const look = () => { stage.classList.remove('light', 'dark', 'pal-forest', 'pal-royal'); stage.classList.add(S.mode, 'pal-' + S.pal); $$('.sw', app).forEach(s => s.setAttribute('aria-checked', S.mode === 'dark')); $$('[data-pal]', app).forEach(b => b.setAttribute('aria-pressed', b.dataset.pal === S.pal)); bar(); saveHash(); if (!water.ok && C.chart) C.chart.size(); if ($('#phone').classList.contains('on')) phone(true); };
const setMode = m => { S.mode = m; look(); if (route()[3] === 'settings') mount({ keep: 1 }); }, setPal = p => { S.pal = p; look(); };
veil.addEventListener('click', closeSheet); $('.x', sheet).addEventListener('click', closeSheet);
sheet.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const f = $$('button,textarea', sheet), a = document.activeElement; if (e.shiftKey && a === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } });
addEventListener('keydown', e => { idle = 0; if (e.key === 'Escape') return sheet.classList.contains('on') ? closeSheet() : toggleRail(false); if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (k === 'h') { S.bar = S.bar ? 0 : 1; bar(); saveHash(); } else if (k === 'r') replay(); });
let rz; const relayout = () => { C.chart && C.chart.size(); C.fit && C.fit(); }; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(relayout, 80); });
addEventListener('hashchange', () => { if (/[?&]p=/.test(location.hash)) readHash(); closeSheet(); mount(); });
function replay() { Object.assign(S, fresh()); TX.forEach((t, i) => t.cat = SORTED[i]); closeSheet(); if (here() === '#/home') return mount({ start: 1 }); try { history.replaceState(null, '', '#/home' + params()); mount({ start: 1 }); } catch (e) { go('/home'); } }

/* ---------- review bar ---------- */
function bar() {
  document.body.classList.toggle('nobar', !S.bar); const on = $('#phone').classList.contains('on');
  $('#bar').innerHTML = [['forest', '#14532d', 'Forest'], ['royal', '#2347d6', 'Royal']].map(([p, c, n]) => `<button data-p="${p}" aria-pressed="${S.pal === p}"><span class="dot" style="background:${c}"></span>${n}</button>`).join('') + `<hr><button data-r title="Key: R">Start again</button><button data-ph class="hidem" aria-pressed="${on}">Phone view</button><span class="sp"></span><button data-h class="hidem" title="Key: H brings it back">Hide this bar (H)</button>`;
}
function phone(on) { const p = $('#phone'); p.classList.toggle('on', on); p.innerHTML = on ? `<iframe title="Phone view" src="${location.href.split('#')[0]}${here()}${params()}&bar=0&frame=1"></iframe>` : ''; stage.inert = on; }
$('#bar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.p) setPal(d.p); else if ('r' in d) { replay(); if ($('#phone').classList.contains('on')) phone(true); } else if ('ph' in d) { phone(!$('#phone').classList.contains('on')); bar(); } else if ('h' in d) { S.bar = 0; bar(); saveHash(); relayout(); } });

function start() {
  readHash(); pal = target(); darkK = S.mode === 'dark' ? 1 : 0; bend(sheet, { depth: 22, power: 40, blur: 12 }); setInterval(() => { const c = $('#clock'); if (c) c.textContent = clock(); }, 5000);
  Promise.all(['600 20px "Instrument Sans"', '400 20px "Chivo Mono"'].map(f => document.fonts.load(f, 'Aő1'))).finally(() => { last = performance.now(); mount({ start: route()[3] === 'home' }); stage.classList.add('boot'); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('boot'))); requestAnimationFrame(frame); });
}
