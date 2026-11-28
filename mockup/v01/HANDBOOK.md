# PocketFoundry v0.1 mockup — builder handbook

PocketFoundry is an **opinionated, open-source agentic SDLC** for **greenfield** projects, built on the
ASDLC practices (https://asdlc.io). Nothing can bypass the process: every change flows
Setup → Discovery → Spec → Architecture → Plan → Build → Review → Release, through **gates**.
An AI PM agent guides the human step by step (like a PM and dev writing a PRD together).
Everything is **traceable** (Vision → Spec → BDD Scenario → ADR → PBI → Commit → Finding → Test → Release),
with **cost and time on every node**, **humans and agents as equal assignees**, **adversarial review** almost
everywhere (critic model family ≠ author family), and a **hash-chained audit log**.
Stack shown in the UI: Gas City (orchestration), Beads (work in git), LiteLLM + OpenRouter (model gateway and
cost metering), Claude Code / Codex / any CLI agent (builders), Semgrep + gitleaks + OSV (security), BMAD (spec templates).

## Files (do not edit files you were not assigned)
- `js/data.js` — **the single source of truth**. Read it fully before writing a view. Never copy data into views; derive everything from it.
- `js/core.js` — helpers, router, delegation. Read it fully.
- `css/app.css` — all styles. Use existing classes. If you truly need a style, put a small `<style>` block in your view's render output is NOT allowed — use inline `style=""` attributes sparingly instead.
- `js/views/<yours>.js` — the only file(s) you write.
- Style reference: `/Users/dhanush/Documents/pocket-foundry/js/views/factory.js` and `quality.js` (the previous mockup) show the visual idiom and component usage. Match that look: Inter, white cards, 12px radius, tone badges, dense but calm.

## How a view works
```js
view('backlog', {               // route name = first segment of the hash: #backlog/PBI-102
  title: 'Backlog', icon: 'list-checks',   // icon = lucide name, used in the palette
  nav: 'backlog',               // optional: which sidebar item to highlight (defaults to route name)
  render: param => `...html...`,// MUST return a string. param = rest of the hash ('' or 'PBI-102')
  mount: param => {},           // optional: runs after render (attach live() tickers, drag handlers)
});
ACT.backlogAssign = (el, event) => { ... };   // click handler: <button data-act="backlogAssign" data-id="PBI-102">
```
- **Prefix every ACT name with your view name** (e.g. `ACT.traceSelect`, `ACT.costExport`) to avoid collisions.
- Top-level `const`/`let`/function names must also be **unique across files** — prefix them too (e.g. `const TRACE_COLS`, `function traceLayout()`). All files share one global scope.
- After mutating data in an ACT handler, call `refresh()` (re-renders current route, keeps scroll) or update a node's innerHTML then call `icons()`.
- Record every human action that changes state with `logEvent(actorId, action, targetId, detail)` (it appends to the hash-chained audit log), e.g. `logEvent('dhanush', 'gate.approved', 'GATE-13', 'Review passed')`.
- Escape any user-typed text with `esc()` before inserting into HTML.
- `prompt()` is acceptable for quick text input in a mockup.

## Delegated attributes (handled by core.js — no listeners needed)
- `data-go="specs/SPEC-1"` navigate · `data-act="name"` call `ACT.name(el, e)` · `data-toast="msg"` show toast
- `data-pick="group"` toggles `.sel` among elements with the same group
- Tabs: `tabs(['A','B'], { group: 'g' })` + `pane('g', 0, html)` / `pane('g', 1, html)` auto-switch.
  `tabs(items, { on: 'actName' })` calls `ACT.actName(button, index)`. `seg()` is the pill variant. Items can be `['Label', count]`.
- `data-menu="id"` toggles `#id.menu`.

## Helpers (core.js) — use them, don't reinvent
- `ic(name, cls)` lucide icon · `badge(text, tone, dot, cls)` · `bar(pct, tone, cls)` (`cls:'thin'`) · `ring(pct, tone, size)`
- `tile(icon, tone, cls)` coloured icon square (`'sm'`, `'lg'`, `'solid'`, `'round'`) · `avatar(txt, tone, cls)`
- `tabs`, `seg`, `pane` · `pros(list)` (items starting with `-` render as cons) · `pageHead(title, sub, actionsHtml)` · `crumb(['Specs','specs'], 'SPEC-1')`
- `money(n)` → `$3.45` · `hrs(n)` → `2.6h` · `esc(s)`
- **Entities:** `ref(id, withTitle)` clickable coloured chip for ANY node id — **use it for every id you display**.
  `traceBtn(id)` → "Trace" button opening the Trace Explorer at that node. `who(idOrAssignee)` avatar+name for agents or humans.
  `kindBadge(actorId)` Agent/Human badge. `statusBadge(status)` · `stageBadge(stageId)`.
- `sdlcStepper(currentStageId, { path, onClick })` — stage stepper with done/current/locked states. `gateChecklist(stageId, [1,0,1,...])`.
- `msg({ me:true, html })` or `msg({ who, icon, tone, time, html, extra })` chat bubble.
- `openDrawer(html)` + `drawerHead(icon, tone, title, sub)` side drawer; drawer body `<div class="drawer-b">`, footer `<div class="drawer-f">`.
- `toast(msg, icon)` · `live(fn)` runs fn every 3s while your view is open.

## Data API (data.js)
Arrays: `PROJECT, PEOPLE, AGENTS, STAGES, CHANGE_TYPES, VISION, CONSTITUTION, SPECS (each has .scenarios[]), ADRS, PBIS, COMMITS, FINDINGS, TESTS, DECISIONS, CRS, GATES, RELEASES, ROUTES, SDLC_YAML, EVENTS`.
Functions: `byId(id)`, `actor(id)`, `isAgent(id)`, `nodeType(id)` → 'SPEC'|'PBI'|..., `TYPE_META[type]` → `[label, icon, tone]`,
`stageIdx(id)`, `stageOf(id)` (core), `LINKS()` → `[[from, to, kind]]`, `children(id)`, `parents(id)` → `[{id, kind}]`,
`descendants(id)`, `ancestors(id)` → Set, `rollup(id)` → `{cost, agentH, humanH, hours, nodes}`, `totals()`,
`costByAssignee()` → `{actorId: {cost, hours, pbis}}`, `costByStage()` → `{stageId: cost}`, `ownCost(node)`, `ownHours(node)`,
`logEvent(who, action, target, detail)`, `verifyChain()` → -1 if intact else index of first broken event, `fnv(str)`.
PBI `assignee` is `{kind:'agent'|'human', id}` or `null`. Humans have hours but cost 0.

## CSS classes worth knowing
Layout: `grid g2 g3 g4 g5`, `col`, `flex`, `grow`, `ml`, `mt mt-s mb mb-s`, `r-2` (2-col collapses <1100px), `card`, `card flush`, `card soft`, `card-h` (+ `.r` for right side), `card-sub`.
Text: `muted m2 small xs b mono nowrap`. Lists: `rows` (children are rows with dividers), `item` (bordered row; `.sel`), `kv` (key/value grid), `tl` timeline (`<li class="t-blue"><span class="dot fill"></span>…`).
Inputs: `input` (also on select/textarea), `switch` (`<label class="switch"><input type="checkbox"><span></span></label>`), `check`, `chip`/`chips`, `btn` (`primary soft ghost danger sm lg icon block`).
Other: `table` (+ wrap in `tscroll`), `selcard` (+ `.tick` child, `.sel`), `radio`, `callout t-blue`, `stat-tile t-red`, `kpi` (`small` + `.v`), `term` (dark log), `code` (+ `.fh`, `pre`, `.ln add/del`), `yaml`, `board/lane/kcard`, `flow/flow-col/flow-card`, `graph/gnode`, `gate-list`, `lock-note`, `empty`, `pill-n`, `ref`, `refs`, `who`, `stackbar`, `legend`, `donut`, `sep`.
Tones for everything: `t-blue t-green t-orange t-purple t-red t-gray t-teal t-pink t-sky t-dark`.

## Quality bar
- Look like a real, polished product (see previous mockup). Every screen: `pageHead` (or crumb + head), then cards.
- Use real data relationships. E.g. a PBI detail shows its spec (`ref(pbi.spec, true)`), scenarios, ADRs, commits (`children`), findings, tests, cost and hours.
- No `undefined`, `NaN`, `[object Object]` in output. Guard optional fields.
- Must work at 1440px wide; grids should not overflow (use `minmax(0,1fr)` and `tscroll` for tables).
- **Verify before you finish:** `node --check js/views/<file>.js` and `node test/render.js <your routes...>` from the `v01/` folder must print `ok` for each route.

---
# Screen specs

## home.js → `home`
"Factory floor" for the SDLC. Head: project name, desc, actions: `New request` (go `guide/new`), `Trace` (go `trace`).
1. KPI row (g4): Specs in flight (SPECS not released), Pending in Inbox (pending DECISIONS+GATES+CRS → go inbox), Spent `money(totals().cost)` of `$PROJECT.budget` with bar, Time agent vs human (`totals()`).
2. **SDLC Flow board** (the centrepiece): one column per STAGE (`.flow` / `.flow-col`), header = stage icon+name, under it `ic('lock')` + gate name. Cards (`.flow-card`, draggable) = SPECS in that stage: id ref, title, type badge, version, `rollup(id).cost` and hours, count of open findings targeting the spec or its PBIs. Drag a card to the **next** column → if the spec's GATE for its current stage is `passed` move it, else **deny**: column flashes `.deny`, toast "Blocked by gate “Spec ready”: N checks failing — approve it in Inbox", and `logEvent('dhanush','gate.bypass_denied',specId, ...)`. Dragging backwards or skipping columns is always denied ("Process can't be skipped"). Clicking a card goes to `specs/<id>`.
3. Two-column row: **Needs you** (pending DECISIONS, GATES, CRS as `.item` rows with ref + title → inbox/<id>) and **Recent activity** (last 6 EVENTS reversed, as `tl` with `who()` and ref(target) if it is a node id).
4. **Drift warnings** card: computed — scenarios without tests (`sc.test` null), PBIs without assignee, open high findings, specs in build/review with failing tests (TESTS status failing). Each row: icon, text, refs.

## guide.js → `guide` and `guide/new`
The AI PM agent guides the human through writing a spec — one question at a time, like a PM and dev drafting a PRD. 3 columns (`grid`, `grid-template-columns: minmax(280px,1fr) minmax(0,1.4fr) 300px`, add class `r-2`):
- Left: **Interview** card (chat): PM Agent (`AGENTS` pm-agent) messages with `msg()`. A scripted QUESTIONS list (6–8 steps: problem, users, success metrics, scope, non-goals, stories → BDD scenarios, open questions). Each question shows 2–3 **suggested answers as `selcard`s** (pick one) + "Write my own" input. Answering appends the user bubble, the next PM question, and fills the live doc section. Include one moment where the **Architect Agent** interjects with a developer question (e.g. locking/concurrency) and one where the **Critic Agent** challenges a vague answer ("'fast' — what is the p95 target?") — adversarial requirement review.
- Middle: **Live spec document** being written: sections (Problem, Users, Success metrics, Scope, Non-goals, Stories & BDD scenarios in Given/When/Then, Open questions), each with a status badge Draft / Agreed / Needs input. Sections the user edits are contenteditable.
- Right: **Readiness** card: `gateChecklist('spec', states)` updating as answers land + a readiness % ring; ASDLC practices applied (Living Specs, Domain-Driven Specification, Adversarial Requirement Review) as chips; button **Request "Spec ready" gate** — disabled until all checks pass; when clicked: toast, `logEvent`, push a new pending GATE into GATES and go `inbox`.
- `guide/new`: first step is choosing a **change type** from CHANGE_TYPES (selcards with their path rendered as small stage chips; spike shows its note) and a one-line idea; then the interview starts. `guide` (no param) resumes SPEC-3 Agency Search & Booking mid-way (pre-filled answers from SPECS[3], readiness = SPEC-3 `.checks`).

## define.js → `vision`, `specs`, `adrs`
- `vision`: two cards side by side. **Product Vision** (VISION: statement big, users, "taste" bullets, metrics table, status, approvedBy via who(), version, cost) and **Agent Constitution** (CONSTITUTION rules as rows with category badge; note "Rendered to AGENTS.md (Codex, OpenHands) and CLAUDE.md (Claude Code)" with a small code preview of the generated AGENTS.md). Buttons: "Propose change" → creates a toast + logEvent (approved artifacts change only via change request).
- `specs`: left list of SPECS (`item`s: ref, title, stageBadge, status) ; right detail for selected (param or first): crumb, title, version, status, owner who(), `sdlcStepper(spec.stage)`, summary, success metrics, non-goals, open questions, **BDD scenarios** as Given/When/Then cards each with its test `ref` + test status (or "No test yet" warning), linked ADRs (from LINKS), PBIs table (ref, title, assignee who(), status, cost, hours), findings targeting the spec, rollup cost/time box, `traceBtn`. Approved specs show a lock note "Approved — edits go through a Change Request" with a `Request change` button (prompt for reason → add a CR to CRS with status pending, logEvent, toast, go inbox/<newId>).
- `adrs`: list + detail like specs. ADR detail: status, context, decision, consequences, alternatives considered, linked specs/PBIs/decision refs, critic findings on it, approvedBy, cost. Proposed ADRs show "Awaiting decision <ref(DEC)>" and an Accept button that is **disabled while the linked decision is pending** (title explains why). Note at top: "ADRs are immutable — superseding creates a new ADR (ASDLC: The ADR)".

## backlog.js → `backlog` (Backlog / PBIs)
Board view (default) + Table view via `seg(['Board','Table'], {group:'bl'})`. Board lanes = todo, in-progress, review, blocked, done (`board`/`lane`/`kcard`). Card: ref(PBI), title, type badge (spike orange), spec ref, assignee `who()` with kindBadge, est vs actual hours, cost, Ralph iterations `n/cap`. Filters chips: All / Agents / Humans / Spikes. Clicking a card opens a **drawer** with PBI detail: spec + scenarios refs, ADR refs, "Definition of done" (its scenarios' Given/When/Then), assignee selector (`select` of AGENTS builders + PEOPLE; changing it updates the PBI, logEvent, toast), budget cap, commits list (children), findings, tests, spike note if any ("cannot merge"), and `traceBtn`. Param `backlog/PBI-102` opens that drawer on mount. A "+ Add PBI" button that refuses to create a PBI without choosing a spec (select) — the rule "every PBI links to a spec section" is visible.

## runs.js → `runs` and `runs/<PBI-id>`
Execution view of PBIs being built (status in-progress or review, default PBI-102). Left: list of active runs (`item`: ref, title, who(), runtime from AGENTS.runtime e.g. "Claude Code", iterations). Main for the selected PBI:
- Head with crumb, title, statusBadge, runtime + model + LiteLLM alias chip (find ROUTES whose `use` mentions the agent), buttons Pause / Stop (toast + logEvent).
- **Ralph loop** strip: iterations 1..cap as steps (done ✓ / current spinner / remaining), each with what failed and was fixed (make plausible text), plus budget used `money(pbi.cost)` of `$5.00` cap bar.
- **Micro-commits** list (children commits): sha, message, by who(), +/-.
- Live log (`term`) that streams lines via `live()` (e.g. "[gas-city] formula build.feature step 4/6", "[litellm] builder → anthropic/claude-sonnet-5 1,840 tok $0.012 tags: pbi=PBI-102", "[pytest] SC-1.2 passed").
- "Linked" card: spec ref, scenarios, tests with status, findings.

## reviews.js → `reviews` and `reviews/<target-id>`
All review findings (FINDINGS) — adversarial (critic), constitutional, semgrep, gitleaks, osv, experience. Top: stat tiles by status (open / disputed / resolved) and by kind. A callout explaining the protocol: "Critic model family ≠ author family · max 3 rounds · block on high · disputes escalate to a human decision". Filter by kind (seg). Table: id, target ref, kind badge, severity statusBadge, title, **author model → critic model** (e.g. "Claude Sonnet 5 → GPT-5"), round, status, cost. Click row → drawer with detail, evidence (mono), fix commit ref, escalation ref, and actions: Accept risk (requires prompt reason, logEvent), Mark resolved, Escalate (creates pending DECISION). `reviews/<target>` pre-filters to that target (PBI/SPEC/ADR). Also a small "Quality gates" card for the Review stage using `gateChecklist('review', computed)` where checks are computed from FINDINGS/TESTS for SPEC-1.

## inbox.js → `inbox` and `inbox/<id>`
Everything waiting for a human, one queue: pending GATES, DECISIONS, CRS (+ resolved under a "History" tab). Left queue (`item`s with type tile, ref, title, age). Right detail by type:
- **Gate**: subject spec ref, stage, `gateChecklist(stage, checks)` (SPEC-3 uses its `.checks`; others all true), approver who(). Approve button **disabled when any check fails** ("Gates can't be bypassed — fix the failing checks"). Approve → status passed, move spec to next stage (`spec.stage = STAGES[idx+1].id`), logEvent, toast, refresh.
- **Decision**: question, options as selcards with pros (`pros()`), agent recommendation callout, target ref, "Choose X" buttons → status resolved, chosen, logEvent; if target is an ADR set ADR status Accepted.
- **Change request**: reason, diff lines (+/-) in a code block, **impact analysis** (PBIs refs, tests count, est cost & hours, stages it reopens), Approve / Reject (logEvent).

## trace.js → `trace` and `trace/<node-id>` — THE CENTREPIECE
Trace Explorer. Head: title, sub "Every artifact, decision, line of code and dollar — linked."
- Top: focus picker (select of SPECS + "Whole project") and a search input to jump to any id.
- **Graph** (`.graph` container, nodes absolutely positioned `.gnode`, edges drawn in an `svg.edges` with cubic bezier paths). Layout in columns by type: Vision | Spec | Scenario | ADR & Decision | PBI | Commit / Finding / Test | Release. Show the focused subgraph: for `trace/<id>` the node, all `ancestors(id)` and all `descendants(id)`; for `trace` (no param) focus SPEC-1. Node card: type label + ref-style id, title, status badge, and `money(ownCost)` · `hrs(ownHours)` in small text, border colour = type tone (`t-*` class on node). Edge label kind on hover via `<title>`. Clicking a node selects it (highlight its ancestors+descendants, dim others) and updates the side panel; double-click / "Focus" re-roots the graph (`go('trace/'+id)`).
- **Side panel** for selected node: type, title, status, actor who(), own cost/time, **rollup** cost/time of its subtree (`rollup(id)`: agent vs human hours, nodes count), upstream chain as breadcrumb refs (path to VIS-1), direct children grouped by link kind, "Open" button (go routeFor via ref), and "Export trace (JSON)" (toast).
- **Integrity** strip below graph: counts of broken links: scenarios without tests, PBIs without commits that are done, commits all reference PBIs ✓ (all COMMITS have pbi), findings unresolved.

## cost.js → `cost`
Cost & Time. KPI row: total spent, budget remaining, agent hours, human hours, cost per spec avg. Tabs: **By spec** (table: spec ref+title, stage, PBIs count, cost, agent h, human h, bar of share; uses `rollup`), **By assignee** (`costByAssignee`, who() + kindBadge, cost, hours, PBIs), **By stage** (`costByStage`, horizontal bars per stage with stage tone), **By model** (from ROUTES joined with AGENTS models: estimate split), **Estimate vs actual** (PBIs est vs actual hours with over/under badges). Buttons: "Export client report (PDF)" and "Export audit pack" (toast + logEvent). A callout "Costs metered by LiteLLM — every call tagged project/stage/spec/pbi/role/agent".

## audit.js → `audit`
Append-only, hash-chained audit log. Head with a big status: `verifyChain() === -1` → green "Chain intact · N events" else red "Tampering detected at event #k". Table (newest first): seq, ts, actor who() + kindBadge, action (mono), target ref (if node id else text), detail, `prev → hash` (hashcell, 8 chars). Filters: All / Humans / Agents / Gates / Decisions (seg) + search. Buttons: **Verify chain** (toast result), **Simulate tampering** (mutates one event's detail in EVENTS, re-renders: the row from that index gets `.row-bad` and the status turns red; a "Restore" button puts it back), **Export (JSONL)** (toast). Callout: "Stored in the repo as .foundry/events.jsonl — each event hashes the previous one, so edits are detectable."

## settings.js → `settings`, `settings/models`, `settings/agents`, `settings/integrations` (nav: 'settings')
- `settings` = **SDLC Policy**: the stages as a horizontal pipeline with each gate's checks (from STAGES) and toggles that are **locked on** for mandatory checks (show lock icon + tooltip "Mandatory in ASDLC Standard"); change types table (CHANGE_TYPES with path chips); adversarial review settings (stages, critic family rule, max rounds, block on); and the `.foundry/sdlc.yaml` preview (`SDLC_YAML` in a `.yaml` block). Note: "Edits to policy are themselves a change request".
- `settings/models` = **Models & Routing**: LiteLLM gateway status card (http://localhost:4000, connected), OpenRouter connected, the ROUTES table (alias, model, via, used by, $/1M in/out), the rule "critic family must differ from author family" with a small matrix (author family → critic route), budget per PBI and monthly budget inputs, and a note that subscription logins bypass metering (require API keys for audited projects).
- `settings/agents` = **Agents & Runtimes**: AGENTS as cards (icon, name, role, runtime, model, family) and runtime adapters list: Claude Code (connected), Codex CLI (connected), OpenHands (available), Aider (available), "Custom adapter" — each showing the adapter contract (start task in worktree · stream events · return diff + summary · report usage). Gas City card: formulas per stage (e.g. `spec.guided`, `build.feature`, `review.adversarial`) and roles-as-config.
- `settings/integrations` = **Integrations**: Gas City, Beads (work in git: `.beads/`), LiteLLM, OpenRouter, GitHub (branch protection + required check `foundry/trace`), Semgrep CE, gitleaks, OSV-Scanner, BMAD Method (templates, pinned), asdlc.io MCP (`https://asdlc.io/mcp`), Ollama (local). Card per integration with switch + status.

---
# v0.1.1 additions — reduce human cognitive load + tickets

Design principles (apply to every screen below):
1. **Three levels of detail**: one-line `tldr` → one-screen `summary` bullets → full detail collapsed by default (`<details>` or a "Show full detail" toggle). Never open with the full detail.
2. **Review by exception**: show only what needs judgment. Collapse passing checks into one line, e.g. `✓ 14 checks passed` (expandable).
3. **Show what changed, not everything**: render `changed` lines as a compact diff list (`+` green, `~` orange, `−` red).
4. **Risk-routed effort**: every review item shows risk badge (high red / medium orange / low blue) and reading time `~N min`.
5. **Humans read plain English**: short sentences, no jargon walls. (Caveman-style terse text is for agent↔agent only.)

New data in data.js (read it): `TICKETS`, `REVIEW_META` (keyed by node id: `{risk, read, blocks[], tldr, summary[], changed[]}`), `riskRank(r)`, `COMPONENTS`, `COMPONENT_EDGES`, `ASK` (`[question, answer, refs[]]`), `DEBT`, `AGENT_RULES`, new PBI `PBI-106`. New core helper: `pendingReview()` → `[{node, meta}]` sorted by risk then reading time (gates pending/blocked, pending decisions, pending CRs, PBIs in review). New node types `TKT` (route `tickets/<id>`) and `DEBT` (route `reviews/<pbi>`) work with `ref()`.

## desk.js → `desk` and `desk/<id>` (Review Desk — the human's home for reviewing)
- Head: "Review Desk", sub "Only what needs your judgment — ordered by risk." Right: a **review budget** pill: `N items · ~M min` (sum of `meta.read`), and a seg `All / High risk / Quick (≤3 min)`.
- Layout `grid r-2` with columns `minmax(320px,0.9fr) minmax(0,1.6fr)`.
- Left: queue from `pendingReview()` — each `item`: type tile (from TYPE_META), `ref(id)`, the `tldr` (1 line, bold), risk badge, `~N min`, and "blocks" count. Selected item = param or first.
- Right: the **review card** for the selected item, in this order:
  1. Title + ref + risk badge + reading time + `traceBtn`.
  2. **TL;DR** in large text (15px).
  3. **Summary** bullets (3 max).
  4. **What changed** list (`meta.changed`) as compact diff lines.
  5. **Blocking**: refs of `meta.blocks` — "Approving this unblocks …".
  6. **Checks**: for gates use the same checks as inbox (you may call the inbox/reviews helper functions if they exist, e.g. `REVIEWS_gateChecks` — check with `typeof X === 'function'`), else derive from FINDINGS on the node. Show failing checks individually; collapse passing into "✓ N passed".
  7. **Full detail** collapsed: `<details>` with the node's full fields (decision options with pros, CR diff, PBI commits via `children()`).
  8. Actions: for decisions → option buttons (`Choose A/B/C`, recommended one `primary`); gates → Approve (disabled if any check fails, with lock-note reason) ; CRs → Approve / Reject; PBIs → "Approve PR" (disabled while open high findings on it) and "Request changes" (prompt reason). All actions `logEvent(...)`, update the data (decision.status='resolved', chosen; gate.status='passed' & spec moves to next stage; cr.status; pbi.status='done'), toast, then `go('desk')` to the next item.
  9. Small "Open in Inbox" link `inbox/<id>` for the classic view.
- Empty state when nothing pending: "You're all caught up" with a party-popper icon.

## tickets.js → `tickets`, `tickets/<TKT-id>`, `tickets/new`
"Just cut a ticket" — users describe the need; the PM agent triages it into the right process path.
- `tickets`: head "Tickets", sub "Describe what you need. The PM agent routes it through the right process." Button "New ticket" (`tickets/new`). Seg filter All / New / Needs info / Triaged / In progress. List/table of TICKETS: ref, title, source badge (Linear / GitHub Issues / Slack / PocketFoundry), reporter `who()`, change type (from triage, with CHANGE_TYPES icon/tone), risk, status, and what it became (`links` as refs). Click → `tickets/<id>`.
- `tickets/<id>`: two columns. Left: ticket text, reporter, source, created. **Triage card** by PM Agent: detected change type (+ the process path as small stage chips from CHANGE_TYPES.path), affected specs (refs), duplicate check ("No duplicates found" or ref), risk. **Follow-up questions** (1–3): answered ones show the answer; unanswered show an input + "Answer" button → stores the answer, logEvent, toast; when all answered and status was 'needs-info', set status 'triaged'. Right: "Became" — refs of `links` with their titles and statuses, and a mini trace path (ticket → spec → PBI/CR/DEC), plus `traceBtn(id)`. For `TKT-24` (status new, triage null) show a "Triage with PM Agent" button that fills a plausible triage (feature, SPEC-3? no — create no spec; mark as 'needs-info' with question "Which screens first: agency, vendor or both?"), logEvent.
- `tickets/new`: a single, friendly form: big textarea "What do you need?", optional "Where did you see it?" input, optional screenshot dropzone (visual only), and **live triage preview** while typing (simple keyword rules: words like error/500/broken/crash → Bug; add/want/support → Feature; refactor/upgrade/clean → Chore; explore/try/spike → Spike), showing the change type card, its process path, and "The PM agent may ask up to 3 follow-up questions." Submit → push a new ticket into TICKETS (`TKT-25`, `TKT-26`…), status 'needs-info' with 1–2 generated questions, logEvent('dhanush','ticket.created',id,title), toast, go `tickets/<id>`. Escape user text with `esc()`.

## architecture.js → `architecture` and `architecture/<component-id>`
Human-friendly architecture overview generated from ADRs (so diagram and decisions never drift).
- Head: "Architecture", sub "Generated from accepted ADRs. Click a component to see why it exists." Right: seg `Diagram / Decisions`.
- **Diagram** (default): three horizontal layers (Clients, Services, Data) laid out as rows; each COMPONENT is a `node` card (`.node t-<tone>`, use green for components whose ADRs are all Accepted, orange dashed `node dashed` when `proposed`), with icon, name, tech, and a small count of ADRs. Draw COMPONENT_EDGES as SVG lines with labels between layers (positions deterministic: compute from layer row and index; container ~ 860×420; you may use CSS `zoom` to fit like other views or keep it in a horizontally scrollable `tscroll`). Clicking a component selects it (`architecture/<id>`).
- **Side panel** for the selected component (default `api`): name, tech, note; **"Why it exists"** = its ADRs as compact decision cards (ADR title, status badge, the one-line decision, consequences as pros/cons); **"What depends on it"** = specs (refs) + PBIs touching those specs (count) ; **impact radius** sentence, e.g. "Changing this affects 3 specs, 9 PBIs, 6 tests" (compute via descendants of its specs, count by type).
- **Decisions** tab: ADRs as side-by-side cards grouped by status (Accepted / Proposed), each with TL;DR line (`decision`), alternatives as muted chips, linked decision ref and critic finding count. Proposed ones link to `desk/<DEC id>` if a pending decision exists.
- **Ask the architecture** card (always visible, below the diagram): an input + chips of the ASK questions. Clicking a chip or submitting a matching question shows the answer bubble with its refs (grounded). Non-matching free text → reply "I can only answer from recorded decisions. Closest: …" and show the best keyword match.

## Edits to existing files (one agent): settings.js, reviews.js, trace.js
- **settings.js**: add sub-route `settings/rules` → "Agent Rules" page: an intro callout "Rules live in the constitution so every runtime follows them — plugins are just one delivery mechanism". One card per AGENT_RULES entry: icon tile, name, role, summary, **effects** list, **applies to** (who() chips of agents), **delivery per runtime** table (runtime → mechanism), and a switch (on by default; turning Ponytail off shows a warning toast "Diffs get larger — review time goes up"). Also a "Human vs agent text" card: two columns comparing the same update in Caveman style (agent↔agent, e.g. `PBI-102 rd2 F-31 fix ok. F-32 open tenant_id. next: mig 0008.`) vs plain-English human summary. Keep the existing sub-pages working and update the page title function.
- **reviews.js**: add a **Debt ledger** tab/section (seg or tabs) listing DEBT: id ref, PBI ref, file (mono), note, ceiling, upgrade path, owner who(), status badge; buttons "Schedule" (status → scheduled, logEvent) and "Create PBI" (push a new PBI with type 'chore', spec = the debt PBI's spec, status todo; logEvent; toast). Add the Ponytail over-engineering reviewer to the protocol callout ("+ Ponytail over-engineering check"). `reviews/<pbi>` should also show that PBI's debt items.
- **trace.js**: support the new node types. Put `TKT` in the first column with VIS/CON, and `DEBT` in the commit/finding/test column. Ensure `trace/TKT-22` shows TKT-22 → PBI-106 (and its spec SPEC-1 as ancestor of the PBI). No layout regressions for existing routes.
