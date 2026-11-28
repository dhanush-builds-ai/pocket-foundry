/* PocketFoundry v0.1 — single trace store. Every screen reads from here; nothing is duplicated in views.
   Node id prefixes: VIS, CON, SPEC, SC (BDD scenario), ADR, PBI, C (commit), F (finding), T (test), DEC, CR, GATE, REL */

const PROJECT = {
  id: 'travel-saas', name: 'travel-saas', desc: 'B2B inventory & booking platform for boutique travel vendors',
  repo: 'dhanushbuildsai/travel-saas', branch: 'main', created: 'Oct 12, 2026', budget: 150, template: 'ASDLC Standard',
};

const PEOPLE = [
  { id: 'dhanush', name: 'Dhanush', role: 'Owner · Product', initials: 'D', tone: 'blue' },
  { id: 'priya', name: 'Priya Nair', role: 'Tech Lead', initials: 'PN', tone: 'teal' },
  { id: 'marco', name: 'Marco Rossi', role: 'Reviewer', initials: 'MR', tone: 'orange' },
];

const AGENTS = [
  { id: 'pm-agent', name: 'PM Agent', role: 'Product Steward · guides specs', runtime: 'Gas City', model: 'Claude Sonnet 5', family: 'anthropic', icon: 'lightbulb', tone: 'orange' },
  { id: 'analyst-agent', name: 'Analyst Agent', role: 'Discovery & research', runtime: 'Gas City', model: 'Gemini 2.5 Pro', family: 'google', icon: 'search', tone: 'sky' },
  { id: 'architect-agent', name: 'Architect Agent', role: 'ADRs & system design', runtime: 'Gas City', model: 'Claude Opus 5.5', family: 'anthropic', icon: 'drafting-compass', tone: 'green' },
  { id: 'builder-claude', name: 'Builder · Claude Code', role: 'Implementation', runtime: 'Claude Code', model: 'Claude Sonnet 5', family: 'anthropic', icon: 'code-xml', tone: 'purple' },
  { id: 'builder-codex', name: 'Builder · Codex', role: 'Implementation', runtime: 'Codex CLI', model: 'GPT-5-Codex', family: 'openai', icon: 'terminal', tone: 'dark' },
  { id: 'critic-agent', name: 'Critic Agent', role: 'Adversarial review (cross-family)', runtime: 'Gas City', model: 'GPT-5 / Claude Opus 5.5', family: 'cross', icon: 'swords', tone: 'red' },
  { id: 'security-agent', name: 'Security Agent', role: 'Semgrep · gitleaks · OSV', runtime: 'CI runner', model: 'Claude Haiku 4.5', family: 'anthropic', icon: 'shield', tone: 'teal' },
];

/* ASDLC stations. Gate checks are the "definition of ready" for leaving the stage. */
const STAGES = [
  { id: 'setup', name: 'Setup', short: 'Constitution & Vision', icon: 'scroll-text', tone: 'gray', asdlc: ['Agent Constitution', 'AGENTS.md', 'Product Vision'],
    gate: 'Foundation approved', checks: ['Agent Constitution approved', 'Product Vision approved', 'AGENTS.md generated for all runtimes'] },
  { id: 'discovery', name: 'Discovery', short: 'Problem & research', icon: 'compass', tone: 'sky', asdlc: ['Agentic Double Diamond', 'Adversarial Requirement Review'],
    gate: 'Problem validated', checks: ['Problem statement written', 'Target users identified', 'Critic challenged assumptions', 'Research sources cited'] },
  { id: 'spec', name: 'Spec', short: 'Living spec + BDD', icon: 'file-check', tone: 'purple', asdlc: ['Living Specs', 'Domain-Driven Specification'],
    gate: 'Spec ready', checks: ['Problem & users defined', 'Measurable success metrics', 'Scope and non-goals explicit', 'Every story has BDD scenarios', 'Open questions resolved or deferred', 'No open high critic findings'] },
  { id: 'architecture', name: 'Architecture', short: 'ADRs', icon: 'network', tone: 'green', asdlc: ['The ADR'],
    gate: 'Design approved', checks: ['ADRs written for each significant decision', 'Critic reviewed every ADR', 'Decisions approved by a human', 'Constitution not violated'] },
  { id: 'plan', name: 'Plan', short: 'PBIs', icon: 'list-checks', tone: 'blue', asdlc: ['The PBI', 'PBI Authoring'],
    gate: 'Ready for build', checks: ['Every PBI links to a spec section', 'Every PBI has a verifiable done', 'Assignee set (agent or human)', 'Estimate and budget cap set'] },
  { id: 'build', name: 'Build', short: 'Ralph loop · micro-commits', icon: 'hammer', tone: 'orange', asdlc: ['Feature Assembly', 'Ralph Loop', 'Micro-Commits', 'Model Routing'],
    gate: 'Build complete', checks: ['All PBIs done or descoped', 'All BDD scenarios have tests', 'CI green', 'Every commit linked to a PBI'] },
  { id: 'review', name: 'Review', short: 'Adversarial + security', icon: 'swords', tone: 'red', asdlc: ['Adversarial Code Review', 'Constitutional Review', 'Experience Modeling'],
    gate: 'Review passed', checks: ['Critic: no open high findings', 'Constitutional review passed', 'Semgrep / gitleaks / OSV clean', 'Human approver signed off'] },
  { id: 'release', name: 'Release', short: 'Ship & learn', icon: 'rocket', tone: 'teal', asdlc: ['The Compound Loop'],
    gate: 'Released', checks: ['Release notes generated', 'Learnings reviewed by a human', 'Audit pack exported'] },
];
const stageIdx = id => STAGES.findIndex(s => s.id === id);

/* Change types — process is mandatory but proportional to the change */
const CHANGE_TYPES = [
  { id: 'product', name: 'New product', icon: 'sparkles', tone: 'purple', path: ['setup', 'discovery', 'spec', 'architecture', 'plan', 'build', 'review', 'release'] },
  { id: 'feature', name: 'Feature', icon: 'circle-plus', tone: 'blue', path: ['spec', 'architecture', 'plan', 'build', 'review', 'release'] },
  { id: 'bug', name: 'Bug', icon: 'bug', tone: 'red', path: ['spec', 'plan', 'build', 'review', 'release'], note: 'Repro + expected behaviour + regression test' },
  { id: 'chore', name: 'Chore', icon: 'wrench', tone: 'gray', path: ['plan', 'build', 'review', 'release'] },
  { id: 'spike', name: 'Spike', icon: 'flask-conical', tone: 'orange', path: ['plan', 'build'], note: 'Sandbox branch — can never merge. Output is an ADR or a spec.' },
];

const VISION = {
  id: 'VIS-1', title: 'Product Vision', version: 'v2', status: 'Approved', approvedBy: 'dhanush', updated: 'Oct 13',
  statement: 'Make off-the-grid experiential travel inventory instantly bookable for travel agencies worldwide.',
  users: [['Boutique vendors', 'Tours, stays, local experiences — manage availability in spreadsheets today'], ['Agency planners', 'Small and mid-sized agencies who book by email and WhatsApp'], ['DMC operators', 'Aggregate 40+ suppliers per destination']],
  taste: ['Calm, dense, professional UI — never playful', 'Vendors update availability in under 2 minutes a day', 'Real-time or it doesn\'t count: no stale inventory'],
  metrics: [['Vendor weekly active', '60%'], ['Search → booking conversion', '8%'], ['p95 search latency', '< 300 ms']],
  cost: 1.85, hours: 1.2,
};
const CONSTITUTION = {
  id: 'CON-1', title: 'Agent Constitution', version: 'v1', status: 'Approved', approvedBy: 'priya', updated: 'Oct 12',
  rules: [
    ['Never merge to main without a linked PBI and a human approval', 'process'],
    ['Every behaviour change ships with a BDD scenario and a test', 'quality'],
    ['Prices are stored in minor units (integers), never floats', 'domain'],
    ['Tenant isolation via row-level security on every table', 'security'],
    ['No secrets in code; read from the vault via env', 'security'],
    ['UI must use design-system tokens only (Experience Modeling)', 'ux'],
    ['Prefer boring technology; new dependencies need an ADR', 'architecture'],
  ],
  cost: 0.62, hours: 0.6,
};

const SPECS = [
  { id: 'SPEC-0', title: 'Project Scaffold & CI', stage: 'release', type: 'chore', version: 'v1', status: 'Released', owner: 'priya', author: 'pm-agent', updated: 'Oct 14',
    summary: 'Monorepo, FastAPI + Next.js skeleton, CI with branch protection and the foundry/trace check.', metrics: [], nonGoals: [], questions: [], scenarios: [
      { id: 'SC-0.1', title: 'CI blocks unlinked commits', given: 'a PR without a PBI reference', when: 'CI runs', then: 'the foundry/trace check fails', test: 'T-01' }],
    specCost: 0.4, specHours: 0.3 },
  { id: 'SPEC-1', title: 'Authentication & Accounts', stage: 'review', type: 'feature', version: 'v3', status: 'Approved', owner: 'dhanush', author: 'pm-agent', updated: '2h ago',
    summary: 'Email and Google OAuth sign-in for agency and vendor users with database-backed sessions that can be revoked.',
    metrics: ['95% of signups complete in under 60 seconds', 'Zero sessions survive a revoke'], nonGoals: ['SAML / enterprise SSO (post-MVP)', 'Passwordless magic links'],
    questions: [['Do vendors need 2FA in MVP?', 'Deferred to v0.3 — owner Priya']],
    scenarios: [
      { id: 'SC-1.1', title: 'Agency user signs up with email', given: 'a visitor on the signup page', when: 'they submit a valid email and password', then: 'an account is created and a verification email is sent', test: 'T-11' },
      { id: 'SC-1.2', title: 'User signs in with Google', given: 'a user with a Google account', when: 'they complete the OAuth consent', then: 'a DB session is created and they land on the dashboard', test: 'T-12' },
      { id: 'SC-1.3', title: 'Revoked session is rejected', given: 'a signed-in user whose session was revoked', when: 'they call any API', then: 'they receive 401 and are signed out', test: 'T-13' },
      { id: 'SC-1.4', title: 'Login is rate limited', given: 'five failed logins in one minute', when: 'a sixth attempt is made', then: 'the request is rejected with 429', test: 'T-14' }],
    specCost: 2.4, specHours: 1.8 },
  { id: 'SPEC-2', title: 'Vendor Inventory Ledger', stage: 'build', type: 'feature', version: 'v2', status: 'Approved', owner: 'dhanush', author: 'pm-agent', updated: 'yesterday',
    summary: 'Vendors create time slots with capacity and price; every change is an immutable ledger entry.',
    metrics: ['Vendor updates availability in < 2 minutes', 'No double-booking under concurrent holds'], nonGoals: ['Channel-manager sync with OTAs (v0.3)'],
    questions: [], scenarios: [
      { id: 'SC-2.1', title: 'Vendor creates a slot', given: 'a verified vendor', when: 'they create a slot with capacity 8 and price 4500', then: 'the slot is listed and a ledger entry is written', test: 'T-21' },
      { id: 'SC-2.2', title: 'Capacity cannot go negative', given: 'a slot with 0 remaining capacity', when: 'a booking is attempted', then: 'it fails with SLOT_FULL', test: 'T-22' },
      { id: 'SC-2.3', title: 'Calendar shows live availability', given: 'a vendor viewing their week', when: 'a booking lands', then: 'the calendar updates within 2 seconds', test: 'T-23' }],
    specCost: 1.9, specHours: 1.4 },
  { id: 'SPEC-3', title: 'Agency Search & Booking', stage: 'spec', type: 'feature', version: 'v1', status: 'In review', owner: 'dhanush', author: 'pm-agent', updated: '20 min ago',
    summary: 'Agencies search live inventory by place and date, hold a slot for 15 minutes and confirm a booking.',
    metrics: ['p95 search < 300 ms', '8% search → booking conversion'], nonGoals: ['Dynamic pricing'],
    questions: [['Do we support partial refunds on cancellation?', 'Open — needs decision'], ['Can a hold be extended once?', 'Resolved: no']],
    checks: [1, 1, 1, 0, 0, 0],
    scenarios: [
      { id: 'SC-3.1', title: 'Agency searches by city and date', given: 'live slots in Lisbon on May 3', when: 'an agency searches Lisbon, May 3', then: 'matching slots are returned in under 300 ms', test: null },
      { id: 'SC-3.2', title: 'Hold expires after 15 minutes', given: 'an agency holds a slot', when: '15 minutes pass without confirmation', then: 'capacity is released', test: null }],
    specCost: 1.1, specHours: 0.9 },
  { id: 'SPEC-4', title: 'Payments & Payouts', stage: 'discovery', type: 'feature', version: 'v0', status: 'Draft', owner: 'dhanush', author: 'analyst-agent', updated: 'today',
    summary: 'Agencies pay by card at booking; vendors receive weekly payouts minus commission.', metrics: [], nonGoals: [], questions: [['Stripe Connect vs. manual payouts?', 'Researching']], scenarios: [], specCost: 0.7, specHours: 0.5 },
  { id: 'SPEC-5', title: 'Vendor Onboarding', stage: 'architecture', type: 'feature', version: 'v2', status: 'Approved', owner: 'dhanush', author: 'pm-agent', updated: 'yesterday',
    summary: 'Self-serve vendor signup with business verification and media upload (photos, PDFs).', metrics: ['Vendor live in < 15 minutes'], nonGoals: ['KYC automation'], questions: [],
    scenarios: [{ id: 'SC-5.1', title: 'Vendor uploads media', given: 'a vendor in onboarding', when: 'they upload 10 photos', then: 'thumbnails are generated and stored per tenant', test: null }], specCost: 1.3, specHours: 1.0 },
  { id: 'SPEC-6', title: 'Booking Notifications', stage: 'plan', type: 'feature', version: 'v1', status: 'Approved', owner: 'priya', author: 'pm-agent', updated: 'today',
    summary: 'Email and webhook notifications for holds, confirmations and cancellations.', metrics: ['Notification sent < 30s after event'], nonGoals: ['SMS'], questions: [],
    scenarios: [{ id: 'SC-6.1', title: 'Vendor notified on booking', given: 'a confirmed booking', when: 'the booking event fires', then: 'the vendor gets an email within 30 seconds', test: null }], specCost: 0.6, specHours: 0.4 },
];

const ADRS = [
  { id: 'ADR-001', title: 'FastAPI + PostgreSQL modular monolith', status: 'Accepted', specs: ['SPEC-0'], author: 'architect-agent', approvedBy: 'priya', date: 'Oct 13',
    context: 'Small team, async-heavy workload (inventory sync), need to ship an MVP in weeks.', decision: 'A single FastAPI service with module boundaries, PostgreSQL as the only datastore, Redis for cache.',
    consequences: ['Simple deploys and local dev', 'Must enforce module boundaries with import linting'], alternatives: ['NestJS + Postgres', 'Microservices from day one'], cost: 0.9, hours: 0.5 },
  { id: 'ADR-002', title: 'Database-backed sessions instead of JWT', status: 'Accepted', specs: ['SPEC-1'], author: 'architect-agent', approvedBy: 'dhanush', date: 'Oct 18', decision_ref: 'DEC-1',
    context: 'SPEC-1 requires that zero sessions survive a revoke.', decision: 'Opaque session ids stored in Postgres, cached in Redis, revocable per device.',
    consequences: ['Instant revocation', '+1 query per request (mitigated by Redis cache)'], alternatives: ['Stateless JWT with short expiry', 'JWT + deny-list'], cost: 1.2, hours: 0.7 },
  { id: 'ADR-003', title: 'S3-compatible object storage for vendor media', status: 'Proposed', specs: ['SPEC-5'], author: 'architect-agent', approvedBy: null, date: 'today', decision_ref: 'DEC-2',
    context: 'Vendors upload photos and PDFs; storage must be per-tenant and cheap.', decision: 'S3 in production, MinIO locally, signed URLs, per-tenant prefixes.',
    consequences: ['Low cost', 'Need lifecycle rules for orphaned files'], alternatives: ['Store blobs in Postgres', 'External CDN-first provider'], cost: 0.8, hours: 0.4 },
  { id: 'ADR-004', title: 'Shared schema multi-tenancy with row-level security', status: 'Accepted', specs: ['SPEC-0', 'SPEC-2'], author: 'architect-agent', approvedBy: 'priya', date: 'Oct 14',
    context: 'Many small agencies and vendors; isolation is required by the constitution.', decision: 'tenant_id on every table and Postgres RLS policies enforced in migrations.',
    consequences: ['Cheapest to operate', 'Every query must set the tenant context'], alternatives: ['Schema per tenant', 'Database per tenant'], cost: 1.0, hours: 0.6 },
  { id: 'ADR-005', title: 'Slot holds expire via Redis TTL', status: 'Proposed', specs: ['SPEC-3'], author: 'architect-agent', approvedBy: null, date: 'today', from_spike: 'PBI-301',
    context: 'SPEC-3 needs 15-minute holds without double-booking.', decision: 'Holds are Redis keys with 900s TTL plus a Postgres advisory lock on confirm.',
    consequences: ['No cron needed', 'Holds lost if Redis is flushed (acceptable)'], alternatives: ['Postgres row with expires_at + sweeper'], cost: 0.7, hours: 0.4 },
];

/* assignee: { kind: 'agent' | 'human', id } — humans log hours, agents add model cost */
const PBIS = [
  { id: 'PBI-001', title: 'Scaffold monorepo and CI', spec: 'SPEC-0', scenarios: ['SC-0.1'], adrs: ['ADR-001'], type: 'chore', assignee: { kind: 'agent', id: 'builder-claude' }, status: 'done', est: 2, actual: 1.4, cost: 1.10, iterations: 2, cap: 3 },
  { id: 'PBI-101', title: 'Google OAuth provider', spec: 'SPEC-1', scenarios: ['SC-1.2'], adrs: ['ADR-002'], type: 'feature', assignee: { kind: 'agent', id: 'builder-claude' }, status: 'done', est: 2, actual: 1.6, cost: 2.10, iterations: 3, cap: 5 },
  { id: 'PBI-102', title: 'OAuth callback + DB session', spec: 'SPEC-1', scenarios: ['SC-1.2', 'SC-1.3'], adrs: ['ADR-002'], type: 'feature', assignee: { kind: 'agent', id: 'builder-claude' }, status: 'review', est: 3, actual: 2.6, cost: 3.45, iterations: 4, cap: 5 },
  { id: 'PBI-103', title: 'Session revocation endpoint', spec: 'SPEC-1', scenarios: ['SC-1.3'], adrs: ['ADR-002'], type: 'feature', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'review', est: 1.5, actual: 1.2, cost: 1.30, iterations: 2, cap: 4 },
  { id: 'PBI-104', title: 'Login rate limiting', spec: 'SPEC-1', scenarios: ['SC-1.4'], adrs: [], type: 'feature', assignee: { kind: 'human', id: 'priya' }, status: 'done', est: 1, actual: 1.5, cost: 0, iterations: 0, cap: 0 },
  { id: 'PBI-106', title: 'Fix Safari OAuth callback 500', spec: 'SPEC-1', scenarios: ['SC-1.2'], adrs: ['ADR-002'], type: 'bug', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'in-progress', est: 1, actual: 0.4, cost: 0.38, iterations: 1, cap: 3 },
  { id: 'PBI-105', title: 'Email signup + verification', spec: 'SPEC-1', scenarios: ['SC-1.1'], adrs: [], type: 'feature', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'done', est: 2, actual: 1.8, cost: 1.95, iterations: 3, cap: 5 },
  { id: 'PBI-201', title: 'Slot model & migrations with RLS', spec: 'SPEC-2', scenarios: ['SC-2.1'], adrs: ['ADR-004'], type: 'feature', assignee: { kind: 'agent', id: 'builder-claude' }, status: 'done', est: 2, actual: 2.2, cost: 2.40, iterations: 3, cap: 5 },
  { id: 'PBI-202', title: 'Capacity update API', spec: 'SPEC-2', scenarios: ['SC-2.2'], adrs: ['ADR-004'], type: 'feature', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'in-progress', est: 2, actual: 1.1, cost: 1.25, iterations: 2, cap: 5 },
  { id: 'PBI-203', title: 'Availability calendar UI', spec: 'SPEC-2', scenarios: ['SC-2.3'], adrs: [], type: 'feature', assignee: { kind: 'agent', id: 'builder-claude' }, status: 'in-progress', est: 3, actual: 1.9, cost: 2.05, iterations: 3, cap: 5 },
  { id: 'PBI-204', title: 'CSV bulk slot import', spec: 'SPEC-2', scenarios: [], adrs: [], type: 'feature', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'blocked', est: 2, actual: 0, cost: 0, iterations: 0, cap: 4, blockedBy: 'CR-7' },
  { id: 'PBI-205', title: 'Ledger audit trail view', spec: 'SPEC-2', scenarios: ['SC-2.1'], adrs: [], type: 'feature', assignee: { kind: 'human', id: 'priya' }, status: 'todo', est: 2, actual: 0, cost: 0, iterations: 0, cap: 0 },
  { id: 'PBI-301', title: 'Spike: hold locking strategy', spec: 'SPEC-3', scenarios: ['SC-3.2'], adrs: ['ADR-005'], type: 'spike', assignee: { kind: 'agent', id: 'architect-agent' }, status: 'done', est: 1, actual: 0.8, cost: 0.95, iterations: 2, cap: 3, note: 'Sandbox branch spike/hold-locking — cannot merge. Produced ADR-005.' },
  { id: 'PBI-601', title: 'Email notification worker', spec: 'SPEC-6', scenarios: ['SC-6.1'], adrs: [], type: 'feature', assignee: { kind: 'agent', id: 'builder-codex' }, status: 'todo', est: 2, actual: 0, cost: 0, iterations: 0, cap: 4 },
  { id: 'PBI-602', title: 'Outbound booking webhooks', spec: 'SPEC-6', scenarios: [], adrs: [], type: 'feature', assignee: null, status: 'todo', est: 2, actual: 0, cost: 0, iterations: 0, cap: 4 },
];

const COMMITS = [
  { id: 'C-a91f2c', pbi: 'PBI-102', msg: 'feat(auth): add OAuth callback route [PBI-102]', by: 'builder-claude', add: 64, del: 3, ts: '10:12' },
  { id: 'C-b27d10', pbi: 'PBI-102', msg: 'feat(auth): persist session in postgres [PBI-102]', by: 'builder-claude', add: 41, del: 0, ts: '10:18' },
  { id: 'C-c40e77', pbi: 'PBI-102', msg: 'test(auth): BDD SC-1.2 google sign-in [PBI-102]', by: 'builder-claude', add: 58, del: 0, ts: '10:21' },
  { id: 'C-d15a3b', pbi: 'PBI-102', msg: 'fix(auth): validate state param (critic F-31) [PBI-102]', by: 'builder-claude', add: 12, del: 4, ts: '10:33' },
  { id: 'C-e88b01', pbi: 'PBI-103', msg: 'feat(auth): DELETE /sessions/:id [PBI-103]', by: 'builder-codex', add: 37, del: 2, ts: '10:40' },
  { id: 'C-f02c9d', pbi: 'PBI-104', msg: 'feat(auth): per-ip login rate limit [PBI-104]', by: 'priya', add: 29, del: 1, ts: 'Oct 19' },
  { id: 'C-0a7e55', pbi: 'PBI-201', msg: 'feat(inventory): slots table + RLS policy [PBI-201]', by: 'builder-claude', add: 88, del: 0, ts: 'Oct 20' },
  { id: 'C-1b3f60', pbi: 'PBI-202', msg: 'feat(inventory): PATCH capacity with guard [PBI-202]', by: 'builder-codex', add: 33, del: 5, ts: '11:02' },
  { id: 'C-2c4a71', pbi: 'PBI-203', msg: 'feat(ui): week calendar using ds tokens [PBI-203]', by: 'builder-claude', add: 120, del: 8, ts: '11:05' },
];

/* findings from every reviewer: critic (adversarial), constitutional, semgrep, gitleaks, osv, experience (design system) */
const FINDINGS = [
  { id: 'F-31', target: 'PBI-102', kind: 'critic', severity: 'high', status: 'resolved', by: 'critic-agent', model: 'GPT-5', authorModel: 'Claude Sonnet 5', round: 1, title: 'OAuth state parameter not validated', detail: 'The callback accepts any state value, enabling CSRF on login.', evidence: 'src/auth/google.py:42', fix: 'C-d15a3b', cost: 0.18 },
  { id: 'F-32', target: 'PBI-102', kind: 'constitutional', severity: 'medium', status: 'open', by: 'critic-agent', model: 'GPT-5', authorModel: 'Claude Sonnet 5', round: 2, title: 'Session table lacks tenant_id', detail: 'Constitution rule 4 requires RLS on every table.', evidence: 'migrations/0007_sessions.sql:3', cost: 0.12 },
  { id: 'F-33', target: 'PBI-102', kind: 'semgrep', severity: 'low', status: 'open', by: 'security-agent', model: 'Semgrep CE', authorModel: '—', round: 1, title: 'Broad exception handler', detail: 'python.lang.best-practice.broad-except', evidence: 'src/auth/google.py:77', cost: 0.0 },
  { id: 'F-34', target: 'PBI-103', kind: 'critic', severity: 'high', status: 'disputed', by: 'critic-agent', model: 'Claude Opus 5.5', authorModel: 'GPT-5-Codex', round: 3, title: 'Revocation does not clear Redis cache', detail: 'Revoked sessions remain valid for up to 60s via the Redis cache, violating SC-1.3. Builder disputes: TTL is acceptable.', evidence: 'src/auth/sessions.py:58', escalated: 'DEC-3', cost: 0.31 },
  { id: 'F-35', target: 'SPEC-3', kind: 'critic', severity: 'high', status: 'open', by: 'critic-agent', model: 'GPT-5', authorModel: 'Claude Sonnet 5', round: 1, title: 'Refund behaviour not specified', detail: 'Adversarial requirement review: cancellations are in scope but refunds are not specified.', evidence: 'SPEC-3 §Scope', cost: 0.09 },
  { id: 'F-36', target: 'ADR-003', kind: 'critic', severity: 'medium', status: 'open', by: 'critic-agent', model: 'GPT-5', authorModel: 'Claude Opus 5.5', round: 1, title: 'No virus scanning for uploaded PDFs', detail: 'Vendor uploads are served to agencies; malware scanning is not addressed.', evidence: 'ADR-003 §Consequences', cost: 0.07 },
  { id: 'F-37', target: 'PBI-203', kind: 'experience', severity: 'low', status: 'open', by: 'critic-agent', model: 'GPT-5', authorModel: 'Claude Sonnet 5', round: 1, title: 'Hard-coded colour #2563eb', detail: 'Experience Modeling: use token --blue.', evidence: 'web/calendar/Week.tsx:18', cost: 0.04 },
  { id: 'F-38', target: 'PBI-001', kind: 'gitleaks', severity: 'high', status: 'resolved', by: 'security-agent', model: 'gitleaks', authorModel: '—', round: 1, title: 'Test Stripe key committed', detail: 'Key rotated and moved to vault.', evidence: '.env.test:4', cost: 0.0 },
];

const TESTS = [
  { id: 'T-01', scenario: 'SC-0.1', pbi: 'PBI-001', name: 'ci_blocks_unlinked_pr', status: 'passing' },
  { id: 'T-11', scenario: 'SC-1.1', pbi: 'PBI-105', name: 'signup_with_email', status: 'passing' },
  { id: 'T-12', scenario: 'SC-1.2', pbi: 'PBI-102', name: 'google_sign_in_creates_session', status: 'passing' },
  { id: 'T-13', scenario: 'SC-1.3', pbi: 'PBI-103', name: 'revoked_session_rejected', status: 'failing' },
  { id: 'T-14', scenario: 'SC-1.4', pbi: 'PBI-104', name: 'login_rate_limited', status: 'passing' },
  { id: 'T-21', scenario: 'SC-2.1', pbi: 'PBI-201', name: 'vendor_creates_slot', status: 'passing' },
  { id: 'T-22', scenario: 'SC-2.2', pbi: 'PBI-202', name: 'capacity_never_negative', status: 'pending' },
  { id: 'T-23', scenario: 'SC-2.3', pbi: 'PBI-203', name: 'calendar_live_update', status: 'pending' },
];

const DECISIONS = [
  { id: 'DEC-1', title: 'Session storage strategy', status: 'resolved', by: 'architect-agent', target: 'ADR-002', chosen: 'B', approvedBy: 'dhanush', time: 'Oct 18',
    q: 'Which approach should we use to store OAuth sessions?', options: [{ k: 'A', name: 'JWT (stateless)', pros: ['Simpler setup', 'No DB lookup', '-Cannot revoke instantly'] }, { k: 'B', name: 'Database sessions', pros: ['Instant revocation', 'Per-device sessions', '-Extra query per request'] }], rec: 'B', recText: 'SPEC-1 requires zero sessions to survive a revoke; only B satisfies it.' },
  { id: 'DEC-2', title: 'Vendor media storage', status: 'pending', by: 'architect-agent', target: 'ADR-003', time: '10:24 AM',
    q: 'How should vendor photos and PDFs be stored?', options: [{ k: 'A', name: 'S3 / MinIO', pros: ['Cheap', 'Scales', 'Signed URLs'] }, { k: 'B', name: 'Postgres blobs', pros: ['One datastore', '-DB bloat', '-Slow backups'] }, { k: 'C', name: 'Managed media CDN', pros: ['Image transforms', '-Vendor lock-in', '-Monthly cost'] }], rec: 'A', recText: 'Matches ADR-001 (boring tech) and the cost targets. Add virus scanning per F-36.' },
  { id: 'DEC-3', title: 'Disputed finding F-34: cache on revoke', status: 'pending', by: 'critic-agent', target: 'F-34', time: '10:41 AM',
    q: 'Critic and Builder disagree after 3 rounds. Must revocation purge the Redis cache immediately?', options: [{ k: 'A', name: 'Purge immediately (critic)', pros: ['Satisfies SC-1.3 literally', '+0.4h work'] }, { k: 'B', name: 'Accept 60s TTL (builder)', pros: ['No extra work', '-Violates SC-1.3 as written', '-Needs spec change CR'] }], rec: 'A', recText: 'The spec says zero sessions survive a revoke. Accepting B requires a change request to SPEC-1.' },
  { id: 'DEC-4', title: 'Partial refunds on cancellation', status: 'pending', by: 'pm-agent', target: 'SPEC-3', time: '10:50 AM',
    q: 'SPEC-3 open question: do agencies get partial refunds when they cancel?', options: [{ k: 'A', name: 'Vendor-defined policy', pros: ['Flexible', 'Industry norm', '+1 PBI'] }, { k: 'B', name: 'No refunds in MVP', pros: ['Simplest', '-Agency pushback'] }], rec: 'A', recText: 'Every competitor supports vendor cancellation policies; agencies expect it.' },
];

const CRS = [
  { id: 'CR-7', title: 'Add CSV bulk slot import', target: 'SPEC-2', from: 'v2', to: 'v3', status: 'pending', requestedBy: 'dhanush', time: 'today',
    reason: 'Vendors onboarding with 200+ slots can\'t enter them one by one.', diff: ['+ Story: vendor imports slots from CSV', '+ SC-2.4: invalid rows are reported, valid rows imported', '+ Non-goal: Excel (.xlsx) import'],
    impact: { pbis: ['PBI-204'], tests: 2, adrs: [], cost: 4.2, hours: 3, reopens: ['SPEC-2 → Plan'] } },
];

const GATES = [
  { id: 'GATE-12', stage: 'spec', subject: 'SPEC-3', status: 'blocked', requested: '20 min ago', approver: 'dhanush' },
  { id: 'GATE-13', stage: 'review', subject: 'SPEC-1', status: 'pending', requested: '15 min ago', approver: 'priya' },
  { id: 'GATE-14', stage: 'architecture', subject: 'SPEC-5', status: 'pending', requested: '1h ago', approver: 'priya' },
  { id: 'GATE-09', stage: 'plan', subject: 'SPEC-2', status: 'passed', requested: 'yesterday', approver: 'dhanush', approvedAt: 'Oct 21 16:02' },
];

const RELEASES = [
  { id: 'REL-0.1.0', title: 'Project scaffold', status: 'released', specs: ['SPEC-0'], date: 'Oct 14', learnings: ['Generate AGENTS.md and CLAUDE.md from one constitution'] },
  { id: 'REL-0.2.0', title: 'Auth + Inventory MVP', status: 'planned', specs: ['SPEC-1', 'SPEC-2'], date: 'Oct 28', learnings: [] },
];

/* LiteLLM routes (aliases) — agents call aliases, LiteLLM routes and meters */
const ROUTES = [
  { alias: 'reasoning', model: 'anthropic/claude-opus-5-5', via: 'LiteLLM → Anthropic', use: 'Architect, critic (when author is OpenAI)', in: 5, out: 25 },
  { alias: 'builder', model: 'anthropic/claude-sonnet-5', via: 'LiteLLM → Anthropic', use: 'PM Agent, Builder · Claude Code', in: 3, out: 15 },
  { alias: 'builder-fast', model: 'anthropic/claude-haiku-4-5', via: 'LiteLLM → Anthropic', use: 'Security triage, summaries', in: 1, out: 5 },
  { alias: 'codex', model: 'openai/gpt-5-codex', via: 'LiteLLM → OpenAI', use: 'Builder · Codex', in: 1.25, out: 10 },
  { alias: 'critic', model: 'openai/gpt-5', via: 'LiteLLM → OpenRouter', use: 'Critic (when author is Anthropic)', in: 1.25, out: 10 },
  { alias: 'research', model: 'google/gemini-2.5-pro', via: 'LiteLLM → OpenRouter', use: 'Analyst Agent', in: 1.25, out: 10 },
  { alias: 'local', model: 'ollama/qwen2.5-coder:32b', via: 'LiteLLM → Ollama', use: 'Offline / privacy mode', in: 0, out: 0 },
];

const SDLC_YAML = `# .foundry/sdlc.yaml — the factory's process, enforced by gates + CI
version: 0.1
methodology: asdlc            # https://asdlc.io
template: asdlc-standard
constitution: .foundry/constitution.md   # rendered to AGENTS.md + CLAUDE.md

change_types:
  product: [setup, discovery, spec, architecture, plan, build, review, release]
  feature: [spec, architecture, plan, build, review, release]
  bug:     [spec, plan, build, review, release]      # repro + regression test required
  chore:   [plan, build, review, release]
  spike:   [plan, build]                             # sandbox branch, merge: never

adversarial_review:
  stages: [discovery, spec, architecture, review]
  critic_family: different_from_author   # Claude writes -> GPT reviews, and vice versa
  max_rounds: 3                          # then escalate to a human decision
  block_on: [high]

gates:
  spec:
    require: [problem, users, metrics, non_goals, bdd_scenarios, questions_closed]
    critic: { block_on: [high] }
    approver: role:owner
  review:
    require: [critic_clean, constitutional_review, semgrep, gitleaks, osv, human_approval]
    approver: role:tech_lead

build:
  loop: ralph                 # iterate until checks pass
  max_iterations: 5
  budget_per_pbi_usd: 5.00
  commits: micro               # every commit must reference a PBI

ci:
  required_check: foundry/trace   # fails if PR -> PBI -> SPEC -> SC -> test chain is broken
  branch_protection: main

routing:
  gateway: litellm
  tags: [project, stage, spec, pbi, role, agent]   # cost attribution per trace node
`;


/* ---------- tickets: the human entry point. Users just describe the need; the PM agent triages it into the process ---------- */
const TICKETS = [
  { id: 'TKT-21', title: 'Vendors want to import slots from a spreadsheet', source: 'Linear', reporter: 'marco', created: 'today 09:40', status: 'triaged',
    text: 'Two pilot vendors have 200+ slots each. Typing them in one by one is a blocker for onboarding.',
    triage: { changeType: 'feature', specs: ['SPEC-2'], duplicateOf: null, risk: 'low', questions: [['Which file formats?', 'CSV only for now; Excel later'], ['What happens to invalid rows?', 'Report them, import the valid ones']] },
    links: ['CR-7'] },
  { id: 'TKT-22', title: 'Login shows a 500 after Google sign-in on Safari', source: 'GitHub Issues', reporter: 'priya', created: 'today 10:05', status: 'in-progress',
    text: 'Safari 18 with "Prevent cross-site tracking" on. Chrome works.',
    triage: { changeType: 'bug', specs: ['SPEC-1'], duplicateOf: null, risk: 'high', questions: [['What did you expect?', 'Land on the dashboard'], ['Can you reproduce it?', 'Yes — Safari 18, third-party cookies blocked']] },
    links: ['PBI-106'] },
  { id: 'TKT-23', title: 'Show the refund policy on the booking page', source: 'Slack', reporter: 'dhanush', created: 'today 10:48', status: 'needs-info',
    text: 'Agencies keep asking what happens if they cancel.',
    triage: { changeType: 'feature', specs: ['SPEC-3'], duplicateOf: null, risk: 'medium', questions: [['Who defines the refund policy — each vendor or the platform?', null]] },
    links: ['DEC-4'] },
  { id: 'TKT-24', title: 'Add dark mode', source: 'PocketFoundry', reporter: 'marco', created: 'today 11:10', status: 'new', text: 'Night-shift planners would like a dark theme.', triage: null, links: [] },
];

/* ---------- review metadata: three levels of detail + risk + reading time for everything a human must review ---------- */
const REVIEW_META = {
  'DEC-2': { risk: 'medium', read: 3, blocks: ['ADR-003', 'GATE-14'], tldr: 'Pick where vendor photos and PDFs live — agent recommends S3.',
    summary: ['Three options: S3/MinIO, Postgres blobs, managed CDN', 'S3 matches ADR-001 (boring tech) and the cost target', 'Critic F-36: add virus scanning whichever you pick'], changed: [] },
  'DEC-3': { risk: 'high', read: 4, blocks: ['PBI-103', 'GATE-13'], tldr: 'Critic and builder disagree: must revoking a session take effect instantly?',
    summary: ['SPEC-1 says zero sessions survive a revoke', 'Builder wants to keep a 60s cache (less work)', 'Accepting the 60s cache needs a change request to SPEC-1'], changed: [] },
  'DEC-4': { risk: 'medium', read: 2, blocks: ['GATE-12', 'TKT-23'], tldr: 'Decide whether agencies get partial refunds when they cancel.',
    summary: ['Open question blocking the SPEC-3 gate', 'Competitors use vendor-defined policies', 'Option A adds one PBI'], changed: [] },
  'GATE-13': { risk: 'high', read: 8, blocks: ['REL-0.2.0'], tldr: 'Sign off Authentication & Accounts for release — 3 checks still failing.',
    summary: ['5 PBIs, 4 scenarios, 3 of 4 tests passing', 'Open: F-32 (tenant_id), F-34 (disputed), T-13 failing', 'Touches auth — high risk, review fully'], changed: ['+ DB sessions per ADR-002', '+ Rate limiting (human-built, PBI-104)', '~ Safari fix in progress (PBI-106)'] },
  'GATE-14': { risk: 'medium', read: 5, blocks: ['SPEC-5'], tldr: 'Approve Vendor Onboarding design — waiting on the media storage decision.',
    summary: ['One new ADR (ADR-003) proposed', 'Blocked by DEC-2', 'No constitution violations found'], changed: ['+ ADR-003 S3-compatible media storage'] },
  'GATE-12': { risk: 'medium', read: 4, blocks: ['SPEC-3'], tldr: 'Agency Search & Booking spec is not ready yet — 3 checks failing.',
    summary: ['2 scenarios still lack tests', 'Refund question open (DEC-4)', 'Critic F-35 open (high)'], changed: ['+ SC-3.2 hold expiry', '~ Scope: cancellations added'] },
  'CR-7': { risk: 'low', read: 2, blocks: ['PBI-204'], tldr: 'Add CSV bulk import to the inventory spec — +$4.20, +3h.',
    summary: ['Raised from ticket TKT-21', 'Adds one story and one scenario to SPEC-2', 'Unblocks PBI-204'], changed: ['+ Story: vendor imports slots from CSV', '+ SC-2.4 invalid rows reported', '+ Non-goal: Excel import'] },
  'PBI-102': { risk: 'high', read: 6, blocks: ['GATE-13'], tldr: 'OAuth callback with DB sessions — 4 commits, +175 −7, one open finding.',
    summary: ['Implements SC-1.2 and SC-1.3', 'F-31 (CSRF) found by critic and fixed', 'F-32 open: session table lacks tenant_id'], changed: ['src/auth/google.py', 'migrations/0007_sessions.sql', 'tests/test_google_sign_in.py'] },
  'PBI-103': { risk: 'high', read: 4, blocks: ['GATE-13'], tldr: 'Session revocation endpoint — disputed finding F-34, test T-13 failing.',
    summary: ['DELETE /sessions/:id', 'Redis cache keeps revoked sessions alive for 60s', 'Waiting on DEC-3'], changed: ['src/auth/sessions.py'] },
};
const riskRank = r => ({ high: 0, medium: 1, low: 2 })[r] ?? 3;

/* ---------- architecture model: components derived from ADRs, so the diagram is always in sync with decisions ---------- */
const COMPONENTS = [
  { id: 'agency-web', name: 'Agency Web App', tech: 'Next.js', layer: 'Clients', icon: 'monitor', adrs: ['ADR-001'], specs: ['SPEC-3'], note: 'Search, hold and book' },
  { id: 'vendor-portal', name: 'Vendor Portal', tech: 'Next.js', layer: 'Clients', icon: 'store', adrs: ['ADR-001'], specs: ['SPEC-2', 'SPEC-5'], note: 'Calendar and onboarding' },
  { id: 'api', name: 'API (modular monolith)', tech: 'FastAPI', layer: 'Services', icon: 'server', adrs: ['ADR-001', 'ADR-004'], specs: ['SPEC-1', 'SPEC-2', 'SPEC-3'], note: 'Auth, inventory, booking modules' },
  { id: 'worker', name: 'Notification Worker', tech: 'Celery', layer: 'Services', icon: 'timer', adrs: ['ADR-001'], specs: ['SPEC-6'], note: 'Emails and webhooks' },
  { id: 'postgres', name: 'PostgreSQL', tech: 'Postgres 16 + RLS', layer: 'Data', icon: 'database', adrs: ['ADR-001', 'ADR-002', 'ADR-004'], specs: ['SPEC-1', 'SPEC-2'], note: 'Sessions, ledger, tenants' },
  { id: 'redis', name: 'Redis', tech: 'Redis 7', layer: 'Data', icon: 'database-zap', adrs: ['ADR-002', 'ADR-005'], specs: ['SPEC-1', 'SPEC-3'], note: 'Session cache, hold TTLs' },
  { id: 'media', name: 'Object Storage', tech: 'S3 / MinIO', layer: 'Data', icon: 'archive', adrs: ['ADR-003'], specs: ['SPEC-5'], note: 'Proposed — awaiting DEC-2', proposed: true },
];
const COMPONENT_EDGES = [['agency-web', 'api', 'HTTPS'], ['vendor-portal', 'api', 'HTTPS'], ['api', 'postgres', 'SQL'], ['api', 'redis', 'cache'], ['api', 'worker', 'queue'], ['api', 'media', 'signed URLs'], ['worker', 'postgres', 'read']];

/* "ask the artifact" — answers are grounded in trace nodes, never free text */
const ASK = [
  ['Why did we choose database sessions instead of JWT?', 'SPEC-1 requires that zero sessions survive a revoke. JWTs can\'t be revoked instantly, so DEC-1 chose database sessions and ADR-002 recorded it.', ['SPEC-1', 'DEC-1', 'ADR-002']],
  ['What breaks if we flush Redis?', 'Active holds are lost (ADR-005 accepts this) and sessions fall back to Postgres lookups (ADR-002), so logins keep working but are slower.', ['ADR-005', 'ADR-002']],
  ['Where is tenant isolation enforced?', 'ADR-004: every table has tenant_id with Postgres row-level security. F-32 flags that the new sessions table is missing it.', ['ADR-004', 'F-32']],
  ['What is still blocking the auth release?', 'GATE-13 has 3 failing checks: open finding F-32, disputed finding F-34 (waiting on DEC-3) and failing test T-13.', ['GATE-13', 'F-32', 'F-34', 'DEC-3', 'T-13']],
];

/* ---------- ponytail debt: deliberate shortcuts become trace nodes instead of being forgotten ---------- */
const DEBT = [
  { id: 'DEBT-1', pbi: 'PBI-102', file: 'src/auth/sessions.py:12', note: 'global lock on session writes', ceiling: '~200 logins/s', upgrade: 'per-tenant advisory locks', status: 'open', by: 'builder-claude' },
  { id: 'DEBT-2', pbi: 'PBI-203', file: 'web/calendar/Week.tsx:40', note: 'polls availability every 2s instead of push', ceiling: '~500 vendors online', upgrade: 'server-sent events', status: 'open', by: 'builder-claude' },
  { id: 'DEBT-3', pbi: 'PBI-201', file: 'migrations/0004_slots.sql:1', note: 'ledger kept in one unpartitioned table', ceiling: '~10M ledger rows', upgrade: 'monthly partitions', status: 'open', by: 'builder-claude' },
  { id: 'DEBT-4', pbi: 'PBI-104', file: 'src/auth/ratelimit.py:5', note: 'in-memory rate limit counter', ceiling: 'single API instance', upgrade: 'Redis counter', status: 'scheduled', by: 'priya' },
];

/* ---------- agent rules applied across runtimes (packaged into the constitution, not tied to one tool's plugins) ---------- */
const AGENT_RULES = [
  { id: 'ponytail', name: 'Ponytail', icon: 'scissors', tone: 'purple', role: 'Builders + reviewer', summary: 'Smallest working change: no speculative abstractions, stdlib first, shortest diff.',
    applies: ['builder-claude', 'builder-codex', 'critic-agent'], delivery: [['Claude Code', 'plugin'], ['Codex CLI', 'AGENTS.md rules'], ['Other agents', 'AGENTS.md rules']],
    effects: ['Smaller diffs → faster human review', 'Over-engineering check in the Review stage', 'Deliberate shortcuts tagged `ponytail:` → tracked as DEBT nodes'] },
  { id: 'caveman', name: 'Caveman', icon: 'minimize-2', tone: 'orange', role: 'Agent ↔ agent communication', summary: 'Terse agent output and compressed context handoffs to cut tokens and cost.',
    applies: ['pm-agent', 'architect-agent', 'builder-claude', 'builder-codex', 'critic-agent', 'security-agent'], delivery: [['Claude Code', 'plugin + MCP'], ['Gas City', 'handoff compression'], ['Other agents', 'AGENTS.md rules']],
    effects: ['Smaller context per step → lower cost', 'Logs and handoffs stay compact', 'Never used for human-facing summaries — those stay plain English'] },
];

/* ---------- lookups ---------- */
const ALL = () => [VISION, CONSTITUTION, ...SPECS, ...SPECS.flatMap(s => s.scenarios.map(sc => ({ ...sc, spec: s.id }))), ...ADRS, ...PBIS, ...COMMITS, ...FINDINGS, ...TESTS, ...DECISIONS, ...CRS, ...GATES, ...RELEASES, ...TICKETS, ...DEBT];
const byId = id => ALL().find(x => x.id === id);
const actor = id => AGENTS.find(a => a.id === id) || PEOPLE.find(p => p.id === id);
const isAgent = id => AGENTS.some(a => a.id === id);
const nodeType = id => id.split('-')[0];
const TYPE_META = {
  VIS: ['Vision', 'eye', 'gray'], CON: ['Constitution', 'scroll-text', 'gray'], SPEC: ['Spec', 'file-check', 'purple'], SC: ['Scenario', 'list-checks', 'purple'],
  ADR: ['ADR', 'network', 'green'], PBI: ['PBI', 'square-check', 'blue'], C: ['Commit', 'git-commit-horizontal', 'dark'], F: ['Finding', 'swords', 'red'],
  T: ['Test', 'flask-conical', 'pink'], DEC: ['Decision', 'git-pull-request-arrow', 'orange'], CR: ['Change Request', 'file-diff', 'orange'], GATE: ['Gate', 'shield-check', 'teal'], REL: ['Release', 'rocket', 'teal'],
  TKT: ['Ticket', 'ticket', 'sky'], DEBT: ['Debt', 'hourglass', 'orange'],
};

/* ---------- trace graph: edges are derived from the data, never hand-maintained ---------- */
function LINKS() {
  const e = [];
  SPECS.forEach(s => { e.push(['VIS-1', s.id, 'guides']); s.scenarios.forEach(sc => { e.push([s.id, sc.id, 'specifies']); if (sc.test) e.push([sc.id, sc.test, 'verified by']); }); });
  ADRS.forEach(a => { a.specs.forEach(s => e.push([s, a.id, 'decided by'])); if (a.decision_ref) e.push([a.decision_ref, a.id, 'resolved into']); if (a.from_spike) e.push([a.from_spike, a.id, 'produced']); });
  PBIS.forEach(p => { e.push([p.spec, p.id, 'implemented by']); p.adrs.forEach(a => e.push([a, p.id, 'constrains'])); });
  COMMITS.forEach(c => e.push([c.pbi, c.id, 'committed']));
  FINDINGS.forEach(f => { e.push([f.target, f.id, 'reviewed']); if (f.fix) e.push([f.id, f.fix, 'fixed by']); if (f.escalated) e.push([f.id, f.escalated, 'escalated']); });
  TESTS.forEach(t => e.push([t.pbi, t.id, 'tested by']));
  DECISIONS.forEach(d => { if (d.target && !d.target.startsWith('ADR')) e.push([d.target, d.id, 'needs decision']); });
  CRS.forEach(c => { e.push([c.id, c.target, 'changes']); c.impact.pbis.forEach(p => e.push([c.id, p, 'impacts'])); });
  GATES.forEach(g => e.push([g.subject, g.id, 'gated by']));
  RELEASES.forEach(r => r.specs.forEach(s => e.push([s, r.id, 'shipped in'])));
  TICKETS.forEach(t => t.links.forEach(l => e.push([t.id, l, 'became'])));
  DEBT.forEach(d => { e.push([d.pbi, d.id, 'deferred']); if (d.pbiCreated) e.push([d.id, d.pbiCreated, 'scheduled as']); });
  return e;
}
const children = id => LINKS().filter(([f]) => f === id).map(([, t, k]) => ({ id: t, kind: k }));
const parents = id => LINKS().filter(([, t]) => t === id).map(([f, , k]) => ({ id: f, kind: k }));
function descendants(id, seen = new Set()) {
  children(id).forEach(({ id: c }) => { if (!seen.has(c) && !c.startsWith('REL') && !c.startsWith('GATE')) { seen.add(c); descendants(c, seen); } });
  return seen;
}
function ancestors(id, seen = new Set()) {
  parents(id).forEach(({ id: p }) => { if (!seen.has(p)) { seen.add(p); ancestors(p, seen); } });
  return seen;
}

/* ---------- cost & time: every node carries its own cost/hours; rollups sum the subtree ---------- */
const ownCost = n => n ? (n.cost ?? n.specCost ?? 0) : 0;
const ownHours = n => n ? (n.actual ?? n.hours ?? n.specHours ?? 0) : 0;
function rollup(id) {
  const ids = [id, ...descendants(id)];
  let cost = 0, agentH = 0, humanH = 0;
  ids.forEach(i => {
    const n = byId(i); if (!n) return;
    cost += ownCost(n);
    const h = ownHours(n);
    if (n.assignee?.kind === 'human') humanH += h; else agentH += h;
  });
  return { cost: +cost.toFixed(2), agentH: +agentH.toFixed(1), humanH: +humanH.toFixed(1), hours: +(agentH + humanH).toFixed(1), nodes: ids.length };
}
/* project totals: union of every node once (shared ADRs are not double counted) */
const totals = () => {
  const ids = new Set(['VIS-1', 'CON-1']);
  SPECS.forEach(s => { ids.add(s.id); descendants(s.id).forEach(i => ids.add(i)); });
  let cost = 0, agentH = 0, humanH = 0;
  ids.forEach(i => { const n = byId(i); if (!n) return; cost += ownCost(n); n.assignee?.kind === 'human' ? (humanH += ownHours(n)) : (agentH += ownHours(n)); });
  return { cost: +cost.toFixed(2), agentH: +agentH.toFixed(1), humanH: +humanH.toFixed(1) };
};
const costByAssignee = () => {
  const m = {};
  PBIS.forEach(p => { const k = p.assignee ? p.assignee.id : 'unassigned'; m[k] = m[k] || { cost: 0, hours: 0, pbis: 0 }; m[k].cost += p.cost; m[k].hours += p.actual; m[k].pbis++; });
  FINDINGS.forEach(f => { m[f.by] = m[f.by] || { cost: 0, hours: 0, pbis: 0 }; m[f.by].cost += f.cost; });
  return m;
};
const costByStage = () => {
  const m = Object.fromEntries(STAGES.map(s => [s.id, 0]));
  m.setup = ownCost(VISION) + ownCost(CONSTITUTION);
  SPECS.forEach(s => (m.spec += s.specCost));
  ADRS.forEach(a => (m.architecture += a.cost));
  PBIS.forEach(p => (m.build += p.cost));
  FINDINGS.forEach(f => (m.review += f.cost));
  return m;
};

/* ---------- append-only, hash-chained audit log ---------- */
const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const RAW_EVENTS = [
  ['Oct 12 09:00', 'dhanush', 'project.created', 'travel-saas', 'Template: ASDLC Standard'],
  ['Oct 12 09:20', 'pm-agent', 'artifact.drafted', 'CON-1', 'Constitution v1 drafted from guided interview'],
  ['Oct 12 10:05', 'priya', 'gate.approved', 'CON-1', 'Foundation approved'],
  ['Oct 13 11:30', 'dhanush', 'artifact.approved', 'VIS-1', 'Product Vision v2 approved'],
  ['Oct 13 14:10', 'architect-agent', 'adr.proposed', 'ADR-001', 'FastAPI + PostgreSQL modular monolith'],
  ['Oct 13 15:00', 'priya', 'adr.accepted', 'ADR-001', 'Approved'],
  ['Oct 14 12:00', 'security-agent', 'finding.raised', 'F-38', 'gitleaks: test Stripe key committed'],
  ['Oct 14 12:20', 'priya', 'finding.resolved', 'F-38', 'Key rotated, moved to vault'],
  ['Oct 14 17:00', 'dhanush', 'release.shipped', 'REL-0.1.0', 'Project scaffold'],
  ['Oct 18 10:00', 'dhanush', 'decision.made', 'DEC-1', 'Chose B: database sessions'],
  ['Oct 18 10:05', 'architect-agent', 'adr.accepted', 'ADR-002', 'Resolved from DEC-1'],
  ['Oct 19 09:00', 'dhanush', 'gate.approved', 'SPEC-1', 'Spec ready → Architecture'],
  ['Oct 19 16:40', 'priya', 'work.logged', 'PBI-104', '1.5h · login rate limiting'],
  ['Oct 21 16:02', 'dhanush', 'gate.approved', 'GATE-09', 'SPEC-2 ready for build'],
  ['Oct 23 10:12', 'builder-claude', 'commit.pushed', 'C-a91f2c', 'OAuth callback route'],
  ['Oct 23 10:25', 'critic-agent', 'finding.raised', 'F-31', 'High: OAuth state not validated (GPT-5 reviewing Claude)'],
  ['Oct 23 10:33', 'builder-claude', 'commit.pushed', 'C-d15a3b', 'Fix for F-31'],
  ['Oct 23 10:35', 'critic-agent', 'finding.resolved', 'F-31', 'Verified fix in round 2'],
  ['Oct 23 10:41', 'critic-agent', 'decision.escalated', 'DEC-3', 'F-34 disputed after 3 rounds'],
  ['Oct 23 10:50', 'pm-agent', 'decision.requested', 'DEC-4', 'Partial refunds on cancellation'],
  ['Oct 23 11:00', 'dhanush', 'cr.opened', 'CR-7', 'Add CSV bulk slot import to SPEC-2'],
  ['Oct 23 11:05', 'system', 'gate.blocked', 'GATE-12', 'SPEC-3: 2 readiness checks failing'],
  ['Oct 23 11:12', 'pm-agent', 'ticket.triaged', 'TKT-22', 'Bug on SPEC-1 → PBI-106 (high risk)'],
];
const EVENTS = (() => { let prev = '00000000'; return RAW_EVENTS.map(([ts, who, action, target, detail], i) => { const hash = fnv(prev + ts + who + action + target + detail); const ev = { seq: i + 1, ts, who, action, target, detail, prev, hash }; prev = hash; return ev; }); })();
function logEvent(who, action, target, detail) {
  const prev = EVENTS[EVENTS.length - 1].hash, ts = 'Oct 23 ' + new Date().toTimeString().slice(0, 5);
  EVENTS.push({ seq: EVENTS.length + 1, ts, who, action, target, detail, prev, hash: fnv(prev + ts + who + action + target + detail) });
}
/* returns index of first broken event, or -1 if the chain is intact */
function verifyChain() {
  let prev = '00000000';
  for (let i = 0; i < EVENTS.length; i++) {
    const e = EVENTS[i];
    if (e.prev !== prev || fnv(prev + e.ts + e.who + e.action + e.target + e.detail) !== e.hash) return i;
    prev = e.hash;
  }
  return -1;
}
