/* ===========================================================
   A7 · De als-dan-machine (1e graad, 2e leerjaar)
   Neutrale versie van De cadeaumachine, gebouwd op robbie-basis.
   Thema: Robbies onderdelenfabriek. De machine sorteert onderdelen
   naar de bouwtafel of naar het magazijn met een als-dan-anders-regel.
   =========================================================== */

/* ---------- gegevens ---------- */
const COL = { R: '#e53935', G: '#43a047', B: '#1e88e5', Y: '#fbc02d' };
const KNAAM = { R: 'rood', G: 'groen', B: 'blauw', Y: 'geel' };
const ADJ = { R: 'rode', G: 'groene', B: 'blauwe', Y: 'gele' };
const SNAAM = { tand: 'tandwiel', bout: 'bout', bat: 'batterij', lamp: 'lampje' };
const KLEUREN = ['R', 'G', 'B', 'Y'], SOORTEN = ['tand', 'bout', 'bat', 'lamp'];
const ALL = []; KLEUREN.forEach(k => SOORTEN.forEach(s => ALL.push({ k, s })));
const DNAAM = { tafel: 'de bouwtafel', mag: 'het magazijn' };
const DKORT = { tafel: 'bouwtafel', mag: 'magazijn' };
const $ = id => document.getElementById(id);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

const NIVEAUS = [
  { t: 'volg', naam: 'Sorteer zelf', regel: { c: [{ a: 'kleur', v: 'R' }], dan: 'tafel' }, n: 6 },
  { t: 'volg', naam: 'Sorteer zelf', regel: { c: [{ a: 'soort', v: 'bat' }], dan: 'tafel' }, n: 6 },
  { t: 'volg', naam: 'Sorteer zelf', regel: { c: [{ a: 'kleur', v: 'B' }], dan: 'mag' }, n: 6 },
  { t: 'maak', naam: 'Stel de machine in', regel: { c: [{ a: 'kleur', v: 'G' }], dan: 'tafel' } },
  { t: 'maak', naam: 'Stel de machine in', regel: { c: [{ a: 'soort', v: 'lamp' }], dan: 'tafel' } },
  { t: 'maak', naam: 'Stel de machine in', regel: { c: [{ a: 'kleur', v: 'Y' }], dan: 'mag' } },
  { t: 'raad', naam: 'Raad de geheime regel', regel: { c: [{ a: 'kleur', v: 'R' }], dan: 'tafel' } },
  { t: 'raad', naam: 'Raad de geheime regel', regel: { c: [{ a: 'soort', v: 'tand' }], dan: 'tafel' } },
  { t: 'raad', naam: 'Raad de geheime regel', regel: { c: [{ a: 'kleur', v: 'B' }], dan: 'mag' } },
  { t: 'raad', naam: 'Raad de geheime regel', regel: { c: [{ a: 'soort', v: 'bout' }], dan: 'mag' } },
  { t: 'volg', naam: 'Twee dingen tegelijk', regel: { c: [{ a: 'kleur', v: 'R' }, { a: 'soort', v: 'bat' }], dan: 'tafel' }, n: 8, en: true },
  { t: 'maak', naam: 'Twee dingen tegelijk', regel: { c: [{ a: 'kleur', v: 'G' }, { a: 'soort', v: 'tand' }], dan: 'tafel' }, en: true },
  { t: 'duo', naam: 'Jouw geheime regel', en: true }
];

/* ---------- logica van de regel ---------- */
const geldt = (it, c) => c.a === 'kleur' ? it.k === c.v : it.s === c.v;
const ander = d => d === 'tafel' ? 'mag' : 'tafel';
const waarheen = (it, r) => r.c.every(c => geldt(it, c)) ? r.dan : ander(r.dan);
const csleutel = c => c.a + ':' + c.v;
function zelfdeRegel(a, b) {
  if (!a || !b || a.dan !== b.dan || a.c.length !== b.c.length) return false;
  return a.c.map(csleutel).sort().join('|') === b.c.map(csleutel).sort().join('|');
}
function alleRegels(en) {
  const uit = [], cs = [];
  KLEUREN.forEach(v => cs.push({ a: 'kleur', v })); SOORTEN.forEach(v => cs.push({ a: 'soort', v }));
  ['tafel', 'mag'].forEach(d => {
    cs.forEach(c => uit.push({ c: [c], dan: d }));
    if (en) KLEUREN.forEach(k => SOORTEN.forEach(s => uit.push({ c: [{ a: 'kleur', v: k }, { a: 'soort', v: s }], dan: d })));
  });
  return uit;
}
/* een reeks onderdelen die élke andere regel uitsluit */
function toetsSet(regel, grootte, en) {
  const kandidaten = alleRegels(en).filter(r => !zelfdeRegel(r, regel));
  let beste = null;
  for (let t = 0; t < 600; t++) {
    const ja = ALL.filter(it => waarheen(it, regel) === regel.dan);
    const nee = ALL.filter(it => waarheen(it, regel) !== regel.dan);
    const set = []; const nJa = Math.min(ja.length, Math.max(2, Math.round(grootte * .4)));
    mix(ja.slice()).slice(0, nJa).forEach(x => set.push(x));
    mix(nee.slice()).slice(0, grootte - set.length).forEach(x => set.push(x));
    beste = set;
    if (kandidaten.every(r => set.some(it => waarheen(it, r) !== waarheen(it, regel)))) break;
  }
  return mix(beste);
}
function regelTekst(r) {
  const p = r.c.map(c => c.a === 'kleur' ? KNAAM[c.v] + ' is' : 'een ' + SNAAM[c.v] + ' is');
  return 'Als het ' + p.join(' en het ') + ', dan naar ' + DNAAM[r.dan] + '. Anders naar ' + DNAAM[ander(r.dan)] + '.';
}
const stukTekst = it => 'een ' + ADJ[it.k] + ' ' + SNAAM[it.s];

/* ---------- tekeningen van de onderdelen ---------- */
function stukG(s, vul) {
  const rand = 'rgba(0,0,0,.28)';
  if (s === 'tand') {
    let p = '';
    for (let i = 0; i < 8; i++) p += `<rect x="-5.5" y="-31" width="11" height="14" rx="2" fill="${vul}" stroke="${rand}" stroke-width="2" transform="rotate(${i * 45})"/>`;
    return p + `<circle r="21" fill="${vul}" stroke="${rand}" stroke-width="2"/><circle r="8" fill="#fff" stroke="${rand}" stroke-width="2"/>`;
  }
  if (s === 'bout') return `<polygon points="-13,-27 13,-27 20,-15 13,-3 -13,-3 -20,-15" fill="${vul}" stroke="${rand}" stroke-width="2"/>
    <rect x="-7" y="-5" width="14" height="31" rx="2" fill="${vul}" stroke="${rand}" stroke-width="2"/>
    <path d="M-7 4 H7 M-7 11 H7 M-7 18 H7" stroke="${rand}" stroke-width="2"/>`;
  if (s === 'bat') return `<rect x="-5" y="-31" width="10" height="7" rx="2" fill="#9e9e9e" stroke="${rand}" stroke-width="2"/>
    <rect x="-16" y="-25" width="32" height="51" rx="5" fill="${vul}" stroke="${rand}" stroke-width="2"/>
    <path d="M2 -14 L-7 3 H2 L-3 16" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
  return `<circle cx="0" cy="-7" r="19" fill="${vul}" stroke="${rand}" stroke-width="2"/>
    <ellipse cx="-6" cy="-13" rx="5" ry="7" fill="#fff" opacity=".45"/>
    <rect x="-9" y="9" width="18" height="8" rx="2" fill="#bdbdbd" stroke="${rand}" stroke-width="2"/>
    <rect x="-7" y="16" width="14" height="9" rx="3" fill="#9e9e9e" stroke="${rand}" stroke-width="2"/>`;
}
const stukSvg = (it, cls = '') => `<svg class="${cls}" viewBox="-34 -34 68 68">${stukG(it.s, COL[it.k])}</svg>`;

const tafelIcoon = `<svg viewBox="0 0 70 46"><rect x="24" y="4" width="22" height="16" rx="5" fill="#90a4ae" stroke="#546e7a" stroke-width="2"/>
 <circle cx="31" cy="12" r="2.5" fill="#1d3557"/><circle cx="39" cy="12" r="2.5" fill="#1d3557"/>
 <rect x="6" y="20" width="58" height="8" rx="3" fill="#8d6e63"/><rect x="12" y="28" width="7" height="16" fill="#6d4c41"/><rect x="51" y="28" width="7" height="16" fill="#6d4c41"/></svg>`;
const magIcoon = `<svg viewBox="0 0 70 46"><rect x="6" y="4" width="58" height="38" rx="4" fill="#a0693d" stroke="#6d4c41" stroke-width="2"/>
 <rect x="11" y="9" width="48" height="28" fill="#f3e1c7"/><path d="M11 20 H59 M11 29 H59" stroke="#c9a77c" stroke-width="3"/></svg>`;
const dIcoon = d => d === 'tafel' ? tafelIcoon : magIcoon;

function voorwaardeTegel(c) {
  const lab = c.a === 'kleur' ? KNAAM[c.v] : SNAAM[c.v];
  const g = c.a === 'kleur'
    ? `<circle r="24" fill="${COL[c.v]}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`
    : stukG(c.v, '#90a4ae');
  return `<svg viewBox="-34 -34 68 68">${g}</svg><span>${lab}</span>`;
}

/* ---------- het speelbord ---------- */
let cur = null, S = null, snel = false;
const $$ = sel => document.querySelector(sel);

function stukHtml(it) {
  return `<span class="stuk${it.mis ? ' mis' : ''}">${stukSvg(it)}</span>`;
}
function tekenBord() {
  const geheim = (cur.modus === 'raad' || cur.modus === 'duo-raad');
  let h = `<div class="fabriek">
    <div class="machinevak">
      <img src="prenten/machine.jpg" alt="De als-dan-machine">
      ${geheim ? '<div class="geheimlabel">geheime regel</div>' : ''}
      <div class="venster" id="venster">${cur.stuk ? `<span class="${cur.schud ? 'schud' : 'plop'}">${stukSvg(cur.stuk)}</span>` : '<span class="leegvraag">?</span>'}</div>
    </div>
    <div class="doelen">
      <div class="doelvak"><img src="prenten/bouwtafel.jpg" alt="De bouwtafel">
        <div class="plek tafel" id="plek-tafel">${cur.bakken.tafel.map(stukHtml).join('')}</div>
        <span class="doellabel">bouwtafel</span></div>
      <div class="doelvak"><img src="prenten/magazijn.jpg" alt="Het magazijn">
        <div class="plek mag" id="plek-mag">${cur.bakken.mag.map(stukHtml).join('')}</div>
        <span class="doellabel">magazijn</span></div>
    </div>
    <div class="vlieger" id="vlieger"></div>
  </div>`;
  S.bord(h);
}

/* het onderdeel vliegt van het venster naar de bouwtafel of het magazijn */
async function beweegNaar(it, d) {
  const fab = $$('.fabriek'), v = $('vlieger'), venster = $('venster'), plek = $('plek-' + d);
  if (!fab || !v || !venster || !plek) { cur.bakken[d].push(Object.assign({}, it)); cur.stuk = null; tekenBord(); return; }
  const f = fab.getBoundingClientRect(), a = venster.getBoundingClientRect(), b = plek.getBoundingClientRect();
  venster.innerHTML = '';
  v.innerHTML = stukSvg(it);
  const g = v.getBoundingClientRect().width || 64;
  const zet = (x, y, sc) => { v.style.transform = `translate(${x - g / 2}px, ${y - g / 2}px) scale(${sc})`; };
  v.style.transition = 'none'; v.style.opacity = '1';
  zet(a.left - f.left + a.width / 2, a.top - f.top + a.height / 2, 1.15);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const T = snel ? 320 : 600;
  v.style.transition = `transform ${T}ms cubic-bezier(.35,.05,.4,1)`;
  Robbie.geluid.beweeg();
  zet(b.left - f.left + b.width / 2, b.top - f.top + b.height * .72, .78);
  await new Promise(r => setTimeout(r, T + 40));
  v.style.transition = 'none'; v.style.opacity = '0';
  cur.bakken[d].push(Object.assign({}, it));
  cur.stuk = null;
  tekenBord();
}

/* ---------- regelkaart en bouwer ---------- */
function regelKaart(r, ttl) {
  let h = `<div class="kaartje"><div class="ttl">${ttl || 'De regel van de machine'}</div><div class="rij"><span class="kw">ALS</span>`;
  r.c.forEach((c, i) => { if (i) h += `<span class="kw en">EN</span>`; h += `<span class="tegel">${voorwaardeTegel(c)}</span>`; });
  h += `</div><div class="rij"><span class="kw dan">DAN</span><span class="doel">${dIcoon(r.dan)} ${DKORT[r.dan]}</span></div>
    <div class="rij"><span class="kw anders">ANDERS</span><span class="doel">${dIcoon(ander(r.dan))} ${DKORT[ander(r.dan)]}</span></div></div>`;
  return h;
}
function bouwer(ttl) {
  const b = cur.bouw; let h = `<div class="kaartje"><div class="ttl">${ttl}</div><div class="rij"><span class="kw">ALS</span>`;
  const n = cur.en ? 2 : 1;
  for (let i = 0; i < n; i++) {
    if (i) h += `<span class="kw en">EN</span>`;
    const c = b.c[i];
    h += `<span class="tegel vak${cur.vak === i ? ' actief' : ''}" data-s="${i}">${c ? voorwaardeTegel(c) : '<span class="q">?</span>'}</span>`;
  }
  h += `</div><div class="rij"><span class="kw dan">DAN</span><button class="doel" id="wissel">${dIcoon(b.dan)} ${DKORT[b.dan]}</button></div>
    <div class="rij"><span class="kw anders">ANDERS</span><span class="doel">${dIcoon(ander(b.dan))} ${DKORT[ander(b.dan)]}</span></div></div>`;
  return h;
}
function ladeHtml() {
  let h = `<div class="bak"><div><div class="lbl">Kleuren</div><div class="row">`;
  KLEUREN.forEach(v => h += `<button class="tegel" data-a="kleur" data-v="${v}">${voorwaardeTegel({ a: 'kleur', v })}</button>`);
  h += `</div></div><div><div class="lbl">Soorten</div><div class="row">`;
  SOORTEN.forEach(v => h += `<button class="tegel" data-a="soort" data-v="${v}">${voorwaardeTegel({ a: 'soort', v })}</button>`);
  return h + `</div></div></div>`;
}
function koppelBouwer() {
  S.klik('#zijvak .vak', e => {
    const i = +e.dataset.s;
    if (cur.vak === i && cur.bouw.c[i]) cur.bouw.c[i] = null;
    cur.vak = i; tekenZij();
  });
  S.klik('#bakvak .bak .tegel', e => {
    const c = { a: e.dataset.a, v: e.dataset.v }, i = cur.vak;
    if (cur.en) {
      const o = cur.bouw.c[1 - i];
      if (o && o.a === c.a) {
        S.mis('Twee ' + (c.a === 'kleur' ? 'kleuren' : 'soorten') + ' tegelijk kan niet. Kies bij EN een ' + (c.a === 'kleur' ? 'soort' : 'kleur') + '.');
        return;
      }
    }
    cur.bouw.c[i] = c; Robbie.geluid.ok();
    if (cur.en && i === 0 && !cur.bouw.c[1]) cur.vak = 1;
    tekenZij();
  });
  S.klik('#wissel', () => { cur.bouw.dan = ander(cur.bouw.dan); Robbie.geluid.ok(); tekenZij(); });
}
function gebouwdeRegel() {
  const c = cur.bouw.c.filter(Boolean);
  return c.length < (cur.en ? 2 : 1) ? null : { c, dan: cur.bouw.dan };
}
function bonKaart() {
  const ex = cur.voorbeeld;
  const rij = (d, arr) => `<div class="brow"><span class="dl">${dIcoon(d)}${DKORT[d]}</span>${arr.map(it => stukSvg(it, 'it')).join('')}</div>`;
  return `<div class="bon"><div class="ttl">&#128203; De bestelbon</div>${rij('tafel', ex.tafel)}${rij('mag', ex.mag)}</div>`;
}

/* ---------- schermen in het niveau ---------- */
function tekenAlles() { tekenZij(); tekenBord(); tekenKnoppen(); }
function tekenKnoppen() {
  const m = cur.modus; let h = '';
  if ((m === 'volg' || m === 'raad' || m === 'duo-raad') && !cur.gewonnen && cur.stuk && !cur.raadt)
    h = `<button class="knop naartafel" id="kL">&#11013; ${tafelIcoon} bouwtafel</button>
         <button class="knop naarmag" id="kR">magazijn ${magIcoon} &#10145;</button>`;
  S.knoppen(h);
  S.klik('#kL', () => kies('tafel'));
  S.klik('#kR', () => kies('mag'));
}
function tekenZij() {
  const m = cur.modus; let h = '';
  if (m === 'volg') h = regelKaart(cur.L.regel) + `<div class="reeks">Nog ${cur.rij.length + (cur.stuk ? 1 : 0)} onderdelen</div>`;
  if (m === 'maak') h = bonKaart() + bouwer('Jouw regel') + `<button class="knop ga" id="draai">&#9654; Start de band</button>`;
  if (m === 'raad' || m === 'duo-raad') {
    if (cur.raadt) h = bouwer('Welke regel is het?') + `<div style="display:flex;gap:10px;flex-wrap:wrap">
      <button class="knop ga" id="toets">&#10004; Controleer</button><button class="knop effen" id="terug">Nog kijken</button></div>`;
    else h = `<div class="kaartje"><div class="ttl">De regel van de machine</div><div class="geheim">&#10067;&#128274;&#10067;</div></div>
      <div class="reeks">Goed voorspeld na elkaar: ${[0, 1, 2].map(k => `<span class="bol ${k < cur.reeks ? 'aan' : ''}"></span>`).join('')}</div>
      <button class="knop goud" id="weet" ${cur.gezien < 4 ? 'disabled' : ''}>&#128161; Ik weet de regel!</button>
      ${cur.gezien < 4 ? `<div class="reeks">Kijk eerst naar ${4 - cur.gezien} onderde${4 - cur.gezien === 1 ? 'el' : 'len'}.</div>` : ''}`;
  }
  if (m === 'duo-maak') h = bouwer('Jouw geheime regel') + `<button class="knop goud" id="verstop">&#128584; Verstop de regel</button>`;
  S.zij(h);
  S.bak((m === 'maak' || m === 'duo-maak' || cur.raadt) ? ladeHtml() : '');
  if (m === 'maak' || m === 'duo-maak' || cur.raadt) koppelBouwer();
  S.klik('#draai', draaiBand);
  S.klik('#weet', () => {
    cur.raadt = true; cur.bouw = { c: [null, null], dan: 'tafel' }; cur.vak = 0;
    S.zeg('Maak de regel die jij denkt. Druk dan op Controleer.'); tekenAlles();
  });
  S.klik('#terug', () => {
    cur.raadt = false; S.zeg('Kijk nog naar een paar onderdelen. Voorspel waar ze naartoe gaan.'); tekenAlles();
  });
  S.klik('#toets', toetsGok);
  S.klik('#verstop', () => {
    const c = cur.bouw.c.filter(Boolean);
    if (!c.length) { S.mis('Kies eerst een kleur of een soort voor je regel.'); return; }
    cur.geheim = { c, dan: cur.bouw.dan }; cur.en = c.length > 1; cur.modus = 'duo-raad';
    cur.gezien = 0; cur.reeks = 0; cur.bakken = { tafel: [], mag: [] };
    S.zeg('Speler 2 mag nu komen! Voorspel waar elk onderdeel naartoe gaat. Raad dan de geheime regel.');
    volgendStuk(); tekenAlles(); S.lees();
  });
}

/* ---------- opgaven klaarzetten ---------- */
function volgRij(r, n) {
  const ja = ALL.filter(it => waarheen(it, r) === r.dan), nee = ALL.filter(it => waarheen(it, r) !== r.dan), q = [];
  for (let k = 0; k < n; k++) q.push(Object.assign({}, k % 2 ? rnd(nee) : rnd(ja)));
  if (r.c.length > 1) {
    const bijna = nee.filter(it => r.c.some(c => geldt(it, c)));
    if (bijna.length) { q[1] = Object.assign({}, rnd(bijna)); q[3] = Object.assign({}, rnd(bijna)); }
  }
  return mix(q);
}
function voorbeeldSet(r) {
  const ja = mix(ALL.filter(it => waarheen(it, r) === r.dan)), nee = mix(ALL.filter(it => waarheen(it, r) !== r.dan));
  const dichtbij = r.c.length > 1 ? r.c.map(c => nee.filter(it => geldt(it, c))[0]).filter(Boolean) : [];
  const tafel = [], mag = [];
  const J = ja.slice(0, 3), N = dichtbij.concat(nee.filter(x => !dichtbij.includes(x))).slice(0, 3);
  (r.dan === 'tafel' ? tafel : mag).push(...J);
  (r.dan === 'tafel' ? mag : tafel).push(...N);
  return { tafel, mag };
}
function volgendStuk() {
  cur.schud = false;
  if (cur.modus === 'volg') { cur.stuk = cur.rij.shift() || null; return; }
  const r = cur.geheim;
  const ja = ALL.filter(it => waarheen(it, r) === r.dan), nee = ALL.filter(it => waarheen(it, r) !== r.dan);
  let it;
  do { it = Object.assign({}, Math.random() < .45 ? rnd(ja) : rnd(nee)); }
  while (cur.stuk && it.k === cur.stuk.k && it.s === cur.stuk.s);
  cur.stuk = it;
}

/* ---------- kiezen ---------- */
async function kies(d) {
  if (cur.bezig || !cur.stuk) return;
  cur.bezig = true;
  const it = cur.stuk;
  if (cur.modus === 'volg') {
    const juist = waarheen(it, cur.L.regel);
    if (d !== juist) {
      S.mis(juist === cur.L.regel.dan
        ? `Oeps! Dit is ${stukTekst(it)}. Dat past bij de regel, dus het gaat naar ${DNAAM[juist]}.`
        : `Oeps! Dit is ${stukTekst(it)}. Dat past niet bij de regel. Kijk naar ANDERS.`);
      cur.schud = true; tekenBord();
      setTimeout(() => { cur.bezig = false; }, 500);
      return;
    }
    S.goed(); await beweegNaar(it, d);
    cur.stuk = null; volgendStuk();
    S.zeg(cur.stuk ? 'Goed zo! Het volgende onderdeel.' : 'Alle onderdelen liggen juist!');
    cur.bezig = false; tekenAlles();
    if (!cur.stuk) S.win(S.fouten === 0 ? 2 : 1, S.fouten === 0 ? 'Zonder één foutje!' : 'Alle onderdelen liggen op de juiste plek.');
    return;
  }
  const echt = waarheen(it, cur.geheim);
  await beweegNaar(it, echt); cur.gezien++;
  if (d === echt) {
    cur.reeks = Math.min(3, cur.reeks + 1); Robbie.geluid.ok();
    S.zeg(cur.reeks >= 3
      ? 'Drie keer goed voorspeld! Weet je de regel? Klik op "Ik weet de regel!"'
      : 'Goed voorspeld! Het ging naar ' + DNAAM[echt] + '.');
  } else {
    cur.reeks = 0;
    S.mis('Mis! Het ging naar ' + DNAAM[echt] + '. Kijk goed: wat hebben de onderdelen in ' + DNAAM[echt] + ' samen?');
  }
  cur.stuk = null; volgendStuk(); cur.bezig = false; tekenAlles();
}

/* ---------- de band laten draaien (maak-niveaus) ---------- */
async function draaiBand() {
  if (cur.bezig) return;
  const r = gebouwdeRegel();
  if (!r) { S.mis(cur.en ? 'Vul allebei de vakjes met een vraagteken.' : 'Kies eerst een kleur of een soort voor het vakje met het vraagteken.'); return; }
  cur.bezig = true; cur.bakken = { tafel: [], mag: [] };
  const set = toetsSet(cur.L.regel, 8, cur.en); snel = true;
  S.zeg('De band draait...');
  if ($('draai')) $('draai').disabled = true;
  for (const it of set) {
    cur.stuk = it; tekenBord();
    await new Promise(z => setTimeout(z, 120));
    const d = waarheen(it, r);
    await beweegNaar(it, d);
    const b = cur.bakken[d][cur.bakken[d].length - 1];
    b.mis = waarheen(it, cur.L.regel) !== d;
    cur.stuk = null; tekenBord();
  }
  snel = false; cur.bezig = false;
  const fout = cur.bakken.tafel.concat(cur.bakken.mag).filter(x => x.mis).length;
  if (!fout && zelfdeRegel(r, cur.L.regel)) { tekenZij(); S.win(1, 'De machine doet precies wat op de bestelbon staat!'); return; }
  S.mis(`Oei, ${fout} onderdeel${fout === 1 ? ' ligt' : 'len liggen'} op de verkeerde plek. Kijk naar de kruisjes en verander je regel.`);
  tekenZij();
}

/* ---------- de gok controleren (raad-niveaus) ---------- */
async function toetsGok() {
  if (cur.bezig) return;
  const r = gebouwdeRegel();
  if (!r) { S.mis('Vul eerst het vakje met het vraagteken.'); return; }
  if (zelfdeRegel(r, cur.geheim)) {
    cur.gewonnen = true; cur.raadt = false; cur.toonRegel = cur.geheim;
    S.zij(regelKaart(cur.geheim, 'De geheime regel was')); S.bak(''); tekenKnoppen();
    S.win(cur.gezien <= 6 ? 2 : 1, 'Jij hebt de geheime regel gevonden!');
    return;
  }
  const ex = mix(ALL.slice()).find(it => waarheen(it, r) !== waarheen(it, cur.geheim));
  cur.bezig = true; cur.stuk = Object.assign({}, ex); tekenBord();
  const echt = waarheen(ex, cur.geheim);
  S.mis(`Nog niet juist. Kijk naar dit onderdeel: met jouw regel gaat het naar ${DNAAM[waarheen(ex, r)]}, maar de machine stuurt het naar ${DNAAM[echt]}.`);
  await new Promise(z => setTimeout(z, 1400));
  await beweegNaar(ex, echt); cur.gezien++;
  cur.stuk = null; volgendStuk(); cur.bezig = false; tekenAlles();
}

/* ---------- de app ---------- */
Robbie.app({
  sleutel: 'alsdanmachine-v1',
  titel: 'De als-dan-machine',
  mascotte: {
    gewoon: 'img/robbie-gewoon.webp', blij: 'img/robbie-blij.webp',
    oeps: 'img/robbie-oeps.webp', denkt: 'img/robbie-denkt.webp'
  },
  spraak: true,
  intro: 'Hallo, ik ben Robbie! In mijn fabriek sorteert de als-dan-machine de onderdelen: naar de bouwtafel of naar het magazijn. Maar de machine is in de war. Help jij haar weer goed te werken?',
  wintitel: 'De machine werkt!',
  winPrent: 'prenten/gelukt.jpg',
  sfeer: { aantal: 26, kleur: 'rgba(255,214,140,.45)' },
  pronk: [{ k: 'R', s: 'tand' }, { k: 'G', s: 'bat' }, { k: 'Y', s: 'lamp' }, { k: 'B', s: 'bout' }, { k: 'G', s: 'tand' }].map(it => stukSvg(it)).join(''),
  kaartTekst: {
    begin: 'Kies onderdeel 1 om te beginnen. Dat is het bolletje dat knippert.',
    verder: 'Goed bezig! Het bolletje dat knippert, is je volgende opdracht.',
    klaar: 'Alle machines werken weer! Speel "Jouw geheime regel" met een vriend, of haal twee sterren op een niveau.'
  },
  delen: [
    { naam: 'Sorteer zelf', ic: '👐', nivs: [0, 1, 2] },
    { naam: 'Stel de machine in', ic: '⚙️', nivs: [3, 4, 5] },
    { naam: 'Raad de geheime regel', ic: '🕵️', nivs: [6, 7, 8, 9] },
    { naam: 'Uitdaging: twee dingen', ic: '🧠', nivs: [10, 11] },
    { naam: 'Jouw geheime regel (met z\'n tweeën)', ic: '🤝', nivs: [12] }
  ],
  niveaus: NIVEAUS,
  niveauIcoon(i, klaar) {
    const it = ALL[(i * 5 + 3) % 16];
    return `<svg viewBox="-34 -34 68 68">${stukG(it.s, klaar ? COL[it.k] : '#e2e7ec')}</svg>`;
  },

  bouw(spel) {
    S = spel;
    const L = S.niveau;
    cur = {
      L, modus: L.t, en: !!L.en, bakken: { tafel: [], mag: [] }, stuk: null,
      bezig: false, vak: 0, bouw: { c: [null, null], dan: 'tafel' },
      toonRegel: null, gezien: 0, reeks: 0, gewonnen: false, raadt: false, beweegt: false, schud: false
    };
    if (L.t === 'volg') {
      cur.rij = volgRij(L.regel, L.n); cur.toonRegel = L.regel;
      S.extraVoorlezen = 'De regel: ' + regelTekst(L.regel);
      S.zeg('Lees de regel. Klik op de knop: naar de bouwtafel of naar het magazijn?');
      volgendStuk();
    }
    if (L.t === 'maak') {
      cur.voorbeeld = voorbeeldSet(L.regel);
      S.zeg('Kijk naar de bestelbon. Stel de machine zo in dat ze dat doet, en druk op Start.');
    }
    if (L.t === 'raad') {
      cur.geheim = L.regel;
      S.zeg('De machine heeft een geheime regel. Voorspel waar elk onderdeel naartoe gaat!');
      volgendStuk();
    }
    if (L.t === 'duo') {
      cur.modus = 'duo-maak'; cur.en = true;
      S.zeg('Speler 1: maak een geheime regel. Laat je vriend niet kijken! Bij EN mag je ook één vakje leeg laten.');
    }
    tekenAlles();
  }
});

/* pijltjestoetsen, handig op een chromebook met toetsenbord */
addEventListener('keydown', e => {
  if (!document.getElementById('niveau') || !document.getElementById('niveau').classList.contains('aan')) return;
  if (!document.getElementById('kL')) return;
  if (e.key === 'ArrowLeft') kies('tafel');
  if (e.key === 'ArrowRight') kies('mag');
});
