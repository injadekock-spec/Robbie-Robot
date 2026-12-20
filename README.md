# Robbie Robot · leerapps

Leerapps voor het basisonderwijs met Robbie Robot als gids. Elke app staat in een eigen map en wordt via GitHub Pages online gezet.

| App | Map | Voor wie |
|---|---|---|
| Robbie in Robotland | [`robotland/`](robotland/) | 2de kleuterklas – 6de leerjaar |
| Robbie's Raketrace (maaltafels) | [`maaltafels/`](maaltafels/) | vanaf het 2de leerjaar |
| Robbie's pixeltekenaar | [`pixeltekenaar/`](pixeltekenaar/) | 1ste en 2de leerjaar |
| Robbie's kralenketting (K1: patronen, met ingesproken stem) | [`kralenketting/`](kralenketting/) | 2de en 3de kleuterklas |
| Robbie's Schaakkasteel | [`schaken/`](schaken/) | sterke denkers vanaf 7 jaar |
| Robbie's Denkdoos | [`denkdoos/`](denkdoos/) | sterke denkers, 1ste tot 3de leerjaar (3 niveaus) |
| Operatie Denkwerk | [`agentschap/`](agentschap/) | 5de en 6de leerjaar (niveaus Agent en Elite) |
| Stiltebatterij | [`stiltebatterij/`](stiltebatterij/) | leerkracht, 5de en 6de leerjaar |
| De Grote Pakjesnacht (Sinterklaas, maal- en deeltafels) | [`pakjesnacht/`](pakjesnacht/) | 2de – 6de leerjaar, ook als klasrace op het digibord |
| De Wiskundefabriek (breuken: gelijknamig maken, uit te breiden) | [`wiskunde/`](wiskunde/) | 5de en 6de leerjaar, met live overzicht voor de juf |
| De lichtjesfabriek (kerst: patronen en herhaling) | [`lichtjesfabriek/`](lichtjesfabriek/) | 2de leerjaar |
| De cadeaumachine (kerst: als-dan-anders) | [`cadeaumachine/`](cadeaumachine/) | 2de leerjaar |
| Robbie's Kerstwerkplaats (de drie kerstspellen in één app) | [`kerst/`](kerst/) | 3de leerjaar (met `?klas=2`: 2de leerjaar) |
| Robbie's Kerstrit (kerst: algoritmes, debuggen, herhaling) | [`kerstrit/`](kerstrit/) | 3de leerjaar |
| Grinch.exe (kerstescaperoom: Kerst-IT-dienst, 2 niveaus, live digibord) | [`grinch/`](grinch/) | 5de leerjaar (ook 6de) |

De lichtjesfabriek en de cadeaumachine hebben ook een moeilijkere versie voor het 3de leerjaar: zet `?niveau=3` achter de link (bv. `…/lichtjesfabriek/?niveau=3`). Die versie bewaart haar voortgang apart.

Robbie's Kerstwerkplaats (`kerst/`) kent nog twee extra's: `spel=lichtjesfabriek,cadeaumachine` toont alleen die spellen, en `beurt=15` geeft elk kind één computerbeurt van 15 minuten. Na de beurt zegt de pagina dat de beurt om is; met *Volgende elfje* begint het volgende kind met een lege voortgang (handig op gedeelde chromebooks). De korte link `kerstles/` opent de versie voor de kersthoekenwerkles van het 2de leerjaar: `kerst/?klas=2&beurt=15&spel=lichtjesfabriek,cadeaumachine`.

## Online zetten (GitHub Pages)

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch** → Branch: **main**, map **/ (root)** → Save.
Na een minuutje staat alles op `https://injadekock-spec.github.io/Robbie-Robot/`.

## Robbie in Robotland instellen

1. Voer [`robotland/supabase-robotland.sql`](robotland/supabase-robotland.sql) uit in de SQL Editor van je Supabase-project (pas onderaan je e-mailadres aan).
2. Vul bovenaan [`robotland/index.html`](robotland/index.html) bij `ROBBIE_CONFIG` de **Project URL** en de **anon / publishable key** in. Nooit de service_role- of secret key: deze map is openbaar.
3. Open de app, tik op het slotje, meld je aan en maak je klassen aan.
4. Met **kopieer link** bij een klas krijg je een link zoals `…/robotland/?klas=ABC123`. Zet die in Google Sites via *Invoegen → Insluiten → Via URL*. Toestellen die via die pagina spelen, zijn meteen aan de juiste klas gekoppeld.

Namen en sterren van leerlingen staan alleen in Supabase, nooit in deze map.

## Robbie's Raketrace (maaltafels) instellen

De maaltafel-app gebruikt **hetzelfde Supabase-project, dezelfde klassen, klascodes en leerlingen** als Robbie in Robotland. Stel dus eerst Robotland in en maak daar je klas en leerlingen aan (slotje → Klassen).

1. Voer [`maaltafels/supabase-maaltafels.sql`](maaltafels/supabase-maaltafels.sql) uit in de SQL Editor (na het Robotland-script).
2. Bovenaan [`maaltafels/index.html`](maaltafels/index.html) staan bij `MAALTAFEL_CONFIG` de **Project URL** en de **anon / publishable key**. Laat je ze leeg, dan blijft de voortgang alleen op het toestel zelf.
3. Geef de kinderen de link `…/maaltafels/?klas=ABC123` (met je eigen klascode), of laat hen de klascode zelf intikken.
4. Een kind kiest zijn naam en de eerste keer een **geheime code van 3 prentjes**. Met klascode + naam + prentjescode staat de voortgang daarna op elk toestel klaar.
5. Code vergeten? In de app: *Overzicht voor de juf* → aanmelden met je leerkracht-account → **🔑 wissen**. Het kind kiest dan een nieuwe code; de voortgang blijft.
6. **Tafels klaarzetten:** in *Overzicht voor de juf* kies je per tafel (maal en deel apart) 🔒 op slot, 🎯 nieuw of ✅ gekend, voor de hele klas of voor één kind. Een kind met 🎯 nieuwe tafels oefent enkel die, tot het voor elk ervan het diploma van Bugbot heeft; daarna mengt het vrij met alle ✅ gekende tafels. Zonder instelling mag alles.
7. **Thema's:** de app wisselt vanzelf van thema volgens de kalender (🚀 ruimte sep–nov · 🎄 kerst 1 dec–6 jan · ⛄ winter tot 14 feb · 🎭 carnaval tot 10 mrt · 🐣 lente en Pasen tot 15 mei · ☀️ bijna vakantie tot eind juni). Elk thema heeft een eigen oefenvorm en een eigen bonusspel. In *Overzicht voor de juf* kan je een ander thema kiezen en elk spel aan- of uitzetten. Een thema bekijken zonder iets te veranderen: zet `&thema=winter` (of `kerst`, `carnaval`, `lente`, `zomer`, `ruimte`) achter de link.
8. **Dagopdracht en groeidiertje:** elke dag staat er een mix van 20 sommen uit alle tafels die het kind kent (✅ gekend of 🎓 diploma), ook terwijl het nieuwe tafels leert. Elk juist antwoord is voer voor een diertje dat uit een ei komt en groeit; de dagopdracht geeft +40, een diploma +50. Volgroeide diertjes gaan naar de dierentuin en er komt een nieuw ei. Beide kan je uitzetten in het portaal.

Leerlingen kunnen de databank nooit rechtstreeks lezen: alleen hun eigen voortgang, via klascode + prentjescode. De prentjescode zelf wordt niet bewaard, alleen een hash.

## Robbie's Schaakkasteel (schaken) instellen

De schaakapp gebruikt **hetzelfde Supabase-project, dezelfde klassen, klascodes, leerlingen en hetzelfde leerkrachtaccount** als Robotland en Raketrace.

1. De databank is al klaar: [`schaken/supabase-schaken.sql`](schaken/supabase-schaken.sql) werd uitgevoerd. Alleen bij een nieuw Supabase-project voer je het opnieuw uit, na het maaltafel-script.
2. Geef het kind de link `…/schaken/?klas=ABC123` (met je eigen klascode), of laat het de klascode zelf intikken. Daarna kiest het zijn naam en een **eigen prentjescode** voor de schaakapp.
3. Zonder klascode kan je ook "Oefenen op dit toestel": dan blijft de voortgang alleen op dat toestel.
4. Leerkrachtpaneel: op het startscherm *Voor de juf of meester* → aanmelden → tik op je klas (je klassen verschijnen vanzelf). Daar zie je per leerling de werelden, sterren, reflecties, puzzels en partijen, en stel je in:
   - voorlezen standaard aan of uit,
   - het maximum aantal partijen per dag in de speelzaal (standaard 2),
   - hoeveel opdrachten of puzzels een kind die dag moet maken per partij (standaard 3),
   - tot welke wereld de app open staat (zo werkt de leerling niet vooruit op de les),
   - werelden openen zonder eerst de eindbaas te verslaan,
   - prentjescode wissen of voortgang wissen.

De werelden volgen de volgorde van *Het Verhaal van Koning Schaak*: bord, koning, pion, loper, paard, toren, dame, en daarna waarde, schaak en mat.

De app is één bestand (`schaken/index.html`) zonder externe bibliotheken; alleen de lettertypes komen van Google Fonts.

## Stiltebatterij

Een hulpmiddel voor de leerkracht op het digibord: bij zelfstandig werken meet de microfoon het geluidsniveau en laadt een batterij op zolang het stil is. Haalt de groep het doel, dan verdient ze een spelletje van 5 minuten.

- Open `…/stiltebatterij/` in Chrome en geef toestemming voor de microfoon. Er wordt niets opgenomen: de pagina meet alleen hoe luid het is, op het toestel zelf.
- Groepen, leerlingennamen, instellingen en de lesgeschiedenis blijven in de browser van dat toestel (localStorage). Niets gaat naar Supabase of naar deze map.
- Bediening via smartphone: koppel je gsm met de QR-code (Lerarenpaneel → Smartphone koppelen). De gsm opent `stiltebatterij/afstand.html` en praat met het digibord via Supabase Realtime Broadcast (geen tabellen, er wordt niets opgeslagen; de leerlingennamen gaan wel even over die verbinding). `supabase.js` (supabase-js 2.119.0) en `qrcode.js` (qrcode-generator 1.4.4, MIT) staan in de map zelf.
- Voor de rest geen Supabase nodig. Zonder microfoon kan je alles uitproberen met *Uitproberen zonder microfoon*.

## De Wiskundefabriek (wiskunde) instellen

Gebruikt **hetzelfde Supabase-project, dezelfde klassen, klascodes, leerlingen en hetzelfde leerkrachtaccount** als de andere apps.

1. De databank is klaar: [`wiskunde/supabase-wiskunde.sql`](wiskunde/supabase-wiskunde.sql) werd uitgevoerd. Alleen bij een nieuw Supabase-project voer je het opnieuw uit, na het Robotland-script.
2. Geef de kinderen de link `…/wiskunde/?klas=ABC123` (met je eigen klascode). Ze tikken gewoon hun naam aan: er is geen geheime code.
3. **Voor de juf** (onderaan het startscherm) → aanmelden. Je ziet live, om de 5 seconden bijgewerkt:
   - per leerling waar hij zit, welke fouten hij maakt (per soort) en wie vastzit (3 fouten op dezelfde opgave of langer dan 5 minuten bezig),
   - bovenaan welke fouten het meest voorkomen; klik op een fout om alleen die leerlingen te zien.
4. **Route per leerling:** *Met hulp* (7 oefenopgaven, de eerste 3 met hulp in 3 stappen) of *Snel* (eerst de toon-het-me-toets: 3 opgaven zonder hulp en zonder fouten; lukt die, dan gaat de uitdaging open; bij één fout gaat het kind oefenen met hulp).
5. De uitdaging gaat ook vanzelf open voor wie bij het oefenen 5 van de 7 in één keer juist heeft. Je kan ze ook zelf openzetten, per leerling of voor de hele klas.
6. **Uitleg voor het digibord** staat op het startscherm en in het overzicht.

Een nieuw onderdeel toevoegen: in `wiskunde/index.html` een regel bij `MODULES` met eigen oefeningen. Per onderdeel komt er in de databank een eigen rij per leerling (kolom `onderdeel`), dus voortgang en fouten blijven per onderdeel apart.

## De lichtjesfabriek en De cadeaumachine (kerst)

Twee apps voor de computerhoek van het kersthoekenwerk in het 2de leerjaar. Geen Supabase en geen klascode: de voortgang (sterren per niveau) blijft in de browser van het toestel. Onderaan de kaart staat "opnieuw beginnen" om de voortgang op dat toestel te wissen. De 🔊-knop leest de opdracht voor met de Nederlandse stem van de chromebook.

- `…/lichtjesfabriek/`: 16 niveaus in 6 delen (slinger afmaken, fout zoeken, code volgen, code kort maken, code verbeteren, eigen slinger).
- `…/cadeaumachine/`: 13 niveaus in 5 delen (sorteer zelf, stel de machine in, raad de geheime regel, uitdaging met EN, jouw geheime regel met z'n tweeën). Dit is de kerstversie van de geplande app A7 De als-dan-machine.

## Operatie Denkwerk (map agentschap) instellen

Puzzel- en strategie-app voor de derde graad, zonder Robbie. Leerlingen zijn geheim agent: detectivedossiers in de stijl van Murdle, 8 soorten logische puzzels en 5 duels tegen NEXUS, telkens op niveau Agent (instap) en Elite (pittig), met XP, rangen, een weekmissie en een klassement.

Zelfde Supabase-project, klassen, klascodes en leerkrachtaccount als de andere apps. De databank is klaar ([`agentschap/supabase-agentschap.sql`](agentschap/supabase-agentschap.sql) werd uitgevoerd op 12/12/2026).

- Maak in Robotland een klas aan met de leerlingen van het 5de en 6de leerjaar samen. Klaslink: `…/agentschap/?klas=ABC123`.
- Een leerling kiest zijn naam, een prentjescode en een **agentnaam**. In het klassement staan alleen agentnamen, nooit echte namen. Het klassement telt de XP van de lopende week (vanaf maandag).
- Zonder klascode kan je ook "Oefenen op dit toestel": de voortgang blijft dan op dat toestel en er is geen klassement.
- Lerarenpaneel (*Voor de leerkracht*): tijdsslot per speelbeurt (10, 15, 20, 30 of 45 minuten, of geen tijdsslot) met een waarschuwing 5 minuten voor het einde, pauze erna, startniveau, klassement aan of uit, een nieuwe speelbeurt toelaten, en per leerling XP, dossiers, missies, duels en speeltijd.
- Alle puzzels zijn vooraf gegenereerd en gecontroleerd op precies één oplossing (`gen/` in de bronmap).
- **Papieren maanddossiers**: per maand een Agent-bundel en een Elite-bundel op A4 (detectivedossier, binaire code, kluiskraker, sudoku, rekenkooien, geheim beeld en bruggen bouwen). Elke opdracht levert een code op die leerlingen invoeren bij *Papieren dossiers* voor XP. De PDF staat in [`agentschap/papier/`](agentschap/papier/) en is ook te openen vanuit het lerarenpaneel. Het oplossingenblad staat bewust niet online.

## Robbie's Denkdoos (denkdoos) instellen

Zelfde Supabase-project, klassen, klascodes en leerkrachtaccount als de andere apps. De databank is klaar ([`denkdoos/supabase-denkdoos.sql`](denkdoos/supabase-denkdoos.sql) werd uitgevoerd).

- Klaslink: `…/denkdoos/?klas=ABC123`. Elke leerling kiest een eigen prentjescode voor de Denkdoos.
- Niveau 1 (1ste leerjaar, met voorlezen), niveau 2 (2de leerjaar) en niveau 3 (extra pittig). Alles staat open; de leerling kiest bovenaan het niveau.
- Tijdslot: standaard 20 minuten, na 15 minuten een seintje, daarna 1 uur pauze.
- Leerkrachtpaneel (*Voor de juf of meester*): voortgang, hints, meesterproeven, reflecties en speeltijd per leerling; instellen van startniveau, speeltijd (10, 15 of 20 min) en pauze, of meteen een nieuwe speelbeurt toelaten.

## Grinch.exe (kerstescaperoom) instellen

Een escaperoom van ± 40 minuten voor het 5de leerjaar: een virus van de Grinch heeft de Noordpool gesaboteerd en de leerlingen herstellen als Kerst-IT-dienst vier systemen (wachtwoord en tweestapsverificatie, phishing, datapakketjes met binaire code, een slee-code debuggen) en wissen het virus in een terminal. Twee niveaus: Junior (gewoon) en Expert (uitdagend). Er worden geen namen gebruikt: teams krijgen een fantasienaam.

1. De databank: voer [`grinch/supabase-grinch.sql`](grinch/supabase-grinch.sql) uit in de SQL Editor (eenmalig). Zonder databank werkt de app ook, alleen het digibord niet.
2. Digibord: open `…/grinch/digibord.html`. Je krijgt een spelcode; onderaan staat de link voor de leerlingen (`…/grinch/?spel=CODE`). Ingedrukt houden op **nieuw spel** geeft een nieuwe code.
3. Printmateriaal (leerkrachtfiche met oplossingen, affiche, papieren gsm, pakketjes, decodeerkaarten, handleiding, werkbonnen): open `…/grinch/print.html` en druk af.

## Het slaapdraakje

De Stiltebatterij voor jonge kinderen (2de leerjaar), in `slaapdraakje/`. Zolang de klas stil werkt, slaapt het draakje en vult zijn sterrenpot zich; bij lawaai wordt het onrustig en schrikt het wakker, en vallen er sterren uit de pot. Haalt de groep het vlaggetje in de pot, dan komt er een sticker in het stickerboek van de groep.

- Zelfde meter, ijking, eindsignaal en gsm-bediening als de Stiltebatterij. De gsm opent `slaapdraakje/afstand.html` (kanaal `draak-<code>`); de bibliotheken komen uit `stiltebatterij/`.
- Beloningsspelletjes na een verdiende sticker (ook te proberen via *Spelletjes uitproberen*): *Waar is het draakje?* (balletje-balletje met rotsen), *Bevriesdans* (eigen melodie; de microfoon controleert of het stil is bij het bevriezen) en *Wat is er weg?* (kerstboom-geheugenspel, in teams). Kerst-teamspellen: *Sneeuwbalgooien* (één kind tikt op het juiste moment om de sneeuwman te raken), *Arrenslee-race* (hoeveel cadeautjes flitsten er voorbij?) en *Wat zit er in het pakje?* (raden terwijl het pakje openvalt). Teams Rendieren en Sneeuwmannen met een gedeeld scorebord; het bord duidt telkens aan wie aan de beurt is. Bij raadspelletjes toont het bord eerst het antwoord en duidt de leerkracht daarna Goed of Fout aan; de gsm toont het antwoord al vooraf.
- Elk kind krijgt een eigen prentje (emoji) met kansen (hartjes); groepen, prentjes en stickers blijven in de browser van het toestel (localStorage).
