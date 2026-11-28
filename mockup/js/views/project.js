/* Project lifecycle screens: overview, new project, research, architecture, spec & plan */

/* ---------- Overview ---------- */
view('overview', {
  title: 'Overview', icon: 'layout-dashboard',
  render: () => `
    ${pageHead('Good morning, Dhanush', 'travel-saas · B2B inventory and booking platform for boutique travel vendors.',
      `<button class="btn" data-go="new-request">${ic('bug')}Report Bug</button><button class="btn primary" data-go="new-request">${ic('plus')}New Request</button>`)}
    ${stepper(-1)}
    <div class="grid g4">
      <button class="card kpi" data-go="floor"><small>Active run</small><div class="v"><span data-b="pct"></span><small class="muted">#run-42</small></div>${bar(42, 'blue', 'data-w="pct"')}</button>
      <button class="card kpi" data-go="decisions"><small>Pending decisions</small><div class="v">${pendingDecisions().length}<small style="color:#b45309">needs you</small></div>${bar(40, 'orange')}</button>
      <button class="card kpi" data-go="testing"><small>Tests passing</small><div class="v">36/39<small style="color:var(--green)">92%</small></div>${bar(92, 'green')}</button>
      <button class="card kpi" data-go="settings/billing"><small>Monthly spend</small><div class="v">$48.60<small class="muted">of $100</small></div>${bar(49, 'purple')}</button>
    </div>
    <div class="grid mt r-stack" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) minmax(0,1fr)">
      <div class="card">
        <div class="card-h"><h3>Run #42 · Add Google OAuth ${badge('Running', 'green', true, 'live')}</h3><div class="r"><button class="btn sm" data-go="floor">Open Factory Floor ${ic('arrow-right')}</button></div></div>
        <div class="flex" style="gap:6px;margin-bottom:14px">${['Product', 'Architecture', 'Implementation', 'Testing', 'Security', 'Review'].map((s, i) => `<div class="grow" style="min-width:0"><div class="xs ${i === 2 ? 'b' : 'muted'}" style="margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s}</div>${bar(i < 2 ? 100 : i === 2 ? 40 : 0, i < 2 ? 'green' : 'orange', '', 'thin')}</div>`).join('')}</div>
        <div class="grid g3">
          <div class="kpi"><small>Elapsed</small><div class="v" style="font-size:18px" data-b="min"></div></div>
          <div class="kpi"><small>Est. Remaining</small><div class="v" style="font-size:18px" data-b="remain"></div></div>
          <div class="kpi"><small>Cost (USD)</small><div class="v" style="font-size:18px" data-b="cost"></div></div>
        </div>
        <div class="sep"></div>
        <div class="flex">${tile('code-xml', 'purple', 'sm')}<div class="grow"><b>Implement callback handler</b><div class="muted small">code-agent · <span data-b="left"></span></div></div><div style="width:140px">${bar(68, 'blue', 'data-w="task"')}</div><span class="small muted" data-b="task"></span></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Needs your input</h3><div class="r"><a class="small" data-go="decisions">View all</a></div></div>
        ${pendingDecisions().map(d => `<div class="item" data-go="decisions/${d.id}">${tile('git-pull-request-arrow', 'orange', 'sm')}<div class="grow"><b>${d.title}</b><small>${d.agent} · ${d.time}</small></div>${ic('chevron-right', 'm2')}</div>`).join('')}
        <div class="item" data-go="testing">${tile('circle-x', 'red', 'sm')}<div class="grow"><b>2 failing tests</b><small>test-agent · 10:12 AM</small></div>${ic('chevron-right', 'm2')}</div>
        <div class="item" data-go="security">${tile('shield-alert', 'red', 'sm')}<div class="grow"><b>3 critical findings</b><small>security-agent · 09:50 AM</small></div>${ic('chevron-right', 'm2')}</div>
      </div>
      <div class="card r-full">
        <div class="card-h"><h3>Project Health</h3><div class="r">${badge('On Track', 'green', true)}</div></div>
        ${[['Spec', 70, 'green', 'list-checks'], ['Architecture', 85, 'blue', 'network'], ['Tasks', 42, 'purple', 'square-check'], ['Coverage', 78, 'teal', 'flask-conical'], ['Budget used', 49, 'orange', 'wallet']].map(([l, p, t, i]) => `<div class="mb"><div class="flex small mb-s">${ic(i, 'm2')}<span>${l}</span><span class="ml b">${p}%</span></div>${bar(p, t, '', 'thin')}</div>`).join('')}
      </div>
    </div>
    <div class="grid mt r-stack" style="grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1fr)">
      <div class="card"><div class="card-h"><h3>Recent Activity</h3><div class="r"><a class="small" data-go="timeline">Timeline</a></div></div>${activityFeed(ACTIVITY.slice(0, 5))}</div>
      <div class="card">
        <div class="card-h"><h3>Agents at work</h3><div class="r"><a class="small" data-go="agents">Control center</a></div></div>
        <div class="rows">${AGENTS.slice(0, 6).map(a => `<button data-go="agent/${a.id}" style="width:100%">${tile(a.icon, a.tone, 'sm')}<span class="b" style="width:130px">${a.id}</span><span class="muted small grow" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${a.task}</span>${badge(a.status, STATUS_TONE[a.status], true)}</button>`).join('')}</div>
      </div>
      <div class="card r-full">
        <div class="card-h"><h3>Quick Actions</h3></div>
        <div class="grid g2" style="gap:10px">
          ${[['Add Feature', 'circle-plus', 'blue', 'new-request'], ['Report Bug', 'bug', 'orange', 'new-request'], ['Run Tests', 'play', 'green', 'testing'], ['Deploy', 'rocket', 'purple', 'deploy'], ['New Project', 'folder-plus', 'sky', 'new-project'], ['Ask Factory', 'message-square', 'teal', '']].map(([l, i, t, r]) => `<button class="stat-tile t-${t}" ${r ? `data-go="${r}"` : 'data-act="chat"'} style="padding:12px">${tile(i, t, 'solid sm round')}<span class="b" style="color:var(--ct);font-size:12.5px">${l}</span></button>`).join('')}
        </div>
      </div>
    </div>`,
});

/* ---------- New Project wizard ---------- */
const WIZ = { step: 0, name: 'travel-saas', desc: 'Inventory and booking platform for boutique travel agencies.', prefs: ['Python', 'TypeScript'], provider: 'GitHub', template: 'standard' };
const TEMPLATES = [
  ['standard', 'Standard', 'Balanced for most projects', 'layout-template', 'blue', '7 agents · human approval on design & deploy'],
  ['fast', 'Fast', 'Faster iteration, lower cost', 'zap', 'green', '4 agents · fewer review loops'],
  ['research', 'Research Heavy', 'More research and design', 'microscope', 'purple', '7 agents · deep research & 3 HLD options'],
  ['custom', 'Custom', 'Configure agents and workflow', 'sliders-horizontal', 'orange', 'Pick every agent, model and gate'],
];
const wizStep = () => {
  const s = WIZ.step;
  if (s === 0) return `
    <div class="field"><label>Project Name</label><input class="input" id="wzName" value="${esc(WIZ.name)}"></div>
    <div class="field"><label>Short Description</label><textarea class="input" id="wzDesc">${esc(WIZ.desc)}</textarea></div>
    <div class="field"><label>Tech Preferences <em>(optional)</em></label><div class="chips">${['Python', 'TypeScript', 'Java', 'Go', 'Rust', 'Ruby'].map(p => `<button class="chip ${WIZ.prefs.includes(p) ? 'sel' : ''}" data-act="wzPref">${p}</button>`).join('')}</div></div>
    <div class="callout t-blue">${ic('sparkles')}<div><b>Tip</b>Describe the problem, not the solution. Agents will research options and ask you to decide.</div></div>`;
  if (s === 1) return `
    <div class="field"><label>Connect your code</label><div class="flex" style="flex-wrap:wrap">${[['GitHub', 'github', 'dark'], ['GitLab', 'gitlab', 'orange'], ['Bitbucket', 'git-fork', 'blue'], ['Start empty', 'sprout', 'green']].map(([n, i, t]) => `<button class="chip t-${t} ${WIZ.provider === n ? 'sel' : ''}" data-pick="wzProv" data-act="wzProv">${ic(i)}${n}</button>`).join('')}</div></div>
    <div class="grid g2"><div class="field"><label>Repository</label><div class="flex"><input class="input" value="dhanushbuildsai / ${esc(WIZ.name)}"><span class="tile t-green sm round">${ic('check')}</span></div></div>
    <div class="field"><label>Branch</label><select class="input"><option>main</option><option>develop</option></select></div></div>
    <div class="field"><label>Permissions requested</label>${['Read repository contents', 'Create branches and pull requests', 'Read CI status'].map((p, i) => `<label class="check mb-s"><input type="checkbox" ${i < 2 ? 'checked' : ''}> ${p}</label>`).join('')}</div>`;
  if (s === 2) return `<div class="grid g2">${TEMPLATES.map(([k, n, d, i, t, x]) => `<button class="selcard t-${t} ${WIZ.template === k ? 'sel' : ''}" data-pick="wzTpl" data-act="wzTpl" data-k="${k}"><span class="tick">${ic('check')}</span><div class="flex">${tile(i, t)}<div><b>${n}</b><div class="muted small">${d}</div></div></div><div class="small muted" style="margin-top:10px">${x}</div></button>`).join('')}</div>`;
  const tpl = TEMPLATES.find(t => t[0] === WIZ.template);
  return `<div class="kv" style="max-width:520px">
      <span>Project</span><span>${esc(WIZ.name)}</span><span>Description</span><span>${esc(WIZ.desc)}</span>
      <span>Preferences</span><span>${WIZ.prefs.join(', ') || '—'}</span><span>Code</span><span>${WIZ.provider} · main</span>
      <span>Factory template</span><span>${tpl[1]}</span><span>Est. cost</span><span>$48 – $72 / month</span></div>
    <div class="callout t-green mt">${ic('rocket')}<div><b>Ready to launch</b>The Research Agent will start by validating the problem space. You'll be asked to approve before moving to architecture.</div></div>`;
};
const renderWiz = () => {
  $('#wizBody').innerHTML = wizStep();
  $$('.wiz-steps .ws-i').forEach((el, i) => { el.className = 'ws-i ' + (i < WIZ.step ? 'done' : i === WIZ.step ? 'cur' : ''); el.querySelector('i').innerHTML = i < WIZ.step ? '✓' : i + 1; });
  $('#wzBack').disabled = WIZ.step === 0;
  $('#wzNext').innerHTML = (WIZ.step === 3 ? 'Launch Factory ' + ic('rocket') : 'Continue ' + ic('arrow-right'));
  icons();
};
ACT.wzPref = el => { el.classList.toggle('sel'); const p = el.textContent.trim(); WIZ.prefs = WIZ.prefs.includes(p) ? WIZ.prefs.filter(x => x !== p) : [...WIZ.prefs, p]; };
ACT.wzProv = el => (WIZ.provider = el.textContent.trim());
ACT.wzTpl = el => (WIZ.template = el.dataset.k);
ACT.wzNav = el => {
  if (WIZ.step === 0) {
    WIZ.name = $('#wzName').value.trim(); WIZ.desc = $('#wzDesc').value.trim();
    if (!WIZ.name) return toast('Give your project a name', 'circle-alert');
  }
  const d = +el.dataset.d;
  if (WIZ.step === 3 && d > 0) { toast(`Factory launched for ${WIZ.name}`, 'rocket'); WIZ.step = 0; return setTimeout(() => go('research'), 600); }
  WIZ.step = Math.max(0, Math.min(3, WIZ.step + d)); renderWiz();
};
view('new-project', {
  title: 'New Project', icon: 'folder-plus',
  render: () => `
    ${pageHead('Create a New Project', 'Turn your idea into a well-defined, buildable plan.')}
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 320px">
      <div class="card" style="padding:22px">
        <div class="wiz-steps">${['Project Info', 'Connect Code', 'Factory Template', 'Review'].map((s, i) => `${i ? '<span class="line"></span>' : ''}<span class="ws-i"><i>${i + 1}</i>${s}</span>`).join('')}</div>
        <div id="wizBody" class="anim-in"></div>
        <div class="flex mt" style="justify-content:flex-end"><button class="btn" id="wzBack" data-act="wzNav" data-d="-1">Back</button><button class="btn primary" id="wzNext" data-act="wzNav" data-d="1"></button></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>What happens next?</h3></div>
        <ul class="tl">${[['AI agents will refine your idea', 'compass'], ['Research best practices for your stack', 'search'], ['Create a high-level architecture', 'network'], ['Break it down into actionable tasks', 'list-checks'], ['You review, decide and iterate', 'user-check']].map(([t, i], n) => `<li class="t-blue"><span class="tile t-blue sm round" style="z-index:1">${n + 1}</span><div><b class="small">${t}</b><div class="muted xs">${['~5 min', '~10 min', '~15 min', '~5 min', 'whenever you\'re ready'][n]}</div></div></li>`).join('')}</ul>
        <div class="callout t-purple">${ic('shield-check')}<div><b>You stay in control</b>Nothing merges or deploys without your approval.</div></div>
      </div>
    </div>`,
  mount: renderWiz,
});

/* ---------- Research & Design (exploration) ---------- */
view('research', {
  title: 'Research & Design', icon: 'compass',
  render: () => `
    ${stepper(0)}
    ${pageHead(`Research & Design ${badge('Exploration', 'purple', true)}`, 'Collaborate with AI agents to explore ideas, research the problem space, define the product, and create a high-level design.',
      `${seg([['Canvas'], ['Documents'], ['Decision Log'], ['Timeline']], { on: 'resView' })}`)}
    <div class="grid r-stack" style="grid-template-columns:minmax(280px,.9fr) minmax(0,1.6fr) minmax(280px,1fr)">
      <div style="min-height:640px">${chatPanel({
        id: 'res', title: 'Project Chat',
        people: [['PM', 'Product Manager', 'orange'], ['RS', 'Research Agent', 'sky'], ['SA', 'Solution Architect', 'green']],
        messages: [
          { me: true, time: '09:12 AM', html: 'I\'m thinking of building a B2B travel platform for boutique vendors. I want to validate the problem space. Can you research the market and competition, and help refine the problem statement?' },
          { who: 'Research Agent', av: 'RS', tone: 'sky', time: '09:14 AM', html: 'I\'ll research the market, target users, and competition landscape. Working on it...', extra: checklist([['Searching market size and trends', 'ok', '2m'], ['Analyzing competitors', 'ok', '4m'], ['Finding customer pain points', 'now', '6m'], ['Summarizing insights', '', '']]) + `<div class="flex xs muted mt-s" style="flex-wrap:wrap">${ic('globe')}Searching across web sources... ${['Statista', 'Skift', 'McKinsey'].map(s => `<span class="chip" style="padding:2px 8px;font-size:10.5px">${s}</span>`).join('')}<span class="chip" style="padding:2px 8px;font-size:10.5px">+3 more</span></div>` },
          { who: 'Product Manager', av: 'PM', tone: 'orange', time: '09:22 AM', html: 'Here are the key findings and a refined problem statement based on the research.', extra: fileCard('chart-column', 'Market Research Summary', '8 key insights') + fileCard('file-pen', 'Refined Problem Statement', 'v1.2', 'purple') + fileCard('users', 'Target User Profiles', '3 segments', 'green') },
        ],
      })}</div>
      <div class="col">
        <div class="card">
          <div class="card-h"><h3>Research Findings</h3></div>
          ${tabs(['Market', 'Users', 'Competitors', 'Trends', 'Insights'], { group: 'rf' })}
          ${pane('rf', 0, `
            <div class="grid mt" style="grid-template-columns:minmax(0,1.7fr) minmax(0,1fr)">
              <div class="flex top-a card soft">${tile('file-search', 'purple')}<div><b>Summary</b><p class="small" style="color:var(--text2);margin-top:4px">The boutique and experiential travel market is growing at 14% CAGR, but small vendors lack distribution and real-time inventory tools. Travel agencies face fragmented supply and manual booking processes.</p></div></div>
              <div class="card soft"><b class="small">Source Analysis</b>${[['12 Web Sources', 'blue'], ['3 Industry Reports', 'red'], ['5 Competitor Sites', 'orange']].map(([t, c]) => `<div class="legend t-${c}"><div><i></i>${t}</div></div>`).join('')}</div>
            </div>
            <div class="grid g4 mt" style="gap:12px">${[['Market Size (2024)', '$183B', '+14% CAGR', 'green'], ['Target Segment', '$27B', 'Experiential', 'purple'], ['Vendors (Global)', '~250K', 'Independent', 'blue'], ['Key Pain Points', '5', 'Validated', 'red']].map(([l, v, s, t]) => `
              <div class="card kpi t-${t}" style="padding:12px"><small>${l}</small><div class="flex" style="justify-content:space-between;align-items:flex-end"><div><div class="v" style="margin:4px 0 2px">${v}</div>${badge(s, t)}</div><svg viewBox="0 0 30 22" width="30" height="22">${[6, 10, 14, 18].map((h, i) => `<rect x="${i * 8}" y="${22 - h}" width="5" height="${h}" rx="1" fill="var(--c)" opacity="${.4 + i * .2}"/>`).join('')}</svg></div></div>`).join('')}</div>`)}
          ${pane('rf', 1, `<div class="grid g3 mt">${[['Boutique vendors', 'Tours, stays, local experiences', 'store', 'blue', ['Manage availability in spreadsheets', 'No channel manager', 'Lose 20% to OTA fees']], ['Agency planners', 'Small and mid-sized teams', 'briefcase', 'purple', ['Email and WhatsApp back-and-forth', 'No live availability', 'Manual invoicing']], ['DMC operators', 'Destination management', 'map', 'green', ['Aggregate 40+ suppliers', 'Need white-label', 'Multi-currency']]].map(([n, d, i, t, pp]) => `<div class="card soft">${tile(i, t)}<b class="mt-s" style="display:block">${n}</b><div class="muted small mb-s">${d}</div>${pros(pp.map(p => '-' + p))}</div>`).join('')}</div>`)}
          ${pane('rf', 2, `<div class="tscroll mt"><table class="table"><thead><tr><th>Competitor</th><th>Focus</th><th>Real-time API</th><th>Boutique fit</th><th>Pricing</th></tr></thead><tbody>${[['Rezdy', 'Tours & activities', '✓', 'Medium', '$49–$249/mo'], ['FareHarbor', 'Activities', 'Partial', 'Low', '% of booking'], ['Bókun', 'Tours, DMCs', '✓', 'Medium', '$49+/mo'], ['Cloudbeds', 'Hotels', '✓', 'Low', '$100+/mo']].map(r => `<tr>${r.map((c, i) => `<td class="${i ? '' : 'b'}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)}
          ${pane('rf', 3, `<div class="rows mt">${[['Direct-to-agency booking is growing faster than OTA', 'trending-up', 'green'], ['Experiential stays up 31% YoY post-2023', 'mountain', 'blue'], ['APIs replacing PDF rate sheets among DMCs', 'plug', 'purple']].map(([t, i, c]) => `<div>${tile(i, c, 'sm')}${t}</div>`).join('')}</div>`)}
          ${pane('rf', 4, `<div class="callout t-orange mt">${ic('lightbulb')}<div><b>Insight</b>The real gap is not booking UI — it's a trustworthy, real-time inventory ledger that small vendors can keep updated in under 2 minutes a day.</div></div>`)}
        </div>
        <div class="card">
          <div class="card-h"><h3>Problem Space Map</h3><div class="r">${seg(['Map', 'List'], { group: 'psm' })}</div></div>
          ${pane('psm', 0, `
          <div class="dg" style="display:grid;grid-template-columns:1fr 64px 1.1fr 64px 1fr;align-items:center;gap:0">
            <div class="card soft" style="padding:12px"><div class="flex mb-s">${tile('store', 'blue', 'sm')}<b class="small">Vendors<div class="xs muted" style="font-weight:400">Supply side</div></b></div><ul style="padding-left:14px;font-size:11px;color:var(--text2);line-height:1.7"><li>No real-time inventory</li><li>Manual booking process</li><li>Low digital presence</li><li>Limited distribution</li></ul></div>
            <div class="xs" style="text-align:center;color:var(--blue)">Supply Friction<br><svg width="56" height="10"><path d="M0 5h50" stroke="#1f6bff" stroke-width="1.5"/><path d="M48 1l6 4-6 4" fill="#1f6bff"/></svg></div>
            <div class="node t-red" style="padding:16px">${ic('triangle-alert')}<b>Core Problem</b><small style="font-size:11.5px;color:var(--text2)">Fragmented, manual, and non-standardized experiential travel inventory</small></div>
            <div class="xs" style="text-align:center;color:var(--purple)">Demand Friction<br><svg width="56" height="10"><path d="M56 5H6" stroke="#7c3aed" stroke-width="1.5"/><path d="M8 1L2 5l6 4" fill="#7c3aed"/></svg></div>
            <div class="card soft" style="padding:12px"><div class="flex mb-s">${tile('building-2', 'purple', 'sm')}<b class="small">Travel Agencies<div class="xs muted" style="font-weight:400">Demand side</div></b></div><ul style="padding-left:14px;font-size:11px;color:var(--text2);line-height:1.7"><li>Time consuming sourcing</li><li>Fragmented suppliers</li><li>No real-time availability</li><li>Manual communication</li></ul></div>
          </div>
          <div style="display:flex;justify-content:center;margin:6px 0"><svg width="10" height="24"><path d="M5 0v24" stroke="#94a3b8" stroke-dasharray="3 3"/></svg></div>
          <div class="callout t-green" style="max-width:420px;margin:0 auto">${ic('lightbulb')}<div><b>Opportunity</b>Lightweight, easy-to-use inventory ledger giving boutique vendors instant bookable API presence for travel agencies.</div></div>`)}
          ${pane('psm', 1, `<div class="rows">${['No real-time inventory (vendors)', 'Manual booking process (vendors)', 'Fragmented suppliers (agencies)', 'No real-time availability (agencies)', 'Manual communication (both)'].map((t, i) => `<div><span class="pill-n">${i + 1}</span>${t}<span class="ml">${badge(i < 3 ? 'Validated' : 'Hypothesis', i < 3 ? 'green' : 'orange')}</span></div>`).join('')}</div>`)}
        </div>
        <div class="card">
          <div class="card-h"><h3>Initial Solution Ideas</h3></div>
          <div class="chips mb">${['All (6)', 'Product (2)', 'Business Model (2)', 'Technical (2)'].map((c, i) => `<button class="chip ${i ? '' : 'sel'}" data-pick="ideas">${c}</button>`).join('')}</div>
          <div class="grid g3">${[['Micro-GDS for Experiential Travel', 'Core Idea', 'Lightweight inventory ledger for boutique vendors with real-time API access for agencies.', 'High Potential', 'green'], ['Hybrid Agency + SaaS', 'Go-to-Market', 'Start with a niche B2B agency to manually manage inventory, then productize the workflow.', 'Medium Potential', 'orange'], ['White-label for DMCs', 'Expansion', 'Offer white-label inventory layer for Destination Management Companies.', 'Medium Potential', 'orange']].map(([t, k, d, p, c]) => `<button class="selcard" data-pick="idea" style="padding:12px"><b class="small">${t}</b><div class="xs muted mb-s">${k}</div><p class="small muted mb-s">${d}</p>${badge(p, c, true)}</button>`).join('')}</div>
        </div>
      </div>
      <div class="col r-full">
        <div class="card">
          <div class="card-h"><h3>Product Direction</h3><div class="r">${badge('v0.3', 'gray')}</div></div>
          <div class="card soft mb"><b class="small">Proposed Vision</b><div class="flex top-a mt-s">${tile('sparkles', 'orange', 'sm')}<span class="small" style="color:var(--text2)">Make off-the-grid experiential travel inventory instantly bookable for global travel agencies.</span></div></div>
          <b class="small">Target Users</b>
          <div class="rows">${[['Boutique experiential vendors', 'Tours, stays, local experiences', 'store', 'blue'], ['Travel agencies & DMCs', 'Small and mid-sized teams', 'building-2', 'purple'], ['Geography', 'EMEA and North America (initial)', 'map-pin', 'purple']].map(([t, s, i, c]) => `<div>${tile(i, c, 'sm')}<div><b>${t}</b><div class="muted xs">${s}</div></div></div>`).join('')}</div>
        </div>
        <div class="card">
          <div class="card-h"><h3>High Level Architecture <span class="muted small" style="font-weight:400">(Draft)</span></h3><div class="r">${badge('v0.1', 'gray')}</div></div>
          <div class="flex" style="gap:6px;justify-content:space-between">${[['Vendor App', 'Web/Mobile', 'smartphone', 'green'], ['Core Platform', 'Ledger + APIs', 'boxes', 'blue'], ['Agency Portal', 'API Access', 'monitor', 'purple']].map(([t, s, i, c], n) => `${n ? `<span class="m2">${ic(n === 1 ? 'arrow-right' : 'arrow-left-right')}</span>` : ''}<button class="node t-${c} grow" data-go="architecture" style="padding:8px 4px">${ic(i)}<b style="font-size:11px">${t}</b><small>${s}</small></button>`).join('')}</div>
          <div class="grid g4 mt" style="gap:6px">${['Inventory Mgmt', 'Booking API & Rate Plans', 'Vendor Onboarding', 'Analytics & Reporting'].map(t => `<div class="node dashed t-gray" style="padding:6px 4px;font-size:10.5px">${t}</div>`).join('')}</div>
        </div>
        <div class="card">
          <div class="card-h"><h3>Open Questions <span class="pill-n">3</span></h3><div class="r"><button class="btn soft sm" data-act="addQ">${ic('plus')}Add Question</button></div></div>
          <div id="openQs">${[['Should we start with specific travel vertical (e.g., adventure, wellness)?', 'Needs Decision', 'orange'], ['What should be the initial pricing model for agencies?', 'Researching', 'blue'], ['Do we need multi-currency and tax handling from day 1?', 'Open', 'gray']].map(([q, s, t]) => `<div class="item">${ic('circle-help', 'm2')}<span class="grow small">${q}</span>${badge(s, t)}</div>`).join('')}</div>
        </div>
        <button class="btn primary lg block" data-act="approveResearch">${ic('check')}Approve & Move to Architecture ${ic('arrow-right')}</button>
      </div>
    </div>`,
});
ACT.resView = (b, i) => i && toast(`${b.textContent} view — showing Canvas in this mockup`, 'info');
ACT.addQ = () => {
  const q = prompt('New open question');
  if (!q) return;
  $('#openQs').insertAdjacentHTML('beforeend', `<div class="item anim-in">${ic('circle-help', 'm2')}<span class="grow small">${esc(q)}</span>${badge('Open', 'gray')}</div>`);
  icons();
};
ACT.approveResearch = () => { toast('Research approved — Architect Agent is drafting the HLD', 'check'); setTimeout(() => go('architecture'), 700); };

/* ---------- Architecture & tech choices ---------- */
const COMPONENTS = [
  ['Web App', 'Agency dashboard', 'Next.js', 'SSR, modern UI, easy deploy'], ['Vendor Portal', 'Calendar & inventory', 'Next.js', 'Lightweight, mobile friendly'],
  ['API Gateway', 'Auth, rate limiting, routing', 'Nginx / Kong', 'Start simple, can migrate later'], ['Core Services', 'Business logic (inventory, booking, users)', 'Python (FastAPI)', 'Fast development, async support'],
  ['Worker', 'Background jobs, sync, notifications', 'Celery + Redis', 'Handle inventory sync, emails'], ['Database', 'Primary data store', 'PostgreSQL', 'Relational, ACID, reliable'],
  ['Cache', 'Sessions, rate limits, hot data', 'Redis', 'Improve performance'], ['Object Storage', 'Images, documents', 'S3 / MinIO', 'Start with S3 compatible'],
];
const archNode = (id, icon, title, sub, tone, style, cls = '') => `<button class="node t-${tone} ${cls}" data-pick="arch" data-act="archNode" data-n="${id}" style="position:absolute;${style}">${ic(icon)}<b>${title}</b><small>${sub}</small></button>`;
const archDiagram = () => `
  <div class="dg" id="archDg" style="height:340px;width:640px">
    <svg class="wires" viewBox="0 0 700 330" preserveAspectRatio="none">
      <defs><marker id="aw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#64748b"/></marker></defs>
      <g fill="none" stroke="#94a3b8" stroke-width="1.4" marker-end="url(#aw)">
        <path d="M112 60 H178"/><path d="M112 160 H150 V80 H178"/><path d="M282 80 H330"/>
        <path d="M444 70 H474 V36 H500"/><path d="M444 80 H500"/><path d="M444 90 H474 V196 H500"/>
        <path d="M388 128 V210"/>
      </g>
      <path d="M232 275 V120" fill="none" stroke="#94a3b8" stroke-width="1.4" stroke-dasharray="4 4" marker-end="url(#aw)"/>
      <text x="128" y="44" font-size="9" fill="#64748b">HTTPS</text><text x="114" y="54" font-size="8" fill="#94a3b8">(REST/GraphQL)</text>
    </svg>
    ${archNode('web', 'monitor', 'Travel Agencies', '(Web App)', 'blue', 'left:0;top:24px;width:112px', 'dashed')}
    ${archNode('vendor', 'users', 'Vendors', '(Portal)', 'blue', 'left:0;top:126px;width:112px', 'dashed')}
    ${archNode('gw', 'router', 'API Gateway', '(Auth, Rate Limit)', 'purple', 'left:180px;top:30px;width:104px;height:96px')}
    ${archNode('core', 'server', 'Core Services', '(inventory, booking, user, billing)', 'blue', 'left:332px;top:24px;width:114px;height:104px')}
    ${archNode('pg', 'database', 'PostgreSQL', '(Transactional)', 'green', 'left:502px;top:6px;width:120px')}
    ${archNode('redis', 'database-zap', 'Redis', '(Cache, Sessions)', 'red', 'left:502px;top:64px;width:120px')}
    ${archNode('s3', 'archive', 'Object Storage', '(Media, Docs)', 'orange', 'left:502px;top:170px;width:120px')}
    ${archNode('async', 'timer', 'Async Workers', '(Notifications, Sync, Jobs)', 'pink', 'left:322px;top:212px;width:134px')}
    ${archNode('ext', 'cloud', 'External Integrations', '(OTAs, Payments, Email)', 'gray', 'left:160px;top:276px;width:150px', 'dashed')}
  </div>`;
const NODE_INFO = {
  web: ['Travel Agencies (Web App)', 'Next.js app for agency planners: search inventory, hold and book, manage invoices.'],
  vendor: ['Vendor Portal', 'Mobile-first calendar to update availability in under 2 minutes a day.'],
  gw: ['API Gateway', 'Kong in front of services: OAuth, API keys for agencies, per-key rate limits.'],
  core: ['Core Services', 'FastAPI modular monolith: inventory ledger, booking, users, billing.'],
  pg: ['PostgreSQL', 'Primary transactional store. Row-level security for tenant isolation.'],
  redis: ['Redis', 'Sessions, rate limiting counters and hot availability cache.'],
  s3: ['Object Storage', 'S3-compatible (MinIO locally) for vendor media and PDFs. Decision pending.'],
  async: ['Async Workers', 'Celery workers for OTA sync, emails and webhooks.'],
  ext: ['External Integrations', 'Stripe, SendGrid and OTA channel APIs.'],
};
ACT.archNode = el => { const [t, d] = NODE_INFO[el.dataset.n]; $('#nodeInfo').innerHTML = `<div class="callout t-blue anim-in">${ic('info')}<div><b>${t}</b>${d}</div></div>`; icons(); };
view('architecture', {
  title: 'Architecture', icon: 'network',
  render: () => `
    ${stepper(1)}
    ${pageHead('Architecture & Tech Choices', 'Deep dive on technical design, architecture and technology choices with AI agents.',
      `<select class="input" style="width:auto"><option>Draft v0.2</option><option>Draft v0.1</option></select><button class="btn primary" data-toast="Exported architecture pack (PDF + Markdown)">Export ${ic('download')}</button>`)}
    <div class="grid r-stack" style="grid-template-columns:minmax(280px,.85fr) minmax(0,1.8fr) minmax(280px,.95fr)">
      <div style="min-height:700px">${chatPanel({
        id: 'arch', title: 'Design Chat',
        people: [['D', 'You', 'blue'], ['PM', 'PM Agent', 'purple'], ['RS', 'Research Agent', 'sky'], ['SA', 'Architect Agent', 'green']],
        messages: [
          { me: true, time: '10:12 AM', html: 'I want to build a platform for travel agencies to manage experiential inventory. Help me design the high level architecture and suggest tech stack options. We need a simple MVP with calendar inventory, a B2B API and basic auth.' },
          { who: 'Research Agent', av: 'RS', tone: 'sky', time: '10:13 AM', html: 'I\'ll research common architectures and tech stacks for similar B2B travel inventory platforms and summarize the trade-offs.', extra: checklist([['Searching technical references', 'ok', '1m'], ['Analyzing similar systems', 'ok', '3m'], ['Comparing tech stack options', 'ok', '4m'], ['Preparing recommendation', 'now', '...']]) },
          { who: 'Architect Agent', av: 'SA', tone: 'green', time: '10:18 AM', html: 'Here\'s a high level architecture based on your requirements and the research.', extra: fileCard('network', 'Architecture Overview', 'System diagram + explanation') + fileCard('layers', 'Tech Stack Comparison', 'Pros and cons + recommendation') },
          { who: 'PM Agent', av: 'PM', tone: 'purple', time: '10:20 AM', html: 'Added key assumptions and scoped the MVP features. Please review and let me know what to adjust.' },
        ],
      })}</div>
      <div class="col">
        <div class="card">
          ${tabs(['Architecture', 'Tech Stack', 'Design Decisions', 'Data Model', 'APIs', 'Non Functional', 'Open Questions'], { group: 'arch' })}
          ${pane('arch', 0, `
            <div class="card-h mt"><h3>High Level Architecture (Draft)</h3><div class="r">${seg(['Diagram', 'Components', 'Data Flow'], { on: 'archMode' })}</div></div>
            <div id="archWrap" style="padding:4px 2px 8px;overflow:hidden">${archDiagram()}</div>
            <div id="nodeInfo" class="mt-s"><div class="callout t-gray">${ic('mouse-pointer-click')}<div>Click any component to see its responsibility and the decisions linked to it.</div></div></div>`)}
          ${pane('arch', 1, `<div class="grid g2 mt">${[['Backend', 'Python (FastAPI)', 'Fast development, good ecosystem, async support.', 'Node.js (NestJS)'], ['Frontend', 'Next.js', 'Full-stack, great DX, easy deployment.', 'Remix'], ['Database', 'PostgreSQL', 'Reliable, supports complex queries.', 'MySQL'], ['Queue', 'Redis + Celery', 'Handle async tasks and caching.', 'RabbitMQ']].map(([k, v, d, alt]) => `<div class="card soft"><div class="xs muted">${k}</div><div class="flex mt-s"><b>${v}</b>${badge('Recommended', 'green')}</div><p class="small muted mt-s">${d}</p><div class="xs m2 mt-s">Alternative: ${alt}</div></div>`).join('')}</div>`)}
          ${pane('arch', 2, `<div class="mt">${DECISIONS.filter(d => d.stage === 'Architecture').map(d => `<div class="item" data-go="decisions/${d.id}">${tile('git-pull-request-arrow', d.status === 'pending' ? 'orange' : 'green', 'sm')}<div class="grow"><b>${d.title}</b><small>${d.agent} · ${d.time}</small></div>${badge(d.status === 'pending' ? 'Needs Input' : 'Approved', d.status === 'pending' ? 'orange' : 'green')}</div>`).join('')}</div>`)}
          ${pane('arch', 3, `<div class="grid g3 mt">${[['vendors', ['id uuid PK', 'name text', 'tenant_id uuid FK', 'country char(2)']], ['inventory_slots', ['id uuid PK', 'vendor_id uuid FK', 'starts_at timestamptz', 'capacity int', 'price_cents int']], ['bookings', ['id uuid PK', 'slot_id uuid FK', 'agency_id uuid FK', 'status text', 'created_at timestamptz']]].map(([t, cols]) => `<div class="code"><div class="fh">${ic('table')}<b>${t}</b></div><pre>${cols.map(c => `<span class="ln"><span class="${c.includes('PK') ? 'k' : c.includes('FK') ? 'f' : ''}">${c}</span></span>`).join('')}</pre></div>`).join('')}</div>`)}
          ${pane('arch', 4, `<div class="tscroll mt"><table class="table"><thead><tr><th>Method</th><th>Endpoint</th><th>Purpose</th><th>Auth</th></tr></thead><tbody>${[['GET', '/v1/inventory', 'Search availability', 'API key'], ['POST', '/v1/holds', 'Hold a slot for 15 min', 'API key'], ['POST', '/v1/bookings', 'Confirm booking', 'API key'], ['PATCH', '/v1/slots/:id', 'Vendor updates capacity', 'OAuth'], ['POST', '/v1/webhooks/stripe', 'Payment events', 'Signature']].map(([m, e, p, a]) => `<tr><td>${badge(m, m === 'GET' ? 'green' : m === 'POST' ? 'blue' : 'orange', false, 'sq')}</td><td class="mono">${e}</td><td>${p}</td><td class="muted">${a}</td></tr>`).join('')}</tbody></table></div>`)}
          ${pane('arch', 5, `<div class="grid g2 mt">${[['Availability', '99.5% (MVP)', 'activity'], ['p95 latency', '< 300 ms search', 'gauge'], ['Data residency', 'EU region first', 'map-pin'], ['Security', 'OWASP ASVS L1', 'shield-check']].map(([k, v, i]) => `<div class="item">${tile(i, 'blue', 'sm')}<div class="grow"><b>${k}</b><small>${v}</small></div></div>`).join('')}</div>`)}
          ${pane('arch', 6, `<div class="mt">${['Multi-tenant or single tenant?', 'Self-host vs managed cloud?', 'Do we need GraphQL for agencies?'].map(q => `<div class="item">${ic('circle-help', 'm2')}<span class="grow small">${q}</span>${badge('Open', 'gray')}</div>`).join('')}</div>`)}
        </div>
        <div class="card flush">
          <div class="card-h" style="padding:14px 16px 0"><h3>Component Overview</h3></div>
          <div class="tscroll"><table class="table"><thead><tr><th>Component</th><th>Responsibility</th><th>Suggested Tech</th><th>Notes</th></tr></thead><tbody>${COMPONENTS.map(([a, b, c, d]) => `<tr><td class="b">${a}</td><td class="muted">${b}</td><td>${c}</td><td class="muted">${d}</td></tr>`).join('')}</tbody></table></div>
        </div>
      </div>
      <div class="col r-full">
        <div class="card">
          <div class="card-h"><h3>Research Summary</h3><div class="r">${badge('12 sources', 'gray')}</div></div>
          ${[['Designing multi-tenant travel platforms', 'medium.com · 2024', 'Architecture', 'M', 'dark'], ['Building inventory systems at scale', 'blog.bytebytego.com · 2023', 'System Design', 'B', 'dark'], ['B2B travel API best practices', 'stripe.com · 2024', 'API Design', 'S', 'purple'], ['Comparing FastAPI vs Node.js for SaaS', 'dev.to · 2024', 'Tech Stack', 'D', 'dark'], ['Event-driven architecture for marketplaces', 'aws.amazon.com · 2023', 'Scalability', 'a', 'orange']].map(([t, s, tag, l, c]) => `<div class="rows"><div><span class="tile sm t-${c} solid">${l}</span><div class="grow"><b class="small">${t}</b><div class="xs muted">${s}</div></div>${badge(tag, 'blue', false, 'sq')}</div></div>`).join('')}
          <div class="flex mt-s"><a class="small">+7 more sources</a><button class="btn sm ml" data-go="artifacts">View All</button></div>
        </div>
        <div class="card">
          <div class="card-h"><h3>Tech Stack Recommendation</h3><div class="r">${badge('v0.2', 'gray')}</div></div>
          ${[['Backend', 'Python (FastAPI)', 'Fast development, good ecosystem, async support.', 'py', 'blue'], ['Frontend', 'Next.js', 'Full-stack, great DX, easy deployment.', '⚛', 'sky'], ['Database', 'PostgreSQL', 'Reliable, supports complex queries.', 'pg', 'blue'], ['Cache / Queue', 'Redis + Celery', 'Handle async tasks and caching.', 'R', 'red']].map(([k, v, d, l, t]) => `<div class="item"><span class="logo-tile t-${t}" style="background:var(--cb);color:var(--ct)">${l}</span><div class="grow"><small>${k}</small><div class="flex" style="gap:6px"><b>${v}</b>${badge('Recommended', 'green')}</div><small>${d}</small></div></div>`).join('')}
          <button class="btn block mt-s" data-act="archTab" data-i="1">View Comparison</button>
        </div>
        <div class="card">
          <div class="card-h"><h3>Design Decisions <span class="pill-n">4</span></h3><div class="r"><button class="btn soft sm" data-go="decisions">${ic('plus')}Add Decision</button></div></div>
          ${[['Use REST APIs for MVP (GraphQL later if needed)', 'Approved', 'green', 'circle-check'], ['PostgreSQL as primary datastore', 'Approved', 'green', 'circle-check'], ['Multi-tenant or single tenant?', 'Needs Input', 'orange', 'circle-alert'], ['Self-host vs managed cloud?', 'Open', 'gray', 'circle-dashed']].map(([t, s, c, i]) => `<div class="rows"><div class="t-${c}" style="color:var(--c)">${ic(i)}<span class="grow small" style="color:var(--text2)">${t}</span>${badge(s, c)}</div></div>`).join('')}
        </div>
      </div>
    </div>`,
  mount: () => fitArch(),
});
const fitArch = () => { const w = $('#archWrap'), d = $('#archDg'); if (w && d && w.clientWidth) d.style.zoom = Math.min(1.25, w.clientWidth / 650); };
addEventListener('resize', fitArch);
ACT.archMode = (b, i) => i && toast(`${b.textContent} view uses the same nodes — click one to inspect`, 'info');
ACT.archTab = el => $$('[data-tabs="arch"] > button')[+el.dataset.i].click();

/* ---------- Spec & Plan ---------- */
const STORIES = {
  'Authentication': [['User signup with email', 'High'], ['Login with email', 'High'], ['JWT + refresh token', 'Medium'], ['Password reset', 'Medium']],
  'Inventory': [['Vendor creates slots', 'High'], ['Bulk import from CSV', 'Medium'], ['Availability calendar', 'High']],
  'Booking': [['Agency holds slot', 'High'], ['Confirm booking', 'High'], ['Cancel within policy', 'Medium']],
  'Payments': [['Stripe checkout', 'High'], ['Payout to vendor', 'Medium']],
};
const storyDetail = (epic, [t, p]) => `
  <div class="flex mb">${badge('US-' + (t.length % 9 + 1), 'blue', false, 'sq')}${badge('Draft', 'orange', true)}<span class="ml"></span><button class="btn sm" data-toast="Story opened in spec">${ic('external-link')}View in Spec</button></div>
  <h2 class="mb-s">${t}</h2>
  <p class="muted mb">As a travel agency user, I want to ${t.toLowerCase()} so that I can access the platform securely and get my work done.</p>
  <div class="chips mb">${badge(epic, 'purple', false, 'sq')}${badge('MVP', 'blue', false, 'sq')}${badge('Priority: ' + p, p === 'High' ? 'red' : 'orange', true, 'sq')}</div>
  <b class="small">Acceptance Criteria</b>
  <div class="mt-s mb">${['Happy path works end-to-end', 'Validation errors are shown inline', 'Data is stored with tenant isolation', 'Event is recorded in the audit log'].map((c, i) => `<label class="check" style="padding:5px 0"><input type="checkbox" ${i < 1 ? 'checked' : ''}> ${c}</label>`).join('')}</div>
  <b class="small">Technical Notes</b>
  <div class="card soft mt-s small muted">Use FastAPI + Pydantic. Store passwords hashed using bcrypt. Emit <span class="mono">user.created</span> event for onboarding.</div>`;
const GRAPH = [
  ['Frontend', 8, 'monitor', 'blue', ['Search page', 'Booking flow', 'Vendor calendar']], ['Backend', 12, 'server', 'green', ['Design search API', 'Implement search endpoint', 'Add filters (location, date)', 'Pagination & caching', 'Write tests', 'Update documentation']],
  ['Database', 5, 'database', 'purple', ['Schema migrations', 'Seed data']], ['Auth & Accounts', 6, 'key-round', 'orange', ['Google OAuth', 'Session storage', 'Password reset']],
];
const BOARD = { 'To do': ['Password reset', 'Vendor onboarding email', 'Bulk CSV import'], 'In progress': ['Implement callback handler', 'Availability calendar'], 'In review': ['Set up Google OAuth provider'], 'Done': ['Schema migrations', 'Project scaffold', 'CI pipeline'] };
view('spec', {
  title: 'Spec & Plan', icon: 'list-checks',
  render: () => `
    ${stepper(2)}
    ${pageHead('Spec & Plan', 'Turn the HLD into user stories and an actionable work graph.',
      `<button class="btn" data-toast="Spec exported">${ic('download')}Export</button><button class="btn soft" data-toast="Generating tasks from stories...">${ic('sparkles')}Generate with AI</button><button class="btn primary" data-act="addTask">${ic('plus')}Add Task</button>`)}
    ${tabs([['User Stories', 14], ['Task Graph', 31], ['Board'], ['Acceptance Criteria'], ['Non Functional']], { group: 'spec' })}
    ${pane('spec', 0, `
      <div class="grid mt r-2" style="grid-template-columns:240px minmax(0,1fr) 240px">
        <div class="card" style="padding:10px">
          <div class="flex small b" style="padding:6px">${ic('flag', 'm2')}MVP <span class="muted">(14)</span></div>
          ${Object.entries(STORIES).map(([e, ss], ei) => `<details ${ei === 0 ? 'open' : ''}><summary class="small b" style="padding:7px 6px;cursor:pointer">${e} <span class="muted">(${ss.length})</span></summary>${ss.map((s, i) => `<button class="item small ${ei === 0 && i === 0 ? 'sel' : ''}" data-pick="story" data-act="story" data-e="${e}" data-i="${i}" style="padding:6px 10px;margin:2px 0;border-color:transparent"><span class="grow">${s[0]}</span></button>`).join('')}</details>`).join('')}
          <div class="small muted" style="padding:7px 6px">${ic('chevron-right')} Post MVP (8)</div>
        </div>
        <div class="card" id="storyDetail">${storyDetail('Authentication', STORIES.Authentication[0])}</div>
        <div class="card">
          <div class="card-h"><h3>Related</h3></div>
          <button class="item" data-go="architecture">${tile('network', 'green', 'sm')}<div class="grow"><b>HLD: Auth Service</b><small>architecture v0.2</small></div></button>
          <button class="item" data-act="addTask">${tile('plus', 'blue', 'sm')}<div class="grow"><b>Add Task</b><small>Create from this story</small></div></button>
          <button class="item" data-go="decisions/1">${tile('circle-help', 'orange', 'sm')}<div class="grow"><b>Open Questions (2)</b><small>Session storage</small></div></button>
        </div>
      </div>`)}
    ${pane('spec', 1, `
      <div class="card mt">
        <div class="card-h"><h3>Work Graph</h3><div class="r">${seg(['List', 'Board', 'Graph', 'Timeline'], { active: 2, on: 'graphMode' })}</div></div>
        <div class="tscroll"><div style="display:grid;grid-template-columns:150px 50px 200px 50px minmax(260px,1fr);align-items:center;min-width:760px">
          <div class="node t-blue" style="padding:14px"><b>MVP</b><small>Travel Booking Platform</small></div>
          <svg viewBox="0 0 50 300" height="300" width="50"><g fill="none" stroke="#cbd5e1" stroke-width="1.5">${GRAPH.map((_, i) => `<path d="M0 150 C25 150 25 ${40 + i * 74} 50 ${40 + i * 74}"/>`).join('')}</g></svg>
          <div style="display:flex;flex-direction:column;gap:14px">${GRAPH.map(([n, c, i, t], k) => `<button class="item t-${t} ${k === 1 ? 'sel' : ''}" data-pick="gnode" data-act="gnode" data-k="${k}">${tile(i, t, 'sm')}<div class="grow"><b>${n}</b><small>${c} tasks</small></div></button>`).join('')}</div>
          <svg viewBox="0 0 50 300" height="300" width="50"><path d="M0 115 H50" stroke="#cbd5e1" stroke-width="1.5"/></svg>
          <div class="card soft" id="gTasks"></div>
        </div></div>
      </div>`)}
    ${pane('spec', 2, `<div class="board mt">${Object.entries(BOARD).map(([lane, cards]) => `<div class="lane" data-lane="${lane}"><h4>${lane} <span class="pill-n">${cards.length}</span></h4>${cards.map(c => `<div class="kcard" draggable="true"><b>${c}</b><div class="flex xs muted mt-s">${ic('bot')}code-agent<span class="ml">${badge('MVP', 'blue', false, 'sq')}</span></div></div>`).join('')}</div>`).join('')}</div><p class="muted small mt-s">${ic('move')} Drag cards between lanes.</p>`)}
    ${pane('spec', 3, `<div class="card mt"><div class="rows">${['Signup rejects duplicate emails', 'Holds expire after 15 minutes', 'Vendors only see their own slots', 'Bookings are idempotent by key', 'All prices stored in minor units'].map((t, i) => `<div><input type="checkbox" ${i < 2 ? 'checked' : ''}><span class="grow">${t}</span>${badge(i < 2 ? 'Verified by tests' : 'Pending', i < 2 ? 'green' : 'gray')}</div>`).join('')}</div></div>`)}
    ${pane('spec', 4, `<div class="grid g3 mt">${[['Performance', 'p95 search < 300ms', 'gauge'], ['Security', 'OWASP ASVS L1', 'shield-check'], ['Accessibility', 'WCAG 2.1 AA', 'accessibility']].map(([k, v, i]) => `<div class="card">${tile(i, 'blue')}<b class="mt-s" style="display:block">${k}</b><div class="muted small">${v}</div></div>`).join('')}</div>`)}`,
  mount: () => { ACT.gnode({ dataset: { k: 1 } }); dragBoard(); },
});
ACT.story = el => { $('#storyDetail').innerHTML = `<div class="anim-in">${storyDetail(el.dataset.e, STORIES[el.dataset.e][el.dataset.i])}</div>`; icons(); };
ACT.gnode = el => {
  const [n, , , , list] = GRAPH[el.dataset.k];
  $('#gTasks').innerHTML = `<b class="small">${n}</b><div class="rows mt-s">${list.map((x, i) => `<div><span style="color:${i < 2 ? 'var(--green)' : 'var(--muted2)'}">${ic(i < 2 ? 'circle-check' : 'circle-dashed')}</span><span class="grow">${x}</span>${avatar(i % 2 ? 'TA' : 'CA', i % 2 ? 'pink' : 'purple', 'sm')}</div>`).join('')}</div>`;
  icons();
};
ACT.graphMode = (b, i) => { if (i === 1) $$('[data-tabs="spec"] > button')[2].click(); else if (i !== 2) toast(`${b.textContent} view — Graph and Board are live in this mockup`, 'info'); };
ACT.addTask = () => { const t = prompt('Task title'); if (t) toast(`Task "${t}" added to Backend`, 'plus'); };
function dragBoard() {
  let dragged;
  $$('.kcard').forEach(c => { c.ondragstart = () => { dragged = c; c.classList.add('drag'); }; c.ondragend = () => c.classList.remove('drag'); });
  $$('.lane').forEach(l => {
    l.ondragover = e => { e.preventDefault(); l.classList.add('over'); };
    l.ondragleave = () => l.classList.remove('over');
    l.ondrop = () => { l.classList.remove('over'); if (!dragged) return; l.appendChild(dragged); $$('.lane').forEach(x => (x.querySelector('.pill-n').textContent = x.querySelectorAll('.kcard').length)); toast(`Moved to ${l.dataset.lane}`); };
  });
}
