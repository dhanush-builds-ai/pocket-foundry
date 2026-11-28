/* Settings: SDLC Policy (''), Models & Routing (models), Agents & Runtimes (agents), Integrations (integrations).
   Reads STAGES, CHANGE_TYPES, AGENTS, ROUTES, SDLC_YAML, PROJECT, PBIS from data.js. Policy edits are proposed, never silent. */

const SETTINGS_TITLES = { '': 'SDLC Policy', rules: 'Agent Rules', models: 'Models & Routing', agents: 'Agents & Runtimes', integrations: 'Integrations' };

/* ---------- policy ---------- */
// ponytail: the mandatory set is a view-level list because data.js has no mandatory flag. Move it into data.js when policy becomes data.
const SETTINGS_OPTIONAL = ['Research sources cited', 'AGENTS.md generated for all runtimes', 'Learnings reviewed by a human'];
let SETTINGS_POLICY = {};   // optional check -> enforced? (defaults to on)
const settingsCheckOn = c => !SETTINGS_OPTIONAL.includes(c) || SETTINGS_POLICY[c] !== false;

/* values come from the YAML itself, so the view never copies policy */
const settingsYamlList = (src, key) => ((src.match(new RegExp(key + ':\\s*\\[([^\\]]*)\\]')) || [])[1] || '').split(',').map(s => s.trim()).filter(Boolean);
const settingsYamlVal = (src, key, fallback = '—') => ((src.match(new RegExp(key + ':\\s*([\\w.]+)')) || [])[1] || fallback);
const SETTINGS_ADV_BLOCK = SDLC_YAML.split('\n\n').find(b => b.trimStart().startsWith('adversarial_review:')) || '';
const SETTINGS_ADV = {
  stages: settingsYamlList(SETTINGS_ADV_BLOCK, 'stages'),
  critic: settingsYamlVal(SETTINGS_ADV_BLOCK, 'critic_family'),
  rounds: settingsYamlVal(SETTINGS_ADV_BLOCK, 'max_rounds'),
  block: settingsYamlList(SETTINGS_ADV_BLOCK, 'block_on'),
};
const SETTINGS_BUDGET_PBI = settingsYamlVal(SDLC_YAML, 'budget_per_pbi_usd', '0');

/* YAML preview: escape each piece separately so comments and keys can be wrapped safely */
const settingsYamlHtml = () => SDLC_YAML.replace(/\n$/, '').split('\n').map(line => {
  const h = line.indexOf('#');
  const code = h < 0 ? line : line.slice(0, h), com = h < 0 ? '' : line.slice(h);
  const m = code.match(/^(\s*(?:- )?)([\w.-]+)(:)(.*)$/);
  const body = m ? esc(m[1]) + `<span class="k">${esc(m[2])}</span>` + esc(m[3] + m[4]) : esc(code);
  return body + (com ? `<span class="c">${esc(com)}</span>` : '');
}).join('\n');

const settingsPolicy = () => {
  const flows = STAGES.map(s => `<div class="flow-col">
      <h4>${tile(s.icon, s.tone, 'sm')}${esc(s.name)}</h4>
      <div class="gate">${ic('lock')}${esc(s.gate)}</div>
      ${s.checks.map(c => {
        const mand = !SETTINGS_OPTIONAL.includes(c), on = settingsCheckOn(c);
        const tip = mand ? 'Mandatory in ASDLC Standard' : 'Optional in ASDLC Standard';
        return `<div class="flex" style="gap:8px;margin-bottom:9px;align-items:flex-start;font-size:11.5px">
          <span class="grow" style="line-height:1.4">${esc(c)}</span>
          ${mand ? `<span title="${tip}" style="color:var(--muted2);display:flex">${ic('lock')}</span>` : ''}
          <label class="switch" title="${tip}" style="${mand ? 'opacity:.6;cursor:not-allowed' : ''}"><input type="checkbox" ${on ? 'checked' : ''} ${mand ? 'disabled' : `data-act="settingsToggleCheck" data-stage="${s.id}" data-check="${esc(c)}"`}><span></span></label>
        </div>`;
      }).join('')}
    </div>`).join('');

  const types = CHANGE_TYPES.map(t => `<tr>
      <td><div class="flex">${tile(t.icon, t.tone, 'sm')}<div><b>${esc(t.name)}</b>${t.note ? `<div class="xs muted">${esc(t.note)}</div>` : ''}</div></div></td>
      <td><div class="chips" style="gap:4px">${t.path.map(id => { const s = stageOf(id); return s ? badge(s.name, s.tone, false, 'sq') : ''; }).join('')}</div></td>
      <td class="nowrap">${t.path.length} / ${STAGES.length}</td></tr>`).join('');

  const adv = `<div class="card">
      <div class="card-h"><h3>${ic('swords')}Adversarial review</h3></div>
      <p class="small muted mb">A critic agent reviews artifacts at these stages. Critic and author must come from different model families.</p>
      <div class="rows">
        <div><span class="grow">Stages</span><span class="chips" style="gap:4px;justify-content:flex-end">${SETTINGS_ADV.stages.map(id => stageBadge(id)).join('')}</span></div>
        <div><span class="grow">Critic family differs from author</span><label class="switch" title="Mandatory in ASDLC Standard"><input type="checkbox" checked disabled><span></span></label></div>
        <div><span class="grow">Max rounds before escalation</span><b>${esc(SETTINGS_ADV.rounds)}</b></div>
        <div><span class="grow">Block on severity</span><span class="chips" style="gap:4px;justify-content:flex-end">${SETTINGS_ADV.block.map(v => badge(v, STATUS_TONE[v] || 'gray', true)).join('')}</span></div>
      </div>
      <p class="xs muted mt">Rounds exhausted escalate to a pending decision in the Inbox.</p>
    </div>`;

  const yaml = `<div class="card mt">
      <div class="card-h"><h3>${ic('file-code')}.foundry/sdlc.yaml</h3><div class="r"><span class="xs muted">Preview · policy edits ship as a change request</span></div></div>
      <div class="yaml">${settingsYamlHtml()}</div>
    </div>`;

  return pageHead('SDLC Policy', 'The factory’s process, enforced by gates and CI.',
      `<span class="badge t-teal sq">${ic('shield-check')}${esc(PROJECT.template)}</span>`)
    + `<div class="callout t-blue mb">${ic('lock')}<div><b>Edits to policy are themselves a change request</b>Mandatory checks are fixed by the ASDLC Standard template. Optional checks can be switched off, and each switch is recorded in the audit log.</div></div>`
    + `<div class="card mb"><div class="card-h"><h3>${ic('route')}Stage pipeline and gates</h3><div class="r"><span class="xs muted">A gate must pass before the next stage</span></div></div>
      <div class="flow" style="grid-template-columns:repeat(8,minmax(0,1fr))">${flows}</div></div>`
    + `<div class="grid r-2" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>${ic('git-branch')}Change types</h3></div>
        <p class="small muted mb">Process is mandatory but proportional to the change. Each type walks a subset of the stages.</p>
        <div class="tscroll"><table class="table"><thead><tr><th>Type</th><th>Path</th><th>Stages</th></tr></thead><tbody>${types}</tbody></table></div></div>
      ${adv}
    </div>`
    + yaml;
};

/* ---------- models & routing ---------- */
const SETTINGS_FAMILY_TONE = { anthropic: 'orange', openai: 'dark', google: 'sky', cross: 'purple' };
const settingsFamilyOf = r => String(r.model).split('/')[0];

const settingsModels = () => {
  const via = name => ROUTES.filter(r => r.via.includes(name));
  const families = [...new Set(AGENTS.map(a => a.family).filter(f => f !== 'cross'))];
  const criticFor = F => ROUTES.find(r => /critic/i.test(r.use) && settingsFamilyOf(r) !== F);
  const matrix = families.map(F => {
    const route = criticFor(F), ok = !!route && settingsFamilyOf(route) !== F;
    const agents = AGENTS.filter(a => a.family === F).map(a => a.name).join(', ');
    return `<tr><td>${badge(F, SETTINGS_FAMILY_TONE[F] || 'gray', false, 'sq')}</td>
      <td class="small">${esc(agents)}</td>
      <td>${route ? `<span class="mono b">${esc(route.alias)}</span> <span class="xs muted">${esc(route.model)}</span>` : '<span class="muted">none</span>'}</td>
      <td>${ok ? badge('Enforced', 'green', true) : badge('Violation', 'red', true)}</td></tr>`;
  }).join('');

  const routes = ROUTES.map(r => `<tr>
      <td><span class="mono b">${esc(r.alias)}</span></td>
      <td class="mono small">${esc(r.model)}</td>
      <td class="small muted">${esc(r.via)}</td>
      <td class="small">${esc(r.use)}</td>
      <td class="nowrap small">${money(r.in)}</td>
      <td class="nowrap small">${money(r.out)}</td></tr>`).join('');

  const gateway = `<div class="card">
      <div class="flex">${tile('route', 'blue', 'lg')}<div class="grow"><b>LiteLLM gateway</b><div class="small muted">Routes aliases to providers and meters every call</div></div></div>
      <div class="kv mt"><span>Status</span><span>${badge('Connected', 'green', true)}</span><span>Endpoint</span><span class="mono">http://localhost:4000</span><span>Aliases</span><span>${ROUTES.length}</span></div>
    </div>`;
  const openrouter = `<div class="card">
      <div class="flex">${tile('shuffle', 'purple', 'lg')}<div class="grow"><b>OpenRouter</b><div class="small muted">Third-party and open models behind the gateway</div></div></div>
      <div class="kv mt"><span>Status</span><span>${via('OpenRouter').length ? badge('Connected', 'green', true) : badge('Not connected', 'gray', true)}</span><span>Aliases routed</span><span>${via('OpenRouter').length}</span></div>
    </div>`;
  const budgets = `<div class="card">
      <div class="card-h"><h3>${ic('wallet')}Budgets</h3></div>
      <div class="field"><label>Project budget <em>(USD)</em></label><input class="input" value="$${PROJECT.budget}"></div>
      <div class="field"><label>Per-PBI cap <em>(USD, Ralph loop stops here)</em></label><input class="input" value="$${SETTINGS_BUDGET_PBI}"></div>
      <div style="text-align:right"><button class="btn soft sm" data-act="settingsSaveBudget">Save budgets</button></div>
    </div>`;

  return pageHead('Models & Routing', 'Agents call LiteLLM aliases. The gateway routes, meters and tags every call.')
    + `<div class="grid g3">${gateway}${openrouter}${budgets}</div>`
    + `<div class="card flush mt"><div class="card-h" style="padding:14px 16px 0"><h3>${ic('git-merge')}Model routes</h3><div class="r"><span class="xs muted">Agents reference aliases, never provider models</span></div></div>
      <div class="tscroll mt"><table class="table"><thead><tr><th>Alias</th><th>Model</th><th>Via</th><th>Used by</th><th>$ / 1M in</th><th>$ / 1M out</th></tr></thead><tbody>${routes}</tbody></table></div></div>`
    + `<div class="grid r-2 mt" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>${ic('scale')}Critic family rule</h3></div>
        <div class="callout t-purple mb">${ic('swords')}<div><b>Critic family must differ from author family</b>Claude writes and GPT reviews, and vice versa. The gateway picks the critic route.</div></div>
        <div class="tscroll"><table class="table"><thead><tr><th>Author family</th><th>Agents</th><th>Critic route</th><th>Rule</th></tr></thead><tbody>${matrix}</tbody></table></div></div>
      <div class="callout t-orange">${ic('triangle-alert')}<div><b>Subscription logins bypass metering</b>Audited projects must use API keys so every call is priced, tagged and logged.</div></div>
    </div>`;
};

/* ---------- agents & runtimes ---------- */
const SETTINGS_FORMULAS = { setup: 'setup.constitution', discovery: 'discovery.research', spec: 'spec.guided', architecture: 'architecture.adr', plan: 'plan.pbi', build: 'build.feature', review: 'review.adversarial', release: 'release.compound' };
const SETTINGS_ADAPTERS = [
  { name: 'Claude Code', desc: 'Anthropic coding agent, runs in its own worktree', icon: 'code-xml', tone: 'purple' },
  { name: 'Codex CLI', desc: 'OpenAI coding agent, runs in its own worktree', icon: 'terminal', tone: 'dark' },
  { name: 'OpenHands', desc: 'Open-source software agent with a sandboxed runtime', icon: 'bot', tone: 'teal' },
  { name: 'Aider', desc: 'Git-native pair programmer for any model', icon: 'message-square', tone: 'green' },
  { name: 'Custom adapter', desc: 'Any CLI agent that implements the contract', icon: 'puzzle', tone: 'gray' },
];
const SETTINGS_CONTRACT = ['start task in worktree', 'stream events', 'return diff + summary', 'report usage'];

const settingsAgents = () => {
  const agentCards = AGENTS.map(a => `<div class="card">
      <div class="flex">${tile(a.icon, a.tone, 'lg')}<div class="grow"><b>${esc(a.name)}</b><div class="small muted">${esc(a.role)}</div></div></div>
      <div class="kv mt-s"><span>Runtime</span><span>${esc(a.runtime)}</span><span>Model</span><span>${esc(a.model)}</span><span>Family</span><span>${badge(a.family === 'cross' ? 'cross-family' : a.family, SETTINGS_FAMILY_TONE[a.family] || 'gray', false, 'sq')}</span></div>
    </div>`).join('');

  const adapters = SETTINGS_ADAPTERS.map(a => {
    const used = AGENTS.some(x => x.runtime === a.name);
    return `<div class="item" style="align-items:flex-start">${tile(a.icon, a.tone, 'lg')}<div class="grow">
        <div class="flex"><b>${esc(a.name)}</b><span class="ml">${used ? badge('Connected', 'green', true) : badge('Available', 'gray', true)}</span></div>
        <small>${esc(a.desc)}</small>
        <div class="chips mt-s" style="gap:6px">${SETTINGS_CONTRACT.map(c => `<span class="chip" style="padding:2px 8px;font-size:11px">${esc(c)}</span>`).join('')}</div>
      </div></div>`;
  }).join('');

  const formulas = STAGES.map(s => `<div>${tile(s.icon, s.tone, 'sm')}<span class="grow"><b>${esc(s.name)}</b> <span class="xs muted">${esc(s.asdlc.join(' · '))}</span></span><span class="mono xs">${esc(SETTINGS_FORMULAS[s.id] || '—')}</span></div>`).join('');

  return pageHead('Agents & Runtimes', 'Who does the work and where it runs. Roles are configuration; runtimes plug in through an adapter contract.')
    + `<h3 class="mb-s">Factory agents</h3><div class="grid g3">${agentCards}</div>`
    + `<div class="grid r-2 mt" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>${ic('plug')}Runtime adapters</h3></div>
        <p class="small muted mb">Each adapter must start a task in a worktree, stream events, return a diff with a summary, and report usage.</p>${adapters}</div>
      <div class="card"><div class="card-h"><h3>${ic('factory')}Gas City</h3><div class="r">${badge('Connected', 'green', true)}</div></div>
        <p class="small muted mb">Orchestration. Each stage runs one formula. Roles are configuration, so swapping a model never changes the process.</p>
        <div class="rows">${formulas}</div></div>
    </div>`;
};

/* ---------- integrations ---------- */
let SETTINGS_INTEGRATIONS = [
  { id: 'gascity', name: 'Gas City', desc: 'Orchestrates stages, formulas and roles', icon: 'factory', tone: 'orange', on: true, detail: `${Object.keys(SETTINGS_FORMULAS).length} formulas · ${AGENTS.length} roles` },
  { id: 'beads', name: 'Beads', desc: 'Work items stored in git', icon: 'boxes', tone: 'teal', on: true, detail: `.beads/ · ${PBIS.length} PBIs` },
  { id: 'litellm', name: 'LiteLLM', desc: 'Model gateway, routing and cost metering', icon: 'route', tone: 'blue', on: true, detail: 'http://localhost:4000' },
  { id: 'openrouter', name: 'OpenRouter', desc: 'One key for third-party and open models', icon: 'shuffle', tone: 'purple', on: ROUTES.some(r => r.via.includes('OpenRouter')), detail: `${ROUTES.filter(r => r.via.includes('OpenRouter')).length} aliases routed` },
  { id: 'github', name: 'GitHub', desc: 'Branch protection and required check', icon: 'github', tone: 'dark', on: true, detail: `${PROJECT.repo} · ${PROJECT.branch} · foundry/trace` },
  { id: 'semgrep', name: 'Semgrep CE', desc: 'Static analysis for code patterns', icon: 'scan-search', tone: 'green', on: true, detail: 'Review stage · required check' },
  { id: 'gitleaks', name: 'gitleaks', desc: 'Secret scanning on every commit', icon: 'key-round', tone: 'red', on: true, detail: 'Review stage · required check' },
  { id: 'osv', name: 'OSV-Scanner', desc: 'Dependency vulnerabilities', icon: 'package-search', tone: 'orange', on: true, detail: 'Review stage · required check' },
  { id: 'bmad', name: 'BMAD Method', desc: 'Spec and PRD templates', icon: 'book-open', tone: 'sky', on: true, detail: 'Templates · pinned version' },
  { id: 'asdlc', name: 'asdlc.io MCP', desc: 'Methodology reference for agents', icon: 'plug-zap', tone: 'pink', on: false, detail: 'https://asdlc.io/mcp' },
  { id: 'ollama', name: 'Ollama', desc: 'Local models', icon: 'laptop', tone: 'gray', on: ROUTES.some(r => r.via.includes('Ollama')), detail: (ROUTES.find(r => r.via.includes('Ollama')) || {}).use || 'Local' },
];

const settingsIntegrations = () => {
  const n = SETTINGS_INTEGRATIONS.filter(i => i.on).length;
  const cards = SETTINGS_INTEGRATIONS.map(i => `<div class="card">
      <div class="flex">${tile(i.icon, i.tone, 'lg')}<div class="grow"><b>${esc(i.name)}</b><div class="small muted">${esc(i.desc)}</div></div>
        <label class="switch" title="${i.on ? 'Disconnect' : 'Connect'}"><input type="checkbox" ${i.on ? 'checked' : ''} data-act="settingsToggleIntegration" data-id="${i.id}"><span></span></label></div>
      <div class="flex mt-s" style="gap:8px">${i.on ? badge('Connected', 'green', true) : badge('Off', 'gray', true)}<span class="xs muted mono ml" style="text-align:right">${esc(i.detail)}</span></div>
    </div>`).join('');
  return pageHead('Integrations', `${n} of ${SETTINGS_INTEGRATIONS.length} connected. Every integration is permission-scoped and its calls are logged.`)
    + `<div class="grid g3">${cards}</div>`
    + `<div class="callout t-teal mt">${ic('lock')}<div><b>Secrets stay in the vault</b>Integration keys are injected per run and never written to the repo or shown to agents.</div></div>`;
};

/* ---------- agent rules (Ponytail, Caveman) ---------- */
// ponytail: switch state is in memory for the mockup. Persist it in data.js when rules become policy.
const SETTINGS_RULES_OFF = {};
const settingsRuleOn = id => !SETTINGS_RULES_OFF[id];
/* `code` spans in rule text become mono spans; everything else is escaped */
const settingsRuleText = s => esc(s).replace(/`([^`]+)`/g, '<span class="mono">$1</span>');

const settingsRuleCard = r => {
  const on = settingsRuleOn(r.id);
  return `<div class="card" style="${on ? '' : 'opacity:.6'}">
      <div class="flex">${tile(r.icon, r.tone, 'lg')}<div class="grow"><b>${esc(r.name)}</b><div class="small muted">${esc(r.role)}</div></div>
        <label class="switch" title="${on ? 'Turn off' : 'Turn on'}"><input type="checkbox" ${on ? 'checked' : ''} data-act="settingsRuleToggle" data-id="${r.id}"><span></span></label></div>
      <p class="small mt-s" style="color:var(--text2)">${settingsRuleText(r.summary)}</p>
      <div class="small muted mt">Effects</div>
      ${pros(r.effects.map(settingsRuleText))}
      <div class="small muted mt">Applies to</div>
      <div class="chips mt-s" style="gap:6px">${r.applies.map(id => who(id)).join('')}</div>
      <div class="small muted mt">Delivery per runtime</div>
      <div class="kv mt-s">${r.delivery.map(([rt, how]) => `<span>${esc(rt)}</span><span>${esc(how)}</span>`).join('')}</div>
    </div>`;
};

const settingsRulesVoice = () => `<div class="card mt">
    <div class="card-h"><h3>${ic('messages-square')}Human vs agent text</h3><span class="card-sub">Same update, two audiences</span></div>
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">
      <div class="card soft">
        <div class="small muted mb-s">${ic('bot')}Agent ↔ agent · Caveman</div>
        <div class="mono small" style="line-height:1.6">PBI-102 rd2 F-31 fix ok. F-32 open tenant_id. next: mig 0008.</div>
        <p class="xs muted mt">Terse and cheap. Used in handoffs and logs.</p>
      </div>
      <div class="card soft">
        <div class="small muted mb-s">${ic('user')}Human summary · plain English</div>
        <div style="line-height:1.6">The sign-in fix for PBI-102 is in, and the state check (F-31) is fixed. One item is still open: the sessions table needs a tenant_id column (F-32). Next step: write migration 0008.</div>
        <p class="xs muted mt">Short sentences: what changed, what is open, what happens next.</p>
      </div>
    </div>
  </div>`;

const settingsRules = () => pageHead('Agent Rules', 'Packaged into the constitution and delivered to each runtime.')
  + `<div class="callout t-blue mb">${ic('scroll-text')}<div><b>Rules live in the constitution</b>So every runtime follows them. Plugins are just one delivery mechanism.</div></div>`
  + `<div class="grid g2">${AGENT_RULES.map(settingsRuleCard).join('')}</div>`
  + settingsRulesVoice();

ACT.settingsRuleToggle = el => {
  const r = AGENT_RULES.find(x => x.id === el.dataset.id);
  if (!r) return;
  SETTINGS_RULES_OFF[r.id] = !el.checked;
  logEvent('dhanush', el.checked ? 'rule.enabled' : 'rule.disabled', r.id, r.name);
  if (!el.checked && r.id === 'ponytail') toast('Diffs get larger — review time goes up', 'triangle-alert');
  else toast(`${r.name} ${el.checked ? 'on' : 'off'}`);
  refresh();
};

/* ---------- actions ---------- */
ACT.settingsToggleCheck = el => {
  const c = el.dataset.check;
  SETTINGS_POLICY[c] = el.checked;
  logEvent('dhanush', 'policy.change_proposed', el.dataset.stage, `${c}: ${el.checked ? 'enforced' : 'not enforced'}`);
  toast('Policy edit recorded — it ships as a change request');
  refresh();
};
ACT.settingsToggleIntegration = el => {
  const i = SETTINGS_INTEGRATIONS.find(x => x.id === el.dataset.id);
  if (!i) return;
  i.on = el.checked;
  logEvent('dhanush', i.on ? 'integration.connected' : 'integration.disconnected', i.name, i.detail);
  toast(`${i.name} ${i.on ? 'connected' : 'disconnected'}`, i.on ? 'circle-check' : 'circle-x');
  refresh();
};
ACT.settingsSaveBudget = el => {
  const [project, pbi] = $$('input', el.closest('.card')).map(x => x.value);
  logEvent('dhanush', 'budget.changed', PROJECT.id, `project ${project}, per-PBI ${pbi}`);
  toast('Budgets saved');
};

view('settings', {
  title: p => SETTINGS_TITLES[p] || 'SDLC Policy',
  icon: 'settings',
  nav: 'settings',
  render: p => {
    switch (p) {
      case 'rules': return settingsRules();
      case 'models': return settingsModels();
      case 'agents': return settingsAgents();
      case 'integrations': return settingsIntegrations();
      default: return settingsPolicy();
    }
  },
});
