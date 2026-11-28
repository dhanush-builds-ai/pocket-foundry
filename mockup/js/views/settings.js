/* Settings: factory configuration, AI runtimes, tools & integrations, team & billing */

const PROVIDERS = [
  { id: 'openrouter', name: 'OpenRouter', desc: 'Access 300+ models via one API', logo: '⇄', tone: 'dark', on: true },
  { id: 'anthropic', name: 'Anthropic', desc: 'Claude models', logo: 'A\\', tone: 'orange', on: true },
  { id: 'openai', name: 'OpenAI', desc: 'GPT, o-series models', logo: '◎', tone: 'dark', on: true },
  { id: 'google', name: 'Google', desc: 'Gemini models', logo: 'G', tone: 'blue', on: false },
  { id: 'azure', name: 'Azure OpenAI', desc: 'Enterprise OpenAI', logo: 'Az', tone: 'sky', on: false },
  { id: 'bedrock', name: 'AWS Bedrock', desc: 'Claude, Llama, etc.', logo: 'aws', tone: 'teal', on: false },
  { id: 'groq', name: 'Groq', desc: 'Fast inference', logo: 'g', tone: 'red', on: false },
  { id: 'together', name: 'Together AI', desc: 'Open models', logo: 'T', tone: 'dark', on: false },
  { id: 'ollama', name: 'Ollama (Self-hosted)', desc: 'Local models', logo: 'OL', tone: 'gray', on: false },
];
const plogo = (p, size = 34) => `<span class="logo-tile t-${p.tone}" style="width:${size}px;height:${size}px;background:var(--cb);color:var(--ct)">${p.logo}</span>`;
const CATALOG = [
  ['OpenRouter', '300+ models', 'openrouter', [['Claude 3.5 Sonnet', 'Best overall', 'green', '128K', '$3', '$15', 'rec'], ['Claude 3.5 Haiku', 'Fast & cheap', 'green', '200K', '$0.8', '$4', 'fast'], ['GPT-4o', 'Multimodal', 'gray', '128K', '$2.5', '$10', 'vision'], ['Qwen 2.5 Coder 32B', 'Open source', 'green', '128K', '$0.6', '$0.6', 'local'], ['DeepSeek R1', 'Reasoning', 'purple', '128K', '$0.7', '$2.8', 'reason'], ['Llama 3.3 70B', 'Open source', 'green', '128K', '$0.5', '$0.5', 'local']]],
  ['Anthropic', '3 models', 'anthropic', [['Claude 3.5 Sonnet', 'Best overall', 'green', '200K', '$3', '$15', 'rec'], ['Claude 3.5 Haiku', 'Fast & cheap', 'green', '200K', '$0.8', '$4', 'fast'], ['Claude 3 Opus', 'Deep reasoning', 'purple', '200K', '$15', '$75', 'reason']]],
  ['OpenAI', '6 models', 'openai', [['GPT-4o', 'Multimodal', 'purple', '128K', '$2.5', '$10', 'vision'], ['GPT-4o mini', 'Fast & cheap', 'green', '128K', '$0.15', '$0.6', 'fast'], ['o1-preview', 'Advanced reasoning', 'purple', '128K', '$15', '$60', 'reason']]],
  ['Google', '4 models', 'google', [['Gemini 1.5 Pro', 'Large context', 'blue', '1M', '$1.25', '$5', 'rec'], ['Gemini 1.5 Flash', 'Fast & cheap', 'green', '1M', '$0.075', '$0.3', 'fast'], ['Gemini 1.5 Pro Vision', 'Multimodal', 'purple', '1M', '$1.25', '$5', 'vision']]],
];
const CAT_KEYS = [null, 'rec', 'reason', 'fast', 'vision', 'local'];
let cfgRole = 'steward', catKey = null, catQ = '';
const modelCard = (m, prov) => {
  const role = ROLES.find(r => r.id === cfgRole), sel = role.model === m[0];
  const p = PROVIDERS.find(x => x.id === prov);
  return `<button class="selcard ${sel ? 'sel' : ''}" data-act="pickModel" data-m="${m[0]}" style="padding:10px 12px">
    <span class="tick">${ic('check')}</span>
    <div class="flex" style="gap:8px">${plogo(p, 26)}<b class="small" style="padding-right:18px">${m[0]}</b></div>
    <div class="mt-s">${badge(m[1], m[2], false, 'sq')}</div>
    <div class="xs muted mt-s">${m[3]} context</div><div class="xs" style="color:var(--text2)">${m[4]} / 1M in<br>${m[5]} / 1M out</div>
  </button>`;
};
const catalogHtml = () => CATALOG.map(([prov, count, id, models]) => {
  const list = models.filter(m => (!catKey || m[6] === catKey) && m[0].toLowerCase().includes(catQ));
  if (!list.length) return '';
  const p = PROVIDERS.find(x => x.id === id);
  return `<div class="flex small mb-s mt">${plogo(p, 18)}<b>${prov}</b><span class="muted">(${count})</span>${p.on ? '' : `<span class="ml">${badge('Not connected', 'gray')}</span>`}</div>
    <div class="grid" style="gap:10px;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));${p.on ? '' : 'opacity:.6'}">${list.map(m => modelCard(m, id)).join('')}</div>
    ${id === 'openrouter' && !catKey && !catQ ? `<div style="text-align:center" class="mt-s"><a class="small" data-toast="Showing 300+ models in the full catalog">View all 300+ models ${ic('arrow-right')}</a></div>` : ''}`;
}).join('<div class="sep"></div>') || `<div class="empty">${ic('search-x')}No models match</div>`;
const refreshCatalog = () => { $('#catalog').innerHTML = catalogHtml(); icons(); };
ACT.catTab = (b, i) => { catKey = CAT_KEYS[i]; refreshCatalog(); };
ACT.pickModel = el => {
  const role = ROLES.find(r => r.id === cfgRole);
  role.model = el.dataset.m;
  refreshCatalog(); $('#roleCfg').innerHTML = roleList(); icons();
  toast(`${role.name} now uses ${role.model}`);
};
const providerList = () => PROVIDERS.map((p, i) => `
  <div class="item ${i === 0 ? 'sel' : ''}" style="align-items:flex-start" data-pick="prov">${plogo(p)}<div class="grow"><b>${p.name}</b><small>${p.desc}</small>
    <div class="mt-s">${p.on ? badge('Connected', 'green', true) : `<button class="btn soft sm" data-act="connectProv" data-id="${p.id}">${ic('plug')}Connect</button>`}</div></div></div>`).join('');
ACT.connectProv = el => {
  const p = PROVIDERS.find(x => x.id === el.dataset.id);
  openDrawer(`
    <div class="drawer-h">${plogo(p)}<div><h3>Connect ${p.name}</h3><small class="muted">${p.desc}</small></div><button class="iconbtn ml" data-act="closeAll" aria-label="Close">${ic('x')}</button></div>
    <div class="drawer-b">
      <div class="field"><label>API key</label><input class="input mono" type="password" placeholder="Paste your ${p.name} API key" autocomplete="off"></div>
      <div class="field"><label>Region</label><select class="input"><option>EU (Frankfurt)</option><option>US East</option></select></div>
      <div class="field"><label>Spend limit <em>(per month)</em></label><input class="input" value="$50"></div>
      <div class="callout t-blue">${ic('lock')}<div><b>Stored encrypted</b>Keys are kept in your workspace vault and never shown to agents.</div></div>
    </div>
    <div class="drawer-f flex"><button class="btn" data-toast="Connection OK — 14 models available">Test connection</button><button class="btn primary ml" data-act="saveProv" data-id="${p.id}">Connect</button></div>`);
};
ACT.saveProv = el => { PROVIDERS.find(x => x.id === el.dataset.id).on = true; closeAll(); toast('Provider connected'); render(ROUTE); };

const roleList = () => ROLES.map(r => r.id === cfgRole ? `
  <div class="card soft" style="padding:14px;margin-bottom:10px;border-color:#cfe0ff;background:#fafcff">
    <div class="flex">${tile(r.icon, r.tone, 'solid')}<div class="grow"><b>${r.name}</b><div class="xs muted">${r.desc}</div></div></div>
    <select class="input sm mt-s" data-act="noop" onchange="ROLES.find(x=>x.id==='${r.id}').model=this.value;refreshCatalog()">${MODELS.map(m => `<option ${m === r.model ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
    <details open style="margin-top:10px"><summary class="small" style="color:var(--blue);cursor:pointer;text-align:right">Advanced settings</summary>
      <div class="field mt"><label>Temperature <span class="ml input" style="width:auto;padding:2px 10px" id="tv">0.3</span></label><small class="muted xs">Lower for consistent output</small><input type="range" min="0" max="1" step="0.1" value="0.3" oninput="$('#tv').textContent=this.value"></div>
      <div class="field"><label>Max Tokens <span class="ml input" style="width:auto;padding:2px 10px" id="mt">8,192</span></label><small class="muted xs">Limit response length</small><input type="range" min="1024" max="16384" step="1024" value="8192" oninput="$('#mt').textContent=(+this.value).toLocaleString()"></div>
      <div class="field"><label>System Prompt</label><textarea class="input" style="min-height:64px">You are a ${r.name.toLowerCase()}. Help clarify requirements, suggest features, and make product trade-offs...</textarea></div>
      <div class="field"><label>Tools</label><div class="grid g2" style="gap:8px">
        <label class="check">${ic('globe')}Web Search <label class="switch ml"><input type="checkbox" checked><span></span></label></label>
        <label class="check"><input type="checkbox" checked>${ic('github')}GitHub</label><label class="check"><input type="checkbox">${ic('file-text')}Docs</label>
        <label class="check"><input type="checkbox">${ic('square-kanban')}Linear</label><button class="btn soft sm" data-go="settings/tools">${ic('plus')}Add Tool</button></div></div>
      <div class="field"><label>Permissions</label><div class="grid g2" style="gap:8px">${[['Read codebase', 1], ['Make commits', 0], ['Create files', 0], ['Create PRs', 0]].map(([p, c]) => `<label class="check"><input type="checkbox" ${c ? 'checked' : ''}>${p}</label>`).join('')}</div></div>
      <div style="text-align:right"><button class="btn soft sm" data-toast="${r.name} settings saved">Save</button></div>
    </details>
  </div>` : `
  <button class="item" data-act="cfgRole" data-id="${r.id}">${tile(r.icon, r.tone, 'solid')}<div class="grow"><b>${r.name}</b><small>${r.desc}</small></div><span class="input sm" style="width:auto;padding:5px 10px">${r.model} ${ic('chevron-down')}</span></button>`).join('');
ACT.cfgRole = el => { cfgRole = el.dataset.id; $('#roleCfg').innerHTML = roleList(); refreshCatalog(); icons(); };
ACT.noop = () => {};

const donut = list => {
  let acc = 0;
  const stops = list.map(([, p, c]) => `${c} ${acc}% ${(acc += p)}%`).join(',');
  return `<div class="donut" style="background:conic-gradient(${stops})"></div>`;
};
const COST_SPLIT = () => [['Product Steward', 28, '#f59e0b', 13.61], ['Researcher', 18, '#1f6bff', 8.75], ['Architect', 22, '#16a34a', 10.69], ['Builder', 20, '#7c3aed', 9.72], ['Others', 12, '#cbd5e1', 5.83]];
const testPreview = () => `
  <div class="msg me" style="margin-bottom:12px"><div class="bubble" style="max-width:100%">Design a simple database schema for a travel booking platform.</div></div>
  <div class="msg">${tile('bot', 'orange', 'sm round')}<div class="grow" style="min-width:0"><div class="bubble">Here's a simple database schema for a travel booking platform:</div>
  <div class="term mt-s" style="font-size:10.5px;position:relative"><button class="btn sm" style="position:absolute;right:8px;top:8px;background:#1e293b;color:#cbd5e1;border-color:#334155" data-toast="Copied SQL">${ic('copy')}Copy</button><div class="t">sql</div>
<div class="t">-- Users table</div><div><span class="inf">CREATE TABLE</span> users (</div><div>  id UUID PRIMARY KEY,</div><div>  email VARCHAR(255) UNIQUE,</div><div>  created_at TIMESTAMP DEFAULT NOW()</div><div>);</div><div> </div><div class="t">-- Bookings table</div><div><span class="inf">CREATE TABLE</span> bookings (</div><div>  id UUID PRIMARY KEY,</div><div>  user_id UUID REFERENCES users(id),</div><div>  trip_id UUID REFERENCES trips(id),</div><div>  status VARCHAR(50),</div><div>  total_amount DECIMAL(10,2)</div><div>);</div></div></div></div>
  <div class="flex xs muted mt">${ic('timer')}1.2s ${ic('hash')}1,240 tokens ${ic('coins')}~$0.004<button class="btn soft sm ml" data-act="runAgain">Run Again</button></div>`;
ACT.runAgain = el => { el.disabled = true; el.innerHTML = ic('loader-circle') + 'Running'; icons(); setTimeout(() => { el.disabled = false; el.textContent = 'Run Again'; toast(`Test completed with ${ROLES.find(r => r.id === cfgRole).model} in 1.1s`); }, 1200); };

const factoryConfig = () => `
  <div class="page-head">
    <div><h1>Factory Configuration</h1><p class="sub">Configure your AI coding environment, models, agents, and policies. These settings apply to all projects in this workspace.</p></div>
    <div class="actions"><label class="input" style="width:auto;padding:6px 12px"><small class="muted xs" style="display:block">Factory Template</small><select style="border:0;outline:0;font-weight:600;background:none;cursor:pointer"><option>Standard (Recommended)</option><option>Fast</option><option>Research Heavy</option><option>Custom</option></select></label><button class="btn icon" aria-label="More">${ic('ellipsis')}</button><button class="btn primary lg" data-toast="Factory configuration saved">${ic('save')}Save Changes</button></div>
  </div>
  ${tabs(['Model Providers', 'Agent Roles', 'Runtime Environments', 'Tools & Integrations', 'Workflows', 'Policies', 'Costs'], { group: 'fc' })}
  ${pane('fc', 0, `
    <div class="grid mt fc-grid">
      <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>Providers</h3></div><p class="small muted mb">Connect one or more model providers. You can route models per agent or task.</p>${providerList()}
        <button class="btn block mt" style="flex-direction:column;gap:2px;border-style:dashed" data-toast="Add any OpenAI-compatible endpoint"><span class="flex" style="gap:6px;color:var(--blue)">${ic('plus')}Add Custom Provider</span><span class="xs muted" style="font-weight:400">Configure any OpenAI-compatible endpoint</span></button></div>
      <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>Model Catalog & Selection</h3></div><p class="small muted mb">Browse and select models from your connected providers. Click a model to assign it to <b id="assignTo">the selected agent role</b>.</p>
        ${tabs(['All Models', 'Recommended', 'Reasoning', 'Fast & Cheap', 'Vision', 'Local'], { on: 'catTab' })}
        <div class="flex mt"><input class="input" placeholder="Search models (e.g. claude, gpt, qwen, llama...)" oninput="catQ=this.value.toLowerCase();refreshCatalog()"><button class="btn" data-toast="Filter by context, price, latency">${ic('sliders-horizontal')}Filters</button></div>
        <div id="catalog">${catalogHtml()}</div></div>
      <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>Agent Configuration</h3><div class="r"><button class="btn soft sm" data-toast="Reset all roles to the Standard template">Reset to template ${ic('chevron-down')}</button></div></div><p class="small muted mb">Assign models and configure settings for each agent role.</p><div id="roleCfg">${roleList()}</div></div>
      <div class="fc-side">
        <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>Test & Cost Preview</h3></div><p class="small muted mb">Estimate cost and test model output before saving.</p>
          ${tabs(['Quick Test', 'Cost Estimate'], { group: 'tcp' })}
          ${pane('tcp', 0, `<div class="mt">${testPreview()}</div>`)}
          ${pane('tcp', 1, `<div class="kv mt">${ROLES.map(r => `<span>${r.name}</span><span>$${r.cost.toFixed(2)}</span>`).join('')}</div>`)}</div>
        <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>Monthly Cost Projection</h3><div class="r"><select class="input sm" style="width:auto"><option>Medium Usage</option><option>Low Usage</option><option>High Usage</option></select></div></div><p class="small muted mb">Based on your current configuration and usage.</p>
          <div class="flex" style="gap:16px">${donut(COST_SPLIT())}<div class="grow"><div class="b" style="font-size:22px;letter-spacing:-.5px">$48.60 <span class="small muted" style="font-weight:400">/ month</span></div>
          <div class="legend">${COST_SPLIT().map(([n, p, c, v]) => `<div><i style="background:${c}"></i><span class="grow">${n}</span><span class="muted">${p}%</span><b style="width:52px;text-align:right">$${v}</b></div>`).join('')}</div></div></div></div>
        <div class="callout t-green" style="flex-direction:column;gap:6px"><div class="flex"><b style="margin:0">${ic('lightbulb')} Cost Optimization Tips</b><button class="btn sm ml" data-act="applyTips" style="color:var(--green)">Apply</button></div>
          ${['Use cheaper models for simple tasks', 'Route complex reasoning tasks to premium models only', 'Enable caching for repeated context', 'Set token limits per agent to control costs'].map((t, i) => `<div class="flex small" style="gap:6px">${ic('check')}<span ${i === 0 ? 'style="text-decoration:line-through;opacity:.6"' : ''}>${t}</span></div>`).join('')}</div>
      </div>
    </div>`)}
  ${pane('fc', 1, `
    <div class="card flush mt"><div class="flex" style="padding:14px 16px"><div><h3>Factory Agents</h3><div class="small muted">Configure how each agent behaves. These agents work together in the workflow.</div></div><button class="btn soft sm ml" data-toast="Agents reset to defaults">${ic('rotate-ccw')}Reset to defaults</button></div>
    <div class="tscroll"><table class="table"><thead><tr><th>Agent</th><th>Model</th><th>Tools</th><th>Human Approval</th></tr></thead><tbody>${ROLES.map(r => `<tr><td><div class="flex">${tile(r.icon, r.tone, 'solid')}<div><b>${r.name}</b><div class="xs muted">${r.desc}</div></div></div></td><td><select class="input sm" style="width:auto">${MODELS.map(m => `<option ${m === r.model ? 'selected' : ''}>${m}</option>`).join('')}</select></td><td><div class="flex m2" style="gap:12px">${r.tools.map(t => ic(t)).join('')}</div></td><td><label class="switch"><input type="checkbox" ${r.approval ? 'checked' : ''} onchange="toast('${r.name}: human approval '+(this.checked?'on':'off'))"><span></span></label></td></tr>`).join('')}</tbody></table></div></div>`)}
  ${pane('fc', 2, `<div class="grid g3 mt">${[['Cloud Sandbox', 'Managed Firecracker microVMs', 'cloud', 'blue', true, ['4 vCPU · 8 GB', 'Isolated per run', 'Auto-scales to 10']], ['Self-hosted Runner', 'Run agents in your VPC', 'server', 'purple', false, ['Bring your own compute', 'Private network access', 'Docker or k8s']], ['Local (Docker)', 'Run on your machine', 'laptop', 'green', false, ['Great for experiments', 'No cloud cost', 'Single runner']]].map(([n, d, i, t, on, f]) => `<button class="selcard ${on ? 'sel' : ''}" data-pick="rt"><span class="tick">${ic('check')}</span>${tile(i, t)}<b class="mt-s" style="display:block">${n}</b><div class="small muted">${d}</div>${pros(f)}</button>`).join('')}</div>`)}
  ${pane('fc', 3, `<div class="empty card mt">${ic('plug')}<b>Manage integrations</b><button class="btn primary mt-s" data-go="settings/tools">Open Tools & Integrations</button></div>`)}
  ${pane('fc', 4, `<div class="card mt"><div class="card-h"><h3>Workflow stages & gates</h3></div><div class="rows">${LIFECYCLE.map(([l], i) => `<div><span class="pill-n">${i + 1}</span><b class="grow">${l}</b><span class="small muted">Human approval</span><label class="switch"><input type="checkbox" ${[0, 1, 5].includes(i) ? 'checked' : ''}><span></span></label><span class="small muted">Auto-iterate</span><label class="switch"><input type="checkbox" ${i > 2 && i < 5 ? 'checked' : ''}><span></span></label></div>`).join('')}</div></div>`)}
  ${pane('fc', 5, `<div class="card mt"><div class="rows">${[['Require human approval to merge to main', true], ['Block deploys when critical vulnerabilities exist', true], ['Allow agents to install new dependencies', false], ['Allow agents to access production data', false], ['Redact secrets from agent context', true], ['Retain run logs for 90 days', true]].map(([p, on]) => `<div><span class="grow">${p}</span><label class="switch"><input type="checkbox" ${on ? 'checked' : ''}><span></span></label></div>`).join('')}</div></div>`)}
  ${pane('fc', 6, `<div class="grid g2 mt"><div class="card"><div class="field"><label>Monthly budget <span class="ml b" id="bud">$100</span></label><input type="range" min="20" max="500" step="10" value="100" oninput="$('#bud').textContent='$'+this.value"></div><div class="field"><label>Per-run limit</label><input class="input" value="$5.00"></div><label class="check"><input type="checkbox" checked>Pause runs and notify me when 80% of budget is used</label></div><div class="card"><div class="card-h"><h3>Per-agent token caps</h3></div><div class="rows">${ROLES.map(r => `<div>${tile(r.icon, r.tone, 'sm')}<span class="grow">${r.name}</span><input class="input" style="width:110px;padding:5px 8px" value="${(r.share * 50000).toLocaleString()}"></div>`).join('')}</div></div></div>`)}`;
ACT.applyTips = () => toast('Applied: caching on, token limits set, Haiku for simple tasks — est. $39.20/mo', 'sparkles');

/* AI runtimes presets */
const PRESETS = {
  balanced: { cost: '$48 – $72', split: [18, 22, 14, 14, 12, 10], m: ['Claude 3.5 Sonnet', 'Gemini 1.5 Pro', 'Claude 3.5 Sonnet', 'GPT-4o / Claude 3.5 Haiku', 'Claude 3.5 Haiku', 'Claude 3.5 Haiku', 'Claude 3.5 Sonnet'] },
  fast: { cost: '$18 – $30', split: [10, 14, 20, 20, 16, 10], m: ['Claude 3.5 Haiku', 'Gemini 1.5 Flash', 'Claude 3.5 Haiku', 'GPT-4o mini', 'Gemini 1.5 Flash', 'Claude 3.5 Haiku', 'GPT-4o mini'] },
  quality: { cost: '$120 – $180', split: [24, 18, 20, 16, 10, 8], m: ['Claude 3 Opus', 'Gemini 1.5 Pro', 'o1-preview', 'Claude 3.5 Sonnet', 'Claude 3.5 Sonnet', 'Claude 3.5 Sonnet', 'Claude 3 Opus'] },
  custom: { cost: '$40 – $90', split: [16, 16, 16, 16, 16, 16], m: null },
};
let preset = 'balanced';
const runtimeAssign = () => ROLES.map((r, i) => `<div class="item">${tile(r.icon, r.tone)}<div class="grow"><b>${r.name}</b><small>${r.desc}</small></div><b class="small nowrap">${PRESETS[preset].m ? PRESETS[preset].m[i] : r.model}</b></div>`).join('');
const costBar = () => `<div class="stackbar" style="height:10px">${PRESETS[preset].split.map((w, i) => `<i class="t-${['orange', 'blue', 'green', 'purple', 'pink', 'purple'][i]}" style="width:${w}%;${i === 5 ? 'opacity:.4' : ''}"></i>`).join('')}<i style="flex:1;background:#eef0f4"></i></div>`;
ACT.preset = el => { preset = el.dataset.k; $('#rtAssign').innerHTML = runtimeAssign(); $('#rtCost').textContent = PRESETS[preset].cost; $('#rtBar').innerHTML = costBar(); icons(); };
const runtimes = () => `
  <div class="page-head"><div><h1 style="font-size:28px">Choose AI Runtimes</h1><p class="sub" style="font-size:14px">Connect your model providers and choose a preset. PocketFoundry automatically assigns the best models to each agent role.</p></div><div class="actions"><button class="btn" data-toast="Opening docs: AI runtimes">${ic('book-open')}Learn more</button></div></div>
  <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 440px;align-items:start">
    <div>
      <h2>1. Choose a Preset</h2><p class="sub mb">Start with a recommended setup. You can change models later.</p>
      <div class="grid g4">${[['balanced', 'Balanced', 'Best for most projects', 'zap', 'orange', ['High quality results', 'Good speed', 'Optimized cost']], ['fast', 'Fast & Affordable', 'For quick iterations', 'rocket', 'red', ['Lower cost models', 'Faster responses', 'Good for small projects']], ['quality', 'High Quality', 'For complex projects', 'gem', 'purple', ['Stronger models', 'Better reasoning', 'Higher cost']], ['custom', 'Custom', 'Manually choose models', 'settings', 'gray', null]].map(([k, n, d, i, t, f]) => `
        <button class="selcard ${k === preset ? 'sel' : ''}" data-pick="preset" data-act="preset" data-k="${k}" style="padding:16px"><span class="tick">${ic('check')}</span><div class="flex top-a"><span class="t-${t}" style="color:var(--c)">${ic(i, 'big-ic')}</span><div><b>${n}</b><div class="xs muted">${d}</div></div></div>${f ? pros(f) : '<p class="small muted" style="text-align:center;margin-top:22px">Pick different models for each role</p>'}</button>`).join('')}</div>
      <h2 class="mt" style="margin-top:28px">2. Connect Model Providers</h2><p class="sub mb">Add the providers you want to use. You can connect multiple. PocketFoundry handles the rest.</p>
      <div class="grid g3">${PROVIDERS.slice(0, 6).map(p => `<div class="selcard ${p.on ? 'sel' : ''}" style="padding:16px"><span class="tick">${ic('check')}</span><div class="flex top-a">${plogo(p, 42)}<div><b style="font-size:14px">${p.name}</b><div class="small muted">${p.desc}</div><div class="mt-s">${p.on ? badge('Connected', 'green', true) : badge('Not connected', 'gray', true)}</div><button class="btn soft sm mt-s" ${p.on ? `data-toast="Manage ${p.name}: keys, limits, routing"` : `data-act="connectProv" data-id="${p.id}"`}>${p.on ? 'Manage' : 'Connect'}</button></div></div></div>`).join('')}</div>
      <details class="card mt" style="padding:0"><summary class="flex" style="padding:16px;cursor:pointer;list-style:none">${tile('settings', 'gray')}<div class="grow"><b>Advanced Settings (Optional)</b><div class="small muted">Set monthly budget, fallback models, or region.</div></div>${ic('chevron-down')}</summary>
        <div class="grid g3" style="padding:0 16px 16px"><div class="field"><label>Monthly budget</label><input class="input" value="$100"></div><div class="field"><label>Fallback model</label><select class="input">${MODELS.map(m => `<option ${m === 'Claude 3.5 Haiku' ? 'selected' : ''}>${m}</option>`).join('')}</select></div><div class="field"><label>Region</label><select class="input"><option>EU (Frankfurt)</option><option>US East</option><option>Asia (Mumbai)</option></select></div></div></details>
    </div>
    <div class="col">
      <div class="card"><div class="card-h" style="margin-bottom:4px"><h3>How Agents Will Use These Models</h3></div><p class="small muted mb">PocketFoundry automatically assigns the best model for each role based on your preset and connected providers.</p>
        <div id="rtAssign">${runtimeAssign()}</div>
        <div class="callout t-blue mt">${ic('info')}<div><b>No prompt engineering needed.</b>Each agent uses an optimized, battle-tested system prompt. You only choose the models.</div></div></div>
      <div class="card"><div class="card-h"><h3>${ic('calculator')}Cost Estimate</h3><div class="r"><select class="input sm" style="width:auto"><option>Monthly</option><option>Per run</option></select></div></div>
        <div style="font-size:28px;font-weight:700;letter-spacing:-.8px"><span id="rtCost">${PRESETS[preset].cost}</span> <span class="muted" style="font-size:14px;font-weight:400">/ month</span></div>
        <p class="small muted mb">Based on your preset and average usage.</p><div id="rtBar">${costBar()}</div>
        <div class="flex small muted mt">${ic('lightbulb')}You can set a monthly budget limit to control costs.</div>
        <button class="btn primary lg block mt" data-toast="Runtime configuration saved">Save Configuration ${ic('arrow-right')}</button></div>
    </div>
  </div>`;

/* tools & integrations */
const TOOLS = [
  ['GitHub', 'Repos, PRs, issues and CI status', 'github', 'dark', true, 'Source'], ['GitLab', 'Repos, merge requests', 'gitlab', 'orange', false, 'Source'], ['Bitbucket', 'Repos and pipelines', 'git-fork', 'blue', false, 'Source'],
  ['Linear', 'Sync tasks and cycles', 'square-kanban', 'purple', true, 'Planning'], ['Jira', 'Issues and sprints', 'trello', 'blue', false, 'Planning'], ['Notion', 'Specs and docs', 'notebook', 'dark', false, 'Planning'],
  ['Slack', 'Decisions and alerts in channels', 'slack', 'pink', true, 'Communication'], ['Email', 'Digest and approvals', 'mail', 'sky', true, 'Communication'],
  ['Vercel', 'Preview deployments', 'triangle', 'dark', true, 'Deploy'], ['AWS', 'ECS, S3, RDS', 'cloud', 'orange', false, 'Deploy'], ['Docker Hub', 'Container registry', 'container', 'blue', false, 'Deploy'],
  ['Sentry', 'Errors feed back into runs', 'bug', 'purple', false, 'Observability'], ['Datadog', 'Metrics & traces', 'activity', 'purple', false, 'Observability'], ['Figma', 'Design files for UI agents', 'figma', 'pink', false, 'Design'],
];
const tools = () => `
  ${pageHead('Tools & Integrations', 'Give agents access to the tools your team already uses. Every tool call is logged and permission-scoped.', `<button class="btn primary" data-toast="Add an MCP server by URL">${ic('plus')}Add MCP Server</button>`)}
  ${['Source', 'Planning', 'Communication', 'Deploy', 'Observability', 'Design'].map(g => `<h3 class="mb-s mt">${g}</h3><div class="grid g3">${TOOLS.filter(t => t[5] === g).map(([n, d, i, t, on]) => `<div class="card flex">${tile(i, t, 'lg')}<div class="grow"><b>${n}</b><div class="small muted">${d}</div></div><label class="switch"><input type="checkbox" ${on ? 'checked' : ''} onchange="toast('${n} '+(this.checked?'connected':'disconnected'))"><span></span></label></div>`).join('')}</div>`).join('')}
  <div class="callout t-purple mt">${ic('plug-zap')}<div><b>MCP servers</b>Connect any Model Context Protocol server to expose custom tools to agents — e.g. your internal booking API sandbox.</div></div>`;

/* team & billing */
const billing = () => `
  ${pageHead('Team & Billing', 'Manage members, plan and usage.', `<button class="btn primary" data-act="invite">${ic('user-plus')}Invite Member</button>`)}
  <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 340px;align-items:start">
    <div class="col">
      <div class="card flush"><div class="card-h" style="padding:14px 16px 0"><h3>Members</h3></div><div class="tscroll"><table class="table"><thead><tr><th>Name</th><th>Role</th><th>Last active</th><th></th></tr></thead><tbody id="members">${[['Dhanush', 'coder.dhanush@gmail.com', 'Owner', 'now'], ['Priya Nair', 'priya@travel-saas.app', 'Admin', '2h ago'], ['Marco Rossi', 'marco@travel-saas.app', 'Reviewer', 'yesterday']].map(memberRow).join('')}</tbody></table></div></div>
      <div class="card"><div class="card-h"><h3>Usage this month</h3></div>${[['Agent hours', 64, 200, 'blue'], ['Tokens', 18.4, 50, 'purple', 'M'], ['Storage', 42, 100, 'green', ' GB'], ['Runs', 37, 100, 'orange']].map(([l, v, m, t, u = '']) => `<div class="mb"><div class="flex small mb-s"><span>${l}</span><span class="ml b">${v}${u} / ${m}${u}</span></div>${bar(v / m * 100, t, '', 'thin')}</div>`).join('')}</div>
    </div>
    <div class="col">
      <div class="card" style="background:linear-gradient(135deg,#1f6bff,#7c3aed);color:#fff;border:0"><small style="opacity:.8">Current plan</small><div style="font-size:24px;font-weight:700">Pro</div><div style="opacity:.9">$49 / month · renews Oct 30</div><button class="btn mt" style="background:#fff;color:var(--blue)" data-toast="Plan options">Change plan</button></div>
      <div class="card"><div class="card-h"><h3>Invoices</h3></div><div class="rows">${['Sep 2026 · $49.00', 'Aug 2026 · $49.00', 'Jul 2026 · $29.00'].map(x => `<div>${ic('receipt', 'm2')}<span class="grow">${x}</span><a class="small" data-toast="Invoice PDF downloaded">PDF</a></div>`).join('')}</div></div>
    </div>
  </div>`;
function memberRow([n, e, r, a]) { return `<tr><td><div class="flex">${avatar(esc(n[0]), 'blue', 'sm')}<div><b>${esc(n)}</b><div class="xs muted">${esc(e)}</div></div></div></td><td><select class="input sm" style="width:auto">${['Owner', 'Admin', 'Reviewer', 'Viewer'].map(x => `<option ${x === r ? 'selected' : ''}>${x}</option>`).join('')}</select></td><td class="muted">${a}</td><td></td></tr>`; }
ACT.invite = () => {
  const e = prompt('Email address to invite');
  if (!e) return;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return toast('That doesn\'t look like an email address', 'circle-alert');
  $('#members').insertAdjacentHTML('beforeend', memberRow([e.split('@')[0], e, 'Viewer', 'invited']));
  toast(`Invitation sent to ${e}`, 'mail');
};

view('settings', {
  title: p => ({ runtimes: 'AI Runtimes', tools: 'Tools & Integrations', billing: 'Team & Billing' }[p] || 'Settings'), icon: 'settings',
  render: p => ({ runtimes, tools, billing }[p] || factoryConfig)(),
});
