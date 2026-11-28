/* PocketFoundry mockup — core: helpers, shared data, router, shell interactions */

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (n, cls = '') => `<i data-lucide="${n}"${cls ? ` class="${cls}"` : ''}></i>`;
const badge = (t, tone = 'gray', dot = false, cls = '') => `<span class="badge t-${tone} ${cls}">${dot ? '<span class="d"></span>' : ''}${t}</span>`;
const bar = (p, tone = 'blue', attr = '', cls = '') => `<div class="bar t-${tone} ${cls}"><i style="width:${p}%" ${attr}></i></div>`;
const ring = (p, tone = 'blue', size = 56, attr = '') => `<div class="ring t-${tone}" style="--p:${p};--s:${size}px" data-v="${p}%" ${attr}></div>`;
const tile = (icon, tone = 'blue', cls = '') => `<span class="tile t-${tone} ${cls}">${ic(icon)}</span>`;
const tabBar = (cls, items, { active = 0, group = '', on = '', style = '' } = {}) =>
  `<div class="${cls}"${group ? ` data-tabs="${group}"` : ''}${on ? ` data-on="${on}"` : ''}${style ? ` style="${style}"` : ''}>${items.map((t, i) => {
    const [label, n] = [].concat(t);
    return `<button class="${i === active ? 'active' : ''}">${label}${n != null ? ` <span class="cnt">${n}</span>` : ''}</button>`;
  }).join('')}</div>`;
const tabs = (items, o) => tabBar('tabs', items, o);
const seg = (items, o) => tabBar('seg', items, o);
const pane = (group, i, html, active = i === 0) => `<div data-pane="${group}:${i}"${active ? '' : ' hidden'}>${html}</div>`;
const spark = (pts, tone = 'green') => {
  const max = Math.max(...pts), min = Math.min(...pts), d = pts.map((p, i) => `${i ? 'L' : 'M'}${(i / (pts.length - 1) * 90).toFixed(1)} ${(22 - (p - min) / (max - min || 1) * 20).toFixed(1)}`).join('');
  return `<svg class="spark t-${tone}" viewBox="0 0 90 24"><path d="${d}"/></svg>`;
};
const pros = list => `<ul class="pros">${list.map(p => p[0] === '-' ? `<li class="con">${ic('minus')}${p.slice(1)}</li>` : `<li>${ic('check')}${p}</li>`).join('')}</ul>`;
const avatar = (txt, tone = 'blue', cls = '') => `<span class="avatar t-${tone} ${cls}" style="background:var(--cb);color:var(--ct)">${txt}</span>`;
const pageHead = (title, sub, actions = '', extra = '') => `<div class="page-head"><div>${extra}<h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
const crumb = (...parts) => `<div class="crumb">${parts.map(p => Array.isArray(p) ? `<a data-go="${p[1]}">${p[0]}</a>` : p).join('<span>/</span>')}</div>`;

let toastT;
function toast(msg, icon = 'circle-check') {
  const t = $('#toast');
  t.innerHTML = ic(icon) + `<span>${esc(msg)}</span>`;
  lucide.createIcons({ nodes: [t] });
  t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400);
}
const icons = () => lucide.createIcons();

/* ---------- shared mock data ---------- */
const ROLES = [
  { id: 'steward', name: 'Product Steward', desc: 'Product sense, requirements, trade-offs', icon: 'lightbulb', tone: 'orange', model: 'Claude 3.5 Sonnet', share: 28, cost: 13.61, tools: ['globe', 'file-text', 'git-branch'], approval: true },
  { id: 'researcher', name: 'Researcher', desc: 'Tech research, best practices', icon: 'search', tone: 'sky', model: 'Gemini 1.5 Pro', share: 18, cost: 8.75, tools: ['globe', 'book-open', 'file-text'], approval: false },
  { id: 'architect', name: 'Architect', desc: 'HLD, design decisions', icon: 'drafting-compass', tone: 'green', model: 'Claude 3.5 Sonnet', share: 22, cost: 10.69, tools: ['globe', 'file-text', 'network'], approval: true },
  { id: 'builder', name: 'Builder', desc: 'Implementation, code changes', icon: 'hammer', tone: 'purple', model: 'Qwen 2.5 Coder 32B', share: 20, cost: 9.72, tools: ['terminal', 'git-branch', 'file-code'], approval: false },
  { id: 'tester', name: 'Test Engineer', desc: 'Tests, debugging, validation', icon: 'flask-conical', tone: 'pink', model: 'Claude 3.5 Haiku', share: 6, cost: 2.9, tools: ['terminal', 'flask-conical', 'bug'], approval: false },
  { id: 'security', name: 'Security Engineer', desc: 'SAST, dependency, security', icon: 'shield', tone: 'teal', model: 'Claude 3.5 Haiku', share: 4, cost: 1.95, tools: ['shield', 'package', 'key-round'], approval: true },
  { id: 'reviewer', name: 'Reviewer', desc: 'Adversarial review, quality checks', icon: 'scan-eye', tone: 'purple', model: 'Claude 3.5 Sonnet', share: 2, cost: 0.98, tools: ['git-pull-request', 'file-code', 'message-square'], approval: true },
];
const MODELS = ['Claude 3.5 Sonnet', 'Claude 3.5 Haiku', 'Claude 3 Opus', 'GPT-4o', 'GPT-4o mini', 'o1-preview', 'Gemini 1.5 Pro', 'Gemini 1.5 Flash', 'Qwen 2.5 Coder 32B', 'DeepSeek R1', 'Llama 3.3 70B'];

const AGENTS = [
  { id: 'orchestrator-agent', desc: 'Plans, delegates and monitors tasks', icon: 'workflow', tone: 'blue', status: 'Running', model: 'Claude 3.5 Sonnet', runtime: '12m 34s', load: 62, task: 'Coordinating run #42', role: 'steward' },
  { id: 'research-agent', desc: 'Researches technical documentation', icon: 'search', tone: 'sky', status: 'Running', model: 'GPT-4o', runtime: '6m 12s', load: 45, task: 'Comparing OAuth libraries', role: 'researcher' },
  { id: 'arch-agent', desc: 'System design, architecture diagrams', icon: 'drafting-compass', tone: 'green', status: 'Waiting', model: 'Claude 3.5 Sonnet', runtime: '4m 02s', load: 20, task: 'Awaiting session storage decision', role: 'architect' },
  { id: 'code-agent', desc: 'Implements tasks and writes code', icon: 'code-xml', tone: 'purple', status: 'Working', model: 'Qwen Coder 72B', runtime: '3m 21s', load: 78, task: 'Implement callback handler', role: 'builder' },
  { id: 'test-agent', desc: 'Runs tests and fixes issues', icon: 'flask-conical', tone: 'pink', status: 'Idle', model: 'Claude 3.5 Haiku', runtime: '—', load: 0, task: 'Waiting for implementation', role: 'tester' },
  { id: 'security-agent', desc: 'Security review, dependency checks', icon: 'shield', tone: 'teal', status: 'Queued', model: 'Claude 3.5 Haiku', runtime: '—', load: 0, task: 'Queued: dependency scan', role: 'security' },
  { id: 'review-agent', desc: 'Reviews code and suggests improvements', icon: 'scan-eye', tone: 'orange', status: 'Error', model: 'Claude 3.5 Sonnet', runtime: '1m 44s', load: 0, task: 'Rate limited by provider — retrying', role: 'reviewer' },
];
const STATUS_TONE = { Running: 'green', Working: 'blue', Active: 'green', Waiting: 'orange', Idle: 'gray', Queued: 'purple', Error: 'red', Paused: 'gray' };
const agentById = id => AGENTS.find(a => a.id === id) || AGENTS[3];

const DECISIONS = [
  {
    id: 1, title: 'Choose session storage strategy', agent: 'arch-agent', time: '10:26 AM', stage: 'Architecture', status: 'pending',
    q: 'We found two viable options for storing OAuth sessions. Which approach would you prefer?',
    options: [
      { k: 'A', name: 'JWT (Stateless)', pros: ['Simpler setup', 'Scales easily', 'No database required', 'Shorter session payload'] },
      { k: 'B', name: 'Database (Stateful)', pros: ['Better security control', 'Easy session revocation', 'Supports device sessions', 'Matches existing pattern'] },
    ],
    rec: 'B', recText: 'Based on your codebase, option B aligns better with the existing session management and provides easier revocation, but option A would be simpler to implement initially.',
    impact: [['Implementation Effort', '~2 hours', 'B is +1 hour', 'calendar-clock', 'blue'], ['Security', 'Higher', 'B has better control', 'shield-check', 'green'], ['Future Flexibility', 'Higher', 'B is more extensible', 'shield-plus', 'purple']],
  },
  {
    id: 2, title: 'File storage for vendor media', agent: 'arch-agent', time: '10:24 AM', stage: 'Architecture', status: 'pending',
    q: 'Which approach should we use for handling file storage for vendor media (images, PDFs)?',
    options: [
      { k: 'A', name: 'S3 / MinIO', tag: 'Recommended', pros: ['Cost effective', 'Scales easily', 'Simple integration', 'Industry validated'] },
      { k: 'B', name: 'Store in Database', pros: ['Simpler setup', 'Transactional consistency', 'No extra infra', '-Higher DB size'] },
      { k: 'C', name: 'External CDN', pros: ['Better global performance', 'Optimized for media', '-Additional cost', '-Extra integration work'] },
    ],
    rec: 'A', recText: 'Option A aligns best with scalability and cost. Start with S3 (or MinIO for local) and add a CDN later if needed.',
    impact: [['Implementation Effort', '~3 hours', 'C is +4 hours', 'calendar-clock', 'blue'], ['Monthly Cost', '~$4', 'C adds ~$20/mo', 'coins', 'green'], ['Performance', 'Good', 'C is best globally', 'gauge', 'purple']],
  },
  {
    id: 3, title: 'Tenancy model for agencies', agent: 'pm-agent', time: '09:58 AM', stage: 'Product', status: 'resolved', chosen: 'A',
    q: 'Should agencies share a single database schema or be isolated?',
    options: [
      { k: 'A', name: 'Shared schema + tenant_id', pros: ['Cheapest to run', 'Simple migrations', 'Row-level security'] },
      { k: 'B', name: 'Schema per tenant', pros: ['Stronger isolation', '-Complex migrations'] },
      { k: 'C', name: 'Database per tenant', pros: ['Maximum isolation', '-High ops cost'] },
    ],
    rec: 'A', recText: 'For an MVP with small agencies, a shared schema with row-level security is the pragmatic choice.',
    impact: [['Effort', '~1 day', 'C is +4 days', 'calendar-clock', 'blue'], ['Isolation', 'Medium', 'C is highest', 'shield-check', 'green'], ['Ops Cost', 'Low', 'C is highest', 'coins', 'purple']],
  },
  {
    id: 4, title: 'Approve tech stack selection', agent: 'arch-agent', time: '09:40 AM', stage: 'Architecture', status: 'resolved', chosen: 'A',
    q: 'Confirm the proposed stack before implementation starts.',
    options: [
      { k: 'A', name: 'FastAPI + Next.js + Postgres', pros: ['Fast development', 'Great ecosystem', 'Async support'] },
      { k: 'B', name: 'NestJS + Next.js + Postgres', pros: ['Single language', '-Heavier framework'] },
    ],
    rec: 'A', recText: 'Matches the team preference for Python and the async-heavy inventory sync workload.',
    impact: [['Effort', 'Baseline', '', 'calendar-clock', 'blue'], ['Hiring', 'Easy', '', 'users', 'green'], ['Performance', 'High', '', 'gauge', 'purple']],
  },
  {
    id: 5, title: 'Promote v0.3.2 to production', agent: 'deploy-agent', time: '09:12 AM', stage: 'Deploy', status: 'resolved', chosen: 'B',
    q: 'Staging is healthy. Promote v0.3.2 to production now or hold until OAuth lands?',
    options: [
      { k: 'A', name: 'Promote now', pros: ['Ships booking fixes', '-OAuth not included'] },
      { k: 'B', name: 'Hold for OAuth', pros: ['Single release', 'Less change risk'] },
    ],
    rec: 'B', recText: 'Bundling avoids two production deploys within a day.',
    impact: [['Risk', 'Low', '', 'shield-check', 'green'], ['Delay', '~1 hour', '', 'timer', 'orange'], ['Users affected', '0', '', 'users', 'blue']],
  },
];
const pendingDecisions = () => DECISIONS.filter(d => d.status === 'pending');

const ACTIVITY = [
  { who: 'code-agent', tone: 'purple', icon: 'code-xml', time: '10:24 AM', text: 'Generated OAuth provider configuration', go: 'agent/code-agent' },
  { who: 'arch-agent', tone: 'green', icon: 'drafting-compass', time: '10:22 AM', text: 'Updated system design document', go: 'architecture' },
  { who: 'Human Decision', tone: 'orange', icon: 'user-check', time: '10:20 AM', text: 'Approved tech stack selection', go: 'decisions/4' },
  { who: 'test-agent', tone: 'pink', icon: 'flask-conical', time: '10:18 AM', text: 'Created test cases for OAuth flow', go: 'testing' },
  { who: 'security-agent', tone: 'teal', icon: 'shield', time: '10:16 AM', text: 'Scanning for vulnerabilities...', go: 'security' },
  { who: 'pm-agent', tone: 'orange', icon: 'lightbulb', time: '10:15 AM', text: 'Updated requirements based on feedback', go: 'spec' },
];
const activityFeed = (items = ACTIVITY) => `<ul class="tl">${items.map(a => `
  <li class="t-${a.tone}"><span class="dot fill"></span>
    <button class="grow" data-go="${a.go}" style="display:flex;gap:10px;text-align:left">${tile(a.icon, a.tone, 'sm round')}
      <span><b style="font-size:12.5px">${a.who}</b> <span class="muted xs">${a.time}</span><br><span class="small" style="color:var(--text2)">${a.text}</span></span>
    </button></li>`).join('')}</ul>`;

/* project lifecycle — shared stepper across project screens */
const LIFECYCLE = [
  ['Research', 'research'], ['Architecture', 'architecture'], ['Spec & Plan', 'spec'], ['Implement', 'floor'], ['Test & Secure', 'testing'], ['Deploy', 'deploy'],
];
const PROJECT_STAGE = 3; // travel-saas is currently implementing
const stepper = (cur, done = PROJECT_STAGE) => `<div class="stepper">${LIFECYCLE.map(([l, r], i) => {
  const st = i === cur ? 'cur' : i < done ? 'done' : '';
  const pct = i < done ? 100 : i === done ? 45 : 0;
  return `<button class="step ${st}" data-go="${r}"><span class="lbl"><span class="num">${i < done && i !== cur ? ic('check') : i + 1}</span>${l}</span>${bar(pct, i === cur ? 'blue' : 'green')}</button>`;
}).join('')}</div>`;

/* chat component shared by research / architecture / drawer */
const msg = m => m.me
  ? `<div class="msg me">${avatar('D', 'blue', 'sm')}<div style="max-width:85%"><div class="who">You <span>${m.time || 'now'}</span></div><div class="bubble">${m.html}</div></div></div>`
  : `<div class="msg">${avatar(m.av || 'AI', m.tone || 'purple', 'sm')}<div class="grow"><div class="who">${m.who}<span>${m.time || 'now'}</span></div><div class="bubble">${m.html}</div>${m.extra || ''}</div></div>`;
const checklist = items => `<div class="checklist" style="margin-top:8px;border:1px solid var(--border);border-radius:10px;padding:6px 10px;background:#fff">${items.map(([t, s, d]) => `<div>${s === 'ok' ? ic('check', 'ok') : s === 'now' ? '<span class="now"></span>' : '<span class="todo"></span>'}<span>${t}</span><span>${d || ''}</span></div>`).join('')}</div>`;
const fileCard = (icon, title, sub, tone = 'blue', go = '') => `<div class="item" ${go ? `data-go="${go}"` : `data-act="openDoc" data-doc="${esc(title)}"`}>${tile(icon, tone, 'sm')}<div class="grow"><b>${title}</b><small>${sub}</small></div><span class="btn soft sm">View</span></div>`;
const chatPanel = ({ id, title, people, messages, placeholder = 'Message the team...' }) => `
  <div class="card chat" style="height:100%">
    <div class="card-h"><h3>${title}</h3><div class="r"><button class="btn ghost icon" aria-label="More">${ic('ellipsis')}</button></div></div>
    <div class="chat-people">${people.map(([a, n, t]) => `<div>${avatar(a, t)}${n}</div>`).join('')}<div><button class="avatar" style="background:#fff;border:1px dashed var(--border);color:var(--muted)" data-toast="Invite an agent to this chat">+</button>Add</div></div>
    <div class="chat-feed" id="${id}Feed">${messages.map(msg).join('')}</div>
    <form class="chat-input" data-chat="${id}"><input placeholder="${placeholder}" autocomplete="off" aria-label="Message"><button type="button" class="btn ghost icon" data-toast="Attach a file or link" aria-label="Attach">${ic('paperclip')}</button><button class="btn primary" aria-label="Send">${ic('send')}</button></form>
  </div>`;
const REPLIES = [
  ['Research Agent', 'RS', 'sky', 'Good question — I\'ll pull 3 more sources on that and update the findings panel in a minute.'],
  ['Architect Agent', 'SA', 'green', 'Noted. I\'ll reflect that in the HLD draft and flag any trade-offs as a decision for you.'],
  ['PM Agent', 'PM', 'orange', 'Added to open questions. I\'ll make sure it\'s answered before we lock the spec.'],
];
function sendChat(feed, text) {
  feed.insertAdjacentHTML('beforeend', msg({ me: true, html: esc(text) }));
  const [who, av, tone, reply] = REPLIES[Math.floor(Math.random() * REPLIES.length)];
  feed.insertAdjacentHTML('beforeend', `<div class="msg typing-row">${avatar(av, tone, 'sm')}<div class="bubble typing"><i></i><i></i><i></i></div></div>`);
  feed.scrollTop = feed.scrollHeight;
  setTimeout(() => {
    feed.querySelector('.typing-row')?.remove();
    feed.insertAdjacentHTML('beforeend', msg({ who, av, tone, html: reply }));
    feed.scrollTop = feed.scrollHeight;
  }, 1100);
}

/* ---------- live run state (persists across screens) ---------- */
const RUN = { pct: 42, min: 12, cost: 0.84, task: 68, tok: 1.2, paused: false, ticks: 0 };
const B = {
  pct: () => RUN.pct + '%', pctn: () => RUN.pct, min: () => RUN.min + ' min', cost: () => '$' + RUN.cost.toFixed(2),
  remain: () => '~' + Math.max(1, Math.round((100 - RUN.pct) * 0.31)) + ' min', task: () => RUN.task + '%',
  tok: () => RUN.tok.toFixed(1) + 'M / 2M', left: () => Math.max(1, Math.round((100 - RUN.task) / 7)) + ' min left',
};
const W = { pct: () => RUN.pct, task: () => RUN.task, tok: () => RUN.tok / 2 * 100, cost: () => RUN.cost / 2 * 100 };
function bindAll() {
  $$('[data-b]').forEach(el => el.textContent = B[el.dataset.b]());
  $$('[data-w]').forEach(el => el.style.width = W[el.dataset.w]() + '%');
  $$('[data-r]').forEach(el => { const v = Math.round(W[el.dataset.r]()); el.style.setProperty('--p', v); el.dataset.v = v + '%'; });
}
const TICK = new Set();
const live = fn => TICK.add(fn);
setInterval(() => {
  if (!RUN.paused) {
    RUN.ticks++;
    if (RUN.ticks % 3 === 0 && RUN.pct < 99) RUN.pct++;
    if (RUN.ticks % 20 === 0) RUN.min++;
    RUN.task = RUN.task >= 100 ? 8 : RUN.task + 1 + (RUN.ticks % 2);
    RUN.cost += 0.004; RUN.tok = Math.min(2, RUN.tok + 0.004);
  }
  bindAll();
  TICK.forEach(f => f());
}, 3000);

/* ---------- router ---------- */
const VIEWS = {};
const view = (name, def) => (VIEWS[name] = def);
const ACT = {};
let ROUTE = '';
const NAV = [
  [null, [['overview', 'Overview', 'layout-dashboard'], ['new-project', 'New Project', 'circle-plus']]],
  ['Project', [['research', 'Research & Design', 'compass'], ['architecture', 'Architecture', 'network'], ['spec', 'Spec & Plan', 'list-checks']]],
  ['Factory', [['floor', 'Factory Floor', 'factory'], ['runs', 'Runs', 'circle-play'], ['decisions', 'Decisions', 'git-pull-request-arrow', () => pendingDecisions().length], ['agents', 'Agents', 'bot']]],
  ['Quality & Release', [['testing', 'Testing', 'flask-conical'], ['security', 'Security', 'shield-check'], ['deploy', 'Deployments', 'rocket'], ['environments', 'Environments', 'server']]],
  ['Knowledge', [['artifacts', 'Artifacts', 'folder-open'], ['timeline', 'Timeline', 'history'], ['design-system', 'Design System', 'palette']]],
  [null, [['settings', 'Settings', 'settings']]],
];
const SETTINGS_SUB = [['settings', 'Factory Configuration'], ['settings/runtimes', 'AI Runtimes'], ['settings/tools', 'Tools & Integrations'], ['settings/billing', 'Team & Billing']];

function renderNav(active, route) {
  $('#nav').innerHTML = NAV.map(([label, items]) => (label ? `<div class="nav-label">${label}</div>` : '') + items.map(([k, l, i, n]) => {
    const cnt = n ? n() : 0;
    let html = `<a data-go="${k}" class="${active === k ? 'active' : ''}"${active === k ? ' aria-current="page"' : ''}>${ic(i)}${l}${cnt ? `<span class="cnt">${cnt}</span>` : ''}</a>`;
    if (k === 'settings' && active === 'settings') html += `<div class="subnav">${SETTINGS_SUB.map(([r, t]) => `<a data-go="${r}" class="${route === r ? 'active' : ''}">${t}</a>`).join('')}</div>`;
    return html;
  }).join('')).join('');
}
function renderNotifs() {
  const p = pendingDecisions();
  $('#notifMenu').innerHTML = `<div class="mh">Notifications</div>` +
    p.map(d => `<button data-go="decisions/${d.id}">${tile('git-pull-request-arrow', 'orange', 'sm')}<span><b>Decision required</b><br><span class="muted small">${d.title}</span></span></button>`).join('') +
    `<button data-go="testing">${tile('circle-x', 'red', 'sm')}<span><b>2 tests failed</b><br><span class="muted small">test_payment_webhook, test_login_redirect</span></span></button>
     <button data-go="security">${tile('shield-alert', 'red', 'sm')}<span><b>3 critical issues</b><br><span class="muted small">SQL injection in search endpoint</span></span></button>`;
  $('.iconbtn .pip').hidden = !p.length;
}

function go(route) { try { history.pushState(null, '', '#' + route); } catch {} render(route); }
function render(route = location.hash.slice(1) || 'overview') {
  const [name, ...rest] = route.split('/');
  const param = rest.join('/');
  const v = VIEWS[name] || VIEWS.overview;
  TICK.clear(); ROUTE = route;
  closeAll();
  document.body.classList.toggle('bare', !!v.bare);
  document.body.classList.remove('nav-open');
  const root = v.bare ? $('#bare') : $('#view');
  root.innerHTML = v.render(param);
  if (!v.bare) { renderNav(v.nav || name, route); renderNotifs(); }
  const title = typeof v.title === 'function' ? v.title(param) : v.title;
  document.title = `${title} · PocketFoundry`;
  icons();
  v.mount?.(param);
  bindAll();
  window.scrollTo(0, 0);
}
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
  if (g && !t.closest('.no-go')) go(g.dataset.go);
  const ts = t.closest('[data-toast]');
  if (ts) toast(ts.dataset.toast);
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-chat]');
  if (!f) return;
  e.preventDefault();
  const inp = f.querySelector('input'), text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  sendChat($('#' + f.dataset.chat + 'Feed'), text);
});

/* ---------- shell actions ---------- */
function closeAll() {
  $$('.drawer.open, .palette.open, .scrim.open').forEach(x => x.classList.remove('open'));
}
function openDrawer(html) {
  const d = $('#sideDrawer');
  d.innerHTML = html; icons();
  closeAll();
  d.classList.add('open'); $('#scrim').classList.add('open');
}
ACT.closeAll = closeAll;
ACT.burger = () => document.body.classList.toggle('nav-open');
ACT.ws = el => { $('#wsName').textContent = el.dataset.ws; $('#wsMenu').classList.remove('open'); toast(`Switched to workspace ${el.dataset.ws}`); };
ACT.chat = () => {
  closeAll();
  const feed = $('#chatFeed');
  if (!feed.children.length) feed.innerHTML = [
    { who: 'orchestrator-agent', av: 'OR', tone: 'blue', time: '10:30 AM', html: 'Hi Dhanush 👋 Run <b>#42 Add Google OAuth</b> is 42% done. arch-agent is waiting on <a data-go="decisions/1">a session storage decision</a>.' },
    { who: 'orchestrator-agent', av: 'OR', tone: 'blue', time: '10:30 AM', html: 'Ask me to start a run, explain a change, or summarise what any agent is doing.' },
  ].map(msg).join('');
  $('#chatDrawer').classList.add('open'); $('#scrim').classList.add('open');
  setTimeout(() => $('#chatIn').focus(), 200);
};
ACT.openDoc = el => openDrawer(`
  <div class="drawer-h">${tile('file-text', 'blue', 'sm')}<div><h3>${esc(el.dataset.doc)}</h3><small class="muted">Generated artifact · v0.2 · updated 2h ago</small></div><button class="iconbtn ml" data-act="closeAll" aria-label="Close">${ic('x')}</button></div>
  <div class="drawer-b">
    <h2 style="margin-bottom:8px">${esc(el.dataset.doc)}</h2>
    <p class="muted mb">Owner: arch-agent · Reviewed by Dhanush</p>
    <h4 class="mb-s">Summary</h4><p style="color:var(--text2);line-height:1.7" class="mb">This document captures the current agreed direction for the travel-saas MVP: a lightweight inventory ledger for boutique vendors, exposed to travel agencies through a real-time booking API.</p>
    <h4 class="mb-s">Key points</h4>
    <ul style="padding-left:18px;color:var(--text2);line-height:1.9" class="mb"><li>Python (FastAPI) core services with Postgres as the primary store</li><li>Redis for sessions, rate limits and hot inventory</li><li>S3-compatible object storage for vendor media</li><li>Async workers (Celery) for OTA sync and notifications</li></ul>
    <h4 class="mb-s">Traceability</h4>
    <div class="item" data-go="decisions">${tile('git-pull-request-arrow', 'orange', 'sm')}<div class="grow"><b>2 linked decisions</b><small>Session storage, vendor media</small></div></div>
    <div class="item" data-go="spec">${tile('list-checks', 'green', 'sm')}<div class="grow"><b>14 linked user stories</b><small>Authentication, Inventory, Booking</small></div></div>
  </div>
  <div class="drawer-f flex"><button class="btn" data-toast="Exported as Markdown">${ic('download')}Export</button><button class="btn primary ml" data-act="closeAll">Done</button></div>`);

/* command palette */
const PAL_ACTIONS = [
  ['New Request', 'new-request', 'circle-plus'], ['New Project', 'new-project', 'folder-plus'], ['Review pending decisions', 'decisions', 'git-pull-request-arrow'],
  ['Run all tests', 'testing', 'play'], ['Open code-agent', 'agent/code-agent', 'bot'], ['Configure models', 'settings/runtimes', 'cpu'],
];
let palSel = 0;
function palItems(q = '') {
  q = q.toLowerCase();
  const screens = Object.entries(VIEWS).filter(([, v]) => v.palette !== false).map(([k, v]) => [typeof v.title === 'function' ? v.title('') : v.title, k, v.icon || 'file']);
  const match = ([t]) => t.toLowerCase().includes(q);
  return [['Actions', PAL_ACTIONS.filter(match)], ['Screens', screens.filter(match)]];
}
function renderPal() {
  const groups = palItems($('#palIn').value);
  let i = 0;
  $('#palList').innerHTML = groups.map(([g, items]) => items.length ? `<div class="pg">${g}</div>` + items.map(([t, r, icn]) => `<button data-go="${r}" class="${i++ === palSel ? 'on' : ''}">${ic(icn)}${t}<small>${r}</small></button>`).join('') : '').join('') || '<div class="empty">No matches</div>';
  icons();
}
ACT.palette = () => { closeAll(); $('#palette').classList.add('open'); $('#scrim').classList.add('open'); $('#palIn').value = ''; palSel = 0; renderPal(); $('#palIn').focus(); };
$('#palIn').addEventListener('input', () => { palSel = 0; renderPal(); });
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#palette').classList.contains('open') ? closeAll() : ACT.palette(); }
  if (e.key === 'Escape') { closeAll(); $$('.menu.open').forEach(x => x.classList.remove('open')); }
  if ($('#palette').classList.contains('open')) {
    const btns = $$('#palList button');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length; btns.forEach((b, i) => b.classList.toggle('on', i === palSel)); btns[palSel]?.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); btns[palSel]?.click(); }
  }
});
$('#chatForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('#chatIn').value.trim();
  if (!text) return;
  $('#chatIn').value = '';
  sendChat($('#chatFeed'), text);
});

function boot() { icons(); render(); }
