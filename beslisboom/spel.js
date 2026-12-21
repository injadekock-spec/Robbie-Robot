/* ===========================================================
   B5 · De beslisboombouwer (2e graad, 3de en 4de leerjaar)
   Domein: algoritmes. Een beslisboom lezen, aanvullen en zelf bouwen
   om kristallen te sorteren. Geen mascotte, stoerdere stijl.
   Sluit aan bij UN4a De levende beslisboom.
   =========================================================== */

/* ---------- de kristallen ---------- */
const KRISTALLEN = [
  { id: 1, vorm: 'rond', kleur: 'warm', glim: true, groot: true },
  { id: 2, vorm: 'rond', kleur: 'warm', glim: false, groot: false },
  { id: 3, vorm: 'rond', kleur: 'koel', glim: true, groot: false },
  { id: 4, vorm: 'rond', kleur: 'koel', glim: false, groot: true },
  { id: 5, vorm: 'hoekig', kleur: 'warm', glim: true, groot: false },
  { id: 6, vorm: 'hoekig', kleur: 'warm', glim: false, groot: true },
  { id: 7, vorm: 'hoekig', kleur: 'koel', glim: true, groot: true },
  { id: 8, vorm: 'hoekig', kleur: 'koel', glim: false, groot: false }
];
const KL = { warm: ['#ff8a3d', '#c43c00'], koel: ['#35c2f0', '#0277bd'] };

function kristalSvg(k, cls = '') {
  const [vul, rand] = KL[k.kleur];
  const s = k.groot ? 1 : .72;
  let vorm = k.vorm === 'rond'
    ? `<circle r="22" fill="${vul}" stroke="${rand}" stroke-width="3"/>`
    : `<polygon points="0,-24 21,-12 21,12 0,24 -21,12 -21,-12" fill="${vul}" stroke="${rand}" stroke-width="3"/>`;
  const glans = k.glim
    ? `<ellipse cx="-7" cy="-8" rx="5" ry="8" fill="#fff" opacity=".75" transform="rotate(-20)"/>
       <g stroke="#fff8d6" stroke-width="2.5" stroke-linecap="round" opacity=".9">
       <path d="M0 -31 v-6"/><path d="M0 31 v6"/><path d="M-31 0 h-6"/><path d="M31 0 h6"/></g>`
    : `<ellipse cx="-6" cy="-7" rx="4" ry="6" fill="#fff" opacity=".18"/>`;
  const px = k.groot ? 56 : 44;
  return `<svg class="kri ${k.groot ? 'kri-groot' : ''} ${cls}" width="${px}" height="${px}" viewBox="-40 -40 80 80"><g transform="scale(${s})">${vorm}${glans}</g></svg>`;
}

/* ---------- de vragen ---------- */
const VRAGEN = {
  rond: { tekst: 'Is het rond?', test: k => k.vorm === 'rond' },
  hoekig: { tekst: 'Is het hoekig?', test: k => k.vorm === 'hoekig' },
  warm: { tekst: 'Is het oranje?', test: k => k.kleur === 'warm' },
  koel: { tekst: 'Is het blauw?', test: k => k.kleur === 'koel' },
  glim: { tekst: 'Glimt het?', test: k => k.glim },
  groot: { tekst: 'Is het groot?', test: k => k.groot }
};

/* ---------- de boomvormen ----------
   T1: 1 vraag  -> 2 bakken
   T2: wortel + kind aan de ja-kant -> 3 bakken
   T3: wortel + twee kinderen -> 4 bakken
   Een boom is een rij vraagsleutels, in deze volgorde: [wortel, jaKind, neeKind]
*/
const VORM = {
  T1: { knopen: 1, bakken: 2 },
  T2: { knopen: 2, bakken: 3 },
  T3: { knopen: 3, bakken: 4 }
};
/* waar belandt een kristal? geeft het baknummer */
function route(vorm, boom, k) {
  const ja = boom[0] && VRAGEN[boom[0]].test(k);
  if (vorm === 'T1') return ja ? 0 : 1;
  if (vorm === 'T2') {
    if (!ja) return 2;
    return boom[1] && VRAGEN[boom[1]].test(k) ? 0 : 1;
  }
  if (ja) return boom[1] && VRAGEN[boom[1]].test(k) ? 0 : 1;
  return boom[2] && VRAGEN[boom[2]].test(k) ? 2 : 3;
}
const BAKNAAM = ['Bak A', 'Bak B', 'Bak C', 'Bak D'];

/* ---------- de niveaus ---------- */
const NIVEAUS = [
  { t: 'lees', vorm: 'T1', boom: ['rond'], kris: [1, 5, 3, 6] },
  { t: 'lees', vorm: 'T2', boom: ['warm', 'glim'], kris: [1, 2, 4, 5] },
  { t: 'lees', vorm: 'T3', boom: ['rond', 'glim', 'groot'], kris: [3, 2, 7, 8] },

  { t: 'vul', vorm: 'T1', boom: ['glim'], open: [0], lade: ['glim', 'groot', 'koel'], kris: [1, 3, 6, 8] },
  { t: 'vul', vorm: 'T2', boom: ['hoekig', 'warm'], open: [1], lade: ['warm', 'groot', 'rond'], kris: [5, 6, 7, 2] },
  { t: 'vul', vorm: 'T3', boom: ['koel', 'groot', 'glim'], open: [0], lade: ['koel', 'glim', 'hoekig'], kris: [3, 4, 1, 2] },
  { t: 'vul', vorm: 'T3', boom: ['glim', 'rond', 'warm'], open: [1, 2], lade: ['rond', 'warm', 'groot', 'koel'], kris: [1, 7, 2, 6] },

  { t: 'bouw', vorm: 'T1', boom: ['groot'], lade: ['groot', 'glim', 'rond', 'warm'], kris: [1, 3, 6, 8] },
  { t: 'bouw', vorm: 'T2', boom: ['rond', 'warm'], lade: ['rond', 'warm', 'glim', 'groot', 'koel'], kris: [1, 3, 5, 8] },
  { t: 'bouw', vorm: 'T3', boom: ['warm', 'glim', 'groot'], lade: ['warm', 'glim', 'groot', 'rond', 'koel'], kris: [1, 2, 4, 8] },
  { t: 'kort', vorm: 'T3', boom: ['glim'], lade: ['glim', 'rond', 'hoekig', 'warm', 'groot'], kris: [1, 2, 5, 8], minstens: 1 }
];
const SOORT = {
  lees: {
    naam: 'Lees de boom', ic: '🧭',
    uitleg: 'Stuur elk kristal door de boom. Lees de vraag en antwoord met ja of nee.',
    tip: 'Kijk eerst goed naar het kristal: rond of hoekig, oranje of blauw, groot of klein, glimt het of niet? Antwoord dan pas.'
  },
  vul: {
    naam: 'Vul de vraag aan', ic: '🧩',
    uitleg: 'Er ontbreekt een vraag. Kies de vraag waarmee elk kristal in de juiste bak belandt, en druk op Test.',
    tip: 'Kijk wat er in de bakken onder de lege vraag moet komen. Welk verschil zit er tussen die twee groepen?'
  },
  bouw: {
    naam: 'Bouw de boom', ic: '🛠️',
    uitleg: 'De bakken zijn al gevuld met wat erin moet. Bouw de boom die dat voor elkaar krijgt, en druk op Test.',
    tip: 'Begin bij de bovenste vraag: welke vraag splitst alle kristallen het best in twee groepen? Werk dan verder naar beneden.'
  },
  kort: {
    naam: 'Zo weinig mogelijk vragen', ic: '⚡',
    uitleg: 'Bouw de boom met zo weinig mogelijk vragen. Je mag vragen leeg laten: een lege vraag stuurt alles naar nee.',
    tip: 'Soms splitst één goede vraag de kristallen al in de juiste groepen. Probeer eerst met één vraag.'
  }
};

/* ---------- toestand ---------- */
let cur = null, S = null;
const kris = () => cur.L.kris.map(i => KRISTALLEN[i - 1]);

function doelBakken() {
  const d = [];
  for (let b = 0; b < VORM[cur.L.vorm].bakken; b++) d.push([]);
  kris().forEach(k => d[route(cur.L.vorm, cur.L.boom, k)].push(k));
  return d;
}

/* ---------- tekenen ---------- */
function vraagHtml(i) {
  const vast = cur.vast.includes(i);
  const q = cur.boom[i];
  const actief = cur.L.t === 'lees' && cur.actief === i;
  if (!q) return `<button class="vraag leeg${actief ? ' actief' : ''}" data-q="${i}">kies een vraag</button>`;
  return `<button class="vraag${vast ? ' vast' : ''}${actief ? ' actief' : ''}" data-q="${i}"${vast ? ' disabled' : ''}>${VRAGEN[q].tekst}</button>`;
}
function bakHtml(b) {
  const inhoud = cur.resultaat ? cur.resultaat[b] : cur.doel[b];
  const merk = cur.resultaat && cur.juist ? (cur.juist[b] ? ' goed' : ' mis') : '';
  return `<div class="bak2${merk}"><div class="naam">${BAKNAAM[b]}</div>
    <div class="rij">${inhoud.map(k => kristalSvg(k)).join('')}</div></div>`;
}
function boomHtml() {
  const v = cur.L.vorm;
  const been = (soort, inhoud) => `<div class="been ${soort}"><span class="tak-lab">${soort === 'ja' ? 'JA' : 'NEE'}</span>${inhoud}</div>`;
  if (v === 'T1') return `<div class="tak">${vraagHtml(0)}<div class="kinderen">${been('ja', bakHtml(0))}${been('nee', bakHtml(1))}</div></div>`;
  if (v === 'T2') return `<div class="tak">${vraagHtml(0)}<div class="kinderen">
    ${been('ja', `<div class="tak">${vraagHtml(1)}<div class="kinderen">${been('ja', bakHtml(0))}${been('nee', bakHtml(1))}</div></div>`)}
    ${been('nee', bakHtml(2))}</div></div>`;
  return `<div class="tak">${vraagHtml(0)}<div class="kinderen">
    ${been('ja', `<div class="tak">${vraagHtml(1)}<div class="kinderen">${been('ja', bakHtml(0))}${been('nee', bakHtml(1))}</div></div>`)}
    ${been('nee', `<div class="tak">${vraagHtml(2)}<div class="kinderen">${been('ja', bakHtml(2))}${been('nee', bakHtml(3))}</div></div>`)}
    </div></div>`;
}

function tekenAlles() {
  const L = cur.L;
  /* linkerkolom */
  let z = `<button class="knop goud" id="tipKnop">&#128161; Tip</button>`;
  if (L.t === 'lees') {
    const k = cur.reizigers[cur.nu];
    z += k
      ? `<div class="reiziger">${kristalSvg(k)}<span>Kristal ${cur.nu + 1} van ${cur.reizigers.length}</span></div>
         <div class="jaNee"><button class="knop ga" id="ja">JA</button><button class="knop effen" id="nee">NEE</button></div>`
      : '';
  } else {
    z += `<div class="telwerk"><span>Kristallen:</span>${kris().map(k => kristalSvg(k)).join('')}</div>`;
    if (!cur.gewonnen) z += `<button class="knop ga" id="test">&#9654; Test de boom</button>`;
    if (L.t === 'kort') z += `<div class="telwerk">Je gebruikt nu ${cur.boom.filter(Boolean).length} vra${cur.boom.filter(Boolean).length === 1 ? 'ag' : 'gen'}.</div>`;
  }
  S.zij(z);

  S.bord(`<div class="boom">${boomHtml()}</div>`);
  S.knoppen('');

  if (L.t === 'lees' || cur.gewonnen) S.bak('');
  else {
    let l = `<div class="vlade"><span class="lbl">Sleep niet, maar klik: eerst een lege vraag, dan een kaart hieronder</span>`;
    cur.lade.forEach(q => {
      const op = cur.boom.includes(q);
      l += `<button class="vkaart${op ? ' weg' : ''}" data-l="${q}">${VRAGEN[q].tekst}</button>`;
    });
    S.bak(l + `</div>`);
  }
  koppel();
}

function koppel() {
  S.klik('#tipKnop', () => { S.zeg(SOORT[cur.L.t].tip); S.lees(); });
  S.klik('#ja', () => antwoord(true));
  S.klik('#nee', () => antwoord(false));
  S.klik('.vraag[data-q]', e => {
    if (cur.L.t === 'lees') return;
    const i = +e.dataset.q;
    if (cur.vast.includes(i)) return;
    if (cur.boom[i]) { cur.boom[i] = null; cur.resultaat = null; tekenAlles(); return; }
    cur.kiesVak = i; tekenAlles();
    S.zeg('Kies nu een vraag uit de lade onderaan.');
  });
  S.klik('.vkaart[data-l]', e => {
    const q = e.dataset.l;
    let i = cur.kiesVak;
    if (i === null || i === undefined || cur.boom[i] || cur.vast.includes(i)) {
      i = cur.boom.findIndex((x, j) => !x && !cur.vast.includes(j));
    }
    if (i < 0) { S.mis('Alle vragen staan al ingevuld. Klik eerst een vraag weg.'); return; }
    cur.boom[i] = q; cur.kiesVak = null; cur.resultaat = null;
    Robbie.geluid.ok(); tekenAlles();
  });
  S.klik('#test', testBoom);
}

/* ---------- lees-niveaus ---------- */
function antwoord(ja) {
  const L = cur.L, k = cur.reizigers[cur.nu];
  const q = cur.boom[cur.actief];
  const juist = VRAGEN[q].test(k);
  if (ja !== juist) {
    S.mis(`Kijk nog eens. ${VRAGEN[q].tekst} Voor dit kristal is het antwoord ${juist ? 'ja' : 'nee'}.`);
    return;
  }
  Robbie.geluid.ok();
  /* volgende knoop of een bak */
  let volgende = null;
  if (L.vorm === 'T1') volgende = null;
  else if (L.vorm === 'T2') volgende = (cur.actief === 0 && ja) ? 1 : null;
  else volgende = cur.actief === 0 ? (ja ? 1 : 2) : null;
  if (volgende !== null) { cur.actief = volgende; S.zeg('Goed! Nu de volgende vraag.'); tekenAlles(); return; }
  const bak = route(L.vorm, cur.boom, k);
  cur.resultaat[bak].push(k);
  cur.nu++; cur.actief = 0;
  if (cur.nu >= cur.reizigers.length) {
    cur.juist = null; cur.resultaat = null;
    win(cur.mislukt ? 1 : 2, cur.mislukt ? 'Alle kristallen zijn gesorteerd.' : 'Alle kristallen in één keer juist gestuurd!');
    return;
  }
  S.zeg(`Het kristal ligt in bak ${['A', 'B', 'C', 'D'][bak]}. Hier komt het volgende.`);
  tekenAlles();
}

/* ---------- test de gebouwde boom ---------- */
function testBoom() {
  if (cur.L.t !== 'kort' && cur.boom.some((q, i) => !q)) {
    S.mis('Er is nog een lege vraag. Vul eerst alle vragen in.');
    return;
  }
  if (!cur.boom.some(Boolean)) { S.mis('Er staat nog geen enkele vraag in de boom.'); return; }
  const bakken = doelBakken();
  const uit = bakken.map(() => []);
  kris().forEach(k => uit[route(cur.L.vorm, cur.boom, k)].push(k));
  const juist = uit.map((b, i) =>
    b.length === bakken[i].length && b.every(k => bakken[i].some(x => x.id === k.id)));
  cur.resultaat = uit; cur.juist = juist;
  if (juist.every(Boolean)) {
    const aantal = cur.boom.filter(Boolean).length;
    if (cur.L.t === 'kort') {
      const kortst = aantal <= (cur.L.minstens || 1);
      tekenAlles();
      win(kortst ? 2 : 1, kortst ? `Met ${aantal} vraag kan het al. Dat is de kortste boom!` : `Het klopt, maar met minder vragen lukt het ook. Probeer er één weg te halen.`);
      return;
    }
    tekenAlles();
    win(cur.mislukt ? 1 : 2, cur.mislukt ? 'De boom sorteert nu alles juist.' : 'In één keer juist!');
    return;
  }
  cur.mislukt = (cur.mislukt || 0) + 1;
  S.mis('De rode bakken kloppen nog niet. Kijk welke kristallen op de verkeerde plaats liggen en pas een vraag aan.');
  tekenAlles();
}

function win(sterren, tekst) {
  cur.gewonnen = true;
  tekenAlles();
  S.zeg('Gesorteerd!');
  S.win(sterren, tekst);
}

/* ---------- de app ---------- */
Robbie.app({
  sleutel: 'beslisboom-v1',
  titel: 'De beslisboombouwer',
  mascotte: false,
  spraak: true,
  intro: 'In het kristallab worden kristallen gesorteerd met een beslisboom: een reeks vragen met alleen ja of nee als antwoord. Lees de bomen, vul ze aan, en bouw er zelf een die alles in de juiste bak krijgt.',
  wintitel: 'Gesorteerd!',
  winPrent: 'prenten/gelukt.jpg',
  sfeer: { aantal: 30, kleur: 'rgba(120,200,255,.35)' },
  pronk: [KRISTALLEN[0], KRISTALLEN[6], KRISTALLEN[3], KRISTALLEN[4]].map(k => kristalSvg(k)).join(''),
  kaartTekst: {
    begin: 'Begin bij opdracht 1.',
    verder: 'Verder bij de opdracht die knippert.',
    klaar: 'Alle bomen staan. Haal gerust nog twee sterren op een opdracht die je in meerdere beurten oploste.'
  },
  delen: ['lees', 'vul', 'bouw', 'kort'].map(t => ({
    naam: SOORT[t].naam, ic: SOORT[t].ic,
    nivs: NIVEAUS.map((L, i) => L.t === t ? i : -1).filter(i => i >= 0)
  })),
  niveaus: NIVEAUS.map(L => ({ ...L, naam: SOORT[L.t].ic + ' ' + SOORT[L.t].naam })),
  niveauIcoon(i, klaar) {
    const k = KRISTALLEN[i % 8];
    return `<svg viewBox="-40 -40 80 80"><circle r="34" fill="${klaar ? '#1b3a2a' : '#1b2b47'}" stroke="${klaar ? '#43a047' : '#3d5f91'}" stroke-width="3"/>
      <g opacity="${klaar ? 1 : .4}" transform="scale(.8)">${kristalSvg(k).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
  },

  bouw(spel) {
    S = spel;
    const L = S.niveau;
    cur = {
      L, boom: [], vast: [], lade: L.lade || [], resultaat: null, juist: null,
      gewonnen: false, mislukt: 0, kiesVak: null, actief: 0, nu: 0
    };
    cur.doel = null;
    const n = VORM[L.vorm].knopen;
    if (L.t === 'lees') {
      cur.boom = L.boom.slice(0, n);
      cur.vast = [0, 1, 2].slice(0, n);
      cur.reizigers = L.kris.map(i => KRISTALLEN[i - 1]);
      cur.resultaat = new Array(VORM[L.vorm].bakken).fill(null).map(() => []);
    } else if (L.t === 'vul') {
      cur.boom = L.boom.slice(0, n).map((q, i) => L.open.includes(i) ? null : q);
      cur.vast = [0, 1, 2].slice(0, n).filter(i => !L.open.includes(i));
    } else {
      cur.boom = new Array(n).fill(null);
    }
    cur.doel = doelBakken();
    S.zeg(SOORT[L.t].uitleg);
    tekenAlles();
  }
});
