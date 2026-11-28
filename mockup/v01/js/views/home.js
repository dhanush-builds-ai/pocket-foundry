/* Home: factory floor. KPIs, SDLC flow board (a drop only moves a spec when its stage gate has passed), needs you, recent activity, drift warnings.
   Reads data.js + core.js. Everything is derived from the data. */

let HOME_DRAG = null;
const HOME_TONE_OF = a => a.startsWith('gate') ? 'teal' : a.startsWith('finding') ? 'red' : (a.startsWith('decision') || a.startsWith('cr.')) ? 'orange' : a.startsWith('commit') ? 'dark' : a.startsWith('adr') ? 'green' : 'blue';

/* open findings targeting the spec itself or any of its PBIs */
function homeOpenFindings(spec) {
  const ids = new Set([spec.id, ...PBIS.filter(p => p.spec === spec.id).map(p => p.id)]);
  return FINDINGS.filter(f => f.status === 'open' && ids.has(f.target));
}

/* everything waiting for a human: pending decisions, gates and change requests */
function homeNeeds() {
  return [
    ...DECISIONS.filter(d => d.status === 'pending').map(d => ({ id: d.id, title: d.title, icon: TYPE_META.DEC[1], tone: TYPE_META.DEC[2], age: d.time })),
    ...GATES.filter(g => g.status === 'pending').map(g => ({ id: g.id, title: `${stageOf(g.stage)?.gate || g.stage} · ${g.subject}`, icon: TYPE_META.GATE[1], tone: TYPE_META.GATE[2], age: g.requested })),
    ...CRS.filter(c => c.status === 'pending').map(c => ({ id: c.id, title: c.title, icon: TYPE_META.CR[1], tone: TYPE_META.CR[2], age: c.time })),
  ];
}

function homeCard(s) {
  const r = rollup(s.id), open = homeOpenFindings(s), high = open.some(f => f.severity === 'high');
  const ct = CHANGE_TYPES.find(c => c.id === s.type) || { name: s.type, tone: 'gray' };
  return `<div class="flow-card" draggable="true" data-id="${s.id}" data-go="specs/${s.id}">
    <div class="flex">${ref(s.id)}<span class="ml xs muted">${esc(s.version)}</span></div>
    <div class="b" style="margin:8px 0;line-height:1.35">${esc(s.title)}</div>
    ${badge(ct.name, ct.tone, false, 'sq')}
    <div class="flex xs muted" style="margin-top:10px;gap:8px;flex-wrap:wrap"><b style="color:var(--text2)">${money(r.cost)}</b><span>${hrs(r.hours)}</span>${open.length ? `<span class="ml">${badge(`${ic('swords')}${open.length} open`, high ? 'red' : 'orange')}</span>` : ''}</div>
  </div>`;
}

function homeBoard() {
  return `<div class="flow" style="grid-template-columns:repeat(${STAGES.length},minmax(118px,1fr))">${STAGES.map(st => {
    const cards = SPECS.filter(s => s.stage === st.id);
    return `<div class="flow-col" data-stage="${st.id}">
      <h4>${tile(st.icon, st.tone, 'sm')}<span class="grow">${st.name}</span><span class="pill-n">${cards.length}</span></h4>
      <div class="gate">${ic('lock')}${esc(st.gate)}</div>
      ${cards.map(homeCard).join('') || '<div class="xs muted" style="padding:6px 2px">No specs here</div>'}
    </div>`;
  }).join('')}</div>`;
}

/* [icon, tone, text, refs-html] */
function homeDrift() {
  const rows = [];
  const noTest = SPECS.flatMap(s => s.scenarios.filter(sc => !sc.test));
  if (noTest.length) rows.push(['flask-conical', 'orange', `${noTest.length} BDD scenarios have no test`, noTest.map(sc => ref(sc.id)).join('')]);
  const noOwner = PBIS.filter(p => !p.assignee);
  if (noOwner.length) rows.push(['user-x', 'gray', `${noOwner.length} PBIs without an assignee`, noOwner.map(p => ref(p.id)).join('')]);
  FINDINGS.filter(f => f.status === 'open' && f.severity === 'high').forEach(f => rows.push(['swords', 'red', `Open high finding: ${f.title}`, ref(f.id)]));
  TESTS.filter(t => t.status === 'failing').forEach(t => {
    const spec = SPECS.find(s => s.scenarios.some(sc => sc.id === t.scenario));
    if (spec && (spec.stage === 'build' || spec.stage === 'review')) rows.push(['flask-conical', 'red', `${t.name} is failing in ${stageOf(spec.stage).name}`, ref(t.id) + ref(spec.id)]);
  });
  return rows;
}

/* a refused drop: flash the target column and say why */
function homeDeny(col, text, icon) {
  toast(text, icon);
  col.classList.add('deny');
  setTimeout(() => col.classList.remove('deny'), 1200);
}

/* moves a spec one stage forward, only when the gate of its current stage has passed */
function homeDrop(id, toId, col) {
  const spec = SPECS.find(s => s.id === id);
  if (!spec || spec.stage === toId) return;
  const from = stageIdx(spec.stage), to = stageIdx(toId);
  if (to !== from + 1) return homeDeny(col, `Process can't be skipped: ${id} moves one stage forward at a time`, 'ban');
  const cur = STAGES[from], gate = GATES.find(g => g.subject === id && g.stage === cur.id);
  if (!gate || gate.status !== 'passed') {
    const fails = spec.checks ? spec.checks.filter(c => !c).length : 0;
    const why = !gate ? 'not requested yet' : fails ? `${fails} checks failing` : `gate ${gate.status}`;
    logEvent('dhanush', 'gate.bypass_denied', id, `${cur.gate}: ${why}`);
    homeDeny(col, `Blocked by gate “${cur.gate}”: ${why}${gate ? ' — approve it in Inbox' : ''}`, 'shield-alert');
    setTimeout(() => { if (ROUTE === 'home') refresh(); }, 1300); // refresh the activity list once the flash is done
    return;
  }
  spec.stage = toId;
  spec.updated = 'just now';
  logEvent('dhanush', 'spec.stage_moved', id, `${cur.name} → ${STAGES[to].name}`);
  toast(`${id} moved to ${STAGES[to].name}`, 'circle-check');
  refresh();
}

function homeMount() {
  $$('.flow-card[draggable="true"]').forEach(card => {
    card.addEventListener('dragstart', e => {
      HOME_DRAG = card.dataset.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', HOME_DRAG);
      card.style.opacity = '.4';
    });
    card.addEventListener('dragend', () => {
      card.style.opacity = '';
      $$('.flow-col.over').forEach(c => c.classList.remove('over'));
    });
  });
  $$('.flow-col').forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; col.classList.add('over'); });
    col.addEventListener('dragleave', e => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); });
    col.addEventListener('drop', e => {
      e.preventDefault();
      col.classList.remove('over');
      const id = HOME_DRAG;
      HOME_DRAG = null;
      if (id) homeDrop(id, col.dataset.stage, col);
    });
  });
}

function homeRender() {
  const t = totals(), needs = homeNeeds();
  const inFlight = SPECS.filter(s => s.status !== 'Released');
  const busy = inFlight.filter(s => s.stage === 'build' || s.stage === 'review').length;
  const spent = Math.min(100, t.cost / PROJECT.budget * 100);
  const hTot = (t.agentH + t.humanH) || 1, agentPct = t.agentH / hTot * 100;
  const kpi = (label, value, sub, extra = '', attrs = '') => `<div class="card kpi"${attrs ? ' ' + attrs : ''}><small>${label}</small><div class="v">${value}</div>${extra}<small class="muted">${sub}</small></div>`;
  const kpis = [
    kpi('Specs in flight', inFlight.length, `${busy} in build or review`),
    kpi('Pending in Inbox', needs.length, 'decisions, gates and change requests', '', 'data-go="inbox" style="cursor:pointer"'),
    kpi('Spent', money(t.cost), `of $${PROJECT.budget} budget · ${spent.toFixed(0)}% used`, `<div style="margin:6px 0 4px">${bar(spent, 'purple', 'thin')}</div>`),
    kpi('Time: agent / human', `${hrs(t.agentH)} / ${hrs(t.humanH)}`, `${agentPct.toFixed(0)}% of hours done by agents`, `<div class="stackbar" style="margin:6px 0 4px"><i class="t-purple" style="width:${agentPct}%"></i><i class="t-teal" style="width:${100 - agentPct}%"></i></div>`),
  ].join('');

  const needsList = needs.map(n => `<div class="item" data-go="inbox/${n.id}">${tile(n.icon, n.tone, 'sm')}<div class="grow"><b>${esc(n.title)}</b><small>${ref(n.id)} · ${esc(n.age)}</small></div></div>`).join('')
    || `<div class="empty">${ic('party-popper')}Nothing waiting for you</div>`;

  const activity = `<ul class="tl">${EVENTS.slice(-6).reverse().map(e => `<li class="t-${HOME_TONE_OF(e.action)}"><span class="dot fill"></span><div class="grow">
      <div class="small">${who(e.who)}</div>
      <div class="small" style="margin-top:2px">${esc(e.detail)}</div>
      <div class="xs muted" style="margin-top:3px">${esc(e.ts)} · <span class="mono">${esc(e.action)}</span>${byId(e.target) ? ` · ${ref(e.target)}` : ` · ${esc(e.target)}`}</div>
    </div></li>`).join('')}</ul>`;

  const drift = homeDrift();
  const driftRows = drift.length
    ? `<div class="rows">${drift.map(([i, tn, text, refs]) => `<div>${tile(i, tn, 'sm')}<span class="grow small">${esc(text)}</span><span class="refs">${refs}</span></div>`).join('')}</div>`
    : `<div class="empty">${ic('circle-check')}No drift. Every scenario, PBI and gate is traceable.</div>`;

  return `
    ${pageHead(esc(PROJECT.name), `${esc(PROJECT.desc)} · <span class="mono">${esc(PROJECT.repo)}</span> · ${esc(PROJECT.template)}`,
      `<button class="btn primary" data-go="guide/new">${ic('plus')}New request</button><button class="btn" data-go="trace">${ic('git-fork')}Trace</button>`)}
    <div class="grid g4 mb">${kpis}</div>
    <div class="card mb">
      <div class="card-h"><h3>SDLC flow</h3><span class="small muted">Specs move one stage at a time. The gate under each stage has to pass first.</span></div>
      ${homeBoard()}
    </div>
    <div class="grid g2 r-2">
      <div class="card"><div class="card-h"><h3>Needs you</h3><div class="r">${badge(String(needs.length), 'orange')}</div></div>${needsList}</div>
      <div class="card"><div class="card-h"><h3>Recent activity</h3><div class="r"><span class="small muted">last 6 events</span></div></div>${activity}</div>
    </div>
    <div class="card mt">
      <div class="card-h"><h3>Drift warnings</h3><div class="r">${badge(String(drift.length), drift.length ? 'orange' : 'green', true)}</div></div>
      ${driftRows}
    </div>`;
}

view('home', {
  title: 'Home', icon: 'layout-dashboard',
  render: () => homeRender(),
  mount: () => homeMount(),
});
