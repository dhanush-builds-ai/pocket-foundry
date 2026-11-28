/* Inbox: everything waiting for a human in one queue (gates, decisions, change requests).
   Reads data.js and core.js. Review-gate checks come from REVIEWS_gateChecks in reviews.js. */

const INBOX_BADGE = {
  pending: ['Pending', 'orange'], blocked: ['Blocked', 'red'], passed: ['Passed', 'green'],
  resolved: ['Resolved', 'green'], approved: ['Approved', 'green'], rejected: ['Rejected', 'red'],
};
const INBOX_badge = s => { const [l, t] = INBOX_BADGE[s] || [s, 'gray']; return badge(l, t, true); };
const INBOX_all = () => [...GATES, ...DECISIONS, ...CRS];
const INBOX_isOpen = x => nodeType(x.id) === 'GATE' ? x.status !== 'passed' : x.status === 'pending';
let INBOX_TAB = 'open';

/* architecture gate for a spec: derived from its ADRs, their critic reviews and their decisions */
function INBOX_archChecks(subject) {
  const adrs = ADRS.filter(a => a.specs.includes(subject)), ids = adrs.map(a => a.id);
  const decs = DECISIONS.filter(d => ids.includes(d.target));
  return [
    adrs.length > 0,
    adrs.every(a => FINDINGS.some(f => f.target === a.id && f.kind === 'critic')),
    decs.every(d => d.status === 'resolved'),
    !FINDINGS.some(f => ids.includes(f.target) && f.kind === 'constitutional' && f.status !== 'resolved' && f.status !== 'accepted'),
  ];
}
/* one boolean per stage check. Passed gates are all true; spec gates use the spec's own checks (AND the critic check
   computed from findings); review gates are computed from findings; architecture gates from ADRs and decisions. */
function INBOX_gateChecks(g) {
  const stage = stageOf(g.stage), n = stage ? stage.checks.length : 0;
  if (!stage || g.status === 'passed') return Array(n).fill(true);
  const spec = byId(g.subject);
  if (g.stage === 'spec' && spec && spec.checks) {
    const subtree = [g.subject, ...descendants(g.subject)];
    const noOpenHighCritic = !FINDINGS.some(f => subtree.includes(f.target) && f.kind === 'critic' && f.severity === 'high' && (f.status === 'open' || f.status === 'disputed'));
    return spec.checks.map((v, i) => !!v && (!/open high critic/i.test(stage.checks[i]) || noOpenHighCritic));
  }
  if (g.stage === 'review') return REVIEWS_gateChecks(g.subject).checks;
  if (g.stage === 'architecture') return INBOX_archChecks(g.subject);
  return Array(n).fill(true);
}
function INBOX_gateState(g) {
  const checks = INBOX_gateChecks(g), human = g.stage === 'review' ? 3 : -1;
  const failing = checks.filter((v, i) => i !== human && !v).length;
  return { checks, human, failing, ok: failing === 0 };
}

function INBOX_meta(x) {
  const t = nodeType(x.id);
  if (t === 'GATE') {
    const s = stageOf(x.stage) || { gate: 'Gate', name: x.stage };
    return { icon: 'shield-check', tone: 'teal', title: s.gate, sub: `${x.subject} · ${s.name} stage · ${x.requested}` };
  }
  if (t === 'DEC') return { icon: 'git-pull-request-arrow', tone: 'orange', title: x.title, sub: `${x.target} · ${x.time}` };
  return { icon: 'file-diff', tone: 'orange', title: x.title, sub: `${x.target} · ${x.time}` };
}
const INBOX_item = (x, sel) => {
  const m = INBOX_meta(x);
  return `<button class="item ${sel ? 'sel' : ''}" data-go="inbox/${x.id}">${tile(m.icon, m.tone)}<div class="grow" style="min-width:0"><span class="mono xs m2">${esc(x.id)}</span><b>${esc(m.title)}</b><small>${esc(m.sub)}</small></div>${INBOX_badge(x.status)}</button>`;
};
const INBOX_head = (icon, tone, id, title, sub, status) => `
  <div class="card" style="padding:18px 20px">
    <div class="flex top-a">${tile(icon, tone, 'lg')}<div class="grow" style="min-width:0">
      <div class="flex" style="gap:8px;flex-wrap:wrap"><span class="mono small m2">${esc(id)}</span>${status}</div>
      <h2 class="mt-s">${title}</h2>
      <div class="small muted mt-s">${sub}</div>
    </div></div>
  </div>`;

function INBOX_gateView(g) {
  const stage = stageOf(g.stage) || { name: g.stage, gate: 'Gate', checks: [] };
  const st = INBOX_gateState(g), passed = g.status === 'passed', review = g.stage === 'review';
  const next = STAGES[stageIdx(g.stage) + 1], nextName = next ? next.name : 'Released';
  const total = stage.checks.length - (st.human >= 0 ? 1 : 0), passing = total - st.failing;
  const rows = stage.checks.map((c, i) => {
    if (i === st.human && !passed) return `<div style="color:var(--muted)">${ic('pen-line')}<span>${esc(c)} <em>given by your approval below</em></span></div>`;
    const v = !!st.checks[i];
    return `<div class="${v ? 'ok' : 'no'}">${ic(v ? 'circle-check' : 'circle-x')}<span>${esc(c)}</span></div>`;
  }).join('');
  return `
    ${INBOX_head('shield-check', 'teal', g.id, `${esc(stage.gate)} gate`, `${esc(stage.name)} stage · requested ${esc(g.requested)} · approver ${who(g.approver)}`, INBOX_badge(g.status))}
    <div class="card">
      <div class="card-h"><h3>${ic('list-checks')}Readiness checks</h3><div class="r">${badge(`${passing} of ${total} passing`, st.failing ? 'red' : 'green', true)}</div></div>
      <div class="gate-list">${rows}</div>
    </div>
    <div class="card">
      <div class="card-h"><h3>${ic('shield-check')}Approval</h3></div>
      ${passed
        ? `<div class="callout t-green">${ic('circle-check')}<div><b>${esc(stage.gate)} passed</b>Approved by ${who(g.approvedBy || g.approver)}${g.approvedAt ? ` · ${esc(g.approvedAt)}` : ''}. ${esc(g.subject)} moved to ${esc(nextName)}.</div></div>`
        : `<button class="btn primary lg block" data-act="inboxApprove" data-id="${g.id}" ${st.ok ? '' : 'disabled'}>${ic('shield-check')}Approve “${esc(stage.gate)}”</button>
           ${st.ok
             ? `<p class="small muted mt-s">Approving moves ${ref(g.subject)} to ${esc(nextName)}${review ? ' and records your sign-off' : ''}.</p>`
             : `<div class="lock-note mt-s">${ic('lock')}<span>Gates can't be bypassed: fix the failing checks (${st.failing} failing).</span></div>
                <div class="flex mt-s"><button class="btn sm" data-go="${review ? 'reviews/' : 'specs/'}${g.subject}">${ic('arrow-right')}Open ${esc(g.subject)}</button></div>`}`}
    </div>
    <div class="card">
      <div class="card-h"><h3>${ic('file-check')}Subject</h3><div class="r">${traceBtn(g.subject)}</div></div>
      <div class="kv"><div>Spec</div><div>${ref(g.subject, true)}</div><div>Stage</div><div>${stageBadge(g.stage)}</div><div>Requested</div><div>${esc(g.requested)}</div><div>Approver</div><div>${who(g.approver)}</div></div>
    </div>`;
}

function INBOX_decisionView(d) {
  const done = d.status !== 'pending', adr = !!d.target && d.target.startsWith('ADR');
  const chosen = done ? d.options.find(o => o.k === d.chosen) : null;
  const shown = done ? d.chosen : d.rec;
  return `
    ${INBOX_head('git-pull-request-arrow', 'orange', d.id, esc(d.title), `${who(d.by)} asked ${esc(d.time)} · about ${ref(d.target, true)}`, INBOX_badge(d.status))}
    <div class="card">
      <div class="card-h"><h3>${ic('circle-help')}Question</h3></div>
      <p style="font-size:15px;font-weight:500;line-height:1.5">${esc(d.q)}</p>
      <div class="grid g${d.options.length} mt">${d.options.map(o => `
        <div class="selcard ${o.k === shown ? 'sel' : ''}">
          <div class="flex"><span class="radio"></span><b>${esc(o.k)}. ${esc(o.name)}</b>${!done && o.k === d.rec ? badge('Recommended', 'orange') : ''}${done && d.chosen === o.k ? badge('Chosen', 'blue') : ''}</div>
          ${pros(o.pros)}
        </div>`).join('')}</div>
    </div>
    <div class="callout t-purple">${ic('bot')}<div class="grow"><b>Agent recommendation</b>${esc(d.recText)}</div>${badge('Leans towards ' + d.rec, 'orange', true)}</div>
    <div class="card">
      ${done
        ? `<div class="callout t-green">${ic('circle-check')}<div><b>Decision recorded</b>You chose ${esc(chosen ? chosen.name : d.chosen)}.${adr ? ` ${ref(d.target)} is now Accepted.` : ''}</div></div>`
        : `<div class="flex" style="flex-wrap:wrap;justify-content:flex-end">${d.options.map(o => `<button class="btn ${o.k === d.rec ? 'primary' : 'soft'}" data-act="inboxDecide" data-id="${d.id}" data-k="${o.k}">Choose ${esc(o.k)}</button>`).join('')}</div>
           ${adr ? `<p class="small muted mt-s">Choosing an option sets ${ref(d.target)} to Accepted.</p>` : ''}`}
    </div>`;
}

function INBOX_crView(c) {
  const done = c.status !== 'pending', imp = c.impact;
  const lines = c.diff.map((line, i) => {
    const sign = line.charAt(0) === '+' || line.charAt(0) === '-' ? line.charAt(0) : '';
    const text = sign ? line.slice(1).trim() : line;
    return `<span class="ln ${sign === '+' ? 'add' : sign === '-' ? 'del' : ''}"><b>${i + 1}</b><em>${esc(sign)}</em>${esc(text)}</span>`;
  }).join('');
  return `
    ${INBOX_head('file-diff', 'orange', c.id, esc(c.title), `${esc(c.from)} → ${esc(c.to)} on ${ref(c.target)} · requested by ${who(c.requestedBy)} ${esc(c.time)}`, INBOX_badge(c.status))}
    <div class="card">
      <div class="card-h"><h3>${ic('message-square')}Reason</h3></div>
      <p style="color:var(--text2)">${esc(c.reason)}</p>
      <h4 class="small mt mb-s">Proposed change</h4>
      <div class="code"><div class="fh">${ic('file-diff')}<span class="grow">${esc(c.target)} · ${esc(c.from)} → ${esc(c.to)}</span></div><pre>${lines}</pre></div>
    </div>
    <div class="card">
      <div class="card-h"><h3>${ic('git-fork')}Impact analysis</h3></div>
      <div class="grid g3">
        <div class="item">${tile('square-check', 'blue')}<div><small>PBIs affected</small><div class="refs mt-s">${imp.pbis.map(p => ref(p)).join('')}</div></div></div>
        <div class="item">${tile('flask-conical', 'pink')}<div><small>Tests affected</small><b>${imp.tests}</b></div></div>
        <div class="item">${tile('coins', 'orange')}<div><small>Est. cost · time</small><b>${money(imp.cost)} · ${hrs(imp.hours)}</b></div></div>
      </div>
      ${imp.reopens.length ? `<div class="callout t-orange mt">${ic('triangle-alert')}<div><b>Reopens</b>${imp.reopens.map(r => esc(r)).join(' · ')}</div></div>` : ''}
      ${done
        ? `<div class="callout ${c.status === 'approved' ? 't-green' : 't-red'} mt">${ic(c.status === 'approved' ? 'circle-check' : 'circle-x')}<div><b>Change request ${esc(c.status)}</b>${c.status === 'approved' ? `${esc(c.target)} can take the change.` : 'The change was not accepted.'}</div></div>`
        : `<div class="flex mt" style="justify-content:flex-end">
             <button class="btn danger" data-act="inboxCR" data-id="${c.id}" data-k="reject">${ic('x')}Reject</button>
             <button class="btn primary" data-act="inboxCR" data-id="${c.id}" data-k="approve">${ic('check')}Approve change</button>
           </div>`}
    </div>`;
}

function INBOX_detail(x) {
  const t = nodeType(x.id);
  return t === 'GATE' ? INBOX_gateView(x) : t === 'DEC' ? INBOX_decisionView(x) : INBOX_crView(x);
}

view('inbox', {
  title: 'Inbox', icon: 'inbox',
  render: param => {
    const all = INBOX_all(), openList = all.filter(INBOX_isOpen), histList = all.filter(x => !INBOX_isOpen(x));
    const hit = all.find(x => x.id === param);
    if (hit) INBOX_TAB = INBOX_isOpen(hit) ? 'open' : 'history';
    const list = INBOX_TAB === 'open' ? openList : histList;
    const sel = hit || list[0] || null;
    return `
    ${pageHead('Inbox', 'Everything waiting for a human, in one queue. Nothing passes a gate without your sign-off.')}
    <div class="grid r-2" style="grid-template-columns:320px minmax(0,1fr);align-items:start">
      <div class="card">
        <div class="mb">${tabs([['Open', openList.length], ['History', histList.length]], { active: INBOX_TAB === 'open' ? 0 : 1, on: 'inboxTab' })}</div>
        ${list.map(x => INBOX_item(x, !!sel && sel.id === x.id)).join('') || `<div class="empty">${ic('circle-check')}<b>${INBOX_TAB === 'open' ? 'Inbox zero' : 'No history yet'}</b></div>`}
      </div>
      <div class="col">${sel ? INBOX_detail(sel) : `<div class="card"><div class="empty">${ic('circle-check')}<b>Nothing waiting for you</b><span>Gates, decisions and change requests land here.</span></div></div>`}</div>
    </div>`;
  },
});

ACT.inboxTab = (b, i) => {
  INBOX_TAB = i === 0 ? 'open' : 'history';
  go('inbox');
};
ACT.inboxApprove = el => {
  const g = GATES.find(x => x.id === el.dataset.id);
  if (!g || g.status === 'passed') return;
  const st = INBOX_gateState(g);
  if (!st.ok) {
    logEvent('dhanush', 'gate.bypass_denied', g.id, `${st.failing} checks failing`);
    toast(`Blocked: ${st.failing} check${st.failing === 1 ? '' : 's'} failing. Fix them first.`, 'lock');
    return;
  }
  const stage = stageOf(g.stage), spec = byId(g.subject), next = STAGES[stageIdx(g.stage) + 1];
  g.status = 'passed';
  g.approvedBy = 'dhanush';
  g.approvedAt = 'Oct 23 ' + new Date().toTimeString().slice(0, 5);
  if (spec && spec.stage === g.stage && next) spec.stage = next.id;
  logEvent('dhanush', 'gate.approved', g.id, `${stage.gate}: ${g.subject}${next ? ' → ' + next.name : ''}`);
  toast(`${stage.gate} approved${next ? `: ${g.subject} is now in ${next.name}` : ''}`, 'shield-check');
  refresh();
};
ACT.inboxDecide = el => {
  const d = DECISIONS.find(x => x.id === el.dataset.id);
  const opt = d && d.options.find(o => o.k === el.dataset.k);
  if (!d || !opt || d.status !== 'pending') return;
  d.status = 'resolved';
  d.chosen = opt.k;
  d.approvedBy = 'dhanush';
  const adr = d.target && d.target.startsWith('ADR') ? byId(d.target) : null;
  if (adr) {
    adr.status = 'Accepted';
    adr.approvedBy = 'dhanush';
  }
  logEvent('dhanush', 'decision.made', d.id, `Chose ${opt.k}: ${opt.name}`);
  toast(`Decision recorded: ${opt.name}`, 'circle-check');
  refresh();
};
ACT.inboxCR = el => {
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
  toast(approve ? `${c.id} approved — ${c.target} is now ${c.to}` : `${c.id} rejected`, approve ? 'circle-check' : 'x');
  refresh();
};
