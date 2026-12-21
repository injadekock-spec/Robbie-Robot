/* ===========================================================
   A1 · De patroonmachine (1e graad, 2e leerjaar)
   Neutrale versie van De lichtjesfabriek, gebouwd op robbie-basis.
   Thema: Robbies patroonmachine maakt vlaggenlijnen voor het schoolfeest.
   Doelen: patronen herkennen en voortzetten, fouten zoeken,
   een code lezen, een lange reeks korter schrijven met herhaal.
   =========================================================== */

const COL = { R: '#e53935', G: '#43a047', Y: '#fdd835', B: '#1e88e5' };
const NAAM = { R: 'rood', G: 'groen', Y: 'geel', B: 'blauw' };
const MAXDOOS = 6, MAXVLAG = 16;

const NIVEAUS = [
  { t: 'verder', unit: ['R', 'G'], len: 8, toon: 4 },
  { t: 'verder', unit: ['R', 'G', 'Y'], len: 9, toon: 4 },
  { t: 'verder', unit: ['B', 'B', 'Y'], len: 9, toon: 5 },
  { t: 'fout', unit: ['R', 'Y'], len: 8, mis: { 2: 'Y' } },
  { t: 'fout', unit: ['G', 'G', 'R'], len: 9, mis: { 4: 'R', 7: 'B' } },
  { t: 'volg', code: { rep: 4, body: ['R', 'G'] } },
  { t: 'volg', code: { rep: 3, body: ['B', 'Y', 'R'] } },
  { t: 'volg', code: { rep: 2, body: ['G', 'G', 'R', 'Y'] } },
  { t: 'kort', unit: ['R', 'G'], len: 8 },
  { t: 'kort', unit: ['Y', 'B', 'R'], len: 9 },
  { t: 'kort', unit: ['R', 'R', 'G'], len: 12 },
  { t: 'kort', unit: ['B', 'Y', 'Y', 'G'], len: 8 },
  { t: 'debug', unit: ['R', 'G'], len: 10, gegeven: { rep: 4, body: ['R', 'G'] } },
  { t: 'debug', unit: ['Y', 'R', 'B'], len: 9, gegeven: { rep: 3, body: ['Y', 'B', 'R'] } },
  { t: 'debug', unit: ['R', 'R', 'G', 'B'], len: 12, gegeven: { rep: 3, body: ['R', 'G', 'B'] } },
  { t: 'vrij' }
];
const SOORT = {
  verder: {
    naam: 'Maak de vlaggenlijn af', ic: '🎨',
    uitleg: 'Maak de vlaggenlijn af. Kies een kleur en klik op een leeg vlagje.',
    tip: 'Zeg de kleuren hardop. Welk stukje komt steeds terug? Kijk naar de gekleurde vakken.'
  },
  fout: {
    naam: 'Zoek de fout', ic: '🔍',
    uitleg: 'Er hangen foute vlagjes in de lijn. Zoek ze en geef ze de juiste kleur.',
    tip: 'Kijk naar de vakken: elk vak moet hetzelfde zijn. Welk vlagje past niet?'
  },
  volg: {
    naam: 'Volg de code', ic: '📜',
    uitleg: 'Lees de code van de machine. Kleur de vlagjes zoals de code zegt.',
    tip: 'Herhaal 4 keer wil zeggen: hang de vlagjes uit de doos 4 keer na elkaar.'
  },
  kort: {
    naam: 'Maak de code kort', ic: '🔁',
    uitleg: 'Deze lijn is lang. Maak een korte code: zet vlagjes in de doos en kies hoeveel keer.',
    tip: 'Welk stukje komt steeds terug? Zet dat stukje in de doos en tel hoeveel keer het terugkomt.'
  },
  debug: {
    naam: 'Verbeter de code', ic: '🐞',
    uitleg: 'Oei, deze code maakt een verkeerde vlaggenlijn! Zoek de fout en verbeter de code.',
    tip: 'Druk eerst op Test. Vergelijk jouw lijn met de lijn die de machine moet maken. Tel ook de vlagjes.'
  },
  vrij: {
    naam: 'Ontwerp je eigen lijn', ic: '✨',
    uitleg: 'Maak je eigen code en kijk hoe je vlaggenlijn wordt. Toon hem aan een vriend!',
    tip: 'Probeer eens een ander getal. Hoeveel vlagjes krijg je dan?'
  }
};

/* ---------- rekenwerk ---------- */
const herhaal = (unit, len) => { const a = []; for (let i = 0; i < len; i++) a.push(unit[i % unit.length]); return a; };
const ontvouw = code => { const a = []; for (let r = 0; r < code.rep; r++) a.push(...code.body); return a; };
function kleinsteStuk(reeks) {
  for (let k = 1; k <= reeks.length; k++) {
    if (reeks.length % k) continue;
    let ok = true;
    for (let i = k; i < reeks.length; i++) if (reeks[i] !== reeks[i - k]) { ok = false; break; }
    if (ok) return k;
  }
  return reeks.length;
}

/* ---------- de vlaggenlijn tekenen ---------- */
function vlaggenlijn(reeks, o = {}) {
  const n = Math.max(reeks.length, 1), W = Math.max(n, 4) * 84 + 40, H = 150;
  const off = (W - (n * 84)) / 2 + 42;
  const yOp = x => { const t = x / W; return (1 - t) * (1 - t) * 26 + 2 * t * (1 - t) * 86 + t * t * 26; };
  let s = `<svg viewBox="0 0 ${W} ${H}" style="max-width:${W}px">`;
  if (o.vakken) {
    const k = o.vakken;
    for (let g = 0; g * k < n; g++) {
      const x1 = off + g * k * 84 - 40, x2 = off + Math.min(n - 1, g * k + k - 1) * 84 + 40;
      s += `<rect x="${x1}" y="30" width="${x2 - x1}" height="${H - 34}" rx="18" fill="${g % 2 ? 'rgba(21,101,192,.18)' : 'rgba(255,214,102,.42)'}"/>`;
    }
  }
  s += `<path d="M0 26 Q${W / 2} 86 ${W} 26" stroke="#6d4c41" stroke-width="5" fill="none"/>`;
  reeks.forEach((c, i) => {
    const x = off + i * 84, y = yOp(x), m = o.marks ? o.marks[i] : null;
    const cls = [o.wappert && c && m !== 'bad' ? 'wappert' : '', m === 'bad' && o.beef ? 'beef' : ''].join(' ');
    s += `<g class="${cls}" style="animation-delay:${(i % 5) * .25}s">`;
    if (c) s += `<polygon points="${x - 31},${y + 2} ${x + 31},${y + 2} ${x},${y + 72}" fill="${COL[c]}" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
       <polygon points="${x - 31},${y + 2} ${x + 31},${y + 2} ${x + 20},${y + 16} ${x - 20},${y + 16}" fill="rgba(255,255,255,.4)"/>`;
    else s += `<polygon points="${x - 31},${y + 2} ${x + 31},${y + 2} ${x},${y + 72}" fill="rgba(255,255,255,.3)" stroke="#2f74b8" stroke-width="2.5" stroke-dasharray="6 5"/>`;
    if (m === 'bad') s += `<circle cx="${x + 20}" cy="${y + 62}" r="12" fill="#fff" stroke="#d62828" stroke-width="3"/>
       <path d="M${x + 15} ${y + 57} l10 10 M${x + 25} ${y + 57} l-10 10" stroke="#d62828" stroke-width="3.5" stroke-linecap="round"/>`;
    if (o.bewerk && o.bewerk(i)) s += `<rect class="vlaghit" data-i="${i}" x="${x - 32}" y="${y}" width="64" height="76" fill="transparent"/>`;
    s += `</g>`;
  });
  return s + '</svg>';
}

/* ---------- de codekaart ---------- */
function codeKaart(code, bewerk) {
  let b = code.body.map((c, i) => `<div class="blok${bewerk ? ' bewerk' : ''}" data-i="${i}" style="--c:${COL[c]}" title="${NAAM[c]}"></div>`).join('');
  if (!code.body.length) b = `<span class="leeg">${bewerk ? 'Klik op een kleur om een vlagje in de doos te zetten' : ''}</span>`;
  return `<div class="code"><div class="code-top">&#128257; herhaal ${bewerk ? '<button class="nb" data-d="-1">&minus;</button>' : ''}
    <span class="num">${code.rep}</span>${bewerk ? '<button class="nb" data-d="1">+</button>' : ''} keer</div>
    <div class="code-body">${b}</div></div>`;
}

/* ---------- het niveau ---------- */
let cur = null, S = null;
const verfModus = () => ['verder', 'fout', 'volg'].includes(cur.L.t);
const bewerkbaar = k => cur.L.t === 'verder' ? k >= cur.L.toon : true;

function tekenNiveau() {
  const L = cur.L, T = SOORT[L.t];
  const vak = cur.tip && cur.doel ? kleinsteStuk(cur.doel) : 0;

  /* linkerkolom */
  let z = `<div class="machineprent"><img src="prenten/machine.jpg" alt="De patroonmachine"></div>
    <button class="knop goud" id="tipKnop">&#128161; Tip</button>`;
  if (L.t === 'volg') z += `<div class="kaartje"><div class="ttl">De code van de machine</div>${codeKaart(L.code, false)}</div>`;
  if (!verfModus()) {
    z += `<div id="codeVak">${codeKaart(cur.code, !cur.gewonnen)}</div>
      <div class="telling">${cur.code.body.length} van de ${MAXDOOS} vlagjes in de doos</div>`;
    if (!cur.gewonnen) z += `<button class="knop ga" id="test">&#9654; Test de code</button>`;
  }
  S.zij(z);

  /* het bord */
  let h = '';
  if (verfModus()) {
    h = `<div class="lijnvak">${vlaggenlijn(cur.reeks, {
      bewerk: bewerkbaar, marks: cur.marks, beef: true, wappert: cur.gewonnen, vakken: cur.tip && L.t !== 'volg' ? vak : 0
    })}</div>`;
  } else {
    if (L.t !== 'vrij') h += `<div class="lijnvak klein"><span class="inlabel">Deze lijn moet de machine maken</span>${vlaggenlijn(cur.doel, { vakken: vak })}</div>`;
    if (cur.uitkomst) h += `<div class="lijnvak klein"><span class="inlabel">Jouw lijn</span>${vlaggenlijn(cur.uitkomst.reeks, { marks: cur.uitkomst.marks, wappert: true, beef: true })}</div>`;
  }
  S.bord(h);

  /* knop en palet */
  S.knoppen(cur.gewonnen || !verfModus() ? '' : `<button class="knop goud" id="klaar">&#127881; Hang hem op!</button>`);
  if (cur.gewonnen) { S.bak(''); koppel(); return; }
  let p = `<span class="pl">${verfModus() ? 'Kleur:' : 'Vlagje in de doos:'}</span>`;
  ['R', 'G', 'Y', 'B'].forEach(c => p += `<button class="kb${verfModus() && cur.gekozen === c ? ' gekozen' : ''}" data-c="${c}" style="background:${COL[c]}" aria-label="${NAAM[c]}"></button>`);
  p += verfModus()
    ? `<button class="gom${cur.gekozen === 'X' ? ' gekozen' : ''}" data-c="X" title="gom">&#129532;</button>`
    : `<button class="gom" id="leeg" title="doos leegmaken">&#128465;</button>`;
  S.bak(`<div class="palet" id="palet">${p}</div>`);
  koppel();
}

function koppel() {
  S.klik('#tipKnop', () => { cur.tip = true; S.zeg(SOORT[cur.L.t].tip); tekenNiveau(); S.lees(); });
  S.klik('#palet .kb, #palet .gom[data-c]', e => {
    const c = e.dataset.c;
    if (verfModus()) { cur.gekozen = c; tekenNiveau(); return; }
    if (cur.code.body.length >= MAXDOOS) { S.mis('De doos is vol! Er passen maar ' + MAXDOOS + ' vlagjes in.'); return; }
    cur.code.body.push(c); Robbie.geluid.ok(); cur.uitkomst = null; tekenNiveau();
  });
  S.klik('#leeg', () => { cur.code.body = []; cur.uitkomst = null; tekenNiveau(); });
  S.klik('.vlaghit', e => {
    const k = +e.dataset.i;
    cur.reeks[k] = cur.gekozen === 'X' ? null : cur.gekozen;
    cur.marks = null; Robbie.geluid.ok(); tekenNiveau();
  });
  S.klik('#codeVak .nb', e => {
    cur.code.rep = Math.min(9, Math.max(1, cur.code.rep + (+e.dataset.d)));
    cur.uitkomst = null; Robbie.geluid.ok(); tekenNiveau();
  });
  S.klik('#codeVak .blok.bewerk', e => { cur.code.body.splice(+e.dataset.i, 1); cur.uitkomst = null; tekenNiveau(); });
  S.klik('#klaar', controleer);
  S.klik('#test', testCode);
}

function controleer() {
  const d = cur.doel, r = cur.reeks;
  if (r.some(c => !c)) { S.mis('Er hangen nog lege vlagjes. Kleur ze eerst allemaal.'); return; }
  const fout = r.map((c, k) => c === d[k] ? null : 'bad');
  if (fout.every(x => !x)) { klaarMet(1, 'Goed gedaan, de vlaggenlijn hangt klaar voor het feest!'); return; }
  cur.pogingen++; S.mis('');
  if (cur.pogingen === 1) { cur.marks = null; S.zeg('Oei, de lijn klopt nog niet helemaal. Kijk nog eens goed naar het patroon!'); }
  else { cur.marks = fout; S.zeg('De vlagjes met een kruisje kloppen niet. Verbeter ze.'); }
  tekenNiveau();
}

function testCode() {
  const c = cur.code;
  if (!c.body.length) { S.mis('De doos is nog leeg. Klik op een kleur om er een vlagje in te zetten.'); return; }
  const uit = ontvouw(c);
  if (uit.length > MAXVLAG) {
    cur.uitkomst = null;
    S.mis(`Dan krijg je ${uit.length} vlagjes. Zoveel passen er niet aan de lijn! Hoogstens ${MAXVLAG}.`);
    tekenNiveau(); return;
  }
  if (cur.L.t === 'vrij') {
    cur.uitkomst = { reeks: uit, marks: null };
    Robbie.geluid.fanfare();
    S.zeg(`Jouw vlaggenlijn heeft ${uit.length} vlagjes. Mooi! Verander de code en test opnieuw.`);
    if (!cur.vrijGeteld) { cur.vrijGeteld = true; tekenNiveau(); S.win(1, 'Jouw eigen vlaggenlijn is klaar. Blijf gerust verder proberen.'); return; }
    tekenNiveau(); return;
  }
  const d = cur.doel, n = Math.max(d.length, uit.length), reeks = [], marks = [];
  for (let k = 0; k < n; k++) {
    reeks.push(k < uit.length ? uit[k] : null);
    marks.push(k < uit.length && k < d.length && uit[k] === d[k] ? null : 'bad');
  }
  cur.uitkomst = { reeks, marks };
  if (marks.every(x => !x)) {
    const kort = c.body.length === kleinsteStuk(d);
    tekenNiveau();
    klaarMet(kort ? 2 : 1, kort ? 'Superkort! Dit is de kortste code die bestaat.' : 'Het klopt! Maar het kan nog korter: zet minder vlagjes in de doos.');
    return;
  }
  cur.pogingen++;
  if (uit.length < d.length) S.mis(`Jouw lijn is te kort: ${uit.length} vlagjes in plaats van ${d.length}.`);
  else if (uit.length > d.length) S.mis(`Jouw lijn is te lang: ${uit.length} vlagjes in plaats van ${d.length}.`);
  else S.mis('Even lang, maar sommige kleuren kloppen niet. Kijk naar de kruisjes.');
  tekenNiveau();
}

function klaarMet(sterren, tekst) {
  cur.gewonnen = true; cur.marks = null;
  tekenNiveau();
  S.zeg('Joepie, de vlaggenlijn is klaar!');
  S.win(sterren, tekst);
}

/* ---------- de app ---------- */
Robbie.app({
  sleutel: 'patroonmachine-v1',
  titel: 'De patroonmachine',
  mascotte: {
    gewoon: 'img/robbie-gewoon.webp', blij: 'img/robbie-blij.webp',
    oeps: 'img/robbie-oeps.webp', denkt: 'img/robbie-denkt.webp'
  },
  spraak: true,
  intro: 'Hallo, ik ben Robbie! Mijn patroonmachine maakt de vlaggenlijnen voor het schoolfeest, maar ze is in de war. Help jij de machine weer goed te werken?',
  wintitel: 'De vlaggenlijn is klaar!',
  winPrent: 'prenten/gelukt.jpg',
  sfeer: { aantal: 22, kleur: 'rgba(255,255,255,.35)' },
  pronk: `<div class="lijnvak">${vlaggenlijn(herhaal(['R', 'G', 'Y', 'B'], 8), { wappert: true })}</div>`,
  kaartTekst: {
    begin: 'Kies vlagje 1 om te beginnen. Dat is het vlagje dat knippert.',
    verder: 'Goed bezig! Het vlagje dat knippert, is je volgende opdracht.',
    klaar: 'Alle lijnen hangen! Ontwerp nu je eigen vlaggenlijn, of haal twee sterren op een niveau.'
  },
  delen: ['verder', 'fout', 'volg', 'kort', 'debug', 'vrij'].map(t => ({
    naam: SOORT[t].naam, ic: SOORT[t].ic,
    nivs: NIVEAUS.map((L, i) => L.t === t ? i : -1).filter(i => i >= 0)
  })),
  niveaus: NIVEAUS.map(L => ({ ...L, naam: SOORT[L.t].ic + ' ' + SOORT[L.t].naam })),
  niveauIcoon(i, klaar) {
    const c = ['R', 'G', 'Y', 'B'][i % 4];
    return `<svg viewBox="-34 -34 68 68"><polygon points="-26,-26 26,-26 0,30" fill="${klaar ? COL[c] : '#e4e9ee'}" stroke="rgba(0,0,0,.2)" stroke-width="2"/>
      ${klaar ? '<polygon points="-26,-26 26,-26 18,-14 -18,-14" fill="rgba(255,255,255,.4)"/>' : ''}</svg>`;
  },

  bouw(spel) {
    S = spel;
    const L = S.niveau, T = SOORT[L.t];
    cur = { L, pogingen: 0, gekozen: 'R', tip: false, uitkomst: null, gewonnen: false, marks: null, vrijGeteld: false };
    if (L.t === 'verder') { cur.doel = herhaal(L.unit, L.len); cur.reeks = cur.doel.map((c, k) => k < L.toon ? c : null); }
    if (L.t === 'fout') { cur.doel = herhaal(L.unit, L.len); cur.reeks = cur.doel.map((c, k) => L.mis[k] || c); }
    if (L.t === 'volg') { cur.doel = ontvouw(L.code); cur.reeks = cur.doel.map(() => null); }
    if (L.t === 'kort') { cur.doel = herhaal(L.unit, L.len); cur.code = { rep: 2, body: [] }; }
    if (L.t === 'debug') { cur.doel = herhaal(L.unit, L.len); cur.code = { rep: L.gegeven.rep, body: L.gegeven.body.slice() }; }
    if (L.t === 'vrij') { cur.code = { rep: 3, body: [] }; }
    S.zeg(T.uitleg);
    tekenNiveau();
  }
});
