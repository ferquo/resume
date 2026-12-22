const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = matchMedia('(hover: hover)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ---------- Code shown behind the hero ---------- */

const TS = `import { Engineer, Role } from "./career";
import { angular, ngrx, react, mobx } from "./frontend";
import { aspnet, efCore, cosmos, neo4j } from "./backend";

export const ferenc: Engineer = {
  since: 2012,
  role: Role.TeamLeader,
  languages: ["Romanian", "Hungarian", "English"],
  toolbox: {
    backend: [aspnet, efCore, cosmos, neo4j],
    frontend: [angular, ngrx, react, mobx],
  },
  mindset: ["Ownership", "Product Thinking"],
};

// keep it scalable, keep it maintainable
export function prioritize(backlog: Feature[]) {
  return backlog
    .filter((feature) => feature.deliversValue)
    .sort((a, b) => b.impact - a.impact);
}

export async function ship(feature: Feature) {
  const design = await architect(feature);
  const build = await compile(design);

  if (!build.passed) {
    return ship(feature.simplify());
  }

  return deploy(build, { target: "azure" });
}

describe("collaboration", () => {
  it("delivers real value to users", async () => {
    const result = await ship(nextFeature());
    expect(result.users).toBe("happy");
  });
});
`.split('\n');

const CS = `namespace Visma.Engineering;

public sealed class TeamLeader : SeniorSoftwareEngineer
{
    private readonly ICloud _azure;
    private readonly IRepository<Feature> _features;

    public TeamLeader(ICloud azure, IRepository<Feature> features)
    {
        _azure = azure;
        _features = features;
    }

    // complex requirements in, scalable solutions out
    public async Task<Solution> TransformAsync(Requirements complex)
    {
        var domain = complex.Model();
        var design = CleanArchitecture.For(domain);

        foreach (var feature in design.Features)
        {
            await _features.AddAsync(feature);
        }

        return design.Build();
    }

    public async Task DeployAsync(Solution solution)
    {
        var plan = solution.OptimizeCost();
        await _azure.ReleaseAsync(plan, automated: true);
    }

    public IEnumerable<Role> Career()
    {
        yield return new Role("Cylex", 2012);
        yield return new Role("Trencadis", 2014);
        yield return new Role("Nordlogic", 2015);
        yield return new Role("Dirico & Staffbase", 2020);
        yield return new Role("Visma", 2023, promoted: 2026);
    }
}
`.split('\n');

const KEYWORDS = 'import from export const function return async await if new var foreach in public private readonly sealed class namespace yield true';
const TOKEN = new RegExp([
    '(?<c>//.*$)',
    '(?<s>"[^"]*")',
    `(?<k>\\b(?:${KEYWORDS.split(' ').join('|')})\\b)`,
    '(?<t>\\b[A-Z]\\w*)',
    '(?<f>\\b\\w+(?=\\())',
    '(?<n>\\b\\d+\\b)',
    '(?<v>\\w+)',
    '(?<p>[^\\w\\s"]+)',
].join('|'), 'g');
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function highlight(line) {
    let html = '';
    let last = 0;
    for (const m of line.matchAll(TOKEN)) {
        const [type] = Object.entries(m.groups).find(([, v]) => v !== undefined);
        html += line.slice(last, m.index) + `<span class="t-${type}">${escapeHtml(m[0])}</span>`;
        last = m.index + m[0].length;
    }
    return html;
}

const codeLines = (lines, count) =>
    Array.from({ length: count }, (_, i) => `<div class="ln">${highlight(lines[i % lines.length])}</div>`).join('');

/* ---------- Hero ---------- */

const hero = document.querySelector('.hero');
const photo = hero.querySelector('.photo');
const copy = hero.querySelector('.copy');
const statusPos = hero.querySelector('.status-pos');
const LINE_H = 27;
const ROWS = Math.ceil(Math.max(screen.height, 900) / LINE_H) + 6;

function makeSheet(kind) {
    const sheet = document.createElement('div');
    sheet.className = `sheet ${kind}`;
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML =
        `<div class="band"></div>
         <div class="gutter">${Array.from({ length: ROWS }, (_, i) => `<div class="ln">${i + 1}</div>`).join('')}</div>
         <div class="col col-a">${codeLines(TS, ROWS)}</div>
         <div class="col col-b">${codeLines(CS, ROWS)}</div>`;
    return sheet;
}

const bars = makeSheet('bars');
const code = makeSheet('code');
hero.prepend(bars);

// The source layer repeats every rendered element in the same position
const source = document.createElement('div');
source.className = 'source';
source.setAttribute('aria-hidden', 'true');
const glyphPhoto = document.createElement('canvas');
glyphPhoto.className = 'photo';
const sourceCopy = copy.cloneNode(true);
const sourceName = document.createElement('div');
sourceName.className = 'name';
sourceName.append(...sourceCopy.querySelector('.name').childNodes);
sourceCopy.querySelector('.name').replaceWith(sourceName);
source.append(code, glyphPhoto, sourceCopy);
copy.after(source);

// Redraw the portrait with characters from the code, coloured by brightness
function drawGlyphPhoto() {
    const size = photo.clientWidth;
    if (!size || !photo.naturalWidth) return;
    const cellW = clamp(size / 165, 3.6, 5.4);
    const cellH = cellW * 1.45;
    const cols = Math.floor(size / cellW);
    const rows = Math.floor(size / cellH);

    const sample = document.createElement('canvas');
    sample.width = cols;
    sample.height = rows;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(photo, 0, 0, cols, rows);
    const { data } = sctx.getImageData(0, 0, cols, rows);

    const dpr = Math.min(devicePixelRatio || 1, 2);
    glyphPhoto.width = glyphPhoto.height = Math.round(size * dpr);
    const ctx = glyphPhoto.getContext('2d');
    ctx.scale(dpr, dpr);
    // A dimmed photo under the glyphs keeps the face recognisable
    ctx.drawImage(photo, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgb(26 32 48 / 0.58)';
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = `700 ${cellH * 1.12}px Recursive, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = CS.join('').replace(/\s+/g, '');
    // slate shadows through the suit's brown and the tie's gold to cream highlights
    const ramp = [[40, 50, 76], [78, 80, 106], [146, 108, 88], [214, 154, 98], [246, 208, 146], [255, 248, 232]];
    const tone = (light) => {
        const at = clamp((light - 0.05) / 0.75, 0, 0.999) * (ramp.length - 1);
        const [from, to] = [ramp[Math.floor(at)], ramp[Math.floor(at) + 1]];
        return from.map((c, k) => Math.round(c + (to[k] - c) * (at % 1)));
    };
    let n = 0;
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const i = (y * cols + x) * 4;
            if (data[i + 3] < 110) continue;
            const light = (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11) / 255;
            const px = x * cellW;
            const py = y * cellH;
            ctx.fillStyle = `rgb(${tone(light)})`;
            ctx.fillText(text[n++ % text.length], px + cellW / 2, py + cellH / 2);
        }
    }
}

// Code lines never run behind the name and role
function clearLinesBehindCopy() {
    const box = copy.getBoundingClientRect();
    const top = box.top - 18;
    const bottom = box.bottom + 34;
    const a = bars.querySelectorAll('.col-a .ln');
    const b = code.querySelectorAll('.col-a .ln');
    const rects = Array.from(a, (el) => el.getBoundingClientRect());
    rects.forEach((r, i) => {
        const hide = r.bottom > top && r.top < bottom;
        a[i].classList.toggle('hid', hide);
        b[i].classList.toggle('hid', hide);
    });
    // The opening quote hangs into the gutter: drop the numbers it would cross
    const quoteEnd = box.top + parseFloat(getComputedStyle(sourceName).fontSize) * 0.4;
    code.querySelectorAll('.gutter .ln').forEach((el, i) => {
        el.classList.toggle('hid', rects[i].bottom > box.top - 12 && rects[i].top < quoteEnd);
    });
}

const layers = [
    // element, scroll rate, pointer shift in px
    [bars, 0.06, -7], [code, 0.06, -7],
    [photo, 0.16, 9], [glyphPhoto, 0.16, 9],
    [copy, 0.36, -3], [sourceCopy, 0.36, -3],
];

const band = bars.querySelector('.band');
const gutter = bars.querySelectorAll('.gutter .ln');
const TRAIL = reduceMotion ? 1 : 5;
const lens = { x: 0, y: 0, inside: false, r: 0, trail: [] };
let size = { w: 0, h: 0, sheetTop: 0, colLeft: 0, charW: 9 };
let tilt = 0;
let row = -1;
let raf = 0;
let last = 0;
let autoStart = 0;
let autoUntil = 0;

const baseRadius = () => clamp(size.w * 0.125, 95, 190);

function measure() {
    layers.forEach(([el]) => { el.style.transform = 'none'; });
    const probe = bars.querySelector('.col-a');
    size = {
        w: hero.clientWidth,
        h: hero.clientHeight,
        sheetTop: bars.offsetTop,
        colLeft: probe.offsetLeft,
        charW: 9,
    };
    // On small screens the portrait takes whatever height the text leaves
    const room = size.h - (copy.offsetTop + copy.offsetHeight) - 6;
    hero.style.setProperty('--photo-room', `${Math.max(room, 120)}px`);
    clearLinesBehindCopy();
    drawGlyphPhoto();
    wake();
}

function setRow(next, col) {
    if (next !== row) {
        gutter[row]?.classList.remove('on');
        gutter[next]?.classList.add('on');
        band.style.transform = `translateY(${next * LINE_H}px)`;
        row = next;
    }
    statusPos.textContent = `Ln ${next + 1}, Col ${col}`;
}

function paintLens() {
    const show = lens.r > 1;
    source.style.visibility = show ? 'visible' : 'hidden';
    if (!show) return;
    const mask = lens.trail.map((p, i) => {
        const r = lens.r * (1 - i * 0.14);
        return `radial-gradient(circle ${r.toFixed(1)}px at ${p.x.toFixed(1)}px ${p.y.toFixed(1)}px,` +
            `#000 25%,rgba(0,0,0,.72) 55%,rgba(0,0,0,.2) 82%,transparent)`;
    }).join(',');
    source.style.webkitMaskImage = mask;
    source.style.maskImage = mask;
}

function frame(now) {
    const dt = Math.min(250, now - last || 16);
    last = now;
    const ease = (tau) => (reduceMotion ? 1 : 1 - Math.exp(-dt / tau));
    const scroll = Math.min(scrollY, size.h);

    // Without a pointer the lens moves by itself: once on load, and for a while on touch screens
    const auto = !lens.inside && now < autoUntil;
    if (auto && now > autoStart) {
        const t = (now - autoStart) / 1000;
        lens.x = size.w * (0.5 + 0.27 * Math.cos(t * 0.9));
        lens.y = size.h * (0.5 + 0.2 * Math.sin(t * 1.3));
    }
    const holding = auto && now < autoStart;
    const goal = lens.inside || auto ? baseRadius() : 0;
    if (!holding) lens.r += (goal - lens.r) * ease(goal ? 210 : 320);

    let moving = auto || Math.abs(goal - lens.r) > 0.5;
    let lead = lens;
    lens.trail.forEach((p, i) => {
        const k = ease(i ? 75 : 45);
        const dx = lead.x - p.x;
        const dy = lead.y - p.y;
        p.x += dx * k;
        p.y += dy * k;
        if (Math.abs(dx) + Math.abs(dy) > 0.3) moving = true;
        lead = p;
    });

    if (!reduceMotion) {
        const wanted = lens.inside ? (lens.x / size.w - 0.5) * 2 : 0;
        tilt += (wanted - tilt) * ease(260);
        if (Math.abs(wanted - tilt) > 0.002) moving = true;
        for (const [el, rate, shift] of layers) {
            el.style.transform = `translate3d(${(tilt * shift).toFixed(2)}px,${(-scroll * rate).toFixed(2)}px,0)`;
        }
    }

    if (lens.inside) {
        const offset = reduceMotion ? 0 : scroll * 0.06;
        const y = lens.y - size.sheetTop + offset;
        const col = Math.floor((lens.x - size.colLeft) / size.charW) + 1;
        setRow(clamp(Math.floor(y / LINE_H), 0, ROWS - 1), Math.max(1, col));
    }
    band.classList.toggle('on', lens.inside);
    paintLens();

    raf = moving && scrollY < size.h ? requestAnimationFrame(frame) : 0;
}

function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
}

function point(e) {
    const box = hero.getBoundingClientRect();
    lens.x = e.clientX - box.left;
    lens.y = e.clientY - box.top;
    if (!lens.inside && lens.r < 1) lens.trail.forEach((p) => { p.x = lens.x; p.y = lens.y; });
    lens.inside = true;
    autoUntil = 0;
    wake();
}

function release() {
    lens.inside = false;
    wake();
}

hero.addEventListener('pointermove', point);
hero.addEventListener('pointerdown', point);
hero.addEventListener('pointerleave', release);
hero.addEventListener('pointercancel', release);

/* ---------- Scroll-linked details further down ---------- */

const ad = document.querySelector('.ad');
const drift = document.createElement('div');
drift.className = 'drift bars';
drift.setAttribute('aria-hidden', 'true');
drift.innerHTML = codeLines(CS.slice(13), 20);
ad.prepend(drift);

const tabs = document.querySelector('.tabs');
const sections = [...document.querySelectorAll('main > section, .contact')];
let currentTab = null;

function updateTab() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const section = atEnd
        ? sections.at(-1)
        : sections.findLast((el) => el.getBoundingClientRect().top < innerHeight * 0.45);
    const tab = tabs.querySelector(`[href="#${section?.id ?? 'top'}"]`);
    if (tab === currentTab) return;
    currentTab?.removeAttribute('aria-current');
    tab.setAttribute('aria-current', 'true');
    tabs.scrollTo({ left: tab.offsetLeft - 60, behavior: reduceMotion ? 'auto' : 'smooth' });
    currentTab = tab;
}

const log = document.querySelector('.log');
const logFill = document.querySelector('.log-fill');

function onScroll() {
    updateTab();
    const vh = innerHeight;
    const l = log.getBoundingClientRect();
    const progress = reduceMotion ? 1 : clamp((vh * 0.62 - l.top) / l.height, 0, 1);
    logFill.style.transform = `scaleY(${progress.toFixed(4)})`;
    if (!reduceMotion) {
        const a = ad.getBoundingClientRect();
        if (a.bottom > -100 && a.top < vh + 100) {
            drift.style.transform = `translate3d(0,${((a.top + a.height / 2 - vh / 2) * -0.3).toFixed(1)}px,0)`;
        }
    }
    if (scrollY < size.h) wake();
}
addEventListener('scroll', onScroll, { passive: true });

let resizeTimer;
addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Phone browsers also fire this when the address bar slides away
        if (hero.clientWidth !== size.w || hero.clientHeight !== size.h) measure();
        onScroll();
    }, 120);
});

/* ---------- Start: the page opens as source, then renders ---------- */

const timeout = (ms) => new Promise((done) => { setTimeout(done, ms); });
async function start() {
    await Promise.race([
        Promise.all([
            document.fonts.load('600 12px Recursive'),
            document.fonts.load('850 100px Recursive'),
            photo.decode().catch(() => {}),
        ]),
        timeout(2000),
    ]);

    lens.trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0 }));
    measure();
    if (!reduceMotion && scrollY < size.h * 0.5) {
        lens.x = size.w * 0.77;
        lens.y = size.h * 0.5;
        lens.trail.forEach((p) => { p.x = lens.x; p.y = lens.y; });
        lens.r = Math.hypot(size.w, size.h) * 1.6;
        autoStart = performance.now() + 450;
        autoUntil = autoStart + (canHover ? 3600 : 14000);
    }
    paintLens();
    hero.classList.add('ready');
    wake();
    onScroll();
}

start();
photo.addEventListener('load', drawGlyphPhoto);
