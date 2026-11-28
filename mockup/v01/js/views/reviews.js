/* Reviews: every finding (critic, constitutional, security scanners, design system) plus the Review-stage quality gate.
   Reads data.js and core.js. inbox.js calls REVIEWS_gateChecks for review gates. */

const REVIEWS_KINDS = {
  critic: ['Critic', 'swords', 'red'],
  constitutional: ['Constitution', 'scroll-text', 'purple'],
  semgrep: ['Semgrep', 'shield', 'teal'],
  gitleaks: ['gitleaks', 'key-round', 'dark'],
  osv: ['OSV', 'package-search', 'sky'],
  experience: ['Experience', 'palette', 'pink'],
};
const REVIEWS_KIND_ORDER = ['all', ...Object.keys(REVIEWS_KINDS)];
const REVIEWS_STATUS = {
  open: ['Open', 'orange', 'circle-dot'],
  disputed: ['Disputed', 'red', 'triangle-alert'],
  accepted: ['Risk accepted', 'gray', 'badge-check'],
  resolved: ['Resolved', 'green', 'circle-check'],
};
const REVIEWS_STATUS_ORDER = ['open', 'disputed', 'accepted', 'resolved'];
const REVIEWS_SEV = { high: ['High', 'red'], medium: ['Medium', 'orange'], low: ['Low', 'blue'] };
const REVIEWS_RANK = { open: 0, disputed: 1, accepted: 2, resolved: 3 };
const REVIEWS_SEVR = { high: 0, medium: 1, low: 2 };
let REVIEWS_STATE = { scope: null, status: 'all', kind: 'all' };

const REVIEWS_kind = k => REVIEWS_KINDS[k] || [k, 'circle', 'gray'];
const REVIEWS_statusBadge = s => { const [l, t] = REVIEWS_STATUS[s] || [s, 'gray']; return badge(l, t, true); };
const REVIEWS_sevBadge = s => { const [l, t] = REVIEWS_SEV[s] || [s, 'gray']; return badge(l, t, true); };
const REVIEWS_by = f => f.authorModel && f.authorModel !== '—' ? `${esc(f.authorModel)} → ${esc(f.model)}` : `${esc(f.model)} · automated`;
const REVIEWS_sort = (a, b) => (REVIEWS_RANK[a.status] - REVIEWS_RANK[b.status]) || (REVIEWS_SEVR[a.severity] - REVIEWS_SEVR[b.severity]);

/* reviews/<id>: a spec, PBI or ADR pre-filters to its own subtree; a finding id also opens that finding */
function REVIEWS_scope(param) {
  const f = FINDINGS.find(x => x.id === param);
  return { target: f ? f.target : param || '', openId: f ? f.id : '' };
}
const REVIEWS_inScope = (f, target) => !target || f.target === target || descendants(target).has(f.target);

/* Review-stage checks for a spec, computed from its findings. Check 4 (human sign-off) is true only once the review gate has passed. */
function REVIEWS_gateChecks(specId) {
  const ids = [specId, ...descendants(specId)];
  const mine = FINDINGS.filter(f => ids.includes(f.target));
  const open = f => f.status === 'open' || f.status === 'disputed';
  const critic = mine.filter(f => f.kind === 'critic' && f.severity === 'high' && open(f));
  const constitutional = mine.filter(f => f.kind === 'constitutional' && open(f));
  const scanners = mine.filter(f => ['semgrep', 'gitleaks', 'osv'].includes(f.kind) && open(f));
  const signed = GATES.some(g => g.subject === specId && g.stage === 'review' && g.status === 'passed');
  return {
    checks: [!critic.length, !constitutional.length, !scanners.length, signed],
    blockers: [...critic, ...constitutional, ...scanners].map(f => f.id),
  };
}
const REVIEWS_specTests = specId => {
  const sc = ((SPECS.find(s => s.id === specId) || {}).scenarios || []).map(s => s.id);
  return TESTS.filter(t => sc.includes(t.scenario));
};

function REVIEWS_drawer(id) {
  const f = FINDINGS.find(x => x.id === id);
  if (!f) return '';
  const [kl, ki, kt] = REVIEWS_kind(f.kind), closed = f.status === 'resolved' || f.status === 'accepted';
  return `${drawerHead(ki, kt, esc(f.title), `${esc(f.id)} · ${kl} review · round ${f.round} of 3`)}
  <div class="drawer-b">
    <div class="flex mb" style="flex-wrap:wrap">${REVIEWS_statusBadge(f.status)}${REVIEWS_sevBadge(f.severity)}${badge(kl, kt, false, 'sq')}</div>
    <p class="mb" style="color:var(--text2)">${esc(f.detail)}</p>
    <div class="kv mb">
      <div>Target</div><div>${ref(f.target, true)}</div>
      <div>Reviewer</div><div>${who(f.by)}</div>
      <div>Models</div><div>${REVIEWS_by(f)}</div>
      <div>Fix</div><div>${f.fix ? ref(f.fix) : '<span class="muted">Not fixed yet</span>'}</div>
      <div>Escalation</div><div>${f.escalated ? ref(f.escalated, true) : '<span class="muted">None</span>'}</div>
      <div>Cost</div><div>${money(f.cost)}</div>
    </div>
    <h4 class="small mb-s">Evidence</h4>
    <div class="card soft mono small" style="padding:10px 12px">${esc(f.evidence)}</div>
    ${f.riskReason ? `<div class="callout t-gray mt">${ic('badge-check')}<div><b>Risk accepted</b>${esc(f.riskReason)}</div></div>` : ''}
  </div>
  <div class="drawer-f flex" style="flex-wrap:wrap">
    <button class="btn" data-act="reviewsAccept" data-id="${f.id}" ${closed ? 'disabled' : ''}>${ic('badge-check')}Accept risk</button>
    <button class="btn soft" data-act="reviewsResolve" data-id="${f.id}" ${closed ? 'disabled' : ''}>${ic('circle-check')}Mark resolved</button>
    <button class="btn primary" data-act="reviewsEscalate" data-id="${f.id}" ${f.escalated ? 'disabled' : ''}>${ic('git-pull-request-arrow')}Escalate to decision</button>
  </div>`;
}
function REVIEWS_open(id) {
  if (FINDINGS.some(f => f.id === id)) openDrawer(REVIEWS_drawer(id));
}

view('reviews', {
  title: 'Reviews', icon: 'swords',
  render: param => {
    const sc = REVIEWS_scope(param);
    if (REVIEWS_STATE.scope !== param) REVIEWS_STATE = { scope: param, status: 'all', kind: 'all' };
    const all = FINDINGS.filter(f => REVIEWS_inScope(f, sc.target));
    const count = fn => all.filter(fn).length;
    const list = all
      .filter(f => (REVIEWS_STATE.status === 'all' || f.status === REVIEWS_STATE.status) && (REVIEWS_STATE.kind === 'all' || f.kind === REVIEWS_STATE.kind))
      .sort(REVIEWS_sort);

    const gate = REVIEWS_gateChecks('SPEC-1');
    const gateRow = GATES.find(g => g.subject === 'SPEC-1' && g.stage === 'review');
    const gateReady = gate.checks.every((v, i) => v || i === 3); // check 3 is the human sign-off itself
    const tests = REVIEWS_specTests('SPEC-1');

    const statusTiles = REVIEWS_STATUS_ORDER.map(s => {
      const [label, tone, icon] = REVIEWS_STATUS[s];
      return `<button class="stat-tile t-${tone} ${REVIEWS_STATE.status === s ? 'sel' : ''}" data-act="reviewsStatus" data-s="${s}">${tile(icon, tone)}<div><b>${count(f => f.status === s)}</b><small>${label}</small></div></button>`;
    }).join('');
    const kindTiles = REVIEWS_KIND_ORDER.slice(1).map(k => {
      const [label, icon, tone] = REVIEWS_KINDS[k];
      const openN = count(f => f.kind === k && (f.status === 'open' || f.status === 'disputed'));
      return `<button class="stat-tile t-${tone} ${REVIEWS_STATE.kind === k ? 'sel' : ''}" data-act="reviewsKind" data-k="${k}">${tile(icon, tone, 'sm')}<div><b>${openN}</b><small>${label} open · ${count(f => f.kind === k)} total</small></div></button>`;
    }).join('');
    const kindSeg = seg(REVIEWS_KIND_ORDER.map(k => k === 'all' ? ['All', all.length] : [REVIEWS_KINDS[k][0], count(f => f.kind === k)]), {
      active: REVIEWS_KIND_ORDER.indexOf(REVIEWS_STATE.kind), on: 'reviewsKindSeg',
    });

    const rows = list.map(f => {
      const [kl, , kt] = REVIEWS_kind(f.kind);
      return `<tr data-act="reviewsOpen" data-id="${f.id}">
        <td><div class="mono xs m2">${esc(f.id)}</div><div class="b small" style="max-width:260px">${esc(f.title)}</div></td>
        <td>${ref(f.target)}</td>
        <td>${badge(kl, kt, false, 'sq')}</td>
        <td>${REVIEWS_sevBadge(f.severity)}</td>
        <td class="small">${REVIEWS_by(f)}</td>
        <td class="mono small">R${f.round}</td>
        <td>${REVIEWS_statusBadge(f.status)}</td>
        <td class="right mono small">${money(f.cost)}</td>
      </tr>`;
    }).join('') || `<tr><td colspan="8"><div class="empty">${ic('circle-check')}<b>No findings match these filters</b></div></td></tr>`;

    const gateCard = `<div class="card">
      <div class="card-h"><h3>${ic('shield-check')}Quality gates</h3><div class="r">${gateReady ? badge('Awaiting sign-off', 'orange', true) : badge('Blocked', 'red', true)}</div></div>
      <p class="small muted mb-s">Review stage · ${ref('SPEC-1', true)}</p>
      ${gateChecklist('review', gate.checks)}
      ${gate.blockers.length ? `<div class="small muted mt">Blocking the gate</div><div class="refs mt-s">${gate.blockers.map(id => ref(id)).join('')}</div>` : ''}
      <div class="sep"></div>
      <div class="flex small"><span class="muted">Scenario tests</span><span class="ml b">${tests.filter(t => t.status === 'passing').length} / ${tests.length} passing</span></div>
      <div class="refs mt-s">${tests.filter(t => t.status !== 'passing').map(t => ref(t.id, true)).join('') || '<span class="small muted">All passing</span>'}</div>
      ${gateRow ? `<button class="btn block mt" data-go="inbox/${gateRow.id}">${ic('inbox')}Open ${gateRow.id} in Inbox</button>` : ''}
    </div>`;

    return `
    ${pageHead('Reviews', 'Every finding from critics, constitutional review and security scanners, linked to what it blocks.')}
    <div class="callout t-purple mb">${ic('shield-check')}<div class="grow"><b>The review protocol</b>Critic model family ≠ author family · max 3 rounds · block on high · disputes escalate to a human decision · <b>+ Ponytail over-engineering check</b></div></div>
    <div class="grid g4 mb-s">${statusTiles}</div>
    <div class="grid mb" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">${kindTiles}</div>
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 320px;align-items:start">
      <div class="card flush">
        <div class="flex" style="padding:14px 16px;border-bottom:1px solid var(--border2);flex-wrap:wrap">
          ${ic('swords')}<b>Findings</b><span class="small muted">${list.length} of ${all.length}</span>
          <div class="ml">${kindSeg}</div>
        </div>
        ${sc.target ? `<div class="flex small" style="padding:10px 16px;background:#fafbfc;border-bottom:1px solid var(--border2)">${ic('filter', 'm2')}<span class="muted">Scoped to</span>${ref(sc.target, true)}<a class="ml" data-go="reviews">Show all</a></div>` : ''}
        <div class="tscroll"><table class="table">
          <thead><tr><th>Finding</th><th>Target</th><th>Kind</th><th>Severity</th><th>Author → critic</th><th>Round</th><th>Status</th><th class="right">Cost</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>
      <div class="col">${gateCard}</div>
    </div>
    ${REVIEWS_debtCard(sc.target)}`;
  },
  mount: param => {
    const sc = REVIEWS_scope(param);
    if (sc.openId) REVIEWS_open(sc.openId);
  },
});

ACT.reviewsOpen = el => REVIEWS_open(el.dataset.id);
ACT.reviewsStatus = el => {
  const s = el.dataset.s;
  REVIEWS_STATE.status = REVIEWS_STATE.status === s ? 'all' : s;
  refresh();
};
ACT.reviewsKind = el => {
  const k = el.dataset.k;
  REVIEWS_STATE.kind = REVIEWS_STATE.kind === k ? 'all' : k;
  refresh();
};
ACT.reviewsKindSeg = (b, i) => {
  REVIEWS_STATE.kind = REVIEWS_KIND_ORDER[i];
  refresh();
};
ACT.reviewsAccept = el => {
  const f = FINDINGS.find(x => x.id === el.dataset.id);
  if (!f || f.status === 'resolved' || f.status === 'accepted') return;
  const reason = (prompt(`Why is the risk of ${f.id} acceptable?`) || '').trim();
  if (!reason) {
    toast('Risk not accepted: a reason is required', 'triangle-alert');
    return;
  }
  f.status = 'accepted';
  f.riskReason = reason;
  logEvent('dhanush', 'finding.risk_accepted', f.id, reason);
  toast(`${f.id} risk accepted and logged`, 'badge-check');
  refresh();
  REVIEWS_open(f.id);
};
ACT.reviewsResolve = el => {
  const f = FINDINGS.find(x => x.id === el.dataset.id);
  if (!f || f.status === 'resolved') return;
  f.status = 'resolved';
  logEvent('dhanush', 'finding.resolved', f.id, f.title);
  toast(`${f.id} marked resolved`);
  refresh();
  REVIEWS_open(f.id);
};
ACT.reviewsEscalate = el => {
  const f = FINDINGS.find(x => x.id === el.dataset.id);
  if (!f || f.escalated) return;
  const id = 'DEC-' + (Math.max(0, ...DECISIONS.map(d => +d.id.split('-')[1])) + 1);
  DECISIONS.push({
    id, title: `Disputed finding ${f.id}: ${f.title}`, status: 'pending', by: 'dhanush', target: f.id, time: 'just now',
    q: `The reviewers disagree about ${f.id}. Which way should we go?`,
    options: [
      { k: 'A', name: 'Require a fix before merge', pros: ['Closes the finding', '-Extra build work'] },
      { k: 'B', name: 'Accept the risk with a reason', pros: ['No extra work', '-Logged as an accepted risk'] },
    ],
    rec: 'A', recText: `${f.severity} ${(REVIEWS_kind(f.kind)[0]).toLowerCase()} finding at round ${f.round}. Fix it, or record an accepted risk with a reason.`,
  });
  f.escalated = id;
  if (f.status === 'open') f.status = 'disputed';
  logEvent('dhanush', 'decision.escalated', id, f.id);
  toast(`Escalated to ${id}: it is waiting in the Inbox`, 'git-pull-request-arrow');
  refresh();
  REVIEWS_open(f.id);
};

/* ---------- debt ledger: Ponytail shortcuts (`ponytail:` comments) tracked as DEBT nodes ---------- */
const REVIEWS_DEBT_TONE = { open: 'orange', scheduled: 'blue', paid: 'green' };
const REVIEWS_debtInScope = (d, target) => !target || d.pbi === target || descendants(target).has(d.pbi);

/* reviews/<pbi> (or a spec / ADR) shows only the debt under that target */
function REVIEWS_debtCard(target) {
  const debt = DEBT.filter(d => REVIEWS_debtInScope(d, target));
  const rows = debt.map(d => `<tr>
      <td><div class="mono xs m2">${ref(d.id)}</div><div class="b small" style="max-width:240px">${esc(d.note)}</div></td>
      <td>${ref(d.pbi)}</td>
      <td class="mono xs">${esc(d.file)}</td>
      <td><div class="small">${esc(d.ceiling)}</div><div class="xs muted">Upgrade: ${esc(d.upgrade)}</div></td>
      <td>${who(d.by)}</td>
      <td>${badge(d.status, REVIEWS_DEBT_TONE[d.status] || 'gray', true)}</td>
      <td class="nowrap">
        <button class="btn sm" data-act="reviewsDebtSchedule" data-id="${d.id}" ${d.status !== 'open' ? 'disabled' : ''}>${ic('calendar-clock')}Schedule</button>
        <button class="btn sm soft" data-act="reviewsDebtPbi" data-id="${d.id}" ${d.pbiCreated ? 'disabled' : ''}>${ic('plus')}${d.pbiCreated ? esc(d.pbiCreated) : 'Create PBI'}</button>
      </td></tr>`).join('')
    || `<tr><td colspan="7"><div class="empty">${ic('circle-check')}<b>No debt on this scope</b></div></td></tr>`;
  return `<div class="card flush mt">
    <div class="flex" style="padding:14px 16px;border-bottom:1px solid var(--border2);flex-wrap:wrap">
      ${ic('hourglass')}<b>Debt ledger</b><span class="small muted">${debt.length} ${target ? 'on' : 'tracked'}</span>${target ? ref(target) : ''}
      <span class="ml xs muted">Deliberate shortcuts from Ponytail. Each one has a ceiling and an upgrade path.</span>
    </div>
    <div class="tscroll"><table class="table">
      <thead><tr><th>Debt</th><th>PBI</th><th>File</th><th>Ceiling</th><th>Owner</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
  </div>`;
}

ACT.reviewsDebtSchedule = el => {
  const d = DEBT.find(x => x.id === el.dataset.id);
  if (!d || d.status !== 'open') return;
  d.status = 'scheduled';
  logEvent('dhanush', 'debt.scheduled', d.id, d.note);
  toast(`${d.id} scheduled`, 'calendar-clock');
  refresh();
};
ACT.reviewsDebtPbi = el => {
  const d = DEBT.find(x => x.id === el.dataset.id);
  const origin = d && PBIS.find(p => p.id === d.pbi);
  if (!d || !origin || d.pbiCreated) return;
  const id = 'PBI-' + (Math.max(0, ...PBIS.map(p => +p.id.split('-')[1])) + 1);
  PBIS.push({ id, title: `Pay down ${d.id}: ${d.note}`, spec: origin.spec, scenarios: [], adrs: [], type: 'chore', assignee: null, status: 'todo', est: 1, actual: 0, cost: 0, iterations: 0, cap: 0 });
  d.pbiCreated = id;
  logEvent('dhanush', 'pbi.created', id, `from ${d.id}: ${d.note}`);
  toast(`${id} created from ${d.id}`);
  refresh();
};
