'use strict';
// Демонстрация: никъде не се изпращат данни и не се превеждат пари.
// Всичко се пази само в браузъра на устройството (localStorage).

const KEY = 'smetki-v1';
const KINDS = {
  power: ['Ток', 'M13 3L5 14h6l-1 7 8-11h-6z', '#f2b705'],
  water: ['Вода', 'M12 3.5c3.5 4.2 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 2.5-6.300 6-10.500z', '#2a72c8'],
  heat: ['Парно', 'M5 7v12M9.700 7v12M14.300 7v12M19 7v12M3 10h18M3 16h18', '#d1402b'],
  gas: ['Газ', 'M12 3c1 4 5 5.500 5 11a5 5 0 0 1-10 0c0-2.500 1.500-3.500 2-5.500 1.500.8 2 2 2 3 1-2 1.500-5 1-8.500z', '#b45309'],
  net: ['Интернет', 'M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M10 16.500a3 3 0 0 1 4 0M12 20v.01', '#7a4bb8'],
  phone: ['Телефон', 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', '#0a7f80'],
  home: ['Вход', 'M4 21V10l8-6 8 6v11zM10 21v-6h4v6', '#56607a'],
  guard: ['Охрана', 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4', '#3f51b5'],
  tax: ['Данъци', 'M4 20h16M5 9h14L12 4zM7 9v8M12 9v8M17 9v8', '#a0366f'],
  loan: ['Кредит', 'M3 7h18v11H3zM3 11h18M7 15h4', '#1f6f4a'],
  cover: ['Застраховка', 'M12 4a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9zM12 13v5a2 2 0 0 0 4 0', '#a8481c'],
  other: ['Друго', 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5', '#4a5468']
};
const TABS = [ // „+“ стои след втория раздел
  ['home', 'Сметки', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],
  ['hist', 'История', 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z'],
  ['acc', 'Партиди', 'M4 6h.01M4 12h.01M4 18h.01M9 6h11M9 12h11M9 18h11'],
  ['more', 'Още', 'M5 12h.01M12 12h.01M19 12h.01']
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
const icon = (kind) => `<span class="badge ${kind}" style="background:${KINDS[kind][2]}">${svg(KINDS[kind][1])}</span>`;
const meter = (kind, pct) => `<span class="meter"><i style="width:${pct}%;background:${KINDS[kind][2]}"></i></span>`;
const BACK = `<button class="back" data-a="back" data-k="back" aria-label="Назад">${svg('M15 5l-7 7 7 7')}</button>`;

/* ---------- данни ---------- */
function sample() {
  const now = new Date();
  const past = (vals) => vals.map((v, i) => ({ due: iso(new Date(now.getFullYear(), now.getMonth() - vals.length + i, 20)), amt: v * 100 }));
  const acc = (id, name, client, amt, due, issued, vals, lines, more) => ({ id, kind: id, name, client, auto: false, past: past(vals), bill: { amt, due: shift(due), issued: issued === null ? '' : shift(issued), lines, paid: null }, ...more });
  const phone = acc('phone', 'Мобилен телефон', '555 0142', 2150, 4, -11, [19, 24, 19, 19, 20], [['Месечен план', 1850], ['Извън пакета', 300]], { auto: true });
  phone.bill.paid = shift(0);
  const loan = acc('loan', 'Потребителски кредит', '0218 440', 24530, 7, null, [245, 245, 245, 245, 245], [['Главница', 19820], ['Лихва', 4710]]);
  loan.bill.note = 'Вноска 14 от 36';
  // платено преди k месеца, на ден d
  const old = (k, d, kind, name, amt) => ({ kind, name, amt, on: iso(new Date(now.getFullYear(), now.getMonth() - k, d)), due: iso(new Date(now.getFullYear(), now.getMonth() - k, d + 3)), method: 'card' });
  return {
    balance: 12000, method: 'card', off: {},
    accounts: [
      acc('heat', 'Парно и топла вода', '3300 418 72', 8715, -3, -18, [21, 20, 24, 38, 71], [['Отопление', 5230], ['Топла вода', 2765], ['Дялово разпределение', 720]]),
      acc('power', 'Електричество', '1200 755 31', 6438, 3, -12, [52, 55, 41, 43, 57], [['Дневна енергия', 3820], ['Нощна енергия', 945], ['Мрежови услуги', 1673]]),
      acc('home', 'Такса вход', 'ап. 14', 1500, 6, -24, [15, 15, 15, 15, 15], [['Почистване', 800], ['Асансьор и осветление', 400], ['Фонд ремонт', 300]]),
      acc('water', 'Вода', '7041 226 09', 1892, 10, -5, [23, 25, 20, 18, 17], [['Доставяне', 984], ['Отвеждане и пречистване', 593], ['ДДС', 315]]),
      acc('net', 'Интернет и телевизия', '5580 104 66', 1499, 11, -4, [15, 15, 15, 15, 15], [['Интернет', 1099], ['Телевизия', 400]]),
      loan,
      phone
    ],
    hist: [
      { kind: 'phone', name: 'Мобилен телефон', on: shift(0), amt: 2150, due: phone.bill.due, issued: phone.bill.issued, lines: phone.bill.lines, method: 'card' },
      old(1, 27, 'loan', 'Потребителски кредит', 24530), old(1, 26, 'power', 'Електричество', 5712), old(1, 24, 'net', 'Интернет и телевизия', 1499),
      old(1, 23, 'water', 'Вода', 1704), old(1, 20, 'heat', 'Парно и топла вода', 7120), old(1, 20, 'phone', 'Мобилен телефон', 1990),
      old(2, 27, 'loan', 'Потребителски кредит', 24530), old(2, 26, 'power', 'Електричество', 4290), old(2, 24, 'net', 'Интернет и телевизия', 1499),
      old(2, 22, 'water', 'Вода', 1811), old(2, 20, 'heat', 'Парно и топла вода', 3785), old(2, 19, 'phone', 'Мобилен телефон', 1850)
    ]
  };
}
const empty = () => ({ balance: 12000, method: 'card', off: {}, accounts: [], hist: [] });
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.accounts) && Array.isArray(d.hist)) return d;
  } catch { /* липсващи или повредени данни: започваме с примерните */ }
  return sample();
}
let data = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch { toast('Промените не могат да се запазят на това устройство.'); }
}

/* ---------- състояние на екрана ---------- */
let ui = { screen: 'home' };
let form = {};
let busy = false, timer = 0, receipt = null, installer = null;

const find = (id) => data.accounts.find((a) => a.id === id);
const unpaid = (a) => !!a.bill && !a.bill.paid;
const dueList = () => data.accounts.filter(unpaid).sort((a, b) => a.bill.due.localeCompare(b.bill.due));
const picked = () => dueList().filter((a) => !data.off[a.id]);
const amount = (xs) => total(xs.map((a) => a.bill.amt));

function go(screen, extra = {}, replace = false) {
  ui = { screen, ...extra };
  history[replace ? 'replaceState' : 'pushState'](ui, '');
  render(true);
}
addEventListener('popstate', (e) => {
  clearTimeout(timer); busy = false;
  ui = e.state || { screen: 'home' };
  render(true);
});

/* ---------- екрани ---------- */
function dueText(a) {
  const n = daysLeft(a.bill.due);
  if (n < 0) return 'Просрочена с ' + many(-n, 'ден', 'дни');
  return (n === 0 ? 'Днес е последният ден' : n === 1 ? 'До утре' : 'До ' + niceDate(a.bill.due)) + (a.auto ? ', автоматично' : '');
}
function issuedText(b) {
  return [b.note, b.issued ? 'Фактура от ' + niceDate(b.issued) : ''].filter(Boolean).map(esc).join(', ');
}
const openMonths = new Set(); // разгънатите месеци в историята
const screens = {
  home() {
    const due = dueList(), sel = picked(), rest = data.accounts.filter((a) => !unpaid(a));
    const month = shift(0).slice(0, 7), name = MONTHS[+month.slice(5) - 1];
    const paid = total(data.hist.filter((h) => h.on.startsWith(month)).map((h) => h.amt)), left = amount(due);
    const pct = paid + left ? Math.floor(paid / (paid + left) * 100) : 0;
    const share = (a) => Math.max(2, Math.round(a.bill.amt / left * 100));
    const groups = [
      ['Просрочени', due.filter((a) => daysLeft(a.bill.due) < 0)],
      ['До 7 дни', due.filter((a) => daysLeft(a.bill.due) >= 0 && daysLeft(a.bill.due) <= 7)],
      ['По-късно', due.filter((a) => daysLeft(a.bill.due) > 7)]
    ].filter(([, xs]) => xs.length);
    const dueRow = (a) => `<div class="row"><label><input type="checkbox" data-c="pick" data-v="${a.id}" data-k="c${a.id}" ${data.off[a.id] ? '' : 'checked'} aria-label="Избери ${esc(a.name)}"></label>
      <button data-a="open" data-v="${a.id}" data-k="r${a.id}">${icon(a.kind)}<span class="grow"><span class="line"><b>${esc(a.name)}</b><span class="sum">${eur(a.bill.amt)}</span></span>${meter(a.kind, share(a))}<small class="${daysLeft(a.bill.due) < 0 ? 'bad' : ''}">${dueText(a)}</small>${issuedText(a.bill) ? `<small>${issuedText(a.bill)}</small>` : ''}</span></button></div>`;
    return `<div class="page home"><h1>Сметки</h1><p class="note">${name[0].toUpperCase() + name.slice(1)} ${month.slice(0, 4)}</p>
      <section class="card overview">
        <div><small>Платени</small><strong>${eur(paid)}</strong><small>този месец</small></div>
        <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="on" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${pct} 100"/></svg><p><b>${pct}%</b>платено</p></div>
        <div class="right"><small>Остават</small><strong class="teal">${eur(left)}</strong><small>${many(due.length, 'сметка', 'сметки')}</small></div>
      </section>
      ${due.length ? `<div class="head"><h2>За плащане</h2><button class="link" data-a="all" data-k="all">${sel.length === due.length ? 'Махни всички' : 'Избери всички'}</button></div>
      ${groups.map(([title, xs]) => `<section class="card"><div class="group"><h3>${title}</h3><span>${eur(amount(xs))}</span></div>${xs.map(dueRow).join('')}</section>`).join('')}
      <p class="note">Лентата показва дела от общата сума. Демонстрация: приложението не превежда пари.</p>` : ''}
      ${rest.length ? `<div class="head"><h2>Без задължения</h2></div><section class="card">${rest.map((a) => `<div class="row"><button data-a="open" data-v="${a.id}" data-k="r${a.id}">${icon(a.kind)}<span class="grow"><b>${esc(a.name)}</b><small>${a.bill ? 'Платена на ' + niceDate(a.bill.paid) : 'Още няма въведена сметка'}</small></span>${svg('M9 5l7 7-7 7', 'go')}</button></div>`).join('')}</section>` : ''}
      ${data.accounts.length ? '' : '<section class="card empty"><h2>Добави първата си партида</h2><p class="note">Избери вида, после въведи сумата и срока.</p><button class="btn" data-a="add" data-k="add">Добави партида</button></section>'}
    </div>
    ${due.length ? `<div class="bar"><button class="btn" data-a="payPicked" data-k="pay" ${sel.length ? '' : 'disabled'}>${sel.length ? 'Плати ' + many(sel.length, 'сметка', 'сметки') + ', ' + eur(amount(sel)) : 'Избери сметка за плащане'}</button></div>` : ''}`;
  },

  bill() {
    const a = find(ui.id);
    if (!a) return null;
    const b = a.bill;
    const bars = [...a.past, ...(b ? [b] : [])].slice(-6);
    const top = Math.max(1, ...bars.map((x) => x.amt));
    const status = !b ? 'Още няма въведена сметка' : b.paid ? 'Платена на ' + niceDate(b.paid) : dueText(a);
    return `<div class="page">${BACK}
      <header class="card hero">${icon(a.kind)}<div class="grow"><h1>${esc(a.name)}</h1><div class="big">${eur(b ? b.amt : 0)}</div><p class="${unpaid(a) && daysLeft(b.due) < 0 ? 'bad' : 'note'}">${status}</p>${b && issuedText(b) ? `<p class="note">${issuedText(b)}</p>` : ''}</div></header>
      ${bars.length > 1 ? `<section class="card"><h2>По месеци</h2><div class="bars">${bars.map((x) => `<div><b>${Math.round(x.amt / 100)}</b><i style="height:${Math.max(2, Math.round(x.amt / top * 96))}px;background:${KINDS[a.kind][2]}"></i>${MONTHS[day(x.due).getMonth()].slice(0, 3)}</div>`).join('')}</div><p class="note" style="margin-top:8px">Стойности в евро</p></section>` : ''}
      ${b && b.lines && b.lines.length ? `<section class="card"><h2>Какво плащаш</h2>${b.lines.map(([l, c]) => `<div class="pair"><span>${esc(l)}</span><span class="sum">${eur(c)}</span></div>`).join('')}</section>` : ''}
      <label class="card auto"><span class="grow"><b>Автоматично плащане</b><small>Само отбелязва партидата. В тази версия нищо не се плаща само.</small></span><input type="checkbox" data-c="auto" data-v="${a.id}" data-k="auto" ${a.auto ? 'checked' : ''}></label>
      ${a.client ? `<p class="note">Клиентски номер ${esc(a.client)}</p>` : ''}
      <div class="actions"><button class="link" data-a="edit" data-v="${a.id}" data-k="edit">${unpaid(a) ? 'Промени сумата или срока' : 'Въведи нова сметка'}</button><button class="link bad" data-a="remove" data-v="${a.id}" data-k="rm">Премахни партидата</button></div>
    </div>
    ${unpaid(a) ? `<div class="bar"><button class="btn" data-a="payOne" data-v="${a.id}" data-k="pay">Плати ${eur(b.amt)}</button></div>` : ''}`;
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
      <button class="btn" data-a="tab" data-v="home" data-k="h">Към сметките</button><button class="link" data-a="tab" data-v="hist" data-k="hi">Виж историята</button></div>`;
  },

  hist() {
    const groups = {};
    [...data.hist].sort((a, b) => b.on.localeCompare(a.on)).forEach((h) => (groups[h.on.slice(0, 7)] ||= []).push(h));
    const fact = (label, value) => value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '';
    const item = (h) => `<div class="paid">${icon(h.kind)}<div class="grow"><div class="line"><b>${esc(h.name)}</b><span class="sum">${eur(h.amt)}</span></div>
      <dl>${fact('Платена', niceDate(h.on))}${fact('Срок', h.due && niceDate(h.due))}${fact('Фактура от', h.issued && niceDate(h.issued))}${fact('Начин', { card: 'примерна карта', bank: 'примерна сметка' }[h.method])}${(h.lines || []).map(([l, c]) => fact(esc(l), eur(c))).join('')}</dl></div></div>`;
    return `<div class="page"><h1>История</h1>${Object.entries(groups).map(([ym, xs]) => {
      const name = MONTHS[+ym.slice(5) - 1];
      return `<details class="card month" data-m="${ym}" ${openMonths.has(ym) ? 'open' : ''}><summary data-k="m${ym}"><span class="grow"><b>${name[0].toUpperCase() + name.slice(1)} ${ym.slice(0, 4)}</b><small>${many(xs.length, 'платена сметка', 'платени сметки')}</small></span><strong>${eur(total(xs.map((x) => x.amt)))}</strong>${svg('M6 9l6 6 6-6', 'chev')}</summary>${xs.map(item).join('')}</details>`;
    }).join('') || '<p class="note">Платените сметки ще се подреждат тук по месеци.</p>'}</div>`;
  },

  acc() {
    return `<div class="page"><h1>Партиди</h1>
      <section class="card">${data.accounts.map((a) => `<div class="row"><button data-a="open" data-v="${a.id}" data-k="r${a.id}">${icon(a.kind)}<span class="grow"><b>${esc(a.name)}</b><small>${a.client ? '№ ' + esc(a.client) : KINDS[a.kind][0]}${a.auto ? ', автоматично' : ''}</small></span>${svg('M9 5l7 7-7 7', 'go')}</button></div>`).join('') || '<p class="note">Още няма добавени партиди.</p>'}</section>
      <button class="btn line" data-a="add" data-k="add">Добави партида</button></div>`;
  },

  more() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const ios = /iPhone|iPad/.test(navigator.userAgent);
    return `<div class="page"><h1>Още</h1>
      <section class="card stack"><h2>Инсталиране</h2>
      ${standalone ? '<p class="note">Приложението е инсталирано.</p>' : installer ? '<button class="btn" data-a="install" data-k="inst">Инсталирай на това устройство</button>'
        : `<p class="note">${ios ? 'За икона на началния екран: Safari, бутон „Споделяне“, после „Към началния екран“.' : 'Инсталира се от менюто на Edge или Chrome, а на Mac и от Safari: „Файл“, „Добавяне в Dock“.'}</p>`}
      </section><section class="card stack"><h2>Данни</h2>
      <p class="note">Данните се пазят само на това устройство и не се прехвърлят на другите.</p>
      <div class="actions"><button class="link" data-a="sample" data-k="sm">Върни примерните данни</button><button class="link bad" data-a="clear" data-k="cl">Изчисти всичко</button></div></section></div>`;
  },

  add() {
    return `<div class="page">${BACK}<h1>Нова партида</h1>
      <div class="types">${Object.entries(KINDS).map(([id, [label]]) => `<button data-a="kind" data-v="${id}" data-k="t${id}" aria-pressed="${form.kind === id}">${icon(id)}${label}</button>`).join('')}</div>
      ${field('name', 'Име (по желание)', `maxlength="30" placeholder="Например: Ток вила"`)}
      ${field('amt', 'Сума в евро', 'inputmode="decimal" placeholder="0,00"')}${field('due', 'Срок за плащане', 'type="date"')}${field('issued', 'Дата на фактурата (по желание)', 'type="date"')}
      <p class="note">Сумата и срокът могат да се добавят и по-късно.</p></div>
      <div class="bar"><button class="btn" data-a="saveNew" data-k="ok">Добави</button></div>`;
  },

  edit() {
    const a = find(ui.id);
    if (!a) return null;
    return `<div class="page">${BACK}<h1>${esc(a.name)}</h1>
      ${field('amt', 'Сума в евро', 'inputmode="decimal" placeholder="0,00"')}${field('due', 'Срок за плащане', 'type="date"')}${field('issued', 'Дата на фактурата (по желание)', 'type="date"')}</div>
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
  let html = screens[ui.screen] ? screens[ui.screen]() : null;
  if (html === null) { ui = { screen: 'home' }; history.replaceState(ui, ''); html = screens.home(); }
  const key = document.activeElement && document.activeElement.dataset.k, y = view.scrollTop;
  view.innerHTML = html;
  app.className = TABS.some(([id]) => id === ui.screen) ? '' : 'sub';
  const items = TABS.map(([id, label, d]) => `<button data-a="tab" data-v="${id}" data-k="n${id}" ${ui.screen === id ? 'aria-current="page"' : ''}>${svg(d)}${label}</button>`);
  items.splice(2, 0, `<button class="plus" data-a="add" data-k="nadd" aria-label="Добави партида"><span>${svg('M12 5v14M5 12h14')}</span><em>Добави</em></button>`);
  nav.innerHTML = items.join('');
  view.scrollTop = fresh ? 0 : y;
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
const actions = {
  tab: (v) => { if (ui.screen !== v) go(v); },
  back: () => { if (!busy) history.back(); },
  open: (id) => go('bill', { id }),
  add: () => { form = { kind: 'power' }; go('add'); },
  kind: (v) => { form.kind = v; render(); },
  all: () => { const due = dueList(); data.off = picked().length === due.length ? Object.fromEntries(due.map((a) => [a.id, true])) : {}; save(); render(); },
  payPicked: () => go('pay', { cart: picked().map((a) => a.id) }),
  payOne: (id) => go('pay', { cart: [id] }),
  confirm: () => {
    if (busy) return;
    busy = true; render();
    timer = setTimeout(() => {
      busy = false;
      const cart = ui.cart.map(find).filter((a) => a && unpaid(a)), now = new Date(), sum = amount(cart);
      if (data.method === 'bank') data.balance -= sum;
      cart.forEach((a) => { a.bill.paid = iso(now); data.hist.push({ kind: a.kind, name: a.name, on: iso(now), amt: a.bill.amt, due: a.bill.due, issued: a.bill.issued, lines: a.bill.lines, method: data.method }); });
      receipt = { sum, meta: `${niceDate(iso(now))}, ${pad(now.getHours())}:${pad(now.getMinutes())}, ${data.method === 'bank' ? 'от примерна сметка' : 'с примерна карта'}`, items: cart.map((a) => ({ name: a.name, amt: a.bill.amt })) };
      save(); go('done', {}, true);
    }, 1000);
  },
  edit: (id) => {
    const a = find(id), old = unpaid(a) ? a.bill : null;
    form = { amt: old ? (old.amt / 100).toFixed(2).replace('.', ',') : '', due: old ? old.due : '', issued: old ? old.issued || '' : '' };
    go('edit', { id });
  },
  saveBill: () => {
    const r = parseBill(false), a = find(ui.id);
    if (r.err) { form.err = r.err; return render(); }
    if (unpaid(a)) { r.bill.note = a.bill.note; if (a.bill.amt === r.bill.amt) r.bill.lines = a.bill.lines; }
    else if (a.bill) a.past = [...a.past, { due: a.bill.due, amt: a.bill.amt }].slice(-11);
    a.bill = r.bill; delete data.off[a.id]; save(); history.back();
  },
  saveNew: () => {
    const r = parseBill(true);
    if (r.err) { form.err = r.err; return render(); }
    data.accounts.push({ id: 'a' + Date.now().toString(36), kind: form.kind, name: (form.name || '').trim() || KINDS[form.kind][0], client: '', auto: false, past: [], bill: r.bill });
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
  method: (id) => { data.method = id; }
};
document.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) actions[el.dataset.a](el.dataset.v); });
document.addEventListener('change', (e) => { const el = e.target.closest('[data-c]'); if (el) { changes[el.dataset.c](el.dataset.v, el.checked); save(); render(); } });
document.addEventListener('toggle', (e) => { const m = e.target.dataset && e.target.dataset.m; if (m) openMonths[e.target.open ? 'add' : 'delete'](m); }, true);
document.addEventListener('input', (e) => { const f = e.target.dataset.f; if (f) form[f] = e.target.value; });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.f) { const b = view.querySelector('.bar .btn'); if (b) b.click(); } });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; if (ui.screen === 'more') render(); });
addEventListener('appinstalled', () => { installer = null; render(); });
addEventListener('storage', (e) => { if (e.key === KEY && !busy) { data = load(); if (!['add', 'edit'].includes(ui.screen)) render(); } });
let seenDay = shift(0);
document.addEventListener('visibilitychange', () => { if (!document.hidden && seenDay !== shift(0)) { seenDay = shift(0); if (!busy && !['add', 'edit'].includes(ui.screen)) render(); } });

history.replaceState(ui, '');
save();
render(true);
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
