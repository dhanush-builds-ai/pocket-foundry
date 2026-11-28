/* Marketing landing page (no app shell) */
const LOGO = `<span class="logo" data-go="landing" style="padding:0"><svg class="logo-mark" viewBox="0 0 28 26" aria-hidden="true"><path d="M2 24V10l6 4V8l6 4V6l6 4V2h6v22z" fill="#f59e0b"/><rect x="6" y="17" width="3" height="3" fill="#fff"/><rect x="12" y="17" width="3" height="3" fill="#fff"/><rect x="18" y="17" width="3" height="3" fill="#fff"/></svg><b>PocketFoundry</b></span>`;
const FLOW = [['Idea', 'lightbulb', 'orange', 260, 10], ['Plan', 'file-text', 'blue', 170, 82], ['Build', 'code-xml', 'green', 150, 154], ['Test', 'flask-conical', 'purple', 170, 226], ['Deploy', 'rocket', 'red', 240, 298]];
const HOW = [
  ['Research & Design', 'Agents research the market and draft an HLD with you.', 'compass', 'purple', 'research'],
  ['Spec & Plan', 'Stories and a work graph are generated from the design.', 'list-checks', 'green', 'spec'],
  ['Build on the Factory Floor', 'Agents implement tasks with live progress and logs.', 'factory', 'orange', 'floor'],
  ['Human in the Loop', 'You decide the trade-offs that matter. Agents do the rest.', 'user-check', 'blue', 'decisions'],
  ['Test & Secure', 'Tests, SAST and quality gates run on every change.', 'shield-check', 'teal', 'testing'],
  ['Deploy & Trace', 'One-click releases with rollback and a full audit trail.', 'rocket', 'red', 'deploy'],
];
view('landing', {
  title: 'From idea to real software', icon: 'globe', bare: true,
  render: () => `
    <header class="land-top">${LOGO}<nav><a data-act="scrollTo" data-t="how">Product</a><a data-act="scrollTo" data-t="pricing">Pricing</a><a data-go="artifacts">Docs</a><a data-toast="v0.1.0 — first public preview">Changelog</a></nav>
      <span class="ml"></span><button class="btn ghost" data-go="overview">Log in</button><button class="btn primary" data-go="new-project">Sign up</button></header>
    <section class="hero">
      <div>
        ${badge('Now in preview · v0.1.0', 'blue', true)}
        <h1 style="margin-top:16px">From idea<br><span>to real software.</span></h1>
        <p>A managed AI software factory for indie hackers and small teams. Plan, build, test and deploy with human-in-the-loop and full traceability.</p>
        <div class="flex"><button class="btn primary lg" data-go="new-project">Get started ${ic('arrow-right')}</button><button class="btn lg" data-go="floor">${ic('circle-play')}Watch demo</button></div>
        <div class="flex small muted mt" style="gap:18px">${['No credit card', 'Bring your own models', 'Your repo, your code'].map(t => `<span class="flex" style="gap:6px"><span style="color:var(--green)">${ic('check')}</span>${t}</span>`).join('')}</div>
      </div>
      <div class="flowv" aria-hidden="true">
        <svg viewBox="0 0 520 360" style="position:absolute;inset:0;width:100%;height:100%"><path d="M330 34 C460 40 460 100 300 106 C440 112 440 172 280 178 C440 184 440 244 300 250 C460 256 450 316 320 322" fill="none" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="5 6" class="belt-dash"/></svg>
        ${FLOW.map(([n, i, t, x, y], k) => `<div class="fnode" style="left:${x}px;top:${y}px;animation-delay:-${k * .7}s">${tile(i, t, 'solid')}${n}</div>`).join('')}
      </div>
    </section>
    <section class="feat">${[['Managed infrastructure', 'Sandboxed runners, environments and CI included.', 'server', 'green'], ['Opinionated AI agents', 'Seven specialised roles with battle-tested prompts.', 'bot', 'purple'], ['Human in the loop', 'You approve design, merges and production.', 'user-check', 'orange'], ['From spec to production', 'Every line traces back to a story and a decision.', 'git-branch', 'blue']].map(([t, d, i, c]) => `<div class="card">${tile(i, c, 'lg')}<b class="mt-s" style="display:block;margin-top:12px">${t}</b><p class="small muted mt-s">${d}</p></div>`).join('')}</section>
    <section class="land-sec" style="padding-top:10px">
      <div class="floor" style="box-shadow:0 30px 60px rgba(15,23,42,.08)"><div class="stages">${STAGES.map(stageCard).join('')}</div>${factorySVG()}</div>
    </section>
    <section class="land-sec" id="how"><h2>How the factory works</h2><p class="sub">Six stages. Seven agents. You stay in charge of every decision that matters.</p>
      <div class="grid g3">${HOW.map(([t, d, i, c, r], k) => `<button class="card" data-go="${r}" style="text-align:left"><div class="flex">${tile(i, c, 'lg')}<span class="pill-n ml">${k + 1}</span></div><b style="display:block;margin-top:12px;font-size:14px">${t}</b><p class="small muted mt-s">${d}</p><span class="small" style="color:var(--blue);display:inline-flex;gap:4px;margin-top:10px">See it live ${ic('arrow-right')}</span></button>`).join('')}</div></section>
    <section class="land-sec" id="pricing"><h2>Simple pricing</h2><p class="sub">Bring your own model keys. Pay for the factory, not per seat.</p>
      <div class="grid g3">${[['Hobby', '$0', ['1 project', 'Local runner', 'Community models']], ['Pro', '$49', ['5 projects', 'Cloud sandbox runners', 'Human-in-the-loop on Slack', 'Preview environments'], true], ['Team', '$199', ['Unlimited projects', 'Self-hosted runners', 'SSO & audit export', 'Priority support']]].map(([n, p, f, hi]) => `<div class="card" style="${hi ? 'border:2px solid var(--blue);box-shadow:0 20px 40px rgba(31,107,255,.12)' : ''}"><div class="flex"><b style="font-size:15px">${n}</b>${hi ? `<span class="ml">${badge('Most popular', 'blue')}</span>` : ''}</div><div style="font-size:32px;font-weight:700;letter-spacing:-1px;margin:8px 0">${p}<span class="small muted" style="font-weight:400"> / month</span></div>${pros(f)}<button class="btn ${hi ? 'primary' : ''} block mt" data-go="new-project">Start with ${n}</button></div>`).join('')}</div></section>
    <section class="land-sec"><div class="card" style="text-align:center;padding:40px;background:linear-gradient(135deg,#eef4ff,#f3efff);border:0"><h2>Turn your next idea into real software</h2><p class="sub mb">It takes about 5 minutes to set up your first factory.</p><button class="btn primary lg" data-go="new-project">Create your factory ${ic('arrow-right')}</button></div></section>
    <footer class="land-sec flex small muted" style="border-top:1px solid var(--border2);padding-top:20px;padding-bottom:30px">${LOGO}<span class="ml">© 2026 PocketFoundry · Built for builders</span></footer>`,
});
ACT.scrollTo = el => document.getElementById(el.dataset.t)?.scrollIntoView({ behavior: 'smooth' });
