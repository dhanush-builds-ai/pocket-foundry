/* PocketFoundry v0.1 — Define screens: Vision & Constitution, Specs, ADRs. Reads data.js + core.js. */

const DEFINE_RULE_TONE = { process: 'blue', quality: 'green', domain: 'teal', security: 'red', ux: 'pink', architecture: 'purple' };
const DEFINE_LOCKED = ['Approved', 'Released'];

/* ---------- shared helpers ---------- */
const defineNone = t => `<span class="muted small">${t}</span>`;
const defineSection = t => `<div class="small b muted" style="text-transform:uppercase;letter-spacing:.5px;font-size:10.5px;margin:18px 0 8px">${t}</div>`;
const defineCodeLines = lines => lines.map((l, i) => `<span class="ln"><b>${i + 1}</b>${esc(l)}</span>`).join('');
const defineMeta = (x, by) => `<div class="sep"></div>
  <div class="flex small muted" style="flex-wrap:wrap;gap:18px">
    <span>${by ? 'Approved by ' + who(by) : 'Not approved'}</span><span>Updated ${esc(x.updated)}</span>
    <span>Cost ${money(ownCost(x))}</span><span>Time ${hrs(ownHours(x))}</span>
  </div>`;
const defineLockNote = (text, button) => `<div class="lock-note mt">${ic('lock')}<span class="grow">${text}</span>${button}</div>`;
const defineList = items => items.length
  ? `<div class="rows">${items.map(x => `<div>${ic('corner-down-right', 'm2')}<span class="grow">${esc(x)}</span></div>`).join('')}</div>`
  : defineNone('None recorded');

/* ---------- Vision & Constitution ---------- */
const defineAgentsMd = c => ['# Agent Constitution', '', '## Rules', ...c.rules.map(([t]) => '- ' + t)];

ACT.defineProposeChange = el => {
  logEvent('dhanush', 'artifact.change_proposed', el.dataset.id, 'Proposed change; approved artifacts change only via a change request');
  toast('Approved artifacts change only via a change request. Proposal logged.', 'info');
};

view('vision', {
  title: 'Vision & Constitution', icon: 'scroll-text',
  render: () => {
    const V = VISION, C = CONSTITUTION;
    return `
    ${pageHead('Vision & Constitution', 'What we are building, and the rules every agent must follow. Both are approved artifacts.')}
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start">
      <div class="card">
        <div class="card-h">${tile('eye', 'gray')}<h3>Product Vision</h3><div class="r">${badge(V.version, 'gray', false, 'sq')}${statusBadge(V.status)}</div></div>
        <p style="font-size:17px;font-weight:600;letter-spacing:-.2px;line-height:1.4">${esc(V.statement)}</p>
        ${defineSection('Users')}
        <div class="rows">${V.users.map(([n, d]) => `<div><div class="grow"><b>${esc(n)}</b><div class="small muted">${esc(d)}</div></div></div>`).join('')}</div>
        ${defineSection('Taste')}
        ${pros(V.taste.map(esc))}
        ${defineSection('Metrics')}
        <div class="tscroll"><table class="table"><thead><tr><th>Metric</th><th class="right">Target</th></tr></thead>
          <tbody>${V.metrics.map(([m, t]) => `<tr><td>${esc(m)}</td><td class="right b">${esc(t)}</td></tr>`).join('')}</tbody></table></div>
        ${defineLockNote('Approved — edits go through a Change Request', `<button class="btn sm" data-act="defineProposeChange" data-id="${V.id}">${ic('git-pull-request')}Propose change</button>`)}
        ${defineMeta(V, V.approvedBy)}
      </div>
      <div class="card">
        <div class="card-h">${tile('scroll-text', 'gray')}<h3>Agent Constitution</h3><div class="r">${badge(C.version, 'gray', false, 'sq')}${statusBadge(C.status)}</div></div>
        <div class="rows">${C.rules.map(([t, c]) => `<div><span class="grow">${esc(t)}</span>${badge(c, DEFINE_RULE_TONE[c] || 'gray', false, 'sq')}</div>`).join('')}</div>
        <div class="callout t-purple mt">${ic('file-code')}<div class="grow"><b>Generated files</b>Rendered to AGENTS.md (Codex, OpenHands) and CLAUDE.md (Claude Code).</div></div>
        <div class="code mt"><div class="fh">${ic('file-code')}AGENTS.md<span class="ml xs muted">preview</span></div><pre>${defineCodeLines(defineAgentsMd(C))}</pre></div>
        ${defineLockNote('Approved — edits go through a Change Request', `<button class="btn sm" data-act="defineProposeChange" data-id="${C.id}">${ic('git-pull-request')}Propose change</button>`)}
        ${defineMeta(C, C.approvedBy)}
      </div>
    </div>`;
  },
});

/* ---------- Specs ---------- */
const defineSpec = id => SPECS.find(s => s.id === id) || SPECS[0];

ACT.defineRequestChange = el => {
  const s = SPECS.find(x => x.id === el.dataset.id); if (!s) return;
  const reason = (prompt(`Why does ${s.id} "${s.title}" need to change?`) || '').trim();
  if (!reason) return;
  const id = 'CR-' + (CRS.reduce((m, c) => Math.max(m, +c.id.split('-')[1]), 0) + 1);
  const pbis = PBIS.filter(p => p.spec === s.id);
  const next = 'v' + ((parseInt(String(s.version).replace(/\D/g, ''), 10) || 0) + 1);
  CRS.push({
    id, title: `Change ${s.title}`, target: s.id, from: s.version, to: next, status: 'pending', requestedBy: 'dhanush', time: 'today', reason,
    diff: ['~ ' + reason],
    impact: {
      pbis: pbis.map(p => p.id), tests: s.scenarios.filter(sc => sc.test).length,
      adrs: children(s.id).filter(c => c.kind === 'decided by').map(c => c.id),
      cost: +pbis.reduce((t, p) => t + p.cost, 0).toFixed(2), hours: +pbis.reduce((t, p) => t + p.actual, 0).toFixed(1),
      reopens: [`${s.id} → Spec`],
    },
  });
  logEvent('dhanush', 'cr.opened', id, `Change request on ${s.id}: ${reason}`);
  toast(`${id} opened, waiting for approval in Inbox`, 'file-diff');
  go('inbox/' + id);
};

const defineSpecItem = (s, on) => `
  <div class="item ${on ? 'sel' : ''}" data-go="specs/${s.id}">
    <div class="grow" style="min-width:0">
      ${ref(s.id)}
      <b style="margin-top:4px">${esc(s.title)}</b>
      <small>${stageBadge(s.stage)}</small>
    </div>
    ${statusBadge(s.status)}
  </div>`;

const defineQuestion = ([q, a]) => {
  const tone = /open|needs|research/i.test(a) ? 'orange' : /defer/i.test(a) ? 'gray' : 'green';
  return `<div>${ic(tone === 'green' ? 'circle-check' : 'circle-help', 'm2')}<span class="grow">${esc(q)}</span>${badge(esc(a), tone)}</div>`;
};

const defineScenario = sc => {
  const t = sc.test ? TESTS.find(x => x.id === sc.test) : null;
  return `<div class="card soft" style="padding:12px 14px">
    <div class="flex" style="gap:8px;flex-wrap:wrap">${ref(sc.id)}<b class="grow">${esc(sc.title)}</b>${t ? `${ref(t.id)}${statusBadge(t.status)}` : badge('No test yet', 'orange', true)}</div>
    <div class="small" style="margin-top:8px;color:var(--text2);line-height:1.6">
      <div><span class="muted" style="display:inline-block;width:44px">Given</span>${esc(sc.given)}</div>
      <div><span class="muted" style="display:inline-block;width:44px">When</span>${esc(sc.when)}</div>
      <div><span class="muted" style="display:inline-block;width:44px">Then</span>${esc(sc.then)}</div>
    </div></div>`;
};

const defineSpecDetail = s => {
  const r = rollup(s.id), locked = DEFINE_LOCKED.includes(s.status);
  const adrs = children(s.id).filter(c => c.kind === 'decided by');
  const pbis = PBIS.filter(p => p.spec === s.id);
  const findings = FINDINGS.filter(f => f.target === s.id);
  return `<div class="col">
    <div class="card">
      ${crumb(['Specs', 'specs'], s.id)}
      <div class="page-head" style="margin-bottom:12px">
        <div class="grow"><h1>${esc(s.title)} ${statusBadge(s.status)}</h1><p class="sub">${esc(s.summary)}</p></div>
        <div class="actions">${traceBtn(s.id)}</div>
      </div>
      <div class="flex small muted" style="flex-wrap:wrap;gap:18px">
        <span class="flex" style="gap:6px">Version ${badge(s.version, 'gray', false, 'sq')}</span>
        <span class="flex" style="gap:6px">Owner ${who(s.owner)}</span>
        <span class="flex" style="gap:6px">Drafted by ${who(s.author)}</span>
        <span>Updated ${esc(s.updated)}</span>
      </div>
      <div style="margin-top:18px">${sdlcStepper(s.stage)}</div>
      ${locked ? `<div class="lock-note">${ic('lock')}<span class="grow">Approved — edits go through a Change Request</span><button class="btn sm" data-act="defineRequestChange" data-id="${s.id}">${ic('file-diff')}Request change</button></div>` : ''}
    </div>
    <div class="grid g2">
      <div class="card"><div class="card-h"><h3>Success metrics</h3></div>${s.metrics.length ? pros(s.metrics.map(esc)) : defineNone('None defined yet')}</div>
      <div class="card"><div class="card-h"><h3>Non-goals</h3></div>${s.nonGoals.length ? pros(s.nonGoals.map(x => '-' + esc(x))) : defineNone('None defined yet')}</div>
    </div>
    <div class="card"><div class="card-h"><h3>Open questions</h3><div class="r"><span class="pill-n">${s.questions.length}</span></div></div>
      ${s.questions.length ? `<div class="rows">${s.questions.map(defineQuestion).join('')}</div>` : defineNone('No open questions')}</div>
    <div class="card"><div class="card-h"><h3>BDD scenarios</h3><div class="r"><span class="pill-n">${s.scenarios.length}</span></div></div>
      ${s.scenarios.length ? `<div class="col" style="gap:10px">${s.scenarios.map(defineScenario).join('')}</div>` : defineNone('No scenarios yet. The Spec gate needs Given/When/Then for every story.')}</div>
    <div class="card"><div class="card-h"><h3>Linked ADRs</h3></div>
      ${adrs.length ? `<div class="refs">${adrs.map(c => ref(c.id, true)).join('')}</div>` : defineNone('No ADRs linked yet')}</div>
    <div class="card"><div class="card-h"><h3>PBIs</h3><div class="r"><span class="pill-n">${pbis.length}</span></div></div>
      <div class="tscroll"><table class="table"><thead><tr><th>PBI</th><th>Title</th><th>Assignee</th><th>Status</th><th class="right">Cost</th><th class="right">Time</th></tr></thead><tbody>
        ${pbis.length ? pbis.map(p => `<tr><td>${ref(p.id)}</td><td>${esc(p.title)}</td><td>${who(p.assignee)}</td><td>${statusBadge(p.status)}</td><td class="right">${money(ownCost(p))}</td><td class="right">${hrs(ownHours(p))}</td></tr>`).join('')
          : `<tr><td colspan="6" class="muted">No PBIs yet. They are cut in the Plan stage.</td></tr>`}
      </tbody></table></div></div>
    <div class="card"><div class="card-h"><h3>Findings</h3><div class="r"><span class="pill-n">${findings.length}</span></div></div>
      ${findings.length ? `<div class="rows">${findings.map(f => `<div>${ref(f.id)}<span class="grow">${esc(f.title)}</span>${badge(f.severity, STATUS_TONE[f.severity] || 'gray')}${statusBadge(f.status)}</div>`).join('')}</div>` : defineNone('No findings target this spec')}</div>
    <div class="card"><div class="card-h"><h3>Cost & time</h3><div class="r">${badge('Subtree rollup', 'gray')}</div></div>
      <div class="kv">
        <span>Spec authoring</span><span>${money(ownCost(s))} · ${hrs(ownHours(s))}</span>
        <span>Whole subtree</span><span>${money(r.cost)} · ${hrs(r.hours)}</span>
        <span>Agent time</span><span>${hrs(r.agentH)}</span>
        <span>Human time</span><span>${hrs(r.humanH)}</span>
        <span>Nodes in subtree</span><span>${r.nodes}</span>
      </div></div>
  </div>`;
};

view('specs', {
  title: 'Specs', icon: 'file-check',
  render: p => {
    const s = defineSpec(p);
    return `
    ${pageHead('Specs', 'Living specs: problem, scope and BDD scenarios. Every PBI traces back to a section here.')}
    <div class="grid r-2" style="grid-template-columns:280px minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>All specs</h3><div class="r"><span class="pill-n">${SPECS.length}</span></div></div>
        ${SPECS.map(x => defineSpecItem(x, x.id === s.id)).join('')}</div>
      ${defineSpecDetail(s)}
    </div>`;
  },
});

/* ---------- ADRs ---------- */
const defineAdr = id => ADRS.find(a => a.id === id) || ADRS[0];
const defineDecisionFor = a => a.decision_ref ? DECISIONS.find(d => d.id === a.decision_ref) : DECISIONS.find(d => d.target === a.id);
const defineBlocker = a => { const d = defineDecisionFor(a); return d && d.status === 'pending' ? d : null; };

ACT.defineAcceptAdr = el => {
  const a = ADRS.find(x => x.id === el.dataset.id);
  if (!a || a.status === 'Accepted') return;
  const blocker = defineBlocker(a);
  if (blocker) return toast(`Blocked: ${blocker.id} is still pending`, 'lock');
  a.status = 'Accepted'; a.approvedBy = 'dhanush';
  logEvent('dhanush', 'adr.accepted', a.id, 'Accepted');
  toast(`${a.id} accepted`, 'circle-check');
  refresh();
};

const defineAdrItem = (a, on) => `
  <div class="item ${on ? 'sel' : ''}" data-go="adrs/${a.id}">
    <div class="grow" style="min-width:0">
      ${ref(a.id)}
      <b style="margin-top:4px">${esc(a.title)}</b>
      <small>${esc(a.date)} · ${a.specs.map(esc).join(', ')}</small>
    </div>
    ${statusBadge(a.status)}
  </div>`;

const defineAdrDetail = a => {
  const dec = defineDecisionFor(a), blocker = defineBlocker(a), accepted = a.status === 'Accepted';
  const pbis = PBIS.filter(p => p.adrs.includes(a.id));
  const findings = FINDINGS.filter(f => f.target === a.id);
  const linked = (label, html) => `<div><span class="small muted" style="width:90px;flex:none">${label}</span><div class="refs grow">${html}</div></div>`;
  return `<div class="col">
    <div class="card">
      ${crumb(['ADRs', 'adrs'], a.id)}
      <div class="page-head" style="margin-bottom:12px">
        <div class="grow"><h1>${esc(a.title)} ${statusBadge(a.status)}</h1><p class="sub">${esc(a.date)} · Authored by ${who(a.author)}</p></div>
        <div class="actions">${traceBtn(a.id)}${accepted ? '' : `<button class="btn primary" data-act="defineAcceptAdr" data-id="${a.id}" ${blocker ? `disabled title="Blocked until ${blocker.id} is decided in the Inbox"` : ''}>${ic('check')}Accept</button>`}</div>
      </div>
      ${blocker ? `<div class="callout t-orange">${ic('clock')}<div class="grow"><b>Awaiting decision</b>${ref(blocker.id, true)}</div></div>` : ''}
    </div>
    <div class="card"><div class="card-h"><h3>Context</h3></div><p style="color:var(--text2)">${esc(a.context)}</p></div>
    <div class="card"><div class="card-h"><h3>Decision</h3></div><p style="font-weight:500">${esc(a.decision)}</p></div>
    <div class="grid g2">
      <div class="card"><div class="card-h"><h3>Consequences</h3></div>${defineList(a.consequences)}</div>
      <div class="card"><div class="card-h"><h3>Alternatives considered</h3></div>${defineList(a.alternatives)}</div>
    </div>
    <div class="card"><div class="card-h"><h3>Linked</h3></div><div class="rows">
      ${linked('Specs', a.specs.map(id => ref(id, true)).join(''))}
      ${linked('PBIs', pbis.length ? pbis.map(p => ref(p.id, true)).join('') : defineNone('None yet'))}
      ${linked('Decision', dec ? ref(dec.id, true) : defineNone('No decision recorded'))}
      ${a.from_spike ? linked('Spike', ref(a.from_spike, true)) : ''}
    </div></div>
    <div class="card"><div class="card-h"><h3>Findings</h3><div class="r"><span class="pill-n">${findings.length}</span></div></div>
      ${findings.length ? `<div class="rows">${findings.map(f => `<div>${ref(f.id)}<span class="grow">${esc(f.title)}</span>${badge(f.severity, STATUS_TONE[f.severity] || 'gray')}${statusBadge(f.status)}</div>`).join('')}</div>` : defineNone('No findings target this ADR')}</div>
    <div class="card"><div class="card-h"><h3>Governance</h3></div>
      <div class="kv">
        <span>Status</span>${statusBadge(a.status)}
        <span>Approved by</span>${a.approvedBy ? who(a.approvedBy) : defineNone('Not yet')}
        <span>Date</span><span>${esc(a.date)}</span>
        <span>Cost</span><span>${money(ownCost(a))}</span>
        <span>Time</span><span>${hrs(ownHours(a))}</span>
      </div></div>
  </div>`;
};

view('adrs', {
  title: 'ADRs', icon: 'network',
  render: p => {
    const a = defineAdr(p);
    return `
    ${pageHead('ADRs', 'The architecture decisions behind every spec, with the trade-offs we accepted.')}
    <div class="callout t-blue mb">${ic('info')}<div class="grow"><b>ADRs are immutable</b>Superseding creates a new ADR (ASDLC: The ADR).</div></div>
    <div class="grid r-2" style="grid-template-columns:280px minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>All ADRs</h3><div class="r"><span class="pill-n">${ADRS.length}</span></div></div>
        ${ADRS.map(x => defineAdrItem(x, x.id === a.id)).join('')}</div>
      ${defineAdrDetail(a)}
    </div>`;
  },
});
