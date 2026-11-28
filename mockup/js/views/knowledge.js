/* Knowledge screens: artifacts, traceability timeline, design system */

/* ---------- Artifacts ---------- */
const ARTIFACTS = [
  ['High Level Architecture', 'Diagram', 'v0.3', 'Architecture', 'network', 'blue', '2h ago'], ['Product Specification', 'Document', 'v0.2', 'Specs', 'file-text', 'purple', '2h ago'],
  ['API Documentation', 'OpenAPI', 'v0.1', 'Code', 'braces', 'orange', '30 min ago'], ['Data Model', 'Diagram', 'v0.1', 'Architecture', 'table', 'green', '30 min ago'],
  ['Tech Stack Summary', 'Document', 'v0.2', 'Architecture', 'layers', 'sky', '2h ago'], ['Decision Log', 'Document', 'v0.1', 'Design Docs', 'git-pull-request-arrow', 'orange', '2h ago'],
  ['Test Plan', 'Document', 'v0.1', 'Tests', 'flask-conical', 'pink', '30 min ago'], ['README', 'Markdown', 'v0.1', 'Code', 'book-open', 'gray', '30 min ago'],
  ['Market Research Summary', 'Report', 'v1.0', 'Specs', 'chart-column', 'purple', '1d ago'], ['Security Scan Report', 'Report', 'v0.4', 'Tests', 'shield-check', 'teal', '10 min ago'],
  ['UX Wireframes', 'Design', 'v0.2', 'Design Docs', 'pen-tool', 'blue', '1d ago'], ['Release Notes v0.3.2', 'Markdown', 'v1.0', 'Code', 'rocket', 'green', '2h ago'],
];
const ART_CATS = ['All', 'Architecture', 'Specs', 'Code', 'Tests', 'Design Docs'];
const artGrid = (cat, q = '') => ARTIFACTS.filter(a => (cat === 'All' || a[3] === cat) && a[0].toLowerCase().includes(q.toLowerCase())).map(([t, k, v, , i, tone, u]) => `
  <button class="card" style="text-align:left" data-act="openDoc" data-doc="${t}">
    <div class="flex top-a">${tile(i, tone, 'lg')}<div class="grow"><b>${t}</b><div class="small muted">${k} · ${v}</div></div></div>
    <div class="flex xs muted mt">Updated ${u}<span class="ml" style="color:var(--blue)">${ic('external-link')}</span></div>
  </button>`).join('') || `<div class="empty" style="grid-column:1/-1">${ic('search-x')}No artifacts match</div>`;
let artCat = 'All';
ACT.artCat = b => { artCat = b.textContent.trim(); $('#artGrid').innerHTML = artGrid(artCat, $('#artQ').value); icons(); };
view('artifacts', {
  title: 'Artifacts', icon: 'folder-open',
  render: () => `
    ${pageHead('Project Artifacts', 'All generated artifacts, documentation, and deliverables in one place. Every artifact is versioned and traceable.', `<button class="btn primary" data-toast="Upload or link an artifact">${ic('plus')}Add Artifact</button>`)}
    <div class="flex mb" style="flex-wrap:wrap">${tabs(ART_CATS, { on: 'artCat', style: 'flex:1' })}<input class="input" id="artQ" placeholder="Search artifacts..." style="width:220px" oninput="document.getElementById('artGrid').innerHTML=artGrid(artCat,this.value);lucide.createIcons()"></div>
    <div class="grid g4" id="artGrid">${artGrid('All')}</div>`,
  mount: () => (artCat = 'All'),
});

/* ---------- Traceability & Timeline ---------- */
const EVENTS = [
  ['Sep 23, 10:12 AM', 'Product spec approved', 'Initial PRD and scope finalized', 'Human', 'Dhanush', 'decision', 'file-check'],
  ['Sep 23, 11:04 AM', 'Architecture decision', 'Chose Next.js + FastAPI + PostgreSQL', 'AI + Human', 'AI', 'decision', 'network'],
  ['Sep 23, 02:21 PM', 'Code implemented', 'Add search endpoint', 'Agent', 'code-agent', 'code', 'code-xml'],
  ['Sep 23, 04:12 PM', 'Tests passed', '36/39 tests passed', 'Agent', 'test-agent', 'test', 'flask-conical'],
  ['Sep 23, 05:30 PM', 'Deployed to staging', 'v0.3.2', 'Agent', 'deploy-agent', 'deploy', 'rocket'],
  ['Sep 23, 05:42 PM', 'Human approval', 'Reviewed staging deployment', 'Human', 'Dhanush', 'decision', 'user-check'],
  ['Sep 23, 05:45 PM', 'Deployed to production', 'v0.3.2', 'Agent', 'deploy-agent', 'deploy', 'rocket'],
];
const EV_TONE = { decision: 'orange', code: 'purple', test: 'pink', deploy: 'green' };
const ACTOR_TONE = { Human: 'orange', Agent: 'blue', 'AI + Human': 'purple' };
const evList = (f, sel = 2) => EVENTS.map((e, i) => [e, i]).filter(([e]) => !f || e[5] === f).map(([[d, t, s, a, who, k, icn], i]) => `
  <li class="t-${EV_TONE[k]}"><span class="dot ${i <= 2 ? 'fill' : ''}"></span>
    <button class="item ${i === sel ? 'sel' : ''}" data-pick="ev" data-act="ev" data-i="${i}" style="margin:0">${tile(icn, EV_TONE[k], 'sm')}<div class="grow"><b>${t}</b><small>${s}</small></div><span class="xs muted nowrap">${d}</span>${badge(a, ACTOR_TONE[a], false, 'sq')}<span class="small" style="width:90px">${who}</span></button></li>`).join('');
const evDetail = i => {
  const [d, t, s, a, who, k] = EVENTS[i];
  return `<div class="card-h"><h3>${t}</h3><div class="r">${badge(a, ACTOR_TONE[a])}</div></div>
    <div class="kv mb"><span>When</span><span>${d}</span><span>Actor</span><span>${who}</span><span>Type</span><span>${k}</span></div>
    <b class="small">Commit / Artifact</b>
    <div class="item mt-s">${avatar('a3', 'gray', 'sm')}<div class="grow"><b class="mono">a3f9c2e</b><small>${s}</small></div><a class="small" data-toast="Opening on GitHub">View in GitHub</a></div>
    <b class="small mt" style="display:block">Related Items</b>
    <div class="rows mt-s">${[['Spec: Search & Discovery', 'list-checks', 'spec'], ['Design: API Architecture', 'network', 'architecture'], ['Tests: test_search_endpoint', 'flask-conical', 'testing'], ['Deployment: v0.3.2', 'rocket', 'deploy']].map(([x, ic2, r]) => `<button data-go="${r}" style="width:100%">${ic(ic2, 'm2')}<span class="grow small" style="text-align:left">${x}</span>${ic('chevron-right', 'm2')}</button>`).join('')}</div>
    <button class="btn block mt" data-go="floor">${ic('git-compare')}Diff View</button>`;
};
ACT.ev = el => { $('#evDetail').innerHTML = evDetail(+el.dataset.i); icons(); };
ACT.evFilter = (b, i) => { $('#evList').innerHTML = evList([null, 'decision', 'code', 'test', 'deploy'][i], -1); icons(); };
view('timeline', {
  title: 'Timeline', icon: 'history',
  render: () => `
    ${pageHead('Traceability & Timeline', 'Track every decision, change, and artifact from idea to production.', `<button class="btn" data-toast="Audit log exported (CSV)">${ic('download')}Export audit log</button>`)}
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) 340px;align-items:start">
      <div class="card">
        ${tabs(['All Events', 'Decisions', 'Code Changes', 'Tests', 'Deployments'], { on: 'evFilter' })}
        <ul class="tl mt" id="evList">${evList(null)}</ul>
      </div>
      <div class="card" id="evDetail">${evDetail(2)}</div>
    </div>`,
});

/* ---------- Design System / Experience Contract ---------- */
const DS_CATS = [['All', 24], ['Layout', 6], ['Navigation', 4], ['Forms', 6], ['Data Display', 5], ['Feedback', 3]];
const DS_COMPONENTS = [
  ['Button', 'Forms', `<div class="flex" style="flex-wrap:wrap"><button class="btn primary sm">Primary</button><button class="btn sm">Secondary</button><button class="btn soft sm">Soft</button></div>`],
  ['Input', 'Forms', `<input class="input" placeholder="Enter text...">`],
  ['Select', 'Forms', `<select class="input"><option>Choose...</option><option>Option A</option></select>`],
  ['Switch', 'Forms', `<div class="flex"><label class="switch"><input type="checkbox" checked><span></span></label><label class="switch"><input type="checkbox"><span></span></label></div>`],
  ['Card', 'Layout', `<div class="card" style="padding:10px"><b class="small">Title</b><div class="xs muted">Supporting text</div></div>`],
  ['Modal', 'Feedback', `<div class="card" style="padding:10px;box-shadow:0 8px 24px rgba(15,23,42,.1)"><b class="small">Title</b><div class="xs muted mb-s">Description</div><div class="flex" style="justify-content:flex-end"><button class="btn sm">Cancel</button><button class="btn primary sm">Confirm</button></div></div>`],
  ['Table', 'Data Display', `<table class="table" style="font-size:11px"><tr><th>Name</th><th>Status</th></tr><tr><td>Item 1</td><td>${badge('Active', 'green')}</td></tr><tr><td>Item 2</td><td>${badge('Pending', 'orange')}</td></tr></table>`],
  ['Badge', 'Data Display', `<div class="chips">${badge('Success', 'green', true)}${badge('Warning', 'orange', true)}${badge('Info', 'blue', true)}${badge('Error', 'red', true)}</div>`],
  ['Tabs', 'Navigation', tabs(['Tab 1', 'Tab 2', 'Tab 3'])],
  ['Segmented', 'Navigation', seg(['Day', 'Week', 'Month'], { active: 1 })],
  ['Progress', 'Feedback', `${bar(64, 'blue')}<div class="flex mt-s">${ring(64, 'green', 40)}${ring(30, 'purple', 40)}</div>`],
  ['Avatar', 'Data Display', `<div class="flex">${avatar('D', 'blue')}${avatar('PM', 'orange')}${avatar('RS', 'sky')}${tile('bot', 'purple', 'round')}</div>`],
];
const dsGrid = cat => DS_COMPONENTS.filter(c => cat === 'All' || c[1] === cat).map(([n, , demo]) => `
  <div class="card"><div class="flex mb"><b>${n}</b><button class="btn ghost icon sm ml" data-toast="Copied <${n} /> snippet" aria-label="Copy code">${ic('code-xml')}</button></div><div style="min-height:70px">${demo}</div></div>`).join('');
ACT.dsCat = el => { $('#dsGrid').innerHTML = dsGrid(el.dataset.c); icons(); };
view('design-system', {
  title: 'Design System', icon: 'palette',
  render: () => `
    ${pageHead('Design System / Experience Contract', 'Define and enforce the UI design system and experience guidelines. Agents must follow this contract when generating UI.', `<button class="btn" data-toast="Exported tokens.json + components">${ic('download')}Export</button><button class="btn primary" data-toast="New component spec created">${ic('plus')}Add Component</button>`)}
    ${tabs(['Components', 'Tokens', 'Brand Guidelines', 'Usage', ['Violations', 3]], { group: 'ds' })}
    ${pane('ds', 0, `
      <div class="grid mt r-2" style="grid-template-columns:200px minmax(0,1fr);align-items:start">
        <div class="card" style="padding:8px">${DS_CATS.map(([c, n], i) => `<button class="item ${i ? '' : 'sel'}" data-pick="dscat" data-act="dsCat" data-c="${c}" style="padding:7px 10px;border-color:transparent;margin:2px 0"><span class="grow small">${c}</span><span class="pill-n">${n}</span></button>`).join('')}</div>
        <div><input class="input mb" placeholder="Search components..."><div class="grid g4" id="dsGrid">${dsGrid('All')}</div></div>
      </div>`)}
    ${pane('ds', 1, `
      <div class="card mt"><div class="card-h"><h3>Color</h3></div><div class="grid g5">${[['Primary', '#1f6bff'], ['Success', '#16a34a'], ['Warning', '#f59e0b'], ['Danger', '#ef4444'], ['Accent', '#7c3aed'], ['Text', '#0f172a'], ['Muted', '#64748b'], ['Border', '#e6e8ec'], ['Surface', '#f6f7f9'], ['Panel', '#ffffff']].map(([n, c]) => `<div><div class="swatch" style="background:${c}"></div><div class="small b mt-s">${n}</div><div class="xs mono muted">${c}</div></div>`).join('')}</div></div>
      <div class="grid g2 mt"><div class="card"><div class="card-h"><h3>Typography · Inter</h3></div>${[['Display', 24, 700], ['Heading', 17, 600], ['Body', 13, 400], ['Caption', 11.5, 400]].map(([n, s, w]) => `<div class="flex rows"><span style="font-size:${s}px;font-weight:${w}" class="grow">${n}</span><span class="xs mono muted">${s}px / ${w}</span></div>`).join('')}</div>
      <div class="card"><div class="card-h"><h3>Radius & Spacing</h3></div><div class="flex" style="gap:16px;align-items:flex-end">${[6, 8, 10, 12, 999].map(r => `<div style="text-align:center"><div style="width:48px;height:48px;border:1.5px solid var(--blue);background:var(--blue-bg);border-radius:${Math.min(r, 24)}px"></div><div class="xs mono muted mt-s">${r === 999 ? 'pill' : r + 'px'}</div></div>`).join('')}</div><div class="flex mt" style="gap:6px;align-items:flex-end">${[4, 8, 12, 16, 24, 32].map(s => `<div style="text-align:center"><div style="width:${s}px;height:${s}px;background:var(--purple);border-radius:3px;margin:auto"></div><div class="xs mono muted mt-s">${s}</div></div>`).join('')}</div></div></div>`)}
    ${pane('ds', 2, `<div class="grid g3 mt">${[['Voice', 'Clear, confident, never cute. Explain what happens next.', 'message-square'], ['Logo', 'Factory mark in amber on light surfaces only.', 'factory'], ['Imagery', 'Isometric, soft-shadowed machines. No stock photos.', 'image']].map(([t, d, i]) => `<div class="card">${tile(i, 'orange')}<b class="mt-s" style="display:block">${t}</b><p class="small muted mt-s">${d}</p></div>`).join('')}</div>`)}
    ${pane('ds', 3, `<div class="card mt"><div class="rows">${[['Button', 142], ['Card', 98], ['Badge', 87], ['Input', 64], ['Table', 22]].map(([n, c]) => `<div><b class="grow">${n}</b><div style="width:200px">${bar(c / 1.5, 'blue', '', 'thin')}</div><span class="small muted" style="width:70px;text-align:right">${c} uses</span></div>`).join('')}</div></div>`)}
    ${pane('ds', 4, `<div class="card mt">${[['Hardcoded color #2563eb', 'src/app/search/page.tsx:18', 'Use token --blue'], ['Custom button without focus ring', 'src/components/HoldButton.tsx:7', 'Use <Button />'], ['Font size 15px outside scale', 'src/app/vendor/page.tsx:44', 'Use 13 or 17']].map(([t, f, r]) => `<div class="item">${tile('triangle-alert', 'orange', 'sm')}<div class="grow"><b>${t}</b><small class="mono">${f}</small></div><span class="small muted">${r}</span><button class="btn sm" data-toast="Fix sent to code-agent">Fix</button></div>`).join('')}</div>`)}`,
});
