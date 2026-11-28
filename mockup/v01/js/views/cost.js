/* Cost & Time: spend by spec, assignee, stage and model; PBI estimate vs actual. Reads data.js only. */

const COST_norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const COST_pct = (n, d) => d > 0 ? Math.max(0, Math.min(100, n / d * 100)) : 0;
const COST_share = (n, total) => {
  const p = COST_pct(n, total);
  return `<div class="flex"><div class="grow">${bar(p, 'purple', 'thin')}</div><span class="xs muted nowrap" style="width:34px;text-align:right">${p.toFixed(0)}%</span></div>`;
};
/* ROUTES carry prices, not spend. An agent's cost is split evenly across the routes its model name matches
   (the critic names two models). ponytail: estimate only, no per-call metering in the mockup. */
const COST_byModel = () => {
  const by = costByAssignee(), m = {};
  ROUTES.forEach(r => { m[r.alias] = { route: r, cost: 0, agents: [] }; });
  AGENTS.forEach(a => {
    const names = a.model.split('/').map(COST_norm);
    const hit = ROUTES.filter(r => names.includes(COST_norm(r.model.split('/').pop())));
    hit.forEach(r => { m[r.alias].agents.push(a); m[r.alias].cost += (by[a.id]?.cost || 0) / hit.length; });
  });
  return m;
};
const COST_delta = p => p.actual - p.est;
const COST_variance = p => {
  if (!p.actual) return badge('Not started', 'gray', true);
  const d = COST_delta(p);
  if (Math.abs(d) < 0.05) return badge('On estimate', 'blue', true);
  return d > 0 ? badge(`${d.toFixed(1)}h over`, 'orange', true) : badge(`${(-d).toFixed(1)}h under`, 'green', true);
};

ACT.costExportReport = () => {
  logEvent('dhanush', 'report.exported', PROJECT.id, 'Client cost report (PDF)');
  toast('Client cost report exported · logged to audit chain', 'file-text');
};
ACT.costExportAudit = () => {
  logEvent('dhanush', 'audit.exported', 'events.jsonl', 'Audit pack exported');
  toast('Audit pack exported · logged to audit chain', 'archive');
};

view('cost', {
  title: 'Cost & Time', icon: 'chart-column',
  render: () => {
    const t = totals(), budget = PROJECT.budget, left = budget - t.cost;
    const specs = SPECS.map(s => ({ s, r: rollup(s.id), n: PBIS.filter(p => p.spec === s.id).length }));
    const perSpec = specs.reduce((a, x) => a + x.r.cost, 0) / (specs.length || 1);
    const byA = costByAssignee(), byS = costByStage(), byM = COST_byModel();
    const assignees = Object.entries(byA).sort((a, b) => b[1].cost - a[1].cost);
    const aTotal = assignees.reduce((a, [, v]) => a + v.cost, 0);
    const sMax = Math.max(0, ...STAGES.map(s => byS[s.id] || 0));
    const models = Object.values(byM), mTotal = models.reduce((a, x) => a + x.cost, 0);
    const over = PBIS.filter(p => p.actual && COST_delta(p) >= 0.05).length;
    const under = PBIS.filter(p => p.actual && COST_delta(p) <= -0.05).length;
    const notStarted = PBIS.filter(p => !p.actual).length;
    const kpi = (label, value, foot) => `<div class="card kpi"><small>${label}</small><div class="v">${value}</div>${foot}</div>`;

    return `
    ${pageHead('Cost & Time', 'Spend and time across the project, by spec, assignee, stage and model.', `<button class="btn" data-act="costExportAudit">${ic('archive')}Export audit pack</button><button class="btn primary" data-act="costExportReport">${ic('file-text')}Export client report (PDF)</button>`)}
    <div class="callout t-blue mb">${ic('gauge')}<div><b>Costs metered by LiteLLM</b>Every call is tagged project / stage / spec / pbi / role / agent, so each dollar traces back to the node that spent it.</div></div>
    <div class="grid g5">
      ${kpi('Total spent', money(t.cost), `<div class="mt-s">${bar(COST_pct(t.cost, budget), 'purple', 'thin')}</div><small class="mt-s">${COST_pct(t.cost, budget).toFixed(0)}% of budget</small>`)}
      ${kpi('Budget remaining', money(left), `<small>of ${money(budget)} budget</small>`)}
      ${kpi('Agent hours', hrs(t.agentH), '<small>Agent-assigned PBIs and ADR work</small>')}
      ${kpi('Human hours', hrs(t.humanH), '<small>Human-assigned PBIs and review</small>')}
      ${kpi('Cost per spec', money(perSpec), `<small>Average over ${SPECS.length} specs</small>`)}
    </div>

    <div class="card flush mt">
      <div style="padding:0 12px">${tabs([['By spec', SPECS.length], ['By assignee', assignees.length], 'By stage', 'By model', ['Estimate vs actual', PBIS.length]], { group: 'cost', style: 'border:0' })}</div>
      <div style="border-top:1px solid var(--border)">
        ${pane('cost', 0, `<div class="tscroll"><table class="table">
          <thead><tr><th>Spec</th><th>Stage</th><th class="right">PBIs</th><th class="right">Cost</th><th class="right">Agent h</th><th class="right">Human h</th><th style="min-width:170px">Share of spend</th></tr></thead>
          <tbody>
            ${specs.map(({ s, r, n }) => `<tr><td>${ref(s.id, true)}</td><td>${stageBadge(s.stage)}</td><td class="right">${n}</td><td class="right b">${money(r.cost)}</td><td class="right">${hrs(r.agentH)}</td><td class="right">${hrs(r.humanH)}</td><td>${COST_share(r.cost, t.cost)}</td></tr>`).join('')}
            <tr><td class="b">Project total</td><td></td><td class="right b">${PBIS.length}</td><td class="right b">${money(t.cost)}</td><td class="right b">${hrs(t.agentH)}</td><td class="right b">${hrs(t.humanH)}</td><td>${COST_share(t.cost, t.cost)}</td></tr>
          </tbody></table></div>
          <p class="xs muted" style="padding:10px 14px">Shared ADRs count toward every spec they touch, so spec rows can add up to more than the total. Shares are of the de-duplicated total.</p>`)}
        ${pane('cost', 1, `<div class="tscroll"><table class="table">
          <thead><tr><th>Assignee</th><th class="right">Cost</th><th class="right">Hours</th><th class="right">PBIs</th><th style="min-width:170px">Share of spend</th></tr></thead>
          <tbody>
            ${assignees.map(([k, v]) => `<tr><td>${k === 'unassigned' ? who(null) : `<div class="flex">${who(k)}${kindBadge(k)}</div>`}</td><td class="right b">${money(v.cost)}</td><td class="right">${hrs(v.hours)}</td><td class="right">${v.pbis || '<span class="muted">—</span>'}</td><td>${COST_share(v.cost, aTotal)}</td></tr>`).join('')}
          </tbody></table></div>
          <p class="xs muted" style="padding:10px 14px">Reviewers are costed through their findings (critic, security scanners). Their hours are not tracked.</p>`)}
        ${pane('cost', 2, `<div class="rows" style="padding:4px 14px">
          ${STAGES.map(s => { const c = byS[s.id] || 0; return `<div>${tile(s.icon, s.tone, 'sm')}<div style="width:200px;min-width:0"><b>${s.name}</b><small class="muted xs" style="display:block">${s.short}</small></div><div class="grow">${bar(COST_pct(c, sMax), s.tone)}</div><span class="b nowrap" style="width:70px;text-align:right">${money(c)}</span><span class="xs muted nowrap" style="width:36px;text-align:right">${COST_pct(c, t.cost).toFixed(0)}%</span></div>`; }).join('')}
        </div>`)}
        ${pane('cost', 3, `<div class="tscroll"><table class="table">
          <thead><tr><th>Route</th><th>Agents</th><th class="right">$ / 1M in</th><th class="right">$ / 1M out</th><th class="right">Est. spend</th><th style="min-width:170px">Share</th></tr></thead>
          <tbody>
            ${models.map(({ route: r, cost, agents }) => `<tr><td><div class="mono small b">${esc(r.alias)}</div><div class="mono xs muted">${esc(r.model)}</div><div class="xs muted">${esc(r.use)}</div></td><td class="small">${agents.length ? agents.map(a => esc(a.name)).join(', ') : '<span class="muted">none</span>'}</td><td class="right">${money(r.in)}</td><td class="right">${money(r.out)}</td><td class="right b">${money(cost)}</td><td>${COST_share(cost, mTotal)}</td></tr>`).join('')}
          </tbody></table></div>
          <p class="xs muted" style="padding:10px 14px">Estimate: each agent's cost is split across the routes its model names. Routes do not record their own spend yet.</p>`)}
        ${pane('cost', 4, `<div class="tscroll"><table class="table">
          <thead><tr><th>PBI</th><th>Spec</th><th>Assignee</th><th class="right">Est.</th><th class="right">Actual</th><th>Variance</th><th>Status</th></tr></thead>
          <tbody>
            ${PBIS.map(p => `<tr><td>${ref(p.id)} <span class="small">${esc(p.title)}</span></td><td>${ref(p.spec)}</td><td>${p.assignee ? `<div class="flex">${who(p.assignee)}${kindBadge(p.assignee.id)}</div>` : who(null)}</td><td class="right">${hrs(p.est)}</td><td class="right b">${hrs(p.actual)}</td><td>${COST_variance(p)}</td><td>${statusBadge(p.status)}</td></tr>`).join('')}
          </tbody></table></div>
          <p class="xs muted" style="padding:10px 14px">${over} over · ${under} under · ${notStarted} not started. Hours only; a PBI is "over" when actual exceeds its estimate by more than 3 minutes.</p>`)}
      </div>
    </div>`;
  },
});
