'use strict';
// Демонстрация: никъде не се изпращат данни и не се превеждат пари.
// Всичко се пази само в браузъра на устройството (localStorage), шифровано, ако е включено заключване.

const KEY = 'smetki-v1';
const KINDS = {
  power: ['Ток', 'M13 3L5 14h6l-1 7 8-11h-6z', '#b45f06'],
  water: ['Вода', 'M12 3.5c3.5 4.2 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.5-6.300 6-10.500z', '#0b7f96'],
  heat: ['Парно', 'M5 7v12M9.700 7v12M14.300 7v12M19 7v12M3 10h18M3 16h18', '#d1402b'],
  gas: ['Газ', 'M12 3c1 4 5 5.500 5 11a5 5 0 0 1-10 0c0-2.500 1.500-3.500 2-5.500 1.500.8 2 2 2 3 1-2 1.500-5 1-8.500z', '#8a5a2b'],
  net: ['Интернет', 'M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M10 16.500a3 3 0 0 1 4 0M12 20v.01', '#1d64d8'],
  phone: ['Телефон', 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', '#4b5fa8'],
  home: ['Вход', 'M4 21V10l8-6 8 6v11zM10 21v-6h4v6', '#56607a'],
  guard: ['Охрана', 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4', '#6d4fc4'],
  tax: ['Данъци', 'M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8', '#a0366f'],
  loan: ['Кредит', 'M3 7h18v11H3zM3 11h18M7 15h4', '#17804a'],
  cover: ['Застраховка', 'M12 4a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 13v5a2 2 0 0 0 4 0', '#a8481c'],
  other: ['Друго', 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', '#4a5468']
};
const TABS = [ // „+“ стои след втория раздел
  ['home', 'Начало', 'M3 11.5L12 4l9 7.5M5.5 10v10h13V10M10 20v-5.500h4V20'],
  ['bills', 'Сметки', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
  ['hist', 'История', 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'],
  ['acc', 'Партиди', 'M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11']
];
const MONTHS = ['януари', 'февруари', 'март', 'април', 'май', 'юни', 'юли', 'август', 'септември', 'октомври', 'ноември', 'декември'];

/* ---------- дати, пари, текст ---------- */
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const shift = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const daysLeft = (s) => Math.round((day(s) - day(shift(0))) / 864e5);
const niceDate = (s) => { const d = day(s); return d.getDate() + ' ' + MONTHS[d.getMonth()] + (Math.abs(daysLeft(s)) < 180 ? '' : ' ' + d.getFullYear()); };
const eur = (c) => (c / 100).toFixed(2).replace('.', ',') + ' €';
const total = (xs) => xs.reduce((a, x) => a + x, 0);
const many = (n, one, more) => n + ' ' + (n === 1 ? one : more);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const svg = (d, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}"><path d="${d}"/></svg>`;
const tone = (x) => x.color || KINDS[x.kind][2];
const icon = (x) => `<span class="badge" style="background:${tone(x)}">${svg(KINDS[x.kind][1])}</span>`;
const BACK = `<button class="back" data-a="back" data-k="back" aria-label="Назад">${svg('M15 5l-7 7 7 7')}</button>`;

/* ---------- данни ---------- */
function sample() {
  const now = new Date();
  // платено или дължимо преди k месеца, на ден d
  const at = (k, d) => iso(new Date(now.getFullYear(), now.getMonth() - k, d));
  const end = iso(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  const acc = (id, kind, name, amt, due, issued, past, more = {}) => ({
    id, kind, name, client: '', auto: false, ...more, lines: undefined, note: undefined,
    past: past.map((v, i) => ({ due: at(past.length - i, 20), amt: Math.round(v * 100) })),
    bill: { amt, due: id === 'water' || shift(due) < end ? shift(due) : end, issued: issued === null ? '' : shift(issued), lines: more.lines || [], note: more.note || '', paid: null }
  });
  const accounts = [
    acc('power', 'power', 'Електричество', 6438, 3, -12, [52, 55, 41, 43, 57], { lines: [['Дневна енергия', 3820], ['Нощна енергия', 945], ['Мрежови услуги', 1673]] }),
    acc('guard', 'guard', 'Охрана', 2500, 6, -10, [25, 25, 25, 25, 25]),
    acc('water', 'water', 'Вода', 1892, 10, -5, [23, 25, 20, 18, 17], { lines: [['Доставяне', 984], ['Отвеждане и пречистване', 593], ['ДДС', 315]] }),
    acc('net', 'net', 'Интернет', 1499, 4, -11, [14.99, 14.99, 14.99, 14.99, 14.99], { auto: true })
  ];
  const by = (id) => accounts.find((a) => a.id === id);
  by('net').bill.paid = shift(0);
  const old = (k, d, id, amt) => { const a = by(id); return { acc: a.id, kind: a.kind, color: a.color, name: a.name, amt, on: at(k, d), due: at(k, a.auto ? d : d + 3), method: a.auto ? 'auto' : 'card' }; };
  const net = by('net').bill;
  return {
    balance: 12000, method: 'card', off: {}, accounts,
    hist: [
      { acc: 'net', kind: 'net', name: 'Интернет', on: net.paid, amt: net.amt, due: net.due, issued: net.issued, method: 'auto' },
      old(1, 24, 'power', 5712), old(1, 24, 'net', 1499), old(1, 23, 'water', 1704), old(1, 21, 'guard', 2500),
      old(2, 24, 'power', 4290), old(2, 24, 'net', 1499), old(2, 22, 'water', 1811), old(2, 21, 'guard', 2500)
    ]
  };
}
const empty = () => ({ balance: 12000, method: 'card', off: {}, accounts: [], hist: [] });
const valid = (d) => !!d && Array.isArray(d.accounts) && Array.isArray(d.hist);

/* ---------- заключване ----------
   Парола -> PBKDF2-SHA-256 -> ключ AES-256-GCM. Паролата и ключът не се записват никъде:
   на диска остават само солта, броят повторения и шифрованите данни. */
const ROUNDS = 600000, IDLE = 5 * 60 * 1000, MIN_PW = 10;
const canLock = isSecureContext && !!(window.crypto && crypto.subtle);
const bytes = (s) => new TextEncoder().encode(s);
const b64 = (buf) => { let s = ''; new Uint8Array(buf).forEach((c) => { s += String.fromCharCode(c); }); return btoa(s); };
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const bound = (h) => bytes(JSON.stringify(['smetki', 2, h.rounds, h.salt])); // пази и настройките от подмяна
async function derive(pw, h) {
  const raw = await crypto.subtle.importKey('raw', bytes(pw.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(h.salt), iterations: h.rounds }, raw, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const newHead = () => ({ rounds: ROUNDS, salt: b64(crypto.getRandomValues(new Uint8Array(16))) });
async function seal(k, h, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // нов при всеки запис
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: bound(h) }, k, bytes(text));
  return JSON.stringify({ v: 2, rounds: h.rounds, salt: h.salt, iv: b64(iv), ct: b64(ct) });
}
async function unseal(k, box) {
  const d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: bound(box) }, k, unb64(box.ct))));
  if (!valid(d)) throw new Error('data');
  return d;
}
function stored() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.v === 2 && d.ct ? { box: d } : valid(d) ? { data: d } : {}; }
  catch { return {}; } // липсващи или повредени данни
}

let key = null, head = null, locked = false, data = null, writing = Promise.resolve();
const noSpace = () => toast('Промените не могат да се запазят на това устройство.');
function save() {
  if (locked) return;
  const text = JSON.stringify(data);
  if (!key) { try { localStorage.setItem(KEY, text); } catch { noSpace(); } return; }
  const k = key, h = head;
  writing = writing.then(async () => localStorage.setItem(KEY, await seal(k, h, text))).catch(noSpace); // записите вървят по ред
}
{
  const s = stored();
  if (s.box) locked = true; else data = s.data || sample();
}
async function lock() {
  if (!key || locked) return;
  clearTimeout(timer); clearTimeout(toastTimer);
  locked = true; key = null; head = null; data = null;
  busy = false; receipt = null; form = {}; undo = null; shown = ''; openMonths.clear();
  document.getElementById('toast').innerHTML = '';
  ui = { screen: 'home' };
  history.replaceState(ui, '');
  render(true);
}
async function setPassword(pw) { // ново шифроване, проверено с обратно четене
  await writing;
  const h = newHead(), k = await derive(pw, h), box = await seal(k, h, JSON.stringify(data));
  await unseal(k, JSON.parse(box));
  localStorage.setItem(KEY, box);
  key = k; head = h;
}
async function checkPassword(pw) {
  await writing;
  const { box } = stored();
  if (!box) throw new Error('no box');
  const k = await derive(pw, box);
  return { k, box, d: await unseal(k, box) };
}
let lastUse = Date.now();
['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((n) => addEventListener(n, () => { lastUse = Date.now(); }, { passive: true, capture: true }));
const idleCheck = () => { if (key && Date.now() - lastUse > IDLE) lock(); };
setInterval(idleCheck, 5000);

/* ---------- състояние на екрана ---------- */
let ui = { screen: 'home' };
let form = {};
let busy = false, timer = 0, receipt = null, installer = null;
let shown = ''; // партидата, чийто номер е показан

const find = (id) => data.accounts.find((a) => a.id === id);
const unpaid = (a) => !!a.bill && !a.bill.paid;
const dueList = () => data.accounts.filter(unpaid).sort((a, b) => a.bill.due.localeCompare(b.bill.due));
const manualDue = () => dueList().filter((a) => !a.auto);
const picked = () => manualDue().filter((a) => !data.off[a.id]);
const amount = (xs) => total(xs.map((a) => a.bill.amt));

function go(screen, extra = {}, replace = false) {
  shown = '';
  if (!replace) history.replaceState({ ...ui, y: view.scrollTop }, '');
  ui = { screen, ...extra };
  history[replace ? 'replaceState' : 'pushState'](ui, '');
  render(true);
}
addEventListener('popstate', (e) => {
  clearTimeout(timer); busy = false; shown = '';
  ui = e.state || { screen: 'home' };
  render(true);
  view.scrollTop = ui.y || 0;
});

/* ---------- екрани ---------- */
function dueText(a) {
  const n = daysLeft(a.bill.due);
  if (a.auto) return n < 0 ? 'Провери дали е минала на ' + niceDate(a.bill.due) : 'Очаква се на ' + niceDate(a.bill.due);
  if (n < 0) return 'Просрочена от ' + niceDate(a.bill.due);
  return n === 0 ? 'Днес е последният ден' : 'До ' + niceDate(a.bill.due);
}
function issuedText(b) {
  return [b.note, b.issued ? 'Фактура от ' + niceDate(b.issued) : ''].filter(Boolean).map(esc).join(', ');
}
// Кръгът: дъга според сумата и цветна икона до всяка дъга.
function wheel(items) {
  const all = total(items.map((i) => i.amt)), n = items.length;
  if (!all) return '<svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="72"/></svg>';
  const space = n > 1 ? Math.min(1.2, 30 / n) : 0;
  let from = 0;
  const parts = items.map((i) => { const len = i.amt / all * (100 - space * n), p = { ...i, from, len, at: (from + len / 2) * 3.6 }; from += len + space; return p; });
  // малките дъги са близо една до друга: раздалечаваме иконите, докато спрат да се застъпват
  const gap = Math.min(23, 360 / n), size = Math.min(1, gap / 20);
  for (let k = 0; k < 400 && n > 1; k++) parts.forEach((p, i) => {
    const q = parts[(i + 1) % n], d = q.at + (i === n - 1 ? 360 : 0) - p.at;
    if (d < gap) { p.at -= (gap - d) / 2; q.at += (gap - d) / 2; }
  });
  const arcs = parts.map((p) => `<circle class="${p.paid ? '' : 'wait'}" cx="120" cy="120" r="72" pathLength="100" stroke="${tone(p.x)}" stroke-dasharray="${p.len.toFixed(3)} 100" stroke-dashoffset="${(-p.from).toFixed(3)}"/>`).join('');
  const icons = parts.map((p) => {
    const r = p.at * Math.PI / 180, x = 120 + 102 * Math.sin(r), y = 120 - 102 * Math.cos(r);
    return `<g class="orb" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${size.toFixed(2)})"><circle r="16" fill="${tone(p.x)}"/><path transform="translate(-9.6 -9.6) scale(.8)" d="${KINDS[p.x.kind][1]}"/>${p.paid ? '<circle class="tick" cx="12" cy="-11" r="6.5"/><path class="ok" d="M9 -11l2.200 2.300 4-4.400"/>' : ''}</g>`;
  }).join('');
  return `<svg viewBox="0 0 240 240" aria-hidden="true"><g transform="rotate(-90 120 120)"><circle cx="120" cy="120" r="72"/>${arcs}</g>${icons}</svg>`;
}
const openMonths = new Set(); // разгънатите месеци в историята
const LOCK = 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 15v2';
const masked = (c) => (c.length > 5 ? '•••• ' + c.slice(-4) : '••••');
const pwField = (id, label, fresh) => `<div class="field"><label for="${id}">${label}</label><div class="pw"><input id="${id}" name="${id}" type="password" autocomplete="${fresh ? 'new' : 'current'}-password" autocapitalize="off" autocorrect="off" spellcheck="false" required><button type="button" data-a="peek" data-v="${id}" aria-label="Покажи или скрий паролата">${svg('M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z')}</button></div></div>`;
const pwForm = (name, fields, button) => `<form class="stack" data-s="${name}">${fields}<p class="bad err" role="alert"></p><button class="btn">${button}</button></form>`;
const NEW_PW = 'Поне ' + MIN_PW + ' знака и не само цифри. Няколко случайни думи са лесни за помнене и трудни за отгатване.';
const FORGET = '<p class="note">Ако забравиш паролата, данните не могат да се възстановят. Запази я в мениджър на пароли.</p>';
const screens = {
  locked() {
    return `<div class="page gate"><span class="badge">${svg(LOCK)}</span><h1>Заключено</h1>
      ${canLock ? pwForm('unlock', pwField('pw', 'Парола'), 'Отключи') : '<p class="note">Отвори приложението през HTTPS адреса му, за да го отключиш.</p>'}
      <details class="forgot"><summary>Забравих паролата</summary><p class="note">Без нея данните не могат да се прочетат. Можеш само да ги изтриеш и да започнеш отначало.</p><button class="link bad" data-a="wipe" data-k="wipe">Изтрий всички данни</button></details></div>`;
  },

  lockOn() {
    return `<div class="page">${BACK}<h1>Включи заключване</h1><p class="note">Данните на това устройство ще се шифроват с твоята парола. Приложението ще се заключва след 5 минути без действие и при всяко ново отваряне.</p>
      ${pwForm('lockOn', pwField('pw1', 'Нова парола', true) + `<p class="note">${NEW_PW}</p>` + pwField('pw2', 'Повтори паролата', true) + FORGET, 'Включи')}</div>`;
  },
  lockChange() {
    return `<div class="page">${BACK}<h1>Смени паролата</h1>${pwForm('lockChange', pwField('pw', 'Сегашна парола') + pwField('pw1', 'Нова парола', true) + `<p class="note">${NEW_PW}</p>` + pwField('pw2', 'Повтори паролата', true) + FORGET, 'Смени')}</div>`;
  },
  lockOff() {
    return `<div class="page">${BACK}<h1>Изключи заключването</h1><p>Сметките ще се пазят нешифровани на това устройство, а <b>номерата на партиди ще бъдат изтрити</b>.</p>${pwForm('lockOff', pwField('pw', 'Парола'), 'Изключи')}</div>`;
  },

  home() {
    const month = shift(0).slice(0, 7), name = MONTHS[+month.slice(5) - 1];
    const due = dueList(), now = due.filter((a) => a.bill.due.slice(0, 7) <= month), later = due.filter((a) => a.bill.due.slice(0, 7) > month);
    const done = data.hist.filter((h) => h.on.startsWith(month));
    const paid = total(done.map((h) => h.amt)), left = amount(now), all = paid + left;
    const parts = [...done.map((h) => ({ x: h, amt: h.amt, paid: true })), ...now.map((a) => ({ x: a, amt: a.bill.amt, paid: false }))];
    return `<div class="page home"><div class="line"><h1>${name[0].toUpperCase() + name.slice(1)} ${month.slice(0, 4)}</h1>${key ? `<button class="lockbtn" data-a="lock" data-k="lb" aria-label="Заключи">${svg(LOCK)}</button>` : ''}</div>
      <section class="card">
        <div class="ring">${wheel(parts)}<p>${svg('M3 11.5L12 4l9 7.5M5.5 10v10h13V10M10 20v-5.500h4V20', 'house')}<b>${all ? Math.floor(paid / all * 100) : 0}%</b><span>платено</span></p></div>
        <div class="overview"><div><small>Платени този месец</small><strong>${eur(paid)}</strong></div>
        <div class="right"><small>Остават, ${many(now.length, 'сметка', 'сметки')}</small><strong>${eur(left)}</strong></div></div>
        ${later.length ? `<p class="note key">За следващите месеци: ${many(later.length, 'сметка', 'сметки')}, ${eur(amount(later))}</p>` : ''}
      </section>
      ${data.accounts.length ? '' : '<section class="card empty"><h2>Добави първата си партида</h2><button class="btn" data-a="add" data-k="add">Добави партида</button></section>'}
    </div>`;
  },

  bills() {
    const due = dueList(), manual = due.filter((a) => !a.auto), auto = due.filter((a) => a.auto), sel = picked();
    const rest = data.accounts.filter((a) => !unpaid(a)), closed = data.closed || {};
    const when = (n) => n === 0 ? '<em>днес</em>' : n === 1 ? '<em>утре</em>' : `${n < 0 ? 'преди' : 'след'}<b>${Math.abs(n)}</b>${n === -1 ? 'ден' : 'дни'}`;
    const inside = (a) => `<span class="ico">${svg(KINDS[a.kind][1])}</span><span class="grow"><b>${esc(a.name)}</b><strong>${eur(a.bill.amt)}</strong><small>${dueText(a)}</small>${issuedText(a.bill) ? `<small>${issuedText(a.bill).replace('Фактура от', 'Фактура')}</small>` : ''}</span><span class="when ${!a.auto && daysLeft(a.bill.due) < 0 ? 'late' : ''}">${when(daysLeft(a.bill.due))}</span>`;
    const go = svg('M9 5l7 7-7 7', 'go');
    const card = (a) => a.auto
      ? `<div class="tile" style="--c:${tone(a)}"><button data-a="open" data-v="${a.id}" data-k="r${a.id}">${inside(a)}${go}</button></div>`
      : `<div class="tile pick ${data.off[a.id] ? 'off' : ''}" style="--c:${tone(a)}"><label><input type="checkbox" data-c="pick" data-v="${a.id}" data-k="c${a.id}" ${data.off[a.id] ? '' : 'checked'} aria-label="Избери ${esc(a.name)}, ${eur(a.bill.amt)}">${inside(a)}</label><button data-a="open" data-v="${a.id}" data-k="r${a.id}" aria-label="Детайли за ${esc(a.name)}">${go}</button></div>`;
    const part = (id, title, xs, sum, body) => xs.length ? `<details class="part" data-p="${id}" ${closed[id] ? '' : 'open'}><summary data-k="d${id}"><h2>${title}</h2><span class="count">${xs.length}</span><span class="sum">${sum}</span>${svg('M6 9l6 6 6-6', 'chev')}</summary>${body}</details>` : '';
    return `<div class="page"><h1>Сметки</h1>
      ${part('manual', 'Плащаш ръчно', manual, eur(amount(manual)), `<div class="chosen"><span>Избрани <b>${sel.length}</b> от ${manual.length}</span><button class="link" data-a="all" data-k="all">${sel.length === manual.length ? 'Махни всички' : 'Избери всички'}</button></div><div class="tiles">${manual.map(card).join('')}</div>`)}
      ${part('auto', 'Автоматично', auto, eur(amount(auto)), `<div class="tiles">${auto.map(card).join('')}</div>`)}
      ${part('rest', 'Без задължения', rest, '', `<div class="card">${rest.map((a) => `<div class="row"><button data-a="open" data-v="${a.id}" data-k="r${a.id}">${icon(a)}<span class="grow"><b>${esc(a.name)}</b><small>${a.bill ? 'Платена на ' + niceDate(a.bill.paid) : 'Още няма въведена сметка'}</small></span>${go}</button></div>`).join('')}</div>`)}
      ${data.accounts.length ? '' : '<section class="card empty"><h2>Добави първата си партида</h2><button class="btn" data-a="add" data-k="add">Добави партида</button></section>'}
    </div>
    ${manual.length ? `<div class="bar"><button class="btn pay" data-a="payPicked" data-k="pay" ${sel.length ? '' : 'disabled'}>${sel.length ? `<span>Плати ${eur(amount(sel))}</span><small>${esc(sel.map((a) => a.name).join(', '))}</small>` : 'Избери сметка за плащане'}</button></div>` : ''}`;
  },

  bill() {
    const a = find(ui.id);
    if (!a) return null;
    const b = a.bill;
    const bars = [...a.past, ...(b ? [b] : [])].slice(-6);
    const top = Math.max(1, ...bars.map((x) => x.amt));
    const status = !b ? 'Още няма въведена сметка' : b.paid ? 'Платена на ' + niceDate(b.paid) : dueText(a);
    return `<div class="page">${BACK}
      <header class="card hero">${icon(a)}<div class="grow"><h1>${esc(a.name)}</h1><div class="big">${eur(b ? b.amt : 0)}</div><p class="${unpaid(a) && !a.auto && daysLeft(b.due) < 0 ? 'bad' : 'note'}">${status}</p>${b && issuedText(b) ? `<p class="note">${issuedText(b)}</p>` : ''}</div></header>
      ${bars.length > 1 ? `<section class="card"><h2>По месеци, €</h2><div class="bars">${bars.map((x) => `<div><b>${Math.round(x.amt / 100)}</b><i style="height:${Math.max(2, Math.round(x.amt / top * 96))}px;background:${tone(a)}"></i>${MONTHS[day(x.due).getMonth()].slice(0, 3)}</div>`).join('')}</div></section>` : ''}
      ${b && b.lines && b.lines.length ? `<section class="card"><h2>Какво плащаш</h2>${b.lines.map(([l, c]) => `<div class="pair"><span>${esc(l)}</span><span class="sum">${eur(c)}</span></div>`).join('')}</section>` : ''}
      <label class="card auto"><span class="grow"><b>Автоматично плащане</b></span><input type="checkbox" data-c="auto" data-v="${a.id}" data-k="auto" ${a.auto ? 'checked' : ''}></label>
      ${a.client ? `<section class="card number"><div class="grow"><small>Номер на партида</small><b>${shown === a.id ? esc(a.client) : masked(a.client)}</b></div><button class="link" data-a="reveal" data-v="${a.id}" data-k="rev">${shown === a.id ? 'Скрий' : 'Покажи'}</button><button class="link" data-a="copy" data-v="${a.id}" data-k="cp">Копирай</button></section>` : ''}
      <div class="actions"><button class="link" data-a="edit" data-v="${a.id}" data-k="edit">${unpaid(a) ? 'Промени сметката' : 'Въведи нова сметка'}</button><button class="link bad" data-a="remove" data-v="${a.id}" data-k="rm">Премахни партидата</button></div>
    </div>
    ${unpaid(a) ? `<div class="bar">${a.auto ? `<button class="btn" data-a="mark" data-v="${a.id}" data-k="pay">Отбележи като платена</button>` : `<button class="btn" data-a="payOne" data-v="${a.id}" data-k="pay">Плати ${eur(b.amt)}</button>`}</div>` : ''}`;
  },

  pay() {
    const cart = (ui.cart || []).map(find).filter((a) => a && unpaid(a));
    if (!cart.length) return null;
    const sum = amount(cart), short = data.method === 'bank' && sum > data.balance;
    const opt = (id, name, sub) => `<label class="opt"><input type="radio" name="method" data-c="method" data-v="${id}" data-k="m${id}" ${data.method === id ? 'checked' : ''} ${busy ? 'disabled' : ''}><span><b>${name}</b><small>${sub}</small></span></label>`;
    return `<div class="page">${BACK}<h1>Преглед на плащането</h1>
      <section class="card">${cart.map((a) => `<div class="pair"><span class="grow">${esc(a.name)}</span><span class="sum">${eur(a.bill.amt)}</span></div>`).join('')}
      <div class="total"><span>Общо</span><span>${eur(sum)}</span></div></section>
      <h2>Плати с</h2>${opt('card', 'Примерна карта', 'Завършва на 4821')}${opt('bank', 'Примерна сметка', 'Налични ' + eur(data.balance))}
      ${short ? '<p class="bad" role="alert">Наличността не стига. Избери картата или махни някоя сметка.</p>' : ''}
      <p class="note">Демонстрация. Пари няма да бъдат преведени.</p></div>
    <div class="bar"><button class="btn" data-a="confirm" data-k="ok" ${short || busy ? 'disabled' : ''}>${busy ? 'Обработва се…' : 'Потвърди ' + eur(sum)}</button></div>`;
  },

  done() {
    if (!receipt) return null;
    return `<div class="page done">${svg('M4 12.5l5.5 5.5L20 6.5')}<h1>Платено</h1>
      <div class="slip"><div class="big">${eur(receipt.sum)}</div><small>${esc(receipt.meta)}</small><hr>
      ${receipt.items.map((x) => `<div class="pair"><span class="grow">${esc(x.name)}</span><span class="sum">${eur(x.amt)}</span></div>`).join('')}
      <small>Демонстрация. Не са преведени пари, затова плати сметката и при доставчика.</small></div>
      <button class="btn" data-a="tab" data-v="bills" data-k="h">Към сметките</button><button class="link" data-a="tab" data-v="hist" data-k="hi">Виж историята</button></div>`;
  },

  hist() {
    const groups = {};
    [...data.hist].sort((a, b) => b.on.localeCompare(a.on)).forEach((h) => (groups[h.on.slice(0, 7)] ||= []).push(h));
    const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '';
    const item = (h) => `<div class="paid">${icon(h)}<div class="grow"><button class="line" data-a="service" data-v="${data.hist.indexOf(h)}" data-k="s${data.hist.indexOf(h)}" aria-label="${esc(h.name)}, графика по месеци"><b>${esc(h.name)}</b><span class="sum">${eur(h.amt)}</span>${svg('M9 5l7 7-7 7', 'go')}</button>
      <dl>${fact('Платена', niceDate(h.on))}${fact('Срок', h.due && niceDate(h.due))}${fact('Фактура от', h.issued && niceDate(h.issued))}${fact('Начин', { card: 'примерна карта', bank: 'примерна сметка', auto: 'автоматично' }[h.method])}${(h.lines || []).map(([l, c]) => fact(esc(l), eur(c))).join('')}</dl></div></div>`;
    return `<div class="page"><h1>История</h1>${Object.entries(groups).map(([ym, xs]) => {
      const name = MONTHS[+ym.slice(5) - 1];
      return `<details class="card month" data-m="${ym}" ${openMonths.has(ym) ? 'open' : ''}><summary data-k="m${ym}"><span class="grow"><b>${name[0].toUpperCase() + name.slice(1)} ${ym.slice(0, 4)}</b><small>${many(xs.length, 'платена сметка', 'платени сметки')}</small></span><strong>${eur(total(xs.map((x) => x.amt)))}</strong>${svg('M6 9l6 6 6-6', 'chev')}</summary>${xs.map(item).join('')}</details>`;
    }).join('') || '<p class="note">Платените сметки ще се подреждат тук по месеци.</p>'}</div>`;
  },

  service() {
    const a = find(ui.id), ref = data.hist[ui.h];
    if (!ref) return null;
    const mine = (h) => (ref.acc && h.acc ? h.acc === ref.acc : h.kind === ref.kind && h.name === ref.name);
    const paid = data.hist.filter(mine).sort((x, y) => y.on.localeCompare(x.on));
    const x = a || paid[0];
    if (!x) return null;
    const months = {}, fromHist = {};
    if (a) a.past.forEach((p) => { months[p.due.slice(0, 7)] = p.amt; });
    paid.forEach((h) => { const ym = (h.due || h.on).slice(0, 7); fromHist[ym] = (fromHist[ym] || 0) + h.amt; });
    Object.assign(months, fromHist);
    const wait = a && unpaid(a) ? a.bill.due.slice(0, 7) : '';
    if (wait) months[wait] = (fromHist[wait] || 0) + a.bill.amt;
    const list = Object.entries(months).sort(([p], [q]) => p.localeCompare(q)).slice(-12);
    const top = Math.max(1, ...list.map(([, v]) => v)), closed = list.filter(([ym]) => ym !== wait).map(([, v]) => v);
    return `<div class="page">${BACK}<header class="card hero">${icon(x)}<div class="grow"><h1>${esc(x.name)}</h1><div class="big">${closed.length ? eur(Math.round(total(closed) / closed.length)) : eur(0)}</div><p class="note">средно на месец</p></div></header>
      <section class="card"><h2>По месеци, €</h2><div class="scroll"><div class="bars all">${list.map(([ym, v]) => `<div class="${ym === wait ? 'wait' : ''}"><b>${Math.round(v / 100)}</b><i style="height:${Math.max(2, Math.round(v / top * 120))}px;background:${tone(x)}"></i>${MONTHS[+ym.slice(5) - 1].slice(0, 3)}</div>`).join('')}</div></div></section>
      <section class="card"><h2>Плащания</h2>${paid.map((h) => `<div class="pair"><span>${niceDate(h.on)}</span><span class="sum">${eur(h.amt)}</span></div>`).join('')}</section></div>`;
  },

  acc() {
    return `<div class="page"><h1>Партиди</h1>
      <section class="card">${data.accounts.map((a) => `<div class="row"><button data-a="open" data-v="${a.id}" data-k="r${a.id}">${icon(a)}<span class="grow"><b>${esc(a.name)}</b><small>${a.client ? '№ ' + masked(a.client) : KINDS[a.kind][0]}${a.auto ? ', автоматично' : ''}</small></span>${svg('M9 5l7 7-7 7', 'go')}</button></div>`).join('') || '<p class="note">Още няма добавени партиди.</p>'}</section>
      <button class="btn line" data-a="add" data-k="add">Добави партида</button>
      <section class="card stack"><h2>Защита</h2>
      ${key ? `<button class="btn line" data-a="lock" data-k="lk">Заключи сега</button><div class="actions"><button class="link" data-a="screen" data-v="lockChange" data-k="lc">Смени паролата</button><button class="link bad" data-a="screen" data-v="lockOff" data-k="lo">Изключи заключването</button></div>`
        : canLock ? '<button class="btn" data-a="screen" data-v="lockOn" data-k="ln">Включи заключване</button>'
        : '<p class="note">Заключването работи само през HTTPS адреса на приложението.</p>'}</section>
      ${installer ? '<button class="btn line" data-a="install" data-k="inst">Инсталирай приложението</button>' : ''}
      <section class="card stack"><h2>Данни</h2>
      <div class="actions"><button class="link" data-a="sample" data-k="sm">Върни примерните данни</button><button class="link bad" data-a="clear" data-k="cl">Изчисти всичко</button></div></section></div>`;
  },

  add() {
    return `<div class="page">${BACK}<h1>Нова партида</h1>
      <div class="types">${Object.entries(KINDS).map(([id, [label]]) => `<button data-a="kind" data-v="${id}" data-k="t${id}" aria-pressed="${form.kind === id}">${icon({ kind: id })}${label}</button>`).join('')}</div>
      ${field('name', 'Име (по желание)', `maxlength="30" placeholder="Например: Ток вила"`)}
      ${key ? field('client', 'Номер на партида (по желание)', 'maxlength="40" autocapitalize="off" spellcheck="false"') : ''}
      ${field('amt', 'Сума в евро', 'inputmode="decimal" placeholder="0,00"')}${field('due', 'Срок за плащане', 'type="date"')}${field('issued', 'Дата на фактурата (по желание)', 'type="date"')}
      <label class="card auto"><span class="grow"><b>Плаща се автоматично</b></span><input type="checkbox" data-c="formAuto" data-k="fa" ${form.auto ? 'checked' : ''}></label></div>
      <div class="bar"><button class="btn" data-a="saveNew" data-k="ok">Добави</button></div>`;
  },

  edit() {
    const a = find(ui.id);
    if (!a) return null;
    return `<div class="page">${BACK}<h1>${unpaid(a) ? 'Промени сметката' : 'Нова сметка'}</h1>
      ${field('name', 'Име', 'maxlength="30"')}${key ? field('client', 'Номер на партида (по желание)', 'maxlength="40" autocapitalize="off" spellcheck="false"') : ''}${field('amt', 'Сума в евро', 'inputmode="decimal" placeholder="0,00"')}${field('due', 'Срок за плащане', 'type="date"')}${field('issued', 'Дата на фактурата (по желание)', 'type="date"')}</div>
      <div class="bar"><button class="btn" data-a="saveBill" data-k="ok">Запази</button></div>`;
  }
};
function field(id, label, attrs) {
  const err = form.err && form.err[id];
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" data-f="${id}" data-k="f${id}" autocomplete="off" ${attrs} value="${esc(form[id] || '')}" ${err ? `aria-invalid="true" aria-describedby="${id}-e"` : ''}>${err ? `<p class="bad" id="${id}-e">${err}</p>` : ''}</div>`;
}

/* ---------- рисуване ---------- */
const view = document.getElementById('view'), nav = document.getElementById('nav'), app = document.getElementById('app');
function render(fresh) {
  if (locked) {
    view.innerHTML = screens.locked(); app.className = 'sub gated'; nav.innerHTML = '';
    const pw = document.getElementById('pw'); if (pw) pw.focus();
    return;
  }
  let html = screens[ui.screen] && ui.screen !== 'locked' ? screens[ui.screen]() : null;
  if (html === null) { ui = { screen: 'home' }; history.replaceState(ui, ''); html = screens.home(); }
  const key = document.activeElement && document.activeElement.dataset.k, y = view.scrollTop;
  view.innerHTML = html;
  app.className = TABS.some(([id]) => id === ui.screen) ? '' : 'sub';
  const items = TABS.map(([id, label, d]) => `<button data-a="tab" data-v="${id}" data-k="n${id}" ${ui.screen === id ? 'aria-current="page"' : ''}>${svg(d)}${label}</button>`);
  items.splice(2, 0, `<button class="plus" data-a="add" data-k="nadd" aria-label="Добави партида"><span>${svg('M12 5v14M5 12h14')}</span><em>Добави</em></button>`);
  nav.innerHTML = items.join('');
  view.scrollTop = fresh ? 0 : y;
  const wide = view.querySelector('.scroll');
  if (wide) wide.scrollLeft = wide.scrollWidth;
  const el = key && document.querySelector(`[data-k="${key}"]`);
  if (el) el.focus({ preventScroll: true });
}

let toastTimer = 0, undo = null;
function toast(text, back) {
  clearTimeout(toastTimer);
  undo = back || null;
  const box = document.getElementById('toast');
  box.innerHTML = `<span>${esc(text)}</span>${back ? '<button data-a="undo">Върни</button>' : ''}`;
  toastTimer = setTimeout(() => { box.innerHTML = ''; undo = null; }, 7000);
}
function change(text, fn) { // промяна, която може да се върне
  const before = JSON.stringify(data);
  fn(); save();
  toast(text, () => { data = JSON.parse(before); save(); render(); });
}

/* ---------- проверка на въведеното ---------- */
function parseBill(optional) {
  const amt = (form.amt || '').trim(), due = form.due || '', issued = form.issued || '';
  if (optional && !amt && !due && !issued) return { bill: null };
  const err = {};
  if (!/^\d{1,5}([.,]\d{1,2})?$/.test(amt) || !parseFloat(amt.replace(',', '.'))) err.amt = 'Въведи сума, например 64,38.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) err.due = 'Избери дата.';
  if (issued && due && issued > due) err.issued = 'Фактурата не може да е след срока.';
  if (Object.keys(err).length) return { err };
  return { bill: { amt: Math.round(parseFloat(amt.replace(',', '.')) * 100), due, issued, lines: [], paid: null } };
}

/* ---------- действия ---------- */
const record = (a, method) => ({ acc: a.id, kind: a.kind, color: a.color, name: a.name, on: shift(0), amt: a.bill.amt, due: a.bill.due, issued: a.bill.issued, lines: a.bill.lines, method });
const wrongPw = 'Грешна парола.';
const badNew = (f) => { const p = f.pw1.value; return p.length < MIN_PW ? 'Паролата трябва да е поне ' + MIN_PW + ' знака.' : /^\d+$/.test(p) ? 'Паролата не може да е само от цифри.' : p !== f.pw2.value ? 'Двете пароли не съвпадат.' : ''; };
const submits = { // връщат текст на грешка или нищо
  async unlock(f) {
    let r; try { r = await checkPassword(f.pw.value); } catch { return wrongPw; }
    key = r.k; head = { rounds: r.box.rounds, salt: r.box.salt }; data = r.d; locked = false; lastUse = Date.now();
    ui = { screen: 'home' }; history.replaceState(ui, ''); render(true);
  },
  async lockOn(f) {
    const bad = badNew(f); if (bad) return bad;
    try { await setPassword(f.pw1.value); } catch { return 'Не успях да шифровам данните. Нищо не е променено.'; }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    history.back(); toast('Заключването е включено.');
  },
  async lockChange(f) {
    const bad = badNew(f); if (bad) return bad;
    try { await checkPassword(f.pw.value); } catch { return 'Сегашната парола е грешна.'; }
    try { await setPassword(f.pw1.value); } catch { return 'Паролата не е сменена. Старата още важи.'; }
    history.back(); toast('Паролата е сменена.');
  },
  async lockOff(f) {
    try { await checkPassword(f.pw.value); } catch { return wrongPw; }
    key = null; head = null; data.accounts.forEach((a) => { a.client = ''; });
    save(); history.back(); toast('Заключването е изключено.');
  }
};
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, b = f.querySelector('.btn'), err = f.querySelector('.err'), text = b.textContent;
  if (b.disabled) return;
  b.disabled = true; b.textContent = 'Момент…'; err.textContent = '';
  const bad = await submits[f.dataset.s](f.elements);
  if (!f.isConnected) return;
  b.disabled = false; b.textContent = text;
  if (bad) { err.textContent = bad; const i = f.querySelector('input'); i.focus(); i.select(); }
});
let wipeArmed = 0;
const actions = {
  lock: () => lock(),
  screen: (v) => go(v),
  peek: (id) => { const i = document.getElementById(id); i.type = i.type === 'password' ? 'text' : 'password'; },
  reveal: (id) => { shown = shown === id ? '' : id; render(); },
  copy: async (id) => { try { await navigator.clipboard.writeText(find(id).client); toast('Номерът е копиран.'); } catch { toast('Копирането не е разрешено. Покажи номера и го препиши.'); } },
  wipe: () => {
    const b = view.querySelector('[data-a=wipe]');
    if (Date.now() - wipeArmed > 8000) { wipeArmed = Date.now(); b.textContent = 'Натисни пак, за да изтриеш всичко завинаги'; return; }
    localStorage.removeItem(KEY); locked = false; key = null; data = empty(); save(); go('home', {}, true);
  },
  tab: (v) => { if (ui.screen !== v) go(v); },
  back: () => { if (!busy) history.back(); },
  open: (id) => go('bill', { id }),
  service: (i) => { const h = data.hist[i], a = find(h.acc) || data.accounts.find((x) => x.kind === h.kind && x.name === h.name); go('service', a ? { id: a.id, h: +i } : { h: +i }); },
  add: () => { form = { kind: 'power' }; go('add'); },
  kind: (v) => { form.kind = v; render(); },
  all: () => { const due = manualDue(); data.off = picked().length === due.length ? Object.fromEntries(due.map((a) => [a.id, true])) : {}; save(); render(); },
  payPicked: () => go('pay', { cart: picked().map((a) => a.id) }),
  payOne: (id) => go('pay', { cart: [id] }),
  confirm: () => {
    if (busy) return;
    busy = true; render();
    timer = setTimeout(() => {
      busy = false;
      const cart = ui.cart.map(find).filter((a) => a && unpaid(a)), now = new Date(), sum = amount(cart);
      if (data.method === 'bank') data.balance -= sum;
      cart.forEach((a) => { a.bill.paid = iso(now); data.hist.push(record(a, data.method)); });
      receipt = { sum, meta: `${niceDate(iso(now))}, ${pad(now.getHours())}:${pad(now.getMinutes())}, ${data.method === 'bank' ? 'от примерна сметка' : 'с примерна карта'}`, items: cart.map((a) => ({ name: a.name, amt: a.bill.amt })) };
      save(); go('done', {}, true);
    }, 1000);
  },
  mark: (id) => {
    change('Отбелязана е като платена.', () => { const a = find(id); a.bill.paid = shift(0); data.hist.push(record(a, 'auto')); });
    go('bills');
  },
  edit: (id) => {
    const a = find(id), old = unpaid(a) ? a.bill : null;
    form = { name: a.name, client: a.client || '', amt: old ? (old.amt / 100).toFixed(2).replace('.', ',') : '', due: old ? old.due : '', issued: old ? old.issued || '' : '' };
    go('edit', { id });
  },
  saveBill: () => {
    const r = parseBill(false), a = find(ui.id);
    if (r.err) { form.err = r.err; return render(); }
    if (unpaid(a)) { r.bill.note = a.bill.note; if (a.bill.amt === r.bill.amt) r.bill.lines = a.bill.lines; }
    else if (a.bill) a.past = [...a.past, { due: a.bill.due, amt: a.bill.amt }].slice(-11);
    a.bill = r.bill; a.name = (form.name || '').trim() || a.name; if (key) a.client = (form.client || '').trim(); delete data.off[a.id]; save(); history.back();
  },
  saveNew: () => {
    const r = parseBill(true);
    if (r.err) { form.err = r.err; return render(); }
    data.accounts.push({ id: 'a' + Date.now().toString(36), kind: form.kind, name: (form.name || '').trim() || KINDS[form.kind][0], client: key ? (form.client || '').trim() : '', auto: !!form.auto, past: [], bill: r.bill });
    save(); history.back();
  },
  remove: (id) => { change('Партидата е премахната.', () => { data.accounts = data.accounts.filter((a) => a.id !== id); }); history.back(); },
  sample: () => { change('Примерните данни са върнати.', () => { data = sample(); }); render(); },
  clear: () => { change('Всичко е изчистено.', () => { data = empty(); }); render(); },
  undo: () => { const f = undo; clearTimeout(toastTimer); document.getElementById('toast').innerHTML = ''; undo = null; if (f) f(); },
  install: async () => { const p = installer; installer = null; await p.prompt(); render(); }
};
const changes = {
  pick: (id, on) => { if (on) delete data.off[id]; else data.off[id] = true; },
  auto: (id, on) => { find(id).auto = on; },
  formAuto: (_, on) => { form.auto = on; },
  method: (id) => { data.method = id; }
};
document.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) actions[el.dataset.a](el.dataset.v); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-c]'); if (el) { changes[el.dataset.c](el.dataset.v, el.checked); save(); render(); } });
document.addEventListener('toggle', (e) => { const p = e.target.dataset && e.target.dataset.p;
  if (p && data && !!(data.closed || {})[p] === e.target.open) { data.closed = { ...data.closed, [p]: !e.target.open }; save(); }
  const m = e.target.dataset && e.target.dataset.m; if (m) openMonths[e.target.open ? 'add' : 'delete'](m); }, true);
document.addEventListener('input', (e) => { const f = e.target.dataset.f; if (f) form[f] = e.target.value; });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.f) { const b = view.querySelector('.bar .btn'); if (b) b.click(); } });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; if (!locked && ui.screen === 'acc') render(); });
addEventListener('appinstalled', () => { installer = null; if (!locked) render(); });
addEventListener('storage', async (e) => {
  if (e.key !== KEY && e.key !== null) return;
  const s = stored(), editing = !locked && !['home', 'bills', 'hist', 'acc', 'bill', 'service'].includes(ui.screen);
  if (s.box) {
    if (locked) return;
    if (!key) { key = {}; return lock(); } // заключването е включено в друг раздел
    if (s.box.salt !== head.salt) return lock(); // паролата е сменена в друг раздел
    try { const d = await unseal(key, s.box); if (!locked && !busy) data = d; } catch { return lock(); }
  } else { key = null; head = null; locked = false; if (!busy) data = s.data || empty(); }
  if (!busy && !editing) render();
});
let seenDay = shift(0);
document.addEventListener('visibilitychange', () => { if (!document.hidden) idleCheck(); if (locked) return; if (!document.hidden && seenDay !== shift(0)) { seenDay = shift(0); if (!busy && !['add', 'edit'].includes(ui.screen)) render(); } });

history.replaceState(ui, '');
if (!locked) save();
render(true);
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
