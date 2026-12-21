/* ===========================================================
   A6 · Stap voor stap (1e graad)
   Domein: decompositie — een grote klus in kleine stappen splitsen.
   Gebouwd op robbie-basis. Geen leestekst nodig: elke stap is een prent
   met een kort woord eronder, zodat ook het 1ste leerjaar mee kan.
   =========================================================== */

/* ---------- de prentjes ---------- */
const R = 'rgba(0,0,0,.28)';
const TEKEN = {
  /* toren */
  blokGroot: `<rect x="-28" y="-6" width="56" height="34" rx="4" fill="#1d5a6e" stroke="${R}" stroke-width="2"/>`,
  blokMiddel: `<rect x="-20" y="-2" width="40" height="28" rx="4" fill="#3a9ccb" stroke="${R}" stroke-width="2"/>`,
  blokKlein: `<rect x="-13" y="2" width="26" height="22" rx="4" fill="#f6cf5e" stroke="${R}" stroke-width="2"/>`,
  vlag: `<rect x="-3" y="-28" width="6" height="54" rx="2" fill="#c89a5b" stroke="${R}" stroke-width="2"/>
    <polygon points="3,-26 32,-16 3,-6" fill="#ef3e63" stroke="${R}" stroke-width="2"/>`,
  /* robot */
  voeten: `<rect x="-26" y="6" width="20" height="18" rx="5" fill="#607d8b" stroke="${R}" stroke-width="2"/>
    <rect x="6" y="6" width="20" height="18" rx="5" fill="#607d8b" stroke="${R}" stroke-width="2"/>`,
  lijf: `<rect x="-22" y="-16" width="44" height="40" rx="9" fill="#90a4ae" stroke="${R}" stroke-width="2"/>
    <circle cx="-8" cy="4" r="5" fill="#e53935"/><circle cx="8" cy="4" r="5" fill="#43a047"/>`,
  hoofd: `<rect x="-20" y="-20" width="40" height="32" rx="10" fill="#b0bec5" stroke="${R}" stroke-width="2"/>
    <circle cx="-8" cy="-5" r="5" fill="#1d3557"/><circle cx="8" cy="-5" r="5" fill="#1d3557"/>`,
  antenne: `<rect x="-2.5" y="-14" width="5" height="26" rx="2" fill="#607d8b" stroke="${R}" stroke-width="2"/>
    <circle cx="0" cy="-20" r="8" fill="#fdd835" stroke="${R}" stroke-width="2"/>`,
  /* plant */
  zaadje: `<path d="M-28 16 h56 v10 h-56 z" fill="#8d6e63"/><ellipse cx="0" cy="8" rx="7" ry="9" fill="#6d4c41" stroke="${R}" stroke-width="2"/>`,
  gieter: `<rect x="-22" y="-6" width="34" height="26" rx="6" fill="#4fc3f7" stroke="${R}" stroke-width="2"/>
    <path d="M12 0 L30 -14 L34 -9 L16 6 Z" fill="#4fc3f7" stroke="${R}" stroke-width="2"/>
    <path d="M-22 2 q-12 4 -4 14" stroke="#4fc3f7" stroke-width="5" fill="none"/>`,
  zon: `<circle r="15" fill="#fdd835" stroke="${R}" stroke-width="2"/>
    <g stroke="#fdd835" stroke-width="5" stroke-linecap="round"><path d="M0 -28 V-20"/><path d="M0 20 V28"/><path d="M-28 0 H-20"/><path d="M20 0 H28"/><path d="M-20 -20 l6 6"/><path d="M20 20 l-6 -6"/><path d="M20 -20 l-6 6"/><path d="M-20 20 l6 -6"/></g>`,
  bloem: `<rect x="-3" y="0" width="6" height="28" fill="#43a047"/>
    <g fill="#ec407a" stroke="${R}" stroke-width="2"><circle cx="0" cy="-20" r="9"/><circle cx="-13" cy="-7" r="9"/><circle cx="13" cy="-7" r="9"/><circle cx="0" cy="4" r="9"/></g>
    <circle cx="0" cy="-8" r="7" fill="#fdd835" stroke="${R}" stroke-width="2"/>`,
  /* de afgewerkte klussen */
  torenKlaar: `<rect x="-26" y="4" width="52" height="22" rx="3" fill="#1d5a6e" stroke="${R}" stroke-width="2"/>
    <rect x="-18" y="-14" width="36" height="18" rx="3" fill="#3a9ccb" stroke="${R}" stroke-width="2"/>
    <rect x="-11" y="-28" width="22" height="14" rx="3" fill="#f6cf5e" stroke="${R}" stroke-width="2"/>
    <rect x="-1.5" y="-36" width="4" height="10" fill="#c89a5b"/><polygon points="2,-34 24,-27 2,-20" fill="#ef3e63" stroke="${R}" stroke-width="2"/>`,
  robotKlaar: `<rect x="-19" y="12" width="14" height="13" rx="4" fill="#607d8b" stroke="${R}" stroke-width="2"/>
    <rect x="5" y="12" width="14" height="13" rx="4" fill="#607d8b" stroke="${R}" stroke-width="2"/>
    <rect x="-18" y="-7" width="36" height="20" rx="7" fill="#90a4ae" stroke="${R}" stroke-width="2"/>
    <circle cx="-7" cy="3" r="4" fill="#e53935"/><circle cx="7" cy="3" r="4" fill="#43a047"/>
    <rect x="-16" y="-27" width="32" height="21" rx="8" fill="#b0bec5" stroke="${R}" stroke-width="2"/>
    <circle cx="-6" cy="-17" r="4" fill="#1d3557"/><circle cx="6" cy="-17" r="4" fill="#1d3557"/>
    <rect x="-2" y="-33" width="4" height="7" fill="#607d8b"/><circle cx="0" cy="-34" r="5" fill="#fdd835" stroke="${R}" stroke-width="2"/>`,
  plantKlaar: `<path d="M-20 14 h40 l-5 14 h-30 z" fill="#c87f3a" stroke="${R}" stroke-width="2"/>
    <rect x="-3" y="-10" width="6" height="26" fill="#43a047"/>
    <g fill="#ec407a" stroke="${R}" stroke-width="2"><circle cx="0" cy="-24" r="8"/><circle cx="-12" cy="-13" r="8"/><circle cx="12" cy="-13" r="8"/></g>
    <circle cx="0" cy="-14" r="6" fill="#fdd835" stroke="${R}" stroke-width="2"/>`
};
const WOORD = {
  blokGroot: 'de grote blok', blokMiddel: 'de middelste blok', blokKlein: 'de kleine blok', vlag: 'de vlag',
  voeten: 'de voeten', lijf: 'het lijf', hoofd: 'het hoofd', antenne: 'de antenne',
  zaadje: 'het zaadje', gieter: 'water geven', zon: 'in de zon', bloem: 'de bloem'
};
const prent = (k, cls = '') => `<svg class="${cls}" viewBox="-36 -36 72 72">${TEKEN[k] || ''}</svg>`;

/* ---------- de klussen ---------- */
const KLUSSEN = {
  toren: { naam: 'Een toren bouwen', klaar: 'torenKlaar', prent: 'toren', stappen: ['blokGroot', 'blokMiddel', 'blokKlein', 'vlag'] },
  robot: { naam: 'Een robot maken', klaar: 'robotKlaar', prent: 'robot', stappen: ['voeten', 'lijf', 'hoofd', 'antenne'] },
  plant: { naam: 'Een bloem laten groeien', klaar: 'plantKlaar', prent: 'bloem', stappen: ['zaadje', 'gieter', 'zon', 'bloem'] }
};
const ANDERE = k => Object.keys(KLUSSEN).filter(x => x !== k);

const NIVEAUS = [
  { t: 'hoort', klus: 'toren' }, { t: 'hoort', klus: 'robot' }, { t: 'hoort', klus: 'plant' },
  { t: 'orde', klus: 'toren' }, { t: 'orde', klus: 'robot' }, { t: 'orde', klus: 'plant' },
  { t: 'gat', klus: 'toren', weg: 2 }, { t: 'gat', klus: 'robot', weg: 1 }, { t: 'gat', klus: 'plant', weg: 3 },
  { t: 'groot', klus: 'robot', van: 1, tot: 2 }, { t: 'groot', klus: 'toren', van: 1, tot: 2 }
];
const SOORT = {
  hoort: {
    naam: 'Wat hoort bij de klus?', ic: '🧺',
    uitleg: 'Welke vier stappen horen bij deze klus? Klik ze aan. Een stap die er niet bij hoort, klik je gewoon terug weg.',
    tip: 'Denk aan de klus van Robbie. Wat heb je daar echt voor nodig? De rest hoort bij een andere klus.'
  },
  orde: {
    naam: 'Zet de stappen op volgorde', ic: '🔢',
    uitleg: 'Klik de stappen aan in de juiste volgorde: wat doe je eerst, wat daarna?',
    tip: 'Begin bij wat helemaal onderaan of helemaal in het begin komt. Wat kan pas als het vorige klaar is?'
  },
  gat: {
    naam: 'Welke stap ontbreekt?', ic: '🕳️',
    uitleg: 'Er ontbreekt één stap. Welke hoort in het lege vakje?',
    tip: 'Lees de stappen die er al staan, in volgorde. Wat zit er tussen het vakje ervoor en het vakje erna?'
  },
  groot: {
    naam: 'Die stap is te groot', ic: '✂️',
    uitleg: 'De oranje stap is te groot voor Robbie. Klik erop om hem open te breken, en kies dan de twee kleine stappen.',
    tip: 'Een stap is te groot als je er zelf nog moet over nadenken hoe je hem doet. Splits hem in twee kleine stappen.'
  }
};

/* ---------- toestand ---------- */
let cur = null, S = null;
const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

function tekenKlus() {
  const K = KLUSSEN[cur.L.klus];
  const onder = { hoort: 'Welke stappen horen hierbij?', orde: 'In welke volgorde?', gat: 'Welke stap ontbreekt?', groot: 'Welke stap is te groot?' }[cur.L.t];
  return `<div class="klus"><img class="klusprent" src="prenten/${K.prent}.jpg" alt=""><div><div class="naam">${K.naam}</div><div class="onder">${onder}</div></div></div>`;
}

function tekenAlles() {
  const L = cur.L;
  S.zij(tekenKlus() + `<button class="knop goud" id="tipKnop">&#128161; Tip</button>`);

  /* het pad met de vakjes */
  let h = `<div class="pad">`;
  cur.vakken.forEach((v, i) => {
    if (i && L.t !== 'hoort') h += `<span class="pijl">&#10142;</span>`;
    const fout = cur.fouten && cur.fouten[i];
    if (v && v.groot) {
      h += `<button class="vak groot" data-g="${i}"><span class="nr">${i + 1}</span>${prent(KLUSSEN[L.klus].klaar)}
        <span class="lab">${cur.grootWoord}</span></button>`;
    } else if (v) {
      h += `<button class="vak vol${v.vast ? ' vast' : ''}${fout ? ' fout' : ''}" data-v="${i}"${v.vast ? ' disabled' : ''}>
        <span class="nr">${L.t === 'hoort' ? '' : i + 1}</span>${prent(v.k)}<span class="lab">${WOORD[v.k]}</span>
        ${fout ? '<span class="kruis">&#10007;</span>' : ''}</button>`;
    } else {
      h += `<div class="vak${fout ? ' fout' : ''}"><span class="nr">${L.t === 'hoort' ? '' : i + 1}</span></div>`;
    }
  });
  h += `</div>`;
  S.bord(h);

  /* de lade */
  if (cur.gewonnen) S.bak('');
  else {
    let l = `<div class="lade"><span class="lbl">Klik op een stap om hem in een vakje te zetten</span>`;
    cur.lade.forEach((k, i) => {
      const op = cur.vakken.some(v => v && v.k === k && v.uit === i);
      l += `<button class="kaart${op ? ' weg' : ''}" data-l="${i}">${prent(k)}<span class="lab">${WOORD[k]}</span></button>`;
    });
    S.bak(l + `</div>`);
  }

  S.knoppen(cur.gewonnen || L.t === 'gat' ? '' : `<button class="knop ga" id="klaar">&#10004; Klaar!</button>`);
  koppel();
}

function koppel() {
  S.klik('#tipKnop', () => { S.zeg(SOORT[cur.L.t].tip); S.lees(); });
  S.klik('.kaart[data-l]', e => zetNeer(+e.dataset.l));
  S.klik('.vak.vol[data-v]', e => haalWeg(+e.dataset.v));
  S.klik('.vak.groot[data-g]', e => breekOpen(+e.dataset.g));
  S.klik('#klaar', controleer);
}

function zetNeer(i) {
  const k = cur.lade[i];
  if (cur.vakken.some(v => v && v.uit === i)) return;
  const vrij = cur.vakken.findIndex(v => !v);
  if (vrij < 0) { S.mis('Alle vakjes zijn vol. Klik eerst een stap weg die je wilt vervangen.'); return; }
  cur.vakken[vrij] = { k, uit: i };
  cur.fouten = null;
  Robbie.geluid.ok();
  tekenAlles();
  if (cur.L.t === 'gat' && cur.vakken.every(v => v)) controleer();
}
function haalWeg(i) {
  if (!cur.vakken[i] || cur.vakken[i].vast) return;
  cur.vakken[i] = null; cur.fouten = null; tekenAlles();
}
function breekOpen(i) {
  cur.vakken.splice(i, 1, null, null);
  cur.grootOpen = true; Robbie.geluid.ok();
  S.zeg('Goed gezien! Die stap was te groot. Kies nu de twee kleine stappen die erin passen.');
  tekenAlles();
}

/* ---------- controleren ---------- */
function controleer() {
  const L = cur.L, K = KLUSSEN[L.klus];
  if (cur.vakken.some(v => !v)) { S.mis('Er zijn nog lege vakjes. Vul ze eerst allemaal.'); return; }
  if (L.t === 'groot' && !cur.grootOpen) { S.mis('Er staat nog een te grote stap in het pad. Klik op de oranje kaart.'); return; }

  if (L.t === 'hoort') {
    const gekozen = cur.vakken.map(v => v.k);
    const fout = gekozen.map(k => K.stappen.includes(k) ? null : true);
    if (fout.every(x => !x)) { win(cur.mislukt ? 1 : 2, 'Alle vier de stappen horen bij deze klus!'); return; }
    cur.fouten = fout; cur.mislukt = (cur.mislukt || 0) + 1;
    S.mis('De stap met een kruisje hoort bij een andere klus. Klik hem weg en zoek een betere.');
    tekenAlles(); return;
  }
  const juist = K.stappen;
  const fout = cur.vakken.map((v, i) => v.k === juist[i] ? null : true);
  if (fout.every(x => !x)) {
    const perfect = !cur.mislukt;
    win(perfect ? 2 : 1, perfect ? 'In één keer juist, stap voor stap!' : 'De klus klopt nu van begin tot eind.');
    return;
  }
  cur.fouten = fout; cur.mislukt = (cur.mislukt || 0) + 1;
  S.mis('De vakjes met een kruisje staan nog niet goed. Denk na: wat moet er eerst klaar zijn?');
  tekenAlles();
}
function win(sterren, tekst) {
  cur.gewonnen = true; cur.fouten = null;
  tekenAlles();
  S.zeg('Joepie, de klus is klaar!');
  S.win(sterren, tekst);
}

/* ---------- de app ---------- */
Robbie.app({
  sleutel: 'stapvoorstap-v1',
  titel: 'Stap voor stap',
  mascotte: {
    gewoon: 'img/robbie-gewoon.webp', blij: 'img/robbie-blij.webp',
    oeps: 'img/robbie-oeps.webp', denkt: 'img/robbie-denkt.webp'
  },
  spraak: true,
  intro: 'Hallo, ik ben Robbie! Ik wil grote klussen doen, maar ik kan maar één kleine stap tegelijk. Help jij elke klus in stapjes te knippen?',
  wintitel: 'De klus is klaar!',
  winPrent: 'prenten/gelukt.jpg',
  sfeer: { aantal: 20, kleur: 'rgba(255,255,255,.3)' },
  pronk: ['blokGroot', 'blokMiddel', 'blokKlein', 'vlag'].map(k => prent(k)).join(''),
  kaartTekst: {
    begin: 'Kies klus 1 om te beginnen. Dat is het bolletje dat knippert.',
    verder: 'Goed bezig! Het bolletje dat knippert, is je volgende klus.',
    klaar: 'Alle klussen zijn gelukt! Probeer gerust een niveau opnieuw voor twee sterren.'
  },
  delen: ['hoort', 'orde', 'gat', 'groot'].map(t => ({
    naam: SOORT[t].naam, ic: SOORT[t].ic,
    nivs: NIVEAUS.map((L, i) => L.t === t ? i : -1).filter(i => i >= 0)
  })),
  niveaus: NIVEAUS.map(L => ({ ...L, naam: SOORT[L.t].ic + ' ' + SOORT[L.t].naam })),
  niveauIcoon(i, klaar) {
    const K = KLUSSEN[NIVEAUS[i].klus];
    return `<svg viewBox="-36 -36 72 72"><circle r="31" fill="${klaar ? '#c8e6c9' : '#eceff1'}" stroke="rgba(0,0,0,.15)" stroke-width="2"/>
      <g opacity="${klaar ? 1 : .35}" transform="scale(.8)">${TEKEN[K.klaar]}</g></svg>`;
  },

  bouw(spel) {
    S = spel;
    const L = S.niveau, K = KLUSSEN[L.klus];
    cur = { L, vakken: [], lade: [], fouten: null, gewonnen: false, mislukt: 0, grootOpen: false };

    if (L.t === 'hoort') {
      cur.vakken = [null, null, null, null];
      const stoor = ANDERE(L.klus).map(x => KLUSSEN[x].stappen[Math.floor(Math.random() * 4)]);
      cur.lade = mix(K.stappen.concat(stoor));
    }
    if (L.t === 'orde') {
      cur.vakken = [null, null, null, null];
      cur.lade = mix(K.stappen.slice());
    }
    if (L.t === 'gat') {
      cur.vakken = K.stappen.map((k, i) => i === L.weg ? null : { k, vast: true });
      const stoor = ANDERE(L.klus).map(x => KLUSSEN[x].stappen[L.weg]);
      cur.lade = mix([K.stappen[L.weg]].concat(stoor));
    }
    if (L.t === 'groot') {
      cur.grootWoord = K.naam.toLowerCase();
      cur.vakken = [{ k: K.stappen[0], vast: true }, { groot: true }, { k: K.stappen[3], vast: true }];
      const stoor = ANDERE(L.klus).map(x => KLUSSEN[x].stappen[2]);
      cur.lade = mix([K.stappen[1], K.stappen[2]].concat(stoor));
    }
    S.zeg(SOORT[L.t].uitleg);
    tekenAlles();
  }
});
