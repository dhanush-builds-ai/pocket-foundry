/* PocketFoundry v0.1 — core: helpers, entity rendering, router, shell interactions. Reads data.js. */

/* ---------- DOM + markup helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<i data-lucide="${n}"${cls ? ` class="${cls}"` : ''}></i>`;
const badge = (t, tone = 'gray', dot = false, cls = '') => `<span class="badge t-${tone} ${cls}">${dot ? '<span class="d"></span>' : ''}${t}</span>`;
const bar = (p, tone = 'blue', cls = '') => `<div class="bar t-${tone} ${cls}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
const ring = (p, tone = 'blue', size = 56) => `<div class="ring t-${tone}" style="--p:${p};--s:${size}px" data-v="${p}%"></div>`;
const tile = (icon, tone = 'blue', cls = '') => `<span class="tile t-${tone} ${cls}">${ic(icon)}</span>`;
const tabBar = (cls, items, { active = 0, group = '', on = '', style = '' } = {}) =>
  `<div class="${cls}"${group ? ` data-tabs="${group}"` : ''}${on ? ` data-on="${on}"` : ''}${style ? ` style="${style}"` : ''}>${items.map((t, i) => {
    const [label, n] = [].concat(t);
    return `<button class="${i === active ? 'active' : ''}">${label}${n != null ? ` <span class="cnt">${n}</span>` : ''}</button>`;
  }).join('')}</div>`;
const tabs = (items, o) => tabBar('tabs', items, o);
const seg = (items, o) => tabBar('seg', items, o);
const pane = (group, i, html, active = i === 0) => `<div data-pane="${group}:${i}"${active ? '' : ' hidden'}>${html}</div>`;
const pros = list => `<ul class="pros">${list.map(p => p[0] === '-' ? `<li class="con">${ic('minus')}${p.slice(1)}</li>` : `<li>${ic('check')}${p}</li>`).join('')}</ul>`;
const avatar = (txt, tone = 'blue', cls = '') => `<span class="avatar t-${tone} ${cls}" style="background:var(--cb);color:var(--ct)">${txt}</span>`;
const pageHead = (title, sub, actions = '') => `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
const crumb = (...parts) => `<div class="crumb">${parts.map(p => Array.isArray(p) ? `<a data-go="${p[1]}">${p[0]}</a>` : p).join('<span>/</span>')}</div>`;
const money = n => '$' + (+n || 0).toFixed(2);
const hrs = n => (+n || 0).toFixed(1) + 'h';
const icons = () => lucide.createIcons();

let toastT;
function toast(msg, icon = 'circle-check') {
  const t = $('#toast');
  t.innerHTML = ic(icon) + `<span>${esc(msg)}</span>`;
  lucide.createIcons({ nodes: [t] });
  t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- entity rendering (use these everywhere so every id is clickable and traceable) ---------- */
const ROUTE_OF = { VIS: 'vision', CON: 'vision', SPEC: 'specs', SC: 'specs', ADR: 'adrs', PBI: 'backlog', C: 'runs', F: 'reviews', T: 'reviews', DEC: 'inbox', CR: 'inbox', GATE: 'inbox', REL: 'trace', TKT: 'tickets', DEBT: 'reviews' };
const routeFor = id => {
  const t = nodeType(id), r = ROUTE_OF[t] || 'trace';
  if (t === 'SC') return 'specs/' + byId(id).spec;
  if (t === 'C') return 'runs/' + byId(id).pbi;
  if (t === 'T' || t === 'DEBT') return 'reviews/' + byId(id).pbi;
  if (t === 'VIS' || t === 'CON' || t === 'REL') return r;
  return r + '/' + id;
};
/* ref('PBI-102') -> clickable chip with type colour; ref(id, true) adds the title */
const ref = (id, withTitle = false) => {
  const n = byId(id); if (!n) return `<span class="ref t-gray">${esc(id)}</span>`;
  const [, icon, tone] = TYPE_META[nodeType(id)] || ['', 'circle', 'gray'];
  return `<a class="ref t-${tone}" data-go="${routeFor(id)}" title="${esc(n.title || n.name || n.msg || id)}">${ic(icon)}${id.replace(/^C-/, '')}${withTitle ? `<span class="ref-t">${esc(n.title || n.name || n.msg)}</span>` : ''}</a>`;
};
const traceBtn = id => `<button class="btn sm" data-go="trace/${id}" title="Open in Trace Explorer">${ic('git-fork')}Trace</button>`;
/* who('priya') or who({kind,id}) -> avatar + name; agents show their icon */
const who = (a, withName = true) => {
  const id = a && typeof a === 'object' ? a.id : a;
  if (!id) return `<span class="who muted">${avatar('?', 'gray', 'sm')}${withName ? 'Unassigned' : ''}</span>`;
  if (id === 'system') return `<span class="who">${tile('cpu', 'gray', 'sm round')}${withName ? 'system' : ''}</span>`;
  const x = actor(id); if (!x) return esc(id);
  return isAgent(id)
    ? `<span class="who" title="${esc(x.role)} · ${esc(x.model)}">${tile(x.icon, x.tone, 'sm round')}${withName ? `<span>${esc(x.name)}</span>` : ''}</span>`
    : `<span class="who" title="${esc(x.role)}">${avatar(x.initials, x.tone, 'sm')}${withName ? `<span>${esc(x.name)}</span>` : ''}</span>`;
};
const kindBadge = id => isAgent(id) ? badge('Agent', 'purple', false, 'sq') : id === 'system' ? badge('System', 'gray', false, 'sq') : badge('Human', 'blue', false, 'sq');
const STATUS_TONE = {
  done: 'green', 'in-progress': 'blue', review: 'purple', todo: 'gray', blocked: 'red',
  Approved: 'green', Accepted: 'green', 'In review': 'purple', Draft: 'gray', Proposed: 'orange', Released: 'teal', Superseded: 'gray',
  open: 'orange', resolved: 'green', disputed: 'red', pending: 'orange', passed: 'green', passing: 'green', failing: 'red', released: 'teal', planned: 'gray',
  high: 'red', medium: 'orange', low: 'blue',
};
const statusBadge = s => badge(String(s).replace('-', ' '), STATUS_TONE[s] || 'gray', true);
const stageOf = id => STAGES.find(s => s.id === id);
/* everything waiting on a human review, enriched with REVIEW_META and ordered by risk, then reading time */
const pendingReview = () => [
  ...GATES.filter(g => g.status === 'pending' || g.status === 'blocked'), ...DECISIONS.filter(d => d.status === 'pending'),
  ...CRS.filter(c => c.status === 'pending'), ...PBIS.filter(p => p.status === 'review'),
].map(n => ({ node: n, meta: REVIEW_META[n.id] || { risk: 'low', read: 2, blocks: [], tldr: n.title || n.subject, summary: [], changed: [] } }))
  .sort((a, b) => riskRank(a.meta.risk) - riskRank(b.meta.risk) || a.meta.read - b.meta.read);
const stageBadge = id => { const s = stageOf(id); return s ? `<span class="badge t-${s.tone} sq">${ic(s.icon)}${s.name}</span>` : ''; };

/* SDLC stepper. current = stage id; done = stage ids already passed. Locked stages cannot be clicked. */
const sdlcStepper = (current, { path = STAGES.map(s => s.id), onClick = '' } = {}) => {
  const ci = path.indexOf(current);
  return `<div class="stepper">${path.map((sid, i) => {
    const s = stageOf(sid), st = i < ci ? 'done' : i === ci ? 'cur' : 'locked';
    return `<button class="step ${st}" ${onClick ? `data-act="${onClick}" data-stage="${sid}"` : ''} title="${st === 'locked' ? 'Locked until “' + STAGES[stageIdx(sid) - 1]?.gate + '” passes' : s.gate}">
      <span class="lbl"><span class="num">${st === 'done' ? ic('check') : st === 'locked' ? ic('lock') : i + 1}</span>${s.name}</span>${bar(st === 'done' ? 100 : st === 'cur' ? 50 : 0, st === 'done' ? 'green' : 'blue')}</button>`;
  }).join('')}</div>`;
};
/* gate checklist from booleans */
const gateChecklist = (stageId, states) => `<div class="gate-list">${stageOf(stageId).checks.map((c, i) => {
  const ok = states ? !!states[i] : true;
  return `<div class="${ok ? 'ok' : 'no'}">${ic(ok ? 'circle-check' : 'circle-x')}<span>${c}</span></div>`;
}).join('')}</div>`;
const msg = m => m.me
  ? `<div class="msg me">${avatar('D', 'blue', 'sm')}<div style="max-width:85%"><div class="who-l">You <span>${m.time || 'now'}</span></div><div class="bubble">${m.html}</div></div></div>`
  : `<div class="msg">${tile(m.icon || 'bot', m.tone || 'orange', 'sm round')}<div class="grow"><div class="who-l">${m.who}<span>${m.time || 'now'}</span></div><div class="bubble">${m.html}</div>${m.extra || ''}</div></div>`;

/* ---------- router ---------- */
const VIEWS = {};
const view = (name, def) => (VIEWS[name] = def);
const ACT = {};
const TICK = new Set();
const live = fn => TICK.add(fn);
setInterval(() => TICK.forEach(f => f()), 3000);
let ROUTE = '';
const NAV = [
  [null, [['home', 'Home', 'layout-dashboard'], ['desk', 'Review Desk', 'glasses', () => pendingReview().length], ['tickets', 'Tickets', 'ticket', () => TICKETS.filter(t => t.status === 'new' || t.status === 'needs-info').length], ['guide', 'Guided Session', 'messages-square']]],
  ['Define', [['vision', 'Vision & Constitution', 'scroll-text'], ['specs', 'Specs', 'file-check'], ['architecture', 'Architecture', 'blocks'], ['adrs', 'ADRs', 'network']]],
  ['Deliver', [['backlog', 'Backlog (PBIs)', 'list-checks'], ['runs', 'Runs', 'hammer'], ['reviews', 'Reviews', 'swords']]],
  ['Govern', [['inbox', 'Inbox', 'inbox'], ['trace', 'Trace Explorer', 'git-fork'], ['cost', 'Cost & Time', 'chart-column'], ['audit', 'Audit Log', 'shield-check']]],
  [null, [['settings', 'Settings', 'settings']]],
];
const SETTINGS_SUB = [['settings', 'SDLC Policy'], ['settings/rules', 'Agent Rules'], ['settings/models', 'Models & Routing'], ['settings/agents', 'Agents & Runtimes'], ['settings/integrations', 'Integrations']];
function renderNav(active, route) {
  $('#nav').innerHTML = NAV.map(([label, items]) => (label ? `<div class="nav-label">${label}</div>` : '') + items.map(([k, l, i, n]) => {
    const cnt = n ? n() : 0;
    let html = `<a data-go="${k}" class="${active === k ? 'active' : ''}"${active === k ? ' aria-current="page"' : ''}>${ic(i)}${l}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</a>`;
    if (k === 'settings' && active === 'settings') html += `<div class="subnav">${SETTINGS_SUB.map(([r, t]) => `<a data-go="${r}" class="${route === r ? 'active' : ''}">${t}</a>`).join('')}</div>`;
    return html;
  }).join('')).join('');
  const t = totals();
  $('#sideTotals').innerHTML = `<div class="r"><span>Spent</span><span class="b">${money(t.cost)} / $${PROJECT.budget}</span></div>${bar(t.cost / PROJECT.budget * 100, 'purple', 'thin')}
    <div class="r mt-s"><span>Agent time</span><span>${hrs(t.agentH)}</span></div><div class="r"><span>Human time</span><span>${hrs(t.humanH)}</span></div>
    <div class="r"><span>Audit chain</span><span>${verifyChain() === -1 ? badge('Intact', 'green', true) : badge('Broken', 'red', true)}</span></div>`;
}
function go(route) { try { history.pushState(null, '', '#' + route); } catch {} render(route); }
function render(route = location.hash.slice(1) || 'home') {
  const [name, ...rest] = route.split('/');
  const param = rest.join('/');
  const v = VIEWS[name] || VIEWS.home;
  TICK.clear(); ROUTE = route; closeAll();
  document.body.classList.remove('nav-open');
  try {
    $('#view').innerHTML = v ? v.render(param) : '<div class="empty">Loading…</div>';
  } catch (err) {
    console.error(err);
    $('#view').innerHTML = `<div class="empty">${ic('triangle-alert')}<b>This screen failed to render</b><span class="mono small">${esc(err.message)}</span></div>`;
  }
  renderNav(v?.nav || name, route);
  document.title = `${(typeof v?.title === 'function' ? v.title(param) : v?.title) || 'PocketFoundry'} · PocketFoundry v0.1`;
  icons();
  try { v?.mount?.(param); } catch (err) { console.error(err); }
  icons();
  window.scrollTo(0, 0);
}
/* re-render current route, keeping scroll position (use after mutating data) */
function refresh() { const y = scrollY; render(ROUTE); window.scrollTo(0, y); }
addEventListener('popstate', () => render());

/* ---------- delegated interactions ---------- */
document.addEventListener('click', e => {
  const t = e.target;
  const tb = t.closest('.tabs > button, .seg > button');
  if (tb) {
    const box = tb.parentElement, i = [...box.children].indexOf(tb);
    [...box.children].forEach(b => b.classList.toggle('active', b === tb));
    if (box.dataset.tabs) $$(`[data-pane^="${box.dataset.tabs}:"]`).forEach(p => (p.hidden = p.dataset.pane !== `${box.dataset.tabs}:${i}`));
    if (box.dataset.on) ACT[box.dataset.on]?.(tb, i);
  }
  const pick = t.closest('[data-pick]');
  if (pick) $$(`[data-pick="${pick.dataset.pick}"]`).forEach(x => x.classList.toggle('sel', x === pick));
  const m = t.closest('[data-menu]');
  $$('.menu.open').forEach(x => { if (!m || x.id !== m.dataset.menu) x.classList.remove('open'); });
  if (m) { $('#' + m.dataset.menu).classList.toggle('open'); return; }
  const a = t.closest('[data-act]');
  if (a) ACT[a.dataset.act]?.(a, e);
  const g = t.closest('[data-go]');
  if (g && !t.closest('.no-go')) { e.preventDefault(); go(g.dataset.go); }
  const ts = t.closest('[data-toast]');
  if (ts) toast(ts.dataset.toast);
});
function closeAll() { $$('.drawer.open, .palette.open, .scrim.open').forEach(x => x.classList.remove('open')); }
function openDrawer(html) {
  const d = $('#sideDrawer');
  d.innerHTML = html; icons(); closeAll();
  d.classList.add('open'); $('#scrim').classList.add('open');
}
const drawerHead = (icon, tone, title, sub) => `<div class="drawer-h">${tile(icon, tone, 'sm')}<div><h3>${title}</h3>${sub ? `<small class="muted">${sub}</small>` : ''}</div><button class="iconbtn ml" data-act="closeAll" aria-label="Close">${ic('x')}</button></div>`;
ACT.closeAll = closeAll;
ACT.burger = () => document.body.classList.toggle('nav-open');

/* command palette: screens + every trace node id */
let palSel = 0;
function renderPal() {
  const q = $('#palIn').value.toLowerCase();
  const screens = Object.entries(VIEWS).filter(([, v]) => v.palette !== false).map(([k, v]) => [typeof v.title === 'function' ? v.title('') : v.title, k, v.icon || 'file']);
  const nodes = ALL().filter(n => /^(SPEC|ADR|PBI|DEC|CR|F|TKT|DEBT)-/.test(n.id)).map(n => [`${n.id} · ${n.title}`, routeFor(n.id), (TYPE_META[nodeType(n.id)] || [])[1] || 'circle']);
  const match = ([t]) => t.toLowerCase().includes(q);
  const groups = [['Screens', screens.filter(match)], ['Trace nodes', nodes.filter(match).slice(0, 12)]];
  let i = 0;
  $('#palList').innerHTML = groups.map(([g, items]) => items.length ? `<div class="pg">${g}</div>` + items.map(([t, r, icn]) => `<button data-go="${r}" class="${i++ === palSel ? 'on' : ''}">${ic(icn)}${esc(t)}<small>${r}</small></button>`).join('') : '').join('') || '<div class="empty">No matches</div>';
  icons();
}
ACT.palette = () => { closeAll(); $('#palette').classList.add('open'); $('#scrim').classList.add('open'); $('#palIn').value = ''; palSel = 0; renderPal(); $('#palIn').focus(); };
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').classList.contains('open') ? closeAll() : ACT.palette(); }
  if (e.key === 'Escape') { closeAll(); $$('.menu.open').forEach(x => x.classList.remove('open')); }
  if ($('#palette').classList.contains('open')) {
    const btns = $$('#palList button');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length; btns.forEach((b, i) => b.classList.toggle('on', i === palSel)); btns[palSel]?.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); btns[palSel]?.click(); }
  }
});
function boot() {
  $('#palIn').addEventListener('input', () => { palSel = 0; renderPal(); });
  icons(); render();
}
