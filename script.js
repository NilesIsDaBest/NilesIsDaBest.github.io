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

// 3. Interactive World Map Timezone Explorer (Natural Earth + real IANA timezones)
const ISO_TZ = {
  '004': ['Asia/Kabul', 'AFT'], '008': ['Europe/Tirane', 'CET'], '012': ['Africa/Algiers', 'CET'],
  '024': ['Africa/Luanda', 'WAT'], '032': ['America/Argentina/Buenos_Aires', 'ART'], '036': ['Australia/Sydney', 'AET'],
  '040': ['Europe/Vienna', 'CET'], '050': ['Asia/Dhaka', 'BST'], '056': ['Europe/Brussels', 'CET'],
  '064': ['Asia/Thimphu', 'BTT'], '068': ['America/La_Paz', 'BOT'], '076': ['America/Sao_Paulo', 'BRT'],
  '100': ['Europe/Sofia', 'EET'], '104': ['Asia/Yangon', 'MMT'], '116': ['Asia/Phnom_Penh', 'ICT'],
  '120': ['Africa/Douala', 'WAT'], '124': ['America/Toronto', 'ET'], '144': ['Asia/Colombo', 'IST'],
  '152': ['America/Santiago', 'CLT'], '156': ['Asia/Shanghai', 'CST'], '170': ['America/Bogota', 'COT'],
  '188': ['America/Costa_Rica', 'CST'], '191': ['Europe/Zagreb', 'CET'], '192': ['America/Havana', 'CST'],
  '203': ['Europe/Prague', 'CET'], '208': ['Europe/Copenhagen', 'CET'], '218': ['America/Guayaquil', 'ECT'],
  '231': ['Africa/Addis_Ababa', 'EAT'], '246': ['Europe/Helsinki', 'EET'], '250': ['Europe/Paris', 'CET'],
  '276': ['Europe/Berlin', 'CET'], '288': ['Africa/Accra', 'GMT'], '300': ['Europe/Athens', 'EET'],
  '304': ['America/Nuuk', 'WGT'], '320': ['America/Guatemala', 'CST'], '348': ['Europe/Budapest', 'CET'],
  '352': ['Atlantic/Reykjavik', 'GMT'], '356': ['Asia/Kolkata', 'IST'], '360': ['Asia/Jakarta', 'WIB'],
  '364': ['Asia/Tehran', 'IRST'], '368': ['Asia/Baghdad', 'AST'], '372': ['Europe/Dublin', 'GMT'],
  '376': ['Asia/Jerusalem', 'IST'], '380': ['Europe/Rome', 'CET'], '392': ['Asia/Tokyo', 'JST'],
  '398': ['Asia/Almaty', 'ALMT'], '400': ['Asia/Amman', 'EET'], '404': ['Africa/Nairobi', 'EAT'],
  '408': ['Asia/Pyongyang', 'KST'], '410': ['Asia/Seoul', 'KST'], '414': ['Asia/Kuwait', 'AST'],
  '418': ['Asia/Vientiane', 'ICT'], '422': ['Asia/Beirut', 'EET'], '450': ['Africa/Antananarivo', 'EAT'],
  '458': ['Asia/Kuala_Lumpur', 'MYT'], '484': ['America/Mexico_City', 'CST'], '496': ['Asia/Ulaanbaatar', 'ULAT'],
  '504': ['Africa/Casablanca', 'WET'], '508': ['Africa/Maputo', 'CAT'], '512': ['Asia/Muscat', 'GST'],
  '524': ['Asia/Kathmandu', 'NPT'], '528': ['Europe/Amsterdam', 'CET'], '554': ['Pacific/Auckland', 'NZT'],
  '566': ['Africa/Lagos', 'WAT'], '578': ['Europe/Oslo', 'CET'], '586': ['Asia/Karachi', 'PKT'],
  '591': ['America/Panama', 'EST'], '600': ['America/Asuncion', 'PYT'], '604': ['America/Lima', 'PET'],
  '608': ['Asia/Manila', 'PHT'], '616': ['Europe/Warsaw', 'CET'], '620': ['Europe/Lisbon', 'WET'],
  '634': ['Asia/Qatar', 'AST'], '642': ['Europe/Bucharest', 'EET'], '643': ['Europe/Moscow', 'MSK'],
  '682': ['Asia/Riyadh', 'AST'], '686': ['Africa/Dakar', 'GMT'], '688': ['Europe/Belgrade', 'CET'],
  '703': ['Europe/Bratislava', 'CET'], '704': ['Asia/Ho_Chi_Minh', 'ICT'], '705': ['Europe/Ljubljana', 'CET'],
  '710': ['Africa/Johannesburg', 'SAST'], '724': ['Europe/Madrid', 'CET'], '752': ['Europe/Stockholm', 'CET'],
  '756': ['Europe/Zurich', 'CET'], '760': ['Asia/Damascus', 'EET'], '764': ['Asia/Bangkok', 'ICT'],
  '784': ['Asia/Dubai', 'GST'], '788': ['Africa/Tunis', 'CET'], '792': ['Europe/Istanbul', 'TRT'],
  '804': ['Europe/Kyiv', 'EET'], '818': ['Africa/Cairo', 'EET'], '826': ['Europe/London', 'UK'],
  '834': ['Africa/Dar_es_Salaam', 'EAT'], '840': ['America/Los_Angeles', 'PT'], '858': ['America/Montevideo', 'UYT'],
  '860': ['Asia/Tashkent', 'UZT'], '862': ['America/Caracas', 'VET'], '887': ['Asia/Aden', 'AST'],
  '894': ['Africa/Lusaka', 'CAT'], '716': ['Africa/Harare', 'CAT'], '158': ['Asia/Taipei', 'CST'],
};

const SHORT_NAMES = {
  'United States of America': 'USA',
  'United Kingdom': 'UK',
  'United Arab Emirates': 'UAE',
  'South Korea': 'S. KOREA',
  'South Africa': 'S. AFRICA',
  'Saudi Arabia': 'SAUDI ARABIA',
  'New Zealand': 'NEW ZEALAND',
  'Russian Federation': 'RUSSIA',
  'Dem. Rep. Congo': 'DR CONGO',
  'Dominican Rep.': 'DOMINICAN REP.',
  'Bosnia and Herz.': 'BOSNIA',
};

function tzForCountry(c) {
  if (ISO_TZ[c.id]) return { tz: ISO_TZ[c.id][0], code: ISO_TZ[c.id][1] };
  const offset = Math.max(-12, Math.min(14, Math.round(c.lon / 15)));
  // POSIX Etc/GMT sign is inverted (Etc/GMT-5 == UTC+5)
  const etc = offset === 0 ? 'Etc/GMT' : offset > 0 ? `Etc/GMT-${offset}` : `Etc/GMT+${Math.abs(offset)}`;
  const code = offset === 0 ? 'UTC' : `UTC${offset > 0 ? '+' : ''}${offset}`;
  return { tz: etc, code };
}

function shortCountryName(name) {
  return (SHORT_NAMES[name] || name).toUpperCase();
}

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
  const h12 = h % 12 || 12;
  return {
    h,
    m: map.minute,
    s: map.second,
    ampm: h >= 12 ? 'PM' : 'AM',
    dayKey: Date.UTC(map.year, map.month - 1, map.day),
    str: `${h12}:${String(map.minute).padStart(2, '0')}`,
  };
}

function anchorPoint(country) {
  if (country.id === '840') return [115.1, 95.3]; // San Francisco (PT)
  return [country.cx, country.cy];
}

const worldCountriesGroup = document.getElementById('world-countries');
const worldStage = document.getElementById('world-stage');
const worldSvg = document.getElementById('world-svg');
const worldArc = document.getElementById('world-arc');
const homeDot = document.getElementById('home-dot');
const homePulse = document.getElementById('home-pulse');
const peerDot = document.getElementById('peer-dot');
const mapTooltip = document.getElementById('map-tooltip');
const peerCityLabel = document.getElementById('peer-city-label');
const clockScrubber = document.getElementById('clock-scrubber');
const clockResetBtn = document.getElementById('clock-reset');
const dialHint = document.getElementById('dial-hint');

let worldData = null;
let selectedCountry = null;
let hoveredCountry = null;
let previewOffsetMin = 0;
const countryEls = new Map();

function drawArc(from, to) {
  if (!from || !to) return;
  const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
  if (dist < 2) {
    worldArc.setAttribute('d', '');
    peerDot.setAttribute('opacity', '0');
    return;
  }
  const mx = (from[0] + to[0]) / 2;
  const lift = Math.min(72, Math.max(18, dist * 0.28));
  const my = Math.min(from[1], to[1]) - lift;
  worldArc.setAttribute('d', `M ${from[0]} ${from[1]} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${to[0]} ${to[1]}`);
  peerDot.setAttribute('cx', to[0]);
  peerDot.setAttribute('cy', to[1]);
  peerDot.setAttribute('opacity', '1');
}

function updateClocks() {
  const now = new Date();
  const displayDate = previewOffsetMin === 0 ? now : new Date(now.getTime() + previewOffsetMin * 60_000);
  const ist = partsInZone(displayDate, 'Asia/Kolkata');

  document.getElementById('ist-time').textContent = ist.str;
  document.getElementById('ist-ampm').textContent = ist.ampm;

  const active = hoveredCountry || selectedCountry;
  if (!active) return;

  const info = tzForCountry(active);
  const peer = partsInZone(displayDate, info.tz);
  const dayDiff = Math.round((peer.dayKey - ist.dayKey) / 86_400_000);
  const dayTag = dayDiff === 0 ? '' : dayDiff > 0 ? ' · +1d' : ' · -1d';

  peerCityLabel.textContent = `${shortCountryName(active.n)} · ${info.code}`;
  document.getElementById('pt-time').textContent = peer.str;
  document.getElementById('pt-ampm').textContent = `${peer.ampm}${dayTag}`;

  const chip = document.getElementById('overlap-status');
  const startH = active.id === '840' ? 8 : 9;
  const endH = 17;
  if (active.id === '356') {
    chip.className = 'overlap-chip active';
    chip.textContent = '● HOME · NASHIK';
  } else if (peer.h >= startH && peer.h < endH) {
    chip.className = 'overlap-chip active';
    chip.textContent = `● ${info.code} WORK HOURS`;
  } else {
    const waitMins = (startH * 60 - (peer.h * 60 + peer.m) + 1440) % 1440;
    chip.className = 'overlap-chip';
    chip.textContent = `Opens ${Math.floor(waitMins / 60)}h ${waitMins % 60}m`;
  }

  if (worldData) {
    drawArc(worldData.india, anchorPoint(active));
  }

  const isPreview = previewOffsetMin !== 0;
  clockResetBtn.hidden = !isPreview;
  if (isPreview) {
    const oh = Math.floor(previewOffsetMin / 60);
    const om = previewOffsetMin % 60;
    dialHint.textContent = `Preview +${oh}h ${String(om).padStart(2, '0')}m`;
  } else {
    dialHint.textContent = 'Hover or click any country';
  }
}

function positionTooltip(e, country) {
  const stageRect = worldStage.getBoundingClientRect();
  const x = Math.max(76, Math.min(stageRect.width - 76, e.clientX - stageRect.left));
  const y = Math.max(38, e.clientY - stageRect.top);
  const info = tzForCountry(country);
  const now = previewOffsetMin === 0 ? new Date() : new Date(Date.now() + previewOffsetMin * 60_000);
  const peer = partsInZone(now, info.tz);
  const ist = partsInZone(now, 'Asia/Kolkata');
  const dayDiff = Math.round((peer.dayKey - ist.dayKey) / 86_400_000);
  const dayTag = dayDiff === 0 ? '' : dayDiff > 0 ? ' +1d' : ' -1d';
  mapTooltip.textContent = `${country.n} · ${info.code} · ${peer.str} ${peer.ampm}${dayTag}`;
  mapTooltip.style.left = `${x}px`;
  mapTooltip.style.top = `${y}px`;
  mapTooltip.hidden = false;
}

function refreshCountryClasses() {
  const hoveringOther = hoveredCountry && selectedCountry && hoveredCountry.id !== selectedCountry.id;
  countryEls.forEach((el, id) => {
    const isHome = id === '356';
    const isSelected = Boolean(selectedCountry && selectedCountry.id === id && !isHome);
    const isHover = Boolean(hoveredCountry && hoveredCountry.id === id && !isHome);
    el.classList.toggle('is-home', isHome);
    el.classList.toggle('is-selected', isSelected);
    el.classList.toggle('is-dimmed', isSelected && Boolean(hoveringOther));
    el.classList.toggle('is-hover', isHover);
  });
}

fetch('data/world.json')
  .then((r) => r.json())
  .then((data) => {
    worldData = data;
    homeDot.setAttribute('cx', data.india[0]);
    homeDot.setAttribute('cy', data.india[1]);
    homeDot.setAttribute('opacity', '1');
    homePulse.setAttribute('cx', data.india[0]);
    homePulse.setAttribute('cy', data.india[1]);
    homePulse.setAttribute('opacity', '1');

    const frag = document.createDocumentFragment();
    data.countries.forEach((c) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', c.d);
      p.setAttribute('class', 'country-path');
      p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button');
      p.setAttribute('aria-label', `${c.n} timezone`);
      p.addEventListener('pointerenter', (e) => {
        hoveredCountry = c;
        refreshCountryClasses();
        updateClocks();
        positionTooltip(e, c);
      });
      p.addEventListener('pointermove', (e) => {
        if (hoveredCountry && hoveredCountry.id === c.id) positionTooltip(e, c);
      });
      p.addEventListener('pointerleave', () => {
        hoveredCountry = null;
        mapTooltip.hidden = true;
        refreshCountryClasses();
        updateClocks();
      });
      p.addEventListener('click', () => {
        selectedCountry = c;
        refreshCountryClasses();
        updateClocks();
        const info = tzForCountry(c);
        showToast(`Pinned ${c.n} (${info.code})`);
      });
      p.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectedCountry = c;
          refreshCountryClasses();
          updateClocks();
        }
      });
      countryEls.set(c.id, p);
      frag.appendChild(p);
    });
    worldCountriesGroup.appendChild(frag);

    selectedCountry = data.countries.find((c) => c.id === '840') || data.countries[0];
    refreshCountryClasses();
    updateClocks();
  })
  .catch(() => {
    dialHint.textContent = 'Map failed to load';
  });

clockScrubber.addEventListener('input', (e) => {
  previewOffsetMin = Number(e.target.value);
  updateClocks();
});

clockResetBtn.addEventListener('click', () => {
  previewOffsetMin = 0;
  clockScrubber.value = '0';
  updateClocks();
  showToast('Back to live world time');
});

updateClocks();
setInterval(updateClocks, 1000);

// 4. PatchPilot Interactive Before/After Diff Slider
const DIFF_SAMPLES = {
  sql: {
    before: [
      '  for model in models.values():',
      '-     table = to_snake(model.name)',
      '      # Fails if table is "order"',
      '      lines.append(f"CREATE TABLE {table}")',
    ].join('\n'),
    after: [
      '+ def _quote(name: str) -> str:',
      '+     if name.lower() in SQL_RESERVED:',
      '+         return f\'"{name}"\'',
      '+ table = _quote(to_snake(model.name))',
    ].join('\n'),
    meta: 'Risk 1/100 · +15/-1 · [UNRESOLVED]',
  },
  discount: {
    before: [
      '  def apply_discount(price, percent):',
      '-     return round(price*(1-percent/100), 2)',
      '      # (50, 150) => -25.0  FAIL',
    ].join('\n'),
    after: [
      '  def apply_discount(price, percent):',
      '+     pct = max(0.0, min(100.0, percent))',
      '+     return round(max(0, price*(1-pct/100)), 2)',
      '      # (50, 150) => 0.0    PASS',
    ].join('\n'),
    meta: 'Risk 0/100 · +2/-1 · RED → GREEN',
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
    { label: 'patch_applied #2', left: 74, width: 26, ms: 64664, tok: '6383 tok', cls: 'span-dark', note: 'Attempt 2 self-heal — 1 test left, reported [UNRESOLVED]' },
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
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'flame-row';
    const durStr = sp.ms >= 1000 ? `${(sp.ms / 1000).toFixed(1)}s` : `${sp.ms}ms`;
    row.innerHTML = `
      <span class="flame-name">${sp.label}</span>
      <span class="flame-track">
        <span class="flame-bar-fill ${sp.cls}" style="left:${sp.left}%;width:${Math.max(sp.width, 6)}%"></span>
      </span>
      <span class="flame-dur">${durStr}</span>
    `;
    const show = () => {
      flameCanvas.querySelectorAll('.flame-row').forEach((el) => el.classList.remove('active'));
      row.classList.add('active');
      flameReadout.textContent = `${sp.label} · ${durStr} · ${sp.tok} — ${sp.note}`;
    };
    row.addEventListener('mouseenter', show);
    row.addEventListener('focus', show);
    row.addEventListener('click', show);
    flameCanvas.appendChild(row);
  });
  flameReadout.textContent =
    key === 'live'
      ? 'Run cp-751817ae (OpenRouter) · 3m 35s · Hover any span for detail'
      : 'Run cp-9b3fd11b (Demo) · 3.9s · Hover any span for detail';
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
  sql: `CREATE TABLE order (\n  id INTEGER PRIMARY KEY NOT NULL,\n  amount REAL NOT NULL,\n  paid BOOLEAN NOT NULL\n);`,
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
      'Combines synthetic Q&A/adversarial dataset generation, prompt A/B regression diffs (33.3% → 100% on the built-in offline demo suite), and hybrid BM25 + TF-IDF + RRF retrieval benchmarks.',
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

function openWorkIndex() {
  const items = [
    { id: 'control-plane', name: 'ControlPlane', sub: 'FastAPI + React/TS + SSE command center', tag: 'FLAGSHIP' },
    { id: 'patch-pilot',   name: 'PatchPilot',   sub: 'Repro-first issue-to-PR engine & rollback', tag: 'FLAGSHIP' },
    { id: 'eval-studio',   name: 'eval-studio',  sub: 'Datasets, prompt A/B, RAG bench & routing', tag: '5 MODULES' },
    { id: 'agent-forge',   name: 'agent-forge',  sub: 'Builder, tool firewall, flamegraph & cache', tag: '4 MODULES' },
    { id: 'repo-pilot',    name: 'repo-pilot',   sub: 'AST packing, diff risk & parallel review', tag: '3 MODULES' },
    { id: 'api-forge',     name: 'api-forge',    sub: 'JSON → Pydantic / TS / SQL & contract tests', tag: '2 MODULES' },
  ];
  drawerKicker.textContent = 'ALL SELECTED WORK · 7 PUBLIC PROJECTS';
  drawerTitle.textContent = 'Explore Work';
  drawerBody.innerHTML = `
    <div class="work-index-list">
      ${items
        .map(
          (it) => `
        <button type="button" class="work-index-item" data-index-open="${it.id}">
          <div class="work-index-main">
            <strong>${it.name}</strong>
            <span>${it.sub}</span>
          </div>
          <span class="work-index-meta">${it.tag} →</span>
        </button>`
        )
        .join('')}
      <a class="work-index-item" href="https://nilesisdabest.github.io/krona-web/" target="_blank" rel="noreferrer">
        <div class="work-index-main">
          <strong>Krona Web</strong>
          <span>Local-first expense tracker &amp; receipt OCR PWA</span>
        </div>
        <span class="work-index-meta">LIVE APP ↗</span>
      </a>
    </div>
  `;
  drawerBody.querySelectorAll('[data-index-open]').forEach((btn) => {
    btn.addEventListener('click', () => openCase(btn.dataset.indexOpen, true));
  });
  drawerFoot.innerHTML = `
    <a class="pill-btn solid" href="https://github.com/NilesIsDaBest" target="_blank" rel="noreferrer">All 13 Public Repos ↗</a>
  `;
  drawerBackdrop.hidden = false;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

function openCase(id, fromIndex = false) {
  const cs = CASE_STUDIES[id];
  if (!cs) return;
  drawerKicker.innerHTML = fromIndex
    ? `<button type="button" class="drawer-back-btn" id="drawer-back">← All Work</button> · ${cs.kicker}`
    : cs.kicker;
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
  const backBtn = document.getElementById('drawer-back');
  if (backBtn) backBtn.addEventListener('click', openWorkIndex);
  drawerBackdrop.hidden = false;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

document.getElementById('explore-work-btn').addEventListener('click', openWorkIndex);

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
