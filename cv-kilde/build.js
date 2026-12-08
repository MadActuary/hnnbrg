/*
  Bygger det korte CV som PDF (dansk + engelsk) og delingsbilledet (og.jpg)
  i samme stil som hjemmesiden.

  Kør fra mappen hnnbrg-site:   node cv-kilde/build.js
  Kræver Node 18+ og Playwright (npm i playwright && npx playwright install chromium).
  Ret teksterne i objektet CONTENT herunder og kør scriptet igen.
*/
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT_CV = path.join(ROOT, 'cv');
const OUT_IMG = path.join(ROOT, 'images');

const CONTENT = {
  da: {
    file: 'Lasse-Henneberg-CV.pdf', htmlLang: 'da',
    doc: 'Lasse Henneberg – CV',
    role: 'Aktuar · København',
    claim: 'Datadrevne beslutninger. Gennemsigtige løsninger.',
    profileH: 'Profil',
    profile: 'Aktuar med mere end fem års erfaring fra pensionssektoren, hvor jeg har arbejdet med risiko, lønsomhed og hensættelser inden for markedsrente samt syge- og ulykkesforsikring – og med forretningsudvikling, projektstyring og formidling til kolleger, direktion og bestyrelse.',
    expH: 'Erfaring',
    jobs: [
      { org: 'AP Pension', when: '2024 – nu', role: 'Aktuar', now: 'Nuværende', bullets: [
        'Særlige bonushensættelser, egenkapitaltilskud og Thielenote for markedsrente.',
        'Dataudtræk og analyser i SQL og R med versionsstyring i Git.',
        'Forretningsudvikling og salgsstyring – herunder formidling af resultater og anbefalinger til direktion og bestyrelse.'] },
      { org: 'Danica Pension', when: '2021 – 2024', role: 'Aktuar', bullets: [
        'Lønsomhedsberegninger og ad hoc-analyser til ekstern kommunikation.',
        'Drift og udvikling af modeller til hensættelser for syge- og ulykkesforsikring (SAS).',
        'Stressscenarier til Solvens II.'] }
    ],
    eduH: 'Uddannelse',
    edu: [
      { when: '2018 – 2021', title: 'Kandidat i forsikringsmatematik (MSc)', org: 'Københavns Universitet' },
      { when: '2015 – 2018', title: 'Bachelor i forsikringsmatematik (BSc)', org: 'Københavns Universitet' }
    ],
    moreH: 'Kurser og publikation',
    more: [
      { when: '2025', title: 'Statistiske metoder for tab af erhvervsevne', org: 'Den Danske Aktuarforening · kursus' },
      { when: '2024', title: '<i>Inconsistent decision making in dental caries diagnosis and treatment: A case-based questionnaire survey</i>', org: 'Health Science Reports · medforfatter, publiceret under navnet Lasse Christensen', href: 'https://onlinelibrary.wiley.com/doi/full/10.1002/hsr2.2278' },
      { when: '2021 – 2022', title: 'Advanced Fixed Income and Derivatives (5 ECTS)', org: 'Copenhagen Business School · kursus' }
    ],
    contactH: 'Kontakt',
    skillsH: 'Kompetencer',
    skills: [
      ['Aktuarfaglighed', 'Hensættelser, bonus, lønsomhed og Solvens II'],
      ['Databehandling', 'Validering og kvalitetssikring af data'],
      ['Statistik', 'GLM, modelvalidering og prædiktion'],
      ['Formidling', 'Anbefalinger til direktion og bestyrelse']
    ],
    toolsH: 'Værktøjer',
    langH: 'Sprog',
    langs: [['Dansk', 'Modersmål'], ['Engelsk', 'Professionelt niveau']],
    foot: 'Fuldt CV og referencer udleveres gerne',
    updated: 'Opdateret'
  },
  en: {
    file: 'Lasse-Henneberg-CV-EN.pdf', htmlLang: 'en',
    doc: 'Lasse Henneberg – CV',
    role: 'Actuary · Copenhagen',
    claim: 'Data-driven decisions. Transparent solutions.',
    profileH: 'Profile',
    profile: 'Actuary with more than five years of experience in the Danish pension sector, working with risk, profitability and technical provisions in market-rate pensions and health and accident insurance – as well as business development, project management and communication to colleagues, executives and boards.',
    expH: 'Experience',
    jobs: [
      { org: 'AP Pension', when: '2024 – present', role: 'Actuary', now: 'Current', bullets: [
        'Special bonus provisions, equity contributions and the Thiele note for market-rate products.',
        'Data extraction and analysis in SQL and R, version-controlled in Git.',
        'Business development and sales management – including presenting results and recommendations to the executive board and board of directors.'] },
      { org: 'Danica Pension', when: '2021 – 2024', role: 'Actuary', bullets: [
        'Profitability calculations and ad hoc analyses for external communication.',
        'Operation and development of provisioning models for health and accident insurance (SAS).',
        'Stress scenarios for Solvency II.'] }
    ],
    eduH: 'Education',
    edu: [
      { when: '2018 – 2021', title: 'MSc in Actuarial Mathematics', org: 'University of Copenhagen' },
      { when: '2015 – 2018', title: 'BSc in Actuarial Mathematics', org: 'University of Copenhagen' }
    ],
    moreH: 'Courses and publication',
    more: [
      { when: '2025', title: 'Statistical methods for disability (loss of earning capacity)', org: 'The Danish Society of Actuaries · course' },
      { when: '2024', title: '<i>Inconsistent decision making in dental caries diagnosis and treatment: A case-based questionnaire survey</i>', org: 'Health Science Reports · co-author, published under the name Lasse Christensen', href: 'https://onlinelibrary.wiley.com/doi/full/10.1002/hsr2.2278' },
      { when: '2021 – 2022', title: 'Advanced Fixed Income and Derivatives (5 ECTS)', org: 'Copenhagen Business School · course' }
    ],
    contactH: 'Contact',
    skillsH: 'Skills',
    skills: [
      ['Actuarial expertise', 'Provisions, bonus, profitability and Solvency II'],
      ['Data handling', 'Validation and quality assurance of data'],
      ['Statistics', 'GLM, model validation and prediction'],
      ['Communication', 'Recommendations for executives and boards']
    ],
    toolsH: 'Tools',
    langH: 'Languages',
    langs: [['Danish', 'Native'], ['English', 'Professional proficiency']],
    foot: 'Full CV and references available on request',
    updated: 'Updated'
  }
};
const TOOLS = ['SQL', 'R', 'SAS', 'Excel', 'VBA', 'Git'];

/* ---------- the law of large numbers as SVG (same motif as the website) ---------- */
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function llnSVG(W, H, { n = 900, seed = 11, pad = 6, dot = 1.3, line = 1.6 } = {}) {
  const r = rng(seed), g = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
  const mu = .52, sd = .14, f = v => +v.toFixed(2);
  const X = k => pad + (W - 2 * pad) * Math.log(k) / Math.log(n), Y = v => pad + (1 - v) * (H - 2 * pad);
  let dots = '', path = '', sum = 0;
  for (let k = 1; k <= n; k++) {
    const v = mu + sd * g(); sum += v;
    if (v > 0 && v < 1) dots += `<circle cx="${f(X(k) + (r() - .5) * 2)}" cy="${f(Y(v))}" r="${dot}"/>`;
    path += (k === 1 ? 'M' : 'L') + f(X(k)) + ' ' + f(Y(sum / k));
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
    <g fill="rgba(255,255,255,.2)">${dots}</g>
    <path d="M${pad} ${f(Y(mu))}H${W - pad}" stroke="rgba(255,255,255,.85)" stroke-width="${line * .8}" fill="none"/>
    <path d="${path}" stroke="#f28b9d" stroke-width="${line}" fill="none" stroke-linejoin="round"/>
    <circle cx="${f(X(n))}" cy="${f(Y(sum / n))}" r="${line * 2.2}" fill="#f28b9d"/></svg>`;
}

const ICON = {
  mail: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  in: '<svg viewBox="0 0 24 24" class="f"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.86 2.6 4.86 6V21h-4v-5.1c0-1.22-.02-2.8-1.7-2.8-1.72 0-1.98 1.33-1.98 2.7V21h-4z"/></svg>',
  web: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5c-2.4-2.5-3.6-5.3-3.6-8.5s1.2-6 3.6-8.5z"/></svg>'
};

function cvHTML(c) {
  const month = new Date().toLocaleDateString(c.htmlLang === 'da' ? 'da-DK' : 'en-GB', { month: 'long', year: 'numeric' });
  const item = x => `<li><p class="when">${x.when}</p><div><p class="t">${x.href ? `<a href="${x.href}">${x.title}</a>` : x.title}</p><p class="o">${x.org}</p></div></li>`;
  return `<!DOCTYPE html><html lang="${c.htmlLang}"><head><meta charset="utf-8"><title>${c.doc}</title>
<style>
@font-face{font-family:Fraunces;src:url(../fonts/fraunces.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Inter;src:url(../fonts/inter.woff2) format("woff2");font-weight:100 900}
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm}
body{font:8.9pt/1.5 Inter,sans-serif;color:#121a2b;-webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.page{display:grid;grid-template-columns:70mm 1fr;height:297mm}
.side{background:#12203b;color:#eef1f7;padding:15mm 8.5mm 10mm 10mm;display:flex;flex-direction:column;gap:6.2mm;position:relative;overflow:hidden;
  background-image:linear-gradient(#ffffff07 1px,transparent 1px),linear-gradient(90deg,#ffffff07 1px,transparent 1px);background-size:6mm 6mm}
.ph{width:36mm;height:36mm;border-radius:50%;box-shadow:0 0 0 1.6mm #12203b,0 0 0 2.1mm #f28b9d99;display:block}
h1{font:560 22pt/1.02 Fraunces,serif;letter-spacing:-.02em;color:#fff;margin-top:1mm}
.role{color:#f28b9d;font-weight:600;font-size:9.2pt;margin-top:1.6mm}
.side h2{font:600 7.6pt/1 Inter,sans-serif;color:#f28b9d;margin-bottom:2.4mm;letter-spacing:.01em}
.contact li{display:flex;align-items:center;gap:2.4mm;margin-bottom:1.6mm;font-size:8.4pt}
.contact svg{width:3.6mm;height:3.6mm;fill:none;stroke:#f28b9d;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.contact svg.f{fill:#f28b9d;stroke:none}
.sk li{margin-bottom:2mm}.sk b{display:block;font-weight:600;color:#fff;font-size:8.6pt}.sk span{color:#aab5ca;font-size:8pt;line-height:1.4}
.chips{display:flex;flex-wrap:wrap;gap:1.4mm}.chips li{border:.25mm solid #ffffff38;border-radius:9mm;padding:.7mm 2.6mm;font-size:7.8pt;font-weight:550}
.langs li{display:flex;justify-content:space-between;gap:2mm;font-size:8.4pt;margin-bottom:1.2mm}.langs span{color:#aab5ca}
.fig{margin-top:auto}.fig svg{display:block;width:100%;height:auto}
.main{padding:15mm 14mm 11mm 13mm;display:flex;flex-direction:column;background:#fff}
.eyebrow{font-weight:600;font-size:8pt;color:#a3223b;margin-bottom:2mm}
.claim{font:480 15.5pt/1.22 Fraunces,serif;letter-spacing:-.012em;color:#121a2b;margin-bottom:3.4mm;max-width:118mm}
.lead{color:#3f4859;font-size:9.1pt;line-height:1.55}
section{margin-top:7mm}
.main h2{font:560 12.5pt/1 Fraunces,serif;letter-spacing:-.01em;color:#121a2b;display:flex;align-items:center;gap:3mm;margin-bottom:3.6mm}
.main h2::after{content:"";flex:1;height:.25mm;background:#e3e1db}
.job{position:relative;padding-left:5.5mm;margin-bottom:4.2mm}
.job::before{content:"";position:absolute;left:0;top:1.2mm;width:2.4mm;height:2.4mm;border-radius:50%;background:#a3223b;box-shadow:0 0 0 .9mm #a3223b1f}
.job::after{content:"";position:absolute;left:1.08mm;top:5mm;bottom:-4mm;width:.25mm;background:#e3e1db}
.job:last-child::after{display:none}
.jh{display:flex;align-items:baseline;justify-content:space-between;gap:3mm}
.jh h3{font:600 10.6pt/1.2 Inter,sans-serif;letter-spacing:-.01em}
.jh h3 span{font-weight:450;color:#566074}
.jh .w{color:#a3223b;font-weight:600;font-size:8.2pt;white-space:nowrap}
.pill{font-size:6.8pt;font-weight:650;color:#a3223b;background:#a3223b14;border-radius:9mm;padding:.3mm 1.8mm;margin-left:1.5mm;vertical-align:1px}
.job ul{margin-top:1.4mm;list-style:none}
.job li{position:relative;padding-left:3.4mm;color:#3f4859;margin-bottom:.8mm}
.job li::before{content:"";position:absolute;left:0;top:2mm;width:1.3mm;height:1.3mm;border-radius:50%;border:.3mm solid #a3223b}
.list{list-style:none}
.list li{display:grid;grid-template-columns:20mm 1fr;gap:3mm;margin-bottom:2.6mm}
.list .when{color:#a3223b;font-weight:600;font-size:8.2pt;padding-top:.3mm}
.list .t{font-weight:600;font-size:9.2pt;line-height:1.35}
.list .t a{border-bottom:.25mm solid #a3223b66}
.list .o{color:#566074;font-size:8.3pt}
.foot{margin-top:auto;padding-top:4mm;border-top:.25mm solid #e3e1db;display:flex;justify-content:space-between;color:#566074;font-size:7.6pt}
.foot b{color:#a3223b;font-weight:600}
</style></head><body><div class="page">
<aside class="side">
  <div>
    <img class="ph" src="../images/lasse-henneberg-480.webp" alt="">
    <h1 style="margin-top:6mm">Lasse<br>Henneberg</h1>
    <p class="role">${c.role}</p>
  </div>
  <div><h2>${c.contactH}</h2><ul class="contact" style="list-style:none">
    <li>${ICON.mail}<a href="mailto:lasse@hnnbrg.dk">lasse@hnnbrg.dk</a></li>
    <li>${ICON.in}<a href="https://www.linkedin.com/in/lasse-henneberg/">in/lasse-henneberg</a></li>
    <li>${ICON.web}<a href="https://hnnbrg.dk">hnnbrg.dk</a></li></ul></div>
  <div><h2>${c.skillsH}</h2><ul class="sk" style="list-style:none">${c.skills.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('')}</ul></div>
  <div><h2>${c.toolsH}</h2><ul class="chips" style="list-style:none">${TOOLS.map(t => `<li>${t}</li>`).join('')}</ul></div>
  <div><h2>${c.langH}</h2><ul class="langs" style="list-style:none">${c.langs.map(([l, v]) => `<li><b>${l}</b><span>${v}</span></li>`).join('')}</ul></div>
  <div class="fig">${llnSVG(200, 120, { n: 600, dot: .9, line: 1.3 })}</div>
</aside>
<main class="main">
  <p class="eyebrow">Curriculum vitae</p>
  <p class="claim">${c.claim}</p>
  <p class="lead">${c.profile}</p>
  <section><h2>${c.expH}</h2>
    ${c.jobs.map(j => `<div class="job"><div class="jh"><h3>${j.org} <span>· ${j.role}</span>${j.now ? `<span class="pill">${j.now}</span>` : ''}</h3><span class="w">${j.when}</span></div>
      <ul>${j.bullets.map(b => `<li>${b}</li>`).join('')}</ul></div>`).join('')}
  </section>
  <section><h2>${c.eduH}</h2><ul class="list">${c.edu.map(item).join('')}</ul></section>
  <section><h2>${c.moreH}</h2><ul class="list">${c.more.map(item).join('')}</ul></section>
  <div class="foot"><span>${c.foot} · <b>hnnbrg.dk</b></span><span>${c.updated} ${month}</span></div>
</main></div></body></html>`;
}

function ogHTML() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Fraunces;src:url(../fonts/fraunces.woff2) format("woff2");font-weight:100 900}
@font-face{font-family:Inter;src:url(../fonts/inter.woff2) format("woff2");font-weight:100 900}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;font-family:Inter,sans-serif;color:#eef1f7;
 background:radial-gradient(700px 420px at 80% 35%,#f28b9d22,transparent 62%),linear-gradient(#ffffff08 1px,transparent 1px) 0 0/100% 44px,linear-gradient(90deg,#ffffff08 1px,transparent 1px) 0 0/44px 100%,#12203b;
 display:grid;grid-template-columns:540px 1fr;align-items:center;padding:0 0 0 80px}
p.e{color:#f28b9d;font-weight:600;font-size:24px;margin-bottom:22px}
h1{font:560 84px/0.98 Fraunces,serif;letter-spacing:-.025em;color:#fff}
p.c{font:450 34px/1.2 Fraunces,serif;margin-top:26px;color:#fff;max-width:440px}
.fig{display:grid;place-items:center;height:630px}.fig svg{width:520px;height:420px}
</style></head><body><div><p class="e">Aktuar · København</p><h1>Lasse<br>Henneberg</h1><p class="c">Datadrevne beslutninger. Gennemsigtige løsninger.</p></div>
<div class="fig">${llnSVG(520, 420, { n: 1500, dot: 1.6, line: 2.4 })}</div></body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const lang of ['da', 'en']) {
    const c = CONTENT[lang];
    const src = path.join(__dirname, `cv-${lang}.html`);
    fs.writeFileSync(src, cvHTML(c));
    await page.goto('file://' + src, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(() => { const m = document.querySelector('.main'), s = document.querySelector('.side'); return [m.scrollHeight - m.clientHeight, s.scrollHeight - s.clientHeight]; });
    if (overflow.some(v => v > 1)) console.warn(`ADVARSEL (${lang}): indholdet er højere end én side`, overflow);
    await page.pdf({ path: path.join(OUT_CV, c.file), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('PDF:', path.join('cv', c.file));
  }
  const og = path.join(__dirname, 'og.html');
  fs.writeFileSync(og, ogHTML());
  const p2 = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await p2.goto('file://' + og, { waitUntil: 'load' });
  await p2.evaluate(() => document.fonts.ready);
  await p2.screenshot({ path: path.join(OUT_IMG, 'og.jpg'), type: 'jpeg', quality: 88 });
  console.log('Billede: images/og.jpg');
  await browser.close();
})();
