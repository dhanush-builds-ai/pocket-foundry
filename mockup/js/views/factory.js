/* Factory screens: floor, runs, decisions, agents, agent detail, new request */

/* ---------- factory illustration ---------- */
const STAGES = [
  { name: 'Product', tone: 'green', c: '#16a34a', glyph: 'doc', go: 'spec', items: [['Vision', 'ok'], ['Scope', 'ok'], ['Requirements', 'ok']] },
  { name: 'Architecture', tone: 'blue', c: '#1f6bff', glyph: 'diag', go: 'architecture', items: [['System Design', 'ok'], ['Tech Decisions', 'ok'], ['API Contracts', 'o']] },
  { name: 'Implementation', tone: 'orange', c: '#f59e0b', glyph: 'code', cur: true, summary: '2/5 tasks', p: 40 },
  { name: 'Testing', tone: 'purple', c: '#7c3aed', glyph: 'flask', go: 'testing', count: '0/4', items: [['Unit Tests'], ['Integration Tests'], ['E2E Tests']] },
  { name: 'Security', tone: 'red', c: '#ef4444', glyph: 'shield', go: 'security', count: '0/3', items: [['Vulnerability Scan'], ['Dependency Check'], ['Policy Compliance']] },
  { name: 'Review', tone: 'gray', c: '#64748b', glyph: 'check', go: '', count: '0/3', items: [['Human Review'], ['Final Checks'], ['Merge & Deploy']] },
];
const GLYPH = {
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8"/>',
  diag: '<path d="M3 5l5 12 4-8 4 8 5-12"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  flask: '<path d="M10 2v7.5L4.7 20.5a1 1 0 0 0 .9 1.5h12.8a1 1 0 0 0 .9-1.5L14 9.5V2M8.5 2h7M7 16h10"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v8M8 12h8"/>',
  check: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
};
const glyph = (k, x, y, s) => `<g transform="translate(${x - s / 2},${y - s / 2}) scale(${s / 24})" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLYPH[k]}</g>`;
const cube = (x, y, c, s = 9) => `<g transform="translate(${x},${y})"><path d="M0 0l${s} -${s * .5} ${s} ${s * .5} -${s} ${s * .5}z" fill="${c}" opacity=".7"/><path d="M0 0l${s} ${s * .5}v${s}l-${s} -${s * .5}z" fill="${c}"/><path d="M${s} ${s * .5}l${s} -${s * .5}v${s}l-${s} ${s * .5}z" fill="${c}" opacity=".85"/></g>`;
function machine(x, c, g) {
  const w = 64, top = 66, bot = 142, d = 11;
  return `<g>
    <rect x="${x - 3}" y="0" width="6" height="${top - 14}" fill="#dde3ea"/>
    <rect x="${x - 9}" y="16" width="18" height="18" rx="4" fill="${c}"/>${glyph(g, x, 25, 11)}
    <path d="M${x - w / 2} ${top}l${d} -${d}h${w}l-${d} ${d}z" fill="#f1f5f9" stroke="#cbd5e1"/>
    <rect x="${x - 12}" y="${top - 18}" width="24" height="9" rx="2" fill="#cbd5e1"/>
    <path d="M${x + w / 2} ${top}l${d} -${d}v${bot - top - 4}l-${d} ${d}z" fill="#cfd8e3"/>
    <rect x="${x - w / 2}" y="${top}" width="${w}" height="${bot - top - 6}" rx="4" fill="url(#mg)" stroke="#cbd5e1"/>
    <rect x="${x - 18}" y="${top + 10}" width="36" height="32" rx="6" fill="${c}"/>${glyph(g, x, top + 26, 17)}
    <rect x="${x - 20}" y="${bot - 24}" width="40" height="5" rx="2.5" fill="${c}" opacity=".85"/>
    <circle class="blink" cx="${x + 21}" cy="${top + 6}" r="2" fill="${c}"/>
  </g>`;
}
function factorySVG() {
  const X = i => 62 + i * 120, beltY = 136;
  let s = `<defs>
    <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e8edf3"/></linearGradient>
    <linearGradient id="bt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f8"/><stop offset="1" stop-color="#dfe4ea"/></linearGradient>
    <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94a3b8"/></marker>
  </defs>
  <path d="M-10 ${beltY}L8 ${beltY - 10}H732V${beltY}z" fill="url(#bt)"/>
  <rect x="-10" y="${beltY}" width="740" height="10" fill="#cbd3dc"/>
  <line x1="-10" y1="${beltY - 5}" x2="732" y2="${beltY - 5}" stroke="#c3cbd5" stroke-dasharray="6 14" class="belt-dash"/>
  <rect x="-10" y="${beltY + 10}" width="740" height="9" fill="#3f4a5a"/>`;
  for (let x = 4; x < 720; x += 22) s += `<circle cx="${x}" cy="${beltY + 14.5}" r="3.2" fill="#8795a8"/>`;
  for (let x = 30; x < 720; x += 110) s += `<rect x="${x}" y="${beltY + 19}" width="6" height="12" fill="#94a3b8"/>`;
  ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#22c55e'].forEach((c, i) =>
    s += `<g>${cube(0, beltY - 16, c)}<animateTransform attributeName="transform" type="translate" from="-30 0" to="740 0" dur="20s" begin="-${i * 3.3}s" repeatCount="indefinite"/></g>`);
  STAGES.forEach((st, i) => (s += machine(X(i), st.c, st.glyph)));
  const ax = 62 + 2.5 * 120;
  s += `<ellipse cx="${ax}" cy="${beltY - 8}" rx="15" ry="5" fill="#475569"/><rect x="${ax - 10}" y="${beltY - 26}" width="20" height="18" rx="3" fill="#64748b"/>
    <g transform="translate(${ax},${beltY - 26})"><g class="arm">
      <rect x="-4" y="-50" width="8" height="52" rx="4" fill="#94a3b8"/><circle r="6" fill="#475569"/>
      <g transform="translate(0,-48)"><g class="arm2"><circle r="5.5" fill="#475569"/><rect x="-3.5" y="-3.5" width="38" height="7" rx="3.5" fill="#94a3b8"/>
        <g transform="translate(36,0)"><circle r="4" fill="#475569"/><path d="M-2 4v10M4 4v10" stroke="#475569" stroke-width="2.5" stroke-linecap="round"/>${cube(-6, 12, '#f59e0b', 6)}</g></g></g>
    </g></g>
    <path d="M40 ${beltY + 36} Q30 ${beltY + 60} 70 ${beltY + 64} L230 ${beltY + 64}" fill="none" stroke="#94a3b8" stroke-width="1.2" marker-end="url(#ar)"/>
    <path d="M690 ${beltY + 36} Q700 ${beltY + 60} 660 ${beltY + 64} L480 ${beltY + 64}" fill="none" stroke="#94a3b8" stroke-width="1.2" marker-end="url(#ar)"/>
    <text x="358" y="${beltY + 68}" text-anchor="middle" font-size="10" font-weight="500" fill="#475569" letter-spacing=".6">ITERATE   →   IMPROVE   →   REPEAT</text>`;
  return `<svg class="factory" viewBox="0 0 720 215" role="img" aria-label="Factory conveyor with six stage machines">${s}</svg>`;
}
const stageCard = (s, i) => `
  <button class="stage t-${s.tone} ${s.cur ? 'cur' : ''}" data-act="stage" data-i="${i}">
    <div class="t"><span class="n">${i + 1}</span><span class="nm">${s.name}</span></div>
    ${s.summary ? `<div class="small" style="margin-top:12px">${s.summary}</div>${bar(s.p, s.tone)}` : ''}
    ${s.count ? `<div class="small" style="margin-top:8px">${s.count}</div>` : ''}
    ${s.items ? `<ul>${s.items.map(([t, st]) => `<li>${st === 'ok' ? ic('check', 'ok') : st === 'o' ? ic('circle-dashed', 'o') : ic('circle', 'o')}${t}</li>`).join('')}</ul>` : ''}
  </button>`;
ACT.stage = el => {
  const s = STAGES[el.dataset.i];
  if (s.cur) { $$('[data-tabs="fb"] > button')[0]?.click(); $('#floorTabs')?.scrollIntoView({ block: 'start' }); return toast('Implementation: 2 of 5 tasks done'); }
  s.go ? go(s.go) : toast(`${s.name} starts after Security passes`, 'info');
};

/* ---------- Factory Floor ---------- */
const TASKS = [
  { t: 'Set up Google OAuth provider', st: 'done', tag: ['PR #24', 'blue'], time: '2m 14s', steps: [['Read provider docs', 'ok', '40s'], ['Register OAuth client', 'ok', '1m 02s'], ['Open PR #24', 'ok', '32s']] },
  { t: 'Implement callback handler', st: 'working', tag: ['Working', 'blue'], time: '5m 12s', steps: [['Analyzing existing auth patterns', 'ok', '1m 12s'], ['Generating implementation plan', 'ok', '2m 05s'], ['Writing code', 'now', '2m 41s'], ['Running tests', '', '–'], ['Applying feedback', '', '–']] },
  { t: 'Create session management', st: 'pending', tag: ['Blocked by decision', 'orange'], steps: [['Waiting on session storage decision', 'now', ''], ['Implement session store', '', ''], ['Add revocation endpoint', '', '']] },
  { t: 'Add environment configuration', st: 'pending', tag: ['Pending', 'gray'], steps: [['Add GOOGLE_* variables', '', ''], ['Update .env.example', '', '']] },
  { t: 'Update documentation', st: 'pending', tag: ['Pending', 'gray'], steps: [['Write auth guide', '', ''], ['Update README', '', '']] },
];
const DIFF = [
  [12, '', `<span class="k">import</span> { OAuth2Client } <span class="k">from</span> <span class="s">'google-auth-library'</span>`],
  [13, '+', `<span class="k">import</span> { getSession } <span class="k">from</span> <span class="s">'@/lib/session'</span>`],
  [14, '', ''],
  [15, '', `<span class="k">export async function</span> <span class="f">handleCallback</span>(req: <span class="ty">Request</span>) {`],
  [16, '+', `  <span class="k">const</span> { code, state } = req.query;`],
  [17, '+', `  <span class="k">const</span> client = <span class="k">new</span> <span class="f">OAuth2Client</span>(`],
  [18, '+', `    process.env.<span class="s">GOOGLE_CLIENT_ID</span>,`],
  [19, '+', `    process.env.<span class="s">GOOGLE_CLIENT_SECRET</span>,`],
  [20, '+', `    process.env.<span class="s">GOOGLE_REDIRECT_URI</span>,`],
  [21, '+', `  );`],
  [22, '', `  <span class="cm">// Verify state and exchange code</span>`],
  [23, '-', `  <span class="k">const</span> tokens = <span class="k">await</span> exchange(code);`],
  [24, '+', `  <span class="k">const</span> { tokens } = <span class="k">await</span> client.<span class="f">getToken</span>(code <span class="k">as</span> <span class="ty">string</span>);`],
];
const codeLines = (lines, diffOnly) => lines.filter(l => !diffOnly || l[1]).map(([n, m, l]) => `<span class="ln ${m === '+' ? 'add' : m === '-' ? 'del' : ''}"><b>${n}</b><em>${m}</em>${l}</span>`).join('');
const taskRow = (t, i, sel) => `
  <button class="item ${sel ? 'sel' : ''}" data-pick="task" data-act="task" data-i="${i}" style="border-radius:8px">
    <span style="color:${t.st === 'done' ? 'var(--green)' : t.st === 'working' ? 'var(--orange)' : 'var(--muted2)'}">${ic(t.st === 'done' ? 'circle-check' : t.st === 'working' ? 'loader-circle' : 'circle')}</span>
    <div class="grow"><b>${t.t}</b><div class="flex xs muted" style="gap:8px;margin-top:3px">code-agent ${badge(t.tag[0], t.tag[1], t.st === 'working', 'sq')}<span class="ml">${t.time || ''}</span></div></div>
  </button>`;
const taskDetail = i => {
  const t = TASKS[i];
  return `
    <div class="card-h"><span style="color:var(--orange)">${ic(t.st === 'done' ? 'circle-check' : 'circle-dot')}</span><h3>${t.t}</h3><div class="r">${badge(t.st === 'done' ? 'Done' : t.st === 'working' ? 'Working' : 'Pending', t.st === 'done' ? 'green' : t.st === 'working' ? 'blue' : 'gray', true, t.st === 'working' ? 'live' : '')}</div></div>
    ${tabs(['Progress', 'Logs', 'Files', 'Tests', 'Agent'], { group: 'td' })}
    ${pane('td', 0, `<div class="flex mt"><div class="grow">${bar(t.st === 'done' ? 100 : t.st === 'working' ? 68 : 0, 'blue', t.st === 'working' ? 'data-w="task"' : '')}</div><span class="small muted" ${t.st === 'working' ? 'data-b="task"' : ''}>${t.st === 'done' ? '100%' : '0%'}</span></div>${checklist(t.steps).replace('border:1px solid var(--border);', '')}`)}
    ${pane('td', 1, `<div class="term mt" style="max-height:200px">${['[10:24:16] Reading existing auth module...', '[10:24:21] Generating OAuth client configuration', '[10:24:28] Implementing callback handler...'].map(l => `<div><span class="inf">INFO</span> ${l}</div>`).join('')}</div>`)}
    ${pane('td', 2, `<div class="rows mt">${[['src/providers/google.ts', '+84 −12', 'M'], ['src/auth.ts', '+21', 'A'], ['src/config.ts', '+9', 'A']].map(([f, d, m]) => `<div>${ic('file-code', 'm2')}<span class="mono grow small">${f}</span><span class="xs" style="color:var(--green)">${d}</span>${badge(m, m === 'M' ? 'blue' : 'green', false, 'sq')}</div>`).join('')}</div>`)}
    ${pane('td', 3, `<div class="rows mt">${[['callback.test.ts › exchanges code', 'Passed'], ['callback.test.ts › rejects bad state', 'Passed'], ['callback.test.ts › stores session', 'Pending']].map(([n, s]) => `<div>${ic(s === 'Passed' ? 'circle-check' : 'circle-dashed', 'm2')}<span class="grow small">${n}</span>${badge(s, s === 'Passed' ? 'green' : 'gray')}</div>`).join('')}</div>`)}
    ${pane('td', 4, `<button class="item mt" data-go="agent/code-agent">${tile('code-xml', 'purple')}<div class="grow"><b>code-agent</b><small>Qwen Coder 72B · Builder role</small></div>${ic('chevron-right', 'm2')}</button>`)}`;
};
const hitl = () => {
  const p = pendingDecisions(), d = p[0];
  if (!d) return `<div class="card"><div class="card-h"><h3>Human in the Loop</h3><div class="r">${badge('All clear', 'green', true)}</div></div><div class="empty">${ic('party-popper')}No decisions waiting. Agents are working.</div></div>`;
  return `<div class="card">
    <div class="card-h"><h3>Human in the Loop</h3><div class="r">${badge('Decision Required', 'orange')}<span class="small muted">1/${p.length}</span></div></div>
    <div class="flex top-a mb">${tile('lightbulb', 'orange', 'sm')}<div class="grow"><div class="flex"><b>${d.title}</b><span class="xs muted ml">${d.time}</span></div><p class="small muted mt-s">${d.q}</p></div></div>
    <div class="grid g2" style="gap:8px">${d.options.slice(0, 2).map((o, i) => `<button class="selcard ${i === 0 ? 'sel' : ''}" data-pick="hitl" data-k="${o.k}" style="padding:10px"><div class="flex" style="gap:8px"><span class="radio"></span><b class="small">${o.name}</b></div>${pros(o.pros).replace('class="pros"', 'class="pros xs"')}</button>`).join('')}</div>
    <div class="flex mt"><button class="btn sm" data-go="decisions/${d.id}">Full context</button><button class="btn primary grow" data-act="hitlSubmit" data-id="${d.id}">Submit Decision</button></div>
  </div>`;
};
ACT.hitlSubmit = el => {
  const d = DECISIONS.find(x => x.id === +el.dataset.id), k = $('[data-pick="hitl"].sel')?.dataset.k || 'A';
  Object.assign(d, { status: 'resolved', chosen: k });
  toast(`Decision recorded: ${d.options.find(o => o.k === k).name}`);
  $('#hitl').innerHTML = hitl(); icons(); renderNav('floor', ROUTE); renderNotifs(); icons();
};
ACT.task = el => { $('#taskDetail').innerHTML = taskDetail(+el.dataset.i); icons(); bindAll(); };
ACT.pauseRun = el => {
  RUN.paused = !RUN.paused;
  el.innerHTML = ic(RUN.paused ? 'play' : 'pause') + (RUN.paused ? 'Resume' : 'Pause');
  $('#runBadge').outerHTML = RUN.paused ? `<span id="runBadge">${badge('Paused', 'gray', true)}</span>` : `<span id="runBadge">${badge('Running', 'green', true, 'live')}</span>`;
  $('.floor').classList.toggle('paused', RUN.paused); icons();
  toast(RUN.paused ? 'Run #42 paused — agents will finish their current step' : 'Run #42 resumed', RUN.paused ? 'pause' : 'play');
};
let codeDiffOnly = true;
ACT.codeMode = (b, i) => { codeDiffOnly = i === 0; $('#codePre').innerHTML = codeLines(DIFF, codeDiffOnly); };
const LOGPOOL = [['INFO', 'Validating state parameter'], ['INFO', 'Exchanging auth code for tokens'], ['WARN', 'GOOGLE_REDIRECT_URI not set in .env.example'], ['INFO', 'Writing session persistence'], ['OK', 'unit: callback.test.ts passed'], ['INFO', 'Updating src/auth.ts exports'], ['INFO', 'Running type check...'], ['OK', 'Type check passed']];
const logLine = ([l, m], t) => `<div><span class="t">${t}</span>  <span class="${l === 'OK' ? 'ok' : l === 'WARN' ? 'warn' : l === 'ERR' ? 'err' : 'inf'}">${l.padEnd(5)}</span> ${m}</div>`;
let clockT = new Date(2026, 0, 1, 10, 24, 31);
const clock = () => (clockT = new Date(clockT.getTime() + 3000 + Math.random() * 4000)).toTimeString().slice(0, 8);
const streamLogs = (sel, pool = LOGPOOL) => { let i = 0; live(() => { const box = $(sel); if (!box || RUN.paused) return; box.insertAdjacentHTML('beforeend', logLine(pool[i++ % pool.length], clock())); if (box.children.length > 60) box.firstChild.remove(); box.scrollTop = box.scrollHeight; }); };

view('floor', {
  title: 'Factory Floor', icon: 'factory',
  render: () => `
    <div class="col">
        <div>
          ${crumb(['Runs', 'runs'], '#run-42')}
          <div class="page-head" style="margin-bottom:0">
            <div class="grow">
              <h1>Add Google OAuth <span id="runBadge">${RUN.paused ? badge('Paused', 'gray', true) : badge('Running', 'green', true, 'live')}</span></h1>
              <p class="sub">Implement Google OAuth authentication with secure session management, following existing auth patterns.</p>
              <div class="flex small muted mt" style="gap:20px;flex-wrap:wrap">
                <span class="flex" style="gap:6px">${ic('git-branch')}feature/google-oauth</span><span class="flex" style="gap:6px">${ic('git-pull-request')}main</span>
                <span class="flex" style="gap:6px">${ic('clock')}Started <span data-b="min"></span> ago</span><span class="flex" style="gap:6px">${ic('user')}Requested by Dhanush</span>
              </div>
            </div>
            <div class="col" style="gap:12px;align-items:flex-end">
              <div class="flex"><button class="btn" data-act="pauseRun">${ic(RUN.paused ? 'play' : 'pause')}${RUN.paused ? 'Resume' : 'Pause'}</button><button class="btn" data-toast="Share link copied">${ic('share-2')}Share</button><button class="btn" data-toast="Opening feature/google-oauth in VS Code…">${ic('square-arrow-out-up-right')}Open in IDE</button><button class="btn icon" aria-label="More" data-toast="More run actions">${ic('ellipsis')}</button></div>
              <div class="card flex" style="gap:0;padding:10px 0">
                ${[['Progress', 'pct', 'pct', 'blue'], ['Elapsed', 'min'], ['Est. Remaining', 'remain'], ['Cost (USD)', 'cost', 'cost', 'green']].map(([l, b, w, t], i) => `<div class="kpi" style="padding:0 16px;${i ? 'border-left:1px solid var(--border2)' : ''}"><small>${l}</small><div class="v" style="font-size:20px;margin:2px 0 6px" data-b="${b}"></div>${w ? `<div style="width:70px">${bar(0, t, `data-w="${w}"`, 'thin')}</div>` : '<div style="height:4px"></div>'}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
        <div class="floor ${RUN.paused ? 'paused' : ''}">
          <div class="stages">${STAGES.map(stageCard).join('')}</div>
          ${factorySVG()}
        </div>
    </div>
    <div class="grid r-2 mt" style="grid-template-columns:minmax(0,1fr) 320px;align-items:start">
        <div class="card" id="floorTabs" style="padding:0 16px 16px">
          <div class="flex" style="align-items:flex-end">
            <div class="grow">${tabs([['Tasks', 12], ['Agents', 6], ['Tests', 24], ['Code Changes', 8], ['Artifacts', 6], ['Logs'], ['Timeline']], { group: 'fb', style: 'border:0' })}</div>
            <select class="input sm" style="width:auto;margin-bottom:6px" aria-label="Group by"><option>Group by Stage</option><option>Group by Agent</option></select>
          </div>
          <div style="border-top:1px solid var(--border);margin:0 -16px 16px"></div>
          ${pane('fb', 0, `
            <div class="grid r-stack" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)">
              <div><div class="card-h"><span style="color:var(--orange)">${ic('circle-dot')}</span><h3>Implementation <span class="muted" style="font-weight:400">2/5</span></h3></div>${TASKS.map((t, i) => taskRow(t, i, i === 1)).join('')}</div>
              <div class="card" id="taskDetail">${taskDetail(1)}</div>
              <div class="card r-full" style="padding:12px">
                <div class="card-h" style="margin-bottom:10px"><h3>Code Preview</h3><div class="r"><span class="small" style="color:var(--green)">+84</span><span class="small" style="color:var(--red)">−12</span></div></div>
                ${seg(['Diff', 'Full File'], { on: 'codeMode' })}
                <div class="code mt-s"><div class="fh">${ic('file-code')}src/providers/google.ts</div><pre id="codePre">${codeLines(DIFF, true)}</pre></div>
              </div>
            </div>`)}
          ${pane('fb', 1, `<div class="rows">${AGENTS.slice(0, 6).map(a => `<button data-go="agent/${a.id}" style="width:100%">${tile(a.icon, a.tone, 'sm')}<b style="width:150px">${a.id}</b><span class="muted grow">${a.task}</span>${badge(a.status, STATUS_TONE[a.status], true)}</button>`).join('')}</div>`)}
          ${pane('fb', 2, `<div class="grid g4">${[['Unit', '18/20', 'green'], ['Integration', '3/3', 'green'], ['E2E', '0/1', 'orange'], ['Security', '0/0', 'gray']].map(([l, v, t]) => `<button class="stat-tile t-${t}" data-go="testing"><div><small class="muted">${l}</small><b>${v}</b></div></button>`).join('')}</div>`)}
          ${pane('fb', 3, `<div class="rows">${[['src/providers/google.ts', 84, 12], ['src/auth.ts', 21, 0], ['src/config.ts', 9, 0], ['src/lib/session.ts', 46, 3], ['tests/callback.test.ts', 58, 0], ['.env.example', 3, 0], ['docs/auth.md', 12, 2], ['package.json', 1, 0]].map(([f, a, d]) => `<div>${ic('file-code', 'm2')}<span class="mono grow small">${f}</span><span class="small" style="color:var(--green)">+${a}</span><span class="small" style="color:var(--red);width:32px">−${d}</span></div>`).join('')}</div>`)}
          ${pane('fb', 4, `<div class="grid g3">${[['OAuth flow diagram', 'network'], ['Auth ADR-007', 'file-text'], ['Test plan', 'flask-conical'], ['PR #24 description', 'git-pull-request'], ['Env checklist', 'list-checks'], ['Session schema', 'table']].map(([t, i]) => `<div class="item" data-act="openDoc" data-doc="${t}">${tile(i, 'blue', 'sm')}<b class="grow">${t}</b></div>`).join('')}</div>`)}
          ${pane('fb', 5, `<div class="term" id="floorLogs" style="height:220px">${LOGPOOL.slice(0, 4).map((l, i) => logLine(l, `10:24:${16 + i * 4}`)).join('')}</div>`)}
          ${pane('fb', 6, activityFeed())}
        </div>
      <div class="col">
        <div id="hitl">${hitl()}</div>
        <div class="card">
          <div class="card-h"><h3>Recent Activity</h3><div class="r"><select class="input sm" style="width:auto" data-act="noop" aria-label="Filter events"><option>All Events</option><option>Agents</option><option>Humans</option></select></div></div>
          ${activityFeed()}
        </div>
        <div class="card">
          <div class="card-h"><h3>Quick Actions</h3></div>
          <div class="grid g2" style="gap:10px">
            <button class="stat-tile t-blue" data-go="new-request">${tile('plus', 'blue', 'solid sm round')}<span class="b small" style="color:var(--ct)">Add Feature</span></button>
            <button class="stat-tile t-orange" data-go="new-request/bug">${tile('bug', 'orange', 'solid sm round')}<span class="b small" style="color:var(--ct)">Report Bug</span></button>
          </div>
        </div>
      </div>
    </div>`,
  mount: () => streamLogs('#floorLogs'),
});

/* ---------- Runs ---------- */
const RUNS = [
  ['#run-42', 'Add Google OAuth', 'Running', 42, 'feature/google-oauth', '12 min', '$0.84', 'Dhanush'],
  ['#run-41', 'Booking API rate plans', 'Completed', 100, 'feature/rate-plans', '38 min', '$2.12', 'pm-agent'],
  ['#run-40', 'Vendor onboarding flow', 'Failed', 76, 'feature/vendor-onboarding', '24 min', '$1.40', 'Dhanush'],
  ['#run-39', 'Search endpoint & filters', 'Completed', 100, 'feature/search', '41 min', '$2.56', 'Dhanush'],
  ['#run-38', 'Fix session expiry bug', 'Completed', 100, 'fix/session-expiry', '9 min', '$0.31', 'test-agent'],
  ['#run-37', 'Multi-tenancy for auth', 'Paused', 55, 'feature/multi-tenant', '19 min', '$1.02', 'Dhanush'],
  ['#run-36', 'Project scaffold & CI', 'Completed', 100, 'chore/scaffold', '14 min', '$0.48', 'orchestrator'],
];
const RUN_TONE = { Running: 'green', Completed: 'blue', Failed: 'red', Paused: 'gray', Queued: 'purple' };
const runRows = f => RUNS.filter(r => f === 'All' || r[2] === f).map(([id, t, s, p, br, d, c, by]) => `
  <tr data-act="openRun" data-id="${id}"><td class="mono b">${id}</td><td><b>${t}</b><div class="xs muted mono">${br}</div></td><td>${badge(s, RUN_TONE[s], true, s === 'Running' ? 'live' : '')}</td>
  <td style="width:160px"><div class="flex">${bar(p, RUN_TONE[s], '', 'grow thin')}<span class="xs muted">${p}%</span></div></td><td>${d}</td><td>${c}</td><td class="muted">${by}</td></tr>`).join('');
ACT.openRun = el => el.dataset.id === '#run-42' ? go('floor') : openDrawer(`
  <div class="drawer-h">${tile('circle-play', 'blue', 'sm')}<div><h3>${el.dataset.id}</h3><small class="muted">${RUNS.find(r => r[0] === el.dataset.id)[1]}</small></div><button class="iconbtn ml" data-act="closeAll" aria-label="Close">${ic('x')}</button></div>
  <div class="drawer-b">${activityFeed(ACTIVITY.slice(0, 4))}<div class="term">${LOGPOOL.map((l, i) => logLine(l, `09:1${i}:0${i}`)).join('')}</div></div>
  <div class="drawer-f flex"><button class="btn" data-toast="Re-running with same inputs">${ic('rotate-cw')}Re-run</button><button class="btn primary ml" data-act="closeAll">Close</button></div>`);
ACT.runFilter = (b) => { $('#runBody').innerHTML = runRows(b.textContent.replace(/\d+/g, '').trim()); icons(); };
view('runs', {
  title: 'Runs', icon: 'circle-play',
  render: () => `
    ${pageHead('Runs', 'Every request becomes a run through the factory. Click one to inspect it.', `<button class="btn primary" data-go="new-request">${ic('plus')}New Request</button>`)}
    <div class="grid g4 mb">${[['Runs this week', '7', 'blue', 'circle-play'], ['Success rate', '86%', 'green', 'circle-check'], ['Avg. duration', '22 min', 'purple', 'timer'], ['Spend this week', '$8.73', 'orange', 'coins']].map(([l, v, t, i]) => `<div class="card flex">${tile(i, t)}<div class="kpi"><small>${l}</small><div class="v" style="margin:0;font-size:20px">${v}</div></div></div>`).join('')}</div>
    <div class="card flush">
      <div style="padding:12px 16px">${seg(['All', 'Running', 'Queued', 'Completed', 'Failed', 'Paused'], { on: 'runFilter' })}</div>
      <div class="tscroll"><table class="table"><thead><tr><th>Run</th><th>Request</th><th>Status</th><th>Progress</th><th>Duration</th><th>Cost</th><th>Requested by</th></tr></thead><tbody id="runBody">${runRows('All')}</tbody></table></div>
    </div>`,
});

/* ---------- Decisions (human in the loop) ---------- */
let decFilter = 'pending';
const decQueue = sel => DECISIONS.filter(d => decFilter === 'all' || d.status === decFilter).map(d => `
  <button class="item ${d.id === sel ? 'sel' : ''}" data-go="decisions/${d.id}">${tile(d.status === 'pending' ? 'circle-help' : 'circle-check', d.status === 'pending' ? 'orange' : 'green', 'sm')}<div class="grow"><b>${d.title}</b><small>${d.agent} · ${d.stage} · ${d.time}</small></div></button>`).join('') || `<div class="empty">${ic('party-popper')}Nothing here</div>`;
ACT.decFilter = (b, i) => { decFilter = ['pending', 'resolved', 'all'][i]; $('#decQueue').innerHTML = decQueue(+ROUTE.split('/')[1]); icons(); };
ACT.decide = el => {
  const d = DECISIONS.find(x => x.id === +el.dataset.id), k = el.dataset.k || $('[data-pick="opt"].sel')?.dataset.k;
  const note = $('#decComment').value.trim();
  Object.assign(d, { status: 'resolved', chosen: k, note });
  ACTIVITY.unshift({ who: 'Human Decision', tone: 'orange', icon: 'user-check', time: 'now', text: `${d.title}: ${d.options.find(o => o.k === k).name}`, go: 'decisions/' + d.id });
  toast(`Chose ${d.options.find(o => o.k === k).name} — ${d.agent} is resuming`);
  const next = pendingDecisions()[0];
  go('decisions/' + (next ? next.id : d.id));
};
view('decisions', {
  title: 'Decisions', icon: 'git-pull-request-arrow',
  render: p => {
    const d = DECISIONS.find(x => x.id === +p) || pendingDecisions()[0] || DECISIONS[0];
    const idx = DECISIONS.indexOf(d), done = d.status === 'resolved';
    return `
    ${crumb(['Runs', 'runs'], ['#run-42', 'floor'], 'Decisions')}
    ${pageHead(`Human Decision Required ${done ? badge('Resolved', 'green', true) : badge('Pending', 'orange', true)}`, 'An agent needs your input to proceed. Agents pause only the affected work.',
      `<div class="seg"><button data-go="decisions/${DECISIONS[(idx + DECISIONS.length - 1) % DECISIONS.length].id}" aria-label="Previous">${ic('chevron-left')}</button><button class="active" style="cursor:default">${idx + 1} of ${DECISIONS.length}</button><button data-go="decisions/${DECISIONS[(idx + 1) % DECISIONS.length].id}" aria-label="Next">${ic('chevron-right')}</button></div><button class="btn icon" aria-label="More">${ic('ellipsis')}</button>`)}
    <div class="grid r-2" style="grid-template-columns:300px minmax(0,1fr);align-items:start">
      <div class="card"><div class="mb">${seg(['Pending', 'Resolved', 'All'], { active: ['pending', 'resolved', 'all'].indexOf(decFilter), on: 'decFilter' })}</div><div id="decQueue">${decQueue(d.id)}</div></div>
      <div class="card" style="padding:20px">
        <div class="flex top-a">${tile('lightbulb', 'orange')}<div class="grow"><h2>${d.title}</h2><div class="small muted">${d.agent} · ${d.time} · ${d.stage} stage</div></div><button class="btn sm" data-act="openDoc" data-doc="${d.title} — context">${ic('file-text')}View full context</button></div>
        <p class="mt mb" style="color:var(--text2)">${d.q}</p>
        <div class="grid g${d.options.length}">${d.options.map(o => `
          <button class="selcard ${(done ? d.chosen : d.rec) === o.k ? 'sel' : ''}" data-pick="opt" data-k="${o.k}" ${done ? 'disabled' : ''}>
            <div class="flex"><span class="radio"></span><b>${o.k}. ${o.name}</b>${o.tag ? badge(o.tag, 'green') : ''}${done && d.chosen === o.k ? badge('Chosen', 'blue') : ''}</div>${pros(o.pros)}
          </button>`).join('')}</div>
        <div class="callout t-purple mt">${ic('bot')}<div class="grow"><b>Agent Recommendation</b>${d.recText}</div>${badge('Leans towards ' + d.rec, 'orange', true)}</div>
        <h4 class="mt mb-s small">Impact Analysis</h4>
        <div class="grid g3">${d.impact.map(([l, v, s, i, t]) => `<div class="item">${tile(i, t)}<div><small>${l}</small><b>${v}</b>${s ? `<small>(${s})</small>` : ''}</div></div>`).join('')}</div>
        ${done ? `<div class="callout t-green mt">${ic('circle-check')}<div><b>Decision recorded</b>You chose ${d.options.find(o => o.k === d.chosen).name}${d.note ? ` — “${esc(d.note)}”` : ''}. ${d.agent} resumed work.</div></div>` : `
        <div class="flex mt" style="flex-wrap:wrap"><input class="input grow" id="decComment" placeholder="Add a comment (optional)..." style="min-width:200px"><button class="btn" data-act="moreInfo">Request More Info</button>
        ${d.options.map(o => `<button class="btn ${o.k === d.rec ? 'primary' : 'soft'}" data-act="decide" data-id="${d.id}" data-k="${o.k}">Choose ${o.k}</button>`).join('')}</div>`}
      </div>
    </div>`;
  },
});
ACT.moreInfo = () => toast('Asked the agent for more information — you\'ll get a notification', 'message-square');

/* ---------- Agents (control center) ---------- */
const agentRow = a => `
  <tr data-go="agent/${a.id}"><td><div class="flex">${tile(a.icon, a.tone)}<div><b>${a.id}</b><div class="xs muted">${a.desc}</div></div></div></td>
  <td>${badge(a.status, STATUS_TONE[a.status], true, ['Running', 'Working'].includes(a.status) ? 'live' : '')}</td><td class="muted">${a.task}</td><td>${a.model}</td><td class="nowrap">${a.runtime}</td>
  <td style="width:120px">${bar(a.load, a.status === 'Error' ? 'red' : 'blue', '', 'thin')}</td><td><button class="btn ghost icon no-go" data-act="agentMenu" data-id="${a.id}" aria-label="Actions">${ic('ellipsis')}</button></td></tr>`;
const AG_FILTERS = [() => true, a => ['Running', 'Working', 'Waiting'].includes(a.status), a => ['Idle', 'Queued'].includes(a.status), a => a.status === 'Error'];
ACT.agentFilter = (b, i) => { $('#agentBody').innerHTML = AGENTS.filter(AG_FILTERS[i]).map(agentRow).join(''); icons(); };
ACT.agentMenu = el => { const a = agentById(el.dataset.id); a.status === 'Error' ? (a.status = 'Running', toast(`${a.id} restarted`, 'rotate-cw'), render(ROUTE)) : toast(`${a.id}: pause, restart or reassign from the agent page`, 'info'); };
view('agents', {
  title: 'Agents', icon: 'bot',
  render: () => `
    ${pageHead('Agent Control Center', 'Configure and monitor AI agents working on your project.', `<button class="btn" data-go="settings/runtimes">${ic('cpu')}Model Settings</button><button class="btn primary" data-go="settings">${ic('plus')}Add Agent</button>`)}
    <div class="card flush">
      <div style="padding:0 16px">${tabs([['All Agents', AGENTS.length], ['Active', AGENTS.filter(AG_FILTERS[1]).length], ['Idle', AGENTS.filter(AG_FILTERS[2]).length], ['Error', AGENTS.filter(AG_FILTERS[3]).length]], { on: 'agentFilter', style: 'border:0' })}</div>
      <div class="tscroll" style="border-top:1px solid var(--border)"><table class="table"><thead><tr><th>Agent</th><th>Status</th><th>Current task</th><th>Model</th><th>Runtime</th><th>Load</th><th></th></tr></thead><tbody id="agentBody">${AGENTS.map(agentRow).join('')}</tbody></table></div>
    </div>
    <h3 class="mt mb-s">Agent Resource Usage</h3>
    <div class="grid g3">
      <div class="card kpi"><small>Total Tokens</small><div class="v" data-b="tok"></div><div class="flex">${bar(60, 'purple', 'data-w="tok"', 'grow')}</div></div>
      <div class="card kpi"><small>Cost (USD)</small><div class="v"><span data-b="cost"></span><small class="muted">/ $2.00 run budget</small></div>${bar(42, 'green', 'data-w="cost"')}</div>
      <div class="card kpi"><small>Runtime</small><div class="v"><span data-b="min"></span><small class="muted">~18 min left</small></div>${bar(40, 'blue', 'data-w="pct"')}</div>
    </div>`,
});

/* ---------- Agent detail ---------- */
const WORK = {
  'code-agent': { file: 'src/providers/google.ts', lines: DIFF },
  'test-agent': { file: 'tests/callback.test.ts', lines: [[1, '+', `<span class="k">import</span> { handleCallback } <span class="k">from</span> <span class="s">'@/providers/google'</span>`], [2, '', ''], [3, '+', `<span class="f">describe</span>(<span class="s">'handleCallback'</span>, () => {`], [4, '+', `  <span class="f">it</span>(<span class="s">'rejects invalid state'</span>, <span class="k">async</span> () => {`], [5, '+', `    <span class="f">expect</span>(<span class="k">await</span> handleCallback(badReq)).<span class="f">toThrow</span>();`], [6, '+', `  });`], [7, '+', `});`]] },
};
const workFor = a => WORK[a.id] || { file: `docs/${a.id.replace('-agent', '')}-notes.md`, lines: [[1, '+', `<span class="k">## ${a.task}</span>`], [2, '', ''], [3, '+', `- Context gathered from 6 sources`], [4, '+', `- Trade-offs summarised for review`], [5, '+', `- <span class="cm">Next: hand off to orchestrator-agent</span>`]] };
const THOUGHTS = [['Analyzing existing auth patterns', 'done', '2m'], ['Reading src/providers/google.ts', 'done', '2m'], ['Understanding session management', 'done', '2m'], ['Generating implementation plan', 'o', '1m'], ['Writing callback handler', 'now', 'now']];
let agentPaused = false;
ACT.agentPause = el => {
  agentPaused = !agentPaused;
  el.innerHTML = ic(agentPaused ? 'play' : 'pause') + (agentPaused ? 'Resume' : 'Pause');
  $('#agStatus').innerHTML = agentPaused ? badge('Paused', 'gray', true) : badge('Online', 'green', true, 'live');
  icons(); toast(agentPaused ? 'Agent paused' : 'Agent resumed', agentPaused ? 'pause' : 'play');
};
ACT.logFilter = () => { const q = $('#logSearch').value.toLowerCase(), lvl = $('#logLevel').value; $$('#agentLogs > div').forEach(d => (d.hidden = !(d.textContent.toLowerCase().includes(q) && (lvl === 'All Levels' || d.textContent.includes(lvl))))); };
view('agent', {
  title: p => p || 'Agent', palette: false, nav: 'agents',
  render: p => {
    const a = agentById(p), role = ROLES.find(r => r.id === a.role), w = workFor(a);
    agentPaused = false;
    return `
    ${crumb(['Agents', 'agents'], a.id)}
    <div class="page-head">
      <div class="flex">${tile(a.icon, a.tone, 'lg solid round')}<div><h1 style="font-size:21px">${a.id} <span id="agStatus">${badge(a.status === 'Error' ? 'Error' : 'Online', a.status === 'Error' ? 'red' : 'green', true, 'live')}</span></h1><p class="sub" style="margin-top:2px">${a.desc} · ${role.name} role · ${a.model}</p></div></div>
      <div class="actions"><button class="btn" data-act="agentPause">${ic('pause')}Pause</button><button class="btn" data-toast="Restarting ${a.id}…">${ic('rotate-cw')}Restart</button><button class="btn icon" aria-label="More">${ic('ellipsis')}</button></div>
    </div>
    ${tabs(['Overview', 'Work Log', 'Capabilities', 'Configuration', 'Performance'], { group: 'ag' })}
    ${pane('ag', 0, `
      <div class="grid mt" style="grid-template-columns:minmax(0,1.6fr) repeat(3,minmax(0,1fr))">
        <div class="card flex"><div class="grow kpi"><small>Current Task</small><b>${a.task}</b><small class="mt-s">Run: #run-42</small></div>${ring(68, 'blue', 58, 'data-r="task"')}</div>
        <div class="card kpi"><small>Tokens (This Run)</small><div class="v" data-b="tok"></div>${bar(60, 'purple', 'data-w="tok"')}</div>
        <div class="card kpi"><small>Cost (USD)</small><div class="v" data-b="cost"></div>${bar(42, 'green', 'data-w="cost"')}</div>
        <div class="card kpi"><small>Runtime</small><div class="v" data-b="min"></div>${bar(40, 'blue', 'data-w="pct"')}</div>
      </div>
      <div class="grid mt r-stack" style="grid-template-columns:minmax(0,1fr) minmax(0,1.2fr) 200px">
        <div class="card"><div class="card-h"><h3>Live Thought Process</h3><div class="r">${badge('Live', 'green', true, 'live')}</div></div>
          <ul class="tl">${THOUGHTS.map(([t, s, d]) => `<li class="t-${s === 'o' ? 'orange' : 'blue'}"><span class="dot ${s === 'done' ? 'fill' : ''} ${s === 'now' ? 'blink fill' : ''}"></span><span class="grow small" style="color:var(--text2)">${t}</span><span class="xs muted">${d}</span></li>`).join('')}</ul>
          <div class="card soft small muted">✦ Thinking<span class="typing"> <i></i><i></i><i></i></span></div></div>
        <div class="card"><div class="card-h"><h3>Current Work</h3></div><div class="code"><div class="fh">${ic('file-code')}${w.file}<span class="ml">${badge('Live', 'green', true, 'live')}</span></div><pre>${codeLines(w.lines)}</pre></div></div>
        <div class="card r-full"><div class="card-h"><h3>Files <span class="muted" style="font-weight:400">(3)</span></h3></div>
          <div class="rows">${[['google.ts', 'M', 'blue'], ['auth.ts', 'A', 'green'], ['config.ts', 'A', 'green']].map(([f, m, t]) => `<div><span style="color:var(--orange)">${ic('file-code')}</span><span class="grow small">${f}</span>${badge(m, t, false, 'sq')}</div>`).join('')}</div>
          <h3 class="mt mb-s" style="font-size:14px">Tests</h3>
          <div class="rows">${[['unit', '2/4', 50], ['integration', '0/3', 0], ['e2e', '0/2', 0]].map(([n, v, p]) => `<div>${ring(p, 'green', 16).replace('data-v="' + p + '%"', 'data-v=""')}<span class="grow small">${n}</span><span class="small">${v}</span></div>`).join('')}</div>
        </div>
      </div>
      <div class="card mt">
        <div class="card-h"><h3>Logs</h3><div class="r"><select class="input sm" id="logLevel" style="width:auto" onchange="ACT.logFilter()"><option>All Levels</option><option>INFO</option><option>OK</option><option>WARN</option></select><input class="input" id="logSearch" placeholder="Search logs..." oninput="ACT.logFilter()" style="width:180px;padding:5px 10px">${badge('Live', 'green', true, 'live')}</div></div>
        <div class="term" id="agentLogs" style="height:160px">${[['INFO', 'Reading existing auth module...'], ['INFO', 'Identified auth providers pattern'], ['INFO', 'Generating OAuth client configuration'], ['INFO', 'Implementing callback handler...'], ['OK', 'Generated implementation (420 lines)']].map((l, i) => logLine(l, `10:24:${16 + i * 3}`)).join('')}</div>
      </div>`)}
    ${pane('ag', 1, `<div class="card mt">${activityFeed(ACTIVITY.filter(x => x.who === a.id).concat(ACTIVITY.slice(0, 3)))}</div>`)}
    ${pane('ag', 2, `<div class="grid g3 mt">${[['Read codebase', 'folder-search', true], ['Create files', 'file-plus', true], ['Make commits', 'git-commit-horizontal', true], ['Open pull requests', 'git-pull-request', a.id === 'code-agent'], ['Run shell (sandboxed)', 'terminal', true], ['Web search', 'globe', a.id !== 'code-agent'], ['Deploy', 'rocket', false], ['Access secrets', 'key-round', false], ['Approve decisions', 'user-check', false]].map(([t, i, on]) => `<div class="item">${tile(i, on ? 'green' : 'gray', 'sm')}<b class="grow">${t}</b>${badge(on ? 'Allowed' : 'Blocked', on ? 'green' : 'gray')}</div>`).join('')}</div>`)}
    ${pane('ag', 3, `<div class="card mt" style="max-width:640px"><div class="field"><label>Model</label><select class="input">${MODELS.map(m => `<option ${m === a.model ? 'selected' : ''}>${m}</option>`).join('')}<option ${MODELS.includes(a.model) ? '' : 'selected'}>${a.model}</option></select></div>
      <div class="field"><label>Temperature <span class="ml muted" id="tempV">0.3</span></label><input type="range" min="0" max="1" step="0.1" value="0.3" oninput="$('#tempV').textContent=this.value"></div>
      <div class="field"><label>System Prompt</label><textarea class="input">You are ${a.id}. ${a.desc}. Follow existing patterns in the codebase and ask for a human decision when trade-offs are material.</textarea></div>
      <button class="btn primary" data-toast="Configuration saved for ${a.id}">Save</button></div>`)}
    ${pane('ag', 4, `<div class="grid g4 mt">${[['Tasks completed', '128', 'green'], ['Success rate', '94%', 'blue'], ['Avg. task time', '3m 40s', 'purple'], ['Review rejections', '6%', 'orange']].map(([l, v, t]) => `<div class="card kpi"><small>${l}</small><div class="v">${v}</div>${spark([3, 5, 4, 6, 7, 6, 8, 9], t)}</div>`).join('')}</div>`)}`;
  },
  mount: () => streamLogs('#agentLogs'),
});

/* ---------- New Request ---------- */
let reqTags = ['auth', 'backend', 'user accounts'];
const renderReqTags = () => {
  $('#reqTags').innerHTML = reqTags.map((t, i) => `<span class="tag t-blue">${esc(t)}<button data-act="rmTag" data-i="${i}" aria-label="Remove ${esc(t)}">×</button></span>`).join('') + `<button class="chip" data-act="addTag" style="border-style:dashed;padding:3px 10px">+ Add tag</button>`;
};
ACT.rmTag = el => { reqTags.splice(+el.dataset.i, 1); renderReqTags(); };
ACT.addTag = el => {
  const inp = Object.assign(document.createElement('input'), { className: 'input', placeholder: 'tag name' });
  inp.style.width = '110px'; inp.style.padding = '4px 8px';
  el.replaceWith(inp); inp.focus();
  const done = () => { const v = inp.value.trim(); if (v && !reqTags.includes(v)) reqTags.push(v); renderReqTags(); };
  inp.onkeydown = e => { if (e.key === 'Enter') done(); if (e.key === 'Escape') renderReqTags(); };
  inp.onblur = done;
};
const SUGGEST = ['Add multi-provider OAuth support', 'Support Google, GitHub & GitLab sign-in', 'Unified OAuth provider layer with session handling'];
ACT.suggest = () => { const t = $('#reqTitle'); t.value = SUGGEST[(SUGGEST.indexOf(t.value) + 1) % SUGGEST.length]; toast('Title suggested by AI', 'sparkles'); };
ACT.fmt = el => { document.execCommand(el.dataset.cmd === 'link' ? 'createLink' : el.dataset.cmd, false, el.dataset.cmd === 'link' ? (prompt('URL') || '#') : undefined); };
ACT.createReq = () => {
  const t = $('#reqTitle').value.trim();
  if (!t) { $('#reqTitle').focus(); return toast('Please add a title', 'circle-alert'); }
  RUNS.unshift(['#run-43', esc(t), 'Queued', 0, 'feature/' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24), '—', '$0.00', 'Dhanush']);
  toast(`Request created — #run-43 queued behind #run-42`, 'rocket');
  setTimeout(() => go('runs'), 700);
};
view('new-request', {
  title: 'New Request', icon: 'circle-plus', nav: 'runs',
  render: p => `
    ${pageHead('New Request', 'Tell PocketFoundry what you want to build, fix, or improve.')}
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 300px">
      <div class="card" style="padding:4px 22px 22px">
        ${tabs([[ic('circle-plus') + 'Feature'], [ic('bug') + 'Bug'], [ic('wand-sparkles') + 'Improvement'], [ic('code-xml') + 'Refactor']], { active: p === 'bug' ? 1 : 0, style: 'margin:0 -8px 20px' })}
        <div class="field"><label>Title <button class="btn soft sm" data-act="suggest">${ic('sparkles')}Suggest with AI</button></label><input class="input" id="reqTitle" value="${p === 'bug' ? 'Session expires too early on mobile' : 'Add multi-provider OAuth support'}"></div>
        <div class="field"><label>Description</label>
          <div class="input" style="padding:0"><div contenteditable="true" style="min-height:96px;padding:12px;outline:0;line-height:1.7">Add OAuth support for Google, GitHub and GitLab with secure session management.<br>Follow existing auth patterns in the codebase.</div>
          <div class="flex" style="gap:2px;border-top:1px solid var(--border2);padding:5px 8px">${[['bold', 'bold'], ['italic', 'italic'], ['link', 'link'], ['insertUnorderedList', 'list'], ['insertOrderedList', 'list-ordered']].map(([c, i]) => `<button type="button" class="btn ghost icon" style="padding:5px" data-act="fmt" data-cmd="${c}" onmousedown="event.preventDefault()" aria-label="${c}">${ic(i)}</button>`).join('')}</div></div></div>
        <div class="field"><label>Context <em>(optional)</em></label><div class="flex"><input class="input" placeholder="Add relevant context, links, or files..."><button class="btn icon" data-toast="Attach files" aria-label="Attach">${ic('paperclip')}</button></div></div>
        <div class="field"><label>Tags</label><div class="chips" id="reqTags"></div></div>
        <div class="field"><label>Priority</label><div class="flex">${['Low', 'Medium', 'High', 'Critical'].map(x => `<button class="chip ${x === 'High' ? 'sel' : ''}" data-pick="prio" style="border-radius:8px;padding:8px 24px">${x}</button>`).join('')}</div></div>
        <div class="field"><label>Human approval</label><label class="check"><input type="checkbox" checked> Ask me before merging to main</label></div>
        <div class="flex" style="justify-content:flex-end"><button class="btn" data-go="runs">Cancel</button><button class="btn primary" data-act="createReq">Create Request ${ic('arrow-right')}</button></div>
      </div>
      <div class="col">
        <div class="card"><div class="card-h"><h3>Relevant Context</h3></div>${fileCard('file-text', 'architecture.md', 'System design and auth flows') + fileCard('file-code', 'auth.ts', 'Current authentication module', 'orange') + fileCard('file-text', 'session.md', 'Session management patterns', 'gray')}</div>
        <div class="card"><div class="card-h"><h3>Similar Requests</h3></div>${[['Add GitHub OAuth', '#12 · Completed', 'circle-check', 'green'], ['Fix session expiry bug', '#8 · Completed', 'circle-check', 'green'], ['Add multi-tenancy to auth', '#5 · In Progress', 'circle-dot', 'blue'], ['Improve error handling', '#3 · Completed', 'circle-check', 'green']].map(([t, s, i, c]) => `<div class="item" data-go="runs"><span style="color:var(--${c === 'green' ? 'green' : 'blue'})">${ic(i)}</span><div class="grow"><b>${t}</b><small>${s}</small></div></div>`).join('')}</div>
        <div class="card"><div class="card-h"><h3>Estimate</h3></div><div class="kv"><span>Duration</span><span>~30 min</span><span>Cost</span><span>$0.90 – $1.40</span><span>Agents</span><span>5</span></div></div>
      </div>
    </div>`,
  mount: renderReqTags,
});
