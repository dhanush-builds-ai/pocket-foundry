/* Review Desk: the human's home for reviewing agent output. One queue ordered by risk, one review card at a time.
   Reads data.js and core.js. Gate checks reuse INBOX_gateChecks (inbox.js) behind a typeof guard. */

const DESK_RISK = { high: ['High', 'red'], medium: ['Medium', 'orange'], low: ['Low', 'blue'] };
const DESK_FILTERS = [
  ['All', () => true],
  ['High risk', x => x.meta.risk === 'high'],
  ['Quick (≤3 min)', x => x.meta.read <= 3],
];
let DESK_FILTER = 0;
const DESK_OPEN = s => s === 'open' || s === 'disputed';
const DESK_riskBadge = r => { const [l, t] = DESK_RISK[r] || [r, 'gray']; return badge(l, t, true); };
const DESK_budget = list => `${list.length} item${list.length === 1 ? '' : 's'} · ~${list.reduce((n, x) => n + (+x.meta.read || 0), 0)} min`;
const DESK_title = n => nodeType(n.id) === 'GATE' ? `${(stageOf(n.stage) || {}).gate || 'Gate'} for ${n.subject}` : (n.title || n.id);
const DESK_typeTile = id => { const [, icon, tone] = TYPE_META[nodeType(id)] || ['', 'circle', 'gray']; return tile(icon, tone); };
const DESK_highOpen = p => FINDINGS.filter(f => f.target === p.id && f.severity === 'high' && DESK_OPEN(f.status));

/* Checks for one review item, as {label, ok, blocking, human}. Gates reuse the inbox checks; other items read their own findings.
   Only gate checks and PBIs with open high findings block an approval. Decisions and change requests never block. */
function DESK_checks(n) {
  const t = nodeType(n.id);
  if (t === 'GATE') {
    const stage = stageOf(n.stage) || { checks: [] };
    const vals = typeof INBOX_gateChecks === 'function' ? INBOX_gateChecks(n) : stage.checks.map(() => n.status === 'passed');
    const human = n.stage === 'review' ? 3 : -1;
    return stage.checks.map((label, i) => ({ label, ok: !!vals[i], blocking: true, human: i === human }));
  }
  const ids = [n.id, n.target].filter(Boolean);
  const open = FINDINGS.filter(f => (ids.includes(f.target) || ids.includes(f.id)) && DESK_OPEN(f.status));
  const rows = open.map(f => ({ label: `${f.id} · ${f.title}`, ok: false, blocking: t === 'PBI' && f.severity === 'high' }));
  if (!open.length) rows.push({ label: 'No open findings', ok: true, blocking: false });
  if (t === 'PBI') {
    const tests = TESTS.filter(x => x.pbi === n.id);
    rows.push({ label: `Scenario tests passing (${tests.filter(x => x.status === 'passing').length} of ${tests.length})`, ok: tests.every(x => x.status === 'passing'), blocking: false });
  }
  if (t === 'DEC') rows.push(
    { label: 'Options have pros and cons', ok: !!n.options.every(o => o.pros && o.pros.length), blocking: false },
    { label: 'Agent recommendation given', ok: !!n.rec, blocking: false });
  if (t === 'CR') rows.push(
    { label: 'Reason given', ok: !!n.reason, blocking: false },
    { label: 'Impact analysed', ok: !!(n.impact && n.impact.pbis.length), blocking: false });
  return rows;
}

/* diff lines: + green, ~ orange, − red. Lines without a sign render plain. */
const DESK_diffLines = lines => lines.map((line, i) => {
  const s = String(line).charAt(0), sign = ['+', '~', '-', '−'].includes(s) ? s : '';
  const text = sign ? String(line).slice(1).trim() : String(line);
  const cls = sign === '+' ? 'add' : (sign === '-' || sign === '−') ? 'del' : '';
  const em = sign === '~' ? ' style="color:#b45309"' : '';
  const bg = sign === '~' ? ' style="background:#fff8ec"' : '';
  return `<span class="ln ${cls}"${bg}><b>${i + 1}</b><em${em}>${esc(sign)}</em>${esc(text)}</span>`;
}).join('');

const DESK_checkBlock = rows => {
  const human = rows.find(c => c.human);
  const failing = rows.filter(c => !c.ok && !c.human), passing = rows.filter(c => c.ok && !c.human);
  const failRows = failing.map(c => c.blocking
    ? `<div class="no">${ic('circle-x')}<span>${esc(c.label)}</span></div>`
    : `<div style="color:var(--muted)">${ic('triangle-alert')}<span>${esc(c.label)} <em>not blocking</em></span></div>`).join('');
  const humanRow = human ? `<div style="color:var(--muted)">${ic('pen-line')}<span>${esc(human.label)} <em>given by your approval below</em></span></div>` : '';
  return `
    <div class="flex small" style="gap:8px;margin-bottom:6px"><b>Checks</b>${failing.length ? badge(`${failing.length} failing`, 'red', true) : badge('All passing', 'green', true)}</div>
    <div class="gate-list">${failRows}${humanRow}</div>
    ${passing.length ? `<details class="mt-s"><summary class="small" style="cursor:pointer;color:var(--green)">✓ ${passing.length} passed</summary>
      <div class="gate-list mt-s">${passing.map(c => `<div class="ok">${ic('circle-check')}<span>${esc(c.label)}</span></div>`).join('')}</div></details>` : ''}`;
};

/* full detail, collapsed by default */
function DESK_detail(n) {
  const t = nodeType(n.id);
  if (t === 'GATE') {
    const spec = byId(n.subject);
    return `<div class="kv"><div>Subject</div><div>${ref(n.subject, true)}</div><div>Stage</div><div>${stageBadge(n.stage)}</div><div>Requested</div><div>${esc(n.requested)}</div><div>Approver</div><div>${who(n.approver)}</div></div>
      ${spec && spec.summary ? `<p class="small mt" style="color:var(--text2)">${esc(spec.summary)}</p>` : ''}`;
  }
  if (t === 'DEC') {
    return `<p class="mb-s" style="font-size:14px;font-weight:500">${esc(n.q)}</p>
      <div class="grid ${n.options.length >= 3 ? 'g3' : 'g2'}">${n.options.map(o => `
        <div class="card soft" style="padding:12px 14px"><div class="flex"><span class="radio ${o.k === n.rec ? 'sel' : ''}"></span><b>${esc(o.k)}. ${esc(o.name)}</b>${o.k === n.rec ? badge('Recommended', 'orange') : ''}</div>${pros(o.pros)}</div>`).join('')}</div>
      <div class="callout t-purple mt">${ic('bot')}<div><b>Agent recommendation</b>${esc(n.recText)}</div></div>
      <div class="kv mt"><div>About</div><div>${ref(n.target, true)}</div><div>Asked by</div><div>${who(n.by)}</div></div>`;
  }
  if (t === 'CR') {
    const imp = n.impact || {};
    return `<p class="mb-s" style="color:var(--text2)">${esc(n.reason)}</p>
      <div class="code"><div class="fh">${ic('file-diff')}<span class="grow">${esc(n.target)} · ${esc(n.from)} → ${esc(n.to)}</span></div><pre>${DESK_diffLines(n.diff)}</pre></div>
      <div class="grid g3 mt">
        <div class="item">${tile('square-check', 'blue')}<div><small>PBIs affected</small><div class="refs mt-s">${(imp.pbis || []).map(p => ref(p)).join('')}</div></div></div>
        <div class="item">${tile('flask-conical', 'pink')}<div><small>Tests affected</small><b>${imp.tests ?? 0}</b></div></div>
        <div class="item">${tile('coins', 'orange')}<div><small>Est. cost · time</small><b>${money(imp.cost)} · ${hrs(imp.hours)}</b></div></div>
      </div>
      ${imp.reopens && imp.reopens.length ? `<div class="callout t-orange mt">${ic('triangle-alert')}<div><b>Reopens</b>${imp.reopens.map(r => esc(r)).join(' · ')}</div></div>` : ''}`;
  }
  /* PBI */
  const commits = children(n.id).filter(c => c.kind === 'committed').map(c => COMMITS.find(x => x.id === c.id)).filter(Boolean);
  return `<div class="kv"><div>Spec</div><div>${ref(n.spec, true)}</div><div>Assignee</div><div>${who(n.assignee)}</div><div>Cost · time</div><div>${money(n.cost)} · ${hrs(n.actual)}</div></div>
    <h4 class="small mt mb-s">Commits (${commits.length})</h4>
    ${commits.map(c => `<div class="flex small" style="gap:8px;padding:5px 0"><span class="mono xs">${esc(c.id)}</span><span class="grow">${esc(c.msg)}</span>${who(c.by, false)}<span class="mono xs">+${c.add} −${c.del}</span></div>`).join('') || '<span class="small muted">No commits yet</span>'}
    <h4 class="small mt mb-s">Scenarios</h4>
    <div class="refs">${(n.scenarios || []).map(s => ref(s)).join('') || '<span class="small muted">None</span>'}</div>`;
}

/* actions per type. Gates and PBIs are disabled while their blockers are open. */
function DESK_actions(n, blockers) {
  const id = n.id, t = nodeType(id);
  if (t === 'DEC') return `<div class="flex mt" style="justify-content:flex-end;flex-wrap:wrap">${n.options.map(o => `<button class="btn ${o.k === n.rec ? 'primary' : 'soft'}" data-act="deskDecide" data-id="${esc(id)}" data-k="${esc(o.k)}">Choose ${esc(o.k)}</button>`).join('')}</div>`;
  if (t === 'CR') return `<div class="flex mt" style="justify-content:flex-end;flex-wrap:wrap">
      <button class="btn danger" data-act="deskCR" data-id="${esc(id)}" data-k="reject">${ic('x')}Reject</button>
      <button class="btn primary" data-act="deskCR" data-id="${esc(id)}" data-k="approve">${ic('check')}Approve change</button></div>`;
  if (t === 'GATE') {
    const stage = stageOf(n.stage) || { gate: 'Gate', name: n.stage }, next = STAGES[stageIdx(n.stage) + 1];
    const blocked = blockers.length > 0;
    return `<button class="btn primary lg block mt" data-act="deskApproveGate" data-id="${esc(id)}" ${blocked ? 'disabled' : ''}>${ic('shield-check')}Approve “${esc(stage.gate)}”</button>
      ${blocked
        ? `<div class="lock-note mt-s">${ic('lock')}<span>Gates can't be bypassed: ${blockers.length} check${blockers.length === 1 ? '' : 's'} failing.</span></div>`
        : `<p class="small muted mt-s">Approving moves ${ref(n.subject)} to ${esc(next ? next.name : 'Released')}${n.stage === 'review' ? ' and records your sign-off' : ''}.</p>`}`;
  }
  /* PBI: approve PR is blocked by open high findings on the PBI */
  const hi = DESK_highOpen(n);
  return `<div class="flex mt" style="justify-content:flex-end;flex-wrap:wrap">
      <button class="btn" data-act="deskRequestChanges" data-id="${esc(id)}">${ic('message-square')}Request changes</button>
      <button class="btn primary" data-act="deskApprovePR" data-id="${esc(id)}" ${hi.length ? 'disabled' : ''}>${ic('git-pull-request')}Approve PR</button></div>
    ${hi.length ? `<div class="lock-note mt-s">${ic('lock')}<span>Blocked by ${hi.map(f => esc(f.id)).join(', ')}: open high finding${hi.length === 1 ? '' : 's'}. Resolve before approving.</span></div>` : ''}`;
}

/* the review card for one queue item, in the order the handbook sets */
function DESK_card(x) {
  const n = x.node, meta = x.meta, id = n.id, t = nodeType(id);
  const [, icon, tone] = TYPE_META[t] || ['', 'circle', 'gray'];
  const rows = DESK_checks(n), blockers = rows.filter(c => !c.ok && !c.human && c.blocking);
  const summary = (meta.summary || []).slice(0, 3), changed = meta.changed || [], blocks = meta.blocks || [];
  return `<div class="card">
    <div class="flex top-a" style="gap:14px">${tile(icon, tone, 'lg')}<div class="grow" style="min-width:0">
      <div class="flex" style="gap:8px;flex-wrap:wrap">${ref(id)}${DESK_riskBadge(meta.risk)}<span class="small muted">~${meta.read} min read</span></div>
      <h2 class="mt-s">${esc(DESK_title(n))}</h2>
    </div>${traceBtn(id)}</div>
    <p class="mt" style="font-size:15px;font-weight:500;line-height:1.5">${esc(meta.tldr)}</p>
    ${summary.length ? `<ul class="small" style="padding-left:18px;color:var(--text2);line-height:1.7">${summary.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    ${changed.length ? `<h4 class="small mt mb-s">What changed</h4><div class="code"><pre>${DESK_diffLines(changed)}</pre></div>` : ''}
    ${blocks.length ? `<div class="flex small mt" style="gap:8px;flex-wrap:wrap"><span class="muted">${t === 'DEC' ? 'Deciding' : 'Approving'} this unblocks</span><div class="refs">${blocks.map(b => ref(b)).join('')}</div></div>` : ''}
    <div class="sep"></div>
    ${DESK_checkBlock(rows)}
    <details class="mt"><summary class="small b" style="cursor:pointer">Full detail</summary><div class="mt">${DESK_detail(n)}</div></details>
    <div class="sep"></div>
    ${DESK_actions(n, blockers)}
    ${t === 'GATE' || t === 'DEC' || t === 'CR' ? `<div class="small mt"><a data-go="inbox/${esc(id)}">${ic('inbox')}Open in Inbox</a></div>` : ''}
  </div>`;
}

/* one queue row */
const DESK_queueItem = (x, on) => `
  <div class="item ${on ? 'sel' : ''}" data-go="desk/${esc(x.node.id)}">${DESK_typeTile(x.node.id)}
    <div class="grow" style="min-width:0">
      <div class="flex" style="gap:6px;flex-wrap:wrap">${ref(x.node.id)}${DESK_riskBadge(x.meta.risk)}</div>
      <b class="mt-s">${esc(x.meta.tldr)}</b>
      <small>~${x.meta.read} min · blocks ${(x.meta.blocks || []).length}</small>
    </div></div>`;

view('desk', {
  title: 'Review Desk', icon: 'glasses',
  render: param => {
    const queue = pendingReview();
    if (!queue.length) return pageHead('Review Desk', 'Only what needs your judgment — ordered by risk.') +
      `<div class="card"><div class="empty">${ic('party-popper')}<b>You're all caught up</b><span>Nothing needs your judgment right now. Gates, decisions, change requests and PRs land here.</span></div></div>`;

    const fi = DESK_FILTERS[DESK_FILTER] ? DESK_FILTER : 0;
    const shown = queue.filter(DESK_FILTERS[fi][1]);
    const head = pageHead('Review Desk', 'Only what needs your judgment — ordered by risk.',
      badge(DESK_budget(shown), 'purple', true) +
      seg(DESK_FILTERS.map(([l, fn]) => [l, queue.filter(fn).length]), { active: fi, on: 'deskFilter' }));

    const sel = queue.find(x => x.node.id === param) || shown[0] || queue[0];
    const notHere = !!param && !queue.some(x => x.node.id === param);
    const list = shown.map(x => DESK_queueItem(x, x.node.id === sel.node.id)).join('')
      || `<div class="empty">${ic('filter')}<b>Nothing in this filter</b><span>Switch to All to see the full queue.</span></div>`;

    return `${head}
    <div class="grid r-2" style="grid-template-columns:minmax(320px,0.9fr) minmax(0,1.6fr);align-items:start">
      <div class="card"><div class="card-h"><h3>${ic('list-ordered')}Queue</h3><div class="r"><span class="pill-n">${shown.length}</span></div></div>${list}</div>
      <div class="col">
        ${notHere ? `<div class="callout t-blue">${ic('info')}<div><b>${esc(param)} isn't waiting for you</b>Showing the next item in the queue.</div></div>` : ''}
        ${DESK_card(sel)}
      </div>
    </div>`;
  },
});

ACT.deskFilter = (b, i) => { DESK_FILTER = i; refresh(); };

/* decisions: record the choice, accept the ADR it targets, then go back to the top of the desk */
ACT.deskDecide = el => {
  const d = DECISIONS.find(x => x.id === el.dataset.id);
  const opt = d && d.options.find(o => o.k === el.dataset.k);
  if (!d || !opt || d.status !== 'pending') return;
  d.status = 'resolved';
  d.chosen = opt.k;
  d.approvedBy = 'dhanush';
  const adr = d.target && d.target.startsWith('ADR') ? byId(d.target) : null;
  if (adr) { adr.status = 'Accepted'; adr.approvedBy = 'dhanush'; }
  logEvent('dhanush', 'decision.made', d.id, `Chose ${opt.k}: ${opt.name}`);
  toast(`Decision recorded: ${opt.name}`, 'circle-check');
  go('desk');
};

/* gates: same rule as the inbox, a failing check blocks the approval */
ACT.deskApproveGate = el => {
  const g = GATES.find(x => x.id === el.dataset.id);
  if (!g || g.status === 'passed') return;
  const failing = DESK_checks(g).filter(c => !c.ok && !c.human).length;
  if (failing) {
    logEvent('dhanush', 'gate.bypass_denied', g.id, `${failing} checks failing`);
    toast(`Blocked: ${failing} check${failing === 1 ? '' : 's'} failing. Fix them first.`, 'lock');
    return;
  }
  const stage = stageOf(g.stage), spec = byId(g.subject), next = STAGES[stageIdx(g.stage) + 1];
  g.status = 'passed';
  g.approvedBy = 'dhanush';
  g.approvedAt = 'Oct 23 ' + new Date().toTimeString().slice(0, 5);
  if (spec && spec.stage === g.stage && next) spec.stage = next.id;
  logEvent('dhanush', 'gate.approved', g.id, `${stage.gate}: ${g.subject}${next ? ' → ' + next.name : ''}`);
  toast(`${stage.gate} approved${next ? `: ${g.subject} is now in ${next.name}` : ''}`, 'shield-check');
  go('desk');
};

ACT.deskCR = el => {
  const c = CRS.find(x => x.id === el.dataset.id);
  if (!c || c.status !== 'pending') return;
  const approve = el.dataset.k === 'approve';
  c.status = approve ? 'approved' : 'rejected';
  logEvent('dhanush', approve ? 'cr.approved' : 'cr.rejected', c.id, c.title);
  if (approve) {
    /* an approved CR versions the spec and releases the PBIs it was blocking */
    const spec = byId(c.target);
    if (spec && c.to) spec.version = c.to;
    c.impact.pbis.forEach(id => { const p = byId(id); if (p && p.blockedBy === c.id) { p.status = 'todo'; delete p.blockedBy; } });
    logEvent('system', 'spec.versioned', c.target, `${c.from} → ${c.to} via ${c.id}`);
  }
  toast(approve ? `${c.id} approved: ${c.target} is now ${c.to}` : `${c.id} rejected`, approve ? 'circle-check' : 'x');
  go('desk');
};

ACT.deskApprovePR = el => {
  const p = PBIS.find(x => x.id === el.dataset.id);
  if (!p || p.status !== 'review') return;
  const hi = DESK_highOpen(p);
  if (hi.length) {
    toast(`Blocked by ${hi[0].id}: resolve the high finding first`, 'lock');
    return;
  }
  p.status = 'done';
  logEvent('dhanush', 'pr.approved', p.id, p.title);
  toast(`${p.id} approved and marked done`, 'circle-check');
  go('desk');
};

/* request changes sends the PBI back to its builder with a logged reason */
ACT.deskRequestChanges = el => {
  const p = PBIS.find(x => x.id === el.dataset.id);
  if (!p) return;
  const reason = (prompt(`What should ${p.id} change?`) || '').trim();
  if (!reason) {
    toast('Request not sent: a reason is required', 'triangle-alert');
    return;
  }
  p.status = 'in-progress';
  logEvent('dhanush', 'pr.changes_requested', p.id, reason);
  toast(`Changes requested on ${p.id}`, 'message-square');
  go('desk');
};
