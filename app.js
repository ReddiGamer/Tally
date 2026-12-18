const SB_URL = 'https://pqjfkgvrbptvgmlrffqa.supabase.co';
const SB_KEY = 'sb_publishable_Awsivm9hkUO8F584YyAgEw_BBYPlD_f';
if (!window.supabase) { document.getElementById('app').innerHTML = '<p style="padding:24px;font-family:sans-serif">Could not load the Supabase library. Check your connection and reload.</p>'; throw new Error('supabase-js failed to load'); }
const sb = supabase.createClient(SB_URL, SB_KEY);

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const rid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const r2 = n => Math.round(n * 100) / 100;
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => iso(new Date());
const dt = s => new Date(s + 'T12:00:00');
const addDays = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const fd = s => dt(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const dayLabel = s => s == today() ? 'Today' : s == addDays(today(), -1) ? 'Yesterday' : dt(s).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const nxt = r => {
  if (r.freq == 'w') return addDays(r.next, 7);
  if (r.freq == 'b') return addDays(r.next, 14);
  const d = dt(r.next), dom = r.dom || d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1);
  d.setDate(Math.min(dom, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d);
};
const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const FQ = { w: 'Weekly', b: 'Every 2 weeks', m: 'Monthly' };
const PAL = [['#2457d6', 'Blue'], ['#0f8a5f', 'Green'], ['#d9480f', 'Orange'], ['#8b3fd1', 'Purple'], ['#d6336c', 'Pink'], ['#0b7285', 'Teal'], ['#b8860b', 'Gold'], ['#5c6b7a', 'Slate']];
const ACCENTS = [['#2457d6', 'Cobalt'], ['#0f8a5f', 'Forest'], ['#7c3aed', 'Violet'], ['#d6336c', 'Rose'], ['#e8590c', 'Tangerine'], ['#0b7285', 'Teal'], ['#1f2937', 'Graphite']];
const COG = '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>';
const ORD = ['txs', 'goals', 'budget', 'rec', 'accts'];
const cc = (c, i) => c.color || PAL[i % PAL.length][0];
const mvIn = (a, x, d) => { const i = a.indexOf(x), j = i + d; if (j < 0 || j >= a.length) return; a.splice(i, 1); a.splice(j, 0, x); };
const START = { Housing: [['Rent', 25], ['Utilities', 5], ['Internet', 2]], Food: [['Groceries', 15], ['Dining Out', 5]],
  Transportation: [['Gas', 8], ['Car Insurance', 5]], Lifestyle: [['Subscriptions', 3], ['Fun Money', 7], ['Clothing', 3]],
  Savings: [['Emergency Fund', 12], ['Goals', 10]] };

let user = 0, S, view = 'budget', sel, modal, step = 0, msg = '', mode = 'in', mail = '', anim = 0, mdir = 0, navPrev = -1, month = today().slice(0, 7);
const blank = () => ({ done: false, def: null, accounts: [], cats: [], tx: [], rec: [], goals: [], sample: 500,
  theme: 'light', themeSet: 1, accent: '#2457d6', bgs: 'tint' });

/* ---------- storage ---------- */
let timer;
const save = () => { clearTimeout(timer); timer = setTimeout(async () => {
  const { error } = await sb.from('budgets').upsert({ user_id: user.id, data: S });
  if (error) alert('Could not save: ' + error.message); }, 400); };

sb.auth.onAuthStateChange((ev, s) => {
  const u = s?.user || null;
  if (user !== 0 && u?.id === user?.id) return;
  setTimeout(() => load(u), 0);
});
async function load(u) {
  user = u; S = null;
  if (u) {
    const { data, error } = await sb.from('budgets').select('data').eq('user_id', u.id).maybeSingle();
    if (error) { msg = 'Could not load your budget: ' + error.message + ' (Did you run schema.sql in Supabase?)'; await sb.auth.signOut(); return; }
    S = data?.data || blank(); S.rec ||= []; S.sample ||= 500; S.accent ||= '#2457d6'; S.bgs ||= 'tint';
    if (!S.themeSet) { S.theme = 'light'; S.themeSet = 1; save(); }
    S.goals ||= [];
    for (const c of S.cats) for (const e of c.envs.filter(e => e.target > 0)) S.goals.push({ id: rid(), name: e.name, target: e.target, by: e.by || '', start: 0 });
    S.cats.forEach(c => c.envs = c.envs.filter(e => !(e.target > 0))); S.cats = S.cats.filter(c => c.name != 'Goals' || c.envs.length);
    runRec();
  }
  render();
}
document.addEventListener('visibilitychange', () => { if (S && !document.hidden && runRec()) render(); });

/* ---------- budget math ---------- */
const acc = i => S.accounts.find(a => a.id == i);
const envs = () => S.cats.flatMap(c => c.envs.map(e => ({ ...e, cat: c.name })));
const findEnv = i => { for (const c of S.cats) { const e = c.envs.find(e => e.id == i); if (e) return [c, e]; } };
const envName = i => findEnv(i)?.[1].name || 'Unassigned';
const mvName = i => i ? envName(i) : 'To assign';
const bal = a => a.start + sum(S.tx.filter(t => t.acct == a.id), t => t.amt);
const gbal = g => r2(g.start + sum(S.tx.filter(t => t.goal == g.id), t => t.amt));
const holdO = () => [...S.accounts.map(a => ['a:' + a.id, a.name]), ...S.goals.map(g => ['g:' + g.id, 'Goal: ' + g.name])];
const hName = h => h?.[0] == 'a' ? acc(h.slice(2))?.name : S.goals.find(g => g.id == h?.slice(2))?.name;
const holder = t => t.acct ? acc(t.acct)?.name : S.goals.find(g => g.id == t.goal)?.name;
const xfer2 = (from, to, a, d, note) => { const t = rid(), mk = (h, amt, n) => ({ id: rid(), tid: t, date: d, kind: 'xfer', [h[0] == 'a' ? 'acct' : 'goal']: h.slice(2), amt, note: note || n });
  S.tx.push(mk(from, -a, 'Transfer to ' + hName(to)), mk(to, a, 'Transfer from ' + hName(from))); };
const inMo = t => t.date.startsWith(month), upTo = t => t.date.slice(0, 7) <= month, all = () => true;
const fl = (e, p) => { let f = 0, s = 0;
  for (const t of S.tx) { if (!p(t)) continue;
    if (t.kind == 'inc') f += sum((t.alloc || []).filter(a => a[0] == e.id), a => a[1]);
    else if (t.kind == 'move') f += (t.to == e.id ? t.m : 0) - (t.from == e.id ? t.m : 0);
    else if (t.kind == 'spend' && t.env == e.id) s -= t.amt; }
  return [f, s]; };
const toAssign = () => r2(sum(S.accounts, bal) - sum(envs(), e => { const [f, s] = fl(e, all); return f - s; }));
function split(a) {
  const m = new Map(), L = envs(); let left = a;
  for (const e of L) if (e.fixed > 0 && left > 0) { const x = r2(Math.min(left, e.fixed)); m.set(e.id, x); left = r2(left - x); }
  const tp = sum(L, e => e.pct || 0);
  if (tp > 0) for (const e of L) if (e.pct > 0) { const x = Math.floor(left * e.pct / Math.max(tp, 100) * 100) / 100; m.set(e.id, r2((m.get(e.id) || 0) + x)); }
  return [...m].filter(([, x]) => x > 0);
}
const addInc = (a, d, acct, note, sp) => S.tx.push({ id: rid(), date: d, acct, kind: 'inc', amt: a, note, alloc: sp ? split(a) : [] });
const due = () => S.rec.filter(r => r.next <= today()).sort((a, b) => a.next.localeCompare(b.next));
const postSpend = (r, d) => S.tx.push({ id: rid(), date: d, acct: r.acct, kind: 'spend', env: r.env || null, amt: -r.amt, note: r.name });
const doPost = r => r.kind == 'inc' ? addInc(r.amt, r.next, r.acct, r.name, true) : r.kind == 'xfer' ? xfer2(r.from, r.to, r.amt, r.next, r.name) : postSpend(r, r.next);
function runRec() { let ch = 0;
  for (const r of S.rec) { let n = 0;
    while (r.auto && r.next <= today() && n++ < 24) { doPost(r); r.next = nxt(r); ch = 1; } }
  if (ch) save(); return ch; }

const accO = () => S.accounts.map(a => [a.id, a.name]);
const envO = () => [['', 'Unassigned'], ...envs().map(e => [e.id, e.cat + ' / ' + e.name])];
const selA = () => sel && sel != 'all' && acc(sel) ? sel : S.def;

/* ---------- views ---------- */
const fld = f => f.c ? `<div class="${f.c}">${fld0(f)}</div>` : fld0(f);
const fld0 = f => f.t == 'html' ? f.h
  : f.t == 'seg' ? `<div class="fs"><span>${f.l}</span><div class="seg">${f.o.map(([v, l]) => `<label><input type="radio" name="${f.n}" value="${v}"${v == f.v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`
  : f.t == 'amount' ? `<label class="amt">${f.l}<div><i>$</i><input name="${f.n}" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" value="${esc(f.v)}" ${f.opt ? '' : 'required'}></div></label>`
  : `<label>${f.l}${f.t == 'select'
    ? `<select name="${f.n}">${f.o.map(([v, l]) => `<option value="${esc(v)}"${v == f.v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
    : `<input name="${f.n}" type="${f.t || 'text'}" value="${esc(f.v)}" ${f.t == 'number' ? 'step="0.01" inputmode="decimal"' : ''} ${f.opt ? '' : 'required'}>`}</label>`;

const head = (t, x = '') => `<header class="top"><h1>${t}</h1><div class="hx">${x}<button class="icb gear" data-a="nav" data-v="settings" aria-label="Settings">${ic(COG)}</button></div></header>`;
const mnav = () => `<div class="mo"><button data-a="mo" data-n="-1" aria-label="Previous month">‹</button><span class="mlab${mdir ? mdir > 0 ? ' mnext' : ' mprev' : ''}">${new Date(month + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span><button data-a="mo" data-n="1" aria-label="Next month">›</button></div>`;

const dueV = () => due().length ? `<section class="card due"><div class="ch"><h2>Due now</h2></div>${due().map(r => `<div class="row2"><div class="l"><strong>${esc(r.name)}</strong><small>${fd(r.next)} · ${$$(r.amt)}</small></div>
  <button class="gh sm" data-a="skip" data-i="${r.id}">Skip</button><button class="pr sm" data-a="postRec" data-i="${r.id}">${r.kind == 'inc' ? 'Add' : 'Post'}</button></div>`).join('')}</section>` : '';

const goalNeed = (e, av) => { if (!e.by || !(e.target > 0) || av >= e.target) return ''; const n = new Date(), b = dt(e.by), m = Math.max(1, (b.getFullYear() - n.getFullYear()) * 12 + b.getMonth() - n.getMonth());
  return `<small>${$$(Math.ceil((e.target - av) / m))}/mo by ${fd(e.by)}</small>`; };

const budgetV = () => {
  const ta = toAssign(), inc = sum(S.tx.filter(t => t.kind == 'inc' && inMo(t)), t => t.amt), sp = -sum(S.tx.filter(t => t.kind == 'spend' && inMo(t)), t => t.amt), mc = mdir ? mdir > 0 ? ' mnext' : ' mprev' : '';
  return `${head('Budget', mnav())}
  <div class="hero"><span>To assign</span><b class="${ta < 0 ? 'over' : ''}">${$$(ta)}</b><div class="acts"><button class="wh" data-a="pay">Add paycheck</button><button class="wh o" data-a="assign">Assign</button></div></div>
  <div class="mc${mc}"><div class="mini"><div><span>Income</span><b>${$$(inc)}</b></div><div><span>Spent</span><b>${$$(sp)}</b></div></div>
  ${dueV()}
  ${S.cats.map((c, ci) => `<section class="card cat" style="--c:${cc(c, ci)}"><div class="ch"><h2>${esc(c.name)}</h2><button class="ed" data-a="editCat" data-i="${c.id}">Edit</button></div>
  ${c.envs.map(e => { const [f, s] = fl(e, inMo), [fa, sa] = fl(e, upTo), pool = fa - sa + s, av = r2(pool - s), p = pool > 0 ? Math.min(100, s / pool * 100) : s > 0 ? 100 : 0;
    return `<div class="env" data-a="editEnv" data-i="${e.id}"><div class="en">${esc(e.name)}<div class="bar"><u class="${av < 0 ? 'over' : ''}" style="width:${p}%"></u></div></div>
    <div class="ev"><b class="${av < 0 ? 'neg' : ''}">${$$(av)}</b>${s ? `<small>${$$(s)} spent</small>` : ''}</div></div>`; }).join('')}
  <button class="add" data-a="addEnv" data-i="${c.id}">+ Envelope</button></section>`).join('') || '<div class="empty">Add a category to start your budget.</div>'}
  <div class="acts dash"><button class="add big" data-a="addCat">+ Category</button></div>
  <button class="linkrow mbo" data-a="nav" data-v="plan"><span>Paycheck plan</span><i>›</i></button></div>`;
};

const txV = () => {
  sel = sel == 'all' || acc(sel) || S.goals.find(g => g.id == sel) ? sel : S.def;
  const rows = S.tx.filter(t => t.kind != 'move' && (sel == 'all' || t.acct == sel || t.goal == sel)).sort((a, b) => b.date.localeCompare(a.date)); let last = '';
  const title = t => t.kind == 'move' ? `${esc(mvName(t.from))} to ${esc(mvName(t.to))}` : esc(t.note || (t.kind == 'inc' ? 'Deposit' : envName(t.env)));
  const sub = t => [t.kind == 'move' ? 'Envelope transfer' : t.kind == 'spend' ? esc(envName(t.env)) : t.kind == 'inc' ? ((t.alloc || []).length ? `Split into ${t.alloc.length} envelopes` : 'Waiting in To assign') : '', sel == 'all' ? esc(holder(t)) : ''].filter(Boolean).join(' · ');
  return `${head('Transactions', '<button class="pr dko" data-a="addTx">Add transaction</button>')}
  <div class="chips"><button data-a="pick" data-i="all" class="${sel == 'all' ? 'on' : ''}">All</button>${[...S.accounts, ...S.goals].map(a => `<button data-a="pick" data-i="${a.id}" class="${a.id == sel ? 'on' : ''}">${esc(a.name)}</button>`).join('')}</div>
  <section class="card">${rows.length ? rows.map(t => { const h = t.date != last ? `<div class="dh">${dayLabel(t.date)}</div>` : ''; last = t.date;
    const ed = t.kind == 'spend' || t.kind == 'inc';
    return h + `<div class="row2"><div class="l" ${ed ? `data-a="editTx" data-i="${t.id}" style="cursor:pointer"` : ''}><strong>${title(t)}</strong><small>${sub(t)}</small></div>
    <b class="${t.amt > 0 ? 'pos' : t.amt < 0 ? 'neg' : ''}">${t.kind == 'move' ? $$(t.m) : $$(t.amt)}</b>${ed ? '' : `<button class="x" data-a="delTx" data-i="${t.id}" aria-label="Delete">✕</button>`}</div>`; }).join('')
    : '<div class="empty">Nothing here yet. Tap + to add your first transaction.</div>'}</section>`;
};

const planV = () => {
  const L = envs(), fx = sum(L, e => e.fixed || 0), pc = r2(sum(L, e => e.pct || 0));
  return `${head('Paycheck plan')}
  <div class="mini"><div><span>Filled first</span><b>${$$(fx)}</b></div><div><span>Then split</span><b class="${pc > 100 ? 'neg' : ''}">${pc}%</b></div></div>
  ${S.cats.map(c => `<section class="card"><div class="ch"><h2>${esc(c.name)}</h2><span class="cols"><i>Fixed $</i><i>Rest %</i></span></div>
  ${c.envs.map(e => `<div class="env"><div class="en">${esc(e.name)}</div>
  <input class="pl" type="number" step="0.01" min="0" inputmode="decimal" placeholder="0" value="${e.fixed || ''}" data-fx="${e.id}" aria-label="Fixed amount for ${esc(e.name)}">
  <input class="pl" type="number" step="0.1" min="0" inputmode="decimal" placeholder="0" value="${e.pct || ''}" data-pc="${e.id}" aria-label="Percent for ${esc(e.name)}"></div>`).join('')}</section>`).join('') || '<div class="empty">Add envelopes on the Budget page first.</div>'}
  <section class="card"><div class="ch"><h2>Try a paycheck</h2><input class="pl w" type="number" min="0" inputmode="decimal" value="${S.sample}" data-sample aria-label="Sample paycheck"></div>${pvH(S.sample, true)}</section>`;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const recV = () => `${head('Scheduled', '<button class="pr sm" data-a="addRec">New</button>')}${dueV()}
  <section class="card">${S.rec.length ? [...S.rec].sort((a, b) => a.next.localeCompare(b.next)).map(r => `<div class="row2 acct" data-a="editRec" data-i="${r.id}"><div class="l"><strong>${esc(r.name)}</strong><small>${r.kind == 'xfer' ? esc(hName(r.from) || '?') + ' to ' + esc(hName(r.to) || '?') + ' · ' : ''}${FQ[r.freq]}${r.wd != null ? ' on ' + DAYS[r.wd] : ''} · Next ${fd(r.next)}${r.auto ? ' · Auto' : ''}</small></div><b class="${r.kind == 'inc' ? 'pos' : ''}">${$$(r.amt)}</b></div>`).join('')
  : '<div class="empty">Add bills, paychecks and transfers that repeat.</div>'}</section>`;

const acctV = () => `${head('Accounts', '<button class="pr sm" data-a="addAcct">Add</button>')}
  <div class="hero"><span>Total across accounts</span><b>${$$(sum(S.accounts, bal))}</b></div>
  <section class="card">${S.accounts.map(a => `<div class="row2 acct" data-a="editAcct" data-i="${a.id}"><div class="l"><strong>${esc(a.name)}${a.id == S.def ? '<span class="pill">Default</span>' : ''}</strong></div><b>${$$(bal(a))}</b></div>`).join('')}</section>`;

const goalV = () => `${head('Goals', '<button class="pr sm" data-a="addGoal">New goal</button>')}
  <div class="hero"><span>Saved in goals</span><b>${$$(sum(S.goals, gbal))}</b></div>
  ${S.goals.map((g, i) => { const b = gbal(g), t = g.target > 0, p = t ? Math.min(100, Math.max(0, b) / g.target * 100) : 0;
    return `<section class="card cat goal" style="--c:${PAL[i % PAL.length][0]}"><div class="gtop"><strong>${esc(g.name)}</strong><button class="ed" data-a="editGoal" data-i="${g.id}">Edit</button></div>
    <div class="gbal">${$$(b)}</div>${t ? `<div class="bar"><u class="${b >= g.target ? 'done' : ''}" style="width:${p}%"></u></div><small class="gsub">of ${$$(g.target)}</small>${goalNeed(g, b)}` : ''}</section>`; }).join('')
  || '<div class="empty">Create a goal. It works like a savings account.</div>'}`;

const HELP = [
  ['Set up once', '<ol><li>Add your accounts with today\'s balances. The first one is your default.</li><li>Create envelopes for what you spend on.</li><li>Open Plan and decide how each paycheck should split.</li></ol>'],
  ['Every paycheck', '<ol><li>Tap + and set the type to Deposit, or use Add paycheck on Budget.</li><li>Enter the amount. The preview shows where every dollar goes.</li><li>Save. It lands in Transactions and your envelopes fill automatically.</li></ol>'],
  ['First of the month', 'Open Budget. If To assign shows money, tap Assign money, then Fill from my plan, and save. That\'s the whole setup. Unspent envelope money rolls over on its own.'],
  ['How the split works', 'Fixed amounts fill first, top to bottom. Whatever is left is divided by the percentages. Example: a $400 check with Rent fixed at $150, Groceries 50% and Fun 50% gives Rent $150, Groceries $125, Fun $125. If a check is too small for every fixed amount, the top ones fill first.'],
  ['Scheduled', 'Schedule anything that repeats: bills, paychecks, or transfers into your goals. For weekly items you pick the day of the week. Choose Post automatically and it adds itself on the date. Paychecks vary, so leave them on Ask me first and enter the amount when it comes due.'],
  ['Spending', 'Add a debit and pick its envelope. An envelope that goes orange is overspent, so move money into it from another envelope or from To assign.'],
  ['Transfers', 'Tap +, then choose Transfer to move money between accounts and goals. To shift money between envelopes, tap an envelope and choose Move money.'],
  ['Goals', 'A goal works like a savings account that never resets. Create one on the Goals page, then tap Edit to add money, take money out, or schedule a repeating deposit. A goal amount is optional.'],
  ['Customize', 'Tap Edit on a category, or tap any envelope, to rename, recolor, reorder, move or delete it. Deleting returns its money to To assign. Colors and dark mode live in Settings.'],
  ['Use it like an app', 'On iPhone, open the site in Safari, tap Share, then Add to Home Screen.']];
const helpV = () => `${head('Help', '<button class="gh sm" data-a="nav" data-v="settings">Back</button>')}${HELP.map(([q, a], i) => `<details class="card hp"${i == 0 ? ' open' : ''}><summary>${q}</summary><div>${a.startsWith('<') ? a : `<p>${a}</p>`}</div></details>`).join('')}`;

const setV = () => `${head('Settings')}
  <section class="card"><div class="ch"><h2>Appearance</h2></div>
  <div class="fs"><span>Mode</span><div class="seg b"><button class="${S.theme == 'light' ? 'on' : ''}" data-a="setTheme" data-v="light">Light</button><button class="${S.theme == 'dark' ? 'on' : ''}" data-a="setTheme" data-v="dark">Dark</button></div></div>
  <div class="fs"><span>Accent color</span><div class="sws">${ACCENTS.map(([h, n]) => `<button class="sw ${S.accent == h ? 'on' : ''}" style="background:${h}" data-a="setAcc" data-v="${h}" aria-label="${n}"></button>`).join('')}<label class="sw cu" aria-label="Custom color"><input type="color" value="${S.accent}" data-acc></label></div></div>
  <div class="fs" style="margin-bottom:12px"><span>Background</span><div class="seg b"><button class="${S.bgs == 'tint' ? 'on' : ''}" data-a="setBg" data-v="tint">Tinted</button><button class="${S.bgs == 'plain' ? 'on' : ''}" data-a="setBg" data-v="plain">Plain</button></div></div></section>
  <section class="card"><div class="row2 acct" data-a="nav" data-v="plan"><div class="l"><strong>Paycheck plan</strong></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="nav" data-v="help"><div class="l"><strong>Help and guide</strong></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="csv"><div class="l"><strong>Export transactions</strong></div><span class="mut">CSV</span></div>
  <div class="row2 acct" data-a="clearEnv"><div class="l"><strong class="neg">Remove all categories and envelopes</strong></div></div></section>
  <section class="card"><div class="row2"><div class="l"><strong>Signed in as</strong><small>${esc(user.email)}</small></div></div>
  <div class="row2 acct" data-a="out"><div class="l"><strong>Sign out</strong></div></div></section>`;

const pvH = (a, sp) => { const s = sp ? split(a) : [], left = r2(a - sum(s, x => x[1]));
  return `<div class="pv">${s.map(([i, x]) => `<div><span>${esc(envName(i))}</span><b>${$$(x)}</b></div>`).join('')}<div class="t"><span>To assign</span><b>${$$(left)}</b></div></div>`; };

const onboard = () => {
  const dots = `<div class="dots">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const body = [
    `<h3>Welcome. Add your accounts.</h3><p>Enter each account with its balance right now. Your first one becomes the default, so start with checking.</p>
     ${S.accounts.length ? `<ul class="tips">${S.accounts.map(a => `<li><b>${esc(a.name)}</b> · ${$$(a.start)}</li>`).join('')}</ul>` : ''}
     <button class="gh" data-a="addAcct">${S.accounts.length ? 'Add another account' : 'Add your first account'}</button>
     <div class="row"><button class="pr" data-a="next" ${S.accounts.length ? '' : 'disabled'}>Continue</button></div>`,
    `<h3>Set up your envelopes.</h3><p>Envelopes hold money for what you spend on. The starter set includes a suggested paycheck split you can change later.</p>
     ${S.cats.length ? `<ul class="tips">${S.cats.map(c => `<li><b>${esc(c.name)}</b>: ${c.envs.map(e => esc(e.name)).join(', ')}</li>`).join('')}</ul>` : '<button class="gh" data-a="starter">Use starter envelopes</button>'}
     <div class="row"><button class="gh" data-a="back">Back</button><button class="pr" data-a="next">Continue</button></div>`,
    `<h3>You're set.</h3><ul class="tips">
     <li>Tap + to add transactions. A paycheck splits across your envelopes using your plan.</li>
     <li>Money that isn't split waits in To assign until you place it.</li>
     <li>Bills, paychecks and transfers you schedule can post on their own.</li></ul>
     <div class="row"><button class="gh" data-a="finish" data-v="plan">Review my split</button><button class="pr" data-a="finish">Open my budget</button></div>`][step];
  return `<div class="ov ob"><div class="md">${dots}${body}</div></div>`;
};

const authV = () => { const up = mode == 'up'; return `<div class="auth"><form id="af" class="md"><div class="logo" style="padding:0">Tally</div>
  <h3>${up ? 'Create your account' : 'Welcome back'}</h3>
  <label>Email<input name="email" type="email" autocomplete="email" value="${esc(mail)}" required></label>
  <label>Password<input name="password" type="password" minlength="6" autocomplete="${up ? 'new-password' : 'current-password'}" required></label>
  ${up ? '<label>Confirm password<input name="again" type="password" minlength="6" autocomplete="new-password" required></label>' : ''}
  ${msg ? `<div class="${msg.startsWith('Check') ? '' : 'err'}">${esc(msg)}</div>` : ''}
  <button class="pr">${up ? 'Create account' : 'Sign in'}</button>
  <button type="button" class="gh" data-a="mode">${up ? 'I already have an account' : 'New here? Create an account'}</button></form></div>`; };

const NAV = [['budget', 'Budget', '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>'], ['txs', 'Transactions', '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ['goals', 'Goals', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>'],
  ['rec', 'Scheduled', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'], ['accts', 'Accounts', '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 11h18"/>'],
  ['plan', 'Plan', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', 1]];

function render() {
  const app = document.getElementById('app');
  const R = document.documentElement; R.dataset.theme = S?.theme || 'light'; R.dataset.bg = S?.bgs || 'tint'; R.style.setProperty('--accr', S?.accent || '#2457d6');
  if (user === 0) return app.innerHTML = '<div class="auth">Loading…</div>';
  if (!user || !S) return app.innerHTML = authV();
  const V = { budget: budgetV, txs: txV, plan: planV, rec: recV, goals: goalV, accts: acctV, help: helpV, settings: setV };
  const idx = ORD.indexOf(view), from = navPrev < 0 ? idx : navPrev;
  app.innerHTML = `<div class="shell"><nav style="--i:${from};--o:${idx < 0 ? 0 : 1}"><div class="logo">Tally</div>${NAV.map(([v, l, p, d]) => `<button data-a="nav" data-v="${v}" class="${view == v ? 'on' : ''}${d ? ' dk' : ''}">${ic(p)}<span>${l}</span></button>`).join('')}
  <span class="sp"></span><button class="dk${view == 'settings' || view == 'help' ? ' on' : ''}" data-a="nav" data-v="settings">${ic(COG)}<span>Settings</span></button></nav>
  <main class="${anim ? 'in' : ''}">${V[view]()}</main><button class="fab" data-a="addTx" aria-label="Add transaction"><b>+</b><em>Add transaction</em></button></div>
  ${S.done ? '' : onboard()}
  ${modal ? `<div class="ov${modal.sheet ? ' sh' : ''}" data-a="ovc">${modal.menu
    ? `<div class="md"><div class="grab"></div><h3>${modal.title}</h3>${modal.menu.map(([f, l]) => `<button class="mi" data-a="go" data-f="${f}">${l}</button>`).join('')}</div>`
    : `<form id="mf" class="md"><div class="grab"></div><h3>${modal.title}</h3>${modal.fields.map(fld).join('')}
    <div class="row">${modal.del ? '<button type="button" class="del" data-a="mdel">Delete</button>' : ''}<button type="button" class="gh" data-a="close">Cancel</button><button class="pr">Save</button></div></form>`}</div>` : ''}`;
  navPrev = idx; if (idx >= 0 && idx != from) requestAnimationFrame(() => requestAnimationFrame(() => $('nav')?.style.setProperty('--i', idx)));
  anim = 0; mdir = 0;
  document.body.style.overflow = modal || !S.done ? 'hidden' : ''; fitOv();
}

/* ---------- actions ---------- */
const form = (title, fields, fn, del, live) => { modal = { title, fields, fn, del, live, sheet: 1 }; render(); live?.($('#mf')); };
const alignWd = (s, wd) => { let d = s; for (let i = 0; i < 7 && dt(d).getDay() != wd; i++) d = addDays(d, 1); return d; };
const recForm = (r, fn, del) => { const h = holdO(), a0 = r.from || 'a:' + S.def; return form(r.id ? 'Edit scheduled' : 'New scheduled', [
  { n: 'kind', l: 'Type', t: 'seg', o: [['spend', 'Debit'], ['inc', 'Deposit'], ['xfer', 'Transfer']], v: r.kind || 'spend' },
  { n: 'name', l: 'Name', v: r.name }, { n: 'amt', l: 'Amount', t: 'amount', v: r.amt },
  { n: 'from', l: 'From', t: 'select', o: h, v: a0, c: 'k_xfer' }, { n: 'to', l: 'To', t: 'select', o: h, v: r.to || (h.find(x => x[0] != a0) || h[0])[0], c: 'k_xfer' },
  { n: 'acct', l: 'Account', t: 'select', o: accO(), v: r.acct || S.def, c: 'k_spend k_inc' }, { n: 'env', l: 'Envelope', t: 'select', o: envO(), v: r.env || '', c: 'k_spend' },
  { n: 'freq', l: 'Repeats', t: 'select', o: Object.entries(FQ), v: r.freq || 'm' },
  { n: 'wd', l: 'Day of the week', t: 'select', o: DAYS.map((x, i) => [i, x]), v: r.wd ?? dt(r.next || today()).getDay(), c: 'wk' },
  { n: 'next', l: 'Next date', t: 'date', v: r.next || today() },
  { n: 'auto', l: 'Post automatically', t: 'select', o: [['y', 'Yes'], ['n', 'Ask me first']], v: r.auto ? 'y' : 'n' }], fn, del,
  f => { const k = f.kind.value; f.querySelectorAll('[class*=k_]').forEach(x => x.hidden = !x.classList.contains('k_' + k)); f.querySelectorAll('.wk').forEach(x => x.hidden = f.freq.value == 'm'); }); };
const recOf = v => { const o = { kind: v.kind, name: v.name, amt: Math.abs(+v.amt), freq: v.freq, auto: v.auto == 'y', acct: v.acct, env: v.env || null, from: v.from, to: v.to, wd: null };
  if (v.freq == 'm') { o.next = v.next; o.dom = dt(v.next).getDate(); } else { o.wd = +v.wd; o.next = alignWd(v.next, o.wd); } return o; };
const addRecFn = v => { if (v.kind == 'xfer' && v.from == v.to) return alert('Pick two different places.'); S.rec.push({ id: rid(), ...recOf(v) }); };

const acts = {
  nav: d => { view = d.v; anim = 1; render(); scrollTo(0, 0); },
  setTheme: d => { S.theme = d.v; S.themeSet = 1; save(); render(); },
  setAcc: d => { S.accent = d.v; save(); render(); },
  setBg: d => { S.bgs = d.v; save(); render(); },
  clearEnv: () => { if (confirm('Remove every category and envelope? Their money returns to To assign.')) { S.cats = []; save(); render(); } },
  catUp: d => { mvIn(S.cats, S.cats.find(c => c.id == d.i), -1); modal = null; save(); render(); },
  catDown: d => { mvIn(S.cats, S.cats.find(c => c.id == d.i), 1); modal = null; save(); render(); },
  envUp: d => { const [c, e] = findEnv(d.i); mvIn(c.envs, e, -1); modal = null; save(); render(); },
  envDown: d => { const [c, e] = findEnv(d.i); mvIn(c.envs, e, 1); modal = null; save(); render(); },
  out: () => sb.auth.signOut(),
  close: () => { modal = null; render(); },
  ovc: (d, e) => { if (e.target.classList.contains('ov') && !e.target.classList.contains('ob')) acts.close(); },
  mdel: () => { if (confirm('Delete this? It can\'t be undone.')) { const f = modal.del; modal = null; f(); save(); render(); } },
  mo: d => { const [y, m] = month.split('-').map(Number), x = new Date(y, m - 1 + +d.n, 1);
    month = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); mdir = +d.n; render(); },
  pick: d => { sel = d.i; render(); },
  mode: () => { mode = mode == 'in' ? 'up' : 'in'; msg = ''; render(); },
  next: () => { step++; render(); }, back: () => { step--; render(); },
  starter: () => { S.cats = Object.entries(START).map(([n, e]) => ({ id: rid(), name: n, envs: e.map(([x, p]) => ({ id: rid(), name: x, fixed: 0, pct: p })) })); save(); render(); },
  finish: d => { S.done = true; if (d.v) view = d.v; save(); render(); },
  go: d => { modal = null; acts[d.f](); },
  csv: () => { const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const rows = [['Date', 'Account', 'Type', 'Envelope', 'Amount', 'Note'], ...S.tx.map(t => [t.date, acc(t.acct)?.name, t.kind, t.kind == 'move' ? mvName(t.from) + ' > ' + mvName(t.to) : envName(t.env), t.kind == 'move' ? t.m : t.amt, t.note])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'tally-transactions.csv'; a.click(); },

  addAcct: () => form('New account', [{ n: 'name', l: 'Name', v: S.accounts.length ? '' : 'E-Checking' }, { n: 'start', l: 'Current balance', t: 'amount', v: 0 }],
    v => { const a = { id: rid(), name: v.name, start: +v.start }; S.accounts.push(a); S.def ||= a.id; }),
  editAcct: d => { const a = acc(d.i); form('Edit account', [{ n: 'name', l: 'Name', v: a.name }, { n: 'start', l: 'Starting balance', t: 'number', v: a.start },
    { n: 'def', l: 'Default account', t: 'select', o: [['y', 'Yes'], ['n', 'No']], v: a.id == S.def ? 'y' : 'n' }],
    v => { a.name = v.name; a.start = +v.start; if (v.def == 'y') S.def = a.id; },
    S.accounts.length > 1 && (() => { S.accounts = S.accounts.filter(x => x.id != a.id); S.tx = S.tx.filter(t => t.acct != a.id); if (S.def == a.id) S.def = S.accounts[0].id; })); },
  addCat: () => form('New category', [{ n: 'name', l: 'Name' }, { n: 'color', l: 'Color', t: 'select', o: PAL, v: PAL[S.cats.length % PAL.length][0] }], v => S.cats.push({ id: rid(), name: v.name, color: v.color, envs: [] })),
  editCat: d => { const c = S.cats.find(c => c.id == d.i); form('Edit category', [{ n: 'name', l: 'Name', v: c.name }, { n: 'color', l: 'Color', t: 'select', o: PAL, v: cc(c, S.cats.indexOf(c)) },
    { t: 'html', h: `<div class="row mv"><button type="button" class="gh sm" data-a="catUp" data-i="${c.id}">Move up</button><button type="button" class="gh sm" data-a="catDown" data-i="${c.id}">Move down</button></div>` }],
    v => { c.name = v.name; c.color = v.color; }, () => S.cats = S.cats.filter(x => x != c)); },
  addGoal: () => form('New goal', [{ n: 'name', l: 'Name' }, { n: 'start', l: 'Starting balance', t: 'amount', v: 0, opt: 1 }, { n: 'target', l: 'Goal amount (optional)', t: 'number', opt: 1 }, { n: 'by', l: 'Goal date (optional)', t: 'date', opt: 1 }],
    v => S.goals.push({ id: rid(), name: v.name, target: Math.abs(+v.target) || 0, start: +v.start || 0, by: v.by || '' })),
  editGoal: d => { const g = S.goals.find(g => g.id == d.i); form('Edit goal', [{ n: 'name', l: 'Name', v: g.name },
    { t: 'html', h: `<div class="gact"><button type="button" class="gh" data-a="goalIn" data-i="${g.id}">Add money</button><button type="button" class="gh" data-a="goalOut" data-i="${g.id}">Take out</button><button type="button" class="gh" data-a="goalRec" data-i="${g.id}">Schedule deposit</button></div>` },
    { n: 'target', l: 'Goal amount (optional)', t: 'number', opt: 1, v: g.target || '' }, { n: 'by', l: 'Goal date (optional)', t: 'date', opt: 1, v: g.by || '' }],
    v => { g.name = v.name; g.target = Math.abs(+v.target) || 0; g.by = v.by || ''; },
    () => { const ts = S.tx.filter(t => t.goal == g.id).map(t => t.tid); S.tx = S.tx.filter(t => t.goal != g.id && !ts.includes(t.tid)); S.goals = S.goals.filter(x => x != g);
      S.rec = S.rec.filter(r => r.from != 'g:' + g.id && r.to != 'g:' + g.id); }); },
  goalIn: d => acts.addTx({ k: 'xfer', to: 'g:' + d.i }),
  goalOut: d => acts.addTx({ k: 'xfer', from: 'g:' + d.i }),
  goalRec: d => recForm({ kind: 'xfer', to: 'g:' + d.i, name: S.goals.find(g => g.id == d.i).name + ' deposit' }, addRecFn),
  addEnv: d => { const c = S.cats.find(c => c.id == d.i); form('New envelope', [{ n: 'name', l: 'Name' }], v => c.envs.push({ id: rid(), name: v.name, fixed: 0, pct: 0 })); },
  editEnv: d => { const [c, e] = findEnv(d.i); form('Edit envelope', [{ n: 'name', l: 'Name', v: e.name }, { n: 'cat', l: 'Category', t: 'select', o: S.cats.map(x => [x.id, x.name]), v: c.id },
    { t: 'html', h: `<div class="row mv"><button type="button" class="gh sm" data-a="envUp" data-i="${e.id}">Move up</button><button type="button" class="gh sm" data-a="envDown" data-i="${e.id}">Move down</button></div><button type="button" class="gh" data-a="moveEnv" data-i="${e.id}">Move money to another envelope</button>` }],
    v => { e.name = v.name; if (v.cat != c.id) { c.envs = c.envs.filter(x => x != e); S.cats.find(x => x.id == v.cat).envs.push(e); } },
    () => c.envs = c.envs.filter(x => x != e)); },

  pay: (o = {}) => acts.addTx({ ...o, note: o.note || 'Paycheck', k: 'inc' }),
  xfer: () => acts.addTx({ k: 'xfer' }),
  moveEnv: d => { const eo = [['', 'To assign'], ...envO().slice(1)]; form('Move money', [{ n: 'amt', l: 'Amount', t: 'amount' }, { n: 'ef', l: 'From', t: 'select', o: eo, v: d.i },
    { n: 'et', l: 'To', t: 'select', o: eo, v: envs().find(x => x.id != d.i)?.id || '' }, { n: 'date', l: 'Date', t: 'date', v: today() }],
    v => { if (v.ef != v.et) S.tx.push({ id: rid(), date: v.date, acct: S.def, kind: 'move', from: v.ef, to: v.et, m: r2(Math.abs(+v.amt)), amt: 0 }); }); },
  addTx: (o = {}) => { const has = envs().some(e => e.fixed > 0 || e.pct > 0), h = holdO(), fr = o.from || 'a:' + S.def, eo = [['', 'To assign'], ...envO().slice(1)]; form('Add transaction', [
    { n: 'k', l: 'Type', t: 'seg', o: [['spend', 'Debit'], ['inc', 'Deposit'], ['xfer', 'Transfer']], v: o.k || 'spend' },
    { n: 'amt', l: 'Amount', t: 'amount', v: o.amt },
    { n: 'env', l: 'Envelope', t: 'select', o: envO(), c: 'k_spend' },
    { n: 'acct', l: 'Account', t: 'select', o: accO(), v: o.acct || selA(), c: 'k_spend k_inc' },
    { n: 'from', l: 'From', t: 'select', o: h, v: fr, c: 'k_xfer' }, { n: 'to', l: 'To', t: 'select', o: h, v: o.to || (h.find(x => x[0] != fr) || h[0])[0], c: 'k_xfer' },
    { n: 'date', l: 'Date', t: 'date', v: o.date || today() }, { n: 'note', l: 'Note', opt: 1, v: o.note },
    { n: 'sp', l: 'Split with my plan', t: 'seg', o: [['y', 'Yes'], ['n', 'No']], v: has ? 'y' : 'n', c: 'k_inc' }, { t: 'html', h: '<div id="pv" class="k_inc"></div>' }],
    v => { const a = r2(Math.abs(+v.amt));
      if (v.k == 'inc') addInc(a, v.date, v.acct, v.note || 'Deposit', v.sp == 'y');
      else if (v.k == 'xfer') { if (v.from == v.to) alert('Pick two different places.'); else xfer2(v.from, v.to, a, v.date, v.note); }
      else S.tx.push({ id: rid(), date: v.date, acct: v.acct, kind: 'spend', env: v.env || null, amt: -a, note: v.note });
      o.after?.(); }, null,
    f => { const k = f.k.value, a = +f.amt.value || 0;
      f.querySelectorAll('[class*=k_]').forEach(x => x.hidden = !x.classList.contains('k_' + k));
      $('#pv').innerHTML = k == 'inc' && a > 0 ? pvH(a, f.sp.value == 'y') : ''; }); },
  editTx: d => { const t = S.tx.find(t => t.id == d.i), sp = t.kind == 'spend'; form(sp ? 'Edit expense' : 'Edit paycheck', [
    ...(sp ? [{ n: 'amt', l: 'Amount', t: 'amount', v: Math.abs(t.amt) }, { n: 'env', l: 'Envelope', t: 'select', o: envO(), v: t.env || '' }] : []),
    { n: 'acct', l: 'Account', t: 'select', o: accO(), v: t.acct }, { n: 'date', l: 'Date', t: 'date', v: t.date }, { n: 'note', l: 'Note', opt: 1, v: t.note }],
    v => { Object.assign(t, { date: v.date, acct: v.acct, note: v.note }); if (sp) { t.amt = -Math.abs(+v.amt); t.env = v.env || null; } },
    () => S.tx = S.tx.filter(x => x != t)); },
  delTx: d => { if (!confirm('Delete this transaction?')) return; const t = S.tx.find(t => t.id == d.i);
    S.tx = S.tx.filter(x => x.id != t.id && !(t.tid && x.tid == t.tid)); save(); render(); },
  assign: () => form('Assign money', [
    { t: 'html', h: '<div class="pv t2" id="rem"></div><button type="button" class="gh" data-a="fill">Fill from my plan</button>' },
    ...S.cats.flatMap(c => [{ t: 'html', h: `<h4>${esc(c.name)}</h4>` }, ...c.envs.map(e => ({ t: 'html', h: `<label class="ar"><span>${esc(e.name)}</span><input name="a_${e.id}" type="number" step="0.01" min="0" inputmode="decimal" placeholder="0.00"></label>` }))])],
    v => { for (const [k, x] of Object.entries(v)) if (k.startsWith('a_') && +x > 0) S.tx.push({ id: rid(), date: today(), acct: S.def, kind: 'move', from: '', to: k.slice(2), m: r2(+x), amt: 0 }); }, null,
    f => { const left = r2(toAssign() - sum([...f.querySelectorAll('[name^=a_]')], i => +i.value || 0)); $('#rem').innerHTML = `<span>Left to assign</span><b class="${left < 0 ? 'neg' : ''}">${$$(left)}</b>`; }),
  fill: () => { const m = Object.fromEntries(split(Math.max(0, toAssign())));
    document.querySelectorAll('#mf [name^=a_]').forEach(i => i.value = m[i.name.slice(2)] || ''); modal.live($('#mf')); },

  addRec: () => recForm({}, addRecFn),
  editRec: d => { const r = S.rec.find(r => r.id == d.i); recForm(r, v => Object.assign(r, recOf(v)), () => S.rec = S.rec.filter(x => x != r)); },
  postRec: d => { const r = S.rec.find(r => r.id == d.i);
    if (r.kind == 'inc') return acts.pay({ amt: r.amt, date: r.next, note: r.name, acct: r.acct, after: () => r.next = nxt(r) });
    doPost(r); r.next = nxt(r); save(); render(); },
  skip: d => { const r = S.rec.find(r => r.id == d.i); r.next = nxt(r); save(); render(); },
};

document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) acts[t.dataset.a]?.(t.dataset, e); });
document.addEventListener('input', e => { if (modal?.live && e.target.form) modal.live(e.target.form); });
document.addEventListener('change', e => { const d = e.target.dataset, v = Math.max(0, +e.target.value || 0);
  if (d.acc !== undefined) S.accent = e.target.value; else if (d.fx) findEnv(d.fx)[1].fixed = v; else if (d.pc) findEnv(d.pc)[1].pct = v; else if (d.sample !== undefined) S.sample = v; else return;
  save(); render(); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  if (e.target.id == 'mf') { const f = modal.fn; modal = null; f(v); save(); render(); }
  if (e.target.id == 'af') {
    const up = mode == 'up'; mail = v.email;
    if (up && v.password != v.again) { msg = "Passwords don't match."; return render(); }
    const { data, error } = await sb.auth[up ? 'signUp' : 'signInWithPassword']({ email: v.email, password: v.password });
    msg = error ? error.message : up && !data.session ? 'Check your email to confirm your account, then sign in.' : '';
    if (msg) { if (!error) mode = 'in'; render(); }
  }
});

/* ---------- sheets: fit the visible screen, swipe down to close ---------- */
function fitOv() {
  const v = window.visualViewport; if (!v) return;
  document.querySelectorAll('.ov').forEach(o => { o.style.top = v.offsetTop + 'px'; o.style.height = v.height + 'px'; o.style.bottom = 'auto'; });
}
visualViewport?.addEventListener('resize', fitOv); visualViewport?.addEventListener('scroll', fitOv);
let drag = null;
const small = () => !matchMedia('(min-width:721px)').matches;
document.addEventListener('touchstart', e => {
  const md = e.target.closest('.ov:not(.ob) .md'); if (!md || !modal || !small()) return;
  const y = e.touches[0].clientY;
  drag = { md, y0: y, dy: 0, t: Date.now(), on: false, ok: y - md.getBoundingClientRect().top < 80 || md.scrollTop <= 0 };
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!drag) return;
  const dy = e.touches[0].clientY - drag.y0;
  if (!drag.on) {
    if (dy < -6 || !drag.ok) { drag = null; return; }
    if (dy < 8) return;
    if (drag.md.scrollTop > 0 && dy > 0 && e.touches[0].clientY - drag.md.getBoundingClientRect().top >= 80) { drag = null; return; }
    drag.on = true; drag.md.style.animation = 'none'; drag.md.style.transition = 'none';
  }
  e.preventDefault();
  drag.dy = Math.max(0, dy); drag.md.style.transform = `translateY(${drag.dy}px)`;
  drag.md.parentElement.style.background = `rgba(10,16,24,${0.6 * (1 - Math.min(1, drag.dy / 420))})`;
}, { passive: false });
const endDrag = () => {
  if (!drag) return; const { md, dy, t, on } = drag; drag = null; if (!on) return;
  if (dy > 110 || dy / (Date.now() - t) > 0.6) { md.style.transition = 'transform .22s ease-out'; md.style.transform = 'translateY(100%)'; md.parentElement.style.transition = 'background .22s'; md.parentElement.style.background = 'transparent'; setTimeout(() => acts.close(), 200); }
  else { md.style.transition = 'transform .28s cubic-bezier(.2,.8,.2,1)'; md.style.transform = ''; md.parentElement.style.background = ''; }
};
document.addEventListener('touchend', endDrag); document.addEventListener('touchcancel', endDrag);
render();