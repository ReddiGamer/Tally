/* ---- 1. Paste your Supabase values here (Project Settings > API) ---- */
const SB_URL = 'https://pqjfkgvrbptvgmlrffqa.supabase.co';
const SB_KEY = 'sb_publishable_Awsivm9hkUO8F584YyAgEw_BBYPlD_f';
/* --------------------------------------------------------------------- */

if (!window.supabase) { document.getElementById('app').innerHTML = '<p style="padding:24px;font-family:sans-serif">Could not load the Supabase library. Check your internet connection and reload.</p>'; throw new Error('supabase-js failed to load'); }
const sb = supabase.createClient(SB_URL, SB_KEY);
const $$ = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const rid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const today = () => new Date().toISOString().slice(0, 10);

let user = 0, S, view = 'budget', sel, modal, step = 0, msg = '', mode = 'in', mail = '', month = today().slice(0, 7);

const blank = () => ({ done: false, def: null, accounts: [], cats: [], tx: [],
  theme: matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light' });
const START = { Housing: ['Rent', 'Utilities', 'Internet'], Food: ['Groceries', 'Dining Out'],
  Transportation: ['Gas', 'Car Insurance'], Lifestyle: ['Subscriptions', 'Fun Money', 'Clothing'],
  Savings: ['Emergency Fund', 'Goals'] };

/* ---------- data ---------- */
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
    S = data?.data || blank();
  }
  render();
}

/* ---------- helpers ---------- */
const acc = i => S.accounts.find(a => a.id == i);
const envs = () => S.cats.flatMap(c => c.envs.map(e => ({ ...e, cat: c.name })));
const findEnv = i => { for (const c of S.cats) { const e = c.envs.find(e => e.id == i); if (e) return [c, e]; } };
const envName = i => findEnv(i)?.[1].name || 'Unassigned';
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const bal = a => a.start + sum(S.tx.filter(t => t.acct == a.id), t => t.amt);
const inMo = t => t.date.startsWith(month);
const spent = e => -sum(S.tx.filter(t => t.env == e.id && t.kind == 'spend' && inMo(t)), t => t.amt);
const moved = e => sum(S.tx.filter(t => t.kind == 'move' && inMo(t)), t => (t.to == e.id ? t.m : 0) - (t.from == e.id ? t.m : 0));
const income = () => sum(S.tx.filter(t => t.kind == 'inc' && inMo(t)), t => t.amt);
const accO = () => S.accounts.map(a => [a.id, a.name]);
const envO = () => [['', 'Unassigned'], ...envs().map(e => [e.id, e.cat + ' / ' + e.name])];

/* ---------- views ---------- */
const fld = f => `<label>${f.l}${f.t == 'select'
  ? `<select name="${f.n}">${f.o.map(([v, l]) => `<option value="${esc(v)}"${v == f.v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
  : `<input name="${f.n}" type="${f.t || 'text'}" value="${esc(f.v)}" ${f.t == 'number' ? 'step="0.01"' : ''} ${f.opt ? '' : 'required'}>`}</label>`;

const budgetV = () => {
  const pl = sum(S.cats, c => sum(c.envs, e => e.planned)), inc = income(), left = inc - pl;
  const label = new Date(month + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' });
  return `<header class="top"><h1>Budget</h1><div class="mo"><button data-a="mo" data-n="-1" aria-label="Previous month">‹</button>${label}<button data-a="mo" data-n="1" aria-label="Next month">›</button></div></header>
  <div class="sum"><div><span>Income</span><b>${$$(inc)}</b></div><div><span>Planned</span><b>${$$(pl)}</b></div><div class="last"><span>Left to budget</span><b>${$$(left)}</b></div></div>
  ${S.cats.map(c => `<section class="card"><div class="ch"><h2 data-a="editCat" data-i="${c.id}">${esc(c.name)}</h2><span class="cols"><i>Planned</i><i>Available</i></span></div>
  ${c.envs.map(e => { const sp = spent(e), fund = e.planned + moved(e), av = fund - sp, p = fund > 0 ? Math.min(100, sp / fund * 100) : sp > 0 ? 100 : 0;
    return `<div class="env"><div class="en" data-a="editEnv" data-i="${e.id}">${esc(e.name)}<div class="bar"><u class="${av < 0 ? 'over' : ''}" style="width:${p}%"></u></div></div>
    <input class="pl" type="number" step="0.01" min="0" value="${e.planned}" data-pl="${e.id}" aria-label="Planned for ${esc(e.name)}"><b class="${av < 0 ? 'neg' : ''}">${$$(av)}</b></div>`; }).join('')}
  <button class="add" data-a="addEnv" data-i="${c.id}">+ Envelope</button></section>`).join('')}
  <button class="add big" data-a="addCat">+ Category</button>`;
};

const txV = () => {
  sel = acc(sel) ? sel : S.def;
  const rows = S.tx.filter(t => t.acct == sel).sort((a, b) => b.date.localeCompare(a.date));
  const title = t => t.kind == 'move' ? `${esc(envName(t.from))} to ${esc(envName(t.to))}` : esc(t.note || (t.kind == 'inc' ? 'Income' : envName(t.env)));
  const sub = t => t.date + (t.kind == 'move' ? ' · Envelope transfer' : t.kind == 'spend' ? ' · ' + esc(envName(t.env)) : '');
  return `<header class="top"><h1>Transactions</h1><div class="acts"><button class="gh" data-a="xfer">Transfer</button><button class="gh" data-a="move">Move envelope money</button><button class="pr" data-a="addTx">New transaction</button></div></header>
  <div class="chips">${S.accounts.map(a => `<button data-a="pick" data-i="${a.id}" class="${a.id == sel ? 'on' : ''}">${esc(a.name)}</button>`).join('')}</div>
  <section class="card">${rows.length ? rows.map(t => `<div class="row2"><div class="l" ${t.kind == 'spend' || t.kind == 'inc' ? `data-a="editTx" data-i="${t.id}" style="cursor:pointer"` : ''}><strong>${title(t)}</strong><small>${sub(t)}</small></div>
  <b class="${t.amt > 0 ? 'pos' : t.amt < 0 ? 'neg' : ''}">${t.kind == 'move' ? $$(t.m) : $$(t.amt)}</b><button class="x" data-a="delTx" data-i="${t.id}" aria-label="Delete">✕</button></div>`).join('')
    : '<div class="empty">No transactions in this account yet.</div>'}</section>`;
};

const acctV = () => `<header class="top"><h1>Accounts</h1><div class="acts"><button class="gh" data-a="xfer">Transfer</button><button class="pr" data-a="addAcct">Add account</button></div></header>
  <div class="sum" style="grid-template-columns:1fr"><div class="last"><span>Total across accounts</span><b>${$$(sum(S.accounts, bal))}</b></div></div>
  <section class="card">${S.accounts.map(a => `<div class="row2 acct" data-a="editAcct" data-i="${a.id}"><div class="l"><strong>${esc(a.name)}${a.id == S.def ? '<span class="pill">Default</span>' : ''}</strong></div><b>${$$(bal(a))}</b></div>`).join('')}</section>`;

const onboard = () => {
  const dots = `<div class="dots">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  const body = [
    `<h3>Welcome. Add your accounts.</h3><p>Enter each account with its balance right now. Your first one becomes the default for new transactions, so start with your checking account.</p>
     ${S.accounts.length ? `<ul class="tips">${S.accounts.map(a => `<li><b>${esc(a.name)}</b> · ${$$(a.start)}</li>`).join('')}</ul>` : ''}
     <button class="gh" data-a="addAcct">${S.accounts.length ? 'Add another account' : 'Add your first account'}</button>
     <div class="row"><button class="pr" data-a="next" ${S.accounts.length ? '' : 'disabled'}>Continue</button></div>`,
    `<h3>Set up your envelopes.</h3><p>Envelopes hold the money you plan to spend, grouped into categories. Start with a common set, or build your own later.</p>
     ${S.cats.length ? `<ul class="tips">${S.cats.map(c => `<li><b>${esc(c.name)}</b>: ${c.envs.map(e => esc(e.name)).join(', ')}</li>`).join('')}</ul>` : ''}
     ${S.cats.length ? '' : '<button class="gh" data-a="starter">Use starter envelopes</button>'}
     <div class="row"><button class="gh" data-a="back">Back</button><button class="pr" data-a="next">Continue</button></div>`,
    `<h3>You're ready.</h3><ul class="tips">
     <li>Add your paycheck as income, then give every dollar a planned amount until Left to budget hits zero.</li>
     <li>Log spending under Transactions. It comes out of your default account and the envelope you pick.</li>
     <li>Use Transfer to move money between accounts and Move envelope money to shift your plan.</li></ul>
     <div class="row"><button class="gh" data-a="income">Add income</button><button class="pr" data-a="finish">Open my budget</button></div>`][step];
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

function render() {
  const app = document.getElementById('app');
  document.documentElement.dataset.theme = S?.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  if (user === 0) return app.innerHTML = '<div class="auth">Loading…</div>';
  if (!user || !S) return app.innerHTML = authV();
  const nav = [['budget', 'Budget'], ['txs', 'Transactions'], ['accts', 'Accounts']];
  app.innerHTML = `<div class="shell"><nav><div class="logo">Tally</div>${nav.map(([v, l]) => `<button data-a="nav" data-v="${v}" class="${view == v ? 'on' : ''}">${l}</button>`).join('')}
  <span class="sp"></span><button data-a="theme">${S.theme == 'dark' ? 'Light' : 'Dark'} mode</button><button data-a="out">Sign out</button></nav>
  <main>${{ budget: budgetV, txs: txV, accts: acctV }[view]()}</main></div>
  ${S.done ? '' : onboard()}
  ${modal ? `<div class="ov"><form id="mf" class="md"><h3>${modal.title}</h3>${modal.fields.map(fld).join('')}
  <div class="row">${modal.del ? '<button type="button" class="del" data-a="mdel">Delete</button>' : ''}<button type="button" class="gh" data-a="close">Cancel</button><button class="pr">Save</button></div></form></div>` : ''}`;
}

/* ---------- actions ---------- */
const form = (title, fields, fn, del) => { modal = { title, fields, fn, del }; render(); };
const sorted = a => a;

const acts = {
  nav: d => { view = d.v; render(); },
  theme: () => { S.theme = S.theme == 'dark' ? 'light' : 'dark'; save(); render(); },
  out: () => sb.auth.signOut(),
  close: () => { modal = null; render(); },
  mdel: () => { if (confirm('Delete this? It can\'t be undone.')) { const f = modal.del; modal = null; f(); save(); render(); } },
  mo: d => { const [y, m] = month.split('-').map(Number), x = new Date(y, m - 1 + +d.n, 1);
    month = x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'); render(); },
  pick: d => { sel = d.i; render(); },
  mode: () => { mode = mode == 'in' ? 'up' : 'in'; msg = ''; render(); },
  editTx: d => { const t = S.tx.find(t => t.id == d.i); form('Edit transaction', [
    { n: 'amt', l: 'Amount', t: 'number', v: Math.abs(t.amt) }, { n: 'date', l: 'Date', t: 'date', v: t.date },
    { n: 'acct', l: 'Account', t: 'select', o: accO(), v: t.acct },
    ...(t.kind == 'spend' ? [{ n: 'env', l: 'Envelope', t: 'select', o: envO(), v: t.env || '' }] : []),
    { n: 'note', l: 'Note', opt: 1, v: t.note }],
    v => { const a = Math.abs(+v.amt); Object.assign(t, { date: v.date, acct: v.acct, note: v.note, amt: t.kind == 'inc' ? a : -a }); if (t.kind == 'spend') t.env = v.env || null; },
    () => S.tx = S.tx.filter(x => x != t)); },
  next: () => { step++; render(); }, back: () => { step--; render(); },
  starter: () => { S.cats = Object.entries(START).map(([n, e]) => ({ id: rid(), name: n, envs: e.map(x => ({ id: rid(), name: x, planned: 0 })) })); save(); render(); },
  finish: () => { S.done = true; save(); render(); },
  income: () => acts.addTx({ k: 'inc' }),

  addAcct: () => form('New account', [{ n: 'name', l: 'Name', v: S.accounts.length ? '' : 'E-Checking' }, { n: 'start', l: 'Current balance', t: 'number', v: 0 }],
    v => { const a = { id: rid(), name: v.name, start: +v.start }; S.accounts.push(a); S.def ||= a.id; }),
  editAcct: d => { const a = acc(d.i); form('Edit account', [{ n: 'name', l: 'Name', v: a.name }, { n: 'start', l: 'Starting balance', t: 'number', v: a.start },
    { n: 'def', l: 'Default account', t: 'select', o: [['y', 'Yes'], ['n', 'No']], v: a.id == S.def ? 'y' : 'n' }],
    v => { a.name = v.name; a.start = +v.start; if (v.def == 'y') S.def = a.id; },
    S.accounts.length > 1 && (() => { S.accounts = S.accounts.filter(x => x.id != a.id); S.tx = S.tx.filter(t => t.acct != a.id); if (S.def == a.id) S.def = S.accounts[0].id; })); },
  addCat: () => form('New category', [{ n: 'name', l: 'Name' }], v => S.cats.push({ id: rid(), name: v.name, envs: [] })),
  editCat: d => { const c = S.cats.find(c => c.id == d.i); form('Edit category', [{ n: 'name', l: 'Name', v: c.name }], v => c.name = v.name, () => S.cats = S.cats.filter(x => x != c)); },
  addEnv: d => { const c = S.cats.find(c => c.id == d.i); form('New envelope', [{ n: 'name', l: 'Name' }, { n: 'pl', l: 'Planned amount', t: 'number', v: 0 }], v => c.envs.push({ id: rid(), name: v.name, planned: +v.pl })); },
  editEnv: d => { const [c, e] = findEnv(d.i); form('Edit envelope', [{ n: 'name', l: 'Name', v: e.name }, { n: 'pl', l: 'Planned amount', t: 'number', v: e.planned }],
    v => { e.name = v.name; e.planned = +v.pl; }, () => c.envs = c.envs.filter(x => x != e)); },

  addTx: (d = {}) => form(d.k == 'inc' ? 'New income' : 'New transaction', [
    { n: 'k', l: 'Type', t: 'select', o: [['spend', 'Expense'], ['inc', 'Income']], v: d.k },
    { n: 'amt', l: 'Amount', t: 'number' }, { n: 'date', l: 'Date', t: 'date', v: today() },
    { n: 'acct', l: 'Account', t: 'select', o: accO(), v: sel || S.def },
    { n: 'env', l: 'Envelope (expenses)', t: 'select', o: envO() }, { n: 'note', l: 'Note', opt: 1 }],
    v => { const a = Math.abs(+v.amt); S.tx.push({ id: rid(), date: v.date, acct: v.acct, kind: v.k, env: v.k == 'spend' ? v.env : null, amt: v.k == 'inc' ? a : -a, note: v.note }); }),
  xfer: () => S.accounts.length < 2 ? alert('Add a second account first.') : form('Transfer between accounts', [
    { n: 'from', l: 'From', t: 'select', o: accO(), v: sel || S.def },
    { n: 'to', l: 'To', t: 'select', o: accO(), v: S.accounts.find(a => a.id != (sel || S.def))?.id },
    { n: 'amt', l: 'Amount', t: 'number' }, { n: 'date', l: 'Date', t: 'date', v: today() }],
    v => { if (v.from == v.to) return; const a = Math.abs(+v.amt), t = rid();
      S.tx.push({ id: rid(), tid: t, date: v.date, acct: v.from, kind: 'xfer', amt: -a, note: 'Transfer to ' + acc(v.to).name },
        { id: rid(), tid: t, date: v.date, acct: v.to, kind: 'xfer', amt: a, note: 'Transfer from ' + acc(v.from).name }); }),
  move: () => envs().length < 2 ? alert('Add at least two envelopes first.') : form('Move envelope money', [
    { n: 'from', l: 'From', t: 'select', o: envO().slice(1) }, { n: 'to', l: 'To', t: 'select', o: envO().slice(1), v: envs()[1].id },
    { n: 'amt', l: 'Amount', t: 'number' }, { n: 'date', l: 'Date', t: 'date', v: today() }],
    v => { if (v.from != v.to) S.tx.push({ id: rid(), date: v.date, acct: S.def, kind: 'move', from: v.from, to: v.to, m: Math.abs(+v.amt), amt: 0 }); }),
  delTx: d => { if (!confirm('Delete this transaction?')) return; const t = S.tx.find(t => t.id == d.i);
    S.tx = S.tx.filter(x => x.id != t.id && !(t.tid && x.tid == t.tid)); save(); render(); },
};

document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) acts[t.dataset.a]?.(t.dataset); });

document.addEventListener('change', e => { const i = e.target.dataset.pl; if (!i) return;
  findEnv(i)[1].planned = Math.max(0, +e.target.value || 0); save(); render(); });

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

render();