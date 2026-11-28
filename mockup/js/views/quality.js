/* Quality & release screens: testing, security, deployments, environments */

/* ---------- Testing & Verification ---------- */
const TESTS = [
  ['test_user_signup', 'Unit', 'Passed', '0.8s'], ['test_login_with_valid_credentials', 'Integration', 'Passed', '1.2s'], ['test_login_with_invalid_credentials', 'Integration', 'Passed', '0.6s'],
  ['test_jwt_token_expiry', 'Unit', 'Failed', '1.1s'], ['test_password_reset', 'Unit', 'Passed', '0.9s'], ['test_payment_webhook', 'Integration', 'Failed', '2.1s'],
  ['test_vendor_onboarding', 'E2E', 'Passed', '5.6s'], ['test_auth_refresh_token', 'Unit', 'Passed', '0.4s'], ['test_search_filters', 'Unit', 'Passed', '0.9s'],
  ['test_booking_flow', 'E2E', 'Skipped', '—'], ['test_rate_limiting', 'Integration', 'Passed', '0.7s'], ['test_session_invalidation', 'Unit', 'Passed', '0.5s'],
];
const T_TONE = { Passed: 'green', Failed: 'red', Skipped: 'gray', Running: 'blue' };
const FAILURE = {
  test_payment_webhook: ['> Running test_payment_webhook', 'FAIL tests/payment.test.ts', '  ● should handle invalid webhook', '', '    expect(received).toBe(200)', '    Received: 400', '', '  42 | const res = await request(app)', '  43 |   .post(\'/webhook\')', '> 44 | expect(res.status).toBe(200)'],
  test_jwt_token_expiry: ['> Running test_jwt_token_expiry', 'FAIL tests/auth.test.ts', '  ● token should expire after 15m', '', '    expect(isExpired(token)).toBe(true)', '    Received: false', '', '  Clock skew tolerance (30s) not applied in verify()'],
};
const testRows = cat => TESTS.filter(t => !cat || t[1] === cat).map(([n, c, s, d]) => `<tr data-act="testRow" data-n="${n}" class="${n === 'test_payment_webhook' ? 'sel' : ''}"><td class="mono small">${n}</td><td class="muted">${c}</td><td>${badge(s, T_TONE[s], true)}</td><td>${d}</td></tr>`).join('');
const failPanel = n => {
  const f = FAILURE[n];
  if (!f) return `<div class="empty">${ic('circle-check')}<b>${n}</b>Passed in the last run — no failure details.</div>`;
  return `<div class="term" style="min-height:220px">${f.map(l => `<div class="${l.startsWith('FAIL') ? 'err' : l.includes('●') ? 'err' : l.startsWith('>') ? 'inf' : l.startsWith('> 4') ? 'warn' : ''}">${esc(l)}</div>`).join('')}</div>
    <div class="callout t-purple mt-s">${ic('bot')}<div class="grow"><b>test-agent suggestion</b>${n === 'test_payment_webhook' ? 'Webhook signature header missing in the test fixture. Add <span class="mono">stripe-signature</span> to the request.' : 'Apply the 30s clock skew tolerance in <span class="mono">verify()</span>.'}</div><button class="btn sm primary" data-act="autoFix" data-n="${n}">Auto-fix</button></div>`;
};
ACT.testRow = el => { $$('#testBody tr').forEach(r => r.classList.toggle('sel', r === el)); $('#failPanel').innerHTML = failPanel(el.dataset.n); icons(); };
ACT.autoFix = el => {
  const t = TESTS.find(x => x[0] === el.dataset.n); t[2] = 'Passed';
  toast(`test-agent fixed ${t[0]} — re-run passed`, 'wand-sparkles');
  render(ROUTE);
};
ACT.testCat = (b, i) => { $('#testBody').innerHTML = testRows(['', 'Unit', 'Integration', 'E2E', ''][i]); };
ACT.runTests = el => {
  el.disabled = true; el.innerHTML = ic('loader-circle') + 'Running...'; icons();
  const rows = $$('#testBody tr');
  rows.forEach(r => { r.children[2].innerHTML = badge('Running', 'blue', true, 'live'); });
  rows.forEach((r, i) => setTimeout(() => {
    const t = TESTS.find(x => x[0] === r.dataset.n);
    r.children[2].innerHTML = badge(t[2], T_TONE[t[2]], true);
    if (i === rows.length - 1) { el.disabled = false; el.innerHTML = ic('play') + 'Run Tests'; icons(); toast(`${TESTS.filter(t => t[2] === 'Passed').length} passed · ${TESTS.filter(t => t[2] === 'Failed').length} failed`); }
  }, 250 + i * 180));
};
view('testing', {
  title: 'Testing', icon: 'flask-conical',
  render: () => {
    const fail = TESTS.filter(t => t[2] === 'Failed').length, passed = 39 - fail - 1;
    const pct = Math.round(passed / 39 * 100);
    return `
    ${stepper(4)}
    ${pageHead('Testing & Verification', 'Run automated tests, review results, and validate quality.', `<select class="input" style="width:auto"><option>Run #42</option><option>Run #41</option></select><button class="btn primary" data-act="runTests">${ic('play')}Run Tests</button>`)}
    <div class="grid g4">
      <div class="card flex"><div class="kpi grow"><small>Tests Passed</small><div class="v">${passed} / 39</div></div>${ring(pct, 'green', 54)}</div>
      <div class="card kpi t-red"><small>Failed</small><div class="v" style="color:var(--ct)">${fail}</div>${bar(fail * 10, 'red', '', 'thin')}</div>
      <div class="card kpi"><small>Skipped</small><div class="v">1</div>${bar(3, 'gray', '', 'thin')}</div>
      <div class="card flex"><div class="kpi grow"><small>Coverage</small><div class="v">78%</div><small>Target 75% ${ic('check')}</small></div>${ring(78, 'blue', 54)}</div>
    </div>
    <div class="grid mt r-2" style="grid-template-columns:240px minmax(0,1fr) minmax(0,1fr);align-items:start">
      <div class="card"><div class="card-h"><h3>Suites</h3></div>
        ${[['Unit Tests', '24/26', 'circle-check', 'green'], ['Integration Tests', '8/8', 'circle-check', 'green'], ['E2E Tests', '4/6', 'circle-alert', 'orange'], ['Security Tests', '3/3', 'circle-check', 'green'], ['Performance Tests', '0/2', 'circle-dashed', 'gray']].map(([n, v, i, t]) => `<button class="item" data-pick="suite"><span style="color:var(--${t === 'gray' ? 'muted2' : t})">${ic(i)}</span><b class="grow">${n}</b><span class="small">${v}</span></button>`).join('')}
        <div class="sep"></div><div class="small muted">Last run 2 min ago · 38s total</div>
      </div>
      <div class="card flush">
        <div style="padding:0 12px">${tabs(['All', 'Unit', 'Integration', 'E2E', 'Coverage'], { on: 'testCat', style: 'border:0' })}</div>
        <div class="tscroll" style="border-top:1px solid var(--border)"><table class="table"><thead><tr><th>Test</th><th>Category</th><th>Status</th><th>Duration</th></tr></thead><tbody id="testBody">${testRows('')}</tbody></table></div>
      </div>
      <div class="card r-full"><div class="card-h"><h3>Failure Details</h3><div class="r">${badge('Logs', 'gray', false, 'sq')}</div></div><div id="failPanel">${failPanel('test_payment_webhook')}</div></div>
    </div>`;
  },
});

/* ---------- Security & Quality Gates ---------- */
const ISSUES = [
  ['SQL Injection in search endpoint', 'src/api/search.ts:42', 'Critical', 'User input is directly used in SQL query without proper sanitization.', 'Use parameterized queries or an ORM.', [[41, '-', "const q = `SELECT * FROM slots WHERE city = '${req.query.city}'`"], [41, '+', "const q = sql`SELECT * FROM slots WHERE city = ${req.query.city}`"]]],
  ['Hardcoded secret key', 'src/config.ts:12', 'Critical', 'A Stripe secret key is committed to the repository.', 'Move to environment variables and rotate the key.', [[12, '-', "const STRIPE_KEY = 'sk_live_…'"], [12, '+', 'const STRIPE_KEY = process.env.STRIPE_SECRET_KEY']]],
  ['Missing rate limiting on login', 'src/api/auth.ts:8', 'Critical', 'Login endpoint allows unlimited attempts.', 'Add per-IP and per-account rate limits.', [[8, '+', "router.post('/login', rateLimit({ max: 5, window: '1m' }), login)"]]],
  ['Insecure file upload validation', 'src/api/upload.ts:18', 'High', 'File type is checked by extension only.', 'Validate MIME type and scan uploads.', [[18, '+', 'assertMime(file, ALLOWED_MEDIA)']]],
  ['Outdated dependency (express 4.17)', 'package.json', 'High', 'Known vulnerabilities in express < 4.19.', 'Upgrade to express 4.19.2.', [[14, '-', '"express": "4.17.1"'], [14, '+', '"express": "4.19.2"']]],
  ['Verbose error messages', 'src/middleware/error.ts:5', 'Medium', 'Stack traces are returned to clients.', 'Return generic errors in production.', [[5, '+', "if (isProd) return res.status(500).json({ error: 'internal' })"]]],
  ['Missing security headers', 'src/server.ts:20', 'Low', 'No CSP or HSTS headers set.', 'Use helmet() middleware.', [[20, '+', 'app.use(helmet())']]],
];
const SEV = { Critical: 'red', High: 'orange', Medium: 'orange', Low: 'blue' };
let secFilter = '';
const issueList = sel => ISSUES.map((x, i) => [x, i]).filter(([x]) => !secFilter || x[2] === secFilter).map(([[t, f, s], i]) => `
  <button class="item ${i === sel ? 'sel' : ''}" data-pick="issue" data-act="issue" data-i="${i}"><span style="color:var(--${SEV[s] === 'red' ? 'red' : SEV[s] === 'blue' ? 'blue' : 'orange'})">${ic(s === 'Critical' ? 'octagon-alert' : 'circle-alert')}</span><div class="grow"><b>${t}</b><small class="mono">${f}</small></div>${badge(ISSUE_STATE[i] || (s === 'Critical' ? 'Critical' : 'Open'), ISSUE_STATE[i] ? 'green' : SEV[s], true)}</button>`).join('');
const ISSUE_STATE = {};
const issueDetail = i => {
  const [t, f, s, d, r, fix] = ISSUES[i];
  return `<div class="flex top-a mb"><b class="grow">${t}</b>${badge(s, SEV[s], true)}</div>
    <div class="kv mb" style="grid-template-columns:90px 1fr"><span>File</span><span class="mono" style="text-align:left">${f}</span><span>Detected by</span><span style="text-align:left">security-agent · SAST</span></div>
    <b class="small">Description</b><p class="small muted mt-s mb">${d}</p>
    <b class="small">Recommendation</b><p class="small muted mt-s mb">${r}</p>
    <div id="fixBox"></div>
    ${ISSUE_STATE[i] ? `<div class="callout t-green">${ic('circle-check')}<div><b>Fixed</b>Patch committed to feature/google-oauth.</div></div>` : `<button class="btn primary block" data-act="showFix" data-i="${i}">View Fix Suggestion ${ic('arrow-right')}</button>`}`;
};
ACT.issue = el => { $('#issueDetail').innerHTML = issueDetail(+el.dataset.i); icons(); };
ACT.showFix = el => {
  const i = +el.dataset.i, fix = ISSUES[i][5];
  $('#fixBox').innerHTML = `<div class="code mb"><div class="fh">${ic('file-code')}${ISSUES[i][1]}</div><pre>${fix.map(([n, m, l]) => `<span class="ln ${m === '+' ? 'add' : 'del'}"><b>${n}</b><em>${m}</em>${esc(l)}</span>`).join('')}</pre></div>`;
  el.outerHTML = `<div class="flex"><button class="btn" data-act="issue" data-i="${i}">Dismiss</button><button class="btn primary grow" data-act="applyFix" data-i="${i}">${ic('check')}Apply Fix</button></div>`;
  icons();
};
ACT.applyFix = el => { ISSUE_STATE[+el.dataset.i] = 'Fixed'; toast('Fix applied — security-agent will re-scan', 'shield-check'); $('#issueList').innerHTML = issueList(+el.dataset.i); $('#issueDetail').innerHTML = issueDetail(+el.dataset.i); icons(); };
ACT.sev = el => { secFilter = secFilter === el.dataset.s ? '' : el.dataset.s; $$('.stat-tile[data-s]').forEach(x => x.classList.toggle('sel', x.dataset.s === secFilter)); $('#issueList').innerHTML = issueList(-1); icons(); };
ACT.runScan = el => { el.disabled = true; el.innerHTML = ic('loader-circle') + 'Scanning...'; icons(); setTimeout(() => { el.disabled = false; el.innerHTML = ic('scan') + 'Run Scan'; icons(); toast('Scan complete — no new issues found', 'shield-check'); }, 1800); };
view('security', {
  title: 'Security', icon: 'shield-check',
  render: () => {
    secFilter = '';
    return `
    ${stepper(4)}
    ${pageHead('Security & Quality Gates', 'Automated security scanning and code quality checks.', `<button class="btn" data-go="settings">${ic('settings')}Settings</button><button class="btn primary" data-act="runScan">${ic('scan')}Run Scan</button>`)}
    ${tabs(['Overview', 'Security', 'Dependencies', 'Code Quality', 'License'], { group: 'sec' })}
    ${pane('sec', 0, `
      <div class="grid g4 mt">${[['3', 'Critical', 'red', 'triangle-alert'], ['7', 'High', 'orange', 'triangle-alert'], ['12', 'Medium', 'orange', 'circle-alert'], ['5', 'Low', 'blue', 'info']].map(([n, l, t, i]) => `<button class="stat-tile t-${t}" data-act="sev" data-s="${l}">${tile(i, t, 'lg')}<div><b>${n}</b><span class="small" style="color:var(--ct)">${l}</span></div></button>`).join('')}</div>
      <div class="grid mt r-2" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) 260px;align-items:start">
        <div class="card"><div class="card-h"><h3>Security Issues</h3><div class="r"><span class="small muted">Click a severity to filter</span></div></div><div id="issueList">${issueList(0)}</div></div>
        <div class="card"><div class="card-h"><h3>Issue Details</h3></div><div id="issueDetail">${issueDetail(0)}</div></div>
        <div class="card r-full"><div class="card-h"><h3>Quality Gates</h3><div class="r">${badge('Blocking', 'red', true)}</div></div>
          ${[['Coverage ≥ 75%', true], ['No critical vulnerabilities', false], ['Lint & typecheck', true], ['No secrets in code', false], ['Bundle size < 250 KB', true], ['License policy', true]].map(([g, ok]) => `<div class="rows"><div><span style="color:var(--${ok ? 'green' : 'red'})">${ic(ok ? 'circle-check' : 'circle-x')}</span><span class="grow small">${g}</span>${badge(ok ? 'Pass' : 'Fail', ok ? 'green' : 'red')}</div></div>`).join('')}
          <div class="callout t-orange mt">${ic('info')}<div>Deployment to production is blocked until all gates pass.</div></div>
        </div>
      </div>`)}
    ${pane('sec', 1, `<div class="card mt"><div class="rows">${ISSUES.map(([t, f, s]) => `<div>${badge(s, SEV[s], true)}<span class="grow">${t}</span><span class="mono xs muted">${f}</span></div>`).join('')}</div></div>`)}
    ${pane('sec', 2, `<div class="card flush mt"><table class="table"><thead><tr><th>Package</th><th>Current</th><th>Latest</th><th>Advisories</th></tr></thead><tbody>${[['express', '4.17.1', '4.19.2', 2], ['jsonwebtoken', '9.0.0', '9.0.2', 0], ['axios', '1.6.0', '1.7.4', 1], ['pydantic', '2.5.0', '2.9.2', 0]].map(([p, c, l, a]) => `<tr><td class="mono">${p}</td><td>${c}</td><td>${l}</td><td>${a ? badge(a + ' advisories', 'orange') : badge('None', 'green')}</td></tr>`).join('')}</tbody></table></div>`)}
    ${pane('sec', 3, `<div class="grid g4 mt">${[['Maintainability', 'A', 'green'], ['Duplication', '2.1%', 'green'], ['Complexity', 'B', 'orange'], ['Code smells', '14', 'orange']].map(([l, v, t]) => `<div class="card kpi t-${t}"><small>${l}</small><div class="v" style="color:var(--ct)">${v}</div></div>`).join('')}</div>`)}
    ${pane('sec', 4, `<div class="card mt"><div class="rows">${[['MIT', 142], ['Apache-2.0', 38], ['BSD-3-Clause', 11], ['ISC', 27]].map(([l, n]) => `<div>${ic('scale', 'm2')}<b class="grow">${l}</b><span class="muted">${n} packages</span>${badge('Allowed', 'green')}</div>`).join('')}</div></div>`)}`;
  },
});

/* ---------- Deployments ---------- */
const PIPE = [['Build', '2m 14s'], ['Test', '1m 32s'], ['Staging', ''], ['Production', '']];
const DSTEPS = ['Build successful', 'Run tests', 'Build Docker image', 'Deploy to staging', 'Run smoke tests', 'Await approval', 'Deploy to production'];
const DLOGS = ['Pulling container image...', 'Container built successfully', 'Pushing to registry...', 'Deploying to staging environment...', 'Creating Kubernetes resources...', 'Waiting for pods to be ready...', '2/3 pods ready', '3/3 pods ready', 'Running smoke tests...', 'Health check: /api/health', 'Health check: /', 'All checks passed ✓'];
const DEP = { step: 3, log: 4, stage: 2, approved: false };
const pipeHtml = () => `<div class="flex" style="gap:0;flex-wrap:wrap">${PIPE.map(([n, d], i) => {
  const st = i < DEP.stage ? 'done' : i === DEP.stage ? 'cur' : 'todo';
  return `${i ? `<div class="grow" style="height:2px;background:${i <= DEP.stage ? 'var(--green)' : 'var(--border)'};min-width:30px;margin:0 8px"></div>` : ''}
    <div class="flex">${st === 'done' ? tile('check', 'green', 'solid round') : st === 'cur' ? `<span class="tile t-blue round" style="border:2px solid var(--blue)">${ic('loader-circle', 'blink')}</span>` : tile('circle', 'gray', 'round')}<div><b>${n}</b><div class="xs ${st === 'cur' ? '' : 'muted'}" style="${st === 'cur' ? 'color:var(--blue)' : ''}">${st === 'done' ? d : st === 'cur' ? (i === 3 ? 'Awaiting approval' : 'Deploying...') : 'Pending'}</div></div></div>`;
}).join('')}</div>`;
const stepsHtml = () => DSTEPS.map((s, i) => {
  const st = i < DEP.step ? 'done' : i === DEP.step ? 'cur' : 'todo';
  return `<div class="rows"><div><span style="color:var(--${st === 'done' ? 'green' : st === 'cur' ? 'blue' : 'muted2'})">${ic(st === 'done' ? 'circle-check' : st === 'cur' ? 'loader-circle' : 'circle')}</span><span class="grow ${st === 'cur' ? 'b' : ''}">${s}</span><span class="xs muted">${st === 'done' ? ['2m 14s', '1m 32s', '45s', '1m 12s', '38s', '—', '—'][i] : st === 'cur' ? 'In progress...' : 'Pending'}</span></div></div>`;
}).join('');
const refreshDeploy = () => { $('#pipe').innerHTML = pipeHtml(); $('#dsteps').innerHTML = stepsHtml(); $('#approveBtn').hidden = DEP.step !== 5; icons(); };
ACT.approveProd = () => { DEP.approved = true; DEP.step = 6; DEP.stage = 3; toast('Production deploy approved by Dhanush', 'user-check'); refreshDeploy(); };
ACT.newRelease = () => { Object.assign(DEP, { step: 0, log: 0, stage: 0, approved: false }); $('#dlogs').innerHTML = ''; refreshDeploy(); toast('New release v0.3.3 started', 'rocket'); };
view('deploy', {
  title: 'Deployments', icon: 'rocket',
  render: () => `
    ${stepper(5)}
    ${pageHead('Deployment & Release', 'Build, deploy, and manage releases across environments. One click rollback.', `<button class="btn" data-toast="Rolled back production to v0.3.1">${ic('undo-2')}Rollback</button><button class="btn primary" data-act="newRelease">${ic('plus')}New Release</button>`)}
    <div class="card mb" id="pipe">${pipeHtml()}</div>
    <div class="grid r-2" style="grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);align-items:start">
      <div class="card"><div class="card-h"><h3>Deployment Steps</h3><div class="r">${badge('v0.3.2', 'gray', false, 'sq')}</div></div><div id="dsteps">${stepsHtml()}</div>
        <button class="btn primary block mt" id="approveBtn" data-act="approveProd" ${DEP.step === 5 ? '' : 'hidden'}>${ic('user-check')}Approve production deploy</button></div>
      <div class="card">
        ${tabs(['Logs', 'Metrics', 'Preview', 'Releases'], { group: 'dep' })}
        ${pane('dep', 0, `<div class="term mt" id="dlogs" style="height:330px">${DLOGS.slice(0, DEP.log).map(l => `<div><span class="inf">[INFO]</span> ${l}</div>`).join('')}</div>`)}
        ${pane('dep', 1, `<div class="grid g2 mt">${[['Request rate', '142 rpm', [4, 6, 5, 8, 7, 9, 8, 10], 'blue'], ['Error rate', '0.2%', [3, 2, 2, 1, 2, 1, 1, 1], 'green'], ['p95 latency', '212 ms', [6, 5, 6, 4, 5, 4, 4, 3], 'purple'], ['CPU', '31%', [3, 4, 3, 5, 4, 5, 4, 4], 'orange']].map(([l, v, p, t]) => `<div class="card kpi"><small>${l}</small><div class="v">${v}</div>${spark(p, t)}</div>`).join('')}</div>`)}
        ${pane('dep', 2, `<div class="card soft mt" style="padding:0;overflow:hidden"><div class="flex" style="padding:8px 12px;border-bottom:1px solid var(--border);background:#fff"><span class="flex" style="gap:4px">${['#f87171', '#fbbf24', '#4ade80'].map(c => `<i style="width:9px;height:9px;border-radius:50%;background:${c}"></i>`).join('')}</span><span class="input mono xs" style="padding:4px 10px">https://staging.travel-saas.app</span></div><div style="padding:30px;text-align:center"><h2>Find bookable experiences</h2><p class="muted mt-s mb">Real-time inventory from 1,240 boutique vendors.</p><div class="flex" style="justify-content:center"><input class="input" style="max-width:260px" placeholder="Lisbon, surf lessons…"><button class="btn primary">Search</button></div><button class="btn mt" data-toast="Signed in with Google (staging)">${ic('log-in')}Continue with Google</button></div></div>`)}
        ${pane('dep', 3, `<div class="rows mt">${[['v0.3.2', 'Booking fixes + rate plans', 'Staging', 'blue'], ['v0.3.1', 'Search filters', 'Production', 'green'], ['v0.3.0', 'Vendor portal beta', 'Archived', 'gray']].map(([v, d, e, t]) => `<div><b class="mono">${v}</b><span class="grow muted">${d}</span>${badge(e, t, true)}</div>`).join('')}</div>`)}
      </div>
    </div>`,
  mount: () => live(() => {
    if (DEP.step >= 5 && !DEP.approved) return;
    if (DEP.log < DLOGS.length) { $('#dlogs')?.insertAdjacentHTML('beforeend', `<div><span class="${DEP.log === DLOGS.length - 1 ? 'ok' : 'inf'}">[INFO]</span> ${DLOGS[DEP.log++]}</div>`); const b = $('#dlogs'); if (b) b.scrollTop = b.scrollHeight; }
    const target = Math.min(5, Math.floor(DEP.log / 2.2));
    if (!DEP.approved && target > DEP.step) { DEP.step = target; DEP.stage = DEP.step >= 3 ? (DEP.step >= 5 ? 3 : 2) : DEP.step >= 1 ? 1 : 0; refreshDeploy(); }
    if (DEP.approved && DEP.step === 6) { DEP.step = 7; DEP.stage = 4; refreshDeploy(); toast('v0.3.2 is live in production 🎉', 'rocket'); }
  }),
});

/* ---------- Environments ---------- */
const ENVS = {
  Preview: { v: 'pr-24', when: '12 min ago', by: 'code-agent', commit: '9c1d0aa', health: 'Healthy', url: 'pr-24.preview.travel-saas.app' },
  Staging: { v: 'v0.3.2', when: '2 hours ago', by: 'code-agent', commit: '4f2e1c9', health: 'Healthy', url: 'staging.travel-saas.app' },
  Production: { v: 'v0.3.1', when: '2 days ago', by: 'Dhanush', commit: 'b81a3f0', health: 'Healthy', url: 'travel-saas.app' },
};
const SERVICES = [['API', 'Healthy', 12, '256 MB', [3, 4, 3, 5, 4, 6, 5, 4]], ['Web', 'Healthy', 8, '180 MB', [2, 3, 3, 2, 4, 3, 3, 2]], ['Worker', 'Running', 5, '120 MB', [1, 2, 4, 2, 3, 5, 2, 3]], ['PostgreSQL', 'Healthy', 18, '512 MB', [5, 5, 6, 5, 6, 7, 6, 6]], ['Redis', 'Healthy', 3, '64 MB', [1, 1, 2, 1, 1, 2, 1, 1]]];
const envBody = name => {
  const e = ENVS[name];
  return `
    <div class="card mt">
      <div class="page-head" style="margin-bottom:12px"><div><h2 class="flex">${name} ${badge(e.health, 'green', true)}</h2><a class="small mono">${e.url}</a></div>
        <div class="actions"><button class="btn sm" data-toast="Opening ${e.url}">${ic('external-link')}Open</button><button class="btn sm" data-act="redeploy">${ic('rotate-cw')}Redeploy</button><button class="btn sm icon" aria-label="More">${ic('ellipsis')}</button></div></div>
      <div class="grid g4">${[['Version', e.v], ['Last Deployed', e.when], ['Deployed by', e.by], ['Commit', `<a class="mono">${e.commit}</a>`]].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${v}</b></div>`).join('')}</div>
    </div>
    <div class="card flush mt">
      <div style="padding:0 12px">${tabs(['Services', 'Environment Variables', 'Logs', 'Metrics'], { group: 'envt', style: 'border:0' })}</div>
      <div style="border-top:1px solid var(--border)">
      ${pane('envt', 0, `<div class="tscroll"><table class="table"><thead><tr><th>Service</th><th>Status</th><th>Traffic</th><th>CPU</th><th>Memory</th></tr></thead><tbody>${SERVICES.map(([s, st, c, m, p]) => `<tr><td class="b">${s}</td><td>${badge(st, st === 'Healthy' ? 'green' : 'blue', true)}</td><td>${spark(p, 'green')}</td><td>${c}%</td><td>${m}</td></tr>`).join('')}</tbody></table></div>`)}
      ${pane('envt', 1, `<div class="tscroll"><table class="table"><thead><tr><th>Key</th><th>Value</th><th>Source</th><th></th></tr></thead><tbody>${[['DATABASE_URL', 'postgres://…'], ['REDIS_URL', 'redis://…'], ['GOOGLE_CLIENT_ID', '8812…apps.googleusercontent.com'], ['GOOGLE_CLIENT_SECRET', ''], ['STRIPE_SECRET_KEY', '']].map(([k, v]) => `<tr><td class="mono small">${k}</td><td class="mono small muted">${v || '••••••••••••'}</td><td>${badge(v ? 'Config' : 'Secret', v ? 'gray' : 'purple', false, 'sq')}</td><td>${v ? '' : `<span class="xs muted">${ic('lock')} hidden</span>`}</td></tr>`).join('')}</tbody></table></div>`)}
      ${pane('envt', 2, `<div style="padding:12px"><div class="term" style="height:200px">${DLOGS.map((l, i) => `<div><span class="t">09:${(10 + i).toString()}:0${i % 10}</span> <span class="inf">[INFO]</span> ${l}</div>`).join('')}</div></div>`)}
      ${pane('envt', 3, `<div class="grid g3" style="padding:12px">${[['Uptime (30d)', '99.97%', 'green'], ['Avg. response', '184 ms', 'blue'], ['Monthly cost', '$21.40', 'orange']].map(([l, v, t]) => `<div class="card kpi t-${t}"><small>${l}</small><div class="v">${v}</div>${spark([4, 5, 4, 6, 5, 7, 6, 7], t)}</div>`).join('')}</div>`)}
      </div>
    </div>`;
};
ACT.envTab = (b, i) => { $('#envBody').innerHTML = envBody(Object.keys(ENVS)[i]); icons(); };
ACT.redeploy = el => { el.disabled = true; el.innerHTML = ic('loader-circle') + 'Redeploying'; icons(); setTimeout(() => { el.disabled = false; el.innerHTML = ic('rotate-cw') + 'Redeploy'; icons(); toast('Redeploy finished — all services healthy'); }, 1600); };
view('environments', {
  title: 'Environments', icon: 'server',
  render: () => `
    ${pageHead('Environments', 'Manage your deployments and configuration.', `<button class="btn primary" data-toast="New environment wizard">${ic('plus')}New Environment</button>`)}
    ${seg(Object.keys(ENVS), { active: 1, on: 'envTab' })}
    <div id="envBody">${envBody('Staging')}</div>`,
});
