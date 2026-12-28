# Livskraft — treningsappen (Liv)

Statisk PWA i samme repo som Familieteamet. Egen dør: `livskraft/?k=<familiekode>&p=thor` eller `&p=anniken`.

- `index.html` — appen (ingen byggesteg). Logg lagres lokalt og speiles til Firebase under `fam/<kode>/okt/<person>/…` — samme database og samme regler som Familieteamet, ingen ny konfigurasjon.
- `data/program.json` — programmet (agentstyrt: Liv oppdaterer). Fasit: programkortet «Sprek til 100» v3 i Dale Livsstil & PT + liv-treningsspesifikasjon.md v1.2.
- `sw.js`, `manifest.webmanifest`, `icon-*.png` — «Legg til på Hjem-skjerm», virker uten dekning etter første åpning.

Anniken har ingen program i data — det lages sammen med henne. Loggen hennes (søvn, skritt, vekt) virker allerede.


v1.2 (13.9.2026, Liv-skill v2): sesong, ukemodus (vanlig/minimum/syk), kort økt, tilbakefallsprotokoll (2 på rad / 21+ dager → 70 %), affekt-spørsmål, milepæler, «økter siste 4 uker», Annikens minimumsnivå + midjemål. SW rydder bare lk-*-cacher; manifest uten start_url; localStorage-nøkler lk-*.

v1.3 (14.9.2026): middagsklokka over startknappen på gym-dager — «Spiste nå» eller klokkeslett, appen regner klar-tid (middag + 60 min) og minutter igjen, oppdateres hvert halvminutt uten reload. Lagres som `dag/<dato>.middag`, blir med i «Kopier loggen». Vises ikke på ikke-gym-dager, ikke når økta er gjort, ikke hos Anniken. SW-cache `lk-v3`.

v1.4 (14.9.2026, to feil funnet under Thors egen økt): **(1) Familiekode** kan nå skrives inn i Mer → Lagring — før dette kunne koden bare komme fra `?k=` i lenken, og mistet enheten den, var det ingen vei tilbake. Pillen øverst blir rød og er en snarvei til feltet. Alt som er logget uten kode ligger i kø (`lk-pending-<person>`) og sendes opp i det koden settes — ingenting går tapt. Koden lagres bare i localStorage, aldri i repoet. **(2) Pausetimeren** regnes nå fra absolutt sluttid i stedet for en teller som iOS fryser når appen går i bakgrunnen; `visibilitychange`/`pageshow`/`focus` henter alt fra klokka igjen, og en pause som gikk ut mens du var borte viser «Kjør · ute for m:ss siden» i stedet for å stå frosset. Wake lock tas på nytt når appen kommer i forgrunnen. Lyd/vibrasjon kan ikke spilles fra bakgrunnen på iOS — varselet kommer når skjermen er på igjen. SW-cache `lk-v4`.

v1.5 (14.9.2026, bestilt av Thor etter A-økta): **(1) «Hva vi prøver å få til»** øverst i A og B, fra `hensikt` i program.json — målet med økta alltid synlig, resten (sesong, måling, hvor mange uker og økter som kreves, hvorfor vektene er tak) bak én tapp, pluss regelen «reps stopper, vekta går opp». Overskriften teller ekte: «A-økt n av ~18 i sesongen · ryggtrappa trinn x av 4». **(2) Påbegynt økt overlever reload** — `lk-aktiv-<person>` lagres ved hver endring og hentes ved oppstart hvis datoen stemmer; felter oppdaterer AKTIV på `oninput`, ikke bare `onchange`, så et tall ikke går tapt om appen lukkes før feltet forlates. **(3) Uhakede sett stoppes** — «Avslutt» varsler én gang og navngir øvelsene som har tall uten hake, siden et sett uten hake ikke teller i progresjonen. Begge `confirm()`-dialogene er borte. SW-cache `lk-v5`.

v1.6 (14.9.2026): **(1) Rett en lagret økt** — i Uka, trykk på dagen → «Rett økt A/B». Økta åpnes på nytt med settene sine, øvelser som ble hoppet over kan fylles inn, og den lagres på SAMME id og dato (`endret`-stempel), aldri som en ny økt. Samme sted kan rygg, albue, søvn og skritt rettes for den dagen — også bakover i tid. **(2) Vekta faller nedover:** endres kg på et sett, følger settene under med, unntatt de som allerede er haket av. **(3) «Skritt i går» lagres på i går** — feltet spurte riktig, men skrev tallet på dagens dato, så hele skrittloggen lå én dag feil. Etiketten viser nå datoen tallet havner på. SW-cache `lk-v6`.

v1.7 (14.9.2026, Thor: lyd og vibrasjon virket ikke): AudioContext låses nå opp ved HVER berøring og hver gang appen kommer i forgrunnen (ikke bare første `pointerdown` med `{once:true}`) — iOS suspenderer konteksten hver gang appen har vært i bakgrunnen. I tillegg et `<audio>`-element med innebygd WAV som spiller parallelt, fordi HTMLAudio av og til får lov der WebAudio ikke gjør det. Varselet forsøkes nå uansett synlighet, og gjentas når appen kommer tilbake i forgrunnen. «Test lyd og vibrasjon»-knapp + statuslinje i Mer som sier om lyden er vekket og om enheten i det hele tatt støtter vibrasjon. **Ærlige grenser, skrevet i appen:** Vibrasjons-API-et finnes ikke i Safari/PWA på iPhone — vibrasjon vil aldri virke der. Lydløs-bryteren stopper all nettsidelyd på iOS. Og en app i bakgrunnen får ikke spille et varsel på riktig tidspunkt uten push-varsler fra en server — skal det varsle i lomma, må telefonens egen timer brukes. SW-cache `lk-v7`.

v1.8 (28.9.2026, Thor: «alarmen stoppet ikke, og Spotify stoppet da jeg byttet tilbake»): alarmen piper hvert sekund i **maks 10 sekunder** (`ALARM_MS`) og stopper ved første berøring, «+30» eller «Ferdig». Etterpå **slippes lydkanalen**: `<audio>` pauses, `AudioContext` suspenderes, og på iOS 17+ settes `navigator.audioSession.type` til `ambient` (i hvile — vi blander oss inn uten å stoppe musikk) og `transient` under alarmen (kort varsel som demper musikken og gir den tilbake). Det var oppvekkingen ved hver berøring/forgrunn som tok lydkanalen fra Spotify — nå skjer den i `ambient`. Kommer du tilbake mer enn 60 s etter at pausen var ute, er det ingen alarm; timeren blir stående med «ute for … siden» som i v1.4. **Bakgrunn er fortsatt en iOS-grense:** en nettside kan bare lage lyd i bakgrunnen ved å ta over lydkanalen (Playback-kategori), og da stopper musikken — det er ikke gjort. Test: `qa_lk_alarm.js` 19/19 + `qa_lk2.js` 159 grønne. SW-cache `lk-v8`.

v1.9 (29.9.2026, Thor: «du må finne en gangbar løsning for å gi alarm når appen er inaktiv i bakgrunnen»): **varsel i bakgrunnen via ntfy.** En nettside på iPhone kan verken lage lyd i bakgrunnen uten å ta lydkanalen fra musikken, eller planlegge et lokalt varsel, så løsningen er en push-melding: når pausen starter bestiller appen en *forsinket* melding hos ntfy.sh (`POST https://ntfy.sh/<emne>?delay=<sek>s&priority=5`, tekst «Pausen er over — <øvelse> sett <n>»), og ntfy-appen på telefonen viser den med lyd og vibrasjon når tida er ute — også med Spotify på og skjermen låst. Meldingen avbestilles (`DELETE /<emne>/<id>`) ved «Ferdig», ved «+30» (ny bestilles) og når appen selv ringer i forgrunnen, så det aldri kommer dobbelt. Innstilling i Mer → «Varsel i bakgrunnen»: På/Av, emne (tilfeldig `lk-…`-nøkkel laget på enheten, lagres i `innst/ntfy` — ingen familiekode, ingen navn), «Kopier emne», «Send testvarsel» (10 s), «Nytt emne». Oppsett: installer ntfy fra App Store, abonner på emnet (server ntfy.sh), slå på. Grenser: ntfy sender forsinkede meldinger hvert 10. sekund, så varselet kan komme inntil 10 s etter at pausen er ute; minste forsinkelse er 10 s; krever nett når pausen starter. Test: `qa_lk_ntfy.js` 24/24 (route-intercept av ntfy.sh) + `qa_lk_alarm.js` 19/19 + `qa_lk2.js` 159 grønne. SW-cache `lk-v9`.

v1.10 (12.10.2026, Thor: «jeg gjør ikke de målrettede øvelsene fordi jeg er usikker — legg dem til, vær ærlig på tiden, maks 50 min, bilder»): **pauseøvelsene** (bird dog, dead hang, suitcase carry, sideplanke) vises nå som egen lilla boks inni hovedøvelsen med merket «Pauseøvelse — lett», bilde (`img/*.webp`, flate illustrasjoner), «Slik gjør du den» (tre steg) og «hvorfor». Hver øvelse er merket **Hovedøvelse / Tilbehør / Avslutning**. Dosen på pauseøvelsene er satt ned (2 sett, stopp langt før utmattelse) så de ikke koster hovedsettet noe; maks måles bare på testdagen. **Ærlig tidsanslag** per økt (`estMin`): sett × arbeid + pausene dine, vises på startknappen, i økta og i Programmet (A ~37, B ~42 min med standardpausene). Albuevern fikk «slik»-steg i tekst (bilde kommer). `data/program.json` v1.6. SW-cache `lk-v10`, bildene forhåndslagres.

## v1.12 — 14.10.2026
Anniken har eget program (data/program.json → "anniken"): A tirsdag (bein, rumpe, mage), B torsdag (rygg, armer, mage), H hjemmeøkt (25 min, når gymmet ryker eller lørdag). Hovedøvelsene kan ha bilde (`bilde`). Ny månedssjekk under Fremgang (midje, energi, fornøyd 1–5) lagres i `maaned/<ÅÅÅÅ-MM>`; bilder lagres aldri i appen. Kortere standardpauser for Anniken (120/90/60 s). SW lk-v12.

## v1.13 — 16.10.2026
Styrkeøktene følger rekkefølgen A → B → A, ikke ukedagen (Thor). På dager uten A/B (8-minutteren, tur, fri) vises «Ikke fått tatt styrkeøkta denne uka?» øverst i I dag så lenge ukas gym-økter ikke er tatt (2 vanlig uke, 1 minimumsuke): neste bokstav som hovedknapp, den andre som liten knapp under. På A/B-dager ligger «Eller ta økt X i stedet» under startknappen. Gjelder Thor og Anniken. Tilbakefallsvarselet vises også i valget. SW lk-v13.

## v1.14 — 16.10.2026
Variantknappene på pauseøvelsene (dead hang ↔ håndklehang, suitcase ↔ farmer's walk) byttet tilbake på iPhone (Thor). Trykk tegner ikke lenger hele økta på nytt — bare knappene og tittelen oppdateres — valget lagres i den aktive økta med en gang, og huskes som ditt valg (`innst.varianter`, lokalt) til neste økt. `touch-action:manipulation` på alle knapper. SW lk-v14.

## v1.16 — 17.10.2026
Søndagsreserven (Thor): `thor.okter.H` i program.json, bundet til søndag med `visDag:"son"`. Vises bare på søndager der uka mangler en styrkeøkt, som et valgfritt tilbud UNDER søndagsturen — «Søndagsturen går foran» og «ingenting skal tas igjen» står i kortet. ~20 min: yogastart, bulgarsk utfall på sofaen, hoftehev mot sofaen (bird dog i pausen), push-ups på sofakanten (sideplanke i pausen), rolig yoga-avslutning. Ingen tung hengsling før mandagens økt. Teller som ukas styrkeøkt, men endrer ikke A/B-rekkefølgen. Hjemmeknappen på A/B-dager vises ikke for økter med `visDag` (Anniken uendret). Uketabellen merker «+hjemme». SW lk-v16.

## v1.17 — 17.10.2026
Reserveøkta hjemme (tidligere «søndagsreserven») er tilgjengelig torsdag–søndag (Thor): `visDag:["tor","fre","lor","son"]`, `utenGym:["son"]`. Torsdag–lørdag ligger den som en ekstra knapp i «Ikke fått tatt styrkeøkta denne uka?» under A/B-valget; søndag står den alene under turen (ingen gym-økt dagen før mandag). På tur-dagene står «<turen> går foran». Fortsatt bare når uka mangler en styrkeøkt. SW lk-v17.

## v1.18 — 17.10.2026
Én-trykks turlogg hver dag (Thor og Anniken): «Tur» og «Tur med Oscar», tomt minuttfelt = 60 min. På tur-dagene (T/S) erstatter den den gamle «Turen er gått»-raden; andre dager står den nederst i I dag under «Gikk en tur i dag?». Lagres som type T (S på søndagsturdagen) med `oscar:true` når det gjelder. Allerede logget tur vises med ✓; flere turer samme dag kan legges til. Målet er fortsatt to turer i uka — ekstra turer er bonus. SW lk-v18.

## v1.19 — 17.10.2026
Ukesrapporten (Thor): under Fremgang, nås også direkte med `#rapport` (ruller til kortet og markerer det). Tre rader 0–5 (0 = smertefri, 5 = verst): tåleddet (hallux), korsryggen, albuen — ett trykk lagrer. Lagres i `uke/<ISO-uke>` som `smerte:{taa,rygg,albue}` + `smerteTs` gjennom vanlige `lagre()`, så modus/vekt/puls i samme uke-dokument blir med (lokalt + Firebase, kø ved feil). Én rapport per uke; samme uke viser valgte tall og kan endres; «Levert ✓ lør 17.10» når den er levert. Ingen daglige spørsmål. Styrkebildet (Thor, inline SVG, ingen biblioteker): **(a)** sannsynlig styrke per øvelse med vekt — e1RM per økt = beste sett med ok og reps ≤ 15, Epley kg × (1 + reps/30); sett over 15 reps gir hult grått punkt og «≈»; sparkline siste 12 uker, tallet nå og endring i % siden første pålitelige økt; hovedøvelser først, så tilbehør; < 2 økter → «Trenger én økt til». **(b)** samlet styrkeindeks: hver øvelse / første økt (= 100), ukesvis med siste kjente verdi, snitt over øvelser med ≥ 2 økter — én linje. **(c)** kroppen 0–5: tå/rygg/albue fra ukesrapportene, pluss rygg/albue fra dagsloggen (skala 0–3) som stiplet ukesnitt i uker uten rapport; lavere er bedre. Aldri NaN eller tom SVG. `VERSJON='1.19.0'` i appen (vises under Mer → Programmet). Test: `t119.js` 31/31 (Playwright, mock-Firebase). SW lk-v19.

## v1.24 — 30.10.2026
Thor: «når jeg går tilbake til økta fra en alarm, spretter den av og til til toppen». Årsak: iOS kaster ut appen i bakgrunnen (ntfy/Spotify), og siden lastes på nytt — økta kom tilbake (v1.5), men øverst og uten pausetimer. Nå lagres hvor du sto (øvelsen øverst på skjermen + avstand) og pausetimeren (sluttid, øvelse, sett, ntfy-id) i `lk-vis-<person>` ved scroll, når appen går i bakgrunnen og ved timerendringer. Når økta hentes, rulles du tilbake til samme øvelse (gjentas noen ganger mens bildene lastes, til du selv tar i skjermen), og timeren fortsetter fra sluttida — gikk den ut mens du var borte, står den med «Kjør · ute for … siden» som før. Ligger separat fra økta, så ingenting havner i den lagrede økta; ryddes ved avslutt/avbryt. Test: Playwright 390/1180 px, gammel fil gjenskaper feilen (y=0, timer borte), ny holder posisjon og timer; utløpt pause uten alarm; ingen pageerror. `VERSJON='1.24.0'`, SW lk-v25.

## v1.28 — 4.11.2026
Thor: «sett det som en regel at jeg ikke bør over 15 reps» og «kortere A og B økter jeg kan trykke på i ukene jeg gjør prosjektarbeid — maks 4 per år, så forsvinner de». **(1) Prosjektuke** som ny ukemodus i Uka (Vanlig · Minimumsuke · Prosjektuke · Syk): kort A + kort B (ett arbeidssett per hovedløft, pauseøvelsene i pausene) og én tur. Alle A/B-knapper i I dag starter den korte versjonen den uka; «full» ligger igjen som valg. Kvoten er 4 per kalenderår (`prosjektuker.maks_per_aar` i program.json), telles fra uker med `modus:'prosjekt'`; knappen viser «n igjen» og forsvinner når kvoten er brukt, til 1. januar. **(2) Maks 15 reps** (`regler.maks_reps`): et sett over 15 gir varsel i økta, og neste forslag går opp to vektsteg (innenfor taket; på taket: stopp på toppen av spennet og ta 3 s ned). **(3) Bevegelighet:** «Dypt knebøy-hold» 45 s i 8-minutteren etter ankelmobiliseringen, og to nye sprek-tester (knebøy-dybde, stående framoverbøy). Test: `t128.js` 25/25 (Playwright 390/1180 px, ingen pageerror, ingen sideskroll; gammel fil har ikke prosjektknappen). `VERSJON='1.28.0'`, SW lk-v32, program.json v1.11.

## v1.29 — 7.11.2026
Thor: «8-minutteren er nok mer enn 8 minutter — sikre at den faktisk bare er 10». **10-minutteren** (før 8-minutteren): hamstring med håndkle og figur 4 er tatt ut (RDL dekker baksiden av låret, 90/90 dekker hofterotasjonen), så holdene er 7 min 45 s og økta ca. 10 min med overganger — 12 steg i den guidede modusen. Tillegget (FlexBar, kort fot, hake, pull-apart, glute bridge, sideplanke) er ikke lenger en del av den guidede økta; etter «Ferdig» kommer en egen knapp «Valgfritt: tillegget · ca. 4 min». Faste dager: tirsdag kveld og søndag morgen (`okter.M.dager`, `standarduke.fre` = fri). På en fast dag der planen er noe annet (søndagsturen), ligger 10-minutteren åpen med «står på planen i dag». 90/90-hintet sier nå «len deg rett fram over den fremre leggen fra hofta — rett rygg, ikke til siden». Test: Playwright 390/1180 px, søndag/tirsdag/fredag, ingen pageerror, ingen sideskroll. `VERSJON='1.29.0'`, SW lk-v33, program.json v1.12.

## v1.29.1 — 7.11.2026
Thor: «se på kosthold som penger — det må være bevegelse og stor energimengde». Proteinkortet kan ha en kort `motto`-linje øverst (data/program.json → protein.<person>.motto), over fordelingsstripen. Thors: energi som kontantstrøm — høy omsetning i balanse. SW lk-v34.

## v1.30.0 (8.11.2026, Liv/Thor)

Thor: «sittende knebøy 2–3 minutter — kan det være bra for rygg, ankler og hofte, og bør det inn i 10-minutteren?» Ja, som aktivt hold, 2 min (1–2 min daglig gir det meste; 3 gir lite ekstra). **Dypt knebøy-hold 45 s → 2 min** (`m-dyp.sek` 120, nytt hint: knærne ut, brystet opp, rolig pust ~6/min, hæler på bok ved behov, stå over ved rygg 2+). For at økta fortsatt skal være ca. 10 min er katt–ku og tåklem 45 → 30 s; holdene = 8 min 30 s. Siste «8-min»-tekster i appen byttet til «10-min» (ukestabellen og «Første fulle uke»). Bilde på holdet lagt i Firebase `livskraft/bilder/thor/m-dyp` (flat vektor, ansiktsløs, marineblå — generert med Z-Image-Turbo på Hugging Face). Test: Playwright 390/1180 px, ingen pageerror, ingen sideskroll, «2 min» synlig på M-kortet. `VERSJON='1.30.0'`, SW lk-v35, program.json v1.13.

## v1.30.1 (8.11.2026, Liv/Thor)

Thor kjente mye større strekk i hoftebøyer/sete da han la beinet langt bak i ankeldrillen. Svar: det er steg 4 som var for mildt, ikke steg 5 som skal endres. **Steg 4 = «Lang kneling – hoftebøyer m/strekk»** (bakre kne langt bak, bekkenet tippet under og setet strammet FØR hofta skyves fram — ikke svai i korsryggen), fortsatt 30 s per side. Ankeldrillen holdes stram (bakre kne under hofta, kneet over tærne). 90/90-bildet i Firebase fikk pil fra oppreist stilling og merking av fremre/bakre legg. `VERSJON='1.30.1'`, SW lk-v36, program.json v1.14.

## Bildestandard v1 og bildekøen (8.11.2026, Thor/Liv)

Thor: «bildene skal gjøre øvelsene lettere å gjennomføre — start og slutt, hvilken vei, og det ene man skal passe på; samme regel for alle øvelser, også Annikens og A/B». Standarden ligger i Firebase `livskraft/bildestandard` (to rammer ① → ②, lilla pil, én grønn markør, én cue-linje, fast figur per person, 640×640 stablet for guiden / 800×400 side om side for A/B/H, base64 webp ≤ 25 kB i `livskraft/bilder/<person>/<id>`, aldri i repoet). Køen (43 bilder: 19 som mangler, 24 i gammel stil) ligger i `livskraft/bildekoe` og tømmes av den daglige stille kjøringen «🖼️ Bildekøen» — ca. 3 bilder per dag innenfor gratis ZeroGPU-kvote på Hugging Face. Komponering: `verktoy/bilde.py` (compose + push). Første bilde etter standarden: `m-hoftebøyer`; `m-9090` fikk pil og fremre/bakre legg. Vurdert og avvist: video/GIF (kan ikke stoppes midt i settet, tung i Firebase), Canva som generator (leverer bare miniatyr lokalt), ferdige bildebanker (lisens/stilbrudd, ingen norske cues).

## v1.31.0 — 10.11.2026
Thor: «støtte for dynamisk tekst slik at den følger Apple-innstillingene — små forbedringer, ikke en tilgjengelighetsapp». All tekst er nå i `rem`, og et lite skript øverst i `<head>` leser iOS-tekststørrelsen (`font:-apple-system-body`) og setter rotstørrelsen: standardvalget gir 16 px som før, skalaen holdes i 15–20 px så oppsettet aldri sprenges. Leses på nytt når appen kommer i forgrunnen. Samme løsning i Familieteamet v1.75.0. Startknappen viste «Start økt A · A — Underkropp» — bokstaven gjentas ikke lenger. Test: Playwright 390/1180 px ved 16 og 20 px, ingen pageerror, ingen sideskroll. `VERSJON='1.31.0'`, SW lk-v38.

## v1.32.0 — 10.11.2026
Thor: «energiteksten inn i næringskortet, rydd i tekstmengde og høyder så appen er lettere å lese med ny tekststørrelse — i alle menyer og inne i øktene; bildene store nok, ikke for store». Mottoet (`protein.<person>.motto`) står nå inne i proteinkortet, ikke over det. Tettere kort, knapper, settrader og varselbokser (luft er tatt ned, ikke innhold). Lange forklaringstekster (over ~140 tegn) vises med to linjer — trykk på teksten for resten. Regelboksen i «Hva vi prøver å få til» ligger bak «Hvorfor, hvordan …». Stegene i 10-minutteren ligger bak «Se stegene (n)», sprek-testskjemaet bak «Registrer ny test». Bilder: hovedøvelse maks 150 px, pauseøvelse maks 130 px høy. Høyde I dag −27 %, Mer −34 %, A-økta −14 % (390 px). `VERSJON='1.32.0'`, SW lk-v39.

## v1.32.1 — 10.11.2026
Thor: «når jeg trykker avbryt uten å lagre kommer det et kort som skyver knappen ned, og da er det fort å trykke avslutt uten å lagre». To feil: (1) varselet sto OVER knappene og skjøv dem 77 px ned mellom to trykk; (2) «Avslutt» og «Avbryt» delte ÉN bekreftelse (`BEKREFT`), så et «Avslutt»-varsel gjorde at neste trykk på «Avbryt» slettet økta uten å spørre. Nå: varselet står under knappene, hver knapp har egen bekreftelse (`BEKREFT_LAGRE`/`BEKREFT_AVBRYT`, nullstiller hverandre), bekreftelsen vises på selve knappen («Lagre likevel — trykk igjen» / «Ja, slett økta — trykk igjen») og faller tilbake etter 8 s, og det er mer avstand mellom knappene. Test: gammel fil flytter knappene og sletter økta på avslutt→avbryt; ny holder posisjonen og spør. `VERSJON='1.32.1'`, SW lk-v40.

## v1.39.0 — 21.11.2026
Thor: «hadde jeg 3 min pause fra knebøy og tok en ny øvelse, begynte timeren for pauseøvelsen — pauseøvelsen må tas det første minuttet av pausen og resten er hvile». **(1) Hvilen er beskyttet:** hakes et sett på en annen øvelse mens hvilen mellom to sett på en øvelse fortsatt går (mer enn 10 s igjen), startes ingen ny timer — hvilen fortsetter, og timeren sier «<øvelse> ✓ — hvilen fra <øvelse> fortsetter». Etter siste sett på en øvelse starter neste øvelse ny timer som før. **(2) To faser i pausen:** timeren viser «① Pauseøvelse nå: <navn> · n s» i de første `fyllstoff.pauseSek` sekundene (bird dog 75, sideplanke 60, suitcase 50, dead hang 45, dead bug/Pallof 50), så «② Hvil nå» med ett pip. Minst 45 s ren hvile og maks halve pausen + 15 s; korte pauser (hjemmeøkta) viser bare merket som før. Tilstanden overlever reload. Pauseboksen sier «Første minuttet av pausen: … — så hvil resten». **(3)** «World's greatest stretch» (utfall med rotasjon, 5 runder per side, ~1½ min) i Thors tillegg som nr. 3. **(4)** `img/sideplanke.webp` viste vanlig planke, ikke sideplanke — tatt ut av programmet (bildet kommer fra bildekøen). Bildegjennomgang samme dag: 90/90 (begge), lårstrekk og hip thrust (Thor) fjernet fra Firebase og lagt i `livskraft/bilder_arkiv`; ny bestilling med pri 0 i bildekøen. Test: `t139.js` 24/24 (Playwright 390/1180 px, ingen pageerror, ingen sideskroll); gammel fil har ikke fasene. `VERSJON='1.39.0'`, SW lk-v52, program.json v1.34.

## v1.40.0 — 21.11.2026
Thor: «varsler i den riktige appen — at trykk på varselet åpner hjemskjerm-appen, ikke en varslingsapp uten innholdet». **Livskraft-varsler** (Mer → «Varsler fra Livskraft»): egen push-tjeneste (`varsel/`, Cloudflare Worker + Durable Object-alarm + Web Push med VAPID/aes128gcm) i stedet for ntfy. Varselet kommer fra Livskraft med Livskraft-ikonet (også på Apple Watch), og et trykk åpner Livskraft — appen hentes fram med økta og timeren, eller åpnes på `#okt` hvis den var lukket. Meldingene er deklarative (`web_push: 8030`, iOS 18.4+ viser dem selv); service workeren viser dem på eldre iOS og viser ALLTID et varsel (Safari trekker tilbake tillatelsen etter tre stille push). Bestilles 1 s før pausen er over (DO-alarmen treffer på sekundet; Apple bruker normalt 1–2 s), avlyses ved «Ferdig»/«+30»/avbrutt økt, og når appen er synlig de siste 3 s (da ringer appen selv — ingen dobbel). Bare en tilfeldig enhets-id (`lk-varsel-dev`) og abonnementet sendes; ingen familiekode, ingen navn. Skjult til `program.json → varsel.url` er satt; uten Hjem-skjerm-app, uten tillatelse eller uten abonnement brukes ntfy som før, og ntfy-kortet skjules bare når Livskraft-varsler er på. Test: `t140.js` 25/25 (Playwright 390/1180 px mot ekte Worker lokalt og falsk push-tjeneste: abonnement med VAPID-nøkkel, pausevarsel 3,0 s for 4 s pause, synlig app avlyser, avbrutt pause gir ikke varsel, av → ntfy igjen), `sw_test` 6/6 (push → varsel, klikk → fokus/åpne), Worker: RFC 8291 vedlegg A + e2e 21/21. `t139.js` 24/24 uendret. `VERSJON='1.40.0'`, SW lk-v53, program.json v1.35.

## v1.44.0 — 26.11.2026
Thor: «oppvarmingssettene med tom stang ble for mye — heller ett rolig sett 20 kg under, så det blir tre sett». Knebøy og RDL (A) har nå ett **rolig første sett** 20 kg under dagens foreslåtte vekt × 5 (`oppvarmingssett: [{under:20, reps:5, etter:"legg på 10 kg per side"}]`) — vekta regnes fra dagens forslag, hakes uten timer og logges ikke, så progresjonen leser fortsatt bare de to harde settene. Settene med tom stang, 60/80 og 50 kg er tatt ut. Nytt felt `tilslutt` på A og B: «Valgfritt til slutt» nederst i økta (10–20 min rolig på mølla eller i trappemaskinen, bare ekstra). SW lk-v57, program.json v1.44.

## program.json v1.46 — 27.11.2026 (Liv/Thor)
Thor sendte øvelser fra SMACKGYM og spurte om to av dem fikk plass. 10-minutteren holder ikke 10 min med begge lagt til, så: **liggende vri med ett bein over** (`m-vri`, 30 s hold per side) erstatter brystryggrotasjonen på samme plass og med samme tid. Den gir rotasjon pluss strekk i setet, og stramme seter kan begrense knebøydybden. **Reverse tabletop** («bordet», `t-bord`, 8 × 2 s hold) står først i tillegget. Gjelder Thor og Anniken. Bildene ligger i bildekøen (Canva). Anniken sitt m-rotasjon-bilde er satt til «utgått». Kun data, ingen kodeendring. Test: Playwright 390 px for begge personer, guiden og tillegget lastes uten pageerror.


v1.44.2 (4.12.2026, Thor: «hopper og spretter opp og ned, man havner på en annen øvelse»): hver hake/RPE tegnet hele lista på nytt, så «Slik gjør du den» gikk tilbake til standard (åpen/lukket) og bildene ble lagt inn på nytt — alt over øvelsen byttet høyde og siden hoppet (507 px i test). Nå huskes åpne/lukkede felt mellom tegningene, og skjermen låses til knappen du trykket på (eller øvelsen øverst) også mens bildene lastes, til du tar i skjermen. Øvelsesbildene i økta lastes ikke lenger «lazy». Ikke årsaken: posisjonslagringen fra v1.24 (brukes bare ved reload). Test: Playwright 390/1180 px, med og uten scroll-anker — gammel fil hopper 507/292 px, ny 0; ingen pageerror, ingen sideskroll. `VERSJON='1.44.2'`, SW lk-v59.

## v1.47.1 — 18.12.2026
«+30 s» avlyste Livskraft-varselet før den nye bestillingen; avlysningen kunne nå serveren sist og slette den nye pausen. Nå erstatter serveren jobben selv (bare ntfy avlyses). `VERSJON=1.47.1`, SW lk-v63.

## v1.48.0 — 18.12.2026
Pausevarselet kom ikke i ekte økter (testvarselet virket). Årsak (min feil): økta holdt skjermen våken (wake lock), så appen var «synlig», og da avlyste appen push-varselet 3 s før slutt fordi den skulle ringe selv. Rettet: (1) varselet sendes alltid, også når appen er synlig; (2) med Livskraft-varsler på holdes ikke skjermen våken, så telefonen låser seg og iPhone sender varselet videre til klokka; (3) avlysning sender jobbens id, så en sen avlysning aldri sletter en nyere pause (tjenesten: /avlys med id). Test t140 27/27, varsel e2e 22/22, sw 6/6. `VERSJON=1.48.0`, SW lk-v64.

## v1.48.1 — 18.12.2026
«Sjekk varslene» under Mer → Varsler fra Livskraft: viser versjon, om telefonen er abonnert, neste planlagte varsel og de siste 12 hendelsene hos tjenesten (plan, avlys, alarm, sendt → status fra Apple). For å finne hvor pausevarselet stopper. `VERSJON=1.48.1`, SW lk-v65.

## v1.57.0 · program v1.54 (21.12.2026, Thor/Liv)

Tillegget ligger rett under 10-minutteren på ferdigskjermen, foran Kjernen. Thors tillegg er 5 øvelser (ca. 6½ min). Nye øvelser legges bare inn ved å ta ut en annen: over ca. 8 min blir det ikke gjennomført.

## v1.58.0 · program v1.56 (23.12.2026, Thor/Liv)

Kjernen i trinn: `guide[].trinn` i program.json (beinsenken og planken, fire trinn hver). Svar etter økta (rent / ristet / ryggen slapp) lagres på økta i `okter/<id>.kjerne`, gjeldende trinn i `innst/kjerne`. To rene økter på rad på samme trinn gir forslag; Thor godkjenner selv, én øvelse av gangen. Vises under Framgang.

## v1.59.0 · program v1.57 (23.12.2026, Thor/Liv)

Ny fane «Mat» helt til venstre i bunnmenyen: Frokost · Lunsj · Middag · Kvelds med forslag, mengder og ca. protein per person. Innholdet ligger i `mat` i program.json. Middagene står etter hvor ofte de er brukt i Ukesmenyen siden september, med mengdene derfra. Yoghurt til kvelds i proteinkortet er senket fra 350 til 250 g. SW lk-v78.

## v1.60.0 · program v1.58 (23.12.2026, Thor/Liv)

Mat: brødmåltider vist som skiver (`mat.broed` i program.json, `*` foran = søtt pålegg) under Frokost, Lunsj og Kvelds, med pålegg per skive. Øverst på Middag vises kveldens rett med porsjonen til Thor og Anniken, fra `kjokken/tallerken` (skrives av `kjokken/verktoy/speil.mjs` ved hver menyendring). Kjøkken v1.5.0 viser det samme på «I dag» og øverst i hver oppskrift. SW lk-v79, kj-v150.

## v1.61.0 · program v1.59 (24.12.2026, Thor/Liv)

Thors 10-minutter: hoftestrekk med foten mot veggen (`m-sofastrekk`, 60 s per side) erstatter lang kneling. Sideplanke med hoftesenk (`m-sidehofte`, 30 s per side) bytter på med 90/90-bøy annenhver gang. Nytt felt `guide[].veksle` = `{fra, steg}`: appen teller loggede 10-minuttere siden `fra`. Samme tid som før. SW lk-v80.


## v1.62.0 · program v1.60 (26.12.2026, Thor/Liv)

Rygghold på skråbenk (`rygghold`) som tillegg sist i B: nye felt på øvelser i A/B: `valgfri` (egen overskrift, regnes ikke i tidsanslaget) og `maaling:"sek"` med `startSek` (+5 s i uka til øvre grense, halv tid når ryggen er sår). Push-ups 2 × 15 sist i Kjernen: et steg i `guide` uten `sek` viser reps og «Ferdig – neste». SW lk-v81.


## v1.63.0 · program v1.61 (26.12.2026, Thor/Liv)

Kjernen til tirsdag kveld og lørdag morgen, 10-minutteren til mandag kveld og søndag morgen. Aldri samme dag, og push-upsene i Kjernen aldri kvelden før B. Kjernen kan nå være dagens økt i `standarduke` (`Q`). SW lk-v82.


## v1.63.1 · program v1.62 (26.12.2026, Thor/Liv)

Kjernen til fredag og søndag morgen. Søndag rett etter 10-minutteren (knappen «Fortsett med Kjernen»). SW lk-v83.


## v1.64.0 · program v1.63 (26.12.2026, Thor/Liv)

Kjernen tirsdag kveld, fredag og søndag morgen. I ferieuker bare fredag og søndag: `okter.Q.dager_ferie` + `ferieuker` i program.json (kopi av innstillinger/ferie i Familieteamet). SW lk-v84.


## v1.65.0 · program v1.64 (28.12.2026, Thor/Liv)

Pausevarslene: ett signal per pause. Appen framme → appen ringer kort (ca. 3 s) og push avlyses 5 s før. Appen lukket/låst → bare push, ingen ny alarm når du kommer tilbake. Nedtellingen ble skjult når repsfeltet hadde fokus da settet ble haket (`body.tast`); feltet slippes nå først. Stoppet pause avlyses også når tjenesten svarer sent og etter omlasting (`lk-vis.vs`). Avhaking stopper pausen. Riktig tekst etter siste sett. Hjemmeøkta: push-ups med tærne på sofaen (2 × 7–12), 90 s pause ved pauseøvelser, sideplanken flyttet til hoftehevet. SW lk-v85.
