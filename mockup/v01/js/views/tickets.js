/* Tickets: "just cut a ticket". People describe a need in plain words; the PM agent triages it into the right process path.
   Routes: tickets (list) · tickets/<TKT-id> (triage, follow-up questions, what it became) · tickets/new (form + live triage preview).
   Reads data.js (TICKETS, CHANGE_TYPES, STAGES) and core.js. */

const TICKETS_FILTERS = [null, 'new', 'needs-info', 'triaged', 'in-progress'];
let TICKETS_FILTER = 0;
const TICKETS_STATUS = { new: ['New', 'sky'], 'needs-info': ['Needs info', 'orange'], triaged: ['Triaged', 'purple'], 'in-progress': ['In progress', 'blue'] };
const TICKETS_SOURCE_TONE = { Linear: 'purple', 'GitHub Issues': 'dark', Slack: 'teal', PocketFoundry: 'blue' };
/* keyword rules, checked in order: something that is broken is a bug even if it also says "add" */
const TICKETS_RULES = [
  ['bug', /\b(error|errors|500|404|broken|crash|crashes|bug|bugs|fail|fails|failing|wrong|exception|not working|doesn'?t work)\b/i],
  ['spike', /\b(explore|investigate|research|spike|prototype|evaluate|compare|try)\b/i],
  ['chore', /\b(refactor|upgrade|clean ?up|tidy|migrate|rename|bump|dependenc(y|ies))\b/i],
  ['feature', /\b(add|want|wants|support|allow|enable|show|build|new|need|needs)\b/i],
];
/* follow-up questions the PM agent asks per change type (1-2 are stored on a new ticket) */
const TICKETS_QUESTIONS = {
  bug: [['Can you reproduce it?', null], ['What did you expect to happen?', null]],
  feature: [['Who needs this first?', null], ['How will we know it is done?', null]],
  chore: [['What must stay exactly the same?', null]],
  spike: [['What question should the spike answer?', null]],
};

const ticketsFind = id => TICKETS.find(t => t.id === id);
const ticketsTitleOf = text => { const s = text.trim().split(/[\n.!?]/)[0].trim(); return s.length > 80 ? s.slice(0, 77) + '…' : (s || 'Untitled ticket'); };
const ticketsGuess = text => { for (const [id, re] of TICKETS_RULES) { const m = text.match(re); if (m) return { id, word: m[0] }; } return null; };
const ticketsRiskOf = (text, type) => /\b(login|auth|sign ?in|password|pay(ing|ment)?|card|checkout|refund|security|money)\b/i.test(text) ? 'high' : type === 'bug' ? 'medium' : 'low';
const ticketsStatusBadge = s => { const [l, t] = TICKETS_STATUS[s] || [s, 'gray']; return badge(l, t, true); };
const ticketsSourceBadge = s => badge(esc(s), TICKETS_SOURCE_TONE[s] || 'gray');
const ticketsCTBadge = ct => ct ? `<span class="badge t-${ct.tone} sq">${ic(ct.icon)}${esc(ct.name)}</span>` : '<span class="muted">Unknown</span>';
const ticketsRiskBadge = r => r ? badge(`${esc(r)} risk`, STATUS_TONE[r] || 'gray', true) : '<span class="muted">—</span>';

/* live preview: change type card, its process path, and what the PM agent will do next */
function ticketsPreviewHtml(text) {
  const t = String(text || '').trim();
  const g = t ? ticketsGuess(t) : null;
  const type = g ? g.id : 'feature', ct = CHANGE_TYPES.find(c => c.id === type), risk = ticketsRiskOf(t, type);
  const help = '<p class="muted small" style="margin-top:14px">Words that steer the path: <b>broken, error, 500</b> → Bug · <b>add, want, support</b> → Feature · <b>refactor, upgrade, clean up</b> → Chore · <b>explore, try, spike</b> → Spike</p>';
  if (!t) return '<p class="muted">Start typing. The PM agent reads your words and picks the path.</p>' + help;
  const why = g ? `Matched “${esc(g.word)}”` : 'No clear signal yet. Shown as a feature until the PM agent asks.';
  return `<div class="flex top-a" style="margin-bottom:12px">${tile(ct.icon, ct.tone)}<div class="grow"><b style="font-size:14px;display:block">${esc(ct.name)}</b><small class="muted">${why}</small></div></div>
    ${ct.note ? `<div class="callout t-${ct.tone}">${ic('info')}<span>${esc(ct.note)}</span></div>` : ''}
    <div class="muted small" style="margin:14px 0 6px">Process path</div>
    <div class="refs">${ct.path.map(s => stageBadge(s)).join('')}</div>
    <div class="kv" style="margin-top:14px"><span>Ticket</span><span>${esc(ticketsTitleOf(t))}</span><span>Risk</span><span>${ticketsRiskBadge(risk)}</span></div>
    <p class="muted small" style="margin-top:14px">The PM agent may ask up to 3 follow-up questions.</p>${help}`;
}

/* tickets list: filter seg + table */
function ticketsList() {
  const f = TICKETS_FILTERS[TICKETS_FILTER];
  const rows = TICKETS.filter(t => !f || t.status === f);
  const table = rows.length ? `<table class="table"><thead><tr><th>Ticket</th><th>Source</th><th>Reporter</th><th>Change type</th><th>Risk</th><th>Status</th><th>Became</th></tr></thead><tbody>${rows.map(t => `<tr data-go="tickets/${t.id}">
      <td><div class="flex">${ref(t.id)}<span style="font-weight:500">${esc(t.title)}</span></div></td>
      <td>${ticketsSourceBadge(t.source)}</td>
      <td>${who(t.reporter)}</td>
      <td>${t.triage ? ticketsCTBadge(CHANGE_TYPES.find(c => c.id === t.triage.changeType)) : '<span class="muted">Not triaged</span>'}</td>
      <td>${t.triage ? ticketsRiskBadge(t.triage.risk) : '<span class="muted">—</span>'}</td>
      <td>${ticketsStatusBadge(t.status)}</td>
      <td><div class="refs">${t.links.map(l => ref(l)).join('') || '<span class="muted">Nothing yet</span>'}</div></td>
    </tr>`).join('')}</tbody></table>`
    : `<div class="empty">${ic('inbox')}<b>No tickets in this state</b><span>Pick another filter, or cut a new ticket.</span></div>`;
  return pageHead('Tickets', 'Describe what you need. The PM agent routes it through the right process.', `<button class="btn primary" data-go="tickets/new">${ic('plus')}New ticket</button>`)
    + `<div style="margin-bottom:14px">${seg(['All', 'New', 'Needs info', 'Triaged', 'In progress'], { active: TICKETS_FILTER, on: 'ticketsFilter' })}</div>`
    + `<div class="card flush"><div class="tscroll">${table}</div></div>`;
}

/* one ticket: text + triage + questions on the left, what it became on the right */
function ticketsDetail(id) {
  const t = ticketsFind(id);
  if (!t) return `<div class="empty">${ic('triangle-alert')}<b>No ticket “${esc(id)}”</b><button class="btn sm" data-go="tickets">Back to tickets</button></div>`;
  const tr = t.triage, ct = tr && CHANGE_TYPES.find(c => c.id === tr.changeType);
  const answered = tr ? tr.questions.filter(q => q[1]).length : 0;
  const chain = [t.id, ...(tr ? tr.specs : []), ...t.links];
  const questions = tr ? tr.questions.map(([q, a], i) => `<div class="card soft" style="margin-bottom:8px;padding:12px 14px">
      <b style="font-weight:600;display:block">${esc(q)}</b>
      ${a ? `<div class="flex" style="margin-top:6px;color:var(--text2)"><span style="color:var(--green)">${ic('circle-check')}</span><span>${esc(a)}</span></div>`
        : `<div class="flex" data-q style="margin-top:8px"><input class="input" placeholder="Type your answer"><button class="btn primary sm" data-act="ticketsAnswer" data-id="${t.id}" data-i="${i}">Answer</button></div>`}
    </div>`).join('')
    : '<p class="muted">The PM agent has not triaged this ticket yet.</p>';
  return crumb(['Tickets', 'tickets'], t.id) + pageHead(esc(t.title), `${ticketsSourceBadge(t.source)} ${ticketsStatusBadge(t.status)}`, traceBtn(t.id))
    + `<div class="grid r-2" style="grid-template-columns:minmax(0,1.3fr) minmax(300px,1fr);align-items:start">
      <div class="grid">
        <div class="card">
          <p style="white-space:pre-wrap;color:var(--text2);margin-bottom:14px">${esc(t.text)}</p>
          <div class="kv"><span>Reporter</span><span>${who(t.reporter)}</span><span>Source</span><span>${esc(t.source)}</span><span>Created</span><span>${esc(t.created)}</span>${t.seen ? `<span>Seen in</span><span>${esc(t.seen)}</span>` : ''}</div>
        </div>
        <div class="card">
          <div class="card-h"><h3>Triage</h3><span class="r">${who('pm-agent')}</span></div>
          ${tr ? `<div class="kv" style="margin-bottom:14px">
              <span>Change type</span><span>${ticketsCTBadge(ct)}</span>
              <span>Risk</span><span>${ticketsRiskBadge(tr.risk)}</span>
              <span>Duplicates</span><span>${tr.duplicateOf ? ref(tr.duplicateOf, true) : 'No duplicates found'}</span>
              <span>Affected specs</span><span class="refs" style="justify-content:flex-end">${tr.specs.map(s => ref(s)).join('') || 'None'}</span>
            </div>
            <div class="muted small" style="margin-bottom:6px">Process path</div>
            <div class="refs">${ct ? ct.path.map(s => stageBadge(s)).join('') : ''}</div>
            ${ct && ct.note ? `<div class="callout t-${ct.tone}" style="margin-top:12px">${ic('info')}<span>${esc(ct.note)}</span></div>` : ''}`
          : `<div class="empty" style="padding:22px 10px"><span>Nothing triaged yet. The PM agent reads the ticket and picks the process path.</span><button class="btn primary sm" data-act="ticketsTriage" data-id="${t.id}">${ic('sparkles')}Triage with PM Agent</button></div>`}
        </div>
        <div class="card">
          <div class="card-h"><h3>Follow-up questions</h3><span class="r muted small">${answered}/${tr ? tr.questions.length : 0} answered</span></div>
          ${questions}
        </div>
      </div>
      <div class="grid">
        <div class="card">
          <div class="card-h"><h3>${ic('git-fork')}Became</h3></div>
          ${t.links.length ? `<div class="rows">${t.links.map(l => { const n = byId(l) || {}; return `<div>${ref(l, true)}<span class="ml">${n.status ? statusBadge(n.status) : ''}</span></div>`; }).join('')}</div>`
            : '<p class="muted">Nothing yet. When the PM agent opens a change request or a decision, it shows up here.</p>'}
          <div class="sep"></div>
          <div class="card-h"><h3>Trace path</h3></div>
          ${chain.length > 1 ? `<div class="refs">${chain.map(id => ref(id)).join(ic('arrow-right', 'muted'))}</div>` : '<span class="muted">Not triaged yet</span>'}
          <div class="mt-s">${traceBtn(t.id)}</div>
        </div>
      </div>
    </div>`;
}

/* new ticket: one friendly form, live triage preview on the right */
function ticketsNew() {
  return crumb(['Tickets', 'tickets'], 'New') + pageHead('New ticket', 'Say what you need in plain words. The PM agent reads it and picks the right path.')
    + `<div class="grid r-2" style="grid-template-columns:minmax(0,1fr) minmax(300px,1fr);align-items:start">
      <div class="card">
        <div class="field"><label for="tkt-text">What do you need?</label>
          <textarea id="tkt-text" class="input" rows="6" placeholder="e.g. Two pilot vendors have 200+ slots each and want to import them from a spreadsheet." oninput="ACT.ticketsPreview(this)"></textarea></div>
        <div class="field"><label for="tkt-seen">Where did you see it? <em>optional</em></label>
          <input id="tkt-seen" class="input" placeholder="e.g. Slack #travel-ops, a customer call"></div>
        <div class="field"><label>Screenshot <em>optional</em></label>
          <div style="border:1.5px dashed var(--border);border-radius:10px;padding:18px;text-align:center;color:var(--muted);font-size:12px">${ic('image-plus')}<div>Drop a screenshot here, or click to add one</div></div></div>
        <div class="flex" style="justify-content:flex-end"><button class="btn ghost" data-go="tickets">Cancel</button><button class="btn primary" data-act="ticketsSubmit">${ic('send')}Create ticket</button></div>
      </div>
      <div class="card">
        <div class="card-h"><h3>Triage preview</h3><span class="r">${who('pm-agent')}</span></div>
        <div id="tkt-preview">${ticketsPreviewHtml('')}</div>
      </div>
    </div>`;
}

view('tickets', {
  title: p => p === 'new' ? 'New ticket' : (ticketsFind(p)?.title || 'Tickets'),
  icon: 'ticket',
  render: p => p === 'new' ? ticketsNew() : p ? ticketsDetail(p) : ticketsList(),
});

ACT.ticketsFilter = (el, i) => { TICKETS_FILTER = i; refresh(); };
ACT.ticketsPreview = el => { const box = $('#tkt-preview'); if (box) { box.innerHTML = ticketsPreviewHtml(el.value); icons(); } };

/* creates TKT-n (n = next free number), status needs-info with 1-2 generated questions, then opens it */
ACT.ticketsSubmit = () => {
  const text = ($('#tkt-text')?.value || '').trim();
  if (!text) return toast('Describe what you need first', 'circle-alert');
  const g = ticketsGuess(text), type = g ? g.id : 'feature';
  const id = 'TKT-' + (Math.max(...TICKETS.map(t => +t.id.split('-')[1])) + 1);
  const seen = ($('#tkt-seen')?.value || '').trim();
  const title = ticketsTitleOf(text);
  TICKETS.push({
    id, title, source: 'PocketFoundry', reporter: 'dhanush', created: 'just now', status: 'needs-info', text, seen: seen || null,
    triage: { changeType: type, specs: [], duplicateOf: null, risk: ticketsRiskOf(text, type), questions: TICKETS_QUESTIONS[type].slice(0, 2).map(([q]) => [q, null]) },
    links: [],
  });
  logEvent('dhanush', 'ticket.created', id, title);
  toast(`${id} created. The PM agent will ask a few questions.`, 'ticket');
  go('tickets/' + id);
};

/* a ticket with no triage yet (TKT-24): the PM agent proposes a path and one question */
ACT.ticketsTriage = el => {
  const t = ticketsFind(el.dataset.id);
  if (!t || t.triage) return;
  t.triage = { changeType: 'feature', specs: [], duplicateOf: null, risk: 'low', questions: [['Which screens first: agency, vendor or both?', null]] };
  t.status = 'needs-info';
  logEvent('pm-agent', 'ticket.triaged', t.id, 'Feature · no spec yet · 1 question');
  toast('Triaged as a feature. The PM agent has one question.', 'sparkles');
  refresh();
};

/* stores one answer; when every question is answered on a needs-info ticket, it becomes triaged */
ACT.ticketsAnswer = el => {
  const t = ticketsFind(el.dataset.id), i = +el.dataset.i;
  const val = (el.closest('[data-q]')?.querySelector('input')?.value || '').trim();
  if (!t || !t.triage || !val) return toast('Type an answer first', 'circle-alert');
  const q = t.triage.questions[i];
  q[1] = val;
  logEvent('dhanush', 'ticket.answered', t.id, q[0]);
  if (t.status === 'needs-info' && t.triage.questions.every(([, a]) => a)) { t.status = 'triaged'; toast(`${t.id} triaged. All questions answered.`); }
  else toast('Answer saved');
  refresh();
};
