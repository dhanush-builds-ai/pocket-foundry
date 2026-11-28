/* Guided session: PM Agent interview (one question at a time) drafting a live spec, with readiness checks and the "Spec ready" gate.
   Routes: guide (resumes SPEC-3) and guide/new (change type + one-line idea, then the interview). Reads data.js + core.js. */

const GUIDE_SECS = [['problem', 'Problem'], ['users', 'Users'], ['metrics', 'Success metrics'], ['scope', 'Scope'], ['nongoals', 'Non-goals'], ['stories', 'Stories & BDD scenarios'], ['questions', 'Open questions']];
const GUIDE_STL = { draft: ['Draft', 'gray'], agreed: ['Agreed', 'green'], needs: ['Needs input', 'orange'] };
const GUIDE_PRACTICES = ['Living Specs', 'Domain-Driven Specification', 'Adversarial Requirement Review'];
const GUIDE_VAGUE = t => /\b(fast|quick|quickly|good|better|easy|nice|soon|scalable|reliable)\b/i.test(t) && !/\d/.test(t);
const GUIDE_IS_OPEN = q => /^Open/.test(q[1]);
let GUIDE_STATE = null;

/* Scripted interview. q(G) is the PM/Architect/Critic question, opts(G) the suggested answers (selcards).
   Steps 0-4 are pre-answered when resuming SPEC-3. */
const GUIDE_STEPS = [
  { key: 'problem', agent: 'pm-agent',
    q: G => `You want to build “${G.idea}”. What problem does it solve, and what happens today without it?`,
    opts: () => [
      { t: 'Users lose time or money on a manual workaround', s: 'Today it is a spreadsheet, an email or a phone call' },
      { t: 'Decisions are made on stale or wrong data', s: 'Information arrives late, so the wrong option gets picked' },
      { t: 'A customer or compliance deadline forces it', s: 'Doing nothing has a dated cost' }] },
  { key: 'users', agent: 'pm-agent',
    q: () => 'Who feels this first? Pick the primary user.',
    opts: () => VISION.users.map(([t, s]) => ({ t, s })) },
  { key: 'metrics', agent: 'pm-agent',
    q: () => 'How will we know it worked? Pick a number we can test.',
    opts: () => [
      ...VISION.metrics.filter(([m]) => /p95|conversion/i.test(m)).map(([m, v]) => ({ t: `${m} ${v}`, s: 'From the product vision' })),
      { t: 'Make it feel fast', s: 'Users will notice the difference', vague: true }] },
  { key: 'scope', agent: 'pm-agent',
    q: () => 'What is in the first release? Pick the smallest version that still proves the idea.',
    opts: () => [
      { t: 'Core path only', s: 'One user, one main action, end to end' },
      { t: 'Core path plus an admin view', s: 'A way to see and correct what happened' },
      { t: 'Core path plus notifications', s: 'An email when something important changes' }] },
  { key: 'nongoals', agent: 'pm-agent',
    q: () => 'What are we explicitly not building in this release?',
    opts: () => [
      { t: 'No mobile app', s: 'Responsive web only' },
      { t: 'No payments or refunds', s: 'Money movement gets its own spec' },
      { t: 'No third-party integrations', s: 'Partner sync is a later release' }] },
  { key: 'stories', agent: 'pm-agent',
    q: G => G.mode === 'resume' ? 'Every story needs a BDD scenario before the gate can pass. Which story is still missing one?' : 'Which story carries the most risk? Turn it into a BDD scenario.',
    opts: G => G.mode === 'resume' ? [
      { t: 'Agency confirms a held slot in time', s: 'Booking confirmed, capacity consumed', scen: { title: 'Confirm a held slot', given: 'an agency holds a slot', when: 'they confirm within 15 minutes', then: 'the booking is confirmed and capacity is consumed' } },
      { t: 'Agency confirms after the hold expired', s: 'Rejected, nothing booked', scen: { title: 'Late confirmation is rejected', given: 'a hold that expired a minute ago', when: 'the agency confirms it', then: 'the request fails with HOLD_EXPIRED and nothing is booked' } },
      { t: 'Agency cancels a confirmed booking', s: 'Capacity released, vendor notified', scen: { title: 'Cancellation releases capacity', given: 'a confirmed booking', when: 'the agency cancels it', then: 'capacity is released and the vendor is notified' } }] : [
      { t: 'The main action succeeds', s: 'The happy path', scen: { title: 'Main action completes', given: 'a signed-in user on the main screen', when: 'they complete the main action', then: 'the result is saved and shown back to them' } },
      { t: 'Invalid input is refused', s: 'The error path', scen: { title: 'Invalid input is refused', given: 'a user with an incomplete form', when: 'they submit it', then: 'they see a specific error and nothing is saved' } },
      { t: 'Another tenant cannot see the data', s: 'Isolation, per the constitution', scen: { title: 'Tenant isolation holds', given: 'two tenants with records', when: 'tenant A requests a record of tenant B', then: 'the response is 404 and no data leaks' } }] },
  { key: 'architect', agent: 'architect-agent',
    q: G => G.mode === 'resume' ? 'Two agencies can confirm the last slot at the same instant. Lock the slot while it is held, or check the version on confirm?' : 'Two people can change the same record at the same moment. Lock it, or check the version on save?',
    opts: () => [
      { t: 'Lock the row while it is held', s: 'Pessimistic: simple, slower under load' },
      { t: 'Check the version on confirm', s: 'Optimistic: fast, retry on conflict' },
      { t: 'Record it as an ADR candidate', s: 'Decide in Architecture, not in this spec', adr: true }] },
  { key: 'questions', agent: 'pm-agent',
    q: G => G.mode === 'resume' ? 'Partial refunds on cancellation is still open. Defer it, decide it now, or keep it open for the Inbox?' : 'Anything still open before we lock the spec?',
    opts: G => G.mode === 'resume' ? [
      { t: 'Defer to v0.2, owner Priya', s: 'Recorded as deferred, no decision needed now', st: 'Deferred — v0.2, owner Priya' },
      { t: 'Decide now: no partial refunds in MVP', s: 'Closes the question', st: 'Resolved: no partial refunds in MVP' },
      { t: 'Keep it open for the Inbox', s: 'Decision DEC-4 stays pending and the gate waits', st: 'Open — needs decision' }] : [
      { t: 'Nothing: every question is decided', s: 'No open items', st: null },
      { t: 'Defer what is left to the next release', s: 'Owner assigned at planning', st: 'Deferred — next release', item: 'Deferred to the next release' },
      { t: 'Keep one open and ask in the Inbox', s: 'The gate waits until it is resolved', st: 'Open — needs decision', item: 'Open question for the Inbox' }] },
];

/* ---------- chat ---------- */
const guideAgentMsg = (id, html) => { const a = actor(id); return msg({ who: a.name, icon: a.icon, tone: a.tone, html }); };
const guideMe = text => msg({ me: true, html: esc(text) });
const guideOpts = G => G.followup ? G.followupOpts : (GUIDE_STEPS[G.step] ? GUIDE_STEPS[G.step].opts(G) : []);
function guideAsk(G) {
  const st = GUIDE_STEPS[G.step];
  if (st) G.chat.push(guideAgentMsg(st.agent, esc(st.q(G))));
}

/* check 5 ("No open high critic findings"): the Critic's virtual finding while a vague answer is open, or any open high finding on the spec in FINDINGS */
const guideOpenHigh = G => FINDINGS.filter(f => f.target === G.specId && f.status === 'open' && f.severity === 'high').map(f => f.id);
const guideCriticClear = G => !G.followup && guideOpenHigh(G).length === 0;

/* ---------- state ---------- */
function guideBase(key, mode, specId) {
  return {
    key, mode, specId, started: false, type: 'feature', idea: '', title: '', step: 0, chat: [], finished: false,
    checks: [0, 0, 0, 0, 0, 0], done: {}, followup: false, followupOpts: [], vagueIdx: -1, metricsNeeds: false,
    sec: { problem: '', users: '', metrics: [], scope: [], nongoals: [], stories: [], questions: [] },
  };
}
/* resuming SPEC-3 mid-way: answers and checks come from the spec */
function guideResumeState() {
  const spec = SPECS.find(s => s.id === 'SPEC-3'), v = VISION.users[1];
  const G = guideBase('', 'resume', spec.id);
  Object.assign(G, { started: true, idea: spec.title, title: spec.title, checks: spec.checks.slice(), step: 5, done: { problem: 1, users: 1, metrics: 1, scope: 1, nongoals: 1 } });
  Object.assign(G.sec, {
    problem: spec.summary, users: `${v[0]} — ${v[1]}`, metrics: spec.metrics.slice(), scope: spec.scenarios.map(s => s.title),
    nongoals: spec.nonGoals.slice(), stories: spec.scenarios.slice(), questions: spec.questions.map(q => q.slice()),
  });
  G.chat.push(guideAgentMsg('pm-agent', `Picking up <b>${esc(spec.id)} · ${esc(spec.title)}</b>. Five answers were restored from your last session, and the document shows them.`));
  G.chat.push(guideAgentMsg('critic-agent', '“Fast” is not testable. What is the p95 target, and at what load?'));
  G.chat.push(guideMe('p95 search < 300 ms'));
  guideAsk(G);
  return G;
}
function guideSession(param) {
  const key = param === 'new' ? 'new' : '';
  if (!GUIDE_STATE || GUIDE_STATE.key !== key) GUIDE_STATE = key ? guideBase('new', 'new', null) : guideResumeState();
  return GUIDE_STATE;
}
const guideNextSpecId = () => 'SPEC-' + (Math.max(...SPECS.map(s => +s.id.split('-')[1])) + 1);

/* writes the guided draft into the spec (created on first gate request) */
function guideSaveSpec(G) {
  let s = SPECS.find(x => x.id === G.specId);
  if (!s) {
    s = { id: G.specId, title: G.idea, stage: 'spec', type: G.type, version: 'v0', status: 'Draft', owner: 'dhanush', author: 'pm-agent', updated: 'just now', summary: G.idea, specCost: 0, specHours: 0, metrics: [], nonGoals: [], questions: [], scenarios: [] };
    SPECS.push(s);
  }
  Object.assign(s, {
    status: 'In review', updated: 'just now', metrics: G.sec.metrics.slice(), nonGoals: G.sec.nongoals.slice(),
    questions: G.sec.questions.map(q => q.slice()), scenarios: G.sec.stories.slice(), checks: G.checks.slice(),
  });
  return s;
}

/* records one answer into the document and the checks. Returns nothing. */
function guideRecord(G, st, opt, own) {
  const S = G.sec, text = own || opt.t;
  switch (st.key) {
    case 'problem': S.problem = text; G.done.problem = 1; break;
    case 'users': S.users = text; G.checks[0] = 1; break;
    case 'metrics': S.metrics.push(text); G.checks[1] = 1; break;
    case 'scope': S.scope.push(text); break;
    case 'nongoals': S.nongoals.push(text); G.checks[2] = 1; break;
    case 'stories': {
      const sc = own ? { title: own, given: 'to be written', when: 'to be written', then: 'to be written' } : opt.scen;
      S.stories.push(Object.assign({ id: `${G.specId.replace('SPEC-', 'SC-')}.${S.stories.length + 1}`, test: null }, sc));
      G.checks[3] = 1;
      break;
    }
    case 'architect': S.questions.push([`Concurrency on confirm: ${text}`, opt && opt.adr ? 'Deferred — ADR candidate' : 'Resolved']); break;
    case 'questions': {
      if (own) S.questions.push([own, 'Open — needs decision']);
      else if (opt.st) {
        const i = S.questions.findIndex(GUIDE_IS_OPEN);
        if (i >= 0) S.questions[i][1] = opt.st; else S.questions.push([opt.item, opt.st]);
      }
      G.checks[4] = S.questions.some(GUIDE_IS_OPEN) ? 0 : 1;
      G.done.questions = 1;
      G.checks[5] = guideCriticClear(G) ? 1 : 0;
      break;
    }
  }
}

function guideNext(G) {
  G.step++;
  if (G.step < GUIDE_STEPS.length) return guideAsk(G);
  G.finished = true;
  const pass = G.checks.filter(Boolean).length, left = G.checks.length - pass, gate = stageOf('spec').gate, open = guideOpenHigh(G);
  G.chat.push(guideAgentMsg('critic-agent', open.length
    ? `Adversarial pass done. ${esc(open.join(', '))} is still open, so the gate stays blocked until the Critic closes it.`
    : 'Adversarial pass done. No open high findings on this draft.'));
  G.chat.push(guideAgentMsg('pm-agent', left
    ? `Draft complete with ${left} check${left > 1 ? 's' : ''} still failing. Answer the open items or edit the sections, then request the gate.`
    : `Draft complete. All six checks pass. Request the “${esc(gate)}” gate when you are happy with the wording.`));
}

/* one answer: a selcard (opt) or the write-my-own text (own) */
function guideAnswer(G, opt, own) {
  const text = own || opt.t;
  G.chat.push(guideMe(text));
  if (G.followup) { // Critic follow-up: the vague metric becomes measurable
    G.sec.metrics[G.vagueIdx] = text;
    Object.assign(G, { followup: false, metricsNeeds: false });
    G.checks[1] = 1;
    G.checks[5] = guideCriticClear(G) ? 1 : 0;
    G.chat.push(guideAgentMsg('critic-agent', 'Measurable now. The finding is closed.'));
    return guideNext(G);
  }
  const st = GUIDE_STEPS[G.step];
  if (st.key === 'metrics' && (own ? GUIDE_VAGUE(own) : opt.vague)) {
    G.sec.metrics.push(text);
    Object.assign(G, { vagueIdx: G.sec.metrics.length - 1, metricsNeeds: true, followup: true });
    G.followupOpts = [{ t: 'p95 under 300 ms at 100 concurrent users', s: 'Testable with a load script in CI' }, { t: 'p95 under 1 s, measured end to end', s: 'Looser, cheaper to hit' }];
    G.checks[5] = 0;
    G.chat.push(guideAgentMsg('critic-agent', `“${esc(text)}” is not testable. What is the p95 target, and at what load?`));
    return;
  }
  guideRecord(G, st, opt, own);
  guideNext(G);
}

/* ---------- document ---------- */
function guideStatus(G, key) {
  const S = G.sec;
  if (key === 'problem' || key === 'users') return S[key] ? 'agreed' : 'draft';
  if (key === 'metrics') return G.metricsNeeds ? 'needs' : S.metrics.length ? 'agreed' : 'draft';
  if (key === 'scope' || key === 'nongoals') return S[key].length ? 'agreed' : 'draft';
  if (key === 'stories') return G.checks[3] ? 'agreed' : S.stories.length ? 'needs' : 'draft';
  return S.questions.some(GUIDE_IS_OPEN) ? 'needs' : G.done.questions ? 'agreed' : 'draft';
}
const guideList = (items, con = false) => items.length
  ? pros(items.map(x => (con ? '-' : '') + esc(x)))
  : '<div class="small muted">Nothing agreed yet</div>';

function guideSection(G, key, label) {
  const S = G.sec, [stl, stt] = GUIDE_STL[guideStatus(G, key)];
  let body;
  if (key === 'problem' || key === 'users') {
    body = `<div data-edit="${key}" contenteditable="true" style="font-size:12.5px;line-height:1.6;color:var(--text2);min-height:22px;outline:0">${esc(S[key])}</div>`;
  } else if (key === 'metrics') {
    body = (G.metricsNeeds ? `<div class="callout t-red" style="margin-bottom:8px">${ic('swords')}<div><b>Critic</b>This target is not testable yet. Answer the follow-up.</div></div>` : '') + guideList(S.metrics);
  } else if (key === 'stories') {
    body = S.stories.length ? S.stories.map(sc => `<div class="item" style="display:block;margin-top:8px">
        <div class="flex"><span class="mono xs muted">${esc(sc.id)}</span><b class="grow" style="font-size:12.5px">${esc(sc.title)}</b>${sc.test ? ref(sc.test) : badge('No test yet', 'orange', true)}</div>
        <div class="small" style="margin-top:6px;line-height:1.6;color:var(--text2)"><span class="muted" style="display:inline-block;width:44px">Given</span>${esc(sc.given)}<br><span class="muted" style="display:inline-block;width:44px">When</span>${esc(sc.when)}<br><span class="muted" style="display:inline-block;width:44px">Then</span>${esc(sc.then)}</div>
      </div>`).join('') : '<div class="small muted">No stories yet. Answer the PM Agent to add one.</div>';
  } else if (key === 'questions') {
    body = S.questions.length ? `<div class="rows">${S.questions.map(q => {
      const open = GUIDE_IS_OPEN(q);
      return `<div><span style="color:${open ? 'var(--orange)' : 'var(--green)'}">${ic(open ? 'circle-help' : 'circle-check')}</span><span class="grow small">${esc(q[0])}</span>${badge(esc(q[1]), open ? 'orange' : 'green')}</div>`;
    }).join('')}</div>` : '<div class="small muted">No open questions yet</div>';
  } else {
    body = guideList(S[key], key === 'nongoals');
  }
  return `<section class="item" style="display:block"><div class="flex"><b>${label}</b><span class="ml">${badge(stl, stt, true)}</span></div><div style="margin-top:8px">${body}</div></section>`;
}

/* ---------- screens ---------- */
function guideActive(G) {
  if (G.finished) return `<div class="callout t-green mt">${ic('circle-check')}<div><b>Draft complete</b>Review the sections on the right. Request the gate when all six checks pass.</div></div>`;
  return `<div class="col mt" style="gap:8px">${guideOpts(G).map((o, i) => `<button class="selcard" data-act="guidePick" data-i="${i}" style="padding:11px 14px">
        <div class="flex top-a" style="gap:10px"><span class="radio" style="margin-top:2px"></span><div class="grow"><b class="small">${esc(o.t)}</b>${o.s ? `<small class="muted" style="display:block;margin-top:2px">${esc(o.s)}</small>` : ''}</div></div>
      </button>`).join('')}</div>
    <div class="chat-input"><input id="guideOwn" placeholder="Write my own answer…" autocomplete="off"><button class="btn primary" data-act="guideOwn" aria-label="Send">${ic('arrow-up')}</button></div>`;
}

function guideInterview(G) {
  const total = GUIDE_STEPS.length, n = G.finished ? total : G.step + 1;
  const pass = G.checks.filter(Boolean).length, all = pass === G.checks.length, pct = Math.round(pass / G.checks.length * 100);
  const people = [['pm-agent', 'PM'], ['architect-agent', 'Architect'], ['critic-agent', 'Critic']]
    .map(([id, label]) => { const x = actor(id); return `<div>${tile(x.icon, x.tone, 'sm round')}<span>${label}</span></div>`; }).join('')
    + `<div>${avatar('D', 'blue', 'sm')}<span>You</span></div>`;
  return `
    ${crumb(['Guided session', 'guide'], G.mode === 'new' ? 'New spec' : G.specId)}
    ${pageHead(G.mode === 'new' ? 'New spec' : 'Guided session', `Drafting <b>${esc(G.title)}</b> with the PM Agent, one question at a time.`,
      `<button class="btn" data-toast="Draft saved">${ic('save')}Save draft</button><button class="btn" data-go="specs">${ic('file-check')}Specs</button>`)}
    <div class="grid r-2" style="grid-template-columns:minmax(280px,1fr) minmax(0,1.4fr) 300px;align-items:start">
      <div class="card">
        <div class="card-h"><h3>Interview</h3><div class="r">${badge(G.finished ? 'Complete' : `Question ${n} of ${total}`, G.finished ? 'green' : 'purple')}</div></div>
        <div class="chat-people">${people}</div>
        <div class="chat-feed" id="guideFeed" style="max-height:520px">${G.chat.join('')}</div>
        ${guideActive(G)}
      </div>
      <div class="card">
        <div class="card-h"><h3>${ic('file-text')}Live spec</h3><div class="r">${ref(G.specId)}</div></div>
        <div class="col" style="gap:8px">${GUIDE_SECS.map(([key, label]) => guideSection(G, key, label)).join('')}</div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Readiness</h3><div class="r">${badge(`${pass}/${G.checks.length}`, all ? 'green' : 'orange')}</div></div>
        <div class="flex" style="gap:14px">${ring(pct, all ? 'green' : 'purple', 64)}<div class="grow"><b>${pct}% ready</b><div class="small muted">${pass} of ${G.checks.length} checks pass</div></div></div>
        <div class="mt">${gateChecklist('spec', G.checks)}</div>
        <h4 class="small mt mb-s">ASDLC practices applied</h4>
        <div class="chips">${GUIDE_PRACTICES.map(p => `<span class="chip">${ic('book-open')}${p}</span>`).join('')}</div>
        <button class="btn primary block mt" data-act="guideRequest" ${all ? '' : 'disabled'}>${ic('shield-check')}Request “${esc(stageOf('spec').gate)}” gate</button>
        <div class="small muted mt-s">${all ? 'Requesting the gate sends it to the Inbox for approval.' : 'Unlocks when all six checks pass.'}</div>
      </div>
    </div>`;
}

function guideChoose(G) {
  const sp3 = SPECS.find(s => s.id === 'SPEC-3');
  const types = CHANGE_TYPES.map(ct => `<button class="selcard ${G.type === ct.id ? 'sel' : ''}" data-act="guidePickType" data-id="${ct.id}" style="padding:14px 16px">
      <div class="flex">${tile(ct.icon, ct.tone, 'sm')}<b class="grow">${ct.name}</b><span class="radio"></span></div>
      <div class="flex" style="flex-wrap:wrap;gap:5px;margin-top:10px">${ct.path.map(id => `<span class="chip" style="font-size:10.5px;padding:1px 8px">${stageOf(id).name}</span>`).join('')}</div>
      ${ct.note ? `<small class="muted" style="display:block;margin-top:8px">${esc(ct.note)}</small>` : ''}
    </button>`).join('');
  return `
    ${pageHead('New spec', 'Pick the kind of change, then describe it in one line. The PM Agent interviews you from there.', `<button class="btn" data-go="guide">${ic('history')}Resume ${esc(sp3.id)}</button>`)}
    <div class="wiz-steps"><div class="ws-i cur"><i>1</i>Change type and idea</div><span class="line"></span><div class="ws-i"><i>2</i>Interview</div><span class="line"></span><div class="ws-i"><i>3</i>Spec ready</div></div>
    <div class="card" style="padding:22px;max-width:960px">
      <div class="card-h"><h3>What kind of change is this?</h3><span class="small muted">Process is mandatory, but proportional to the change.</span></div>
      <div class="grid g3">${types}</div>
      <div class="field" style="margin-top:20px"><label>One-line idea</label><input class="input" id="guideIdea" value="${esc(G.idea)}" placeholder="e.g. Vendors release unsold slots 48 hours before departure" autocomplete="off"></div>
      <div class="flex" style="justify-content:flex-end"><button class="btn" data-go="home">Cancel</button><button class="btn primary" data-act="guideStart">Start interview ${ic('arrow-right')}</button></div>
    </div>`;
}

function guideRender(param) {
  const G = guideSession(param);
  return G.started ? guideInterview(G) : guideChoose(G);
}

function guideMount() {
  const G = GUIDE_STATE;
  if (!G) return;
  const feed = $('#guideFeed');
  if (feed) feed.scrollTop = feed.scrollHeight;
  const own = $('#guideOwn');
  if (own) own.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.guideOwn(); });
  const idea = $('#guideIdea');
  if (idea) idea.addEventListener('input', () => { G.idea = idea.value; });
  $$('[data-edit]').forEach(el => el.addEventListener('blur', () => { G.sec[el.dataset.edit] = el.innerText.trim(); }));
}

/* ---------- actions ---------- */
ACT.guidePickType = el => { GUIDE_STATE.type = el.dataset.id; refresh(); };

ACT.guideStart = () => {
  const G = GUIDE_STATE, inp = $('#guideIdea'), idea = (inp ? inp.value : G.idea).trim();
  if (!idea) { toast('Add a one-line idea first', 'circle-alert'); return inp && inp.focus(); }
  const t = CHANGE_TYPES.find(c => c.id === G.type);
  Object.assign(G, { idea, title: idea, started: true, specId: guideNextSpecId(), checks: [0, 0, 0, 0, 0, 0] });
  G.chat = [guideAgentMsg('pm-agent', `Let’s draft “${esc(idea)}” as a ${esc(t.name.toLowerCase())} spec. One question at a time: pick an answer or write your own. The document on the right fills in as we go.`)];
  guideAsk(G);
  refresh();
};

ACT.guidePick = el => {
  const G = GUIDE_STATE, opt = G && G.started && !G.finished ? guideOpts(G)[+el.dataset.i] : null;
  if (!opt) return;
  guideAnswer(G, opt, null);
  refresh();
};

ACT.guideOwn = () => {
  const G = GUIDE_STATE, inp = $('#guideOwn'), text = inp ? inp.value.trim() : '';
  if (!G || !G.started || G.finished || !text) return;
  guideAnswer(G, null, text);
  refresh();
};

ACT.guideRequest = () => {
  const G = GUIDE_STATE;
  if (!G || !G.started || G.checks.some(c => !c)) return toast('Finish the six checks first', 'circle-alert');
  const gate = stageOf('spec').gate, s = guideSaveSpec(G), open = GATES.find(g => g.subject === s.id && g.stage === 'spec');
  if (open && open.status === 'passed') return toast(`${s.id} already passed “${gate}”`, 'info');
  let gid;
  if (open) {
    Object.assign(open, { status: 'pending', requested: 'just now' });
    gid = open.id;
  } else {
    gid = 'GATE-' + String(Math.max(...GATES.map(g => +g.id.split('-')[1])) + 1).padStart(2, '0');
    GATES.push({ id: gid, stage: 'spec', subject: s.id, status: 'pending', requested: 'just now', approver: 'dhanush' });
  }
  logEvent('dhanush', 'gate.requested', gid, `${gate} · ${s.id}`);
  toast(`“${gate}” requested for ${s.id}. Approve it in Inbox`, 'shield-check');
  go('inbox');
};

view('guide', {
  title: p => (p === 'new' ? 'New spec' : 'Guided session'), icon: 'messages-square', nav: 'guide',
  render: p => guideRender(p),
  mount: () => guideMount(),
});
