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
const PENCIL = '<path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>';
const GRIP = k => `<span class="grip" data-a="noop" data-drag="${k}" aria-label="Drag to reorder">${ic('<path d="M5 7h14M5 12h14M5 17h14"/>')}</span>`;
const mval = v => v === '' || v == null || !+v ? '' : (+v).toFixed(2);
const fmtC = v => { const neg = /^-/.test(v), d = String(v).replace(/\D/g, '').replace(/^0+(?=\d)/, ''); if (!d) return neg ? '-' : ''; const p = d.padStart(3, '0'); return (neg ? '-' : '') + p.slice(0, -2) + '.' + p.slice(-2); };
const segPrev = {};
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="15" style="fill:var(--acc)"/><g style="stroke:var(--on)" stroke-width="5.5" stroke-linecap="round" fill="none"><path d="M18 16v32M28 16v32M38 16v32M48 16v32"/><path d="M10 43L54 21"/></g></svg>';
const mvTx = (from, to, m) => ({ id: rid(), date: today(), acct: S.def, kind: 'move', from, to, m, amt: 0 });
const tnF = h => ({ n: 'tname', l: 'Name for incoming transfers', opt: 1, v: h?.tname || '', at: 'placeholder="e.g. Money Market Transfer" autocomplete="off"' });
const pendN = id => S.tx.filter(t => t.todo && (t.acct == id || t.goal == id)).length;
const intFields = h => [{ n: 'iron', l: 'Earns interest', t: 'toggle', v: h?.int?.on }, { n: 'apy', l: 'Interest rate (APY %)', t: 'number', opt: 1, v: h?.int?.apy || '', c: 'ip' }];
const intLive = f => f.querySelectorAll('.ip').forEach(x => x.hidden = !f.iron.checked);
const intSave = (h, v) => { const on = v.iron == 'y', cur = today().slice(0, 7); h.int = { on, apy: Math.max(0, +v.apy || 0), next: on && !h.int?.on ? cur : (h.int?.next || cur) }; };
const nm = ym => { const [y, m] = ym.split('-').map(Number), d = new Date(y, m, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const relOf = d => nm(d.slice(0, 7)) + '-01';
const heldTx = () => S.tx.filter(t => t.hold && t.rel > today());
const FIT = '.ev b,.ev small,.trow .c-amt,.trow .c-bal,.mini b,.pv b,.row2>b,.hero b,.gbal';
function fitAll() { document.querySelectorAll(FIT).forEach(el => { el.style.fontSize = ''; let z = parseFloat(getComputedStyle(el).fontSize); while (el.scrollWidth > el.clientWidth + 1 && z > 9) { z -= 0.5; el.style.fontSize = z + 'px'; } }); }
addEventListener('resize', fitAll); document.fonts?.ready.then(() => { fitAll(); syncTt(); });
const cc = (c, i) => c.color || PAL[i % PAL.length][0];
const mvIn = (a, x, d) => { const i = a.indexOf(x), j = i + d; if (j < 0 || j >= a.length) return; a.splice(i, 1); a.splice(j, 0, x); };
const START = { Housing: [['Rent', 25], ['Utilities', 5], ['Internet', 2]], Food: [['Groceries', 15], ['Dining Out', 5]],
  Transportation: [['Gas', 8], ['Car Insurance', 5]], Lifestyle: [['Subscriptions', 3], ['Fun Money', 7], ['Clothing', 3]],
  Savings: [['Emergency Fund', 12], ['Goals', 10]] };

let user = 0, S, view = 'budget', sel, modal, step = 0, msg = '', mode = 'in', mail = '', anim = 0, mdir = 0, navPrev = -1, editMode = false, month = today().slice(0, 7);
const blank = () => ({ done: false, def: null, accounts: [], cats: [], tx: [], rec: [], goals: [], cols: {}, charity: [], sample: 500,
  theme: 'light', themeSet: 1, accent: '#2457d6', bgs: 'tint' });

/* ---------- storage ---------- */
let timer, dirty = false, saving = false, rowExists = false, recovery = false, lastPull = 0;
const save = () => { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 400); };
async function flush() {
  if (!dirty || !S || !user) return;
  if (saving) { timer = setTimeout(flush, 300); return; }
  saving = true; dirty = false;
  const base = S._rev, next = (base || 0) + 1, payload = { ...S, _rev: next };
  let r;
  if (!rowExists) r = await sb.from('budgets').insert({ user_id: user.id, data: payload }).select('user_id');
  else { let q = sb.from('budgets').update({ data: payload }).eq('user_id', user.id); q = base === undefined ? q.is('data->>_rev', null) : q.eq('data->>_rev', String(base)); r = await q.select('user_id'); }
  saving = false;
  if (r.error && r.error.code != '23505') { dirty = true; alert('Could not save: ' + r.error.message); return; }
  if (r.error || !r.data?.length) return conflictAsk();
  S._rev = next; rowExists = true;
}
function conflictAsk() { dirty = false; modal = { title: 'Changed on another device', sheet: 1, menu: [['reloadRemote', 'Load the latest (drops my last change)'], ['forceSave', 'Keep mine and overwrite']] }; render(); }
async function pull(force) {
  if (!user || !S) return;
  const { data } = await sb.from('budgets').select('data').eq('user_id', user.id).maybeSingle(); if (!data) return;
  if (force || (data.data._rev || 0) > (S._rev || 0)) { S = data.data; rowExists = true; normalize(); render(); }
}
function normalize() {
  if (!S.guide) S.guide = S.done ? { open: false, at: 0, st: {}, off: true } : { open: true, at: 0, st: {}, off: false };
  S.done = true;
  S.rec ||= []; S.sample ||= 500; S.accent ||= '#2457d6'; S.bgs ||= 'tint';
  if (!S.themeSet) { S.theme = 'light'; S.themeSet = 1; save(); }
  S.goals ||= []; S.cols ||= {}; S.charity ||= [];
  for (const c of S.cats) for (const e of c.envs.filter(e => e.target > 0)) S.goals.push({ id: rid(), name: e.name, target: e.target, by: e.by || '', start: 0 });
  S.cats.forEach(c => c.envs = c.envs.filter(e => !(e.target > 0))); S.cats = S.cats.filter(c => c.name != 'Goals' || c.envs.length);
  runRec();
}
function restoreFile(inp) {
  const f = inp.files[0]; if (!f) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!Array.isArray(d.accounts) || !Array.isArray(d.cats) || !Array.isArray(d.tx)) throw 0;
      if (!confirm('Replace everything in Tally with this backup? Your current data will be overwritten.')) return;
      const rev = S._rev; S = d; S._rev = rev; normalize(); save(); render(); } catch { alert('That file is not a Tally backup.'); } inp.value = ''; };
  r.readAsText(f);
}

sb.auth.onAuthStateChange((ev, s) => {
  if (ev === 'PASSWORD_RECOVERY') { recovery = true; if (S) render(); }
  const u = s?.user || null;
  if (user !== 0 && u?.id === user?.id) return;
  setTimeout(() => load(u), 0);
});
async function load(u) {
  user = u; S = null;
  if (u) {
    const { data, error } = await sb.from('budgets').select('data').eq('user_id', u.id).maybeSingle();
    if (error) { msg = 'Could not load your budget: ' + error.message + ' (Did you run schema.sql in Supabase?)'; await sb.auth.signOut(); return; }
    rowExists = !!data; S = data?.data || blank(); normalize();
  }
  render();
}
let dayKey = today();
document.addEventListener('visibilitychange', () => {
  if (!S) return;
  if (document.hidden) { if (dirty) { clearTimeout(timer); flush(); } return; }
  const ch = runRec(); if (ch || dayKey !== today()) { dayKey = today(); render(); }
  if (!dirty && !saving && !modal && !dg && Date.now() - lastPull > 4000) { lastPull = Date.now(); pull(); }
});
addEventListener('focus', () => { if (S && !dirty && !saving && !modal && !dg && Date.now() - lastPull > 4000) { lastPull = Date.now(); pull(); } });

/* ---------- budget math ---------- */
const acc = i => S.accounts.find(a => a.id == i);
const envs = () => S.cats.flatMap(c => c.envs.map(e => ({ ...e, cat: c.name })));
const findEnv = i => { for (const c of S.cats) { const e = c.envs.find(e => e.id == i); if (e) return [c, e]; } };
const envName = i => findEnv(i)?.[1].name || 'Unassigned';
const mvName = i => i ? envName(i) : 'To assign';
const bal = a => a.start + sum(S.tx.filter(t => t.acct == a.id), t => t.amt);
const budg = a => a.bud === false ? 0 : r2(bal(a) - (a.keep || 0));
const gbal = g => r2(g.start + sum(S.tx.filter(t => t.goal == g.id), t => t.amt));
const holdO = () => [...S.accounts.map(a => ['a:' + a.id, a.name]), ...S.goals.map(g => ['g:' + g.id, 'Goal: ' + g.name])];
const hName = h => h?.[0] == 'a' ? acc(h.slice(2))?.name : S.goals.find(g => g.id == h?.slice(2))?.name;
const holder = t => t.acct ? acc(t.acct)?.name : S.goals.find(g => g.id == t.goal)?.name;
const hT = h => (h[0] == 'a' ? acc(h.slice(2)) : S.goals.find(g => g.id == h.slice(2)))?.tname || '';
const xfer2 = (from, to, a, d, note, env, flags) => { const t = rid(), label = note || hT(to), mk = (h, amt, n) => ({ id: rid(), tid: t, date: d, kind: 'xfer', [h[0] == 'a' ? 'acct' : 'goal']: h.slice(2), amt, note: label || n, ...(flags || {}) });
  const o = mk(from, -a, 'Transfer to ' + hName(to)); if (env && from[0] == 'a' && (to[0] == 'g' || acc(to.slice(2))?.bud === false)) o.env = env;
  S.tx.push(o, mk(to, a, 'Transfer from ' + hName(from))); };
const inMo = t => t.date.startsWith(month), upTo = t => t.date.slice(0, 7) <= month, all = () => true;
const fl = (e, p) => { let f = 0, s = 0;
  for (const t of S.tx) { if (!p(t)) continue;
    if (t.kind == 'inc') f += sum((t.alloc || []).filter(a => a[0] == e.id), a => a[1]);
    else if (t.kind == 'move') f += (t.to == e.id ? t.m : 0) - (t.from == e.id ? t.m : 0);
    else if ((t.kind == 'spend' || t.kind == 'xfer') && t.env == e.id && acc(t.acct)?.bud !== false) s -= t.amt; }
  return [f, s]; };
const balP = e => e.roll === false ? (t => t.date.slice(0, 7) >= today().slice(0, 7)) : all;
const eb = e => { const [f, s] = fl(e, balP(e)); return r2(f - s); };
const toAssign = () => r2(sum(S.accounts, budg) - sum(envs(), eb) - sum(heldTx(), t => t.hold));
function split(a) {
  const m = new Map(), L = envs(); let left = a;
  for (const e of L) if (e.fixed > 0 && left > 0) { const x = r2(Math.min(left, e.fixed)); m.set(e.id, x); left = r2(left - x); }
  const tp = sum(L, e => e.pct || 0);
  if (tp > 0) for (const e of L) if (e.pct > 0) { const x = Math.floor(left * e.pct / Math.max(tp, 100) * 100) / 100; m.set(e.id, r2((m.get(e.id) || 0) + x)); }
  return [...m].filter(([, x]) => x > 0);
}
function plan(a, from) {
  const ch = [], got = new Map(); let left = a;
  for (const c of S.charity || []) { const x = r2(Math.min(left, (c.fixed || 0) + a * (c.pct || 0) / 100)); if (x > 0) { ch.push([c, x]); left = r2(left - x); } }
  const D = [...S.accounts.filter(x => x.id != from).map(o => ({ k: 'a:' + o.id, o })), ...S.goals.map(o => ({ k: 'g:' + o.id, o })), ...envs().map(o => ({ k: 'e:' + o.id, o }))];
  for (const d of D) if (d.o.fixed > 0 && left > 0) { const x = r2(Math.min(left, d.o.fixed)); got.set(d.k, x); left = r2(left - x); }
  const tp = sum(D, d => d.o.pct || 0), base = left;
  if (tp > 0) for (const d of D) if (d.o.pct > 0) { const x = Math.floor(base * d.o.pct / Math.max(tp, 100) * 100) / 100; got.set(d.k, r2((got.get(d.k) || 0) + x)); }
  const rows = [...got].filter(([, x]) => x > 0), mv = rows.filter(([k]) => k[0] != 'e'), en = rows.filter(([k]) => k[0] == 'e').map(([k, x]) => [k.slice(2), x]);
  return { ch, mv, en, left: r2(a - sum(ch, x => x[1]) - sum(mv, x => x[1]) - sum(en, x => x[1])) };
}
const addInc = (a, d, acct, note, sp, env, hold) => {
  const bud = acc(acct)?.bud !== false, p = sp && bud && !env ? plan(a, acct) : null, n0 = S.tx.length, gid = rid(), bk = S.bankRemind !== false ? { todo: 1 } : {};
  const rel = relOf(d), hd = bud && !env && (hold ?? !!S.ahead) && rel > today(), out = p ? sum(p.ch, x => x[1]) + sum(p.mv, x => x[1]) : 0;
  S.tx.push({ id: rid(), date: d, acct, kind: 'inc', amt: a, note, env: env || null, alloc: !bud ? [] : env ? [[env, a]] : p && !hd ? p.en : [], ...(hd ? { hold: r2(a - out), rel, plan: p ? p.en : [] } : {}) });
  if (p) { p.ch.forEach(([c, x]) => S.tx.push({ id: rid(), date: d, acct, kind: 'spend', env: null, amt: -x, note: c.name || 'Charity', char: 1, ...bk })); p.mv.forEach(([h, x]) => xfer2('a:' + acct, h, x, d, null, null, bk)); }
  if (S.tx.length > n0 + 1) S.tx.slice(n0).forEach(t => t.gid = gid);
};
function intFor(h, ym) {
  const isA = S.accounts.includes(h), mine = t => isA ? t.acct == h.id : t.goal == h.id, [y, m] = ym.split('-').map(Number), days = new Date(y, m, 0).getDate(), first = ym + '-01', last = ym + '-' + String(days).padStart(2, '0');
  let b = h.start + sum(S.tx.filter(t => mine(t) && t.date < first), t => t.amt), tot = 0;
  const inM = S.tx.filter(t => mine(t) && t.date >= first && t.date <= last), dr = Math.pow(1 + h.int.apy / 100, 1 / 365) - 1;
  for (let d = 1; d <= days; d++) { const ds = ym + '-' + String(d).padStart(2, '0'); b += sum(inM.filter(t => t.date == ds), t => t.amt); tot += Math.max(0, b) * dr; }
  return r2(tot);
}
function runAuto() { if (!S.autoAssign) return 0; let ch = 0; const cur = today().slice(0, 7);
  for (const t of S.tx.slice()) if (t.hold && t.plan?.length && !t.man && !t.auto && t.rel <= today() && t.rel.slice(0, 7) == cur) {
    t.plan.forEach(([id, x]) => { if (findEnv(id) && x > 0) S.tx.push({ ...mvTx('', id, x), date: t.rel, src: t.id }); }); t.auto = 1; ch = 1; }
  return ch; }
function runInt() { let ch = 0; const cur = today().slice(0, 7);
  for (const h of [...S.accounts, ...S.goals]) { const I = h.int; if (!I?.on || !(I.apy > 0)) continue; I.next ||= cur; let n = 0;
    while (I.next < cur && n++ < 24) { const x = intFor(h, I.next), nx = nm(I.next);
      if (x > 0) S.tx.push({ id: rid(), date: nx + '-01', [S.accounts.includes(h) ? 'acct' : 'goal']: h.id, kind: 'inc', amt: x, note: 'Interest', env: null, alloc: [], int: I.next });
      I.next = nx; ch = 1; } }
  return ch; }
const due = () => S.rec.filter(r => r.next <= today()).sort((a, b) => a.next.localeCompare(b.next));
const postSpend = (r, d) => S.tx.push({ id: rid(), date: d, acct: r.acct, kind: 'spend', env: r.env || null, amt: -r.amt, note: r.name });
const doPost = r => r.kind == 'inc' ? addInc(r.amt, r.next, r.acct, r.name, true) : r.kind == 'xfer' ? xfer2(r.from, r.to, r.amt, r.next, hT(r.to) ? null : r.name, r.xenv, r.bank !== false ? { todo: 1 } : {}) : postSpend(r, r.next);
function runRec() { let ch = 0;
  for (const r of S.rec) { let n = 0;
    while (r.auto && r.next <= today() && n++ < 24) { doPost(r); r.next = nxt(r); ch = 1; } }
  ch = runInt() || ch;
  ch = runAuto() || ch;
  if (ch) save(); return ch; }

const accO = () => S.accounts.map(a => [a.id, a.name]);
const envO = () => [['', 'Unassigned'], ...envs().map(e => [e.id, e.cat + ' / ' + e.name])];
const selA = () => sel && sel != 'all' && acc(sel) ? sel : S.def;

/* ---------- views ---------- */
const fld = f => f.c ? `<div class="${f.c}">${fld0(f)}</div>` : fld0(f);
const fld0 = f => f.t == 'html' ? f.h
  : f.t == 'check' ? `<label class="ckc"><span>${f.l}</span><input type="checkbox" name="${f.n}" value="y"${f.v ? ' checked' : ''}><i>${ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</i></label>`
  : f.t == 'toggle' ? `<label class="tg"><span>${f.l}</span><input type="checkbox" name="${f.n}" value="y"${f.v ? ' checked' : ''}><i></i></label>`
  : f.t == 'seg' ? `<div class="fs"><span>${f.l}</span><div class="seg" style="--n:${f.o.length};--k:${Math.max(0, f.o.findIndex(([v]) => v == f.v))}">${f.o.map(([v, l]) => `<label><input type="radio" name="${f.n}" value="${v}"${v == f.v ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`
  : f.t == 'amount' ? `<label class="amt">${f.l}<div><i>$</i><input class="mny" name="${f.n}" type="text" inputmode="numeric" autocomplete="off" placeholder="0.00" value="${mval(f.v)}" ${f.opt ? '' : 'required'}></div></label>`
  : `<label>${f.l}${f.t == 'select'
    ? `<select name="${f.n}">${f.o.map(([v, l]) => `<option value="${esc(v)}"${v == f.v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
    : `<input name="${f.n}" type="${f.t || 'text'}" value="${esc(f.v)}" ${f.t == 'number' ? 'step="0.01" inputmode="decimal"' : ''} ${f.opt ? '' : 'required'} ${f.at || ''}>`}</label>`;

const head = (t, x = '') => `<header class="top"><h1>${t}</h1><div class="hx">${x}<button class="icb gear" data-a="nav" data-v="settings" aria-label="Settings">${ic(COG)}</button></div></header>`;
const mnav = () => `<div class="mo"><button data-a="mo" data-n="-1" aria-label="Previous month">‹</button><span class="mlab${mdir ? mdir > 0 ? ' mnext' : ' mprev' : ''}">${new Date(month + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span><button data-a="mo" data-n="1" aria-label="Next month">›</button></div>`;

const dueV = () => due().length ? `<section class="card due"><div class="ch"><h2>Due now</h2></div>${due().map(r => `<div class="row2"><div class="l"><strong>${esc(r.name)}</strong><small>${fd(r.next)} · ${$$(r.amt)}</small></div>
  <button class="gh sm" data-a="skip" data-i="${r.id}">Skip</button><button class="pr sm" data-a="postRec" data-i="${r.id}">${r.kind == 'inc' ? 'Add' : 'Post'}</button></div>`).join('')}</section>` : '';

const goalNeed = (e, av) => { if (!e.by || !(e.target > 0) || av >= e.target) return ''; const n = new Date(), b = dt(e.by), m = Math.max(1, (b.getFullYear() - n.getFullYear()) * 12 + b.getMonth() - n.getMonth());
  return `<small>${$$(Math.ceil((e.target - av) / m))}/mo by ${fd(e.by)}</small>`; };

const budHead = () => { const ok = Math.abs(toAssign()) < 0.005;
  return `<header class="bh2"><div class="r1"><h1>Budget</h1><div class="hx">${editMode ? '<button class="pr sm dko" data-a="toggleEdit">Done</button>' : `<button class="icb dko" data-a="toggleEdit" aria-label="Reorder">${ic(PENCIL)}</button>`}<button class="icb gear" data-a="nav" data-v="settings" aria-label="Settings">${ic(COG)}</button></div></div>
  <div class="r2"><div class="mn"><button class="chv" data-a="mo" data-n="-1" aria-label="Previous month">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><span class="ml mlab${mdir ? mdir > 0 ? ' mnext' : ' mprev' : ''}">${new Date(month + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span><button class="chv" data-a="mo" data-n="1" aria-label="Next month">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div>${ok ? `<button class="okb" data-a="okMenu" aria-label="All assigned">${ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</button>` : ''}</div></header>`; };
const reportV = () => {
  const L = S.tx.filter(t => inMo(t) && !t.adj), sp = L.filter(t => t.kind == 'spend' && !t.char), inc = sum(L.filter(t => t.kind == 'inc' && !t.int), t => t.amt), int = sum(L.filter(t => t.int), t => t.amt), giv = -sum(L.filter(t => t.char), t => t.amt), tot = -sum(sp, t => t.amt);
  const by = {}; sp.forEach(t => { const k = t.env || ''; by[k] = (by[k] || 0) - t.amt; });
  const rows = Object.entries(by).map(([k, v]) => { const f = k && findEnv(k); return [f ? f[1].name : 'No envelope', v, f ? cc(f[0], S.cats.indexOf(f[0])) : '#8896a8']; }).sort((a, b) => b[1] - a[1]), mx = rows[0]?.[1] || 1;
  return `${head('Reports')}
  <div class="r2 rmo"><div class="mn"><button class="chv" data-a="mo" data-n="-1" aria-label="Previous month">${ic('<path d="M15 5l-7 7 7 7"/>')}</button><span class="ml mlab${mdir ? mdir > 0 ? ' mnext' : ' mprev' : ''}">${new Date(month + '-15').toLocaleString('en-US', { month: 'long', year: 'numeric' })}</span><button class="chv" data-a="mo" data-n="1" aria-label="Next month">${ic('<path d="M9 5l7 7-7 7"/>')}</button></div></div>
  <div class="mini"><div><span>Income</span><b>${$$(inc)}</b></div><div><span>Spent</span><b>${$$(tot)}</b></div></div>
  ${giv || int ? `<div class="mini"><div><span>Given</span><b>${$$(giv)}</b></div><div><span>Interest</span><b>${$$(int)}</b></div></div>` : ''}
  <section class="card"><div class="ch"><h2>Spending by envelope</h2></div>${rows.length ? rows.map(([n, v, col]) => `<div class="rep"><div class="rt"><span>${esc(n)}</span><b>${$$(v)}<i>${Math.round(v / tot * 100)}%</i></b></div><div class="bar"><u style="width:${v / mx * 100}%;--c:${col}"></u></div></div>`).join('') : '<div class="empty">No spending this month.</div>'}</section>`;
};
const bankItems = () => { const seen = new Set(), out = [];
  for (const t of S.tx) { if (!t.todo) continue; const k = t.tid || t.id; if (seen.has(k)) continue; seen.add(k);
    if (t.tid) { const sd = S.tx.filter(x => x.tid == t.tid), a = sd.find(x => x.amt < 0) || t, b = sd.find(x => x.amt > 0) || t; out.push({ id: a.id, title: a.note, sub: holder(a) + ' to ' + holder(b), amt: b.amt }); }
    else out.push({ id: t.id, title: t.note, sub: 'Pay from ' + holder(t), amt: -t.amt }); }
  return out; };
const bankBanner = () => { const n = bankItems().length; return n ? `<button class="bkb" data-a="bankList"><i>${ic('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16v.01"/>')}</i><span><strong>${n} to do at your bank</strong><small>Tally doesn't move real money. Tap to check them off.</small></span><em>Review</em></button>` : ''; };
const heldV = () => { const L = heldTx(); if (!L.length) return '';
  const rels = [...new Set(L.map(t => t.rel))].sort(), title = rels.length == 1 ? 'Held for ' + new Date(rels[0] + 'T12:00:00').toLocaleString('en-US', { month: 'long' }) : 'Held for later';
  return `<section class="card held"><div class="ch"><h2>${title}</h2><b>${$$(sum(L, t => t.hold))}</b></div>${L.map(t => `<div class="row2"><div class="l"><strong>${esc(t.note || 'Deposit')}</strong><small>${fd(t.date)} · releases ${fd(t.rel)}</small></div><b>${$$(t.hold)}</b><button class="gh sm" data-a="release" data-i="${t.id}">Release</button></div>`).join('')}</section>`; };
const budgetV = () => {
  const ta = toAssign(), inc = sum(S.tx.filter(t => t.kind == 'inc' && !t.adj && inMo(t)), t => t.amt), sp = -sum(S.tx.filter(t => t.kind == 'spend' && !t.char && !t.adj && inMo(t)), t => t.amt), mc = mdir ? mdir > 0 ? ' mnext' : ' mprev' : '';
  return `${budHead()}${gBanner()}${bankBanner()}
  ${Math.abs(ta) < 0.005
    ? ''
    : `<div class="hero"><span>To assign <button class="inf" data-a="info" aria-label="How To assign works">i</button></span><b class="${ta < 0 ? 'over' : ''}">${$$(ta)}</b><div class="acts"><button class="wh" data-a="pay">Add paycheck</button><button class="wh o" data-a="assign">Assign</button></div></div>`}
  <div class="mc${mc}${editMode ? ' editing' : ''}"><div class="mini"><div><span>Income</span><b>${$$(inc)}</b></div><div><span>Spent</span><b>${$$(sp)}</b></div></div>
  ${dueV()}
  ${S.cats.map((c, ci) => `<section class="card cat" data-cid="${c.id}" style="--c:${cc(c, ci)}"><div class="ch">${editMode ? GRIP('cat') : ''}<h2>${esc(c.name)}</h2><button class="ed" data-a="editCat" data-i="${c.id}">Edit</button></div>
  ${c.envs.map(e => { const [f, s] = fl(e, inMo), [fa, sa] = fl(e, e.roll === false ? inMo : upTo), pool = fa - sa + s, av = r2(pool - s), p = pool > 0 ? Math.min(100, s / pool * 100) : s > 0 ? 100 : 0;
    return `<div class="env" data-eid="${e.id}" data-a="editEnv" data-i="${e.id}">${editMode ? GRIP('env') : ''}<div class="en">${esc(e.name)}<div class="bar"><u class="${av < 0 ? 'over' : ''}" style="width:${p}%"></u></div>${av < 0 && !editMode ? `<button class="cov" data-a="cover" data-i="${e.id}">Cover ${$$(-av)}</button>` : ''}</div>
    <div class="ev"><b class="${av < 0 ? 'neg' : ''}">${$$(av)}</b>${s ? `<small>${$$(s)} spent</small>` : ''}</div></div>`; }).join('')}
  <button class="add" data-a="addEnv" data-i="${c.id}">+ Envelope</button></section>`).join('') || '<div class="empty">Add a category to start your budget.</div>'}
  <div class="acts dash"><button class="add big" data-a="addCat">+ Category</button><button class="add big mbo" data-a="toggleEdit">${editMode ? 'Done' : ic(PENCIL) + ' Reorder'}</button></div>
  <button class="linkrow mbo" data-a="nav" data-v="plan"><span>Paycheck plan</span><i>›</i></button></div>
  ${heldV()}`;
};

let txSort = { k: 'date', d: -1 }, txQ = '', txOpen = false;
const txHead = () => `<header class="th2${txOpen || txQ ? ' so' : ''}"><h1 class="tt">Transactions</h1>
  <div class="sb"><button class="si" data-a="srch" aria-label="Search">${ic('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>')}</button><input type="search" data-q placeholder="Search transactions" value="${esc(txQ)}" aria-label="Search transactions" autocomplete="off" enterkeyhint="search"><button class="sx" data-a="srchx" aria-label="Close search">${ic('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
  <div class="hx"><button class="pr dko" data-a="addTx">Add transaction</button><button class="icb gear" data-a="nav" data-v="settings" aria-label="Settings">${ic(COG)}</button></div></header>`;
const refreshTbl = () => { const d = document.createElement('div'); d.innerHTML = txV(); $('.tbl')?.replaceWith(d.querySelector('.tbl')); fitAll(); };
function syncTt() { document.querySelectorAll('.th2 .tt').forEach(t => t.style.setProperty('--tw', t.scrollWidth + 'px')); }
const runBal = () => { const m = {}, g = {};
  S.tx.forEach((t, i) => { (g[t.acct || t.goal] ||= []).push([t, i]); });
  for (const h in g) { let b = acc(h)?.start ?? S.goals.find(x => x.id == h)?.start ?? 0;
    g[h].sort((a, c) => a[0].date.localeCompare(c[0].date) || a[1] - c[1]).forEach(([t]) => { b = r2(b + t.amt); m[t.id] = b; }); }
  return m; };
const txV = () => {
  sel = sel == 'all' || acc(sel) || S.goals.find(g => g.id == sel) ? sel : S.def;
  const bm = runBal(), ix = Object.fromEntries(S.tx.map((t, i) => [t.id, i]));
  const ttl = t => t.note || (t.kind == 'inc' ? 'Deposit' : envName(t.env));
  const envc = t => t.int ? 'Interest' : t.adj ? 'Adjustment' : t.hold && t.rel ? (t.rel > today() ? 'Held ' + new Date(t.rel + 'T12:00:00').toLocaleString('en-US', { month: 'short' }) : 'Released') : t.kind == 'spend' ? (t.char ? 'Charity' : envName(t.env)) : t.kind == 'inc' ? (t.env ? envName(t.env) : (t.alloc || []).length ? 'Split' : 'Unassigned') : (t.env ? envName(t.env) : 'Transfer');
  const K = { date: t => t.date + String(ix[t.id]).padStart(7, '0'), desc: t => ttl(t).toLowerCase(), env: t => envc(t).toLowerCase(), amt: t => t.amt, bal: t => bm[t.id] };
  const qs = txQ.trim().toLowerCase().split(/\s+/).filter(Boolean), hit = t => !qs.length || qs.every(w => [ttl(t), envc(t), holder(t), Math.abs(t.amt).toFixed(2), t.date, +t.date.slice(5, 7) + '/' + +t.date.slice(8)].join(' ').toLowerCase().includes(w));
  const rows = S.tx.filter(t => t.kind != 'move' && hit(t) && (sel == 'all' || t.acct == sel || t.goal == sel)).sort((a, b) => { const x = K[txSort.k](a), y = K[txSort.k](b); return (x < y ? -1 : x > y ? 1 : 0) * txSort.d; });
  const on = k => S.cols?.[k] !== false, ORDC = ['date', 'desc', 'env', 'amt', 'bal'], vis = ORDC.filter(on), W = { date: '48px', desc: 'minmax(0,1fr)', env: '84px', amt: '78px', bal: '84px' };
  if (!vis.includes('desc')) { if (vis.includes('env')) W.env = 'minmax(0,1fr)'; else vis.forEach(k => W[k] = 'minmax(0,1fr)'); }
  const hide = ORDC.filter(k => !on(k)).join(' '), cols = vis.map(k => W[k]).join(' ');
  const th = (k, l) => `<button class="c-${k}" data-a="sort" data-k="${k}">${l}${txSort.k == k ? (txSort.d < 0 ? ' ↓' : ' ↑') : ''}</button>`;
  return `${txHead()}${bankBanner()}
  <div class="chips"><button data-a="pick" data-i="all" class="${sel == 'all' ? 'on' : ''}">All</button>${[...S.accounts, ...S.goals].map(a => `<button data-a="pick" data-i="${a.id}" class="${a.id == sel ? 'on' : ''}">${esc(a.name)}</button>`).join('')}</div>
  <section class="card tbl" data-hide="${hide}" style="--cols:${cols}"><div class="trow th">${th('date', 'Date')}${th('desc', 'Description')}${th('env', 'Envelope')}${th('amt', 'Amount')}${th('bal', 'Balance')}</div>
  ${rows.length ? rows.map((t, i) => `<div class="trow${i % 2 ? ' alt' : ''}${t.todo ? ' pend' : ''}" data-a="${t.kind == 'xfer' ? 'editXfer' : 'editTx'}" data-i="${t.id}"><span class="c-date">${+t.date.slice(5, 7)}/${+t.date.slice(8)}</span><span class="d c-desc"><b>${esc(ttl(t))}</b>${sel == 'all' || t.hold ? `<small>${[sel == 'all' ? esc(holder(t)) : '', t.hold ? (t.rel > today() ? 'Held until ' : 'Released ') + fd(t.rel) + (t.auto ? ' · assigned' : '') : ''].filter(Boolean).join(' · ')}</small>` : ''}${t.todo ? `<button class="tdo" data-a="bankDone" data-i="${t.id}">Done at bank?</button>` : ''}</span><span class="e c-env">${esc(envc(t))}</span><span class="c-amt ${t.amt > 0 ? 'pos' : t.amt < 0 ? 'neg' : ''}">${$$(t.amt)}</span><span class="c-bal">${$$(bm[t.id])}</span></div>`).join('')
  : '<div class="empty">Nothing here yet. Tap + to add your first transaction.</div>'}</section>`;
};

const planV = () => {
  const D = [...S.accounts, ...S.goals, ...envs()], fx = r2(sum(D, e => e.fixed || 0) + sum(S.charity, c => c.fixed || 0)), pc = r2(sum(D, e => e.pct || 0)), cp = r2(sum(S.charity, c => c.pct || 0));
  const inp = (k, id, o, nm_) => `<input class="pl mny" type="text" inputmode="numeric" autocomplete="off" placeholder="0.00" value="${mval(o.fixed)}" data-pf="${k}:${id}:fixed" aria-label="Fixed amount for ${esc(nm_)}"><input class="pl" type="number" step="0.1" min="0" inputmode="decimal" placeholder="0" value="${o.pct || ''}" data-pf="${k}:${id}:pct" aria-label="Percent for ${esc(nm_)}">`;
  const hd = (t, c2 = 'Rest %') => `<div class="ch"><h2>${t}</h2><span class="cols"><i>Fixed $</i><i>${c2}</i></span></div>`;
  return `${head('Paycheck plan <button class="inf" data-a="planInfo" aria-label="How the paycheck plan works">i</button>')}
  <div class="mini" style="grid-template-columns:repeat(3,1fr)"><div><span>Charity</span><b>${cp}%</b></div><div><span>Fixed first</span><b>${$$(fx)}</b></div><div><span>Then split</span><b class="${pc > 100 ? 'neg' : ''}">${pc}%</b></div></div>
  <section class="card">${hd('Charity', '% of check')}${S.charity.map(c => `<div class="env"><div class="en" data-a="editChar" data-i="${c.id}">${esc(c.name)}</div>${inp('c', c.id, c, c.name)}</div>`).join('')}<button class="add" data-a="addChar">+ Charity</button></section>
  <section class="card">${hd('Accounts')}${S.accounts.map(a => `<div class="env"><div class="en">${esc(a.name)}</div>${inp('a', a.id, a, a.name)}</div>`).join('')}</section>
  ${S.goals.length ? `<section class="card">${hd('Goals')}${S.goals.map(g => `<div class="env"><div class="en">${esc(g.name)}</div>${inp('g', g.id, g, g.name)}</div>`).join('')}</section>` : ''}
  ${S.cats.map((c, ci) => `<section class="card cat" style="--c:${cc(c, ci)}">${hd(esc(c.name))}
  ${c.envs.map(e => `<div class="env"><div class="en">${esc(e.name)}</div>
  <input class="pl mny" type="text" inputmode="numeric" autocomplete="off" placeholder="0.00" value="${mval(e.fixed)}" data-fx="${e.id}" aria-label="Fixed amount for ${esc(e.name)}">
  <input class="pl" type="number" step="0.1" min="0" inputmode="decimal" placeholder="0" value="${e.pct || ''}" data-pc="${e.id}" aria-label="Percent for ${esc(e.name)}"></div>`).join('')}</section>`).join('')}
  <section class="card"><div class="ch"><h2>Try a paycheck</h2><input class="pl w mny" type="text" inputmode="numeric" value="${mval(S.sample)}" data-sample aria-label="Sample paycheck"></div>${pvH(S.sample, true)}</section>`;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const recV = () => `${head('Scheduled', '<button class="pr sm" data-a="addRec">New</button>')}${dueV()}
  <section class="card">${S.rec.length ? [...S.rec].sort((a, b) => a.next.localeCompare(b.next)).map(r => `<div class="row2 acct" data-a="editRec" data-i="${r.id}"><div class="l"><strong>${esc(r.name)}</strong><small>${r.kind == 'xfer' ? esc(hName(r.from) || '?') + ' to ' + esc(hName(r.to) || '?') + ' · ' : ''}${FQ[r.freq]}${r.wd != null ? ' on ' + DAYS[r.wd] : ''} · Next ${fd(r.next)}${r.auto ? ' · Auto' : ''}</small></div><b class="${r.kind == 'inc' ? 'pos' : ''}">${$$(r.amt)}</b></div>`).join('')
  : '<div class="empty">Add bills, paychecks and transfers that repeat.</div>'}</section>`;

const acctV = () => `${head('Accounts', '<button class="pr sm" data-a="addAcct">Add</button>')}
  <div class="hero"><span>Total across accounts</span><b>${$$(sum(S.accounts, bal))}</b></div>
  <section class="card">${S.accounts.map(a => `<div class="row2 acct" data-a="editAcct" data-i="${a.id}"><div class="l"><strong>${esc(a.name)}${a.id == S.def ? '<span class="pill">Default</span>' : ''}</strong><small>${[a.bud === false ? 'Not in budget' : a.keep > 0 ? 'Budgeting ' + $$(budg(a)) : '', a.recon ? 'Checked ' + fd(a.recon.date) : '', pendN(a.id) ? pendN(a.id) + ' to do at bank' : ''].filter(Boolean).join(' · ')}</small></div><b>${$$(bal(a))}</b></div>`).join('')}</section>`;

const goalV = () => `${head('Goals', '<button class="pr sm" data-a="addGoal">New goal</button>')}
  <div class="hero"><span>Saved in goals</span><b>${$$(sum(S.goals, gbal))}</b></div>
  ${S.goals.map((g, i) => { const b = gbal(g), t = g.target > 0, p = t ? Math.min(100, Math.max(0, b) / g.target * 100) : 0;
    return `<section class="card cat goal" style="--c:${PAL[i % PAL.length][0]}"><div class="gtop"><strong>${esc(g.name)}</strong><button class="ed" data-a="editGoal" data-i="${g.id}">Edit</button></div>
    <div class="gbal">${$$(b)}</div>${t ? `<div class="bar"><u class="${b >= g.target ? 'done' : ''}" style="width:${p}%"></u></div><small class="gsub">of ${$$(g.target)}</small>${goalNeed(g, b)}` : ''}</section>`; }).join('')
  || '<div class="empty">Create a goal. It works like a savings account.</div>'}`;

const HELP = [
  ['Set up once', '<ol><li>Add your accounts with today\'s balances. The first one is your default.</li><li>Create envelopes for what you spend on.</li><li>Open Plan and decide how each paycheck should split.</li></ol>'],
  ['Every paycheck', '<ol><li>Tap + and set the type to Deposit, or use Add paycheck on Budget.</li><li>Enter the amount. The preview shows where every dollar goes.</li><li>Save. It lands in Transactions and your envelopes fill automatically.</li></ol>'],
  ['First of the month', 'Open Budget. If To assign shows money, tap Assign money. Every amount starts back at $0.00 for the new month. Tap Use last month\'s amounts (or Fill from my plan), adjust anything to fit this month\'s income, and save. Envelopes with Rollover checked keep their leftover money; the rest reset to $0.00 on the 1st and the leftover returns to To assign. Change this by tapping an envelope.'],
  ['What is To assign?', 'It is money in your budgeted accounts that is not in an envelope yet. Tap the i next to it to see the math. You do not have to budget everything: in Accounts, turn off Include in budget for an account, or keep some of its money aside.'],
  ['Month ahead', 'Turn on Budget a month ahead in Settings and new paychecks are held until the 1st of next month instead of becoming assignable right away. They show in a Held card on Budget, and on the 1st they move into To assign by themselves. Tap Release to free one early, or turn off Hold for next month on a single deposit.'],
  ['Reconcile', 'Open an account, tap Reconcile with bank, and type the balance your bank shows. Tally shows the difference and can add a Balance adjustment so the two match. Do it whenever the numbers feel off.'],
  ['Backup and sync', 'Settings has Download backup and Restore from backup. If you edit on two devices, Tally refreshes when you come back to it, and asks before overwriting newer changes.'],
  ['Do at your bank', 'Tally never moves real money. When your plan creates tithing or a transfer, a scheduled transfer posts, or you add a transfer yourself, it is marked Done at bank? in Transactions and counted in the amber strip. Make it in your bank app, then tap the pill or the circle to check it off.'],
  ['Charity and transfers', 'In Paycheck plan, Charity comes off the top of each paycheck, like tithing, and never touches your budget. Accounts and goals can get a share too, and those become transfers in Transactions so you can copy them in your bank app. Envelope shares stay out of Transactions.'],
  ['Interest', 'Turn on Earns interest in an account or goal and Tally adds the previous month\'s interest on the 1st. It is a deposit you can tap and edit if your bank\'s number differs.'],
  ['How the split works', 'Fixed amounts fill first, top to bottom. Whatever is left is divided by the percentages. Example: a $400 check with Rent fixed at $150, Groceries 50% and Fun 50% gives Rent $150, Groceries $125, Fun $125. If a check is too small for every fixed amount, the top ones fill first.'],
  ['Scheduled', 'Schedule anything that repeats: bills, paychecks, or transfers into your goals. For weekly items you pick the day of the week. Choose Post automatically and it adds itself on the date. Paychecks vary, so leave them on Ask me first and enter the amount when it comes due.'],
  ['Spending', 'Add a debit and pick its envelope. A refund or a returned gift is a Deposit: choose An envelope to put the money back where it came from. An envelope that goes orange is overspent, so move money into it from another envelope or from To assign.'],
  ['Transfers', 'Tap +, then choose Transfer to move money between accounts and goals. To shift money between envelopes, tap an envelope and choose Move money.'],
  ['Goals', 'A goal works like a savings account that never resets. Create one on the Goals page, then tap Edit to add money, take money out, or schedule a repeating deposit. A goal amount is optional.'],
  ['Customize', 'Tap the pencil on Budget to drag categories and envelopes into any order, even between categories. Tap Edit on a category, or tap any envelope, to rename, recolor, move money or delete it. Deleting returns its money to To assign. Colors and dark mode live in Settings.'],
  ['Use it like an app', 'On iPhone, open the site in Safari, tap Share, then Add to Home Screen.']];
const helpV = () => `${head('Help', '<button class="gh sm" data-a="nav" data-v="settings">Back</button>')}${HELP.map(([q, a], i) => `<details class="card hp"${i == 0 ? ' open' : ''}><summary>${q}</summary><div>${a.startsWith('<') ? a : `<p>${a}</p>`}</div></details>`).join('')}`;

const setV = () => `${head('Settings')}
  <section class="card"><div class="ch"><h2>Appearance</h2></div>
  <div class="fs"><span>Mode</span><div class="seg b" data-id="theme" data-k="${S.theme == 'dark' ? 1 : 0}" style="--n:2;--k:${S.theme == 'dark' ? 1 : 0}"><button class="${S.theme == 'light' ? 'on' : ''}" data-a="setTheme" data-v="light">Light</button><button class="${S.theme == 'dark' ? 'on' : ''}" data-a="setTheme" data-v="dark">Dark</button></div></div>
  <div class="fs"><span>Accent color</span><div class="sws">${ACCENTS.map(([h, n]) => `<button class="sw ${S.accent == h ? 'on' : ''}" style="background:${h}" data-a="setAcc" data-v="${h}" aria-label="${n}"></button>`).join('')}<label class="sw cu" aria-label="Custom color"><input type="color" value="${S.accent}" data-acc></label></div></div>
  <div class="fs" style="margin-bottom:12px"><span>Background</span><div class="seg b" data-id="bg" data-k="${S.bgs == 'plain' ? 1 : 0}" style="--n:2;--k:${S.bgs == 'plain' ? 1 : 0}"><button class="${S.bgs == 'tint' ? 'on' : ''}" data-a="setBg" data-v="tint">Tinted</button><button class="${S.bgs == 'plain' ? 'on' : ''}" data-a="setBg" data-v="plain">Plain</button></div></div></section>
  <section class="card"><div class="ch"><h2>Budgeting</h2></div><label class="tg"><span>Budget a month ahead</span><input type="checkbox" data-set="ahead"${S.ahead ? ' checked' : ''}><i></i></label><p class="hint" style="margin:6px 0 12px">New paychecks are held until the 1st of next month, then move into To assign.</p>
  <label class="tg"><span>Auto-assign released money</span><input type="checkbox" data-set="autoAssign"${S.autoAssign ? ' checked' : ''}><i></i></label><p class="hint" style="margin:6px 0 12px">On the 1st, released money goes into your envelopes using your Paycheck plan. Charity and transfers are never repeated.</p>
  <label class="tg"><span>Remind me to do transfers at my bank</span><input type="checkbox" data-set="bankRemind"${S.bankRemind !== false ? ' checked' : ''}><i></i></label><p class="hint" style="margin:6px 0 12px">Transfers and charity stay marked Done at bank? until you check them off.</p></section>
  <section class="card mob"><div class="ch"><h2>Transaction columns</h2></div>${[['date', 'Date'], ['desc', 'Description'], ['env', 'Envelope'], ['amt', 'Amount'], ['bal', 'Balance']].map(([k, l]) => `<label class="ck"><input type="checkbox" data-col="${k}"${S.cols?.[k] !== false ? ' checked' : ''}><i></i><span>${l}</span></label>`).join('')}</section>
  <section class="card"><div class="row2 acct" data-a="gOpenList"><div class="l"><strong>Setup guide</strong><small>${gHandled()} of ${GUIDE.length} steps handled</small></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="nav" data-v="plan"><div class="l"><strong>Paycheck plan</strong></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="nav" data-v="help"><div class="l"><strong>Help and guide</strong></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="csv"><div class="l"><strong>Export transactions</strong></div><span class="mut">CSV</span></div>
  <div class="row2 acct" data-a="clearEnv"><div class="l"><strong class="neg">Remove all categories and envelopes</strong></div></div></section>
  <section class="card"><div class="row2 acct" data-a="nav" data-v="report"><div class="l"><strong>Spending report</strong></div><span class="mut">›</span></div>
  <div class="row2 acct" data-a="backup"><div class="l"><strong>Download backup</strong></div><span class="mut">JSON</span></div>
  <div class="row2 acct" data-a="restore"><div class="l"><strong>Restore from backup</strong></div></div>
  <div class="row2 acct" data-a="chPw"><div class="l"><strong>Change password</strong></div></div></section><input type="file" id="rfile" accept="application/json,.json" hidden>
  <section class="card"><div class="row2"><div class="l"><strong>Signed in as</strong><small>${esc(user.email)}</small></div></div>
  <div class="row2 acct" data-a="out"><div class="l"><strong>Sign out</strong></div></div></section>`;

const pvH = (a, sp, from, hd) => {
  const p = sp ? plan(a, from || S.def) : { ch: [], mv: [], en: [], left: a }, out = sum(p.ch, x => x[1]) + sum(p.mv, x => x[1]);
  const g = (t, rows) => rows.length ? `<h5>${t}</h5>` + rows.map(([n, x]) => `<div><span>${esc(n)}</span><b>${$$(x)}</b></div>`).join('') : '';
  return `<div class="pv">${g('Charity', p.ch.map(([c, x]) => [c.name || 'Charity', x]))}${g('Transfers', p.mv.map(([h, x]) => [hName(h), x]))}${hd ? '' : g('Envelopes', p.en.map(([i, x]) => [envName(i), x]))}${hd ? `<div class="t"><span>Held until ${fd(relOf(hd))}</span><b>${$$(r2(a - out))}</b></div>` : `<div class="t"><span>To assign</span><b>${$$(p.left)}</b></div>`}</div>`; };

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

const authV = () => { const up = mode == 'up'; return `<div class="auth"><form id="af" class="md"><div class="logo" style="padding:0">${LOGO}<span>Tally</span></div>
  <h3>${up ? 'Create your account' : 'Welcome back'}</h3>
  <label>Email<input name="email" type="email" autocomplete="email" value="${esc(mail)}" required></label>
  <label>Password<input name="password" type="password" minlength="6" autocomplete="${up ? 'new-password' : 'current-password'}" required></label>
  ${up ? '<label>Confirm password<input name="again" type="password" minlength="6" autocomplete="new-password" required></label>' : ''}
  ${msg ? `<div class="${msg.startsWith('Check') ? '' : 'err'}">${esc(msg)}</div>` : ''}
  <button class="pr">${up ? 'Create account' : 'Sign in'}</button>${up ? '' : '<button type="button" class="lnk" data-a="forgot">Forgot password?</button>'}
  <button type="button" class="gh" data-a="mode">${up ? 'I already have an account' : 'New here? Create an account'}</button></form></div>`; };

const gfmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const GUIDE = [
  { id: 'hello', t: 'How Tally works', lead: "Tally is a budget you keep in step with your bank. You type in what your bank shows, then give every dollar a job so nothing disappears by accident.",
    pts: ["**Accounts** are your real money: checking, savings, cash, Venmo. Tally copies the balances your bank app shows.", "**Envelopes** are jobs for money, like Groceries, Rent and Gas. If money is in an envelope, it's spoken for.", "**To assign** is money in your accounts that doesn't have a job yet. Your goal is to get it down to $0.00.", "**Goals** are savings accounts for things like a car or college. They stay outside your budget so you don't spend them by accident."],
    tip: "Tally only keeps track of money. It never moves real money, so you still pay bills and make transfers in your bank app.",
    acts: () => [['Skip the whole guide', 'gSkipAll']] },
  { id: 'accounts', t: 'Add your bank accounts', lead: "Start with the accounts you spend from. Tally has to match your bank exactly, so the numbers can be trusted.",
    pts: ["Open your bank app and find each account's **current balance**.", "Tap **Add account** below. Give it a name you'll recognize, like E-Checking, and type the balance.", "Numbers are typed from the right, like a calculator at a store. To enter $1,250.00, type 125000.", "Add your main **checking account first**. It becomes the default account that new transactions use.", "Leave **Include in budget** on for money you want to budget with. Turn it off for money you want to leave alone, like a long-term savings account.", "If you owe money on a card, turn on **Balance is negative** and type what you owe.", "Optional: under **Name for incoming transfers**, type what transfers into that account should be called, like Money Market Transfer."],
    tip: "Not sure what to include? Start with just checking. You can add the rest later from the Accounts tab.",
    acts: () => [['Add account', 'addAcct', true]], extra: () => S.accounts.length ? `<div class="gx">${S.accounts.map(a => `<div class="gxr"><span>${esc(a.name)}</span><b>${$$(bal(a))}</b></div>`).join('')}</div>` : '' },
  { id: 'goals', t: 'Set up savings goals', opt: 1, lead: "Goals are for money you keep in a separate savings account, like a car fund or a college fund.",
    pts: ["Tap **New goal**. Name it and type its current balance from your bank app.", "A goal amount and date are **optional**. Add them to see progress, or leave them blank to use the goal like a plain savings account that keeps growing.", "Move money in and out with **Transfer**, from the green **+** button. Money moved into a goal leaves your budget, so you can't spend it by accident.", "Weekly or monthly deposits into a goal are set up later, in the Scheduled step."],
    tip: "Not saving into a separate account? Skip this. You can save inside the budget with envelopes instead.",
    acts: () => [['New goal', 'addGoal', true]], extra: () => S.goals.length ? `<div class="gx">${S.goals.map(g => `<div class="gxr"><span>${esc(g.name)}</span><b>${$$(gbal(g))}</b></div>`).join('')}</div>` : '' },
  { id: 'interest', t: 'Track interest', opt: 1, lead: "If an account or goal earns interest, Tally can add it for you on the 1st of every month.",
    pts: ["Find the account's **APY** in your bank app. It's the yearly rate, like 4.25%.", "Open **Accounts** (or **Goals**), tap the account, turn on **Earns interest**, and type the rate.", "On the 1st, Tally adds last month's interest as a deposit called Interest. It's an estimate from your daily balances.", "If your bank shows a slightly different amount, tap the Interest row in Transactions and change it."],
    tip: "Accounts that don't earn interest can simply be left with the switch off.", acts: () => [['Open Accounts', 'gnav', true, 'accts']] },
  { id: 'envelopes', t: 'Create your envelopes', lead: "Envelopes are the jobs your money does. They're grouped into categories so the page stays easy to read.",
    pts: ["Tap **Use starter envelopes** for a ready-made set: Housing, Food, Transportation, Lifestyle and Savings. Or build your own.", "Change things any time on the Budget page. Tap a category's **Edit** to rename or delete it, or tap **+ Envelope** to add one.", "Tap the **pencil** (on a phone, **Reorder** at the bottom of Budget) to drag envelopes into any order, even between categories.", "Only make envelopes for things you really spend on. Fewer envelopes are easier to keep up with."],
    tip: "Money left in an envelope rolls over to next month by itself.",
    acts: () => S.cats.length ? [['Add a category', 'addCat']] : [['Use starter envelopes', 'starter', true], ['Build my own', 'addCat']],
    extra: () => S.cats.length ? `<div class="gx"><div class="gxr"><span>Categories</span><b>${S.cats.length}</b></div><div class="gxr"><span>Envelopes</span><b>${sum(S.cats, c => c.envs.length)}</b></div></div>` : '' },
  { id: 'assign', t: 'Give your money jobs', lead: "Right now the money in your budgeted accounts is waiting in To assign. Let's put it into envelopes.",
    pts: ["On the Budget page, tap **Assign** (or the green check at the top if it says All assigned).", "Type how much each envelope should get. **Left to assign** at the top counts down as you go. Aim for $0.00.", "Tap **Fill from my plan** to split the money using your Paycheck plan. You'll set that up in the next step.", "Your amounts stay in the boxes, so to add $10 to an envelope just change $190.00 to $200.00. Each month starts back at $0.00, and **Use last month's amounts** fills in last month's numbers for you to adjust before saving.", "If an envelope turns **orange**, it's overspent. Tap **Cover** on it to move money in."],
    tip: "To assign can sit above zero, and that's fine. It just means that money doesn't have a job yet.",
    acts: () => [['Open Assign', 'assign', true]], extra: () => `<div class="gx"><div class="gxr"><span>To assign right now</span><b>${$$(toAssign())}</b></div></div>` },
  { id: 'plan', t: 'Set your paycheck plan', opt: 1, lead: "Your pay changes every time, so Tally splits each paycheck using rules you set once.",
    pts: ["**Charity** comes off the top, like tithing. It's recorded as a payment but never counts against your budget.", "**Fixed $** amounts are filled first, in order from the top. Use them for things like rent.", "**Rest %** splits whatever is left. Percentages can go to envelopes, other bank accounts and goals.", "Shares that go to another account or goal become **transfers in Transactions**, so you can copy them into your bank app. Envelope shares don't create transactions.", "Use **Try a paycheck** at the bottom of the plan to see exactly where $500 would go.", "Tally doesn't move real money. Charity and transfers it creates are marked **Done at bank?** until you make them in your bank app and check them off."],
    tip: "Percentages don't have to add up to 100. Whatever is left over stays in To assign.", acts: () => [['Open Paycheck plan', 'gnav', true, 'plan']] },
  { id: 'txs', t: 'Add your first transactions', lead: "Every time you spend or get paid, add it so Tally keeps matching your bank.",
    pts: ["Tap the green **+** button. Choose **Debit** for money out, **Deposit** for money in, or **Transfer** to move money between accounts and goals. Transfers are marked **Done at bank?** until you make the same move in your bank app.", "For a debit, type a description and an amount, pick the envelope it came from, and save.", "As you type a description you've used before, suggestions drop down. Tap one to fill in the envelope, account and usual amount.", "For a paycheck, choose **Deposit** and pick **My plan**. The preview shows where every dollar goes before you save.", "Tap any row in **Transactions** to edit or delete it. Use the magnifying glass to search, and tap a column title to sort."],
    tip: "Add transactions the same day if you can. It takes ten seconds and keeps everything accurate.", acts: () => [['Add a transaction', 'addTx', true]] },
  { id: 'ahead', t: 'Budget a month ahead', opt: 1, lead: "Some people budget with last month's income. Tally can hold new paychecks until the 1st so you only budget money you already have.",
    pts: ["Turn on **Budget a month ahead** below. New deposits are held until the 1st of next month, then move into To assign by themselves.", "Held money shows in a card at the bottom of the Budget page. Tap **Release** to free one early if you need it.", "Turn on **Auto-assign** to have released money sorted into your envelopes using your plan. Charity and transfers are never done twice."],
    tip: "Starting in the middle of a month? Leave this off for now, or switch off Hold for next month on your first paycheck.",
    extra: () => `<div class="gtg"><label class="tg"><span>Budget a month ahead</span><input type="checkbox" data-set="ahead"${S.ahead ? ' checked' : ''}><i></i></label><label class="tg"><span>Auto-assign released money</span><input type="checkbox" data-set="autoAssign"${S.autoAssign ? ' checked' : ''}><i></i></label></div>` },
  { id: 'sched', t: 'Schedule bills and transfers', opt: 1, lead: "Things that repeat can be added once, and Tally takes care of them.",
    pts: ["Open **Scheduled** and tap **New**. Choose **Debit** for a bill, **Deposit** for a paycheck, or **Transfer** for a regular move into savings.", "Pick how often it repeats. Weekly items let you choose the **day of the week**.", "Turn on **Post automatically** and it adds itself on its date. Leave it off and Tally reminds you under **Due now**.", "For a weekly transfer into a goal, you can have an envelope pay for it so To assign stays balanced."],
    tip: "Paychecks change, so leave scheduled paychecks on reminders and type the real amount when it arrives.", acts: () => [['Add a scheduled item', 'addRec', true]] },
  { id: 'accurate', t: 'Keep it accurate', lead: "A few small habits keep Tally matching your bank.",
    pts: ["**Reconcile** now and then. Open an account, tap **Reconcile with bank**, and type your bank's balance. Tally shows any difference and can add an adjustment.", "**Download a backup** in Settings once in a while. It's a file you can restore from if anything ever goes wrong.", "If you use Tally on two devices, it refreshes when you come back to it and asks before overwriting newer changes."],
    tip: "If the numbers ever feel off, reconcile that account first.", acts: () => [['Download backup', 'backup', true], ['Open Accounts', 'gnav', false, 'accts']] },
  { id: 'fin', t: "You're all set", lead: "Here's the routine that keeps your budget working.",
    pts: ["**When you get paid:** tap +, choose Deposit, and let your plan split it.", "**When you spend:** tap +, choose Debit, and pick the envelope.", "**On the 1st:** tap Assign, tap Use last month's amounts, adjust them, and save.", "**Any time:** Settings has this guide, Help and the Spending report."],
    extra: () => { const sk = GUIDE.filter(x => S.guide.st[x.id] == 'skip'); return sk.length ? `<div class="gtip"><b>Skipped</b><span>${sk.map(x => esc(x.t)).join(', ')}. Tap All steps to finish them any time.</span></div>` : ''; } }
];
const gHandled = () => GUIDE.filter(x => S.guide.st[x.id]).length;
const gBanner = () => { const g = S.guide; if (!g || g.open || g.off || gHandled() >= GUIDE.length) return ''; return `<div class="gbn"><div><strong>Finish setting up</strong><small>${gHandled()} of ${GUIDE.length} steps handled</small></div><button class="pr sm" data-a="gOpen">Continue</button><button class="x" data-a="gOff" aria-label="Dismiss">✕</button></div>`; };
const guideV = () => {
  const g = S.guide, n = GUIDE.length;
  if (g.list) return `<div class="ov ob"><div class="md gd"><div class="gbody"><h3>Setup guide</h3><p>${gHandled()} of ${n} steps handled. Tap any step to open it. Skipped steps can be finished any time.</p><div class="gl">${GUIDE.map((x, i) => `<button class="glr" data-a="gGo" data-i="${i}"><i class="gi ${g.st[x.id] || ''}">${g.st[x.id] == 'done' ? ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>') : g.st[x.id] == 'skip' ? ic('<path d="M6 12h12"/>') : i + 1}</i><span>${esc(x.t)}${x.opt ? '<small>Optional</small>' : ''}</span><em>${g.st[x.id] == 'skip' ? 'Skipped' : g.st[x.id] == 'done' ? 'Done' : ''}</em></button>`).join('')}</div></div><div class="gfoot"><button class="pr" data-a="gExit">Close</button></div></div></div>`;
  const x = GUIDE[g.at], last = g.at == n - 1;
  return `<div class="ov ob"><div class="md gd"><div class="gbody">
    <div class="gtop2"><span class="gp">Step ${g.at + 1} of ${n}</span><div><button class="lnk" data-a="gList">All steps</button><button class="lnk" data-a="gExit">Exit</button></div></div>
    <div class="gprog"><u style="width:${(g.at + 1) / n * 100}%"></u></div>
    <h3>${esc(x.t)}${x.opt ? '<span class="pill">Optional</span>' : ''}</h3><p class="lead">${gfmt(x.lead)}</p>
    <ol class="gs">${x.pts.map(p => `<li>${gfmt(p)}</li>`).join('')}</ol>
    ${x.tip ? `<div class="gtip"><b>Tip</b><span>${gfmt(x.tip)}</span></div>` : ''}${x.extra ? x.extra() : ''}
    ${x.acts ? `<div class="gacts">${x.acts().map(([l, a, p, v]) => `<button class="${p ? 'pr' : 'gh'}" data-a="${a}"${v ? ` data-v="${v}"` : ''}>${l}</button>`).join('')}</div>` : ''}
  </div><div class="gfoot">${g.at ? '<button class="gh" data-a="gBack">Back</button>' : ''}${last ? '' : '<button class="gh" data-a="gSkip">Skip</button>'}<button class="pr" data-a="gNext">${last ? 'Finish' : 'Continue'}</button></div></div></div>`;
};
function gMove(st) { const g = S.guide; g.st[GUIDE[g.at].id] = st; if (g.at >= GUIDE.length - 1) Object.assign(g, { open: false, off: true, ret: false }); else g.at++; save(); render(); }
const pwV = () => `<div class="auth"><form id="rf" class="md"><div class="logo" style="padding:0">${LOGO}<span>Tally</span></div><h3>Choose a new password</h3>
  <label>New password<input name="pw" type="password" minlength="6" autocomplete="new-password" required></label>
  <label>Confirm password<input name="pw2" type="password" minlength="6" autocomplete="new-password" required></label>
  ${msg ? `<div class="err">${esc(msg)}</div>` : ''}<button class="pr">Save password</button><button type="button" class="gh" data-a="skipRecovery">Skip</button></form></div>`;
const NAV = [['budget', 'Budget', '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4"/>'], ['txs', 'Transactions', '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ['goals', 'Goals', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>'],
  ['rec', 'Scheduled', '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'], ['accts', 'Accounts', '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 11h18"/>'],
  ['plan', 'Plan', '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', 1], ['report', 'Reports', '<path d="M5 20V10M12 20V4M19 20v-7"/>', 1]];

function render() {
  document.querySelectorAll('.lift').forEach(x => { if (!dg || x !== dg.fl) x.remove(); });
  const app = document.getElementById('app');
  const R = document.documentElement; R.dataset.theme = S?.theme || 'light'; R.dataset.bg = S?.bgs || 'tint'; R.style.setProperty('--accr', S?.accent || '#2457d6');
  if (user === 0) return app.innerHTML = '<div class="auth">Loading…</div>';
  if (!user || !S) return app.innerHTML = authV();
  if (recovery) return app.innerHTML = pwV();
  const V = { budget: budgetV, txs: txV, plan: planV, rec: recV, goals: goalV, accts: acctV, help: helpV, settings: setV, report: reportV };
  const idx = ORD.indexOf(view), from = navPrev < 0 ? idx : navPrev;
  app.innerHTML = `<div class="shell"><nav style="--i:${from};--o:${idx < 0 ? 0 : 1}"><div class="logo">${LOGO}<span>Tally</span></div>${NAV.map(([v, l, p, d]) => `<button data-a="nav" data-v="${v}" class="${view == v ? 'on' : ''}${d ? ' dk' : ''}">${ic(p)}<span>${l}</span></button>`).join('')}
  <span class="sp"></span><button class="dk${view == 'settings' || view == 'help' ? ' on' : ''}" data-a="nav" data-v="settings">${ic(COG)}<span>Settings</span></button></nav>
  <main class="${anim ? 'in' : ''}">${V[view]()}</main>${editMode && view == 'budget' ? '<button class="fab dn" data-a="toggleEdit"><b>✓</b><em>Done</em></button>' : '<button class="fab" data-a="addTx" aria-label="Add transaction"><b>+</b><em>Add transaction</em></button>'}</div>
  ${S.guide?.open ? guideV() : ''}${S.guide?.ret && !S.guide.open ? '<button class="gret" data-a="gOpen">‹ Back to setup guide</button>' : ''}
  ${modal ? `<div class="ov${modal.sheet ? ' sh' : ''}" data-a="ovc"><div class="bd"></div>${modal.menu
    ? `<div class="md"><div class="grab"></div><h3>${modal.title}</h3>${modal.menu.map(([f, l]) => `<button class="mi" data-a="go" data-f="${f}">${l}</button>`).join('')}</div>`
    : `<form id="mf" class="md"><div class="grab"></div><h3>${modal.title}</h3>${modal.fields.map(fld).join('')}
    <div class="row">${modal.info ? '<button type="button" class="pr" data-a="close">Got it</button>' : `${modal.del ? '<button type="button" class="del" data-a="mdel">Delete</button>' : ''}<button type="button" class="gh" data-a="close">Cancel</button><button class="pr">Save</button>`}</div></form>`}</div>` : ''}`;
  document.querySelectorAll('.seg.b[data-id]').forEach(el => { const id = el.dataset.id, k = +el.dataset.k, f = segPrev[id] ?? k; el.style.setProperty('--k', f); segPrev[id] = k; if (f != k) requestAnimationFrame(() => requestAnimationFrame(() => el.style.setProperty('--k', k))); });
  navPrev = idx; if (idx >= 0 && idx != from) requestAnimationFrame(() => requestAnimationFrame(() => $('nav')?.style.setProperty('--i', idx)));
  anim = 0; mdir = 0;
  document.body.style.overflow = modal || S.guide?.open ? 'hidden' : ''; fitOv(); fitAll(); syncTt();
}

/* ---------- actions ---------- */
const form = (title, fields, fn, del, live) => { modal = { title, fields, fn, del, live, sheet: 1 }; render(); live?.($('#mf')); };
const alignWd = (s, wd) => { let d = s; for (let i = 0; i < 7 && dt(d).getDay() != wd; i++) d = addDays(d, 1); return d; };
const recForm = (r, fn, del) => { const h = holdO(), a0 = r.from || 'a:' + S.def; return form(r.id ? 'Edit scheduled' : 'New scheduled', [
  { n: 'kind', l: 'Type', t: 'seg', o: [['spend', 'Debit'], ['inc', 'Deposit'], ['xfer', 'Transfer']], v: r.kind || 'spend' },
  { n: 'name', l: 'Name', v: r.name }, { n: 'amt', l: 'Amount', t: 'amount', v: r.amt },
  { n: 'from', l: 'From', t: 'select', o: h, v: a0, c: 'k_xfer' }, { n: 'to', l: 'To', t: 'select', o: h, v: r.to || (h.find(x => x[0] != a0) || h[0])[0], c: 'k_xfer' },
  { n: 'xenv', l: 'Take from envelope (optional)', t: 'select', o: [['', 'None'], ...envO().slice(1)], v: r.xenv || '', c: 'k_xfer' },
  { n: 'bank', l: 'Remind me to do this at my bank', t: 'toggle', v: r.bank !== false, c: 'k_xfer' },
  { n: 'acct', l: 'Account', t: 'select', o: accO(), v: r.acct || S.def, c: 'k_spend k_inc' }, { n: 'env', l: 'Envelope', t: 'select', o: envO(), v: r.env || '', c: 'k_spend' },
  { n: 'freq', l: 'Repeats', t: 'select', o: Object.entries(FQ), v: r.freq || 'm' },
  { n: 'wd', l: 'Day of the week', t: 'select', o: DAYS.map((x, i) => [i, x]), v: r.wd ?? dt(r.next || today()).getDay(), c: 'wk' },
  { n: 'next', l: 'Next date', t: 'date', v: r.next || today() },
  { n: 'auto', l: 'Post automatically', t: 'toggle', v: r.auto }], fn, del,
  f => { const k = f.kind.value; f.querySelectorAll('[class*=k_]').forEach(x => x.hidden = !x.classList.contains('k_' + k)); f.querySelectorAll('.wk').forEach(x => x.hidden = f.freq.value == 'm'); }); };
const recOf = v => { const o = { kind: v.kind, name: v.name, amt: Math.abs(+v.amt), freq: v.freq, auto: v.auto == 'y', acct: v.acct, env: v.env || null, from: v.from, to: v.to, xenv: v.xenv || null, bank: v.bank == 'y', wd: null };
  if (v.freq == 'm') { o.next = v.next; o.dom = dt(v.next).getDate(); } else { o.wd = +v.wd; o.next = alignWd(v.next, o.wd); } return o; };
const addRecFn = v => { if (v.kind == 'xfer' && v.from == v.to) return alert('Pick two different places.'); S.rec.push({ id: rid(), ...recOf(v) }); };

const acts = {
  noop: () => {},
  editXfer: d => { const t = S.tx.find(x => x.id == d.i); if (!t) return;
    const sd = t.tid ? S.tx.filter(x => x.tid == t.tid) : [t]; if (sd.length < 2) return acts.delTx(d);
    const a = sd.find(x => x.amt < 0) || sd[0], b = sd.find(x => x.amt > 0) || sd[1], hk = x => x.acct ? 'a:' + x.acct : 'g:' + x.goal, h = holdO(), auto = a.note == (hT(hk(b)) || 'Transfer to ' + hName(hk(b)));
    form('Edit transfer', [{ n: 'amt', l: 'Amount', t: 'amount', v: Math.abs(a.amt) }, { n: 'from', l: 'From', t: 'select', o: h, v: hk(a) }, { n: 'to', l: 'To', t: 'select', o: h, v: hk(b) },
      { n: 'date', l: 'Date', t: 'date', v: a.date }, { n: 'note', l: 'Name', opt: 1, v: auto ? '' : a.note, at: 'placeholder="Automatic" autocomplete="off"' },
      { n: 'xenv', l: 'Take from envelope (optional)', t: 'select', o: [['', 'None'], ...envO().slice(1)], v: a.env || '' },
      { n: 'bdone', l: 'Already done at my bank', t: 'check', v: !a.todo }],
      v => { if (v.from == v.to) return alert('Pick two different places.');
        const m = r2(Math.abs(+v.amt)), label = (v.note || '').trim() || hT(v.to);
        const set = (x, hh, amt, n) => { delete x.acct; delete x.goal; x[hh[0] == 'a' ? 'acct' : 'goal'] = hh.slice(2); Object.assign(x, { amt, date: v.date, note: label || n, todo: v.bdone == 'y' ? 0 : 1 }); };
        set(a, v.from, -m, 'Transfer to ' + hName(v.to)); set(b, v.to, m, 'Transfer from ' + hName(v.from));
        delete a.env; if (v.xenv && v.from[0] == 'a' && (v.to[0] == 'g' || acc(v.to.slice(2))?.bud === false)) a.env = v.xenv; },
      () => S.tx = S.tx.filter(x => !sd.includes(x))); },
  bankList: () => { const L = bankItems(); if (!L.length) { modal = null; return render(); }
    modal = { title: 'Do these at your bank', sheet: 1, info: 1, bank: 1, fn: () => {}, fields: [{ t: 'html', h: `<p>Tally only keeps track. Make each of these in your bank app, then tap its circle.</p><div class="bkl">${L.map(x => `<div class="bkr"><div class="l"><strong>${esc(x.title)}</strong><small>${esc(x.sub)}</small></div><b>${$$(x.amt)}</b><button type="button" class="bkc" data-a="bankDone" data-i="${x.id}" aria-label="Mark done">${ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</button></div>`).join('')}</div><button type="button" class="gh" data-a="bankAll">Mark all done</button>` }] }; render(); },
  bankDone: d => { const t = S.tx.find(x => x.id == d.i); if (t) S.tx.forEach(x => { if (x.id == t.id || (t.tid && x.tid == t.tid)) { x.todo = 0; x.bk = today(); } }); save(); if (modal?.bank) acts.bankList(); else render(); },
  bankAll: () => { S.tx.forEach(x => { if (x.todo) { x.todo = 0; x.bk = today(); } }); save(); modal = null; render(); },
  gNext: () => gMove('done'), gSkip: () => gMove('skip'),
  gBack: () => { S.guide.at = Math.max(0, S.guide.at - 1); render(); },
  gGo: d => { Object.assign(S.guide, { at: +d.i, list: false }); save(); render(); },
  gList: () => { S.guide.list = true; render(); },
  gExit: () => { Object.assign(S.guide, { open: false, list: false, ret: false }); save(); render(); },
  gOpen: () => { Object.assign(S.guide, { open: true, off: false, ret: false, list: false }); save(); render(); },
  gOpenList: () => { Object.assign(S.guide, { open: true, off: false, ret: false, list: true }); save(); render(); },
  gOff: () => { S.guide.off = true; save(); render(); },
  gSkipAll: () => { GUIDE.forEach(x => S.guide.st[x.id] ||= 'skip'); Object.assign(S.guide, { open: false, off: true, ret: false }); save(); render(); },
  gnav: d => { Object.assign(S.guide, { open: false, ret: true }); editMode = false; view = d.v; anim = 1; save(); render(); scrollTo(0, 0); },
  srch: () => { txOpen = true; $('.th2')?.classList.add('so'); $('.th2 input')?.focus(); },
  srchx: () => { txOpen = false; const i = $('.th2 input'); if (txQ) { txQ = ''; if (i) i.value = ''; refreshTbl(); } $('.th2')?.classList.remove('so'); i?.blur(); },
  recon: d => { const isA = d.k == 'a', h = isA ? acc(d.i) : S.goals.find(g => g.id == d.i), cur = isA ? bal(h) : gbal(h), pend = S.tx.filter(t => t.todo && (isA ? t.acct == h.id : t.goal == h.id)).length;
    form('Reconcile ' + h.name, [{ t: 'html', h: '<div class="pv t2" id="rcd"></div>' }, ...(pend ? [{ t: 'html', h: `<p class="hint" style="margin:0">${pend} item${pend > 1 ? 's are' : ' is'} on this account still marked "do at bank". Finish ${pend > 1 ? 'those' : 'that'} first so the balances can match.</p>` }] : []), { n: 'bank', l: 'Balance in your bank app', t: 'amount' }, { n: 'neg', l: 'Balance is negative', t: 'toggle' }, { n: 'date', l: 'Date', t: 'date', v: today() }],
      v => { const diff = r2((v.neg == 'y' ? -1 : 1) * Math.abs(+v.bank || 0) - cur); h.recon = { date: v.date, bal: r2(cur + diff) };
        if (Math.abs(diff) >= 0.005) S.tx.push({ id: rid(), date: v.date, [isA ? 'acct' : 'goal']: h.id, kind: diff > 0 ? 'inc' : 'spend', amt: diff, note: 'Balance adjustment', env: null, alloc: [], adj: 1 }); }, null,
      f => { const diff = r2((f.neg.checked ? -1 : 1) * (+f.bank.value || 0) - cur);
        $('#rcd').innerHTML = `<span>Tally shows ${$$(cur)}</span><b class="${diff ? 'neg' : 'pos'}">${f.bank.value ? (diff ? (diff > 0 ? '+' : '') + $$(diff) : 'Matches') : ''}</b>`; }); },
  cover: d => { const e = findEnv(d.i)[1], need = r2(-eb(e)), ta = toAssign();
    const L = envs().filter(o => o.id != e.id).map(o => [o, eb(o)]).filter(([, b]) => b > 0).sort((a, b) => b[1] - a[1]);
    form('Cover ' + e.name, [{ n: 'amt', l: 'Amount', t: 'amount', v: need }, { n: 'from', l: 'Take from', t: 'select', o: [['', 'To assign (' + $$(Math.max(0, ta)) + ')'], ...L.map(([o, b]) => [o.id, o.name + ' (' + $$(b) + ')'])], v: ta >= need ? '' : (L[0]?.[0].id ?? '') }],
      v => S.tx.push(mvTx(v.from, e.id, r2(Math.abs(+v.amt))))); },
  okMenu: () => { modal = { title: 'All assigned', sheet: 1, menu: [['pay', 'Add paycheck'], ['assign', 'Assign money'], ['info', 'How To assign works']] }; render(); },
  release: d => { const t = S.tx.find(x => x.id == d.i); if (t) { t.rel = today(); t.man = 1; } save(); render(); },
  sgPick: d => { const x = sgList[+d.i], f = $('#mf'); if (!x || !f) return; f.note.value = x.note;
    if (f.k.value == 'spend' && x.env && [...f.env.options].some(o => o.value == x.env)) f.env.value = x.env;
    if (f.k.value == 'inc' && x.env && f.denv && [...f.denv.options].some(o => o.value == x.env)) { f.denv.value = x.env; const r = f.querySelector('input[name=dst][value=env]'); if (r) { r.checked = true; r.closest('.seg')?.style.setProperty('--k', 1); } }
    if (x.acct && [...f.acct.options].some(o => o.value == x.acct)) f.acct.value = x.acct;
    if (!f.amt.value && x.amt[1] >= 2) f.amt.value = (+x.amt[0]).toFixed(2);
    hideSg(); modal.live?.(f); },
  toggleEdit: () => { if (!editMode) { editMode = true; return render(); }
    const mc = $('.mc'); if (mc?.classList.contains('leaving')) return;
    if (!mc) { editMode = false; return render(); }
    mc.classList.add('leaving'); setTimeout(() => { editMode = false; render(); }, 280); },
  sort: d => { txSort = txSort.k == d.k ? { k: d.k, d: -txSort.d } : { k: d.k, d: d.k == 'desc' || d.k == 'env' ? 1 : -1 }; render(); },
  nav: d => { editMode = false; view = d.v; anim = 1; render(); scrollTo(0, 0); },
  setTheme: d => { S.theme = d.v; S.themeSet = 1; save(); render(); },
  setAcc: d => { S.accent = d.v; save(); render(); },
  setBg: d => { S.bgs = d.v; save(); render(); },
  clearEnv: () => { if (confirm('Remove every category and envelope? Their money returns to To assign.')) { S.cats = []; save(); render(); } },
  out: async () => { clearTimeout(timer); await flush(); sb.auth.signOut(); },
  reloadRemote: () => pull(true),
  forceSave: async () => { const r = await sb.from('budgets').select('data').eq('user_id', user.id).maybeSingle(); S._rev = r.data?.data?._rev; rowExists = !!r.data; save(); },
  backup: () => { const d = { ...S }; delete d._rev; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' })); a.download = 'tally-backup-' + today() + '.json'; a.click(); },
  restore: () => $('#rfile').click(),
  chPw: () => form('Change password', [{ n: 'pw', l: 'New password', t: 'password', at: 'minlength="6" autocomplete="new-password"' }], v => sb.auth.updateUser({ password: v.pw }).then(r => alert(r.error ? r.error.message : 'Password updated.'))),
  forgot: async () => { const em = $('#af')?.email?.value?.trim(); if (em) mail = em; if (!em) { msg = 'Enter your email above first.'; return render(); } const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); msg = error ? error.message : 'Check your email for a reset link.'; render(); },
  skipRecovery: () => { recovery = false; msg = ''; render(); },
  close: () => { modal = null; render(); },
  ovc: (d, e) => { const c = e.target.classList; if (c.contains('bd') || (c.contains('ov') && !c.contains('ob'))) acts.close(); },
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

  addAcct: () => form('New account', [{ n: 'name', l: 'Name', v: S.accounts.length ? '' : 'E-Checking' }, tnF(), { n: 'start', l: 'Current balance', t: 'amount', v: 0, opt: 1 }, { n: 'neg', l: 'Balance is negative', t: 'toggle' },
    { n: 'bud', l: 'Include in budget', t: 'toggle', v: 1 }, { n: 'keep', l: 'Keep aside (not budgeted)', t: 'amount', opt: 1, c: 'kp' }, ...intFields()],
    v => { const a = { id: rid(), name: v.name, start: (v.neg == 'y' ? -1 : 1) * Math.abs(+v.start || 0), bud: v.bud == 'y', keep: Math.abs(+v.keep) || 0, fixed: 0, pct: 0, tname: (v.tname || '').trim() }; intSave(a, v); S.accounts.push(a); S.def ||= a.id; }, null,
    f => { f.querySelectorAll('.kp').forEach(x => x.hidden = !f.bud.checked); intLive(f); }),
  editAcct: d => { const a = acc(d.i); form('Edit account', [{ n: 'name', l: 'Name', v: a.name }, { t: 'html', h: `<button type="button" class="gh" data-a="recon" data-k="a" data-i="${a.id}">Reconcile with bank</button>` }, tnF(a), { n: 'start', l: 'Starting balance', t: 'amount', v: Math.abs(a.start), opt: 1 }, { n: 'neg', l: 'Balance is negative', t: 'toggle', v: a.start < 0 },
    { n: 'bud', l: 'Include in budget', t: 'toggle', v: a.bud !== false }, { n: 'keep', l: 'Keep aside (not budgeted)', t: 'amount', opt: 1, v: a.keep || '', c: 'kp' },
    { n: 'def', l: 'Default account', t: 'toggle', v: a.id == S.def }, ...intFields(a)],
    v => { a.name = v.name; a.tname = (v.tname || '').trim(); a.start = (v.neg == 'y' ? -1 : 1) * Math.abs(+v.start || 0); a.bud = v.bud == 'y'; a.keep = Math.abs(+v.keep) || 0; if (v.def == 'y') S.def = a.id; intSave(a, v); },
    S.accounts.length > 1 && (() => { S.accounts = S.accounts.filter(x => x.id != a.id); S.tx = S.tx.filter(t => t.acct != a.id); if (S.def == a.id) S.def = S.accounts[0].id; }),
    f => { f.querySelectorAll('.kp').forEach(x => x.hidden = !f.bud.checked); intLive(f); }); },
  addChar: () => form('New charity', [{ n: 'name', l: 'Name', v: S.charity.length ? '' : 'Tithing' }, { n: 'pct', l: 'Percent of each paycheck', t: 'number', opt: 1, v: S.charity.length ? '' : 10 }, { n: 'fixed', l: 'Fixed amount per paycheck (optional)', t: 'amount', opt: 1 }],
    v => S.charity.push({ id: rid(), name: v.name, pct: Math.abs(+v.pct) || 0, fixed: Math.abs(+v.fixed) || 0 })),
  editChar: d => { const c = S.charity.find(c => c.id == d.i); form('Edit charity', [{ n: 'name', l: 'Name', v: c.name }], v => c.name = v.name, () => S.charity = S.charity.filter(x => x != c)); },
  addCat: () => form('New category', [{ n: 'name', l: 'Name' }, { n: 'color', l: 'Color', t: 'select', o: PAL, v: PAL[S.cats.length % PAL.length][0] }], v => S.cats.push({ id: rid(), name: v.name, color: v.color, envs: [] })),
  editCat: d => { const c = S.cats.find(c => c.id == d.i); form('Edit category', [{ n: 'name', l: 'Name', v: c.name }, { n: 'color', l: 'Color', t: 'select', o: PAL, v: cc(c, S.cats.indexOf(c)) },
    ],
    v => { c.name = v.name; c.color = v.color; }, () => S.cats = S.cats.filter(x => x != c)); },
  addGoal: () => form('New goal', [{ n: 'name', l: 'Name' }, tnF(), { n: 'start', l: 'Starting balance', t: 'amount', v: 0, opt: 1 }, { n: 'target', l: 'Goal amount (optional)', t: 'amount', opt: 1 }, { n: 'by', l: 'Goal date (optional)', t: 'date', opt: 1 }, ...intFields()],
    v => { const g = { id: rid(), name: v.name, target: Math.abs(+v.target) || 0, start: +v.start || 0, by: v.by || '', fixed: 0, pct: 0, tname: (v.tname || '').trim() }; intSave(g, v); S.goals.push(g); }, null, intLive),
  editGoal: d => { const g = S.goals.find(g => g.id == d.i); form('Edit goal', [{ n: 'name', l: 'Name', v: g.name },
    { t: 'html', h: `<div class="gact"><button type="button" class="gh" data-a="goalIn" data-i="${g.id}">Add money</button><button type="button" class="gh" data-a="goalOut" data-i="${g.id}">Take out</button><button type="button" class="gh" data-a="goalRec" data-i="${g.id}">Schedule deposit</button><button type="button" class="gh" data-a="recon" data-k="g" data-i="${g.id}">Reconcile</button></div>` }, tnF(g),
    { n: 'target', l: 'Goal amount (optional)', t: 'amount', opt: 1, v: g.target || '' }, { n: 'by', l: 'Goal date (optional)', t: 'date', opt: 1, v: g.by || '' }, ...intFields(g)],
    v => { g.name = v.name; g.target = Math.abs(+v.target) || 0; g.by = v.by || ''; g.tname = (v.tname || '').trim(); intSave(g, v); },
    () => { const ts = S.tx.filter(t => t.goal == g.id).map(t => t.tid); S.tx = S.tx.filter(t => t.goal != g.id && !ts.includes(t.tid)); S.goals = S.goals.filter(x => x != g);
      S.rec = S.rec.filter(r => r.from != 'g:' + g.id && r.to != 'g:' + g.id); }, intLive); },
  goalIn: d => acts.addTx({ k: 'xfer', to: 'g:' + d.i }),
  goalOut: d => acts.addTx({ k: 'xfer', from: 'g:' + d.i }),
  goalRec: d => recForm({ kind: 'xfer', to: 'g:' + d.i, name: S.goals.find(g => g.id == d.i).name + ' deposit' }, addRecFn),
  addEnv: d => { const c = S.cats.find(c => c.id == d.i); form('New envelope', [{ n: 'name', l: 'Name' }], v => c.envs.push({ id: rid(), name: v.name, fixed: 0, pct: 0 })); },
  editEnv: d => { const [c, e] = findEnv(d.i); form('Edit envelope', [{ n: 'name', l: 'Name', v: e.name }, { n: 'cat', l: 'Category', t: 'select', o: S.cats.map(x => [x.id, x.name]), v: c.id },
    { n: 'roll', l: 'Rollover', t: 'check', v: e.roll !== false },
    { t: 'html', h: `<button type="button" class="gh" data-a="moveEnv" data-i="${e.id}">Move money to another envelope</button>` }],
    v => { e.name = v.name; e.roll = v.roll == 'y'; if (v.cat != c.id) { c.envs = c.envs.filter(x => x != e); S.cats.find(x => x.id == v.cat).envs.push(e); } },
    () => c.envs = c.envs.filter(x => x != e)); },

  pay: (o = {}) => acts.addTx({ ...o, note: o.note || 'Paycheck', k: 'inc' }),
  xfer: () => acts.addTx({ k: 'xfer' }),
  planInfo: () => { modal = { title: 'How the paycheck plan works', sheet: 1, info: 1, fn: () => {}, fields: [{ t: 'html', h: "<p>Charity comes off the top. Fixed amounts fill next, then percentages split what's left.</p>" }] }; render(); },
  info: () => { const env = r2(sum(envs(), eb)), hl = sum(heldTx(), t => t.hold);
    modal = { title: 'How To assign works', sheet: 1, info: 1, fn: () => {}, fields: [{ t: 'html', h: `<p>To assign is money in your budgeted accounts that isn't in an envelope yet.</p>
    <div class="pv">${S.accounts.map(a => `<div><span>${esc(a.name)}${a.bud === false ? ' (not in budget)' : a.keep > 0 ? ' (keeping ' + $$(a.keep) + ' aside)' : ''}</span><b>${$$(budg(a))}</b></div>`).join('')}<div><span>In envelopes</span><b>-${$$(env)}</b></div>${hl ? `<div><span>Held for next month</span><b>-${$$(hl)}</b></div>` : ''}<div class="t"><span>To assign</span><b>${$$(toAssign())}</b></div></div>
    <p>You don't have to budget everything. In Accounts, turn off Include in budget, or keep some money aside, and it won't count here.</p>` }] }; render(); },
  moveEnv: d => { const eo = [['', 'To assign'], ...envO().slice(1)]; form('Move money', [{ n: 'amt', l: 'Amount', t: 'amount' }, { n: 'ef', l: 'From', t: 'select', o: eo, v: d.i },
    { n: 'et', l: 'To', t: 'select', o: eo, v: envs().find(x => x.id != d.i)?.id || '' }, { n: 'date', l: 'Date', t: 'date', v: today() }],
    v => { if (v.ef != v.et) S.tx.push({ id: rid(), date: v.date, acct: S.def, kind: 'move', from: v.ef, to: v.et, m: r2(Math.abs(+v.amt)), amt: 0 }); }); },
  addTx: (o = {}) => { const has = envs().some(e => e.fixed > 0 || e.pct > 0), h = holdO(), fr = o.from || 'a:' + S.def, eo = [['', 'To assign'], ...envO().slice(1)]; form('Add transaction', [
    { n: 'k', l: 'Type', t: 'seg', o: [['spend', 'Debit'], ['inc', 'Deposit'], ['xfer', 'Transfer']], v: o.k || 'spend' },
    { t: 'html', h: `<div class="ac"><label>Description<input name="note" type="text" value="${esc(o.note)}" autocomplete="off" autocapitalize="words"></label><div id="sg" class="sg"><div class="sgi"></div></div></div>` },
    { n: 'amt', l: 'Amount', t: 'amount', v: o.amt },
    { n: 'env', l: 'Envelope', t: 'select', o: envO(), c: 'k_spend' },
    { n: 'acct', l: 'Account', t: 'select', o: accO(), v: o.acct || selA(), c: 'k_spend k_inc' },
    { n: 'from', l: 'From', t: 'select', o: h, v: fr, c: 'k_xfer' }, { n: 'to', l: 'To', t: 'select', o: h, v: o.to || (h.find(x => x[0] != fr) || h[0])[0], c: 'k_xfer' },
    { n: 'xenv', l: 'Take from envelope (optional)', t: 'select', o: [['', 'None'], ...envO().slice(1)], c: 'k_xfer' },
    { n: 'bdone', l: 'Already done at my bank', t: 'check', v: S.bankRemind === false, c: 'k_xfer' },
    { n: 'date', l: 'Date', t: 'date', v: o.date || today() },
    { n: 'dst', l: 'Put it in', t: 'seg', o: [['plan', 'My plan'], ['env', 'An envelope'], ['none', 'To assign']], v: o.dst || (has ? 'plan' : 'none'), c: 'k_inc' },
    { n: 'denv', l: 'Envelope', t: 'select', o: envO().slice(1), c: 'k_inc d_env' },
    ...(S.ahead ? [{ n: 'hold', l: 'Hold for next month', t: 'toggle', v: 1, c: 'k_inc d_hold' }] : []), { t: 'html', h: '<div id="pv" class="k_inc"></div>' }],
    v => { const a = r2(Math.abs(+v.amt));
      if (v.k == 'inc') addInc(a, v.date, v.acct, v.note || 'Deposit', v.dst == 'plan', v.dst == 'env' ? v.denv : null, S.ahead ? v.hold == 'y' : undefined);
      else if (v.k == 'xfer') { if (v.from == v.to) alert('Pick two different places.'); else xfer2(v.from, v.to, a, v.date, v.note, v.xenv, v.bdone == 'y' ? {} : { todo: 1 }); }
      else S.tx.push({ id: rid(), date: v.date, acct: v.acct, kind: 'spend', env: v.env || null, amt: -a, note: v.note });
      o.after?.(); }, null,
    f => { const k = f.k.value, a = +f.amt.value || 0;
      f.querySelectorAll('[class*=k_]').forEach(x => x.hidden = !x.classList.contains('k_' + k));
      f.querySelectorAll('.d_env').forEach(x => x.hidden = !(k == 'inc' && f.dst.value == 'env'));
      f.querySelectorAll('.d_hold').forEach(x => x.hidden = !(k == 'inc' && f.dst.value != 'env'));
      const dst = f.dst.value, hd = f.hold?.checked && k == 'inc' && dst != 'env' && f.date.value && acc(f.acct.value)?.bud !== false && relOf(f.date.value) > today() ? f.date.value : null;
      $('#pv').innerHTML = k == 'inc' && a > 0 && (dst == 'plan' || hd) ? pvH(a, dst == 'plan', f.acct.value, hd) : ''; }); },
  editTx: d => { const t = S.tx.find(t => t.id == d.i), sp = t.kind == 'spend', one = !sp && !t.gid && !t.hold && (t.env || !(t.alloc || []).length), held = t.hold && t.rel > today();
    form(sp ? 'Edit debit' : 'Edit deposit', [
    ...(sp || one ? [{ n: 'amt', l: 'Amount', t: 'amount', v: Math.abs(t.amt) }] : []),
    ...(sp ? [{ n: 'env', l: 'Envelope', t: 'select', o: envO(), v: t.env || '' }] : one ? [{ n: 'env', l: 'Envelope', t: 'select', o: [['', 'To assign'], ...envO().slice(1)], v: t.env || '' }] : []),
    ...(t.goal || (t.gid && !sp) ? [] : [{ n: 'acct', l: 'Account', t: 'select', o: accO(), v: t.acct }]), { n: 'date', l: 'Date', t: 'date', v: t.date }, { n: 'note', l: 'Note', opt: 1, v: t.note }, ...(held ? [{ n: 'hold', l: 'Hold for next month', t: 'toggle', v: 1 }] : [])],
    v => { Object.assign(t, { date: v.date, note: v.note }); if (v.acct) t.acct = v.acct;
      if (held) { t.rel = v.hold == 'y' && relOf(v.date) > today() ? relOf(v.date) : today(); if (t.rel <= today()) t.man = 1; }
      if (sp) { t.amt = -Math.abs(+v.amt); t.env = v.env || null; }
      else if (one) { t.amt = Math.abs(+v.amt); t.env = v.env || null; t.alloc = t.acct && v.env && acc(t.acct)?.bud !== false ? [[v.env, t.amt]] : []; } },
    () => S.tx = S.tx.filter(x => x != t && !(t.kind == 'inc' && t.gid && x.gid == t.gid) && x.src != t.id)); },
  delTx: d => { if (!confirm('Delete this transaction?')) return; const t = S.tx.find(t => t.id == d.i);
    S.tx = S.tx.filter(x => x.id != t.id && !(t.tid && x.tid == t.tid)); save(); render(); },
  assign: () => { const cm = today().slice(0, 7), pm = (([y, m]) => iso(new Date(y, m - 2, 1)).slice(0, 7))(cm.split('-').map(Number)),
      mo = p => t => t.date.startsWith(p), asg = (e, p) => r2(fl(e, mo(p))[0]),
      hasLast = envs().some(e => asg(e, pm) > 0);
    form('Assign money', [
      { t: 'html', h: `<div class="pv t2" id="rem"></div>${hasLast ? '<div class="gact"><button type="button" class="gh" data-a="fill">Fill from my plan</button><button type="button" class="gh" data-a="fillLast">Use last month\'s amounts</button></div>' : '<button type="button" class="gh" data-a="fill">Fill from my plan</button>'}` },
      ...S.cats.map((c, ci) => ({ t: 'html', h: `<section class="ag" style="--c:${cc(c, ci)}"><div class="agh"><h4>${esc(c.name)}</h4><em data-ct="${c.id}"></em></div>${c.envs.map(e => { const bl = eb(e), cur = asg(e, cm), lm = Math.max(0, asg(e, pm));
        return `<div class="ar"><span>${esc(e.name)}${bl != cur ? `<small>${$$(bl)} available</small>` : ''}</span><input class="mny" name="a_${e.id}" type="text" inputmode="numeric" autocomplete="off" placeholder="0.00" value="${mval(cur)}" data-cur="${cur}" data-last="${lm}" data-cat="${c.id}" aria-label="Assign to ${esc(e.name)}"></div>`; }).join('')}</section>` }))],
      v => { for (const e of envs()) { const k = 'a_' + e.id; if (!(k in v)) continue; const d = r2(r2(+v[k] || 0) - asg(e, cm));
          if (d > 0) S.tx.push(mvTx('', e.id, d)); else if (d < 0) S.tx.push(mvTx(e.id, '', -d)); } }, null,
      f => { const A = [...f.querySelectorAll('[name^=a_]')], val = i => +i.value || 0, left = r2(toAssign() + sum(A, i => +i.dataset.cur) - sum(A, val));
        $('#rem').innerHTML = `<span>Left to assign</span><b class="${left < 0 ? 'neg' : ''}">${$$(left)}</b>`;
        f.querySelectorAll('[data-ct]').forEach(el => el.textContent = $$(sum(A.filter(i => i.dataset.cat == el.dataset.ct), val))); }); },
  fill: () => { const m = Object.fromEntries(split(Math.max(0, toAssign())));
    document.querySelectorAll('#mf [name^=a_]').forEach(i => { const x = r2((m[i.name.slice(2)] || 0) + (+i.dataset.cur || 0)); i.value = x ? x.toFixed(2) : ''; }); modal.live($('#mf')); },
  fillLast: () => { document.querySelectorAll('#mf [name^=a_]').forEach(i => i.value = +i.dataset.last > 0 ? (+i.dataset.last).toFixed(2) : ''); modal.live($('#mf')); },

  addRec: () => recForm({}, addRecFn),
  editRec: d => { const r = S.rec.find(r => r.id == d.i); recForm(r, v => Object.assign(r, recOf(v)), () => S.rec = S.rec.filter(x => x != r)); },
  postRec: d => { const r = S.rec.find(r => r.id == d.i);
    if (r.kind == 'inc') return acts.pay({ amt: r.amt, date: r.next, note: r.name, acct: r.acct, after: () => r.next = nxt(r) });
    doPost(r); r.next = nxt(r); save(); render(); },
  skip: d => { const r = S.rec.find(r => r.id == d.i); r.next = nxt(r); save(); render(); },
};

document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) acts[t.dataset.a]?.(t.dataset, e); });
let sgList = [];
const mode_ = a => { const m = {}; a.forEach(x => { if (x != null && x !== '') m[x] = (m[x] || 0) + 1; }); const e = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return e || ['', 0]; };
function hideSg() { const b = $('#sg'); if (!b) return; b.classList.remove('show'); b.parentNode.classList.remove('open'); sgList = []; setTimeout(() => { if (!b.classList.contains('show')) b.firstElementChild.innerHTML = ''; }, 280); }
function showSg(f) {
  const q = f.note.value.trim().toLowerCase(), k = f.k.value, box = $('#sg'); if (!box) return;
  if (!q || k == 'xfer') return hideSg();
  const g = {}; S.tx.forEach((t, i) => { if (t.kind == k && t.note) (g[t.note.toLowerCase()] ||= []).push([t, i]); });
  sgList = Object.entries(g).filter(([key]) => key.includes(q)).map(([key, a]) => { const L = a.map(x => x[0]);
    return { note: L[L.length - 1].note, n: L.length, pre: key.startsWith(q) ? 0 : 1, last: Math.max(...a.map(x => x[1])), env: mode_(L.map(t => t.env))[0], acct: mode_(L.map(t => t.acct))[0], amt: mode_(L.map(t => Math.abs(t.amt))) }; })
    .sort((a, b) => a.pre - b.pre || b.n - a.n || b.last - a.last).slice(0, 4);
  if (!sgList.length) return hideSg();
  box.firstElementChild.innerHTML = sgList.map((x, i) => { const cutAt = x.note.toLowerCase().indexOf(q) + q.length;
    return `<button type="button" data-a="sgPick" data-i="${i}"><i>${ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}</i><span class="sgt">${esc(x.note.slice(0, cutAt))}<b>${esc(x.note.slice(cutAt))}</b></span><small>${[x.env ? envName(x.env) : '', x.amt[1] >= 2 ? $$(+x.amt[0]) : ''].filter(Boolean).join(' · ')}</small></button>`; }).join('');
  box.classList.add('show'); box.parentNode.classList.add('open');
}
document.addEventListener('input', e => { const t = e.target;
  if (t.dataset?.q !== undefined) { txQ = t.value; refreshTbl(); return; }
  if (t.type == 'radio') { const sg = t.closest('.seg'); if (sg) sg.style.setProperty('--k', [...sg.querySelectorAll('input')].indexOf(t)); }
  if (t.name == 'k') hideSg();
  if (t.name == 'note' && t.form && $('#sg')) showSg(t.form);
  if (modal?.live && t.form) modal.live(t.form); });
document.addEventListener('input', e => { if (e.target.classList?.contains('mny')) e.target.value = fmtC(e.target.value); }, true);
document.addEventListener('pointerdown', e => { if (e.target.closest('.sg')) e.preventDefault(); });
document.addEventListener('focusin', e => { const t = e.target; if (t.matches?.('.ar .mny')) setTimeout(() => t.select?.(), 0); });
document.addEventListener('focusout', e => { const t = e.target;
  if (t.name == 'note' && $('#sg')) setTimeout(hideSg, 140);
  if (t.dataset?.q !== undefined && !t.value && txOpen) setTimeout(() => acts.srchx(), 120); });
document.addEventListener('change', e => { if (e.target.id == 'rfile') return restoreFile(e.target); const d = e.target.dataset, v = Math.max(0, +e.target.value || 0);
  if (d.set) { S[d.set] = e.target.checked; save(); return; } if (d.acc !== undefined) S.accent = e.target.value; else if (d.fx) findEnv(d.fx)[1].fixed = v; else if (d.pc) findEnv(d.pc)[1].pct = v; else if (d.sample !== undefined) S.sample = v; else if (d.pf) { const [k, id, fld_] = d.pf.split(':'), o = k == 'a' ? acc(id) : k == 'g' ? S.goals.find(g => g.id == id) : S.charity.find(c => c.id == id); if (o) o[fld_] = v; } else if (d.col) { S.cols ||= {}; S.cols[d.col] = e.target.checked; if (!['date', 'desc', 'env', 'amt', 'bal'].some(k => S.cols[k] !== false)) S.cols[d.col] = true; } else return;
  save(); render(); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(e.target));
  if (e.target.id == 'mf') { const f = modal.fn; modal = null; f(v); save(); render(); }
  if (e.target.id == 'rf') { if (v.pw != v.pw2) { msg = "Passwords don't match."; return render(); } const { error } = await sb.auth.updateUser({ password: v.pw }); if (error) { msg = error.message; return render(); } recovery = false; msg = ''; render(); }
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
  const v = window.visualViewport; if (!v || drag?.on) return;
  document.querySelectorAll('.ov').forEach(o => { o.style.top = v.offsetTop + 'px'; o.style.height = v.height + 'px'; o.style.bottom = 'auto'; });
}
window.visualViewport?.addEventListener('resize', fitOv); window.visualViewport?.addEventListener('scroll', fitOv);
let drag = null, raf = 0;
const small = () => !matchMedia('(min-width:721px)').matches;
document.addEventListener('touchstart', e => {
  const h = e.target.closest('.ov:not(.ob) .grab, .ov:not(.ob) .md > h3'); if (!h || !modal || !small()) return;
  const md = h.closest('.md');
  drag = { md, bd: md.parentElement.querySelector('.bd'), y0: e.touches[0].clientY, dy: 0, t: Date.now(), on: false };
  md.style.willChange = 'transform';
}, { passive: true });
document.addEventListener('touchmove', e => {
  if (!drag) return; e.preventDefault();
  drag.dy = Math.max(0, e.touches[0].clientY - drag.y0);
  if (!drag.on) { if (drag.dy < 3) return; drag.on = true; drag.md.style.animation = 'none'; }
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!drag) return;
    drag.md.style.transform = `translate3d(0,${drag.dy}px,0)`; if (drag.bd) drag.bd.style.opacity = 1 - Math.min(1, drag.dy / 420); });
}, { passive: false });
const endDrag = () => {
  if (!drag) return; const { md, bd, dy, t, on } = drag; drag = null; md.style.willChange = ''; if (!on) return;
  md.style.transition = 'transform .24s cubic-bezier(.2,.8,.2,1)'; if (bd) bd.style.transition = 'opacity .24s';
  if (dy > 90 || dy / (Date.now() - t) > 0.6) { md.style.transform = 'translate3d(0,100%,0)'; if (bd) bd.style.opacity = 0; setTimeout(() => acts.close(), 220); }
  else { md.style.transform = ''; if (bd) bd.style.opacity = ''; }
};
document.addEventListener('touchend', endDrag); document.addEventListener('touchcancel', endDrag);

/* ---------- drag to reorder (edit mode) ---------- */
let dg = null;
const cardsAll = () => [...document.querySelectorAll('.cat[data-cid]:not(.src)')];
const EASE = 'cubic-bezier(.2,.8,.2,1)';
function flip(mutate) {
  const cards = cardsAll(), rowsOf = c => [...c.querySelectorAll('.env:not(.src),.add')];
  const A = new Map(cards.map(c => [c, { t: c.getBoundingClientRect().top, h: c.offsetHeight, rows: new Map(rowsOf(c).map(r => [r, r.getBoundingClientRect().top])) }]));
  mutate();
  cards.forEach(c => { clearTimeout(c._t); [c, ...rowsOf(c)].forEach(x => { x.style.transition = 'none'; x.style.transform = ''; }); c.style.height = ''; c.style.overflow = ''; });
  const moves = cards.map(c => { const f = A.get(c), t1 = c.getBoundingClientRect().top, h1 = c.offsetHeight, rs = [];
    if (f.t != t1) c.style.transform = `translate3d(0,${f.t - t1}px,0)`;
    if (f.h != h1) { c.style.height = f.h + 'px'; c.style.overflow = 'hidden'; }
    rowsOf(c).forEach(r => { if (!f.rows.has(r)) return; const d = (f.rows.get(r) - f.t) - (r.getBoundingClientRect().top - t1); if (d) { r.style.transform = `translate3d(0,${d}px,0)`; rs.push(r); } });
    return [c, rs, h1]; });
  void document.body.offsetHeight;
  moves.forEach(([c, rs, h1]) => { c.style.transition = `transform .25s ${EASE}, height .25s ${EASE}`; c.style.transform = ''; if (c.style.height) c.style.height = h1 + 'px';
    rs.forEach(r => { r.style.transition = `transform .25s ${EASE}`; r.style.transform = ''; });
    c._t = setTimeout(() => { c.style.transition = c.style.height = c.style.overflow = ''; rs.forEach(r => r.style.transition = ''); }, 280); });
}
function dgPlace() {
  const { ph, y, isCat } = dg; let parent, ref;
  const cs = cardsAll(); if (!cs.length) return;
  if (isCat) {
    ref = cs.find(c => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; }) || null;
    parent = cs[0].parentNode;
    if (!ref) ref = cs[cs.length - 1].nextSibling;
  } else {
    const tgt = cs.find(c => { const r = c.getBoundingClientRect(); return y >= r.top && y <= r.bottom; })
      || cs.reduce((b, c) => { const r = c.getBoundingClientRect(), d = Math.abs(y - (r.top + r.height / 2)); return !b || d < b.d ? { c, d } : b; }, null)?.c;
    if (!tgt) return; parent = tgt;
    ref = [...tgt.querySelectorAll('.env:not(.src)')].find(r => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; }) || tgt.querySelector('.add');
  }
  if (ref === ph || (ph.parentNode === parent && ph.nextSibling === ref)) return;
  flip(() => parent.insertBefore(ph, ref));
}
function dgFrame() {
  if (!dg) return; dg.raf = 0;
  dg.fl.style.transform = `translate3d(0,${dg.y - dg.dy - dg.top}px,0) scale(1.02)`;
  dg.sc = dg.y < 100 ? -1 : dg.y > innerHeight - 160 ? 1 : 0;
  dgPlace(); if (dg.sc && !dg.sraf) dg.sraf = requestAnimationFrame(dgScroll);
}
function dgScroll() { if (!dg) return; dg.sraf = 0; if (!dg.sc) return; scrollBy(0, dg.sc * 14); dgPlace(); dg.sraf = requestAnimationFrame(dgScroll); }
document.addEventListener('pointerdown', e => {
  const g = e.target.closest('.grip'); if (!g || !editMode || dg || g.closest('.leaving')) return;
  e.preventDefault();
  const isCat = g.dataset.drag == 'cat', el = g.closest(isCat ? '.cat' : '.env'), r = el.getBoundingClientRect();
  const ph = document.createElement('div'); ph.className = 'ph' + (isCat ? ' phc' : ''); ph.style.height = r.height + 'px';
  const fl = el.cloneNode(true); ['data-cid', 'data-eid', 'data-a'].forEach(a => fl.removeAttribute(a)); fl.classList.add('lift');
  fl.style.setProperty('--c', getComputedStyle(el.closest('.cat')).getPropertyValue('--c'));
  Object.assign(fl.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
  document.body.appendChild(fl); el.before(ph); el.classList.add('src');
  dg = { isCat, el, ph, fl, id: isCat ? el.dataset.cid : el.dataset.eid, dy: e.clientY - r.top, top: r.top, y: e.clientY, pid: e.pointerId, raf: 0, sraf: 0, sc: 0 };
  dgFrame();
});
document.addEventListener('pointermove', e => { if (dg && e.pointerId == dg.pid) { dg.y = e.clientY; if (!dg.raf) dg.raf = requestAnimationFrame(dgFrame); } });
const dgEnd = ev => {
  if (!dg || ev.pointerId != dg.pid) return; const d = dg; dg = null; cancelAnimationFrame(d.raf); cancelAnimationFrame(d.sraf);
  const r = d.ph.getBoundingClientRect();
  d.fl.style.transition = `transform .26s ${EASE}, box-shadow .26s`; d.fl.style.transform = `translate3d(0,${r.top - d.top}px,0) scale(1)`; d.fl.style.boxShadow = '0 1px 2px #0b162312';
  if (d.isCat) { const ids = [...document.querySelectorAll('.cat[data-cid]:not(.src), .phc')].map(x => x == d.ph ? d.id : x.dataset.cid); S.cats = ids.map(i => S.cats.find(c => c.id == i)); }
  else { const tgt = d.ph.closest('.cat'), [c, e0] = findEnv(d.id), t = S.cats.find(x => x.id == tgt.dataset.cid), i = [...tgt.querySelectorAll('.env:not(.src), .ph')].indexOf(d.ph);
    c.envs = c.envs.filter(x => x != e0); t.envs.splice(i, 0, e0); }
  save(); setTimeout(() => { render(); d.fl.remove(); }, 270);
};
document.addEventListener('pointerup', dgEnd); document.addEventListener('pointercancel', dgEnd);
render();