/* ===========================================================
   Robbie-basis · gedeeld skelet voor de oefenapps lagere school
   Uit De cadeaumachine gehaald. Zie LEESMIJ.md voor het gebruik.

   Wat hierin zit en dus niet per app opnieuw moet:
   startscherm · kaart met niveaus en sterren · niveauscherm ·
   voortgang per chromebook · geluid · voorleesknop · winscherm ·
   knop naar de kaart · opnieuw beginnen.
   =========================================================== */
const Robbie = (function () {
  const $ = (id) => document.getElementById(id);
  const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const kies = (a) => a[Math.floor(Math.random() * a.length)];

  let cfg = null, prog = { done: {} }, S = null, geluidAan = true, AC = null, stem = null;

  /* ---------------- geluid ---------------- */
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
  function toon(f, d, t = 0, type = 'sine', v = .18) {
    const a = ac(); if (!a || !geluidAan) return;
    try {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, a.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.001, a.currentTime + t + d);
      o.connect(g); g.connect(a.destination);
      o.start(a.currentTime + t); o.stop(a.currentTime + t + d + .05);
    } catch (e) { }
  }
  const geluid = {
    ok() { toon(784, .12, 0, 'triangle', .14); toon(1047, .16, .09, 'triangle', .14); },
    fout() { toon(180, .25, 0, 'square', .08); toon(150, .3, .18, 'square', .08); },
    beweeg() { toon(330, .25, 0, 'sawtooth', .05); },
    fanfare() { [659, 784, 880, 1047, 1319].forEach((f, i) => toon(f, .22, i * .13, 'triangle', .16)); }
  };

  /* ---------------- voorlezen ---------------- */
  function kiesStem() {
    try {
      const v = speechSynthesis.getVoices();
      stem = v.find(x => /^nl-BE/i.test(x.lang)) || v.find(x => /^nl/i.test(x.lang)) || null;
    } catch (e) { }
  }
  try { kiesStem(); speechSynthesis.onvoiceschanged = kiesStem; } catch (e) { }
  function spreek(t) {
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      u.lang = stem ? stem.lang : 'nl-BE'; if (stem) u.voice = stem; u.rate = .92;
      speechSynthesis.speak(u);
    } catch (e) { }
  }

  /* ---------------- Robbie ---------------- */
  function svgRobbie() {
    return `<svg viewBox="0 0 120 140" aria-label="Robbie">
 <rect x="12" y="62" width="10" height="22" rx="4" fill="#3d5a80"/><rect x="98" y="62" width="10" height="22" rx="4" fill="#3d5a80"/>
 <rect x="20" y="42" width="80" height="62" rx="18" fill="#9fc5e8" stroke="#3d5a80" stroke-width="3"/>
 <circle cx="45" cy="70" r="10" fill="#fff"/><circle cx="46" cy="71" r="5.5" fill="#1d3557"/>
 <circle cx="75" cy="70" r="10" fill="#fff"/><circle cx="76" cy="71" r="5.5" fill="#1d3557"/>
 <path d="M44 88 Q60 99 76 88" stroke="#1d3557" stroke-width="4" fill="none" stroke-linecap="round"/>
 <rect x="20" y="34" width="80" height="13" rx="6.5" fill="#fff"/>
 <rect x="52" y="14" width="16" height="22" rx="7" fill="#3d5a80"/><circle cx="60" cy="12" r="8" fill="#e53935"/>
 <rect x="34" y="106" width="52" height="30" rx="10" fill="#9fc5e8" stroke="#3d5a80" stroke-width="3"/>
 <circle cx="50" cy="121" r="5" fill="#e53935"/><circle cx="70" cy="121" r="5" fill="#43a047"/>
</svg>`;
  }
  /* mascotte: true = getekend, een pad = één prent,
     of een object met gewoon/blij/oeps/denkt = Robbie wisselt van gezicht */
  function mascotteHtml() {
    if (!cfg.mascotte) return '';
    if (typeof cfg.mascotte === 'string') return `<img class="robimg" src="${cfg.mascotte}" alt="Robbie">`;
    if (typeof cfg.mascotte === 'object') return `<img class="robimg" src="${cfg.mascotte.gewoon}" alt="Robbie">`;
    return svgRobbie();
  }
  function gezicht(naam) {
    if (!cfg || typeof cfg.mascotte !== 'object' || !cfg.mascotte[naam]) return;
    document.querySelectorAll('.rob .robimg').forEach(i => { i.src = cfg.mascotte[naam]; });
  }

  /* ---------------- voortgang ---------------- */
  function laad() {
    try { const s = localStorage.getItem(cfg.sleutel); if (s) prog = JSON.parse(s) || prog; } catch (e) { }
    if (!prog || !prog.done) prog = { done: {} };
  }
  function bewaar() { try { localStorage.setItem(cfg.sleutel, JSON.stringify(prog)); } catch (e) { } }
  function telSterren() { return Object.values(prog.done).reduce((a, b) => a + b, 0); }

  /* ---------------- schermen ---------------- */
  function schil() {
    document.body.innerHTML = `
<canvas id="achtergrond"></canvas>
<header>
  <button class="hbtn" id="huisBtn" title="Naar de kaart">&#127968;</button>
  <h1>${cfg.titel}</h1>
  <span class="sterren" id="sterTeller">&#9733; 0</span>
  <button class="hbtn" id="geluidBtn" title="Geluid aan of uit">&#128276;</button>
</header>
<main>
  <section id="start" class="scherm aan">
    <div class="paneel held">
      <div class="pronk" id="pronk"></div>
      <h2>${cfg.titel}</h2>
      <div class="robbie"><div class="rob"></div>
        <div class="ballon"><span class="txt" id="startZeg">${cfg.intro || ''}</span>
        ${cfg.spraak === false ? '' : '<button class="lees" data-voor="startZeg">&#128266;</button>'}</div></div>
      <button class="knop ga groot" id="startBtn">Start &#9654;</button>
    </div>
  </section>

  <section id="kaart" class="scherm">
    <div class="paneel">
      <div class="robbie" style="margin-bottom:6px"><div class="rob"></div>
        <div class="ballon"><span class="txt" id="kaartZeg"></span>
        ${cfg.spraak === false ? '' : '<button class="lees" data-voor="kaartZeg">&#128266;</button>'}</div></div>
      <div id="delen"></div>
      <div class="opnieuw"><button id="wisBtn">opnieuw beginnen</button></div>
    </div>
  </section>

  <section id="niveau" class="scherm">
    <div class="paneel">
      <div class="nivtop"><span class="tag" id="nivTag"></span><span class="nm" id="nivNaam"></span></div>
      <div class="spel">
        <div class="zij">
          <div class="robbie"><div class="rob"></div>
            <div class="ballon"><span class="txt" id="zeg"></span>
            ${cfg.spraak === false ? '' : '<button class="lees" data-voor="zeg">&#128266;</button>'}</div></div>
          <div id="zijvak"></div>
        </div>
        <div>
          <div id="bord"></div>
          <div class="knoppenrij" id="knoppen"></div>
          <div id="bakvak"></div>
        </div>
      </div>
    </div>
  </section>
</main>
<div id="overlay"><div class="doos">
  <div class="grootster" id="ovSter">&#9733;</div>
  <h3 id="ovTitel"></h3>
  <p id="ovTekst"></p>
  <div class="row" id="ovKnoppen"></div>
</div></div>`;
    if (!cfg.mascotte) document.body.classList.add('geen-mascotte');
    document.querySelectorAll('.rob').forEach(r => r.innerHTML = mascotteHtml());
    document.querySelectorAll('.lees').forEach(b => b.onclick = () => {
      let t = $(b.dataset.voor).textContent;
      if (b.dataset.voor === 'zeg' && S && S.extraVoorlezen) t += ' ' + S.extraVoorlezen;
      spreek(t);
    });
    $('geluidBtn').onclick = () => { geluidAan = !geluidAan; $('geluidBtn').textContent = geluidAan ? '\u{1F514}' : '\u{1F515}'; };
    $('startBtn').onclick = () => { ac(); toonKaart(); };
    $('huisBtn').onclick = () => { $('overlay').classList.remove('aan'); toonKaart(); };
    let zeker = false;
    $('wisBtn').onclick = () => {
      if (!zeker) {
        zeker = true; $('wisBtn').textContent = 'zeker? klik nog eens';
        setTimeout(() => { zeker = false; $('wisBtn').textContent = 'opnieuw beginnen'; }, 3000);
        return;
      }
      prog = { done: {} }; bewaar(); zeker = false; $('wisBtn').textContent = 'opnieuw beginnen'; tekenKaart();
    };
  }

  function toonScherm(id) {
    document.querySelectorAll('.scherm').forEach(s => s.classList.toggle('aan', s.id === id));
    window.scrollTo(0, 0);
  }
  function vernieuwSterren() { $('sterTeller').innerHTML = '&#9733; ' + telSterren(); }

  function nivIcoon(i, klaar) {
    if (cfg.niveauIcoon) return cfg.niveauIcoon(i, klaar);
    const kl = klaar ? 'var(--goud)' : '#e6ebf0';
    return `<svg viewBox="-34 -34 68 68"><circle r="29" fill="${kl}" stroke="rgba(0,0,0,.18)" stroke-width="3"/></svg>`;
  }

  function tekenKaart() {
    const volgende = cfg.niveaus.findIndex((L, i) => !prog.done[i]);
    let h = '';
    cfg.delen.forEach(D => {
      h += `<div class="deel"><div class="lab"><span class="ic">${D.ic || ''}</span>${D.naam}</div><div class="nivs">`;
      D.nivs.forEach(i => {
        const d = prog.done[i];
        h += `<button class="nivb${i === volgende ? ' straks' : ''}" data-i="${i}">${nivIcoon(i, d)}
          <span class="n">${i + 1}</span><span class="st">${d === 2 ? '★★' : d ? '★' : '&nbsp;'}</span></button>`;
      });
      h += '</div></div>';
    });
    $('delen').innerHTML = h;
    $('delen').querySelectorAll('.nivb').forEach(b => b.onclick = () => startNiveau(+b.dataset.i));
    const t = cfg.kaartTekst || {};
    $('kaartZeg').textContent = volgende < 0
      ? (t.klaar || 'Alles is gelukt! Probeer gerust een niveau opnieuw om twee sterren te halen.')
      : volgende === 0
        ? (t.begin || 'Kies niveau 1 om te beginnen. Dat is het bolletje dat knippert.')
        : (t.verder || 'Goed bezig! Het bolletje dat knippert, is je volgende opdracht.');
    vernieuwSterren();
  }
  function toonKaart() { tekenKaart(); toonScherm('kaart'); }

  /* ---------------- niveau ---------------- */
  function startNiveau(i) {
    const L = cfg.niveaus[i] || {};
    $('nivTag').textContent = 'Niveau ' + (i + 1);
    $('nivNaam').textContent = L.naam || '';
    $('zijvak').innerHTML = ''; $('bord').innerHTML = ''; $('knoppen').innerHTML = ''; $('bakvak').innerHTML = '';

    S = {
      i, niveau: L, bezig: false, gewonnen: false, fouten: 0, extraVoorlezen: '',
      zeg(t) { $('zeg').textContent = t; },
      zij(h) { $('zijvak').innerHTML = h; },
      bord(h) { $('bord').innerHTML = h; },
      knoppen(h) { $('knoppen').innerHTML = h; },
      bak(h) { $('bakvak').innerHTML = h; },
      klik(sel, fn) { document.querySelectorAll(sel).forEach(e => e.onclick = () => fn(e)); },
      goed(t) { geluid.ok(); gezicht('blij'); if (t) S.zeg(t); },
      mis(t) { geluid.fout(); gezicht('oeps'); S.fouten++; if (t) S.zeg(t); },
      gezicht,
      lees() { spreek($('zeg').textContent + (S.extraVoorlezen ? ' ' + S.extraVoorlezen : '')); },
      opnieuw() { startNiveau(S.i); },
      naarKaart() { toonKaart(); },
      win(sterren, tekst) { win(sterren, tekst); },
      mix, kies
    };
    gezicht('gewoon');
    toonScherm('niveau');
    cfg.bouw(S);
  }

  function win(sterren, tekst) {
    S.gewonnen = true;
    const oud = prog.done[S.i] || 0;
    prog.done[S.i] = Math.max(oud, sterren); bewaar(); vernieuwSterren();
    gezicht('blij'); geluid.fanfare();
    setTimeout(() => {
      $('ovSter').innerHTML = (cfg.winPrent ? `<img src="${cfg.winPrent}" alt="" style="max-height:150px;display:block;margin:0 auto 6px">` : '')
        + (sterren === 2 ? '★★' : '★');
      $('ovTitel').textContent = (cfg.wintitel || 'Gelukt!');
      $('ovTekst').textContent = tekst || '';
      const nx = S.i + 1 < cfg.niveaus.length ? S.i + 1 : null;
      let b = '';
      if (nx !== null) b += `<button class="knop ga" id="ovVolg">Volgende &#9654;</button>`;
      b += `<button class="knop effen" id="ovNog">Nog een keer</button>`;
      b += `<button class="knop effen" id="ovKaart">&#127968; Kaart</button>`;
      $('ovKnoppen').innerHTML = b;
      if ($('ovVolg')) $('ovVolg').onclick = () => { $('overlay').classList.remove('aan'); startNiveau(nx); };
      $('ovNog').onclick = () => { $('overlay').classList.remove('aan'); startNiveau(S.i); };
      $('ovKaart').onclick = () => { $('overlay').classList.remove('aan'); toonKaart(); };
      $('overlay').classList.add('aan');
    }, 800);
  }

  /* ---------------- sfeer op de achtergrond (optioneel) ---------------- */
  function vlokken(aantal, kleur) {
    const cv = $('achtergrond'); if (!cv) return;
    const x = cv.getContext('2d'); let f = [];
    const rs = () => { cv.width = innerWidth; cv.height = innerHeight; }; rs();
    addEventListener('resize', rs);
    for (let i = 0; i < aantal; i++) f.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, s: .3 + Math.random() * .8, d: Math.random() * 6 });
    (function stap() {
      x.clearRect(0, 0, cv.width, cv.height); x.fillStyle = kleur || 'rgba(255,255,255,.55)';
      f.forEach(p => {
        p.y += p.s; p.d += .01; p.x += Math.sin(p.d) * .4;
        if (p.y > cv.height) { p.y = -5; p.x = Math.random() * cv.width; }
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
      });
      requestAnimationFrame(stap);
    })();
  }

  /* ---------------- starten ---------------- */
  function app(instellingen) {
    cfg = instellingen;
    document.title = cfg.titel;
    laad(); schil(); vernieuwSterren();
    if (cfg.pronk) $('pronk').innerHTML = cfg.pronk;
    if (cfg.sfeer) vlokken(cfg.sfeer.aantal || 50, cfg.sfeer.kleur);
    if (cfg.klaar) cfg.klaar();
  }

  return { app, svgRobbie, gezicht, geluid, spreek, mix, kies, vlokken, $ };
})();
