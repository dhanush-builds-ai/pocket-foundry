/* PocketFoundry v0.1 — architecture overview. Derived from COMPONENTS, COMPONENT_EDGES, ADRS, DECISIONS, FINDINGS, ASK (data.js). */

const ARCH_W = 170, ARCH_H = 92, ARCH_CW = 860;
const ARCH_ROWS = { Clients: 20, Services: 160, Data: 300 };
const ARCH_BANDS = [['Clients', 0], ['Services', 140], ['Data', 280]];
/* ponytail: fixed grid, evenly spaced per row. Ceiling: about 4 nodes per row before labels collide; add an auto-layout when a layer grows past that. */
const ARCH_POS = {};
Object.keys(ARCH_ROWS).forEach(layer => {
  const row = COMPONENTS.filter(c => c.layer === layer);
  row.forEach((c, i) => { ARCH_POS[c.id] = { x: ARCH_CW * (i + 1) / (row.length + 1) - ARCH_W / 2, y: ARCH_ROWS[layer] }; });
});
/* ponytail: consequence pros/cons are guessed from wording. Upgrade: add a kind field to each ADR consequence. */
const ARCH_CON = /^(must|need|every)\b|\+|\blost\b/i;
const ARCH_STOP = new Set(['what', 'the', 'did', 'does', 'with', 'and', 'for', 'are', 'we', 'if', 'is', 'of', 'to', 'in', 'on', 'how', 'why', 'where', 'use', 'from', 'that', 'this', 'its', 'not', 'can', 'our', 'it']);
const ARCH_HINT = `<div class="callout t-blue">${ic('info')}<div>Pick a question or type your own. Answers cite the decisions they come from.</div></div>`;
const ARCH_LEGEND = `<div class="r xs muted"><div class="legend" style="display:flex;gap:14px"><div style="--c:#16a34a"><i></i>All decisions accepted</div><div style="--c:#f59e0b"><i></i>Decision still proposed (dashed)</div></div></div>`;

const ARCH_pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ARCH_words = s => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 2 && !ARCH_STOP.has(w));
const ARCH_ok = c => !c.proposed && c.adrs.every(id => byId(id)?.status === 'Accepted');
const ARCH_cons = list => list.map(t => (ARCH_CON.test(t) ? '-' + t : t));
const ARCH_refs = refs => `<div class="refs mt-s">${refs.map(r => ref(r)).join(' ')}</div>`;
const ARCH_answer = i => esc(ASK[i][1]) + ARCH_refs(ASK[i][2]);
const ARCH_reply = (q, body) => {
  $('#archAnswer').innerHTML = msg({ me: true, html: esc(q) }) + msg({ icon: 'network', tone: 'green', who: 'Architecture', html: body });
  icons();
};

/* edge geometry: same-row edges run side to side, other edges run bottom to top as a gentle cubic curve. Label sits at the midpoint. */
const ARCH_geom = (a, b) => {
  const A = ARCH_POS[a], B = ARCH_POS[b];
  if (A.y === B.y) {
    const fwd = A.x < B.x, y = A.y + ARCH_H / 2;
    const x1 = fwd ? A.x + ARCH_W : A.x, x2 = fwd ? B.x : B.x + ARCH_W;
    return { d: `M${x1} ${y}L${x2} ${y}`, x: (x1 + x2) / 2, y: y - 8 };
  }
  const x1 = A.x + ARCH_W / 2, y1 = A.y + ARCH_H, x2 = B.x + ARCH_W / 2, y2 = B.y, ym = (y1 + y2) / 2;
  return { d: `M${x1} ${y1}C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}`, x: (x1 + x2) / 2, y: ym };
};

const ARCH_diagram = sel => {
  const bands = ARCH_BANDS.map(([layer, top]) => `<rect x="0" y="${top}" width="${ARCH_CW}" height="132" rx="14" fill="#f8fafc" stroke="#eef2f7"/><text x="14" y="${top + 16}" font-size="9" font-weight="600" letter-spacing="1" fill="#94a3b8">${layer.toUpperCase()}</text>`).join('');
  const wires = COMPONENT_EDGES.map(([a, b, label]) => {
    const g = ARCH_geom(a, b), on = a === sel || b === sel;
    return `<path d="${g.d}" fill="none" stroke="${on ? '#1f6bff' : '#94a3b8'}" stroke-width="${on ? 2 : 1.4}" marker-end="url(#${on ? 'archArrowOn' : 'archArrow'})"/>`
      + `<text x="${g.x}" y="${g.y}" text-anchor="middle" font-size="10" fill="${on ? '#1f6bff' : '#64748b'}" stroke="#fff" stroke-width="4" paint-order="stroke">${esc(label)}</text>`;
  }).join('');
  const nodes = COMPONENTS.map(c => {
    const p = ARCH_POS[c.id], ok = ARCH_ok(c), n = c.adrs.length;
    return `<button class="node t-${ok ? 'green' : 'orange'}${ok ? '' : ' dashed'}${c.id === sel ? ' sel' : ''}" data-go="architecture/${c.id}" title="${esc(c.note)}"
      style="position:absolute;z-index:1;left:${p.x}px;top:${p.y}px;width:${ARCH_W}px;height:${ARCH_H}px;box-sizing:border-box">
      ${ic(c.icon)}<b>${esc(c.name)}</b><small>${esc(c.tech)} · ${ARCH_pl(n, 'ADR')}${c.proposed ? ' · proposed' : ''}</small></button>`;
  }).join('');
  return `<div class="dg" id="archDg" style="width:${ARCH_CW}px;height:420px">
    <svg class="wires" viewBox="0 0 ${ARCH_CW} 420" style="z-index:0">
      <defs>
        <marker id="archArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#94a3b8"/></marker>
        <marker id="archArrowOn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1f6bff"/></marker>
      </defs>${bands}${wires}
    </svg>${nodes}</div>`;
};

const ARCH_ask = () => `<div class="card mt">
  <div class="card-h"><h3>${ic('sparkles')}Ask the architecture</h3><div class="r">${badge('Answers cite recorded decisions', 'gray')}</div></div>
  <div class="chips">${ASK.map(([q], i) => `<button class="chip" data-act="archAsk" data-i="${i}">${esc(q)}</button>`).join('')}</div>
  <form class="flex mt-s" style="gap:8px" onsubmit="return false">
    <input class="input grow" id="archQ" placeholder="Or ask your own question…" autocomplete="off">
    <button class="btn primary" type="submit" data-act="archAskSubmit">${ic('send')}Ask</button>
  </form>
  <div id="archAnswer" class="mt">${ARCH_HINT}</div>
</div>`;

const ARCH_adrMini = a => `<div class="card soft mt-s">
  <div class="flex" style="gap:8px">${ref(a.id)}<b class="small grow">${esc(a.title)}</b>${statusBadge(a.status)}</div>
  <p class="small mt-s">${esc(a.decision)}</p>
  ${pros(ARCH_cons(a.consequences))}
  <details class="mt-s"><summary class="xs muted">Show full detail</summary>
    <p class="xs mt-s">${esc(a.context)}</p>
    <div class="chips mt-s">${a.alternatives.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>
  </details>
</div>`;

const ARCH_panel = sel => {
  const c = COMPONENTS.find(x => x.id === sel);
  const adrs = c.adrs.map(id => byId(id)).filter(Boolean);
  const reach = new Set();
  c.specs.forEach(s => { reach.add(s); descendants(s).forEach(i => reach.add(i)); });
  const cnt = t => [...reach].filter(i => nodeType(i) === t).length;
  const tone = ARCH_ok(c) ? 'green' : 'orange';
  const links = COMPONENT_EDGES.filter(([a, b]) => a === sel || b === sel).map(([a, b, l]) => {
    const out = a === sel, other = COMPONENTS.find(x => x.id === (out ? b : a));
    return `<div class="small mt-s">${out ? 'Uses' : 'Used by'} <a data-go="architecture/${other.id}">${esc(other.name)}</a> <span class="muted">over ${esc(l)}</span></div>`;
  }).join('');
  return `<div class="card">
      <div class="card-h">${tile(c.icon, tone, 'sm')}<div class="grow"><h3>${esc(c.name)}</h3><div class="xs muted">${esc(c.tech)} · ${esc(c.layer)}</div></div></div>
      <p class="small">${esc(c.note)}</p>
      <div class="callout t-blue mt-s">${ic('info')}<div><b>Impact radius</b>Changing this affects ${ARCH_pl(c.specs.length, 'spec')}, ${ARCH_pl(cnt('PBI'), 'PBI')} and ${ARCH_pl(cnt('T'), 'test')}.</div></div>
    </div>
    <div class="card mt">
      <div class="card-h"><h3>Why it exists</h3></div>
      ${adrs.map(ARCH_adrMini).join('') || '<p class="small muted">No recorded decisions yet.</p>'}
    </div>
    <div class="card mt">
      <div class="card-h"><h3>What depends on it</h3></div>
      ${c.specs.map(s => `<div class="mb-s">${ref(s, true)}</div>`).join('')}
      <p class="small mt-s">${ARCH_pl(cnt('PBI'), 'PBI')} touch these specs.</p>
      ${links ? `<div class="mt">${links}</div>` : ''}
    </div>`;
};

const ARCH_adrCard = a => {
  const pending = DECISIONS.find(d => d.target === a.id && d.status === 'pending');
  const findings = FINDINGS.filter(f => f.target === a.id).length;
  const used = COMPONENTS.filter(c => c.adrs.includes(a.id)).map(c => c.name).join(', ') || 'No component yet';
  return `<div class="card">
    <div class="card-h"><h3>${esc(a.title)}</h3><div class="r">${statusBadge(a.status)}</div></div>
    <p class="small">${esc(a.decision)}</p>
    <div class="xs muted mt-s">Used by ${esc(used)}</div>
    <div class="chips mt-s">${a.alternatives.map(x => `<span class="chip">${esc(x)}</span>`).join('')}</div>
    <div class="flex mt-s xs muted" style="gap:12px;flex-wrap:wrap">
      <span>Decision ${a.decision_ref ? ref(a.decision_ref) : '—'}</span>
      <span>${findings ? ARCH_pl(findings, 'critic finding') : 'No critic findings'}</span>
      ${pending ? `<a data-go="desk/${pending.id}">Review ${pending.id}</a>` : ''}
    </div>
    <details class="mt-s"><summary class="xs muted">Show full detail</summary>
      <p class="xs mt-s">${esc(a.context)}</p>${pros(ARCH_cons(a.consequences))}
    </details>
  </div>`;
};
const ARCH_decisions = () => ['Accepted', 'Proposed'].map(st => {
  const list = ADRS.filter(a => a.status === st);
  return `<div class="mt">
    <div class="card-h"><h3>${st} <span class="pill-n">${list.length}</span></h3></div>
    <div class="grid g2">${list.map(ARCH_adrCard).join('')}</div>
  </div>`;
}).join('');

ACT.archAsk = el => {
  const q = ASK[+el.dataset.i];
  if (q) ARCH_reply(q[0], ARCH_answer(+el.dataset.i));
};
ACT.archAskSubmit = () => {
  const q = ($('#archQ')?.value || '').trim();
  if (!q) return;
  const words = new Set(ARCH_words(q));
  let best = -1, score = 0;
  ASK.forEach(([qq, aa], i) => {
    const s = ARCH_words(qq + ' ' + aa).filter(w => words.has(w)).length;
    if (s > score) { score = s; best = i; }
  });
  if (score >= 2) ARCH_reply(q, ARCH_answer(best));
  else if (score === 1) ARCH_reply(q, `I can only answer from recorded decisions. <b>Closest:</b> ${esc(ASK[best][0])}` + ARCH_answer(best));
  else ARCH_reply(q, 'I can only answer from recorded decisions. Try one of the questions above.');
};

/* scale the fixed-size diagram down to the column width */
const ARCH_fit = () => { const w = $('#archWrap'), d = $('#archDg'); if (w && d && w.clientWidth) d.style.zoom = Math.min(1, w.clientWidth / ARCH_CW); };
addEventListener('resize', ARCH_fit);

view('architecture', {
  title: 'Architecture', icon: 'blocks',
  render: param => {
    const sel = COMPONENTS.some(c => c.id === param) ? param : 'api';
    return pageHead('Architecture', 'Generated from accepted ADRs. Click a component to see why it exists.', seg(['Diagram', 'Decisions'], { group: 'archv' }))
      + pane('archv', 0, `<div class="grid r-2" style="grid-template-columns:minmax(0,1fr) minmax(300px,360px);align-items:start">
          <div class="col">
            <div class="card"><div class="card-h"><h3>System map</h3>${ARCH_LEGEND}</div>
              <div id="archWrap" style="overflow:hidden">${ARCH_diagram(sel)}</div>
            </div>
            ${ARCH_ask()}
          </div>
          <div class="col">${ARCH_panel(sel)}</div>
        </div>`)
      + pane('archv', 1, ARCH_decisions());
  },
  mount: () => ARCH_fit(),
});
