/* Backlog (PBIs): board + table, PBI drawer (spec, definition of done, assignee, budget, commits, findings),
   add-PBI that refuses to save without a spec link. Reads data.js + core.js.
   Top-level names are BACKLOG_* / backlog* so they never collide with other views. */

const BACKLOG_LANES = [
  ['todo', 'To do', 'circle-dashed', 'gray'],
  ['in-progress', 'In progress', 'loader-circle', 'blue'],
  ['review', 'Review', 'swords', 'purple'],
  ['blocked', 'Blocked', 'octagon-alert', 'red'],
  ['done', 'Done', 'circle-check', 'green'],
];
const BACKLOG_FILTERS = [
  ['all', 'All', () => true],
  ['agents', 'Agents', p => p.assignee?.kind === 'agent'],
  ['humans', 'Humans', p => p.assignee?.kind === 'human'],
  ['spikes', 'Spikes', p => p.type === 'spike'],
];
/* per-PBI budget cap comes from the SDLC policy (build.budget_per_pbi_usd) */
const BACKLOG_CAP_USD = +(/budget_per_pbi_usd:\s*([\d.]+)/.exec(SDLC_YAML)?.[1] || 5);
let BACKLOG_FILTER = 'all', BACKLOG_TAB = 0;

const BACKLOG_PBI = param => (nodeType(param) === 'PBI' && byId(param)) || null;
const BACKLOG_FILTERED = () => PBIS.filter(BACKLOG_FILTERS.find(f => f[0] === BACKLOG_FILTER)[2]);
const BACKLOG_COMMITS = p => children(p.id).filter(c => c.kind === 'committed').map(c => COMMITS.find(x => x.id === c.id)).filter(Boolean);
const BACKLOG_TYPE = p => {
  const c = CHANGE_TYPES.find(t => t.id === p.type);
  return c ? badge(c.name, c.tone, false, 'sq') : badge(esc(p.type), 'gray', false, 'sq');
};
const BACKLOG_H = t => `<div class="xs muted b" style="text-transform:uppercase;letter-spacing:.5px;margin:18px 0 8px">${t}</div>`;

const BACKLOG_CHIPS = () => `<div class="chips mb">${BACKLOG_FILTERS.map(([k, l, fn]) =>
  `<button class="chip ${BACKLOG_FILTER === k ? 'sel' : ''}" data-act="backlogFilter" data-f="${k}">${l}<span class="pill-n">${PBIS.filter(fn).length}</span></button>`
).join('')}</div>`;

const BACKLOG_CARD = (p, cur) => {
  const n = p.scenarios.length;
  return `
  <div class="kcard" data-go="backlog/${p.id}" style="${p.id === cur ? 'border-color:var(--blue);box-shadow:0 0 0 1px var(--blue)' : ''}">
    <div class="flex" style="gap:6px;margin-bottom:6px">${ref(p.id)}<span class="ml">${BACKLOG_TYPE(p)}</span></div>
    <b style="display:block;font-weight:600;line-height:1.35">${esc(p.title)}</b>
    <div class="small muted mt-s">${ref(p.spec)} · ${n ? `${n} scenario${n === 1 ? '' : 's'}` : '<span style="color:var(--orange)">no scenario linked</span>'}</div>
    ${p.blockedBy ? `<div class="flex small mt-s" style="gap:6px;color:var(--red)">${ic('lock')}Blocked by ${ref(p.blockedBy)}</div>` : ''}
    <div class="flex mt-s" style="gap:6px;flex-wrap:wrap">${who(p.assignee)}${p.assignee ? kindBadge(p.assignee.id) : ''}</div>
    <div class="flex xs muted mt-s" style="gap:8px;flex-wrap:wrap"><span>${hrs(p.est)} est · ${hrs(p.actual)} actual</span><span class="ml mono">${money(p.cost)}</span></div>
    ${p.cap ? `<div class="flex xs muted mt-s" style="gap:6px">${ic('refresh-cw')}iter ${p.iterations}/${p.cap}</div>` : ''}
  </div>`;
};

const BACKLOG_BOARD = (list, cur) => `<div class="board" style="grid-template-columns:repeat(5,minmax(200px,1fr))">${BACKLOG_LANES.map(([id, label, icon, tone]) => {
  const items = list.filter(p => p.status === id);
  return `<div class="lane"><h4><span class="t-${tone}" style="color:var(--c);display:inline-flex">${ic(icon)}</span>${label}<span class="pill-n ml">${items.length}</span></h4>${items.map(p => BACKLOG_CARD(p, cur)).join('') || '<div class="xs muted" style="padding:8px 4px">Nothing here</div>'}</div>`;
}).join('')}</div>`;

const BACKLOG_TABLE = (list, cur) => `<div class="card flush"><div class="tscroll"><table class="table">
  <thead><tr><th>PBI</th><th>Title</th><th>Spec</th><th>Type</th><th>Assignee</th><th>Status</th><th class="right">Est / actual</th><th class="right">Cost</th><th class="right">Iterations</th></tr></thead>
  <tbody>${list.length ? list.map(p => `<tr data-go="backlog/${p.id}" class="${p.id === cur ? 'sel' : ''}">
    <td>${ref(p.id)}</td>
    <td><b>${esc(p.title)}</b></td>
    <td>${ref(p.spec)}</td>
    <td>${BACKLOG_TYPE(p)}</td>
    <td>${who(p.assignee)}</td>
    <td>${statusBadge(p.status)}</td>
    <td class="right mono nowrap">${hrs(p.est)} / ${hrs(p.actual)}</td>
    <td class="right mono nowrap">${money(p.cost)}</td>
    <td class="right nowrap">${p.cap ? `${p.iterations} / ${p.cap}` : '—'}</td>
  </tr>`).join('') : '<tr><td colspan="9" class="muted" style="text-align:center;padding:24px">No PBIs match this filter</td></tr>'}</tbody>
</table></div></div>`;

const BACKLOG_DRAWER = p => {
  const cap = BACKLOG_CAP_USD;
  const scs = p.scenarios.map(id => byId(id)).filter(Boolean);
  const commits = BACKLOG_COMMITS(p);
  const findings = FINDINGS.filter(f => f.target === p.id);
  const cur = p.assignee?.id || '';
  const opts = AGENTS.filter(a => /^builder-/.test(a.id) || a.id === cur).concat(PEOPLE);
  const pct = Math.min(100, p.cost / cap * 100);

  const dod = scs.length ? scs.map(sc => {
    const t = TESTS.find(x => x.id === sc.test);
    return `<div class="card soft" style="padding:10px 12px;margin-bottom:8px">
      <div class="flex" style="gap:8px;flex-wrap:wrap">${ref(sc.id)}<b style="font-size:12.5px">${esc(sc.title)}</b></div>
      <div class="small muted mt-s" style="line-height:1.6"><b>Given</b> ${esc(sc.given)}<br><b>When</b> ${esc(sc.when)}<br><b>Then</b> ${esc(sc.then)}</div>
      <div class="flex mt-s" style="gap:6px">${t ? ref(t.id) + statusBadge(t.status) : badge('No test yet', 'orange', true)}</div>
    </div>`;
  }).join('') : `<div class="callout t-orange">${ic('triangle-alert')}<div><b>No verifiable done</b>Link at least one spec scenario before this PBI can be ready for build.</div></div>`;

  const select = `<select class="input sm" style="width:auto;max-width:230px" aria-label="Assignee" data-id="${p.id}" onchange="ACT.backlogAssign(this)">
    <option value="">Unassigned</option>
    ${opts.map(x => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}
  </select>`;

  return drawerHead('square-check', 'blue', esc(p.title), `${p.id} · ${p.spec}`) + `
  <div class="drawer-b">
    <div class="flex" style="gap:8px;flex-wrap:wrap;margin-bottom:14px">${statusBadge(p.status)}${BACKLOG_TYPE(p)}${p.assignee ? kindBadge(p.assignee.id) : ''}</div>
    ${p.note ? `<div class="callout t-orange mb">${ic('flask-conical')}<div><b>Spike · cannot merge</b>${esc(p.note)}</div></div>` : ''}
    ${p.blockedBy ? `<div class="lock-note mb">${ic('lock')}<span>Blocked by ${ref(p.blockedBy, true)}</span></div>` : ''}
    <div class="kv">
      <div>Spec</div><div>${ref(p.spec, true)}</div>
      <div>Assignee</div><div>${select}</div>
      <div>Estimate / actual</div><div class="mono">${hrs(p.est)} / ${hrs(p.actual)}</div>
      <div>Ralph iterations</div><div>${p.cap ? `${p.iterations} of ${p.cap}` : '—'}</div>
    </div>
    ${BACKLOG_H('Budget')}
    <div class="flex xs muted" style="margin-bottom:6px"><span>Agent spend</span><span class="ml mono">${money(p.cost)} of ${money(cap)} cap</span></div>
    ${bar(pct, pct > 90 ? 'red' : 'purple')}
    ${BACKLOG_H(`Definition of done · ${scs.length} scenario${scs.length === 1 ? '' : 's'}`)}
    ${dod}
    ${BACKLOG_H(`Commits · ${commits.length}`)}
    ${commits.length ? `<div class="rows">${commits.map(c => `<div>${ic('git-commit-horizontal', 'm2')}<span class="mono xs nowrap">${esc(c.id.slice(2))}</span><span class="grow small">${esc(c.msg)}</span><span class="small nowrap" style="color:var(--green)">+${c.add}</span></div>`).join('')}</div>` : '<div class="small muted">No commits yet</div>'}
    ${BACKLOG_H(`Findings · ${findings.length}`)}
    ${findings.length ? `<div class="rows">${findings.map(f => `<div>${ref(f.id)}<span class="grow small">${esc(f.title)}</span>${statusBadge(f.status)}</div>`).join('')}</div>` : '<div class="small muted">No findings</div>'}
    ${BACKLOG_H('Architecture decisions')}
    <div class="refs">${p.adrs.length ? p.adrs.map(a => ref(a)).join('') : '<span class="small muted">None linked</span>'}</div>
  </div>
  <div class="drawer-f flex" style="gap:8px">${traceBtn(p.id)}${p.status !== 'todo' ? `<button class="btn sm" data-go="runs/${p.id}">${ic('hammer')}Open run</button>` : ''}</div>`;
};

view('backlog', {
  title: 'Backlog', icon: 'list-checks',
  render: param => {
    const cur = BACKLOG_PBI(param)?.id, list = BACKLOG_FILTERED(), specs = new Set(PBIS.map(p => p.spec)).size;
    return pageHead('Backlog', `${PBIS.length} PBIs across ${specs} specs · every PBI links to a spec section`,
        seg(['Board', 'Table'], { group: 'bl', on: 'backlogTab', active: BACKLOG_TAB }) +
        `<button class="btn primary" data-act="backlogAdd">${ic('plus')}Add PBI</button>`)
      + BACKLOG_CHIPS()
      + pane('bl', 0, BACKLOG_BOARD(list, cur), BACKLOG_TAB === 0)
      + pane('bl', 1, BACKLOG_TABLE(list, cur), BACKLOG_TAB === 1);
  },
  mount: param => { const p = BACKLOG_PBI(param); if (p) openDrawer(BACKLOG_DRAWER(p)); },
});

ACT.backlogFilter = el => { BACKLOG_FILTER = el.dataset.f; refresh(); };
ACT.backlogTab = (el, i) => { BACKLOG_TAB = i; };

/* assignee change (select is wired with onchange in the drawer) */
ACT.backlogAssign = el => {
  const p = byId(el.dataset.id); if (!p) return;
  const v = el.value;
  p.assignee = v ? { kind: isAgent(v) ? 'agent' : 'human', id: v } : null;
  const name = v ? actor(v).name : 'Unassigned';
  logEvent('dhanush', 'pbi.assigned', p.id, `Assigned to ${name}`);
  toast(`${p.id} assigned to ${name}`, 'user-check');
  refresh();
};

ACT.backlogAdd = () => openDrawer(drawerHead('plus', 'blue', 'New PBI', 'Every PBI links to a spec section and has a verifiable done') + `
  <div class="drawer-b">
    <div class="field"><label>Title</label><input class="input" id="backlogNewTitle" placeholder="What will be built, in one line" autocomplete="off"></div>
    <div class="field"><label>Spec section <em>required</em></label>
      <select class="input" id="backlogNewSpec"><option value="">Choose a spec…</option>${SPECS.map(s => `<option value="${s.id}">${s.id} · ${esc(s.title)}</option>`).join('')}</select>
      <div class="small mt-s" id="backlogNewErr" style="color:var(--red)"></div>
    </div>
    <div class="field"><label>Type</label><select class="input" id="backlogNewType">${CHANGE_TYPES.filter(c => c.id !== 'product').map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
    <div class="callout t-blue">${ic('info')}<div><b>Plan gate</b>A PBI without a spec link is refused. Its done is the Given/When/Then of the spec scenarios it links.</div></div>
  </div>
  <div class="drawer-f"><button class="btn primary block" data-act="backlogCreate">${ic('plus')}Create PBI</button></div>`);

ACT.backlogCreate = () => {
  const spec = $('#backlogNewSpec').value, title = $('#backlogNewTitle').value.trim();
  if (!spec) { $('#backlogNewErr').textContent = 'Refused: pick the spec section this PBI implements.'; toast('A PBI must link to a spec section', 'circle-x'); return; }
  if (!title) { $('#backlogNewErr').textContent = 'Give it a title.'; return; }
  const n = Math.max(...PBIS.map(p => +p.id.split('-')[1])) + 1;
  const id = 'PBI-' + String(n).padStart(3, '0');
  PBIS.push({ id, title, spec, scenarios: [], adrs: [], type: $('#backlogNewType').value, assignee: null, status: 'todo', est: 2, actual: 0, cost: 0, iterations: 0, cap: 4 });
  logEvent('dhanush', 'pbi.created', id, `${title} · ${spec}`);
  toast(`${id} created — assign it to start the build`, 'circle-plus');
  go('backlog/' + id);
};
