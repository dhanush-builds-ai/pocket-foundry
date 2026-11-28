/* Trace Explorer — routes `trace` (focus SPEC-1) and `trace/<node-id>`, plus `trace/project` (whole project).
   Every node, link and number is derived from data.js helpers (LINKS, ancestors, descendants, rollup...). */

const TRACE_STATE = { focus: null, sel: null };
const TRACE_COLS = [['VIS', 'CON', 'TKT'], ['SPEC', 'GATE'], ['SC'], ['ADR', 'DEC', 'CR'], ['PBI'], ['C', 'F', 'T', 'DEBT'], ['REL']];
const TRACE_COL_W = 200, TRACE_ROW_H = 74, TRACE_NODE_W = 170, TRACE_NODE_H = 62;

const traceCol = id => TRACE_COLS.findIndex(c => c.includes(nodeType(id)));

/* ancestors/descendants skip releases and gates; add the ones hanging directly off a node in the set,
   plus decisions / change requests that feed into it (e.g. DEC-1 → ADR-002 when focused on SPEC-1) */
function traceSatellites(set) {
  LINKS().forEach(([a, b]) => {
    if (set.has(a) && /^(REL|GATE)$/.test(nodeType(b))) set.add(b);
    if (set.has(b) && /^(DEC|CR)$/.test(nodeType(a))) set.add(a);
  });
  return set;
}

/* layout is deterministic: column = type group, row = order within the column */
function traceModel(focus) {
  let set = new Set();
  if (focus === 'project') ALL().forEach(n => set.add(n.id));
  else if (byId(focus)) set = new Set([focus, ...ancestors(focus), ...descendants(focus)]);
  /* a ticket's targets also pull in their parents: trace/TKT-22 reaches SPEC-1 through PBI-106 */
  if (nodeType(focus) === 'TKT') [...set].forEach(id => ancestors(id).forEach(a => set.add(a)));
  traceSatellites(set);
  const cols = TRACE_COLS.map(() => []);
  set.forEach(id => { const c = traceCol(id); if (c >= 0) cols[c].push(id); });
  const pos = {};
  cols.forEach((list, c) => {
    const rank = id => TRACE_COLS[c].indexOf(nodeType(id));
    list.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, undefined, { numeric: true }));
    list.forEach((id, r) => (pos[id] = { x: c * TRACE_COL_W + 16, y: r * TRACE_ROW_H + 16 }));
  });
  return {
    pos,
    edges: LINKS().filter(([a, b]) => pos[a] && pos[b]),
    W: TRACE_COLS.length * TRACE_COL_W + 40,
    H: Math.max(1, ...cols.map(l => l.length)) * TRACE_ROW_H + 40,
  };
}

const traceTitle = (id, n) => n.title || n.name || n.msg || n.note || (n.stage && stageOf(n.stage) ? stageOf(n.stage).gate + ' gate' : id);

function traceStatus(id, n) {
  const t = nodeType(id);
  if (t === 'SC') { const test = n.test && byId(n.test); return test ? test.status : 'no test'; }
  if (t === 'C') return 'committed';
  return n.status || '—';
}

/* path from the root (VIS-1 when reachable) down to the node, following first parents */
function traceChain(id) {
  const chain = [id], seen = new Set([id]);
  for (let cur = id, p; (p = parents(cur).find(x => !seen.has(x.id))); cur = p.id) { seen.add(p.id); chain.unshift(p.id); }
  return chain;
}

/* graph innerHTML: edges first (svg), then node cards on top. Selection highlights the neighbourhood and dims the rest. */
function traceInner(M, sel) {
  const hi = sel && byId(sel) ? traceSatellites(new Set([sel, ...ancestors(sel), ...descendants(sel)])) : null;
  const edges = M.edges.map(([a, b, kind]) => {
    const hl = !!sel && (a === sel || b === sel);
    const dim = hi && !(hi.has(a) && hi.has(b));
    const x1 = M.pos[a].x + TRACE_NODE_W, y1 = M.pos[a].y + TRACE_NODE_H / 2;
    const x2 = M.pos[b].x, y2 = M.pos[b].y + TRACE_NODE_H / 2;
    const k = Math.max(40, Math.abs(x2 - x1) / 2);
    return { hl, svg: `<path d="M${x1} ${y1} C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}" fill="none" stroke="${hl ? '#1f6bff' : '#cbd5e1'}" stroke-width="1.5"${dim ? ' opacity=".3"' : ''} style="pointer-events:stroke"><title>${esc(kind)}</title></path>` };
  }).sort((p, q) => p.hl - q.hl).map(e => e.svg).join('');
  const nodes = Object.entries(M.pos).map(([id, p]) => {
    const n = byId(id) || {}, t = nodeType(id), [label, icon, tone] = TYPE_META[t] || [t, 'circle', 'gray'];
    const cls = ['t-' + tone, id === sel ? 'sel' : '', hi && !hi.has(id) ? 'dim' : ''].filter(Boolean).join(' ');
    return `<div class="gnode ${cls}" data-act="traceSelect" data-id="${esc(id)}" title="${esc(id)} · ${esc(traceTitle(id, n))}" style="left:${p.x}px;top:${p.y}px;height:${TRACE_NODE_H}px;overflow:hidden">
      <small class="nowrap">${ic(icon)}${esc(label)} · ${esc(id)}</small>
      <b>${esc(traceTitle(id, n))}</b>
      <small class="nowrap">${esc(traceStatus(id, n).replace('-', ' '))} · ${money(ownCost(n))} · ${hrs(ownHours(n))}</small>
    </div>`;
  }).join('');
  return `<svg class="edges" width="${M.W}" height="${M.H}">${edges}</svg>${nodes}`;
}

function traceSideHtml(id) {
  const n = id && byId(id);
  if (!n) return `<div class="empty">${ic('mouse-pointer-click')}<b>Select a node</b><span class="small">Click any card to see its chain, cost and links.</span></div>`;
  const t = nodeType(id), [label, icon, tone] = TYPE_META[t] || [t, 'circle', 'gray'];
  const r = rollup(id);
  const actor = n.assignee?.id || n.by || n.owner || n.author || n.requestedBy || n.reporter || n.approver || n.approvedBy;
  const groups = {};
  children(id).forEach(c => { (groups[c.kind] = groups[c.kind] || []).push(c.id); });
  const links = Object.entries(groups).map(([kind, ids]) => `<div class="mt-s"><div class="small muted">${esc(kind)} · ${ids.length}</div><div class="refs" style="margin-top:6px">${ids.map(x => ref(x)).join('')}</div></div>`).join('')
    || '<div class="small muted mt-s">No direct links.</div>';
  const path = traceChain(id).map(x => ref(x)).join(' <span class="muted">›</span> ');
  return `
    <div class="flex top-a">${tile(icon, tone)}<div class="grow" style="min-width:0"><div class="small muted">${esc(label)} · ${esc(id)}</div><div class="b">${esc(traceTitle(id, n))}</div></div></div>
    <div class="flex mt-s" style="flex-wrap:wrap">${statusBadge(traceStatus(id, n))}${actor ? who(actor) : ''}</div>
    <div class="kv mt">
      <span>Own cost</span><b>${money(ownCost(n))}</b>
      <span>Own time</span><b>${hrs(ownHours(n))}</b>
      <span>Subtree cost</span><b>${money(r.cost)}</b>
      <span>Subtree time</span><b>${hrs(r.hours)}</b>
      <span>Agent / human</span><b>${hrs(r.agentH)} / ${hrs(r.humanH)}</b>
      <span>Nodes in subtree</span><b>${r.nodes}</b>
    </div>
    <div class="small muted mt">Path to root</div>
    <div class="refs mt-s">${path}</div>
    <div class="small muted mt">Linked</div>
    ${links}
    <div class="flex mt" style="flex-wrap:wrap">
      <button class="btn sm primary" data-go="${esc(routeFor(id))}">${ic('arrow-up-right')}Open</button>
      <button class="btn sm" data-go="trace/${esc(id)}">${ic('crosshair')}Focus</button>
      <button class="btn sm ghost" data-act="traceExport">${ic('file-json')}Export trace (JSON)</button>
    </div>`;
}

/* project-wide broken-link counts */
function traceIntegrity() {
  const noTest = SPECS.flatMap(s => s.scenarios).filter(sc => !sc.test).map(sc => sc.id);
  const doneNoCommit = PBIS.filter(p => p.status === 'done' && !COMMITS.some(c => c.pbi === p.id)).map(p => p.id);
  const open = FINDINGS.filter(f => f.status !== 'resolved').map(f => f.id);
  const linked = COMMITS.filter(c => PBIS.some(p => p.id === c.pbi)).length;
  const row = 'display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;margin:8px 0';
  const issue = (icon, label, ids) => `<div style="${row}"><span class="flex">${ic(icon)}${label}</span>${badge(String(ids.length), ids.length ? 'red' : 'green', true)}</div>${ids.length ? `<div class="refs mb-s">${ids.map(x => ref(x)).join('')}</div>` : ''}`;
  return `<div class="card-h"><h3>${ic('shield-check')}Integrity</h3><span class="card-sub">Broken links across the project</span></div>
    ${issue('flask-conical', 'Scenarios without a test', noTest)}
    ${issue('square-check', 'Done PBIs without a commit', doneNoCommit)}
    ${issue('swords', 'Findings not resolved', open)}
    <div style="${row}"><span class="flex">${ic('git-commit-horizontal')}Commits that reference a PBI</span>${badge(`${linked} / ${COMMITS.length}`, linked === COMMITS.length ? 'green' : 'red', true)}</div>`;
}

/* re-render only the graph and side panel after a selection change */
function traceDraw() {
  const g = $('#traceGraph'), s = $('#traceSide');
  if (g) g.innerHTML = traceInner(traceModel(TRACE_STATE.focus), TRACE_STATE.sel);
  if (s) s.innerHTML = traceSideHtml(TRACE_STATE.sel);
  icons();
}

view('trace', {
  title: 'Trace Explorer', icon: 'git-fork',
  render: param => {
    const focus = param || 'SPEC-1';
    if (TRACE_STATE.focus !== focus) { TRACE_STATE.focus = focus; TRACE_STATE.sel = byId(focus) ? focus : null; }
    const exists = focus === 'project' || !!byId(focus);
    const M = traceModel(focus);
    const opts = SPECS.map(s => [s.id, `${s.id} · ${s.title}`]);
    if (exists && focus !== 'project' && !SPECS.some(s => s.id === focus)) opts.unshift([focus, `${focus} · ${traceTitle(focus, byId(focus))}`]);
    opts.push(['project', 'Whole project']);
    const graph = exists
      ? `<div class="graph" id="traceGraph" style="width:${M.W}px;height:${M.H}px;max-width:100%">${traceInner(M, TRACE_STATE.sel)}</div>`
      : `<div class="empty">${ic('search-x')}<b>No node “${esc(focus)}” in the trace</b><span class="small">Try a spec, PBI, ADR, scenario, test or commit id.</span></div>`;
    return `${pageHead('Trace Explorer', 'Every artifact, decision, line of code and dollar — linked.')}
      <div class="flex mb" style="flex-wrap:wrap">
        <select class="input" id="traceFocus" style="flex:0 1 340px">${opts.map(([v, t]) => `<option value="${esc(v)}"${v === focus ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <input class="input" id="traceQ" list="traceIds" placeholder="Jump to any id, e.g. PBI-102" style="flex:0 1 240px">
        <datalist id="traceIds">${ALL().map(n => `<option value="${esc(n.id)}"></option>`).join('')}</datalist>
        <button class="btn" data-act="traceJump">${ic('search')}Go</button>
        <span class="ml small muted">${Object.keys(M.pos).length} nodes · ${M.edges.length} links</span>
      </div>
      <div class="grid" style="grid-template-columns:minmax(0,1fr) 320px;align-items:start">
        <div style="min-width:0">
          <div class="card">
            <div class="card-h"><h3>${ic('git-fork')}Lineage</h3><span class="card-sub">Click a node to inspect · double-click to re-root</span></div>
            ${graph}
          </div>
          <div class="card mt">${traceIntegrity()}</div>
        </div>
        <aside class="card" id="traceSide">${traceSideHtml(TRACE_STATE.sel)}</aside>
      </div>`;
  },
  mount: () => {
    $('#traceGraph')?.addEventListener('dblclick', e => { const n = e.target.closest('.gnode'); if (n) go('trace/' + n.dataset.id); });
    $('#traceFocus')?.addEventListener('change', e => go('trace/' + e.target.value));
    $('#traceQ')?.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.traceJump(); });
  },
});

ACT.traceSelect = el => { TRACE_STATE.sel = el.dataset.id; traceDraw(); };
ACT.traceJump = () => {
  const v = ($('#traceQ')?.value || '').trim().toLowerCase();
  const hit = v && ALL().find(n => n.id.toLowerCase() === v);
  if (hit) go('trace/' + hit.id);
  else toast(v ? `No node “${v}”` : 'Type an id, e.g. PBI-102', 'search-x');
};
ACT.traceExport = () => toast(`Trace of ${TRACE_STATE.sel || TRACE_STATE.focus} exported as JSON`, 'file-json');
