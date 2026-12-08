/* hnnbrg.dk – sprog, header, scroll-effekter, tidslinjer og simulationen af store tals lov i toppen */
{
const root = document.documentElement;
root.classList.add('js');
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------------------------------------------------------------- i18n */
const EN = {
  'skip': 'Skip to content',
  'nav.label': 'Main menu',
  'nav.profil': 'Profile', 'nav.erfaring': 'Experience', 'nav.kompetencer': 'Skills',
  'nav.uddannelse': 'Education', 'nav.kontakt': 'Contact',
  'cv.long': 'Download CV (PDF)', 'cv.pdf': 'Download as PDF ↓',
  'hero.eyebrow': 'Actuary · Copenhagen',
  'hero.claim': 'Data-driven decisions. Transparent solutions.',
  'hero.f1': 'Actuary at AP Pension since 2024',
  'hero.f2': 'Previously actuary at Danica Pension',
  'hero.f3': 'MSc in Actuarial Mathematics, University of Copenhagen',
  'board.label': 'Simulation of an empirical mean: move the pointer from left to right to draw more numbers, click to see the true mean, click again to start over',
  'profile.alt': 'Portrait of Lasse Henneberg',
  'profile.statement': 'A versatile actuary with an interest in <em>business development and project management.</em>',
  'profile.p1': 'Throughout my career I have worked with risk, profitability and technical provisions in both market-rate pensions and health and accident insurance. I combine a solid mathematical foundation with hands-on experience in SQL, R and SAS.',
  'profile.p2': 'I care about analyses being reproducible, well documented and understandable to the people who use them – from colleagues in the field to the executive board and board of directors.',
  'exp.ap.when': '2024 – present', 'role.actuary': 'Actuary',
  'exp.ap.1': 'Special bonus provisions, equity contributions and the Thiele note for market-rate products.',
  'exp.ap.2': 'Data extraction and analysis in SQL and R, version-controlled in Git.',
  'exp.ap.3': 'Business development and sales management – including presenting results and recommendations to the executive board and board of directors.',
  'exp.da.1': 'Profitability calculations and ad hoc analyses for external communication.',
  'exp.da.2': 'Operation and development of models for technical provisions in health and accident insurance (SAS).',
  'exp.da.3': 'Stress scenarios for Solvency II.',
  'sk.act.h': 'Actuarial expertise',
  'sk.act.p': 'Technical provisions, bonus and equity contributions, profitability calculations and Solvency II stress scenarios – in market-rate pensions and health and accident insurance.',
  'sk.data.h': 'Data handling',
  'sk.data.p': 'Validation and quality assurance of data, and handling incomplete and low-quality data.',
  'sk.stat.h': 'Statistics and modelling',
  'sk.stat.p': 'Generalised linear models (GLM), model fitting and validation, and prediction.',
  'sk.com.h': 'Communication',
  'sk.com.p': 'Clear conclusions and recommendations for colleagues, executives and boards.',
  'sk.tools.h': 'Tools', 'sk.lang.h': 'Languages',
  'sk.lang.p': 'Danish (native) and English (professional proficiency)',
  'ed.msc': 'MSc in Actuarial Mathematics', 'ed.bsc': 'BSc in Actuarial Mathematics', 'ed.course': 'course',
  'ed.daf': 'Statistical methods for disability (loss of earning capacity)',
  'org.ku': 'University of Copenhagen', 'org.daf': 'The Danish Society of Actuaries',
  'ed.pub.label': 'Peer-reviewed article in',
  'ed.pub.p': 'co-author, published under the name Lasse Christensen',
  'ed.pub.cta': 'Read the article',
  'ct.mail': 'Email', 'ct.copy': 'Copy',
  'ftr.role': 'Actuary in Copenhagen', 'ftr.top': 'Back to top ↑'
};
const META = {
  da: { title: 'Lasse Henneberg · Aktuar i København', cv: 'cv/Lasse-Henneberg-CV.pdf', copied: 'E-mail kopieret', copyFail: 'Kunne ikke kopiere – adressen er lasse@hnnbrg.dk',
        open: 'Åbn menu', close: 'Luk menu',
        desc: 'Lasse Henneberg er aktuar hos AP Pension. Datadrevne beslutninger. Gennemsigtige løsninger. Hensættelser, lønsomhed og anbefalinger til ledelsen.' },
  en: { title: 'Lasse Henneberg · Actuary in Copenhagen', cv: 'cv/Lasse-Henneberg-CV-EN.pdf', copied: 'Email copied', copyFail: 'Could not copy – the address is lasse@hnnbrg.dk',
        open: 'Open menu', close: 'Close menu',
        desc: 'Lasse Henneberg is an actuary at AP Pension. Data-driven decisions. Transparent solutions. Technical provisions, profitability and recommendations to management.' }
};
const orig = new WeakMap();
$$('[data-i18n]').forEach(el => orig.set(el, { html: el.innerHTML }));
$$('[data-i18n-attr]').forEach(el => {
  const o = orig.get(el) || {}; o.attrs = {};
  el.dataset.i18nAttr.split(';').forEach(p => { const a = p.split(':')[0]; o.attrs[a] = el.getAttribute(a) || ''; });
  orig.set(el, o);
});
let lang = 'da';
const T = k => META[lang][k];

function setLang(l, save) {
  lang = l === 'en' ? 'en' : 'da';
  root.lang = lang; root.dataset.lang = lang;
  $$('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    el.innerHTML = lang === 'en' && EN[k] != null ? EN[k] : orig.get(el).html;
  });
  $$('[data-i18n-attr]').forEach(el => el.dataset.i18nAttr.split(';').forEach(p => {
    const [a, k] = p.split(':');
    el.setAttribute(a, lang === 'en' && EN[k] != null ? EN[k] : orig.get(el).attrs[a]);
  }));
  $$('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
  $$('[data-cv]').forEach(a => { a.href = T('cv'); a.setAttribute('download', T('cv').split('/').pop()); });
  document.title = T('title');
  $('meta[name=description]')?.setAttribute('content', T('desc'));
  burgerLabel();
  splitStatement();
  if (save) { try { localStorage.setItem('lang', lang); } catch (e) {} }
}

/* ---------------------------------------------------------------- header + menu */
const hdr = $('#hdr'), hero = $('.hero'), burger = $('.burger'), mnav = $('#mnav');
function burgerLabel() { burger.setAttribute('aria-label', hdr.classList.contains('open') ? T('close') : T('open')); }
function setMenu(open) {
  hdr.classList.toggle('open', open);
  mnav.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
  root.classList.toggle('menu-open', open);
  burgerLabel();
}
burger.addEventListener('click', () => setMenu(!hdr.classList.contains('open')));
mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && hdr.classList.contains('open')) { setMenu(false); burger.focus(); } });
addEventListener('resize', () => { if (innerWidth > 1080 && hdr.classList.contains('open')) setMenu(false); });
$$('[data-set-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.setLang, true)));

const navLinks = $$('.nav a');
const secIO = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id], footer[id]').forEach(s => secIO.observe(s));

/* ---------------------------------------------------------------- reveal */
$$('[data-reveal]').forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
  const i = sibs.indexOf(el);
  if (i > 0) el.style.setProperty('--d', Math.min(i, 5) * 0.07 + 's');
});
const revIO = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); revIO.unobserve(en.target); }
}), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
$$('[data-reveal]').forEach(el => revIO.observe(el));

/* ---------------------------------------------------------------- statement, word by word */
let words = [];
function splitStatement() {
  const el = $('#statement'); if (!el) return;
  const walk = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.append(part);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1) walk(ch);
  });
  walk(el);
  words = $$('.w', el);
  onScroll();
}

/* ---------------------------------------------------------------- scroll-linked effects */
const bar = $('.progress i'), tls = $$('.tl'), statement = $('#statement');
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  const solid = y > hero.offsetHeight - 90;
  hdr.classList.toggle('solid', solid);
  hdr.classList.toggle('dim', !solid && y > 12);
  const max = root.scrollHeight - vh;
  bar.style.setProperty('--sp', max > 0 ? (y / max).toFixed(4) : 0);
  if (statement && words.length) {
    const r = statement.getBoundingClientRect();
    const p = RM.matches ? 1 : clamp((vh * 0.88 - r.top) / (r.height + vh * 0.3));
    const lit = Math.ceil(p * words.length * 1.1);
    words.forEach((w, i) => w.classList.toggle('lit', i < lit));
  }
  const trig = vh * 0.62;
  tls.forEach(tl => {
    const r = tl.getBoundingClientRect();
    tl.style.setProperty('--p', clamp((trig - r.top - 14) / (r.height - 20)).toFixed(4));
    $$('.tl-item', tl).forEach(it => it.classList.toggle('on', it.getBoundingClientRect().top + 17 < trig));
  });
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll, { passive: true });

/* ---------------------------------------------------------------- copy e-mail */
const toastEl = $('#toast'); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2600); }
$('#copy')?.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('lasse@hnnbrg.dk'); toast(T('copied')); }
  catch (e) { toast(T('copyFail')); }
});
$('#year').textContent = new Date().getFullYear();

/* ---------------------------------------------------------------- store tals lov
   Markøren trækker tal fra en skjult fordeling: jo længere mod højre, jo flere (logaritmisk
   skala). Den rosa linje er det empiriske gennemsnit. Klik viser det sande gennemsnit og
   fordelingens form; klik igen starter forfra med en ny fordeling. Ingen tekst. */
const NMAX = 2000;
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const expo = () => -Math.log(1 - Math.random());
const S3 = Math.sqrt(3);
const DISTS = [                                   // alle med middelværdi 0 og spredning 1
  { z: gauss, pdf: z => Math.exp(-z * z / 2) },
  { z: () => (Math.random() * 2 - 1) * S3, pdf: z => Math.abs(z) <= S3 ? 1 : 0 },
  { z: () => expo() - 1, pdf: z => z > -1 ? Math.exp(-(z + 1)) : 0 },
  { z: () => (expo() + expo() - 2) / Math.SQRT2, pdf: z => { const g = z * Math.SQRT2 + 2; return g > 0 ? g * Math.exp(-g) : 0; } },
  { z: () => (Math.random() < .5 ? -.8 : .8) + .6 * gauss(), pdf: z => Math.exp(-((z - .8) ** 2) / .72) + Math.exp(-((z + .8) ** 2) / .72) }
];
const easeIO = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);

class Sim {
  constructor(btn) {
    this.btn = btn; this.cv = $('canvas', btn); this.ctx = this.cv.getContext('2d');
    this.raf = 0; this.vis = false; this.last = 0;
    this.round(); this.resize();
    new ResizeObserver(() => { this.resize(); this.draw(performance.now()); }).observe(btn);
    new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; this.kick(); }).observe(btn);
    btn.addEventListener('pointermove', e => {
      if (this.state) return;
      const r = btn.getBoundingClientRect();
      this.grow(clamp((e.clientX - r.left - this.L) / (this.R - this.L)));
    });
    btn.addEventListener('click', () => this.toggle());
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowRight' && !this.state) { e.preventDefault(); this.grow(Math.min(1, this.u + .06)); } });
  }
  round() {
    this.d = DISTS[Math.random() * DISTS.length | 0]; this.sgn = Math.random() < .5 ? 1 : -1;
    this.mu = .3 + Math.random() * .4; this.sd = .07 + Math.random() * .09;
    this.xs = []; this.jit = []; this.born = []; this.means = []; this.sum = 0; this.u = -1;
    this.state = 0; this.rev = 0; this.fade = 0; this.lastBirth = 0;
    this.btn.style.cursor = 'crosshair';
  }
  resize() {
    const w = this.btn.clientWidth, h = this.btn.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    this.W = w; this.H = h;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.L = 16; this.R = w - Math.min(72, w * .16); this.T = 18; this.B = h - 18;
  }
  X(n) { return this.L + (this.R - this.L) * Math.log(n) / Math.log(NMAX); }
  Y(v) { return this.T + (1 - v) * (this.B - this.T); }
  grow(u) {
    if (u <= this.u) return;
    this.u = u;
    const target = Math.round(Math.exp(u * Math.log(NMAX))), now = performance.now();
    while (this.xs.length < target) {
      const v = this.mu + this.sgn * this.sd * this.d.z();
      this.xs.push(v); this.jit.push((Math.random() - .5) * 3); this.born.push(now);
      this.sum += v; this.means.push(this.sum / this.xs.length);
      this.lastBirth = now;
    }
    this.kick();
  }
  toggle() {
    if (this.state === 0) { if (!this.xs.length) return; this.state = 1; this.rev = RM.matches ? 1 : 0; this.btn.style.cursor = 'pointer'; }
    else if (this.state === 1) { this.state = 2; this.fade = 0; if (RM.matches) this.round(); }
    this.kick();
  }
  kick() { if (!this.raf && this.vis) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.step(t)); } }
  step(now) {
    this.raf = 0;
    const dt = Math.min(60, now - this.last); this.last = now;
    if (this.state === 1 && this.rev < 1) this.rev = Math.min(1, this.rev + dt / 900);
    if (this.state === 2) { this.fade += dt / 450; if (this.fade >= 1) this.round(); }
    this.draw(now);
    const busy = (!this.xs.length && !RM.matches) || now - this.lastBirth < 700 || (this.state === 1 && this.rev < 1) || this.state === 2;
    if (busy) this.kick();
  }
  draw(now) {
    const c = this.ctx, { W, H, L, R } = this;
    if (!W) return;
    c.clearRect(0, 0, W, H);
    const n = this.xs.length, mid = this.Y(.5);
    if (!n) {                                         // the only cue: a breathing dot where it all starts
      const p = RM.matches ? .5 : (Math.sin(now / 420) + 1) / 2;
      const g = c.createLinearGradient(L, 0, L + 90, 0);
      g.addColorStop(0, 'rgba(242,139,157,.45)'); g.addColorStop(1, 'rgba(242,139,157,0)');
      c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(L, mid); c.lineTo(L + 90, mid); c.stroke();
      c.fillStyle = `rgba(242,139,157,${.12 + .14 * p})`; c.beginPath(); c.arc(L, mid, 9 + 7 * p, 0, 6.283); c.fill();
      c.fillStyle = '#f28b9d'; c.beginPath(); c.arc(L, mid, 4.5, 0, 6.283); c.fill();
      return;
    }
    c.save();
    c.globalAlpha = this.state === 2 ? 1 - Math.min(1, this.fade) : 1;
    const base = c.globalAlpha;
    // the draws
    c.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const v = this.xs[i]; if (v < 0 || v > 1) continue;
      const age = now - this.born[i];
      c.globalAlpha = base * (age < 600 ? .18 + .62 * (1 - age / 600) : .18);
      c.beginPath(); c.arc(this.X(i + 1) + this.jit[i], this.Y(v), age < 600 ? 2.2 : 1.7, 0, 6.283); c.fill();
    }
    c.globalAlpha = base;
    // the empirical mean
    const m = this.means[n - 1], hx = this.X(n), hy = this.Y(m);
    c.strokeStyle = '#f28b9d'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i < n; i++) { const x = this.X(i + 1), y = this.Y(clamp(this.means[i])); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke();
    c.setLineDash([4, 5]); c.lineWidth = 1.4; c.strokeStyle = 'rgba(242,139,157,.5)';
    c.beginPath(); c.moveTo(hx, hy); c.lineTo(R, hy); c.stroke(); c.setLineDash([]);
    c.fillStyle = 'rgba(242,139,157,.22)'; c.beginPath(); c.arc(hx, hy, 9, 0, 6.283); c.fill();
    c.fillStyle = '#f28b9d'; c.beginPath(); c.arc(hx, hy, 4.2, 0, 6.283); c.fill();
    // the truth
    if (this.state) {
      const k = easeIO(this.rev), ty = this.Y(this.mu);
      c.globalAlpha = base * k;
      // shape of the distribution, lying on its side to the right
      const pts = [], steps = 120; let mx = 0;
      for (let j = 0; j <= steps; j++) { const v = j / steps, f = this.d.pdf((v - this.mu) / (this.sgn * this.sd)); pts.push([v, f]); mx = Math.max(mx, f); }
      const dw = (W - R - 8) * .9;
      c.beginPath(); c.moveTo(R + 6, this.Y(0));
      pts.forEach(([v, f]) => c.lineTo(R + 6 + f / mx * dw, this.Y(v)));
      c.lineTo(R + 6, this.Y(1)); c.closePath();
      c.fillStyle = 'rgba(255,255,255,.1)'; c.fill();
      c.beginPath(); let pen = false;
      pts.forEach(([v, f]) => { if (f / mx < .003) { pen = false; return; } c[pen ? 'lineTo' : 'moveTo'](R + 6 + f / mx * dw, this.Y(v)); pen = true; });
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
      // the gap between estimate and truth
      c.strokeStyle = '#f28b9d'; c.lineWidth = 2; c.beginPath();
      c.moveTo(R, hy); c.lineTo(R, ty); c.moveTo(R - 5, hy); c.lineTo(R + 5, hy); c.stroke();
      // the true mean, drawn left to right
      c.globalAlpha = base;
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(L, ty); c.lineTo(L + (W - 6 - L) * k, ty); c.stroke();
    }
    c.restore();
  }
}

const boardEl = $('#board');
if (boardEl && window.ResizeObserver && window.IntersectionObserver) new Sim(boardEl);

/* ---------------------------------------------------------------- init */
let start = 'da';
try { start = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || 'da'; } catch (e) {}
setLang(start, false);
onScroll();
}
