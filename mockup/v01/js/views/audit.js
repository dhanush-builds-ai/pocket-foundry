/* Audit Log: append-only, hash-chained. Reads EVENTS and verifyChain() from data.js. */

const AUDIT_FILTERS = [
  () => true,
  e => PEOPLE.some(p => p.id === e.who),
  e => isAgent(e.who),
  e => e.action.startsWith('gate.'),
  e => e.action.startsWith('decision.') || nodeType(String(e.target)) === 'DEC',
];
let AUDIT_FILTER = 0, AUDIT_Q = '';
/* Simulated tampering. `original` is the untouched detail string, so Restore puts it back exactly. */
let AUDIT_TAMPERED = null;

function AUDIT_filtered() {
  const q = AUDIT_Q.trim().toLowerCase();
  return EVENTS.map((e, index) => ({ e, index })).reverse().filter(({ e }) =>
    AUDIT_FILTERS[AUDIT_FILTER](e) && (!q || [e.who, e.action, e.target, e.detail].join(' ').toLowerCase().includes(q)));
}
function AUDIT_rowsHtml() {
  const bad = verifyChain(), rows = AUDIT_filtered();
  if (!rows.length) return `<tr><td colspan="7"><div class="empty">${ic('search')}No events match this filter</div></td></tr>`;
  return rows.map(({ e, index }) => `<tr class="${index === bad ? 'row-bad' : ''}">
    <td class="mono small muted">${e.seq}</td>
    <td class="nowrap small">${esc(e.ts)}</td>
    <td><div class="flex">${who(e.who)}${kindBadge(e.who)}</div></td>
    <td class="mono small">${esc(e.action)}</td>
    <td>${byId(e.target) ? ref(e.target) : `<span class="mono small">${esc(e.target)}</span>`}</td>
    <td class="small">${esc(e.detail)}</td>
    <td class="hashcell nowrap">${esc(e.prev)} → ${esc(e.hash)}</td>
  </tr>`).join('');
}
function AUDIT_update() {
  $('#auditRows').innerHTML = AUDIT_rowsHtml();
  $('#auditCount').textContent = `${AUDIT_filtered().length} of ${EVENTS.length} events`;
  icons();
}

ACT.auditFilter = (b, i) => { AUDIT_FILTER = i; AUDIT_update(); };
ACT.auditVerify = () => {
  const bad = verifyChain();
  if (bad === -1) toast(`Chain intact · ${EVENTS.length} events verified`, 'shield-check');
  else toast(`Tampering detected at event #${EVENTS[bad].seq}`, 'shield-alert');
};
ACT.auditTamper = () => {
  if (AUDIT_TAMPERED) return;
  const index = EVENTS.findIndex(e => e.action === 'gate.approved' && e.target === 'SPEC-1');
  AUDIT_TAMPERED = { index, original: EVENTS[index].detail };
  EVENTS[index].detail = 'Spec ready → Architecture (review skipped)';
  refresh();
  toast(`Event #${EVENTS[index].seq} edited in place`, 'shield-alert');
};
ACT.auditRestore = () => {
  if (!AUDIT_TAMPERED) return;
  EVENTS[AUDIT_TAMPERED.index].detail = AUDIT_TAMPERED.original;
  AUDIT_TAMPERED = null;
  refresh();
  if (verifyChain() === -1) toast('Event restored · chain intact', 'shield-check');
  else toast('Restore did not verify', 'shield-alert');
};
ACT.auditExport = () => toast(`Exported ${EVENTS.length} events to events.jsonl`, 'download');

view('audit', {
  title: 'Audit Log', icon: 'shield-check',
  render: () => {
    const bad = verifyChain(), ok = bad === -1, tone = ok ? 'green' : 'red';
    const badSeq = ok ? 0 : EVENTS[bad].seq;
    return `
    ${pageHead('Audit Log', 'Append-only, hash-chained record of every human and agent action.', `
      <button class="btn" data-act="auditVerify">${ic('shield-check')}Verify chain</button>
      ${AUDIT_TAMPERED
        ? `<button class="btn danger" data-act="auditRestore">${ic('undo-2')}Restore</button>`
        : `<button class="btn" data-act="auditTamper">${ic('flask-conical')}Simulate tampering</button>`}
      <button class="btn primary" data-act="auditExport">${ic('download')}Export (JSONL)</button>`)}
    <div class="card mb flex" style="gap:16px;border-color:var(--cd)">
      ${tile(ok ? 'shield-check' : 'shield-alert', tone, 'lg')}
      <div class="grow">
        <div style="font-size:20px;font-weight:600;letter-spacing:-.4px;color:var(--ct)">${ok ? `Chain intact · ${EVENTS.length} events` : `Tampering detected at event #${badSeq}`}</div>
        <div class="small muted">${ok ? 'Each event hashes the one before it. No edits detected.' : `Event #${badSeq} no longer matches its stored hash, so later events cannot be verified against it.`}</div>
      </div>
      ${badge(ok ? 'Intact' : 'Broken', tone, true)}
    </div>
    <div class="callout t-blue mb">${ic('database')}<div>Stored in the repo as <span class="mono">.foundry/events.jsonl</span>. Each event hashes the previous one, so edits are detectable.</div></div>
    <div class="card flush">
      <div class="flex" style="padding:12px 14px;border-bottom:1px solid var(--border2);flex-wrap:wrap">
        ${seg(['All', 'Humans', 'Agents', 'Gates', 'Decisions'], { active: AUDIT_FILTER, on: 'auditFilter' })}
        <input id="auditQ" class="input" style="flex:1;min-width:200px;max-width:320px" placeholder="Search actor, action, target, detail…" value="${esc(AUDIT_Q)}">
        <span class="xs muted nowrap ml" id="auditCount">${AUDIT_filtered().length} of ${EVENTS.length} events</span>
      </div>
      <div class="tscroll"><table class="table">
        <thead><tr><th>Seq</th><th>Time</th><th>Actor</th><th>Action</th><th>Target</th><th>Detail</th><th>prev → hash</th></tr></thead>
        <tbody id="auditRows">${AUDIT_rowsHtml()}</tbody>
      </table></div>
    </div>`;
  },
  mount: () => {
    $('#auditQ')?.addEventListener('input', e => { AUDIT_Q = e.target.value; AUDIT_update(); });
  },
});
