/* Runs: execution view for PBIs being built. Left = active runs; right = Ralph loop + budget, live log,
   micro-commits, linked trace. Reads data.js + core.js.
   Top-level names are RUNS_* / runs* so they never collide with other views. */

const RUNS_DEFAULT = 'PBI-102';
const RUNS_CAP_USD = +(/budget_per_pbi_usd:\s*([\d.]+)/.exec(SDLC_YAML)?.[1] || 5);
const RUNS_LEVEL = { INFO: 'inf', OK: 'ok', WARN: 'warn', ERR: 'err' };
const RUNS_PAUSED = new Set(), RUNS_STOPPED = new Set();

/* what each Ralph iteration hit and what the builder changed (narrative, keyed by PBI) */
const RUNS_LOOP = {
  'PBI-102': [
    ['SC-1.2 red: callback 500s when code is missing', 'added code and state guard, token exchange wired'],
    ['T-12 red: session row not persisted', 'session stored in Postgres, cached in Redis'],
    ['F-31 critic: state parameter not validated (CSRF)', 'state checked against signed cookie (C-d15a3b)'],
    ['F-32 critic: sessions table lacks tenant_id', 'tenant_id and RLS policy added in 0007, re-check pending'],
  ],
  'PBI-103': [
    ['T-13 red: revoked session still accepted', 'revoked flag checked on every request'],
    ['F-34 critic: Redis serves revoked sessions for 60s', 'disputed after 3 rounds, escalated to DEC-3'],
  ],
  'PBI-202': [
    ['SC-2.2 red: capacity PATCH accepted a negative value', 'guard in service layer, returns SLOT_FULL'],
  ],
  'PBI-203': [
    ['F-37 experience: hard-coded colour #2563eb', 'switched to the --blue design token'],
    ['T-23 flaky: calendar update arrives after 2.4s', 'subscribed to the ledger stream, now under 2s'],
    ['Design-token lint: unused token left in Week.tsx', 'removed, lint clean'],
  ],
};
const RUNS_FALLBACK = ['check failing on a scenario', 'builder patched it and the scenario re-ran green'];

const RUNS_ACTIVE = () => PBIS.filter(p => p.status === 'in-progress' || p.status === 'review');
const RUNS_RUNNING = p => p.status === 'in-progress' || p.status === 'review';
const RUNS_PBI = param => (nodeType(param) === 'PBI' && byId(param)) || byId(RUNS_DEFAULT);
const RUNS_AGENT = p => AGENTS.find(a => a.id === p.assignee?.id);
const RUNS_ROUTE = ag => ag && ROUTES.find(r => r.use.includes(ag.name));
const RUNS_COMMITS = p => children(p.id).filter(c => c.kind === 'committed').map(c => COMMITS.find(x => x.id === c.id)).filter(Boolean);

/* in-progress: the last used iteration is live; review/done: every used iteration is finished */
const RUNS_STATE = (p, i) => {
  if (p.status === 'in-progress') { const cur = Math.max(p.iterations, 1); return i < cur ? 'done' : i === cur ? 'now' : 'queued'; }
  return i <= p.iterations ? 'done' : 'queued';
};
const RUNS_STEPS = p => Array.from({ length: p.cap }, (_, k) => {
  const i = k + 1, st = RUNS_STATE(p, i), [failed, fixed] = RUNS_LOOP[p.id]?.[k] || RUNS_FALLBACK;
  const [label, tone, icon] = st === 'done' ? ['Passed', 'green', 'circle-check'] : st === 'now' ? ['Running', 'blue', 'loader-circle'] : ['Queued', 'gray', 'circle-dashed'];
  const body = st === 'done'
    ? `<div class="muted"><b style="color:var(--text)">Failed</b> ${esc(failed)}</div><div class="mt-s"><b>Fixed</b> ${esc(fixed)}</div>`
    : st === 'now' ? `<span class="muted">Chasing:</span> ${esc(failed)}` : '<span class="muted">Not started</span>';
  return `<div class="card soft" style="flex:1 0 170px;padding:10px 12px;${st === 'now' ? 'border-color:var(--cd);background:var(--cb)' : ''}">
    <div class="flex" style="gap:6px;margin-bottom:8px"><b class="small">${ic(icon)}Iteration ${i}</b><span class="ml">${badge(label, tone, st === 'now', st === 'now' ? 'live' : '')}</span></div>
    <div class="small" style="line-height:1.5">${body}</div>
  </div>`;
}).join('');

/* live log: lines come from the agent's route, its scenario test and open findings */
const RUNS_POOL = p => {
  const ag = RUNS_AGENT(p), route = RUNS_ROUTE(ag);
  const model = route ? route.model : (ag?.model || 'n/a');
  const tok = 1200 + p.iterations * 260;
  const sc = p.scenarios[0], t = sc && TESTS.find(x => x.scenario === sc);
  const open = FINDINGS.find(f => f.target === p.id && f.status !== 'resolved');
  return [
    ['INFO', `[gas-city] formula build.feature · step ${Math.min(6, 2 + p.iterations)}/6`],
    ['INFO', `[litellm] ${route ? route.alias : 'builder'} → ${model} ${tok.toLocaleString('en-US')} tok $${(tok * 0.000006).toFixed(3)} tags: pbi=${p.id}`],
    !t ? ['INFO', `[pytest] ${p.id} collecting tests`]
      : t.status === 'failing' ? ['ERR', `[pytest] ${sc} failing · ${t.name}`]
      : ['OK', `[pytest] ${sc} passed`],
    ['INFO', `[git] micro-commit pushed · ${p.id}`],
    ['OK', '[semgrep] 0 new findings'],
    open ? ['WARN', `[critic] ${open.id} open · ${open.title}`] : ['OK', '[critic] no open findings'],
  ];
};
const RUNS_T = back => new Date(Date.now() - back * 1000).toTimeString().slice(0, 8);
const RUNS_LINE = ([lvl, text], t) => `<div><span class="t">${t}</span>  <span class="${RUNS_LEVEL[lvl]}">${lvl.padEnd(4)}</span> ${esc(text)}</div>`;
const RUNS_LOG_HTML = p => {
  if (!RUNS_AGENT(p)) return RUNS_LINE(['INFO', '[tracker] human-assigned · hours logged by hand, no model calls'], RUNS_T(0));
  if (!RUNS_RUNNING(p)) return RUNS_LINE(['OK', `[runs] status ${p.status.replace('-', ' ')} · ${p.iterations} iterations · ${money(p.cost)}`], RUNS_T(0));
  const pool = RUNS_POOL(p);
  const past = pool.map((l, i) => RUNS_LINE(l, RUNS_T((pool.length - i) * 4))).join('');
  const st = RUNS_STOPPED.has(p.id) ? ['ERR', 'run stopped by dhanush · worktree kept for review']
    : RUNS_PAUSED.has(p.id) ? ['WARN', 'run paused by dhanush · agents finish their current step'] : null;
  return past + (st ? RUNS_LINE(st, RUNS_T(0)) : '');
};

const RUNS_ITEM = (x, sel) => {
  const ag = RUNS_AGENT(x);
  return `<div class="item ${sel ? 'sel' : ''}" data-go="runs/${x.id}">
    <div class="grow">
      <div class="flex" style="gap:8px">${ref(x.id)}<span class="ml">${statusBadge(x.status)}</span></div>
      <b class="mt-s">${esc(x.title)}</b>
      <div class="flex mt-s" style="gap:8px;flex-wrap:wrap">${who(x.assignee)}</div>
      <div class="flex xs muted mt-s" style="gap:8px"><span>${ag ? esc(ag.runtime) : 'Human'}</span><span class="ml">iter ${x.iterations}/${x.cap}</span></div>
    </div>
  </div>`;
};

view('runs', {
  title: 'Runs', icon: 'hammer',
  render: param => {
    const p = RUNS_PBI(param), ag = RUNS_AGENT(p), route = RUNS_ROUTE(ag);
    const active = RUNS_RUNNING(p), paused = RUNS_PAUSED.has(p.id), stopped = RUNS_STOPPED.has(p.id);
    const canAct = active && !stopped;
    const spent = Math.min(100, p.cost / RUNS_CAP_USD * 100);
    const commits = RUNS_COMMITS(p);
    const findings = FINDINGS.filter(f => f.target === p.id);

    const head = `${crumb(['Runs', 'runs'], p.id)}
      <div class="page-head">
        <div class="grow">
          <h1>${esc(p.title)} ${stopped ? badge('Stopped', 'red', true) : statusBadge(p.status)}</h1>
          <div class="flex small muted mt" style="gap:14px;flex-wrap:wrap">
            ${who(p.assignee)}
            ${ag ? `<span class="flex" style="gap:6px">${ic('terminal')}${esc(ag.runtime)}</span><span class="flex" style="gap:6px">${ic('cpu')}${esc(ag.model)}</span>` : ''}
            ${route ? `<span class="badge sq t-teal">${ic('route')}LiteLLM · ${esc(route.alias)}</span>` : ''}
            ${ref(p.spec, true)}
          </div>
        </div>
        <div class="actions">
          <button class="btn" data-act="runsPause" data-id="${p.id}" ${canAct ? '' : 'disabled'}>${ic(paused ? 'play' : 'pause')}${paused ? 'Resume' : 'Pause'}</button>
          <button class="btn danger" data-act="runsStop" data-id="${p.id}" ${canAct ? '' : 'disabled'}>${ic('square')}Stop</button>
        </div>
      </div>`;

    const left = `<div class="card">
      <div class="card-h"><h3>${ic('hammer')}Active runs</h3><div class="r"><span class="pill-n">${RUNS_ACTIVE().length}</span></div></div>
      ${RUNS_ACTIVE().map(x => RUNS_ITEM(x, x.id === p.id)).join('') || '<div class="empty">No active runs</div>'}
    </div>`;

    const ralph = p.cap
      ? `<div class="card">
          <div class="card-h"><h3>${ic('refresh-cw')}Ralph loop</h3><span class="small muted">iterate until checks pass · max ${p.cap}</span>
            <div class="r">${badge(`${p.iterations} of ${p.cap} used`, 'purple')}</div></div>
          <div class="flex" style="align-items:stretch;overflow-x:auto;padding-bottom:4px">${RUNS_STEPS(p)}</div>
          <div class="flex mt" style="gap:12px"><span class="small muted nowrap">Budget per PBI</span><div class="grow">${bar(spent, spent > 90 ? 'red' : 'purple', 'thin')}</div><span class="small b nowrap">${money(p.cost)} / ${money(RUNS_CAP_USD)}</span></div>
        </div>`
      : `<div class="callout t-blue">${ic('user')}<div><b>No build loop</b>Assigned to a human, so there are no model calls to meter. Hours are logged by hand.</div></div>`;

    const logCard = `<div class="card">
      <div class="card-h"><h3>${ic('terminal')}Live log</h3><div class="r">${paused ? badge('Paused', 'gray', true) : stopped ? badge('Stopped', 'red', true) : active ? badge('Streaming', 'green', true, 'live') : badge('Idle', 'gray', true)}</div></div>
      <div class="term" id="runsLog" style="height:240px">${RUNS_LOG_HTML(p)}</div>
    </div>`;

    const commitsCard = `<div class="card">
      <div class="card-h"><h3>${ic('git-commit-horizontal')}Micro-commits</h3><div class="r"><span class="pill-n">${commits.length}</span></div></div>
      ${commits.length ? `<div class="rows">${commits.map(c => `<div>${ic('git-commit-horizontal', 'm2')}
        <div class="grow" style="min-width:0"><div class="small" style="line-height:1.4">${esc(c.msg)}</div>
          <div class="xs muted mt-s flex" style="gap:8px;flex-wrap:wrap"><span class="mono">${esc(c.id.slice(2))}</span>${who(c.by)}<span class="ml">${esc(c.ts)}</span></div></div>
        <span class="small nowrap" style="color:var(--green)">+${c.add}</span><span class="small nowrap" style="color:var(--red)">−${c.del}</span>
      </div>`).join('')}</div>` : '<div class="empty">No commits yet</div>'}
    </div>`;

    const linked = `<div class="card">
      <div class="card-h"><h3>${ic('link')}Linked</h3><div class="r">${traceBtn(p.id)}</div></div>
      <div class="kv">
        <div>Spec</div><div>${ref(p.spec, true)}</div>
        <div>ADRs</div><div class="refs" style="justify-content:flex-end">${p.adrs.length ? p.adrs.map(a => ref(a)).join('') : '<span class="muted">None</span>'}</div>
      </div>
      <div class="sep"></div>
      <div class="xs muted b" style="text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">Scenarios · tests</div>
      ${p.scenarios.length ? `<div class="rows">${p.scenarios.map(id => {
        const sc = byId(id), t = sc && TESTS.find(x => x.id === sc.test);
        return `<div>${ref(id)}<span class="grow small">${esc(sc?.title)}</span>${t ? statusBadge(t.status) : badge('No test yet', 'orange', true)}</div>`;
      }).join('')}</div>` : '<div class="small muted">No scenarios linked</div>'}
      <div class="sep"></div>
      <div class="xs muted b" style="text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px">Findings</div>
      ${findings.length ? `<div class="rows">${findings.map(f => `<div>${ref(f.id)}<span class="grow small">${esc(f.title)}</span>${statusBadge(f.status)}</div>`).join('')}</div>` : '<div class="small muted">No findings</div>'}
    </div>`;

    return head + `<div class="grid r-2" style="grid-template-columns:minmax(260px,320px) minmax(0,1fr);align-items:start">
      ${left}
      <div class="col">${ralph}${logCard}${commitsCard}${linked}</div>
    </div>`;
  },
  /* live log streams only for an agent run that is in progress or review and not paused or stopped */
  mount: param => {
    const p = RUNS_PBI(param);
    if (!RUNS_AGENT(p) || !RUNS_RUNNING(p)) return;
    const pool = RUNS_POOL(p);
    let k = 0;
    live(() => {
      const box = $('#runsLog');
      if (!box || RUNS_PAUSED.has(p.id) || RUNS_STOPPED.has(p.id)) return;
      box.insertAdjacentHTML('beforeend', RUNS_LINE(pool[k++ % pool.length], RUNS_T(0)));
      if (box.children.length > 80) box.firstElementChild.remove();
      box.scrollTop = box.scrollHeight;
    });
  },
});

ACT.runsPause = el => {
  const p = byId(el.dataset.id); if (!p) return;
  if (RUNS_PAUSED.has(p.id)) {
    RUNS_PAUSED.delete(p.id);
    logEvent('dhanush', 'run.resumed', p.id, `Resumed at iteration ${p.iterations}`);
    toast(`${p.id} resumed`, 'play');
  } else {
    RUNS_PAUSED.add(p.id);
    logEvent('dhanush', 'run.paused', p.id, `Paused at iteration ${p.iterations}`);
    toast(`${p.id} paused — agents finish their current step`, 'pause');
  }
  refresh();
};
ACT.runsStop = el => {
  const p = byId(el.dataset.id); if (!p || RUNS_STOPPED.has(p.id)) return;
  RUNS_STOPPED.add(p.id); RUNS_PAUSED.delete(p.id);
  logEvent('dhanush', 'run.stopped', p.id, `Stopped at iteration ${p.iterations}`);
  toast(`${p.id} stopped — worktree kept for review`, 'square');
  refresh();
};
