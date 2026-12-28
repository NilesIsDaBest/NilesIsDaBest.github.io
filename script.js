// 1. Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// 2. Theme Toggle (Light Stone <-> Matte Graphite)
const htmlEl = document.documentElement;
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'dark' || savedTheme === 'light') {
  htmlEl.dataset.theme = savedTheme;
}

function toggleTheme() {
  const next = htmlEl.dataset.theme === 'dark' ? 'light' : 'dark';
  htmlEl.dataset.theme = next;
  localStorage.setItem('portfolio-theme', next);
  showToast(next === 'dark' ? 'Switched to dark studio canvas' : 'Switched to light stone canvas');
}
document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

// 3. Analog Clock Dial Ticks + Live Dual Timezone (Nashik IST <-> San Francisco PT)
const ticksGroup = document.getElementById('dial-ticks');
for (let i = 0; i < 60; i++) {
  const angle = (i * 6 * Math.PI) / 180;
  const isMajor = i % 5 === 0;
  const rOuter = 78;
  const rInner = isMajor ? 69 : 74;
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', (90 + rInner * Math.sin(angle)).toFixed(2));
  line.setAttribute('y1', (90 - rInner * Math.cos(angle)).toFixed(2));
  line.setAttribute('x2', (90 + rOuter * Math.sin(angle)).toFixed(2));
  line.setAttribute('y2', (90 - rOuter * Math.cos(angle)).toFixed(2));
  line.setAttribute('class', isMajor ? 'dial-tick major' : 'dial-tick');
  ticksGroup.appendChild(line);
}

function polarToXY(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const [sx, sy] = polarToXY(cx, cy, r, startDeg);
  const [ex, ey] = polarToXY(cx, cy, r, endDeg);
  const span = (endDeg - startDeg + 360) % 360;
  const largeArc = span > 180 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

// Switchable peer cities for live IST comparison + working-hour overlap
const CITIES = {
  sf:  { label: 'SAN FRANCISCO PT', short: 'PT',  tz: 'America/Los_Angeles', start: 8, end: 17, arcStart: 240, arcEnd: 360 },
  nyc: { label: 'NEW YORK ET',      short: 'ET',  tz: 'America/New_York',    start: 9, end: 17, arcStart: 270, arcEnd: 360 },
  lon: { label: 'LONDON UK',        short: 'UK',  tz: 'Europe/London',       start: 9, end: 17, arcStart: 270, arcEnd: 360 },
  tok: { label: 'TOKYO JST',        short: 'JST', tz: 'Asia/Tokyo',          start: 9, end: 18, arcStart: 270, arcEnd: 360 },
  syd: { label: 'SYDNEY AET',       short: 'AET', tz: 'Australia/Sydney',    start: 9, end: 17, arcStart: 270, arcEnd: 360 },
};

let activeCityKey = 'sf';

const dialInteractive = document.getElementById('dial-interactive');
const clockScrubber = document.getElementById('clock-scrubber');
const clockResetBtn = document.getElementById('clock-reset');
const dialHint = document.getElementById('dial-hint');
const peerCityLabel = document.getElementById('peer-city-label');
const overlapArc = document.getElementById('overlap-arc');

function renderOverlapArc() {
  const c = CITIES[activeCityKey];
  overlapArc.setAttribute('d', describeArc(90, 90, 66, c.arcStart, c.arcEnd));
}
renderOverlapArc();

let previewOffsetMin = 0; // 0 = live real-time
let isDraggingDial = false;
let prevDialAngle = null;

function partsInZone(date, timeZone) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const map = {};
  for (const part of fmt.formatToParts(date)) {
    map[part.type] = Number(part.value);
  }
  const h = map.hour % 24;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const dayKey = Date.UTC(map.year, map.month - 1, map.day);
  return {
    h,
    m: map.minute,
    s: map.second,
    ampm,
    dayKey,
    str: `${String(h).padStart(2, '0')}:${String(map.minute).padStart(2, '0')}`,
  };
}

function updateClocks() {
  const city = CITIES[activeCityKey];
  const now = new Date();
  const displayDate = previewOffsetMin === 0 ? now : new Date(now.getTime() + previewOffsetMin * 60_000);
  const ist = partsInZone(displayDate, 'Asia/Kolkata');
  const peer = partsInZone(displayDate, city.tz);

  const dayDiff = Math.round((peer.dayKey - ist.dayKey) / 86_400_000);
  const dayTag = dayDiff === 0 ? '' : dayDiff > 0 ? ' · +1d' : ' · -1d';

  peerCityLabel.textContent = city.label;
  document.getElementById('ist-time').textContent = ist.str;
  document.getElementById('ist-ampm').textContent = ist.ampm;
  document.getElementById('pt-time').textContent = peer.str;
  document.getElementById('pt-ampm').textContent = `${peer.ampm}${dayTag}`;

  const secDeg = ist.s * 6;
  const minDeg = ist.m * 6 + ist.s * 0.1;
  const hourDeg = (ist.h % 12) * 30 + ist.m * 0.5;
  const peerHourDeg = (peer.h % 12) * 30 + peer.m * 0.5;

  document.getElementById('ist-sec-hand').style.transform = `rotate(${secDeg}deg)`;
  document.getElementById('ist-min-hand').style.transform = `rotate(${minDeg}deg)`;
  document.getElementById('ist-hour-hand').style.transform = `rotate(${hourDeg}deg)`;
  document.getElementById('pt-hour-hand').style.transform = `rotate(${peerHourDeg}deg)`;

  // Keep overlap badge accurate for both live and scrubbed preview times
  const chip = document.getElementById('overlap-status');
  const inOverlap = peer.h >= city.start && peer.h < city.end;
  if (inOverlap) {
    chip.className = 'overlap-chip active';
    chip.textContent = previewOffsetMin === 0 ? `● IN ${city.short} HOURS` : `● ${city.short} WORK HOURS`;
  } else {
    const peerMins = peer.h * 60 + peer.m;
    const waitMins = (city.start * 60 - peerMins + 1440) % 1440;
    const wh = Math.floor(waitMins / 60);
    const wm = waitMins % 60;
    chip.className = 'overlap-chip';
    chip.textContent = `${city.short} opens in ${wh}h ${wm}m`;
  }

  const isPreview = previewOffsetMin !== 0;
  clockResetBtn.hidden = !isPreview;
  dialInteractive.setAttribute('aria-valuenow', String(((previewOffsetMin % 1440) + 1440) % 1440));
  if (isPreview) {
    const sign = previewOffsetMin > 0 ? '+' : '−';
    const abs = Math.abs(previewOffsetMin);
    const oh = Math.floor(abs / 60);
    const om = abs % 60;
    dialHint.textContent = `Preview ${sign}${oh}h ${String(om).padStart(2, '0')}m from now`;
  } else {
    dialHint.textContent = 'Drag dial to explore overlap';
  }
}

document.querySelectorAll('.city-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.city-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeCityKey = btn.dataset.city;
    renderOverlapArc();
    updateClocks();
  });
});

function setOffset(mins) {
  previewOffsetMin = Math.max(0, Math.min(1440, Math.round(mins)));
  clockScrubber.value = String(previewOffsetMin);
  updateClocks();
}

clockScrubber.addEventListener('input', (e) => {
  setOffset(Number(e.target.value));
});

clockResetBtn.addEventListener('click', () => {
  setOffset(0);
  showToast('Back to live IST ↔ PT time');
});

function getPointerAngle(clientX, clientY) {
  const rect = dialInteractive.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
}

dialInteractive.addEventListener('pointerdown', (e) => {
  isDraggingDial = true;
  prevDialAngle = getPointerAngle(e.clientX, e.clientY);
  dialInteractive.setPointerCapture(e.pointerId);
});

dialInteractive.addEventListener('pointermove', (e) => {
  if (!isDraggingDial || prevDialAngle === null) return;
  const angle = getPointerAngle(e.clientX, e.clientY);
  let delta = angle - prevDialAngle;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  prevDialAngle = angle;
  // 1 full revolution = 12 hours (720 min) -> 2 min per degree
  const next = previewOffsetMin + delta * 2;
  previewOffsetMin = Math.round(((next % 1440) + 1440) % 1440);
  clockScrubber.value = String(previewOffsetMin);
  updateClocks();
});

function stopDialDrag() {
  isDraggingDial = false;
  prevDialAngle = null;
}
dialInteractive.addEventListener('pointerup', stopDialDrag);
dialInteractive.addEventListener('pointercancel', stopDialDrag);

dialInteractive.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
    e.preventDefault();
    setOffset((previewOffsetMin + 30) % 1440);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
    e.preventDefault();
    setOffset((previewOffsetMin - 30 + 1440) % 1440);
  } else if (e.key === '0' || e.key.toLowerCase() === 'r') {
    setOffset(0);
  }
});

updateClocks();
setInterval(updateClocks, 1000);

// 4. PatchPilot Interactive Before/After Diff Slider
const DIFF_SAMPLES = {
  sql: {
    before: [
      '  for model in models.values():',
      '-     table = to_snake(model.name)',
      '      # Fails in SQLite/PG if "order"',
      '      lines.append(f"CREATE TABLE {table} (")',
    ].join('\n'),
    after: [
      '  def _quote_if_reserved(name: str) -> str:',
      '+     return f\'"{name}"\' if name in SQL_RESERVED else name',
      '+     table = _quote_if_reserved(to_snake(model.name))',
      '      lines.append(f"CREATE TABLE {table} (")',
    ].join('\n'),
    meta: 'Risk 1/100 · +15 / -1 · Live OpenRouter (cp-751817ae)',
  },
  discount: {
    before: [
      '  def apply_discount(price, percent):',
      '-     return round(price * (1 - percent / 100), 2)',
      '      # apply_discount(50, 150) => -25.0  FAIL',
    ].join('\n'),
    after: [
      '  def apply_discount(price, percent):',
      '+     pct = max(0.0, min(100.0, percent))',
      '+     return round(max(0.0, price * (1 - pct / 100)), 2)',
      '      # apply_discount(50, 150) => 0.0    PASS',
    ].join('\n'),
    meta: 'Risk 0/100 · +2 / -1 · Verified RED → GREEN',
  },
};

const diffCompare = document.getElementById('diff-compare');
const diffSlider = document.getElementById('diff-slider');
const diffBeforeCode = document.getElementById('diff-before-code');
const diffAfterCode = document.getElementById('diff-after-code');
const diffMeta = document.getElementById('diff-meta');

function renderDiffSample(key) {
  const sample = DIFF_SAMPLES[key];
  diffBeforeCode.textContent = sample.before;
  diffAfterCode.textContent = sample.after;
  diffMeta.textContent = sample.meta;
}
renderDiffSample('sql');

diffSlider.addEventListener('input', (e) => {
  diffCompare.style.setProperty('--split', `${e.target.value}%`);
});

document.querySelectorAll('.diff-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.diff-tab').forEach((b) => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    renderDiffSample(btn.dataset.diff);
  });
});

// 5. ControlPlane Interactive Trace Flamegraph (Real Recorded Run Data)
const TRACE_DATA = {
  live: [
    { label: 'context_packed', left: 0, width: 12, ms: 0, tok: '2418 ctx', cls: 'span-blue', note: 'Packed 4/4 files within token budget' },
    { label: 'repro_written', left: 6, width: 22, ms: 31201, tok: '4139 tok', cls: 'span-lime', note: 'nemotron-3.5-super-vl:free wrote failing pytest' },
    { label: 'repro_verified_red', left: 26, width: 10, ms: 1165, tok: '1 fail', cls: 'span-amber', note: 'Gate confirmed bug fails BEFORE patching' },
    { label: 'patch_applied #1', left: 34, width: 42, ms: 115469, tok: '9843 tok', cls: 'span-lime', note: 'Attempt 1 edited src/schema_bridge/generator.py' },
    { label: 'patch_applied #2', left: 74, width: 26, ms: 64664, tok: '6383 tok', cls: 'span-dark', note: 'Attempt 2 self-heal — diff risk 1/100 LOW' },
  ],
  demo: [
    { label: 'context_packed', left: 0, width: 14, ms: 2, tok: '55 ctx', cls: 'span-blue', note: 'Packed 2/2 files within budget' },
    { label: 'repro_verified_red', left: 10, width: 26, ms: 1598, tok: '1 fail', cls: 'span-amber', note: 'Repro test failed as expected' },
    { label: 'tests_run #1', left: 34, width: 28, ms: 1153, tok: 'WARN', cls: 'span-dark', note: 'Attempt 1 caught failing edge case' },
    { label: 'tests_run #2', left: 60, width: 40, ms: 953, tok: 'ALL PASS', cls: 'span-lime', note: 'Resolved & verified — 0/100 risk' },
  ],
};

const flameCanvas = document.getElementById('flame-canvas');
const flameReadout = document.getElementById('flame-readout');

function renderTrace(key) {
  flameCanvas.innerHTML = '';
  const spans = TRACE_DATA[key];
  spans.forEach((sp) => {
    const row = document.createElement('div');
    row.className = 'flame-row';
    const bar = document.createElement('button');
    bar.type = 'button';
    bar.className = `flame-span ${sp.cls}`;
    bar.style.left = `${sp.left}%`;
    bar.style.width = `${Math.max(sp.width, 18)}%`;
    const durStr = sp.ms >= 1000 ? `${(sp.ms / 1000).toFixed(1)}s` : `${sp.ms}ms`;
    bar.innerHTML = `<span>${sp.label}</span><span>${durStr}</span>`;
    const show = () => {
      flameCanvas.querySelectorAll('.flame-span').forEach((el) => el.classList.remove('active'));
      bar.classList.add('active');
      flameReadout.textContent = `${sp.label} · ${durStr} · ${sp.tok} — ${sp.note}`;
    };
    bar.addEventListener('mouseenter', show);
    bar.addEventListener('focus', show);
    bar.addEventListener('click', show);
    row.appendChild(bar);
    flameCanvas.appendChild(row);
  });
  flameReadout.textContent =
    key === 'live'
      ? 'Run cp-751817ae (OpenRouter) · 3m 35s · Hover any bar for span detail'
      : 'Run cp-9b3fd11b (Demo) · 3.9s · Hover any bar for span detail';
}
renderTrace('live');

document.querySelectorAll('.trace-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.trace-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderTrace(btn.dataset.trace);
  });
});

// 6. api-forge Live Schema Switcher
const SCHEMA_SNIPPETS = {
  py: `class Order(BaseModel):\n    id: int\n    amount: float\n    paid: bool`,
  ts: `export interface Order {\n  id: number;\n  amount: number;\n  paid: boolean;\n}`,
  sql: `CREATE TABLE order (\n  id INTEGER PRIMARY KEY,\n  amount REAL NOT NULL,\n  paid BOOLEAN NOT NULL\n);`,
};
const schemaCode = document.getElementById('schema-code');
schemaCode.textContent = SCHEMA_SNIPPETS.py;
document.querySelectorAll('.schema-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.schema-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    schemaCode.textContent = SCHEMA_SNIPPETS[btn.dataset.schema];
  });
});

// 7. Slide-Over Case Study Drawer
const CASE_STUDIES = {
  'control-plane': {
    kicker: 'FLAGSHIP · FULL-STACK DASHBOARD',
    title: 'ControlPlane',
    problem: 'CLI agent outputs are painful to debug once runs fail mid-loop or take multiple retries. Teams need live observability, diffs, and evals in one place.',
    highlights: [
      'FastAPI backend with replayable Server-Sent Events (SSE) backed by SQLite so refreshing never loses a live run.',
      'Integrated Trace Flamegraph (agent-trace), Eval Studio (prompt A/B, hybrid RAG bench, HalluGuard), and run-history filters/search/delete.',
      'Verified with automated pytest API checks (3/3) and live Chrome DevTools QA (0 console errors, 0 advisories).',
    ],
    snippet: 'POST /api/runs/live -> SQLite RunStore -> SSE /api/runs/{id}/stream\nGET  /api/trace/runs/{id} -> agent-trace bottleneck & cost report',
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'Vite', 'SQLite', 'SSE'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/control-plane', primary: true }],
  },
  'patch-pilot': {
    kicker: 'FLAGSHIP · AUTONOMOUS CODING AGENT',
    title: 'PatchPilot',
    problem: 'Most coding agents edit blindly, rewrite entire large files, and claim success even when they never verified the bug actually failed first.',
    highlights: [
      'Enforces a repro-first gate: generated pytest reproduction test MUST fail before any patch is allowed.',
      'AST function-window slicing handles 100 KB+ files inside tight token budgets using targeted search/replace FileEdit patches.',
      'Hardened live on OpenRouter free-tier models: handles reasoning-only null content, trailing prose JSON via raw_decode(), and 429 fallback chains.',
    ],
    snippet: 'Issue -> AST Window Pack -> Write Repro -> Verify RED\n      -> Search/Replace Patch -> Pytest -> Rollback / Diff Risk Score',
    stack: ['Python', 'AST', 'Pydantic', 'httpx', 'OpenRouter', 'pytest'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/patch-pilot', primary: true }],
  },
  'eval-studio': {
    kicker: 'OPEN-SOURCE SUITE · 5 MODULES',
    title: 'eval-studio',
    problem: 'Prompt edits, chunking tweaks, and model swaps often ship on vibes without regression evidence.',
    highlights: [
      'Combines synthetic Q&A/adversarial dataset generation, prompt A/B regression diffs, and hybrid BM25 + TF-IDF + RRF retrieval benchmarks.',
      'Includes HalluGuard symbolic/numeric groundedness checks and cost-saving per-difficulty model routing.',
    ],
    snippet: 'evalstudio dataset | promptlab | rag | hallu | router',
    stack: ['Python', 'BM25', 'TF-IDF', 'RRF', 'Pydantic', 'pytest'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/eval-studio', primary: true }],
  },
  'agent-forge': {
    kicker: 'OPEN-SOURCE SUITE · 4 MODULES',
    title: 'agent-forge',
    problem: 'Shipping coding agents safely requires execution boundaries, cost visibility, and prompt caching — not just an LLM loop.',
    highlights: [
      'Merges Architect/Builder/Debugger code synthesis, tool-calling security firewall (allowlists, path guards, secret redaction), HTML flamegraphs, and SQLite prompt caching.',
      'All 11 merged unit tests pass under one clean CLI.',
    ],
    snippet: 'agentforge forge | sandbox | trace | cache',
    stack: ['Python', 'SQLite', 'Security Policies', 'HTML Flamegraphs', 'pytest'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/agent-forge', primary: true }],
  },
  'repo-pilot': {
    kicker: 'OPEN-SOURCE SUITE · 3 MODULES',
    title: 'repo-pilot',
    problem: 'Reviewing AI-generated PRs needs more than LLM prose — diffs need risk signals and test-verified findings.',
    highlights: [
      'Combines parallel reviewer bots with sandboxed pytest verification, diff-digest risk scoring (0–100, secret & shell=True checks), and AST-ranked context packing.',
      'All 6 merged unit tests pass.',
    ],
    snippet: 'repopilot guard | digest | pack',
    stack: ['Python', 'AST', 'git diff', 'pytest', 'Rich'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/repo-pilot', primary: true }],
  },
  'api-forge': {
    kicker: 'OPEN-SOURCE SUITE · 2 MODULES',
    title: 'api-forge',
    problem: 'Keeping backend Python models, frontend TypeScript types, SQL tables, and API contract tests in sync by hand is slow and error-prone.',
    highlights: [
      'Infers nested & nullable schemas from sample JSON and emits Pydantic v2, TypeScript interfaces, and SQL DDL.',
      'Synthesizes runnable pytest contract tests with edge-case payloads.',
    ],
    snippet: 'apiforge schema | spec',
    stack: ['Python', 'Pydantic v2', 'TypeScript', 'SQL DDL', 'pytest'],
    links: [{ label: 'View on GitHub ↗', href: 'https://github.com/NilesIsDaBest/api-forge', primary: true }],
  },
};

const drawer = document.getElementById('case-drawer');
const drawerBackdrop = document.getElementById('drawer-backdrop');
const drawerTitle = document.getElementById('drawer-title');
const drawerKicker = document.getElementById('drawer-kicker');
const drawerBody = document.getElementById('drawer-body');
const drawerFoot = document.getElementById('drawer-foot');

function openCase(id) {
  const cs = CASE_STUDIES[id];
  if (!cs) return;
  drawerKicker.textContent = cs.kicker;
  drawerTitle.textContent = cs.title;
  drawerBody.innerHTML = `
    <div class="drawer-section">
      <h4>Why It Exists</h4>
      <p>${cs.problem}</p>
    </div>
    <div class="drawer-section">
      <h4>Key Engineering Details</h4>
      <ul>${cs.highlights.map((h) => `<li>${h}</li>`).join('')}</ul>
    </div>
    <div class="drawer-section">
      <h4>Pipeline / CLI</h4>
      <pre class="drawer-code">${cs.snippet}</pre>
    </div>
    <div class="drawer-section">
      <h4>Stack</h4>
      <div class="pill-cloud">${cs.stack.map((s) => `<span>${s}</span>`).join('')}</div>
    </div>
  `;
  drawerFoot.innerHTML = cs.links
    .map(
      (l) =>
        `<a class="pill-btn ${l.primary ? 'solid' : 'outline'}" href="${l.href}" target="_blank" rel="noreferrer">${l.label}</a>`
    )
    .join('');
  drawerBackdrop.hidden = false;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

function closeCase() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  drawerBackdrop.hidden = true;
}

document.querySelectorAll('[data-open-case]').forEach((el) => {
  el.addEventListener('click', () => openCase(el.dataset.openCase));
});
document.getElementById('drawer-close').addEventListener('click', closeCase);
drawerBackdrop.addEventListener('click', closeCase);

// 8. Ctrl+K Command Palette
const palette = document.getElementById('palette');
const paletteBackdrop = document.getElementById('palette-backdrop');
const paletteInput = document.getElementById('palette-input');
const paletteList = document.getElementById('palette-list');

const COMMANDS = [
  { label: 'Inspect ControlPlane Case Study', hint: 'DRAWER', action: () => openCase('control-plane') },
  { label: 'Inspect PatchPilot Case Study', hint: 'DRAWER', action: () => openCase('patch-pilot') },
  { label: 'Inspect eval-studio Suite', hint: 'DRAWER', action: () => openCase('eval-studio') },
  { label: 'Inspect agent-forge Suite', hint: 'DRAWER', action: () => openCase('agent-forge') },
  { label: 'Inspect repo-pilot Suite', hint: 'DRAWER', action: () => openCase('repo-pilot') },
  { label: 'Inspect api-forge Suite', hint: 'DRAWER', action: () => openCase('api-forge') },
  { label: 'Open Krona Web (Live PWA)', hint: 'LINK', action: () => window.open('https://nilesisdabest.github.io/krona-web/', '_blank') },
  { label: 'Open GitHub Profile', hint: 'LINK', action: () => window.open('https://github.com/NilesIsDaBest', '_blank') },
  { label: 'Open LinkedIn Profile', hint: 'LINK', action: () => window.open('https://www.linkedin.com/in/neelsai-t-r/', '_blank') },
  { label: 'Toggle Light / Dark Studio Theme', hint: 'THEME', action: toggleTheme },
  {
    label: 'Copy Portfolio URL',
    hint: 'COPY',
    action: () => navigator.clipboard?.writeText('https://nilesisdabest.github.io/').then(() => showToast('Copied portfolio URL')),
  },
];

function renderPalette(q = '') {
  const query = q.toLowerCase().trim();
  const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(query) || c.hint.toLowerCase().includes(query));
  paletteList.innerHTML = '';
  filtered.forEach((cmd) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'palette-item';
    btn.innerHTML = `<span>${cmd.label}</span><span>${cmd.hint}</span>`;
    btn.addEventListener('click', () => {
      closePalette();
      cmd.action();
    });
    paletteList.appendChild(btn);
  });
}

function openPalette() {
  paletteInput.value = '';
  renderPalette();
  paletteBackdrop.hidden = false;
  palette.hidden = false;
  paletteInput.focus();
}

function closePalette() {
  palette.hidden = true;
  paletteBackdrop.hidden = true;
}

document.getElementById('open-palette').addEventListener('click', openPalette);
paletteBackdrop.addEventListener('click', closePalette);
paletteInput.addEventListener('input', (e) => renderPalette(e.target.value));

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (palette.hidden) openPalette();
    else closePalette();
  } else if (e.key === 'Escape') {
    closePalette();
    closeCase();
  }
});

// 9. Toast Helper
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2200);
}
