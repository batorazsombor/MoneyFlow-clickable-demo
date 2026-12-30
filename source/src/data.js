/* Sample data only. Every company, account, invoice and amount below is invented.
   Every total on the screens is added up from these lines, never typed in. */
const TODAY = '2027-01-19', ORG = 'Minta Nagyker Kft.', UPDATED = '06:12';
const ACCOUNTS = [
  { hu: 'Fő számla', en: 'Main account', bank: 'A bank', amt: 13240000, till: '2027-06-14' },
  { hu: 'Napi számla', en: 'Everyday account', bank: 'B bank', amt: 3680000, till: '2027-05-30' },
  { hu: 'Elkülönített számla', en: 'Set-aside account', bank: 'A bank', amt: 1500000, till: '2027-06-14' },
];
const BALANCE = ACCOUNTS.reduce((t, a) => t + a.amt, 0);

// exp / cau = the day the money is expected to arrive on the expected and on the cautious line
const RECEIVABLES = [
  { who: 'Példa Építő Kft.',     no: '2026/0371', amt: 3450000, due: '2026-12-18', exp: '2027-02-10', cau: null,         k: 'notice' },
  { who: 'Teszt Szerelő Kft.',   no: '2026/0398', amt: 1490000, due: '2027-01-04', exp: '2027-01-22', cau: '2027-02-05', promise: 1 },
  { who: 'Próba Tető Bt.',       no: '2026/0412', amt: 1240000, due: '2027-01-18', exp: '2027-01-25', cau: '2027-02-05', k: 'soft' },
  { who: 'Próba Lakópark Zrt.',  no: '2026/0419', amt: 4320000, due: '2027-01-22', exp: '2027-01-22', cau: '2027-02-01', k: 'headsup' },
  { who: 'Minta Burkoló Kft.',   no: '2026/0423', amt: 2180000, due: '2027-01-27', exp: '2027-02-01', cau: '2027-02-11' },
  { who: 'Példa Generál Kft.',   no: '2026/0427', amt: 5640000, due: '2027-02-05', exp: '2027-02-15', cau: '2027-02-22' },
  { who: 'Teszt Épker Kft.',     no: '2026/0431', amt: 1960000, due: '2027-02-12', exp: '2027-02-16', cau: '2027-02-22' },
  { who: 'Próba Gépész Kft.',    no: '2027/0004', amt: 2270000, due: '2027-02-19', exp: '2027-02-19', cau: '2027-03-01' },
  { who: 'Minta Ház Bt.',        no: '2027/0007', amt: 1410000, due: '2027-03-03', exp: '2027-03-08', cau: '2027-03-11' },
];
const PAYABLES = [
  { who: 'Példa Cement Zrt.',    no: 'PC-1180', amt: 2950000, due: '2027-01-21' },
  { who: 'Próba Fuvar Kft.',     no: 'F-0077',  amt: 640000,  due: '2027-01-22' },
  { who: 'Teszt Raktár Kft.',    no: 'TR-012',  amt: 1820000, due: '2027-01-22' },
  { who: 'Minta Acél Kft.',      no: 'MA-3305', amt: 2760000, due: '2027-02-02' },
  { who: 'Példa Csomagoló Bt.',  no: 'CS-0410', amt: 1700000, due: '2027-02-11' },
];
const TAXES = [
  { key: 'vat',     amt: 1880000, due: '2027-01-20' },
  { key: 'payroll', amt: 3300000, due: '2027-02-12' },
  { key: 'vat',     amt: 1640000, due: '2027-02-22' },
  { key: 'payroll', amt: 3300000, due: '2027-03-12' },
];
const WAGES = [{ amt: 6200000, due: '2027-02-05' }, { amt: 6200000, due: '2027-03-05' }];
// VAT works from invoices, not from bank movements. base = net amount, rate in percent
const VAT = {
  dec: { out: [{ rate: 27, base: 24000000 }], inp: [{ rate: 27, base: 17000000 }, { rate: 5, base: 200000 }], due: '2027-01-20' },
  jan: { out: [{ rate: 27, base: 12000000 }], inp: [{ rate: 27, base: 7400000 }], due: '2027-02-22' },
};
const CATS = [
  ['goods', 'Áru és alapanyag', 'Goods and materials'], ['pay', 'Bérek és járulékok', 'Wages and payroll taxes'], ['freight', 'Fuvar', 'Freight'], ['rent', 'Bérleti díj', 'Rent'],
  ['tax', 'Adók', 'Taxes'], ['energy', 'Rezsi', 'Utilities'], ['cars', 'Autók és üzemanyag', 'Vehicles and fuel'], ['ads', 'Marketing', 'Marketing'],
  ['pro', 'Könyvelés és jog', 'Accounting and legal'], ['soft', 'Szoftver', 'Software'], ['bank', 'Bankköltség', 'Bank fees'], ['other', 'Egyéb', 'Other'],
].map(([id, hu, en]) => ({ id, hu, en }));

// bank lines. ask = not sorted yet, with the category the AI suggests; doc:0 = the paperwork is missing
const TX = [
  ['2026-12-01', 'fee', -36900, 'bank'], ['2026-12-02', 'Próba Lakópark Zrt.', 5160000, 0, '2026/0352'], ['2026-12-03', 'Teszt Szerelő Kft.', 1620000, 0, '2026/0355'], ['2026-12-03', 'Példa Cement Zrt.', -3860000, 'goods', 'PC-1118'],
  ['2026-12-04', 'wages', -6200000, 'pay'], ['2026-12-04', 'Teszt Raktár Kft.', -1190000, 'rent', 'TR-010'], ['2026-12-07', 'Példa Generál Kft.', 6240000, 0, '2026/0358'], ['2026-12-07', 'Próba Fuvar Kft.', -640000, 'freight', 'F-0062'],
  ['2026-12-08', 'Példa Energia Zrt.', -455000, 'energy', 'E-20611'], ['2026-12-09', 'Minta Ház Bt.', 1280000, 0, '2026/0361'], ['2026-12-09', 'Teszt Üzemanyag Kft.', -291000, 'cars', 'U-5520'], ['2026-12-10', 'Minta Acél Kft.', -4120000, 'goods', 'MA-3214'],
  ['2026-12-11', 'Teszt Épker Kft.', 2750000, 0, '2026/0364'], ['2026-12-14', 'payroll', -3300000, 'pay'], ['2026-12-14', 'Minta Könyvelő Bt.', -190000, 'pro', 'K-112'], ['2026-12-14', 'Próba Szoftver Kft.', -46900, 'soft', 'SZ-0912'],
  ['2026-12-15', 'Próba Gépész Kft.', 2190000, 0, '2026/0366'], ['2026-12-16', 'Példa Csomagoló Bt.', -1340000, 'goods', 'CS-0377'], ['2026-12-17', 'Példa Raktárház Kft.', 4380000, 0, '2026/0369'], ['2026-12-17', 'Próba Fuvar Kft.', -720000, 'freight', 'F-0066'],
  ['2026-12-18', 'Teszt Hirdetés Kft.', -260000, 'ads', 'H-0148'], ['2026-12-21', 'Próba Tető Bt.', 1460000, 0, '2026/0374'], ['2026-12-21', 'vat', -1530000, 'tax'], ['2026-12-22', 'Minta Burkoló Kft.', 3070000, 0, '2026/0377'],
  ['2026-12-22', 'Példa Cement Zrt.', -2980000, 'goods', 'PC-1139'], ['2026-12-23', 'Teszt Ajándék Bt.', -175000, 'other', '', { doc: 0 }], ['2026-12-29', 'Példa Lakásépítő Kft.', 4890000, 0, '2026/0383'], ['2026-12-29', 'Próba Fuvar Kft.', -480000, 'freight', 'F-0069'],
  ['2026-12-30', 'fee', -12600, 'bank'],
  ['2027-01-04', 'fee', -38400, 'bank'], ['2027-01-05', 'Példa Lakásépítő Kft.', 3120000, 0, '2026/0389'], ['2027-01-05', 'wages', -6200000, 'pay'], ['2027-01-05', 'Teszt Raktár Kft.', -1190000, 'rent', 'TR-011'],
  ['2027-01-06', 'Minta Acél Kft.', -3480000, 'goods', 'MA-3271'], ['2027-01-07', 'Teszt Ablak Kft.', 1870000, 0, '2026/0392'], ['2027-01-07', 'Próba Fuvar Kft.', -585000, 'freight', 'F-0071'], ['2027-01-08', 'Minta Burkoló Kft.', 2460000, 0, '2026/0395'],
  ['2027-01-08', 'Példa Energia Zrt.', -412000, 'energy', 'E-21107'], ['2027-01-08', 'Teszt Üzemanyag Kft.', -268000, 'cars', 'U-5718'], ['2027-01-11', 'Példa Cement Zrt.', -2640000, 'goods', 'PC-1164'], ['2027-01-11', 'Minta Könyvelő Bt.', -190000, 'pro', 'K-118'],
  ['2027-01-12', 'Próba Gépész Kft.', 1980000, 0, '2026/0399'], ['2027-01-12', 'payroll', -3300000, 'pay'], ['2027-01-13', 'Próba Lakópark Zrt.', 4750000, 0, '2026/0401'], ['2027-01-13', 'Próba Szoftver Kft.', -46900, 'soft', 'SZ-0987'],
  ['2027-01-13', 'Példa Csomagoló Bt.', -920000, 'goods', 'CS-0398'], ['2027-01-14', 'Teszt Hirdetés Kft.', -210000, 'ads', 'H-0153'], ['2027-01-15', 'Teszt Épker Kft.', 1340000, 0, '2026/0403'], ['2027-01-15', 'Próba Fuvar Kft.', -610000, 'freight', 'F-0074'],
  ['2027-01-15', 'Próba Barkács', -34700, null, '', { ask: 'other', card: 1, doc: 0 }], ['2027-01-18', 'Példa Raktárház Kft.', 2860000, 0, '2026/0405'], ['2027-01-18', 'Sample Cloud Ltd.', -58200, null, '', { ask: 'soft', card: 1 }],
  ['2027-01-18', 'Minta Gumi Bt.', -148000, null, '', { ask: 'cars', card: 1, doc: 0 }],
].map(([date, who, amt, cat, no, x], i) => ({ i, date, who, amt, cat, no: no || '', doc: 1, ...x }));

// customers and suppliers: facts only, never a score
const PARTNERS = [
  ['Próba Lakópark Zrt.', 38600000, 0, 14], ['Példa Generál Kft.', 34200000, 9, 12], ['Példa Raktárház Kft.', 29800000, 4, 13], ['Példa Építő Kft.', 21300000, 19, 9], ['Teszt Épker Kft.', 18900000, 5, 10], ['Példa Lakásépítő Kft.', 17600000, 7, 8],
  ['Minta Burkoló Kft.', 16400000, 5, 11], ['Próba Gépész Kft.', 14100000, 0, 9], ['Teszt Szerelő Kft.', 11200000, 15, 10], ['Próba Tető Bt.', 9800000, 6, 11], ['Minta Ház Bt.', 7300000, 3, 6], ['Teszt Ablak Kft.', 5900000, 2, 4],
].map(([who, rev, avg, n]) => ({ who, rev, avg, n, type: 'c' })).concat([
  ['Példa Cement Zrt.', 36800000, 13], ['Minta Acél Kft.', 33100000, 11], ['Teszt Raktár Kft.', 14280000, 12], ['Példa Csomagoló Bt.', 12900000, 10], ['Próba Fuvar Kft.', 7450000, 22], ['Példa Energia Zrt.', 5200000, 12],
].map(([who, rev, n]) => ({ who, rev, n, type: 's' })));

const LETTERS = {
  soft: { inv: 2, email: 'szamlazas@proba-teto.example',
    hu: { s: '2026/0412 számú számla: megérkezett?', b: 'A 2026/0412 számú, 1 240 000 Ft összegű számlánk január 18-án lejárt. Kérjük, nézzék meg, megérkezett-e Önökhöz, és nem hiányzik-e hozzá valami. Ha közben már elutalták, köszönjük, nincs további teendőjük.' },
    en: { s: 'Invoice 2026/0412: did it arrive?', b: 'Our invoice 2026/0412 for 1 240 000 Ft was due on 18 January. Could you check whether it reached you and whether anything is missing? If you have paid it in the meantime, thank you, there is nothing more to do.' } },
  notice: { inv: 0, email: 'penzugy@pelda-epito.example',
    hu: { s: 'Fizetési felszólítás: 2026/0371 számú számla', b: 'A 2026/0371 számú, 3 450 000 Ft összegű számlánk december 18-án lejárt, és az összeg a mai napig nem érkezett meg. Kérjük, január 27-ig rendezzék. Ha addig fizetnek, a késedelmi kamattól és a 40 eurós költségátalánytól eltekintünk.' },
    en: { s: 'Formal notice: invoice 2026/0371', b: 'Our invoice 2026/0371 for 3 450 000 Ft was due on 18 December and has not been paid to date. Please settle it by 27 January. If you pay by then, we waive the late interest and the 40 euro recovery cost.' } },
  headsup: { inv: 3, email: 'konyveles@proba-lakopark.example',
    hu: { s: '2026/0419 számú számla: január 22-én esedékes', b: 'Szeretnénk jelezni, hogy a 2026/0419 számú, 4 320 000 Ft összegű számlánk január 22-én esedékes. Ha bármi hiányzik az utaláshoz, kérjük, válaszoljanak erre a levélre.' },
    en: { s: 'Invoice 2026/0419 is due on 22 January', b: 'A short note that our invoice 2026/0419 for 4 320 000 Ft is due on 22 January. If you need anything to make the transfer, please reply to this email.' } },
};

/* ---------- numbers and dates ---------- */
const nf = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0, useGrouping: 'always' }), nf1 = new Intl.NumberFormat('hu-HU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const num = n => (n < 0 ? '\u2212' : '') + nf.format(Math.abs(Math.round(n))).replace(/[\s\u202f]/g, '\u00a0');
const ft = n => num(n) + '\u00a0Ft', sgn = n => (n > 0 ? '+' : '') + num(n), pct = n => nf1.format(n) + '%';
const D = s => new Date(s + 'T12:00:00Z'), iso = d => d.toISOString().slice(0, 10);
const addD = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }, dayDiff = (a, b) => Math.round((D(a) - D(b)) / 864e5);
const MH = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'], ME = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const sum = a => a.reduce((t, x) => t + x.amt, 0), byDate = (p, q) => p.date < q.date ? -1 : p.date > q.date ? 1 : q.amt - p.amt;

/* ---------- the forecast: balance + what comes in, minus what goes out, week by week ---------- */
const WEEK0 = '2027-01-18';
const outgo = [
  ...PAYABLES.map(p => ({ who: p.who, no: p.no, amt: -p.amt, date: p.due, kind: 'pay' })),
  ...TAXES.map(t => ({ who: t.key, amt: -t.amt, date: t.due, kind: 'tax' })), ...WAGES.map(w => ({ who: 'wages', amt: -w.amt, date: w.due, kind: 'wages' })),
];
const income = f => RECEIVABLES.filter(r => r[f]).map(r => ({ who: r.who, no: r.no, amt: r.amt, date: r[f], kind: 'in', r }));
function weekly(f) {
  let b = BALANCE; const all = [...income(f), ...outgo], w = [];
  for (let i = 0; i < 8; i++) { const from = addD(WEEK0, i * 7), to = addD(from, 6), items = all.filter(x => x.date >= from && x.date <= to).sort(byDate), open = b; b += sum(items); w.push({ i, from, to, open, items, end: b }); }
  return w;
}
const FE = weekly('exp'), FC = weekly('cau'), LOW = FC.reduce((a, w) => w.end < a.end ? w : a).i;
// the past, from the bank lines: balance at the end of a given day
const balAt = d => BALANCE - sum(TX.filter(t => t.date > d));
const PAST = ['2026-11-30', '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27', '2027-01-03', '2027-01-10', '2027-01-17'].map(d => ({ date: d, e: balAt(d), c: balAt(d), past: 1 }));
const NEXT = [{ date: TODAY, e: BALANCE, c: BALANCE, now: 1 }, ...FE.map((w, i) => ({ date: w.to, e: w.end, c: FC[i].end, w: i }))];

const PERIODS = { jan: ['2027-01-01', '2027-01-31'], dec: ['2026-12-01', '2026-12-31'] };
const inP = p => TX.filter(t => t.date >= PERIODS[p][0] && t.date <= PERIODS[p][1]);
const totals = p => { const a = inP(p), i = a.filter(t => t.amt > 0), o = a.filter(t => t.amt < 0), open = balAt(addD(PERIODS[p][0], -1)); return { in: sum(i), out: -sum(o), nIn: i.length, nOut: o.length, open, close: open + sum(a) }; };
// shares of all spending, one decimal, rounded so that they add up to exactly 100.0
function byCat(p) {
  const o = inP(p).filter(t => t.amt < 0), all = -sum(o), g = [...CATS, { id: null, hu: 'Besorolásra vár', en: 'Waiting to be sorted' }].map(c => { const a = o.filter(t => t.cat === c.id); return { ...c, amt: Math.abs(sum(a)), n: a.length }; }).filter(c => c.id || c.n);
  g.forEach(c => { c.x = c.amt / all * 1000; c.p = Math.floor(c.x); }); let left = 1000 - g.reduce((t, c) => t + c.p, 0); [...g].sort((a, b) => (b.x - b.p) - (a.x - a.p)).forEach(c => { if (left > 0 && c.n) { c.p++; left--; } }); g.forEach(c => c.p /= 10);
  return g.sort((a, b) => b.amt - a.amt);
}
const vatSum = a => Math.round(a.reduce((t, x) => t + x.base * x.rate / 100, 0));
const vatOf = p => { const o = vatSum(VAT[p].out), i = vatSum(VAT[p].inp); return { out: o, inp: i, pay: o - i, due: VAT[p].due }; };
const LATE = RECEIVABLES.filter(r => r.due < TODAY), NOTDUE = RECEIVABLES.filter(r => r.due >= TODAY), DUEWK = PAYABLES.filter(p => p.due <= FE[0].to), TAXRES = TAXES.filter(t => t.due <= '2027-02-28');
const SUMS = { owed: sum(RECEIVABLES), late: sum(LATE), owe: sum(PAYABLES), week: sum(DUEWK), tax: sum(TAXRES) };
