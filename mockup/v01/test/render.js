/* Headless render check for v0.1 views.
   Usage: node v01/test/render.js            -> renders every route in ROUTES below
          node v01/test/render.js home specs/SPEC-1   -> renders only those routes
   Fails (exit 1) if a view throws, returns too little markup, or leaks "undefined" / "NaN" / "[object Object]". */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const noop = () => {};
const el = () => ({ innerHTML: '', textContent: '', classList: { add: noop, remove: noop, toggle: noop, contains: () => false }, addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML: noop, style: {}, dataset: {}, focus: noop, scrollIntoView: noop, appendChild: noop, remove: noop, children: [] });
Object.assign(globalThis, {
  document: { addEventListener: noop, querySelector: () => el(), querySelectorAll: () => [], createElement: el, title: '', body: el(), documentElement: el() },
  location: { hash: '' }, history: { pushState: noop, replaceState: noop }, lucide: { createIcons: noop },
  addEventListener: noop, scrollTo: noop, scrollY: 0, innerWidth: 1440, prompt: () => null, confirm: () => true,
});
const files = ['js/data.js', 'js/core.js', ...fs.readFileSync(path.join(root, 'index.html'), 'utf8').match(/js\/views\/[\w-]+\.js/g)];
const missing = files.filter(f => !fs.existsSync(path.join(root, f)));
const src = files.filter(f => !missing.includes(f)).map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n;\n') + '\n;globalThis.__V = VIEWS;';
vm.runInThisContext(src, { filename: 'v01-bundle.js' });
const ROUTES = ['desk', 'desk/GATE-13', 'desk/DEC-3', 'tickets', 'tickets/new', 'tickets/TKT-22', 'tickets/TKT-24', 'architecture', 'architecture/api', 'settings/rules', 'trace/TKT-22', 'reviews/PBI-102', 'home', 'guide', 'guide/new', 'vision', 'specs', 'specs/SPEC-1', 'specs/SPEC-3', 'adrs', 'adrs/ADR-003', 'backlog', 'backlog/PBI-102', 'runs', 'runs/PBI-102', 'reviews', 'reviews/PBI-103', 'inbox', 'inbox/DEC-3', 'inbox/CR-7', 'inbox/GATE-12', 'trace', 'trace/SPEC-1', 'trace/PBI-102', 'trace/T-13', 'cost', 'audit', 'settings', 'settings/models', 'settings/agents', 'settings/integrations'];
const want = process.argv.slice(2);
let bad = 0;
if (missing.length) console.log('note: not written yet ->', missing.join(', '));
for (const r of want.length ? want : ROUTES) {
  const [name, ...rest] = r.split('/');
  const v = __V[name];
  if (!v) { if (want.length) { console.log('MISSING VIEW', r); bad++; } continue; }
  try {
    const html = v.render(rest.join('/'));
    const leak = (html.match(/undefined|NaN|\[object Object\]/) || [])[0];
    if (typeof html !== 'string' || html.length < 400) { console.log('TOO SHORT', r, html && html.length); bad++; }
    else if (leak) { const i = html.indexOf(leak); console.log('LEAK', r, JSON.stringify(html.slice(Math.max(0, i - 80), i + 30))); bad++; }
    else console.log('ok', r, html.length);
  } catch (e) { console.log('THROW', r, e.message); bad++; }
}
process.exit(bad ? 1 : 0);
