/* ---------- oppsett ---------- */
var STARTDATO=new Date(2026,8,12); /* appen tok over 12.9.2026 */ var VERSJON='1.128.1'; document.addEventListener('gesturestart',function(e){e.preventDefault()},{passive:false}); /* Thor 20.12.2026: ingen knipezoom i appene, så bildet aldri kommer ut av kurs. Tekststørrelsen følger fortsatt telefonens innstilling */
var FIREBASE={databaseURL:'https://familieteamet-edf81-default-rtdb.europe-west1.firebasedatabase.app',projectId:'familieteamet-edf81'};
/* ---------- grunnlag ---------- */
var PERS=[
 {id:'erik',navn:'Erik',kort:'E',farge:'var(--erik)',dyr:'🦊'},
 {id:'vaarin',navn:'Vårin',kort:'V',farge:'var(--vaarin)',dyr:'🦋'},
 {id:'oscar',navn:'Oscar',kort:'O',farge:'var(--oscar)',dyr:'🐥'},
 {id:'thor',navn:'Thor',kort:'T',farge:'var(--thor)',dyr:'🐻'},
 {id:'anniken',navn:'Anniken',kort:'A',farge:'var(--anniken)',dyr:'🌸'}
];
var PMAP={};PERS.forEach(function(p){PMAP[p.id]=p});
var DAGER=['Mandag','Tirsdag','Onsdag','Torsdag','Fredag','Lørdag','Søndag'];
var DAGK=['man','tir','ons','tor','fre','lør','søn'];
var GRUPPER=['Morgen','Etter skolen','Dagen','Trening','Måltider','Rydding','Grovvask','Vask','Vedlikehold','Hytta','Sesong','Sikkerhet','Huskelapper','Fritid','Kveld']; /* v1.48 (Thor 19.10): bolkene i dagens rekkefølge — kvelden alltid sist */

/* Seed = fallback hvis databasen ikke svarer. Databasen overstyrer felt for felt. */
var SEED=[{"id":"m-sekk","navn":"Sekken klar","ikon":"🎒","kat":"Morgen","int":"hverdag","hvem":["erik","vaarin"],"poeng":1,"min":3},{"id":"m-tann-v","navn":"Tannpuss","ikon":"🪥","kat":"Morgen","int":"daglig","hvem":["vaarin"],"poeng":1,"min":3},{"id":"m-tann-e","navn":"Tannpuss","ikon":"🪥","kat":"Morgen","int":"daglig","hvem":["erik"],"poeng":1,"min":3},{"id":"m-frokost","navn":"Niste smurt, frokost og et glass vann","ikon":"🥪","kat":"Morgen","int":"hverdag","hvem":["erik","vaarin"],"poeng":2,"min":15},{"id":"h-sko","navn":"Hjem fra skolen: sko og jakke pent på plass, sekken på rommet, lekser før middag","ikon":"🏠","kat":"Etter skolen","int":"hverdag","hvem":["erik","vaarin"],"poeng":2,"min":5,"aktiv":true,"notat":"Liten pause først er greit. Lekser ferdig = fri lek hele kvelden"},{"id":"k-dekke","navn":"Dekke på bordet","ikon":"🍽️","kat":"Måltider","int":"daglig","rull":["vaarin","erik"],"poeng":1,"min":5,"aktiv":false},{"id":"k-rydde","navn":"Rydde av bordet","ikon":"🧽","kat":"Måltider","int":"daglig","rull":["erik","vaarin"],"poeng":1,"min":5,"aktiv":false},{"id":"k-tom","navn":"Tømme oppvaskmaskinen","ikon":"🫧","kat":"Måltider","int":"daglig","rull":["erik","vaarin"],"poeng":2,"min":8,"aktiv":false},{"id":"k-fyll","navn":"Fylle oppvaskmaskinen","ikon":"🍴","kat":"Måltider","int":"daglig","rull":["vaarin","erik"],"poeng":2,"min":8,"aktiv":false},{"id":"k-tallerken","navn":"Bære tallerkenen sin til benken","ikon":"🌱","kat":"Måltider","int":"daglig","hvem":["oscar"],"poeng":1,"min":1},{"id":"kv-gang","navn":"Gangen og vaskerommet ryddig — PC-bag og treningsbag på plass","ikon":"🎒","kat":"Kveld","int":"daglig","hvem":["thor"],"poeng":1,"min":5},{"id":"kv-bad","navn":"Sko på plass, håndklær opp fra badegulvet, badet ryddig","ikon":"🧖","kat":"Kveld","int":"daglig","hvem":["anniken"],"poeng":1,"min":5},{"id":"kv-kjokken","navn":"Kjøkkenet klart til neste dag","ikon":"✨","kat":"Kveld","int":"daglig","hvem":["thor","anniken"],"poeng":1,"min":5},{"id":"v-vask","navn":"Klesvask: vaske, henge opp, brette","ikon":"🧺","kat":"Vask","int":"dager","dager":[0,2,4],"rull":["anniken","thor"],"poeng":2,"min":20},{"id":"t-trapp","navn":"Støvsuge trappa","ikon":"🪜","kat":"Rydding","int":"uke","dag":3,"hvem":["erik"],"poeng":3,"min":10,"unntak":{"2026-W37":5}},{"id":"t-sofa","navn":"Støvsuge sofaene","ikon":"🛋️","kat":"Rydding","int":"uke","dag":3,"hvem":["erik"],"poeng":3,"min":10,"unntak":{"2026-W37":5}},{"id":"t-leker","navn":"Rydde Oscars leker","ikon":"🧸","kat":"Rydding","int":"uke","dag":3,"hvem":["erik","oscar"],"poeng":2,"min":10,"unntak":{"2026-W37":5}},{"id":"t-skap-e","navn":"Klær på plass i eget skap","ikon":"👕","kat":"Rydding","int":"uke","dag":3,"hvem":["erik"],"poeng":2,"min":10,"unntak":{"2026-W37":5}},{"id":"t-skap-v","navn":"Klær på plass i eget skap","ikon":"👗","kat":"Rydding","int":"uke","dag":3,"hvem":["vaarin"],"poeng":2,"min":10,"unntak":{"2026-W37":5}},{"id":"t-skap-oa","navn":"Klær på plass i Oscars og mammas skap","ikon":"🧺","kat":"Rydding","int":"uke","dag":3,"hvem":["vaarin"],"poeng":3,"min":15,"unntak":{"2026-W37":5}},{"id":"t-rom","navn":"Rydde rommet sitt","ikon":"🛏️","kat":"Rydding","int":"uke","dag":3,"hvem":["erik","vaarin"],"poeng":2,"min":15,"fra":"2026-W38"},{"id":"t-skap-t","navn":"Eget skap + klær fra badet til vaskerommet","ikon":"🧺","kat":"Rydding","int":"uke","dag":3,"hvem":["thor"],"poeng":2,"min":10,"unntak":{"2026-W37":5}},{"id":"t-robot","navn":"Robotstøvsugeren i 1. etasje — sett på før jobb","ikon":"🤖","kat":"Morgen","int":"uke","dag":4,"hvem":["thor"],"poeng":1,"min":2},{"id":"t-bad","navn":"Vaske badene","ikon":"🚿","kat":"Grovvask","int":"uke","dag":3,"hvem":["thor"],"poeng":4,"min":25,"unntak":{"2026-W37":5},"veksle":true},{"id":"t-gulv","navn":"Vaske gulv i kjøkken og gang","ikon":"🧹","kat":"Grovvask","int":"2uke","dag":3,"poeng":3,"min":20,"forslag":false,"fra":"2026-W38","rull":["anniken","thor"]},{"id":"v-seng","navn":"Skifte sengetøy","ikon":"🛌","kat":"Vask","int":"3uke","dag":5,"hvem":["erik","vaarin","thor","anniken"],"poeng":2,"min":10,"fra":"2026-W38","forslag":false},{"id":"v-soppel","navn":"Søppel og pant ut","ikon":"🗑️","kat":"Vask","int":"uke","dag":6,"hvem":["erik"],"poeng":2,"min":5,"forslag":false,"fra":"2026-W38"},{"id":"u3-bil","navn":"Støvsuge og rydde bilene innvendig","ikon":"🧹","kat":"Vedlikehold","int":"uker","dag":5,"hvem":["erik"],"poeng":3,"min":30,"forslag":false,"fra":"2026-W38","hver":4,"notat":"Samme lørdag som utvendig vask: Erik tar innsiden mens pappa vasker. Thor hjelper første gang","slakk":1},{"id":"u3-kjol","navn":"Tørke ut kjøleskapet","ikon":"🧊","kat":"Sesong","int":"4uke","dag":5,"hvem":["anniken","vaarin"],"poeng":4,"min":20,"forslag":true,"fra":"2026-W39"},{"id":"u3-vaskerom","navn":"Rydde vaskerommet","ikon":"🧴","kat":"Sesong","int":"4uke","dag":5,"hvem":["thor"],"poeng":3,"min":20,"forslag":true,"fra":"2026-W40"},{"id":"q-garderobe","navn":"Sesongbytte i garderoben","ikon":"🧥","kat":"Sesong","int":"kvartal","dag":5,"hvem":["erik","vaarin","oscar","thor","anniken"],"poeng":5,"min":45,"lenke":"https://claude.ai/code/artifact/1ff7d097-6449-4340-a8a3-201e50fb912d","lenkenavn":"Brukskortene","fra":"2026-W39"},{"id":"q-vindu","navn":"Vaske vinduer","ikon":"🪟","kat":"Sesong","int":"kvartal","dag":5,"hvem":["thor","anniken"],"poeng":6,"min":90,"forslag":true,"fra":"2026-W41"},{"id":"q-bod","navn":"Rydde bod, garasje og loft","ikon":"🧰","kat":"Sesong","int":"kvartal","dag":5,"hvem":["thor","erik"],"poeng":6,"min":60,"forslag":true,"fra":"2026-W42","notat":"Også det som skal til Heddal"},{"id":"d-ute","navn":"Hagen, uteputer og utemøbler inn før vinteren","ikon":"🍂","kat":"Sesong","int":"dato","dato":"2026-09-12","hvem":["erik","vaarin","oscar","thor","anniken"],"poeng":10,"min":60,"notat":"Spyl og tørk putene før de går inn, spyl veggene, noter hva som skal males hvitt"},{"id":"m-frokost-o","navn":"Frokost og et glass vann","ikon":"🥣","kat":"Morgen","int":"hverdag","hvem":["oscar"],"poeng":1,"min":10},{"id":"h-sko-o","navn":"Sko under skobenken","ikon":"👟","kat":"Etter skolen","int":"hverdag","hvem":["oscar"],"poeng":1,"min":1},{"id":"x-kjokken","navn":"Hjelpe på kjøkkenet i dag — dekke på/av, inn og ut av maskinen — ryddig til kvelden","ikon":"🍽️","kat":"Dagen","int":"daglig","hvem":["erik","vaarin"],"poeng":3,"aktiv":true},{"id":"x-orden","navn":"Etter trening og lek: hjelm, sko og tøy tilbake på plass — gangen og rommet ryddig","ikon":"🧥","kat":"Kveld","int":"daglig","hvem":["erik","vaarin"],"poeng":2,"aktiv":true,"notat":"Inn og ut med utstyr i dag? Alt hjem igjen før leggetid"},{"id":"x-kveld-e","navn":"1. Medisin · 2. Tannpuss","ikon":"💊","kat":"Kveld","int":"daglig","hvem":["erik"],"poeng":1,"aktiv":true},{"id":"x-kveld-v","navn":"Tannpuss","ikon":"🪥","kat":"Kveld","int":"daglig","hvem":["vaarin"],"poeng":1,"aktiv":true},{"id":"vh-vp-rens","navn":"Rense varmepumpe utedel","ikon":"❄️","kat":"Vedlikehold","int":"uker","hver":26,"slakk":4,"dag":5,"fra":"2026-W40","poeng":3,"min":30,"notat":"Bare hageslange, lavt trykk. Service hvert 5. år — neste 2027","aktiv":true,"rull":["thor","anniken"]},{"id":"vh-eksp","navn":"Sjekke ekspansjonstank — 6,5 bar","ikon":"🔩","kat":"Vedlikehold","int":"uker","hver":52,"slakk":2,"dag":6,"fra":"2026-W37","poeng":2,"min":15,"aktiv":true,"rull":["thor","anniken"],"hvem":["thor"],"notat":"Hvert år samme søndag som vannsystemet tømmes — kompressoren er ute uansett"},{"id":"vh-pose","navn":"Bytte støvsugerpose","ikon":"🧹","kat":"Vedlikehold","int":"uker","hver":26,"slakk":3,"dag":5,"fra":"2026-W39","hvem":["erik"],"poeng":1,"min":5,"notat":"Poser ligger i vaskerommet","aktiv":true},{"id":"vh-batt","navn":"Nye batterier i lysene under skapet på barnerommet (3×AA)","ikon":"🔋","kat":"Vedlikehold","int":"uker","hver":52,"slakk":4,"dag":5,"fra":"2026-W44","hvem":["erik"],"poeng":1,"min":10,"aktiv":true},{"id":"vh-tann","navn":"Nye tannbørster (eller koke dem)","ikon":"🪥","kat":"Vedlikehold","int":"uker","hver":12,"slakk":2,"dag":6,"fra":"2026-W40","hvem":["erik","vaarin"],"poeng":1,"min":5,"notat":"Tannlegen sier hver 3. måned","aktiv":true},{"id":"vh-plen","navn":"Klippe plenen","ikon":"🌿","kat":"Vedlikehold","int":"uker","hver":2,"slakk":1,"dag":1,"fra":"2026-W38","til":"2026-W40","poeng":3,"min":30,"notat":"Tirsdag 15.9 og SISTE klipp tirsdag 29.9 — høyt (5–6 cm). Ikke ny klipp før våren. Regn meldt 15.9 → bruk ⇄ flytt til onsdag om plenen er våt. Sesong 2027 fra april; Erik lærer i 2027","aktiv":true,"rull":["thor","anniken"]},{"id":"vh-drens","navn":"Åpne drensrenna ved syklene · slipe kniv og tette kassa på klipperen","ikon":"🛠️","kat":"Vedlikehold","int":"uker","hver":52,"slakk":3,"dag":5,"fra":"2026-W41","poeng":3,"min":45,"aktiv":true,"rull":["thor","anniken"]},{"id":"vh-sti","navn":"Rydde og klippe stien opp til huset","ikon":"🌳","kat":"Vedlikehold","int":"uker","hver":26,"slakk":4,"dag":5,"fra":"2026-W39","poeng":2,"min":30,"aktiv":true,"rull":["thor","anniken"]},{"id":"vh-frikj-h","navn":"Skru av frikjøling på ventilasjonen — vinterinnstillinger","ikon":"🌬️","kat":"Vedlikehold","int":"dato","dato":"2026-09-20","hvem":["thor"],"poeng":2,"min":15,"notat":"Ukeplan: kun normal 18–23, 1 t kl 09 holde varm. Ventilasjon 23, varmepumper 22/23 (årsplan)","aktiv":true,"fast":true},{"id":"vh-frikj-v","navn":"Skru på frikjøling på ventilasjonen — sommerinnstillinger","ikon":"🌬️","kat":"Vedlikehold","int":"dato","dato":"2027-05-02","hvem":["thor"],"poeng":2,"min":15,"aktiv":true,"fast":true},{"id":"hy-vann-h","navn":"Tømme vannsystemet ute før frost","ikon":"🚰","kat":"Vedlikehold","int":"uker","dato":"2026-09-20","hvem":["thor"],"poeng":4,"min":60,"notat":"Hjemme. Hvert år senest søndag før 1. oktober (2026: gjort 13.9). Samme dag som ekspansjonstanken — kompressoren er ute. Alarmen i Påminnelser beholdes","aktiv":true,"dag":6,"fra":"2026-W38","hver":52},{"id":"hy-vann-v","navn":"Åpne vannsystemet ute","ikon":"🚰","kat":"Vedlikehold","int":"dato","dato":"2027-05-02","hvem":["thor"],"poeng":4,"min":60,"aktiv":true,"notat":"Første søndag i mai","fast":true},{"id":"hy-dyne","navn":"Vaske 4 dyner + beskyttere på hytta (rullerer)","ikon":"🛏️","kat":"Hytta","int":"uker","hver":13,"slakk":3,"dag":5,"fra":"2026-W40","hvem":["thor"],"poeng":4,"min":60,"notat":"8 dyner + 1 ekstra (tynn sommerdyne mangler). Kjøp flere beskyttere. Laken 4 · sengetøy 8 · håndklær 1–3 · 2 dusjlister","aktiv":true},{"id":"hy-beholdning","navn":"Telle sengetøy, laken og håndklær på hytta","ikon":"🧾","kat":"Hytta","int":"uker","hver":26,"slakk":4,"dag":5,"fra":"2026-W42","hvem":["thor"],"poeng":2,"min":20,"aktiv":true},{"id":"vh-seng","navn":"Fikse planken i Vårins seng og feste Eriks","ikon":"🔧","kat":"Vedlikehold","int":"dato","dato":"2026-09-26","hvem":["thor"],"poeng":2,"min":30,"aktiv":true},{"id":"vh-lade","navn":"Låse betongskruen i ladestolpen","ikon":"🔌","kat":"Vedlikehold","int":"dato","dato":"2026-10-03","hvem":["thor"],"poeng":2,"min":20,"aktiv":true},{"id":"vh-takboks","navn":"Takboks til Xpeng før vinteren — Thule-bar og adapter","ikon":"🚗","kat":"Vedlikehold","int":"dato","dato":"2026-10-17","hvem":["thor"],"poeng":2,"min":30,"notat":"Kjøp — spør Ivar om lenker","aktiv":true},{"id":"x-sondag","navn":"Lade iPad og gjøre sekken klar til i morgen — på rommet","ikon":"📱","kat":"Kveld","int":"dager","dager":[6],"hvem":["erik","vaarin"],"poeng":1,"min":10,"aktiv":true},{"id":"x-hud-t","navn":"Kveldsrutine hud — rens og krem (mandag: linsene · torsdag: skjegg)","ikon":"🧴","kat":"Kveld","int":"dager","dager":[0,3],"hvem":["thor"],"poeng":1,"min":3,"aktiv":true,"notat":"Mandag: rens og refresh linsene. Torsdag: skjegg, bryn og negler. Fredag fri"},{"id":"vh-vp-ramme","navn":"Varmepumpe: ramme som isolerer bak + lydisolering","ikon":"🔨","kat":"Vedlikehold","int":"dato","dato":"2026-10-10","hvem":["thor"],"poeng":4,"min":120,"notat":"Rørene ligger tett inntil vindsperra → resonans. Avklar løsning med installatøren først","aktiv":true},{"id":"vh-tak","navn":"Male taket i stua hvitt","ikon":"🎨","kat":"Vedlikehold","int":"dato","dato":"2026-11-14","hvem":["thor"],"poeng":6,"min":240,"notat":"Helgejobb 4 t. Flyttet fra 7.11 så 7.–8.11 er fri helg etter uteoktober","aktiv":true},{"id":"gv-kjokken","navn":"Vaske kjøkkenet og rydde skuffer","ikon":"🧽","kat":"Grovvask","int":"3uke","dag":3,"rull":["anniken","thor"],"poeng":3,"min":30,"fra":"2026-W39","aktiv":true},{"id":"gv-maskin","navn":"Rense vaskemaskin og tørketrommel","ikon":"🫧","kat":"Grovvask","int":"uker","hver":13,"slakk":3,"dag":5,"rull":["anniken","thor"],"poeng":3,"min":30,"fra":"2026-W41","aktiv":true},{"id":"vh-spyler","navn":"Fylle spylervæske på bilene","ikon":"🚿","kat":"Vedlikehold","int":"uker","hver":6,"slakk":2,"dag":6,"hvem":["erik"],"poeng":1,"min":10,"fra":"2026-W40","aktiv":true},{"id":"v-papp","navn":"Papp til gjenvinning","ikon":"📦","kat":"Vask","int":"2uke","dag":3,"hvem":["erik"],"poeng":1,"min":10,"fra":"2026-W39","aktiv":true},{"id":"v-flasker","navn":"Flasker og glass til gjenvinning","ikon":"🍾","kat":"Vask","int":"uker","hver":8,"slakk":1,"dag":1,"hvem":["erik"],"poeng":1,"min":15,"fra":"2026-W40","aktiv":true},{"id":"x-robot-tom","navn":"Tømme robotstøvsugeren","ikon":"🤖","kat":"Dagen","int":"dager","dager":[0,2,4],"rull":["erik","vaarin"],"poeng":1,"min":2,"aktiv":true},{"id":"vh-dekk-h","navn":"Dekkskift — og henge opp sommerdekkene i garasjen","ikon":"🛞","kat":"Vedlikehold","int":"dato","dato":"2026-10-31","hvem":["thor","erik"],"poeng":4,"min":60,"aktiv":true,"notat":"Samme lørdag som løvraking = én utehelg. Bytt når døgnsnittet er under ca. 7 °C — flytt fram med ⇄ hvis kulda kommer tidlig","fast":true},{"id":"vh-dekk-v","navn":"Dekkskift — og henge opp vinterdekkene","ikon":"🛞","kat":"Vedlikehold","int":"dato","dato":"2027-04-17","hvem":["thor","erik"],"poeng":4,"min":60,"aktiv":true,"fast":true},{"id":"vh-egolf","navn":"e-Golf: bestille verksted for lakk og rust (to steder)","ikon":"🚗","kat":"Vedlikehold","int":"dato","dato":"2026-09-26","hvem":["thor"],"poeng":2,"min":15,"aktiv":true},{"id":"x-meny","navn":"Ukesmeny og bestilling av mat","ikon":"🍽️","kat":"Vask","int":"dager","dager":[2],"rull":["thor","anniken"],"poeng":2,"min":20,"notat":"Ukeshandel-tavla: meny tirsdag/onsdag, bestill onsdag","aktiv":true},{"id":"x-henting","navn":"Hente matvarene","ikon":"🛒","kat":"Vask","int":"dager","dager":[3],"rull":["anniken","thor"],"poeng":1,"min":30,"aktiv":true},{"id":"x-tilskudd","navn":"Vitaminer, kreatin og tran — alle","ikon":"💊","kat":"Kveld","int":"daglig","hvem":["thor","anniken"],"poeng":1,"min":2,"notat":"Tran til barna, vitamin/kreatin/magnesium/K2 til de voksne","aktiv":true},{"aktiv":true,"dag":5,"fra":"2026-W38","hvem":["thor"],"hver":4,"id":"vh-bilvask","ikon":"🚗","int":"uker","kat":"Vedlikehold","min":40,"navn":"Vaske begge bilene utvendig","notat":"Lørdag formiddag før lunsj, begge bilene samme dag. Vinter hver 4. uke, sommer hver 3. — Ukesjekken bytter tallet 1. april og 1. november","poeng":2,"slakk":1},{"aktiv":false,"dag":5,"fra":"2026-W40","hvem":["thor"],"hver":4,"id":"vh-bilvask-2","ikon":"🚙","int":"uker","kat":"Vedlikehold","min":20,"navn":"Vaske e-Golf utvendig","notat":"Lørdag formiddag, annenhver uke i motfase til Xpeng","poeng":2,"slakk":0},{"aktiv":true,"dato":"2026-10-31","hvem":["erik","vaarin","oscar","thor","anniken"],"id":"x-hage-lov","ikon":"🍂","int":"dato","kat":"Sesong","min":60,"navn":"Rake løv, sjekke takrenner, utemøbler som ikke skal stå inn i boden","notat":"Siste felles hageøkt. Høstkroken (bord, 2–4 stoler, bålpanne) står ute hele vinteren med trekk","poeng":8,"fast":true},{"aktiv":true,"dag":5,"fra":"2026-W39","hvem":["erik","vaarin","oscar","thor","anniken"],"hver":52,"id":"x-hage-puter","ikon":"🛋️","int":"uker","kat":"Sesong","min":45,"navn":"Sommerputer, parasoller og hengekøye inn — spyl og tørk først. Høstkroken blir stående","notat":"FAST FRIST hvert år: helga før 1. oktober. Felles lørdagsøkt kl. 18. Behold settet dere sitter i om høsten — bare putene og parasollene går inn. Alarm i Påminnelser samme dag","poeng":6},{"aktiv":true,"dato":"2026-10-03","hvem":["erik","vaarin","thor","anniken"],"id":"x-hage-skraaning","ikon":"🌿","int":"dato","kat":"Sesong","min":60,"navn":"Skråningene rundt huset: klippe ned, siste luking og bark — syklene inn","notat":"Felles lørdagsøkt. Barnene får syklene og hjelmene på plass i boden; de voksne tar skråningene","poeng":10},{"aktiv":true,"dato":"2026-10-07","hvem":["thor","anniken"],"id":"x-hostkrok","ikon":"🔥","int":"dato","kat":"Sesong","min":30,"navn":"Rigge høstkroken — lysslynge, bålpanne, pledd i tett boks","notat":"Onsdag kveld 30 min — ikke en lørdagsjobb. Forutsetter at bålpanne og lys er kjøpt (Ivars liste). Flytt om det ikke er avgjort","poeng":3},{"aktiv":true,"dag":5,"fra":"2026-W39","hvem":["thor"],"hver":52,"id":"x-hoytrykk","ikon":"🧊","int":"uker","kat":"Vedlikehold","min":15,"navn":"Frostsikre høytrykkspyleren — tøm pumpe og slanger, inn i boden","notat":"Frist hvert år: helga før 1. oktober (samme lørdag som putene). Koble fra vann, kjør pumpa tørr 2–3 sek, tøm slangen, oppbevar frostfritt. Frost sprenger pumpehuset — dyreste enkeltfeilen på hele lista. Alarm i Påminnelser","poeng":2},{"aktiv":true,"dag":5,"fra":"2027-W15","hvem":["thor","anniken"],"hver":52,"id":"x-tepperens-h","ikon":"🧽","int":"uker","kat":"Grovvask","min":120,"navn":"Tepperens hjemme — stoler og sofa først, så teppene, så rense maskinen","notat":"Én runde i året. Rekkefølge: stoler/sofa → tepper → maskinen: tøm og skyll tankene, kjør rent vann gjennom, la lokk og slange stå åpne til det er helt tørt (lukta kommer av fuktig maskin, ikke av teppet). Tørk tepper ute på en tørr dag","poeng":6},{"aktiv":true,"dag":5,"fra":"2027-W23","hvem":["thor"],"hver":52,"id":"x-tepperens-hy","ikon":"🧽","int":"uker","kat":"Hytta","min":120,"navn":"Tepperens på hytta — stoler, sofa og tepper, så rense maskinen","notat":"Én runde i året før sommersesongen. Ta maskinen med opp. Samme rekkefølge som hjemme; maskinen tømmes, skylles og tørkes åpen før den pakkes ned","poeng":6},{"aktiv":true,"dato":"2026-10-17","hvem":["thor","erik"],"id":"x-trampoline","ikon":"🤸","int":"dato","kat":"Sesong","min":120,"navn":"Trampolinen ned — nett, stenger, matte og ramme inn i boden","notat":"Hele trampolinen ned før snø. Legg fjærene i en merket bøtte, ta bilde av rammen før demontering","poeng":6},{"aktiv":true,"dato":"2026-09-14","hvem":["thor"],"id":"x-uteteppe","ikon":"🧶","int":"dato","kat":"Vedlikehold","min":20,"navn":"Spyle uteteppet og henge det til tørk","notat":"Tørt søndag 13.9, mandag 14.9 og onsdag 16.9 — tirsdag er regn meldt. Gjør det en tørr kveld, heng over rekkverket","poeng":2}];
var SEED_TRAPP=[{"ikon": "🎯", "navn": "Ukas familiestund", "krav": 1, "tekst": "Lagmålet nådd én uke: Bjørn foreslår ukas familiestund ut fra årstid og kalender — dere velger om det passer, eller bytter"}, {"ikon": "🎬", "navn": "Filmkveld hjemme", "krav": 2, "tekst": "To uker på rad: filmkveld med kiosk hjemme — barna velger filmen"}, {"ikon": "🛌", "navn": "Overnatting med en venn", "krav": 3, "av": 4, "tekst": "Tre av de siste fire ukene: huset er helgeklart, og de voksne har overskudd til å si ja til overnattingsbesøk — ikke hver helg, men når laget har levert"}, {"ikon": "🤸", "navn": "Fornøyelsesdag", "krav": 6, "av": 8, "tekst": "Seks av de siste åtte ukene (omtrent hver 8. uke): trampolinepark, bowling eller svømmehall — barna velger, de voksne setter dato i kalenderen"}, {"ikon": "👑", "navn": "Bossen", "krav": 12, "av": 16, "tekst": "Tolv av de siste seksten ukene (hver 8.–16. uke): en liten ting til hver, inntil 100 kroner, som barna velger selv — Pokémon-pakke, bok, småting. Ikke godteri."}];
var SESONG={"host": [["🍎", "Bake eplekake sammen — epler fra hagen eller gården"], ["🥾", "Fjelltur med pølser, kakao og kjeks i sekken"], ["🍄", "Sopptur i skogen, sopp til middagen"], ["📖", "Starte bildeboka fra 2026 — velg bilder sammen"], ["🚲", "Sykkeltur til Tinnemyra med matpakke"], ["🎣", "Fisketur en ettermiddag"]], "vinter": [["⛷️", "Langrennstur med pølser, kakao og kjeks"], ["🎿", "Alpint i helga"], ["🎨", "Lage kalender til besteforeldrene"], ["🧁", "Bake boller eller lussekatter sammen"], ["⛸️", "Skøyter og kakao"], ["🛷", "Akedag med bål"]], "vaar": [["🚲", "Sykkeltur når veiene er bare"], ["🎣", "Fisketur ved elva"], ["🌱", "Så frø og plante i hagen sammen"], ["🥾", "Fjelltur med matpakke"], ["🏸", "Badminton eller fotball i hagen etterpå"], ["🥞", "Pannekaker og brettspill en regndag"]], "sommer": [["🏄", "SUP-tur i helga"], ["🏊", "Bading og grilling"], ["🎣", "Fisketur på hytta"], ["⛺", "Overnatting i telt i hagen"], ["🚲", "Sykkeltur med is"], ["🥾", "Topptur med hele laget"]]};
var SEED_INNST={prosent:75,belonning:'Barna velger lørdagsaktiviteten',trapp:SEED_TRAPP,plan:{'2026-09-12':['Formiddag · Ryddejobbene dine','Midt på dagen · Fri — gjør det du vil','Ettermiddag · Pizza','Kveld · Utejobb, alle sammen, 1 time']}};

/* ---------- uke-matte ---------- */
function isoWeek(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);var y=t.getUTCFullYear();var w=Math.ceil(((t-Date.UTC(y,0,1))/86400000+1)/7);return {y:y,w:w}}
function ukeKey(d){var i=isoWeek(d);return i.y+'-W'+(i.w<10?'0':'')+i.w}
function mandag(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());var dn=(x.getDay()+6)%7;x.setDate(x.getDate()-dn);return x}
function addDays(d,n){var x=new Date(d);x.setDate(x.getDate()+n);return x}
function ymd(d){return d.getFullYear()+'-'+(d.getMonth()<9?'0':'')+(d.getMonth()+1)+'-'+(d.getDate()<10?'0':'')+d.getDate()}
function ukeIndex(d){return Math.round((mandag(d)-new Date(2024,0,1))/(7*86400000))-1} /* v1.16: round−1 — floor mistet én time i sommertid og hoppet over én uke ved tidsbyttet */
function ukeFraKey(k){var m=k.match(/(\d{4})-W(\d{2})/);var jan4=new Date(+m[1],0,4);var m1=mandag(jan4);return addDays(m1,(+m[2]-1)*7)}
function datoNorsk(d){return d.getDate()+'.'+(d.getMonth()+1)+'.'}
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}

function erFerie(key){return !!(INNST.ferie&&INNST.ferie.indexOf(key)>=0)}
/* Hvem har oppgaven denne uka (rullering annenhver uke) */
function hvemUke(o,ukeIdx){
  if(o.rull&&o.rull.length){return [o.rull[ukeIdx%o.rull.length]]}
  return o.hvem||[];
}
/* Hvilke dager i uka (0–6) oppgaven faller på. Returnerer [] hvis ikke denne uka. */
/* v1.43: «Slett alle framtidige» setter o.slutt (ÅÅÅÅ-MM-DD) — forekomster fra og med den dagen forsvinner, historikken står */
function dagerIUka(o,man){var r=dagerIUka0(o,man); if(o.ikkeSammeUke&&r.length){var t=OPPG.filter(function(x){return x.id===o.ikkeSammeUke&&x.aktiv!==false})[0]; if(t&&dagerIUka0(t,man).length) return []} /* v1.54: lett bad bare de ukene badene ikke grovvaskes */ if(o.slutt&&r.length) r=r.filter(function(d){return ymd(addDays(man,d))<o.slutt}); return r}
/* v1.78.1 (Thor 12.11.2026): «annenhver dag» er en gjentakende lapp uten faste dager. Det finnes bare ÉN lapp om gangen:
   neste lapp åpner 48 timer etter avhakingen (dagen to dager etter haken, hvem som helst). Den vises ikke på dagene framover
   før forrige er huket av. Er den ikke tatt når dagen kommer, ligger den på i dag til den tas — aldri dobbelt.
   Flyttes lappen, gjelder den nye dagen. Uten noen hake ennå gjelder startdatoen. */
function annenhverDager(o,man){
  var t0=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate()), son=addDays(man,6), wkey=ukeKey(man), pre=o.id+'|', L=null, r={};
  Object.keys(UKER).forEach(function(uk){var g=UKER[uk]&&UKER[uk].gjort;if(!g)return;Object.keys(g).forEach(function(k){if(k.indexOf(pre)!==0||!g[k])return;
    var ts=+g[k];if(ts>1e12){var d=new Date(ts);d=new Date(d.getFullYear(),d.getMonth(),d.getDate());if(d<=t0&&(!L||d>L))L=d}
    var pa=k.split('|');if(uk===wkey&&pa.length===3){var dg=+pa[1];if(dg>=0&&dg<=6)r[dg]=1}})});
  var neste=L?addDays(L,2):new Date((o.start||'2026-11-03')+'T00:00:00');
  if(neste<t0)neste=t0;
  if(neste>=man&&neste<=son)r[Math.round((neste-man)/86400000)]=1; /* bare én åpen lapp */
  return Object.keys(r).map(Number).sort(function(a,b){return a-b});
}
/* v1.80 (Thor 14.11.2026): «følger» = kommer opp hver N-te gang en annen oppgave kommer (robotstøvsugeren annenhver gang søppelet går ut).
   Vises på den søppeldagen der minst N−1 søppelhaker er tatt etter forrige hake på denne oppgaven (dagen selv teller ikke). */
function hakeInfo(id,wkey,t0){var pre=id+'|',L=null,ds={},r={};
  Object.keys(UKER).forEach(function(uk){var g=UKER[uk]&&UKER[uk].gjort;if(!g)return;Object.keys(g).forEach(function(k){if(k.indexOf(pre)!==0||!g[k])return;
    var ts=+g[k];if(ts>1e12){var d=new Date(ts);d=new Date(d.getFullYear(),d.getMonth(),d.getDate());ds[+d]=1;if(d<=t0&&(!L||d>L))L=d}
    var pa=k.split('|');if(uk===wkey&&pa.length===3){var dg=+pa[1];if(dg>=0&&dg<=6)r[dg]=1}})});
  return {L:L,ds:ds,r:r}}
function folgerDager(o,man){
  var t=OPPG.filter(function(x){return x.id===o.folger&&x.aktiv!==false})[0]; if(!t) return [];
  var t0=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate()), wkey=ukeKey(man), n=o.hverN||2;
  var R=hakeInfo(o.id,wkey,t0), T=hakeInfo(t.id,wkey,t0), r={};
  Object.keys(R.r).forEach(function(d){r[d]=1});
  dagerIUka0(t,man).forEach(function(dg){var D=addDays(man,dg); if(D<t0) return;
    var k=0; Object.keys(T.ds).forEach(function(x){x=+x; if((!R.L||x>+R.L)&&x<+D)k++});
    if(k>=n-1) r[dg]=1});
  return Object.keys(r).map(Number).sort(function(a,b){return a-b});
}
function dagerIUka0(o,man){
  if(o.aktiv===false) return [];
  var key=ukeKey(man), idx=ukeIndex(man);
  if(o.fra && key<o.fra) return [];
  if(o.til && key>o.til) return [];
  if(o.int==='dato'){var d=new Date(o.dato+'T00:00:00');var diff=Math.round((d-man)/86400000);return (diff>=0&&diff<7)?[diff]:[]}
  if(o.int==='hverdag') return (erFerie(key)&&o.iFerie!==true)?[]:[0,1,2,3,4]; /* v1.16: skoleferie = ingen skolerutiner */
  if(o.int==='daglig') return [0,1,2,3,4,5,6];
  if(o.kunFerie===true&&!erFerie(key)) return []; /* v1.82: kunFerie — ferieøkter vises bare i ferieukene (Thor 21.11.2026) */
  if(o.int==='dager') return o.ferieFri===true?(o.dager||[]).filter(function(d){return !erFerie(o.kveldenFor===true?ukeKey(addDays(man,d+1)):key)}):(o.dager||[]); /* v1.116.3 (Thor 20.12.2026): kveldenFor — pakkelapper kvelden før følger dagen de pakker til: stille søndag før ferien, tilbake siste feriesøndag */ /* v1.81: ferieFri — treningsøkter og pakkelapper hviler i ferieukene (Thor 21.11.2026) */
  if(o.int==='annenhver') return annenhverDager(o,man);
  if(o.int==='folger') return folgerDager(o,man); /* v1.78: rullerende — se annenhverDager */
  var dag=(o.unntak&&o.unntak[key]!==undefined)?o.unntak[key]:(o.dag===undefined?3:o.dag);
  if(o.int==='uke') return [dag];
  if(o.int==='uker'){var pl=vedlPlan();var wk=pl[o.id];if(wk){return wk[idx]?[dag]:[]}var n0=o.hver||4,st0=o.fra?ukeIndex(ukeFraKey(o.fra)):0;return ((idx-st0)%n0===0&&idx>=st0)?[dag]:[]}
  var n={'2uke':2,'3uke':3,'4uke':4,'kvartal':13}[o.int];
  if(!n) return [];
  var start=o.fra?ukeIndex(ukeFraKey(o.fra)):0;
  /* v1.36: skift = {"<fra uke>":"<ny startuke>"} forskyver rytmen fra den uka og framover uten å endre tidligere uker (Thor 18.10: en skjøvet grovvask hoppes aldri over) */
  if(o.skift){Object.keys(o.skift).sort().forEach(function(k){if(k<=key&&o.skift[k])start=ukeIndex(ukeFraKey(o.skift[k]))})}
  return (idx>=start&&(idx-start)%n===0)?[dag]:[];
}
/* v1.9: vedlikeholdsplanen — oppgaver med int 'uker' (hver N. uke, fra en startuke) legges ut med et tak per uke
   (INNST.vedlTak, standard 2) og kan skyves inntil 'slakk' uker fram for å jevne ut køen. Deterministisk: samme data → samme plan. */
var VEDL_CACHE={sig:'',plan:{}};
/* v1.74 (Thor 9.11.2026): framtidige uker jevnes på MINUTTER mot et ukestak (INNST.vedlTakMin, standard 150 = målet 2,5 t),
   kan flyttes både fram og tilbake innenfor 'slakk', og prosjekthelger (aaret/helg = 'prosjekt') holdes fri for vedlikehold —
   så et livsprosjekt ikke drar husarbeid og trening med seg i dragsuget. Inneværende og tidligere uker planlegges som før,
   så ingen hake flytter seg bakover i tid. Sesong-oppgaver med slakk > 0 er med i jevningen. */
function vedlTell(o){return !o.lp&&!o.admin}
var VEDL_TASK=false;
function vedlPlan(){ if(VEDL_TASK&&VEDL_CACHE.plan) return VEDL_CACHE.plan; /* v1.108.0: samme planen gjenbrukes resten av samme tegning (før: regnet signaturen på nytt for hver oppgave) */
  var liste=OPPG.filter(function(o){return o.int==='uker'&&o.aktiv!==false&&(o.kat==='Vedlikehold'||o.kat==='Hytta'||(o.kat==='Sesong'&&(o.slakk|0)>0))});
  var HELG=window.AARET_HELG||{}, proKeys=Object.keys(HELG).filter(function(k){return HELG[k]==='prosjekt'}).sort();
  var takMin=INNST.vedlTakMin||150, now=ukeIndex(NAA);
  var sig=JSON.stringify(liste.map(function(o){return [o.id,o.hver,o.slakk,o.fra,o.til,o.poeng,o.min,o.lp?1:0,o.admin?1:0]}))+'|'+(INNST.vedlTak||2)+'|'+takMin+'|'+proKeys.join(',')+'|'+now;
  VEDL_TASK=true; setTimeout(function(){VEDL_TASK=false},0);
  if(sig===VEDL_CACHE.sig) return VEDL_CACHE.plan;
  var pro={}; proKeys.forEach(function(k){pro[ukeIndex(ukeFraKey(k))]=true});
  var tak=INNST.vedlTak||2, start=ukeIndex(STARTDATO), slutt=Math.max(start+160,now+260), ev=[]; /* v1.74.1: planen ruller alltid fem år fram */
  liste.forEach(function(o){var n=Math.max(1,o.hver||4), st=o.fra?ukeIndex(ukeFraKey(o.fra)):start, sl=o.til?Math.min(slutt,ukeIndex(ukeFraKey(o.til))+1):slutt; for(var w=st;w<sl;w+=n){if(w>=start-1)ev.push({o:o,w:w})}}); /* v1.16: `til` respekteres */
  ev.sort(function(a,b){return a.w-b.w||(b.o.poeng||0)-(a.o.poeng||0)||(a.o.id<b.o.id?-1:1)});
  var last={}, lastMin={}, plan={}; liste.forEach(function(o){plan[o.id]={}});
  OPPG.forEach(function(o){if(o.int==='dato'&&o.aktiv!==false&&(o.kat==='Vedlikehold'||o.kat==='Hytta'||o.kat==='Sesong')&&o.dato){var w=ukeIndex(new Date(o.dato+'T00:00:00'));if(o.kat!=='Sesong')last[w]=(last[w]||0)+1;if(vedlTell(o))lastMin[w]=(lastMin[w]||0)+(o.min||0)}});
  ev.forEach(function(e){var o=e.o, n=Math.max(1,o.hver||4), sl=Math.min(o.slakk||0,Math.floor((n-1)/2)), w=e.w, m=vedlTell(o)?(o.min||0):0;
    if(w<=now){ /* som før: bare framover, tak på antall — sesongoppgavene står fast der de alltid har stått */
      if(o.kat==='Sesong'){if(!plan[o.id][w])plan[o.id][w]=true;return}
      for(var k=0;k<=sl;k++){if((last[w+k]||0)<tak){w=w+k;break}}
    } else {
      var kand=[0]; for(var k2=1;k2<=sl;k2++){kand.push(k2);kand.push(-k2)}
      if(n>=4&&sl<1){kand.push(1);kand.push(-1)} /* prosjekthelg: alt som går hver 4. uke eller sjeldnere kan vike én uke */
      kand=kand.filter(function(k){return e.w+k>now});
      var ok=kand.filter(function(k){return !pro[e.w+k]});
      var valgt=null;
      ok.some(function(k){if(!plan[o.id][e.w+k]&&(lastMin[e.w+k]||0)+m<=takMin){valgt=k;return true}return false});
      if(valgt===null&&ok.length){valgt=ok.filter(function(k){return !plan[o.id][e.w+k]}).sort(function(a,b){return (lastMin[e.w+a]||0)-(lastMin[e.w+b]||0)||Math.abs(a)-Math.abs(b)})[0];}
      if(valgt===null||valgt===undefined)valgt=0;
      w=e.w+valgt;
    }
    if(plan[o.id][w]) return; /* ikke to forekomster av samme oppgave samme uke */
    if(o.kat!=='Sesong')last[w]=(last[w]||0)+1; lastMin[w]=(lastMin[w]||0)+m; plan[o.id][w]=true});
  VEDL_CACHE={sig:sig,plan:plan}; return plan;
}
/* Alle planlagte "slots" for en uke: {o, dag, person, key} */
function planUke(man){
  var idx=ukeIndex(man), key=ukeKey(man), ut=[];
  OPPG.forEach(function(o){
    var dager=dagerIUka(o,man); if(!dager.length) return;
    var hv=hvemUke(o,idx);
    dager.forEach(function(d){hv.forEach(function(p){var dd=(o.dagFor&&o.dagFor[p]!==undefined)?o.dagFor[p]:d; /* v1.54: egen dag per person i en rullering (Anniken tar sin grovbit onsdag) */ ut.push({o:o,dag:dd,person:p,orig:p,key:o.id+'|'+dd+'|'+p})})});
  });
  /* byttet oppgave: dokumentet for uka kan si at «oppgave|dag|fra» er overtatt av en annen */
  var b=(UKER[key]&&UKER[key].bytt)||{}, f=(UKER[key]&&UKER[key].flytt)||{};
  ut=ut.filter(function(s){return !byttDekket(UKER[key],s.o,idx,s.dag,s.orig)}); /* v1.99.0 */
  ut.forEach(function(s){var til=b[s.key];if(til&&PMAP[til]&&til!==s.person){s.person=til;s.byttet=true;s.key=s.o.id+'|'+s.dag+'|'+til}});
  ut.forEach(function(s){var nd=f[s.o.id+'|'+s.dag+'|'+s.orig];if(nd!==undefined&&nd!==null&&nd>=0&&nd<=6&&nd!==s.dag){s.fraDag=s.dag;s.dag=nd;s.flyttet=true;s.key=s.o.id+'|'+nd+'|'+s.person}});
  /* v1.17 fravær: den som er borte har ingen husoppgaver den dagen — de telles heller ikke i planlagt. Huskelapper beholdes. */
  ut=ut.filter(function(s){return s.o.egen||!fravFor(addDays(man,s.dag),s.person)});
  /* utsatt: fjern fra opprinnelig dag i denne uka */
  var us=(UKER[key]&&UKER[key].utsett)||{};
  ut=ut.filter(function(s){var til=us[s.o.id+'|'+(s.flyttet?s.fraDag:s.dag)+'|'+s.orig]||(s.flyttet&&us[s.o.id+'|'+s.dag+'|'+s.orig]);return !til}); /* v1.19: godta også gamle nøkler på den flyttede dagen */
  /* …og legg inn utsatte oppgaver fra ALLE uker som lander i denne uka */
  var manYmd=ymd(man), sonYmd=ymd(addDays(man,6));
  Object.keys(UKER).forEach(function(uk){var u=UKER[uk];if(!u||!u.utsett)return;
    Object.keys(u.utsett).forEach(function(k){var dato=u.utsett[k];if(!dato||dato<manYmd||dato>sonYmd)return;
      var parts=k.split('|');var o=OPPG.filter(function(x){return x.id===parts[0]})[0];if(!o||o.aktiv===false)return;
      var orig=parts[2], person=orig, d=Math.round((new Date(dato+'T00:00:00')-man)/86400000);
      if(byttDekket(u,o,ukeIndex(ukeFraKey(uk)),+parts[1],orig))return; var bt=(u.bytt||{})[k]; if(bt&&PMAP[bt])person=bt; /* v1.99.0: byttet følger med når oppgaven er utsatt */
      if(us[o.id+'|'+d+'|'+orig])return; /* v1.15.1: utsatt videre fra landingsdagen (gamle kjeder) */
      if(!o.egen&&fravFor(dato,person))return; /* v1.28: utsatte oppgaver vises heller ikke på en fraværsdag — de henger videre til personen er hjemme */
      var fraMan=ukeFraKey(uk), fraDato=addDays(fraMan,+parts[1]);
      /* v1.52.2 (Thor 19.10): har en datooppgave fått ny dato etter at den ble utsatt, gjelder den nye datoen — den gamle utsettelsen er foreldet (ga duplikat av antisklimatta) */
      if(o.int==='dato'&&o.dato&&ymd(fraDato)!==o.dato) return;
      /* …og står oppgaven allerede vanlig på samme dag for samme person, vises den bare én gang */
      if(ut.some(function(x){return x.o.id===o.id&&x.dag===d&&x.person===person})) return;
      ut.push({o:o,dag:d,person:person,orig:orig,byttet:person!==orig,utsatt:true,fraUke:uk,fraKey:k,fraDato:fraDato,key:o.id+'|'+d+'|'+person+'|u'+uk+'-'+parts[1]});
    });
  });
  var hp=(UKER[key]&&UKER[key].hopp)||{}; /* v1.43: «Slett bare denne gangen» — forekomsten hoppes over, teller ikke og henger ikke */
  ut=ut.filter(function(s){return !hp[s.key]});
  /* v1.125.0 (Thor 28.12.2026): reserveøkt — o.bareHvis={id,dag}: vises bare når den andre oppgaven sto på planen den dagen, dagen er kommet, og den ikke er hakket av.
     Hakes den av (eller flyttes til senere), forsvinner reserven og varselet dens av seg selv. */
  if(ut.some(function(s){return s.o.bareHvis})){ var idagY=ymd(new Date());
    ut=ut.filter(function(s){ var bh=s.o.bareHvis; if(!bh) return true;
      return ut.some(function(x){return x.o.id===bh.id&&(x.flyttet?x.fraDag:x.dag)===bh.dag&&x.dag<s.dag&&ymd(addDays(man,x.dag))<=idagY&&!erGjort(key,x.key)}) }); }
  return ut;
}
/* v1.99.0 (Thor 15.12.2026): «➜ Anniken» / «➜ Thor» — én voksen tar hele oppgaven. Lagres som bytt på den opprinnelige forekomsten, så det følger med når oppgaven flyttes eller utsettes.
   Står mottakeren alt på den samme oppgaven, vises den ikke to ganger: den andres del er dekket. */
function byttDekket(u,o,idx,dag,orig){ var b=(u&&u.bytt)||{}, til=b[o.id+'|'+dag+'|'+orig]; if(!til||til===orig||!PMAP[til]) return false;
  var bt=b[o.id+'|'+dag+'|'+til]; if(bt&&bt!==til) return false; /* mottakeren har selv gitt sin del videre */
  var hv=hvemUke(o,idx)||[]; return hv.indexOf(til)>=0&&(!o.dagFor||((o.dagFor[til]===undefined?dag:o.dagFor[til])===dag)); }
function voksenSlots(o,ukK,dag){ return planUke(ukeFraKey(ukK)).filter(function(s){return s.o.id===o.id&&s.dag===dag&&(s.person==='thor'||s.person==='anniken')}); }
function slotRef(s,ukK){ if(s.utsatt) return {uke:s.fraUke,k:s.fraKey}; return {uke:ukK,k:s.o.id+'|'+(s.flyttet?s.fraDag:s.dag)+'|'+s.orig}; }
function kanSendes(o){ return !!o&&!o.tur&&o.kat!=='Trening'; }
function sendTil(o,ukK,dag,til){ /* til = 'thor' | 'anniken' | 'begge' */
  var refs={}; voksenSlots(o,ukK,dag).forEach(function(s){var r=slotRef(s,ukK), pr=r.k.split('|'); ['thor','anniken'].forEach(function(p){ if(p===pr[2]||(hvemUke(o,ukeIndex(ukeFraKey(r.uke)))||[]).indexOf(p)>=0) refs[r.uke+'/'+pr[0]+'|'+pr[1]+'|'+p]={uke:r.uke,k:pr[0]+'|'+pr[1]+'|'+p,p:p}; })});
  var endr=Object.keys(refs).map(function(x){var r=refs[x], foer=((UKER[r.uke]||{}).bytt||{})[r.k]||null; return {uke:r.uke,k:r.k,foer:foer,etter:(til==='begge'||til===r.p)?null:til}}).filter(function(e){return e.foer!==e.etter});
  if(!endr.length) return;
  function lagre(felt){ var upd={}; endr.forEach(function(e){var u=ukeDoc(e.uke); if(!u.bytt)u.bytt={}; if(e[felt])u.bytt[e.k]=e[felt]; else delete u.bytt[e.k]; upd['uker/'+e.uke+'/bytt/'+e.k]=e[felt]; upd['uker/'+e.uke+'/ts']=new Date().toISOString()});
    lagreLokalt(); tegn(); if(db) db.update(upd).catch(function(){status('Kunne ikke lagre byttet delt.')}); }
  lagre('etter'); angreVis((til==='begge'?'Begge tar: ':'➜ '+PMAP[til].navn+' tar: ')+o.navn,function(){lagre('foer')});
}
function utsett(fraUke,o,dag,person,dato){ dato=ikkeFortid(dato);
  var u=ukeDoc(fraUke); if(!u.utsett)u.utsett={};
  var uk=o.id+'|'+dag+'|'+person;
  if(!dato) delete u.utsett[uk]; else u.utsett[uk]=dato;
  lagreLokalt(); tegn(); toast(dato?'⏭ Utsatt til '+datoNorsk(new Date(dato+'T00:00:00')):'Tilbake til '+DAGER[dag].toLowerCase());
  if(db){var upd={};upd['uker/'+fraUke+'/utsett/'+uk]=dato||null;upd['uker/'+fraUke+'/ts']=new Date().toISOString();db.update(upd).catch(function(e){status('Kunne ikke lagre utsettelsen delt.')})}
}
function flytt(key,o,dag,person,nyDag){
  var u=ukeDoc(key); if(!u.flytt)u.flytt={};
  var fk=o.id+'|'+dag+'|'+person;
  if(nyDag===null||nyDag===dag) delete u.flytt[fk]; else u.flytt[fk]=nyDag;
  lagreLokalt(); tegn(); toast(nyDag===null||nyDag===dag?'Tilbake til '+DAGER[dag].toLowerCase():'→ flyttet til '+DAGER[nyDag].toLowerCase());
  if(db){var upd={};upd['uker/'+key+'/flytt/'+fk]=(nyDag===null||nyDag===dag)?null:nyDag;upd['uker/'+key+'/ts']=new Date().toISOString();db.update(upd).catch(function(e){status('Kunne ikke lagre flyttingen delt.')})}
}
function bytt(key,o,dag,fra,til){
  var u=ukeDoc(key); if(!u.bytt)u.bytt={};
  var bk=o.id+'|'+dag+'|'+fra;
  if(!til||til===fra) delete u.bytt[bk]; else u.bytt[bk]=til;
  lagreLokalt(); tegn(); toast(til&&til!==fra?'⇄ '+PMAP[til].navn+' tar '+o.navn.toLowerCase():'Tilbake til '+PMAP[fra].navn);
  if(db){var upd={};upd['uker/'+key+'/bytt/'+bk]=(til&&til!==fra)?til:null;upd['uker/'+key+'/ts']=new Date().toISOString();db.update(upd).catch(function(e){status('Kunne ikke lagre byttet delt.')})}
}

/* ---------- tilstand ---------- */
var OPPG=JSON.parse(JSON.stringify(SEED));
var INNST=JSON.parse(JSON.stringify(SEED_INNST));
var UKER={};        /* key -> {gjort:{slotkey:ts}} */
var db=null, dbOk=false, KODE=null;
(function(){try{var q=new URLSearchParams(location.search).get('k');if(q){localStorage.setItem('ft-kode',q)}KODE=localStorage.getItem('ft-kode')}catch(e){}})();
/* Koden og personen blir stående i adressen med vilje: «Legg til på Hjem-skjerm» tar vare på adressen slik den er,
   og en hjemskjerm-app på iPhone/iPad har sitt eget minne, så den må få koden og navnet fra adressen hver gang. */
var NAA=new Date();
/* v1.123.3 (Thor 24.12.2026): en lapp skal aldri kunne legges i fortiden. Leser klokka direkte, ikke NAA, som kan henge på gårsdagen. */
function ikkeFortid(y){ var i=ymd(new Date()); return y&&y<i?i:y }
var visUke=mandag(NAA);
/* ---------- DETALJARKET (v1.13) ---------- */
var AAPNE_PAA_TRYKK=false; /* true = trykk på hele ruta åpner arket i stedet for å hake av (Apple Påminnelser-oppførsel) */
function erVoksen(){return valgt===null||valgt==='thor'||valgt==='anniken'}
/* v1.57 (Thor 22.10): fredag kveld og lørdag er fri. Flytter en voksen noe dit, spør vi én gang om søndag i stedet — et spørsmål, ikke en sperre. */
var FRI_DAGER=[4,5];
function fridagSjekk(dato,fn,o){ if(dagtid(o,dato)){fn(dato);return} fridagSjekk0(dato,function(d){ soneSjekk(d,fn) }); }
function fridagSjekk0(dato,fn){ var dt=new Date(dato+'T12:00:00'), di=(dt.getDay()+6)%7;
  if(!erVoksen()||FRI_DAGER.indexOf(di)<0){fn(dato);return}
  var son=ymd(addDays(dt,6-di)), el=iToppen(document.getElementById('fri-sp'));
  el.innerHTML='<div class="fri-t">'+DAGER[di]+' er fri \u2014 heller s\u00f8ndag '+datoNorsk(new Date(son+'T12:00:00'))+'?</div><div class="fri-k"><button type="button" class="ja">S\u00f8ndag</button><button type="button" class="nei">Behold '+DAGER[di].toLowerCase()+'</button></div>';
  el.classList.add('show');
  el.querySelector('.ja').onclick=function(e){e.stopPropagation();el.classList.remove('show');fn(son)};
  el.querySelector('.nei').onclick=function(e){e.stopPropagation();el.classList.remove('show');fn(dato)};
}
/* v1.84.3 (Thor 23.11.2026): flytter en voksen noe til en dag som alt er oransje eller rød, sier vi fra — samme form som fredag/lørdag-spørsmålet. Et varsel, ikke en sperre. */
function dagLast(p,dato){ var dag=new Date(dato+'T00:00:00'), m=mandag(dag), di=Math.round((dag-m)/86400000), t=0; var key=ukeKey(m); planUke(m).forEach(function(s){ if(s.dag===di&&s.person===p&&!erGjort(key,s.key)) t+=lastMin(s.o,dato); }); return t; } /* v1.91.2: avhuket teller ikke */
/* v1.95.0 (Thor 7.12.2026): prosjektdager — en dag med et steg fra Livsprosjektene (o.lp) eller en prosjekthelg i Året er satt av til prosjektet.
   Vises blå i fargekalenderen og øverst på dagen; flytter en voksen noe dit, spør vi først (fokus). Står begge voksne på prosjektet: ordne barnevakt. */
var PRO_MIN=90; /* minst 1 t 30 med prosjektsteg samme dag */
function prosjektDag(y,cache){ var d=new Date(y+'T00:00:00'), man=mandag(d), di=Math.round((d-man)/86400000), k='p'+ymd(man), U=cache&&cache[k];
  if(!U){ U=[]; for(var i=0;i<7;i++) U.push({navn:[],hv:{},min:0}); try{ var key=ukeKey(man); planUke(man).forEach(function(s){ if(!s.o||!s.o.lp||s.dag<0||s.dag>6) return; var u=U[s.dag]; if(u.navn.indexOf(s.o.navn)<0){ u.navn.push(s.o.navn); u.min+=(s.o.min||0); } u.hv[s.person]=1; }); }catch(e){}
    U.forEach(function(u){ if(u.min<PRO_MIN){ u.navn=[]; u.hv={}; } }); /* små steg (feste sprossene, bestemme kommoden) gjør ikke dagen til en prosjektdag */
    try{ var H=window.AARET_HELG||{}; if(H[ukeKey(man)]==='prosjekt'){ [5,6].forEach(function(j){ if(!U[j].navn.length) U[j].navn.push('Prosjekthelg'); }); } }catch(e){}
    if(cache) cache[k]=U; }
  var u=U[di]; return u.navn.length?{navn:u.navn,begge:!!(u.hv.thor&&u.hv.anniken)}:null; }
function prosjektTekst(pd){ return pd.navn.slice(0,2).join(' · ')+(pd.navn.length>2?' +'+(pd.navn.length-2):''); }
function soneSjekk(dato,fn){ var p=valgt||'thor'; if(!erVoksen()||(p!=='thor'&&p!=='anniken')){fn(dato);return}
  var t=0,Z,pd=null; try{ t=dagLast(p,dato); Z=soner(dato); pd=prosjektDag(dato); }catch(e){ fn(dato); return }
  if(pd&&t<=Z.o){ var dP=new Date(dato+'T12:00:00'), elP=iToppen(document.getElementById('fri-sp'));
    elP.innerHTML='<div class="fri-t">\uD83E\uDDF0 '+DAGER[(dP.getDay()+6)%7]+' '+datoNorsk(dP)+' er prosjektdag</div><div class="fri-u">'+esc(prosjektTekst(pd))+' — hold dagen fri, så prosjektet blir ferdig.</div><div class="fri-k"><button type="button" class="ja">Flytt hit likevel</button><button type="button" class="nei">Velg en annen dag</button></div>';
    elP.classList.add('show');
    elP.querySelector('.ja').onclick=function(e){e.stopPropagation();elP.classList.remove('show');fn(dato)};
    elP.querySelector('.nei').onclick=function(e){e.stopPropagation();elP.classList.remove('show')};
    return; }
  var zs=sone(t,dato); if(zs==='g'||zs==='f'){fn(dato);return}
  if(zs==='y'){ var dY=new Date(dato+'T12:00:00'), elY=iToppen(document.getElementById('fri-sp'));
    elY.innerHTML='<div class="fri-t">\uD83C\uDF3F '+DAGER[(dY.getDay()+6)%7]+' '+datoNorsk(dY)+' er fritid \u2014 alt '+minTxt(t)+' husarbeid</div><div class="fri-u">Det dere legger hit, tar av fritida.</div><div class="fri-k"><button type="button" class="ja">Flytt hit likevel</button><button type="button" class="nei">Velg en annen dag</button></div>';
    elY.classList.add('show');
    elY.querySelector('.ja').onclick=function(e){e.stopPropagation();elY.classList.remove('show');fn(dato)};
    elY.querySelector('.nei').onclick=function(e){e.stopPropagation();elY.classList.remove('show')};
    return; }
  var dt=new Date(dato+'T12:00:00'), di=(dt.getDay()+6)%7, rod=t>Z.o, el=iToppen(document.getElementById('fri-sp'));
  el.innerHTML='<div class="fri-t">'+(rod?'\uD83D\uDD34':'\uD83D\uDFE0')+' '+DAGER[di]+' '+datoNorsk(dt)+' er alt '+(rod?'r\u00f8d':'oransje')+' ('+minTxt(t)+')'+(pd?' \u00b7 \uD83E\uDDF0 prosjektdag':'')+'</div><div class="fri-k"><button type="button" class="ja">Flytt hit likevel</button><button type="button" class="nei">Velg en annen dag</button></div>';
  el.classList.add('show');
  el.querySelector('.ja').onclick=function(e){e.stopPropagation();el.classList.remove('show');fn(dato)};
  el.querySelector('.nei').onclick=function(e){e.stopPropagation();el.classList.remove('show')};
}
/* v1.85.0 (Thor 23.11.2026): fargekalender — trykk på en dato, så ser du om dagene er grønne, oransje eller røde før du flytter.
   Erstatter telefonens datovelger på flytt-/utsett-/ny-oppgave-feltene. Fargen er husarbeidet for den voksne (i oversikten: den travleste av Thor og Anniken). */
function fdPers(p){ p=p||valgt; if(p==='thor'||p==='anniken') return [p]; if(p===null||p===undefined) return ['thor','anniken']; return []; }
function fdUke(cache,man){ var k=ymd(man); if(cache[k]) return cache[k]; var L={thor:[0,0,0,0,0,0,0],anniken:[0,0,0,0,0,0,0]};
  try{ var key=ukeKey(man); planUke(man).forEach(function(s){ if(L[s.person]&&s.dag>=0&&s.dag<7&&!erGjort(key,s.key)) L[s.person][s.dag]+=lastMin(s.o,ymd(addDays(man,s.dag))); }); }catch(e){} /* v1.91.2 (Thor 6.12): bare det som står igjen — avhuket teller ikke i fargen */
  return (cache[k]=L); }
function fdDag(cache,y,ps){ var d=new Date(y+'T00:00:00'), man=mandag(d), di=Math.round((d-man)/86400000), U=fdUke(cache,man), Z=soner(y), best=null;
  var R=SONE_R; ps.forEach(function(p){ var t=U[p][di], z=sone(t,y); if(!best||R[z]>R[best.z]||(R[z]===R[best.z]&&t>best.t)) best={p:p,t:t,z:z}; });
  return {best:best,per:ps.map(function(p){return {p:p,t:U[p][di]}})}; }
function fdKal(inp,pFn){
  if(!inp||inp._fd) return; inp._fd=1;
  var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
  var btn=document.createElement('button'); btn.type='button'; btn.className='fd-btn'+(inp.className?' '+inp.className:'');
  function lab(){ var v=desc.get.call(inp); if(v){ var d=new Date(v+'T12:00:00'); btn.textContent='📅 '+DAGK[(d.getDay()+6)%7]+' '+datoNorsk(d)+(d.getFullYear()!==NAA.getFullYear()?d.getFullYear():''); } else btn.textContent='📅 Velg dato'; }
  Object.defineProperty(inp,'value',{configurable:true,get:function(){return desc.get.call(inp)},set:function(v){desc.set.call(inp,v);lab()}});
  inp.style.display='none'; inp.parentNode.insertBefore(btn,inp.nextSibling); lab();
  btn.onclick=function(e){ e.stopPropagation(); e.preventDefault(); fdAapne(inp,pFn?pFn():undefined); };
}
function fdAapne(inp,p){
  var host=(inp.closest&&inp.closest('dialog'))||document.body, ps=fdPers(p), cache={};
  var min=ikkeFortid(inp.min||'0'), maks=inp.max||'', valgtY=inp.value||'', vis=new Date((valgtY||ymd(NAA))+'T12:00:00'); vis=new Date(vis.getFullYear(),vis.getMonth(),1);
  var MND=['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];
  var bg=document.createElement('div'); bg.className='fd-bg'; var ark=document.createElement('div'); ark.className='fd-ark'; ark.setAttribute('role','dialog'); bg.appendChild(ark); host.appendChild(bg);
  function lukk(){ bg.remove(); }
  bg.onclick=function(e){ e.stopPropagation(); if(e.target===bg) lukk(); };
  ark.onclick=function(e){ e.stopPropagation(); };
  function info(y){ if(!y) return ps.length?'Trykk på en dag for å se belastningen.':'Velg en dag.';
    var d=new Date(y+'T12:00:00'), t=DAGER[(d.getDay()+6)%7]+' '+datoNorsk(d);
    if(!ps.length) return t; var r=fdDag(cache,y,ps), Z={f:'🌿 fritid',g:'🟢 grønn',y:'🟡 bruker av fritida',o:'🟠 oransje',r:'🔴 rød'};
    var pd=prosjektDag(y,cache);
    return '<b>'+t+'</b> · '+Z[r.best.z]+(pd?' · \uD83E\uDDF0 prosjektdag':'')+'<br>'+r.per.map(function(x){return (PMAP[x.p]?PMAP[x.p].navn:x.p)+' '+(x.t?minTxt(x.t):'ingenting')}).join(' · ')+(pd?'<br>\uD83E\uDDF0 '+esc(prosjektTekst(pd))+(pd.begge?' — dere er begge med: ordne barnevakt':''):''); }
  function tegn(){
    var h='<div class="fd-hode"><button type="button" class="fd-nav" data-n="-1" aria-label="Forrige måned">‹</button><b>'+MND[vis.getMonth()]+' '+vis.getFullYear()+'</b><button type="button" class="fd-nav" data-n="1" aria-label="Neste måned">›</button></div><div class="fd-grid">';
    DAGK.forEach(function(k){h+='<span class="fd-uk">'+k+'</span>'});
    var forste=new Date(vis.getFullYear(),vis.getMonth(),1), off=(forste.getDay()+6)%7, n=new Date(vis.getFullYear(),vis.getMonth()+1,0).getDate(), idag=ymd(NAA);
    for(var i=0;i<off;i++) h+='<span></span>';
    for(var dd=1;dd<=n;dd++){ var y=ymd(new Date(vis.getFullYear(),vis.getMonth(),dd)), av=(min&&y<min)||(maks&&y>maks), cls='fd-d', sub='';
      if(!av&&ps.length){ var r=fdDag(cache,y,ps); cls+=' z'+r.best.z; if(prosjektDag(y,cache)) cls+=' zp'; if(r.best.t) sub=minTxt(r.best.t).replace(' min','m').replace(' t ','t').replace(' t','t'); }
      if(av) cls+=' av'; if(y===idag) cls+=' idag'; if(y===valgtY) cls+=' valgt';
      h+='<button type="button" class="'+cls+'" data-y="'+y+'"'+(av?' disabled':'')+'><span>'+dd+'</span><small>'+sub+'</small></button>'; }
    h+='</div>'+(ps.length?'<div class="fd-leg"><i class="zg"></i>grønn <i class="zf"></i>fritid <i class="zy"></i>fritid brukes <i class="zo"></i>oransje <i class="zr"></i>rød <i class="zp"></i>prosjekt · husarbeid '+(ps.length>1?'(den travleste av dere)':'for '+(PMAP[ps[0]]?PMAP[ps[0]].navn:ps[0]))+'</div>':'')
      +'<div class="fd-info">'+info(valgtY)+'</div><div class="fd-k"><button type="button" class="fd-avb">Avbryt</button><button type="button" class="fd-ok"'+(valgtY&&valgtY!==inp.value?'':' disabled')+'>'+(valgtY&&valgtY!==inp.value?'✓ Velg '+DAGK[(new Date(valgtY+'T12:00:00').getDay()+6)%7]+' '+datoNorsk(new Date(valgtY+'T12:00:00')):'Velg')+'</button></div>';
    ark.innerHTML=h;
    ark.querySelectorAll('.fd-nav').forEach(function(b){b.onclick=function(){vis=new Date(vis.getFullYear(),vis.getMonth()+(+b.dataset.n),1);tegn()}});
    ark.querySelectorAll('.fd-d').forEach(function(b){b.onclick=function(){valgtY=b.dataset.y;tegn()}});
    ark.querySelector('.fd-avb').onclick=lukk;
    ark.querySelector('.fd-ok').onclick=function(){ if(!valgtY) return; lukk(); inp.value=valgtY; inp.dispatchEvent(new Event('change',{bubbles:false})); };
  }
  tegn();
}
try{ fdKal(document.getElementById('f-dato')); }catch(e){}
/* v1.60 (Thor 24.10): handleliste i notatet — «## Butikk» gir overskrift, «- [ ] vare» gir avkrysning som lagres på oppgaven (o.avkr) */
function slHash(t){var h=0;t=String(t).trim().toLowerCase();for(var i=0;i<t.length;i++){h=((h<<5)-h+t.charCodeAt(i))|0}return 'v'+(h>>>0).toString(36)}
function slVarer(n){var ut=[];String(n||'').split('\n').forEach(function(l){var m=l.match(/^\s*[-•*]\s*\[( |x|X)?\]\s*(.+)$/);if(m)ut.push(m[2].trim())});return ut}
function slStatus(o){var v=slVarer(o.notat);if(!v.length)return null;var a=o.avkr||{},n=v.filter(function(t){return a[slHash(t)]}).length;return {n:n,av:v.length}}
function slHtml(o){var a=o.avkr||{},h='';String(o.notat||'').split('\n').forEach(function(l){
    var m=l.match(/^\s*[-•*]\s*\[( |x|X)?\]\s*(.+)$/), b=l.match(/^\s*##\s*(.+)$/);
    if(m){var t=m[2].trim(),k=slHash(t),ok=!!a[k];h+='<label class="sl-vare'+(ok?' ok':'')+'"><input type="checkbox" data-sl="'+k+'"'+(ok?' checked':'')+'><span>'+lenkTekst(t)+'</span></label>'}
    else if(b){h+='<div class="sl-butikk">'+esc(b[1].trim())+'</div>'}
    else if(l.trim()){h+='<p class="sl-txt">'+lenkTekst(l.trim())+'</p>'}});
  return h}
function kortNotat(t){t=String(t).replace(/\s+/g,' ').trim();return t.length>58?t.slice(0,58)+'…':t}
function arkKnapp(o){return ''} /* v1.71 (Thor 7.11): ingen ⓘ/⋯-knapp på rutene — trykk på teksten åpner arket; sveip gir flytt/slett */
function tileOid(b){return ((b.dataset.s||(b.dataset.f||'').split(',')[0])||'').split('|')[0]}
/* v1.44 (Thor 19.10.2026): hvor ofte står på ruta for alt som ikke er daglige rutiner — bare info, rytmen styres av Bjørn */
function rytmeKort(o){ if(o.ikkeSammeUke) return '2 av 3 uker';
  if(o.int==='folger') return (o.hverN===3?'hver 3.':o.hverN>3?'hver '+o.hverN+'.':'annenhver')+' gang søppelet går ut';
  if(o.int==='uke') return 'hver uke';
  var n={'2uke':2,'3uke':3,'4uke':4}[o.int]; if(n) return 'hver '+n+'. uke';
  if(o.int==='kvartal') return 'hver 3. måned';
  if(o.int==='uker'){var h=o.hver||1; return h===1?'hver uke':h===13?'hver 3. måned':h===26?'hvert halvår':h===52?'én gang i året':'hver '+h+'. uke'}
  return '';
}
function rytmeTekst(o){
  var d=DAGER[o.dag===undefined?3:o.dag].toLowerCase();
  if(o.int==='daglig')return 'hver dag';
  if(o.int==='annenhver')return 'annenhver dag';
  if(o.int==='hverdag')return 'mandag til fredag';
  if(o.int==='dager')return (o.dager||[]).map(function(x){return DAGER[x].slice(0,3).toLowerCase()}).join(', ')||'faste dager';
  if(o.int==='dato')return o.dato?('én gang: '+datoNorsk(new Date(o.dato+'T00:00:00'))+o.dato.slice(0,4)):'én gang';
  var k=rytmeKort(o); return k?k+', '+d:(o.int||'');
}
/* v1.126.0 (Thor 29.12.2026): nettadresser i notater blir trykkbare og vises kort som «nettsted ↗». Bare http(s) og www; resten escapes som før. */
function lenkTekst(t){ return String(t||'').split(/((?:https?:\/\/|www\.)[^\s<>"]+)/i).map(function(x,i){ if(i%2===0) return esc(x);
  var hale=''; for(;;){ var c=x.slice(-1); if(/[.,;:!?'»”*]/.test(c)||(c===')'&&x.split(')').length>x.split('(').length)){ hale=c+hale; x=x.slice(0,-1); } else break; }
  var u=/^www\./i.test(x)?'https://'+x:x, vert=''; try{ vert=new URL(u).hostname.replace(/^www\./,''); }catch(e){}
  if(!vert) return esc(x+hale);
  return '<a class="notatlenke" href="'+esc(u)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()">'+esc(vert)+' \u2197</a>'+esc(hale); }).join(''); }
function slVis(o,les){ var st=slStatus(o); les.classList.toggle('sl',!!st); var lb=document.getElementById('ark-lbl'); if(lb) lb.textContent=st?'Handleliste':'Notat';
  if(!st){les.innerHTML=lenkTekst(o.notat);return}
  les.innerHTML='<div class="sl-prog">🛒 <b>'+st.n+' av '+st.av+'</b> kjøpt</div>'+slHtml(o);
  les.querySelectorAll('input[data-sl]').forEach(function(cb){cb.onchange=function(e){e.stopPropagation(); o.avkr=o.avkr||{}; var k=cb.dataset.sl;
    if(cb.checked)o.avkr[k]=Date.now(); else delete o.avkr[k]; cb.parentNode.classList.toggle('ok',cb.checked);
    var s2=slStatus(o); var pr=les.querySelector('.sl-prog b'); if(pr&&s2) pr.textContent=s2.n+' av '+s2.av;
    try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(er){}
    if(db){db.child('oppgaver/'+o.id+'/avkr/'+k).set(cb.checked?o.avkr[k]:null).catch(function(){status('Kunne ikke lagre delt — ligger på denne enheten.')})}
    tegn(); }; });
}
/* v1.87: lange notater klappes sammen — trykk på teksten eller «Vis hele ▾» for å åpne. Handlelista (sl) klappes aldri, den skal hakes av. */
function arkFold(les){ var bx=document.getElementById('ark-lesboks'), fb=document.getElementById('ark-fold'); if(!bx||!fb) return;
  bx.classList.remove('klapp'); fb.hidden=true; fb.setAttribute('aria-expanded','false');
  var lb=document.getElementById('ark-lbl'); if(lb) lb.style.display=les.classList.contains('sl')?'':'none'; /* «Notat»-merket tar plass uten å si noe; handlelista og skrivefeltet beholder det */
  if(les.hidden||les.classList.contains('sl')) return;
  requestAnimationFrame(function(){ var lh=parseFloat(getComputedStyle(les).lineHeight)||23; if(les.scrollHeight<=lh*4.6) return;
    bx.classList.add('klapp'); fb.hidden=false; fb.textContent='Vis hele ▾'; });
  fb.onclick=function(e){ e.stopPropagation(); var aapen=!bx.classList.toggle('klapp'); fb.textContent=aapen?'Vis mindre ▴':'Vis hele ▾'; fb.setAttribute('aria-expanded',aapen?'true':'false'); };
  bx.onclick=function(e){ if(bx.classList.contains('klapp')&&!e.target.closest('a,button,input,label')){ fb.click(); } };
}
function aapneArk(id,knapp){
  if(!arkInit())return;
  var o=OPPG.filter(function(x){return x.id===id})[0]; if(!o)return;
  var voksen=erVoksen();
  document.getElementById('ark-ik').textContent=o.ikon||'🧺';
  document.getElementById('ark-navn').textContent=o.navn;
  var ni=document.getElementById('ark-navn-inn'); /* v1.29.1 (Thor 17.10): voksne kan endre selve teksten i arket, ikke bare notatet */
  if(ni){ var kanNavn=erVoksen()&&!o.tur; ni.hidden=!kanNavn; document.getElementById('ark-navn').hidden=kanNavn; ni.value=o.navn||'';
    /* v1.45 (Thor 19.10): tittelen vokser med teksten, så hele er synlig og kan endres på telefonen — Enter avslutter i stedet for linjeskift */
    var vokse=function(){ni.style.height='auto';ni.style.height=(ni.scrollHeight+2)+'px'};
    ni.oninput=vokse; ni.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();ni.blur()}}; setTimeout(vokse,0); }
  var hvem=(o.rull&&o.rull.length?o.rull:(o.hvem||[])).map(function(h){return (PMAP[h]||{navn:h}).navn}).join(', ');
  var bit=[rytmeTekstEff(o)];
  if(o.slakk)bit.push('kan flyttes '+o.slakk+' dag'+(o.slakk>1?'er':''));
  if(hvem)bit.push(hvem);
  if(o.min)bit.push(o.min+' min');
  if(o.poeng)bit.push(o.poeng+' poeng');
  if(o.minn&&o.minn.tid&&!(erVoksen()&&!o.tur))bit.push('\u23F0 minner kl. '+o.minn.tid+((o.minn.til||[]).length>1?' \u2014 begge':''));
  document.getElementById('ark-meta').innerHTML=bit.map(function(x){return '<span>'+esc(x)+'</span>'}).join('');
  document.getElementById('ark-lenkerad').innerHTML=o.lenke?'<a class="ark-lenkeknapp" href="'+esc(o.lenke)+'" target="_blank" rel="noopener">'+esc(o.lenkenavn||'Åpne')+' →</a>':'';
  var les=document.getElementById('ark-les'), ta=document.getElementById('ark-notat'), lag=document.getElementById('ark-lagre');
  var lbl=document.getElementById('ark-lbl');
  lbl.hidden=!(o.notat||voksen);
  var avb=document.getElementById('ark-avbryt'); if(avb){avb.textContent=voksen?'Avbryt':'Lukk'; avb.classList.toggle('lukk',!voksen)}
  /* v1.58 (Thor 23.10): notatet vises som lesbar tekst — «Endre» åpner skrivefeltet, som vokser med innholdet */
  var endre=document.getElementById('ark-endre'); function taVokse(){ta.style.height='auto';ta.style.height=Math.max(ta.value?96:52,ta.scrollHeight+4)+'px'}
  ta.oninput=taVokse;
  if(endre) endre.onclick=function(e){e.stopPropagation();les.hidden=true;endre.hidden=true;var fb=document.getElementById('ark-fold'); if(fb) fb.hidden=true; var bx=document.getElementById('ark-lesboks'); if(bx) bx.classList.remove('klapp'); ta.hidden=false;taVokse();ta.focus()};
  if(voksen){var harN=!!(o.notat&&o.notat.trim()); les.hidden=!harN; slVis(o,les); if(endre) endre.hidden=!harN; ta.hidden=harN; lag.hidden=false; ta.value=o.notat||''; if(!harN) setTimeout(taVokse,0);
    document.getElementById('ark-hint').textContent='Linjeskift blir egne linjer. Lagre skriver til alle enhetene.'}
  else{les.hidden=false;ta.hidden=true;lag.hidden=true;slVis(o,les); if(endre) endre.hidden=true;
    document.getElementById('ark-hint').textContent='Flytt dagen eller bytt til en annen rett over her.'}
  arkFold(les);
  var d=document.getElementById('ark');
  byggDagrad(o,knapp,d);
  document.getElementById('ark-handling').innerHTML=''; /* v1.19: bytt-raden ligger i dagvelgeren */
  byggArkBilder(o); byggArkMinn(o); byggArkSlett(o,arkForekomst(knapp));
  d.dataset.id=id;
  if(!d.open)d.showModal();
}
/* v1.53.3: lås siden bak et åpent ark (iOS ruller ellers bakgrunnen) */
var LAAS_Y=0;
var DLG_STAKK=[];
function laasSide(paa){var b=document.body; if(paa){ if(b.classList.contains('side-laast')) return; LAAS_Y=window.scrollY||0; b.style.top=(-LAAS_Y)+'px'; b.classList.add('side-laast'); }
  else{ if(!b.classList.contains('side-laast')) return; if(document.querySelector('dialog[open]')) return; b.classList.remove('side-laast'); b.style.top=''; window.scrollTo(0,LAAS_Y); }}
(function(){ if(!window.HTMLDialogElement) return; var orig=HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal=function(){ laasSide(true); var r=orig.apply(this,arguments); var me=this; DLG_STAKK=DLG_STAKK.filter(function(x){return x!==me}); DLG_STAKK.push(me); if(!this.__laasBundet){ this.__laasBundet=true; this.addEventListener('close',function(){ DLG_STAKK=DLG_STAKK.filter(function(x){return x!==me}); setTimeout(function(){laasSide(false)},0) }); } return r; }; })();
/* v1.91.1 (Thor 04.12.2026): et åpent ark (ny huskelapp, detaljarket, søket, borte) ligger i nettleserens «øverste lag» — over alt annet uansett z-index.
   Spørsmålet om fri dag / full dag, toasten og «Angre» lå i <body> og havnet BAK arket, uten å kunne trykkes. Nå flyttes de inn i det øverste åpne arket
   hver gang de vises (og tilbake til body når ingen ark er åpne). Alt nytt som skal vises over et ark, skal gå gjennom iToppen(). */
function iToppen(el){ if(!el) return el; var d=null; for(var i=DLG_STAKK.length-1;i>=0;i--){ if(DLG_STAKK[i].open){ d=DLG_STAKK[i]; break; } }
  if(!d){ var aa=document.querySelectorAll('dialog[open]'); if(aa.length) d=aa[aa.length-1]; } var h=d||document.body; if(el.parentNode!==h) h.appendChild(el); return el; }
function arkTb(knapp){return knapp&&knapp.parentNode?knapp.parentNode.querySelector('.tb'):null}
function nesteAv(pred,etter){ /* v1.15: neste planlagte dato (strengt etter «etter») for en aktiv oppgave som oppfyller pred */
  var man=mandag(NAA), best=null;
  OPPG.forEach(function(o){ if(o.aktiv===false||!pred(o)) return;
    for(var w=0;w<10;w++){ var m=addDays(man,7*w), dg=dagerIUka(o,m);
      for(var i=0;i<dg.length;i++){ var d=addDays(m,dg[i]); if(d<=etter) continue; if(!best||d<best) best=d; }
      if(best&&best<addDays(man,7*(w+1))) break; } });
  return best;
}
/* v1.128.0 (Thor 30.12.2026): sesongreserve — o.reserve er en liste med avtalte reservedager for en sesongoppgave, i rekkefølge:
   en dato ('2027-07-21') eller en uke og dag som gjelder hvert år ('W28-3', 0 = mandag). Knappen viser neste dag etter den oppgaven står på nå.
   For oppgaver som går igjen, foreslås aldri en dag så sent at den møter neste vanlige runde. Uten o.reserve gjelder lørdagsluka som før. */
var MND_LANG=['januar','februar','mars','april','mai','juni','juli','august','september','oktober','november','desember'];
function nesteReserve(o,etter,rundeFra){ var l=o.reserve?[].concat(o.reserve):[], best=null, i1=ymd(addDays(new Date(),1));
  l.forEach(function(r){ var kand=[], m=/^W(\d{1,2})-([0-6])$/.exec(r);
    if(m){ var aar=+etter.slice(0,4); [aar,aar+1].forEach(function(a){ kand.push(ymd(addDays(ukeFraKey(a+'-W'+('0'+m[1]).slice(-2)),+m[2]))) }) }
    else if(/^\d{4}-\d\d-\d\d$/.test(r)) kand.push(r);
    kand.forEach(function(y){ if(y>etter&&y>=i1&&(!best||y<best)) best=y }); });
  if(best&&o.int==='uker'&&rundeFra&&best>ymd(addDays(new Date(rundeFra+'T12:00:00'),((o.hver||4)-8)*7))) return null;
  return best; }
function byggDagrad(o,knapp,d){ /* v1.15: én dagvelger for alle typer — hurtigknapper, dagene denne uka, valgfri dato.
   Regelen: alle valg er EKTE datoer. En rute som henger igjen flyttes til denne uka, aldri innenfor uka den kom fra (feilen i 1.14). */
  var rad=document.getElementById('ark-dagrad'); rad.innerHTML=''; document.getElementById('ark-reserve').innerHTML=''; /* v1.128.1: reserveknappen står rett under tittelen */
  var tb=arkTb(knapp); if(!tb){return}
  var ds=tb.dataset, i0=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate()), manNaa=mandag(NAA), keyNaa=ukeKey(manNaa), dIdx=(NAA.getDay()+6)%7;
  var naaDato = o.int==='dato' ? (o.dato||ymd(NAA)) : (ds.k===keyNaa ? ymd(addDays(manNaa,+ds.d)) : null);
  function gaaTil(dato){fridagSjekk(dato,gaaTil0,o)} /* v1.57: fredag/lørdag → spør om søndag */
  function gaaTil0(dato){ /* dato = ymd */
    if(o.int==='dato'){settDagFor(o,ds,dato);return}
    if(ds.uts){var p=ds.utsk.split('|');(o.samarbeid?samPers(o,null,null,p[2]):[p[2]]).forEach(function(pp){utsett(ds.uts,o,+p[1],pp,dato)});return}
    var diff=Math.round((new Date(dato+'T00:00:00')-manNaa)/86400000), ps=o.samarbeid?samPers(o,ds.k,+ds.dag0,ds.fra):[ds.fra]; /* v1.26: samarbeid følger den som flytter */
    if(ds.k===keyNaa&&!ds.forfalt&&diff>=0&&diff<=6){ps.forEach(function(pp){flytt(ds.k,o,+ds.dag0,pp,diff===+ds.dag0?null:diff)})}
    else ps.forEach(function(pp){utsett(ds.k,o,+ds.dag0,pp,dato)});
  }
  /* v1.17.1: hvor mange oppgaver personen alt har på en dag (planlagte + det som er utsatt dit) — vises i dagvalget så ingen dag hoper seg opp */
  function antallDag(person,y){var dt=new Date(y+'T00:00:00'),m=mandag(dt),di=Math.round((dt-m)/86400000);return planUke(m).filter(function(x){return x.person===person&&x.dag===di&&!erRutine(x.o)}).length}
  function knapp2(v,tekst,naa,fn,cls){var k=document.createElement('button');k.type='button';k.textContent=tekst;if(cls)k.className=cls;
    if(naa)k.className=(cls?cls+' ':'')+'naa';k.onclick=function(ev){ev.stopPropagation();d.close();setTimeout(fn,0)};v.appendChild(k);return k}
  function seksjon(tekst){var l=document.createElement('span');l.className='ark-lbl';l.textContent=tekst;rad.appendChild(l);var v=document.createElement('div');v.className='dagrad';rad.appendChild(v);return v}
  /* A — hurtigknapper: dagene rett fram, lørdagsøkta, neste gang i samme kategori, kontortid */
  /* v1.19 (Thor 13.10): dagvelgeren tok for mye plass — bare i morgen, om 2 dager og kalender; antall per dag vises som før */
  var v=seksjon('Flytt til'), brukt={};
  function hkn(tekst,dato){ var y=ymd(dato); if(brukt[y]||y===naaDato) return; brukt[y]=1; var n=antallDag(ds.naa||ds.fra||valgt||'thor',y);
    var k=knapp2(v,tekst+' · '+DAGK[(dato.getDay()+6)%7]+' '+datoNorsk(dato)+(n?' ·'+n:''),false,function(){gaaTil(y)}); if(n>=3)k.classList.add('full'); }
  /* v1.22 (Thor 15.10): backup-luka — lørdagen er fast reservedag for det som ryker i uka (torsdagstimen, bilvasken).
     Står først og tydelig: åpne oppgaven, trykk én gang, så ligger den på lørdagsblokken uten at noen må tenke dato. */
  var ocR=arkForekomst(knapp), resY=erVoksen()&&o.reserve?nesteReserve(o,ocR?ymd(ocR.dato):(naaDato||ymd(i0)),ds.uts?ymd(addDays(ukeFraKey(ds.uts),+ds.utsk.split('|')[1])):(ds.k?ymd(addDays(ukeFraKey(ds.k),+ds.dag0)):null)):null;
  if(resY){ var rd=new Date(resY+'T12:00:00'); brukt[resY]=1;
    knapp2(document.getElementById('ark-reserve'),'\u21AA Ta den i '+MND_LANG[rd.getMonth()]+(rd.getFullYear()!==NAA.getFullYear()?' '+rd.getFullYear():'')+' \u00B7 '+DAGK[(rd.getDay()+6)%7]+' '+datoNorsk(rd),false,function(){soneSjekk(resY,gaaTil0)},'backup reserve'); }
  else (function(){ var bd=(o.luka==='bil'?(INNST.backupDagBil===undefined?6:INNST.backupDagBil):(INNST.backupDag===undefined?5:INNST.backupDag)), b=addDays(i0,1); /* v1.24: hus = lørdag, bil = søndag */ while(((b.getDay()+6)%7)!==bd) b=addDays(b,1);
    var y=ymd(b); if(y===naaDato) return; brukt[y]=1; var n=antallDag(ds.naa||ds.fra||valgt||'thor',y);
    var k=knapp2(v,'\u21AA Backup-luka · '+DAGK[bd]+' '+datoNorsk(b)+(n?' ·'+n:''),false,function(){gaaTil(y);setTimeout(function(){toast('Lagt på backup-luka '+DAGK[bd]+' '+datoNorsk(b))},50)},'backup'); })();
  hkn('I morgen',addDays(i0,1)); hkn('Om 2 dager',addDays(i0,2));
  /* v1.50 (Thor 19.10): datovelgeren viser dagen oppgaven står på nå, og flytter først når du trykker «✓ Flytt til …» */
  var oc=arkForekomst(knapp), vist=oc?ymd(oc.dato):(naaDato||ymd(i0)), vd=new Date(vist+'T12:00:00');
  var drad=document.createElement('div'); drad.className='dato-rad';
  var dl=document.createElement('div'); dl.className='dato-naa'; dl.textContent='Står nå: '+DAGER[(vd.getDay()+6)%7].toLowerCase()+' '+datoNorsk(vd)+' · velg en annen dato:'; drad.appendChild(dl);
  var di=document.createElement('input'); di.type='date'; di.value=vist; di.min=ymd(i0); di.setAttribute('aria-label','Velg dato');
  var ok=document.createElement('button'); ok.type='button'; ok.className='dato-ok'; ok.hidden=true;
  di.onclick=function(e){e.stopPropagation()};
  di.onchange=function(e){e.stopPropagation(); if(!di.value||di.value===vist){ok.hidden=true;return}
    var nd=new Date(di.value+'T12:00:00'); ok.textContent='✓ Flytt til '+DAGER[(nd.getDay()+6)%7].toLowerCase()+' '+datoNorsk(nd); ok.hidden=false};
  ok.onclick=function(e){e.stopPropagation(); var val=di.value; if(!val) return; d.close(); setTimeout(function(){gaaTil(val)},0)};
  drad.appendChild(di); drad.appendChild(ok); v.appendChild(drad); fdKal(di,function(){return ds.naa||ds.fra||valgt});
  /* v1.99.0: hvem av de voksne tar den — virker også når oppgaven er utsatt eller henger igjen */
  var vs=erVoksen()&&kanSendes(o)&&ds.k?voksenSlots(o,ds.k,+ds.d):[];
  if(vs.length){ var sv=seksjon('Hvem tar den'), hvS=hvemUke(o,ukeIndex(ukeFraKey(slotRef(vs[0],ds.k).uke)))||[], delt=hvS.indexOf('thor')>=0&&hvS.indexOf('anniken')>=0;
    var naaP=vs.length>1?'begge':vs[0].person;
    ['thor','anniken'].concat(delt?['begge']:[]).forEach(function(q){ var k=knapp2(sv,q==='begge'?'Begge':(q===naaP?'✓ ':'➜ ')+PMAP[q].navn,q===naaP,function(){sendTil(o,ds.k,+ds.d,q)},'pers'); if(q==='begge'&&naaP==='begge')k.textContent='✓ Begge'; k.setAttribute('data-send',q); k.style.setProperty('--pc',q==='begge'?'var(--accent)':PMAP[q].farge); }); }
  /* bytt til en annen — rett i arket (ikke for utsatte/forfalte ruter: der finnes ingen ukenøkkel å bytte på) */
  if(!ds.uts&&!ds.forfalt&&ds.k&&ds.fra){ var bv=seksjon('Bytt til');
    PERS.forEach(function(p){ if(p.id===(ds.naa||ds.fra)||(vs.length&&(p.id==='thor'||p.id==='anniken'))) return; var k=knapp2(bv,(p.id===ds.fra?'\u21A9 ':'')+p.dyr+' '+p.navn,false,function(){bytt(ds.k,o,+ds.dag0,ds.fra,p.id)},'pers'); k.style.setProperty('--pc',p.farge); }); }
}
/* v1.26 SAMARBEID (Thor 17.10): oppgaver de voksne setter i gang og barna er med på (sykkelvask, sengeskift, sesongbytte).
   Flytter én den, flytter den seg for alle på den — og hos barna kan den aldri henge igjen. */
/* v1.56.1 (Thor 19.10): en utsatt forekomst har nøkkelen id|dag|person|u<uke>-<dag>. Felleshaking (samarbeid/tur) må beholde halen,
   ellers havner haken på en nøkkel ingen rute viser (sengetøyet på hovedsoverommet lot seg ikke hake av). */
function slotFor(pr,pp){return [pr[0],pr[1],pp].concat(pr.slice(3)).join('|')}
function samPersSlot(o,ukK,pr){
  var hale=pr.slice(3).join('|'); if(!hale) return samPers(o,ukK,+pr[1],pr[2]);
  var ut=[]; planUke(ukeFraKey(ukK)).forEach(function(s){ if(s.utsatt&&s.o.id===o.id&&s.dag===+pr[1]&&s.key.split('|').slice(3).join('|')===hale&&ut.indexOf(s.orig)<0) ut.push(s.orig) });
  if(ut.indexOf(pr[2])<0) ut.push(pr[2]);
  return ut;
}
function samPers(o,ukK,dag0,fallback){
  var ut=[];
  if(ukK){ planUke(ukeFraKey(ukK)).forEach(function(s){ if(s.o.id===o.id&&!s.utsatt&&(s.flyttet?s.fraDag:s.dag)===dag0&&ut.indexOf(s.orig)<0) ut.push(s.orig) }); }
  else (o.hvem||[]).concat(o.rull||[]).forEach(function(p){ if(ut.indexOf(p)<0) ut.push(p) });
  if(fallback&&ut.indexOf(fallback)<0) ut.push(fallback);
  return ut;
}
function settDagFor(o,ds,dato){ dato=ikkeFortid(dato);
  if(o.egen){ /* huskelapp: den flyttes, den «utsettes» ikke — datoen er hele oppgaven */
    if(ds.uts)utsett(ds.k,o,+ds.dag0,ds.fra,null);
    var gml=o.dato; angreVis('Flyttet: '+o.navn,function(){o.dato=gml; lagreOppg(o); tegn()});
    o.dato=dato; o.ts=new Date().toISOString();
    try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(e){}
    if(db){var dok=JSON.parse(JSON.stringify(o));if(!dok.rull)delete dok.rull;db.child('oppgaver/'+o.id).set(dok).catch(function(){status('Kunne ikke lagre delt.')})}
    tegn(); toast('Flyttet til '+datoNorsk(new Date(dato+'T00:00:00')));
  } else { /* v1.16: en engangsoppgave med flere på laget (brannøvelsen, hageøkta) er ÉN hendelse — flyttes den for én, flyttes den for alle */
    var alle=(o.int==='dato'&&(o.hvem||[]).length>1)?o.hvem.slice():[ds.fra];
    if(ds.uts){ /* v1.15.1: allerede utsatt — flytt den opprinnelige utsettelsen, ikke lag en ny kjede fra landingsdagen */
      var pu=ds.utsk.split('|'); alle.forEach(function(pp){utsett(ds.uts,o,+pu[1],pp,dato)});
    } else { /* planlagt engangsoppgave: utsettelsen skal synes, som før */
      alle.forEach(function(pp){utsett(ds.k,o,+ds.dag0,pp,dato)});
      angreVis('Flyttet: '+o.navn,function(){alle.forEach(function(pp){utsett(ds.k,o,+ds.dag0,pp,null)})});
    }
  }
}
/* v1.43 (Thor 19.10.2026): Angre i 10 sekunder, sletting og varsel i arket */
var ANGRE_T=null, ANGRE_FN=null;
function angreVis(tekst,fn,ms){var el=iToppen(document.getElementById('angre')); if(!el) return; document.getElementById('angre-tx').textContent=tekst; ANGRE_FN=fn; el.hidden=false;
  clearTimeout(ANGRE_T); ANGRE_T=setTimeout(angreSkjul,ms||10000);
  document.getElementById('angre-btn').onclick=function(){var f=ANGRE_FN; angreSkjul(); if(f) f()}}
function angreSkjul(){var el=document.getElementById('angre'); if(el) el.hidden=true; ANGRE_FN=null; clearTimeout(ANGRE_T)}
/* ===== v1.61: diktering og handleliste (Thor 27.10.2026) ===== */
/* Diktering: nettleserens talegjenkjenning på norsk bokmål. iPhone stopper etter en pause — vi starter igjen til knappen trykkes på nytt. */
function kobleMik(knapp, felt){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!knapp) return; if(!SR){knapp.hidden=true; return}
  var gj=null, aktiv=false, start='', ferdig='';
  function stopp(){aktiv=false; if(gj){try{gj.stop()}catch(e){}} knapp.classList.remove('paa')}
  function lytt(){
    gj=new SR(); gj.lang='nb-NO'; gj.interimResults=true; gj.continuous=true; gj.maxAlternatives=1;
    gj.onresult=function(ev){var del='';for(var i=0;i<ev.results.length;i++){var r=ev.results[i];if(r.isFinal)ferdig+=(ferdig&&!/[,.;]\s*$/.test(ferdig)?' ':'')+r[0].transcript.trim(); else del+=r[0].transcript}
      felt.value=(start+ferdig+(del?' '+del:'')).replace(/\s+/g,' ').trim()};
    gj.onerror=function(e){ if(e&&(e.error==='not-allowed'||e.error==='service-not-allowed')){toast('Mikrofonen er sperret for appen — bruk mikrofonen på tastaturet (norsk)');stopp()} };
    gj.onend=function(){ gj=null; if(aktiv){ start=felt.value?felt.value+' ':''; ferdig=''; try{lytt()}catch(e){stopp()} } else knapp.classList.remove('paa') };
    gj.start();
  }
  knapp.onclick=function(){
    if(aktiv){stopp();return}
    aktiv=true; start=felt.value?felt.value.trim()+' ':''; ferdig='';
    try{lytt();knapp.classList.add('paa');toast('Snakk nå — trykk 🎤 igjen når du er ferdig')}catch(e){stopp();toast('Fikk ikke tak i mikrofonen — skriv i stedet')}
  };
}
/* «antisklimatte, batterier og tannkrem» → tre linjer. Deler på komma, semikolon, linjeskift, « og », «pluss», og dikterte ord som «komma», «ny linje», «neste». */
function delLinjer(tekst){
  var s=' '+String(tekst||'')+' ';
  s=s.replace(/\s(komma|semikolon|ny linje|neste|punktum|og så|pluss)\s/gi,' , ').replace(/[,;\n]+/g,' , ').replace(/\s+og\s+/gi,' , ');
  var ut=[], sett={};
  s.split(',').forEach(function(x){ x=x.replace(/^[\s.\-–]+|[\s.\-–]+$/g,'').replace(/\s+/g,' '); if(!x) return; x=x.charAt(0).toUpperCase()+x.slice(1); var n=x.toLowerCase(); if(sett[n]) return; sett[n]=1; ut.push(x) });
  return ut;
}
var HANDLE={};
/* v1.76 (Thor 10.11.2026): butikktype gjettes av ordene (kan endres når du retter varen), lista grupperes etter butikk når det er mer enn én. */
var HL_BUTIKKER=[['dagligvare','🥕 Matbutikk (Kjøkken)'],['apotek','💊 Apotek'],['jernvare','🔧 Jernvare og bil'],['klaer','👕 Klær og sko'],['elektronikk','🔌 Elektronikk'],['hjem','🏠 Hjem og interiør'],['annet','📦 Annet']];
var HL_ORD={apotek:['plaster','paracet','ibux','medisin','vitamin','tran','kreatin','omega','linse','solkrem','kompress','termometer','nesespray','hostesaft','apotek','reseptfri','zink','magnesium'],
  jernvare:['batteri','lyspære','led-pære','ledpære','skrue','spiker','maling','pensel','tape','lim ','limpistol','limstift','verktøy','strøsand','strøsalt','spylervæske','sikring','røykvarsler','ledning','skjøte','silikon','slange','biltema','jernvare','motorolje','frostvæske','vindusvisker','plugg','sandpapir','bensin'],
  klaer:['sokk','bukse','genser','jakke','sko','støvl','lue','votter','vott','hansk','bokser','t-skjorte','skjorte','undertøy','klær','regntøy','truse','bh','tights','belte'],
  elektronikk:['lader','kabel','usb','hdmi','datamus','tastatur','hodetelefon','øreplugg','airpods','minnekort','skriver','blekk','toner','adapter','powerbank'],
  hjem:['antisklimatte','matte','håndkle','sengetøy','laken','putetrekk','dynetrekk','dyne','pute','glass','kopp','tallerken','stearinlys','telys','kronelys','gardin','oppbevaring','kurv','boks','teppe','pledd','vase'],
  dagligvare:['melk','brød','ost','egg','smør','kaffe','frukt','eple','banan','grønnsak','kjøtt','kylling','fisk','laks','pasta','ris','mel','sukker','salt','yoghurt','juice','brus','vann','dopapir','tørkerull','oppvask','vaskemiddel','tøymykner','såpe','tannkrem','tannbørste','sjampo','balsam','bleie','klut','pose','folie','bakepapir','snacks','sjokolade','pizza','taco','saus','krydder','smoothie','agurk','tomat','løk','potet','gulrot','salat','skinke','pålegg','syltetøy','müsli','havre','gryn','rømme','fløte','pære','lime','serviett','potetgull','tyggis','kjeks','godteri','is ']};
/* v1.77 (Thor 10.11.2026): appen lærer av rettelser — velger du en annen butikk for en vare, huskes det (delt i fam/<kode>/handlelaer) og neste gang havner varen der av seg selv. Lært valg går foran ordlista. */
var HL_LAER={}; try{HL_LAER=JSON.parse(localStorage.getItem('ft-handlelaer')||'{}')||{}}catch(e){HL_LAER={}}
function hlNokkel(t){return (t||'').toLowerCase().replace(/\d+\s*[x×](?![a-zæøå])/g,' ').replace(/[0-9.,#$\[\]\/()×%*+-]+/g,' ').replace(/\s+/g,' ').trim()}
function hlLaer(tekst,butikk){var k=hlNokkel(tekst); if(!k) return; HL_LAER[k]=butikk; try{localStorage.setItem('ft-handlelaer',JSON.stringify(HL_LAER))}catch(e){} if(db) db.child('handlelaer/'+k.replace(/ /g,'_')).set(butikk).catch(function(){})}
function hlLaertFor(t){var k=hlNokkel(t); if(!k) return null; if(HL_LAER[k]) return HL_LAER[k]; var ord=k.split(' '); for(var i=0;i<ord.length;i++){ if(ord[i].length>2&&HL_LAER[ord[i]]) return HL_LAER[ord[i]] } return null}
function hlGjett(t){var l=hlLaertFor(t); if(l&&HL_BUTIKKER.some(function(b){return b[0]===l})) return l; var x=' '+(t||'').toLowerCase()+' ';var rek=['apotek','jernvare','klaer','elektronikk','hjem','dagligvare'];for(var i=0;i<rek.length;i++){var o=HL_ORD[rek[i]];for(var j=0;j<o.length;j++){var w=o[j];if(w.length<=3?x.indexOf(' '+w)>=0:x.indexOf(w)>=0)return rek[i]} /* korte ord må stå først i et ord: «is» skal ikke treffe «ris» */}return 'annet'}
function hlButikk(x){return (x.butikk&&HL_BUTIKKER.some(function(b){return b[0]===x.butikk}))?x.butikk:hlGjett(x.tekst)}
function hlLagreFelt(x,felt){Object.keys(felt).forEach(function(k){x[k]=felt[k]}); if(db) db.child('handleliste/'+x.id).update(felt).catch(function(){status('Kunne ikke lagre delt.')})}
function hlSlett(x){delete HANDLE[x.id]; if(db) db.child('handleliste/'+x.id).remove().catch(function(){status('Kunne ikke slette delt.')}); toast('🛒 '+x.tekst+' — slettet'); tegnHandle()}
var HL_RED=null;
function tegnHandle(){
  var sek=document.getElementById('handle'), ul=document.getElementById('hl-liste'), tom=document.getElementById('hl-tom'); if(!sek||!ul) return;
  var voks=!!(valgt&&(valgt==='thor'||valgt==='anniken')); sek.hidden=!voks; if(!voks) return;
  var anker=document.getElementById('mer')||document.getElementById('idag'); if(anker&&anker.nextElementSibling!==sek) anker.insertAdjacentElement('afterend',sek); /* v1.74.1 (Thor 9.11): handlelista øverst, rett under dagen og over pengeplanen */
  var li=Object.keys(HANDLE).map(function(k){return HANDLE[k]}).filter(function(x){return x&&x.tekst&&!x.ok}).sort(function(a,b){return (a.ts||'')<(b.ts||'')?-1:1});
  /* v1.124.0 (Thor 24.12.2026): Handle = alt som ikke er fra matbutikken. Matvarene ligger i samme database, men vises i Kjøkken; her bare som en sammenfoldet linje, så en feilplassert vare kan rettes */
  var mat=li.filter(function(x){return hlButikk(x)==='dagligvare'}); li=li.filter(function(x){return hlButikk(x)!=='dagligvare'});
  var md=document.getElementById('hl-mat'), mu=document.getElementById('hl-matliste');
  if(md&&mu){ md.hidden=!mat.length; md.querySelector('summary').textContent='🥕 '+mat.length+' til matbutikken — ligger i Kjøkken'; mu.innerHTML=''; mat.forEach(function(x){mu.appendChild(hlRad(x))}) }
  ul.innerHTML=''; if(tom) tom.hidden=li.length>0;
  var grupper={}; li.forEach(function(x){var b=hlButikk(x);(grupper[b]||(grupper[b]=[])).push(x)});
  var bruk=HL_BUTIKKER.filter(function(b){return grupper[b[0]]}); var visHode=bruk.length>1;
  bruk.forEach(function(b){
    if(visHode){var h=document.createElement('li'); h.className='hl-butikk'; h.textContent=b[1]; ul.appendChild(h)}
    grupper[b[0]].forEach(function(x){ ul.appendChild(hlRad(x)) }) });
  tegnHandleFerdig();
}
function hlRad(x){
  var el=document.createElement('li'); el.dataset.id=x.id;
  if(HL_RED===x.id){ /* rette-modus: tekst + butikk, lagre / avbryt / slett */
    var r=document.createElement('div'); r.className='hl-red';
    var inp=document.createElement('input'); inp.value=x.tekst; inp.setAttribute('aria-label','Rett varen');
    var sel=document.createElement('select'); sel.setAttribute('aria-label','Butikk'); var cur=hlButikk(x);
    HL_BUTIKKER.forEach(function(b){var o=document.createElement('option'); o.value=b[0]; o.textContent=b[1]; if(b[0]===cur) o.selected=true; sel.appendChild(o)});
    var ok=document.createElement('button'); ok.type='button'; ok.className='ok'; ok.textContent='Lagre';
    var av=document.createElement('button'); av.type='button'; av.textContent='Avbryt';
    var sl=document.createElement('button'); sl.type='button'; sl.className='slett'; sl.textContent='Slett';
    ok.onclick=function(){var v=inp.value.trim(); HL_RED=null; if(!v){hlSlett(x);return} var felt={tekst:v}; if(sel.value!==hlGjett(v)||x.butikk) felt.butikk=sel.value; if(sel.value!==cur||sel.value!==hlGjett(v)) hlLaer(v,sel.value); hlLagreFelt(x,felt); tegnHandle()};
    av.onclick=function(){HL_RED=null; tegnHandle()};
    sl.onclick=function(){HL_RED=null; hlSlett(x)};
    inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ok.click()} if(e.key==='Escape'){av.click()}});
    r.appendChild(inp); r.appendChild(sel); r.appendChild(ok); r.appendChild(av); r.appendChild(sl); el.appendChild(r);
    setTimeout(function(){inp.focus()},0); return el }
  var inn=document.createElement('div'); inn.className='hl-inn';
  var cb=document.createElement('input'); cb.type='checkbox'; cb.setAttribute('aria-label','Kjøpt: '+x.tekst);
  cb.onchange=function(){ if(!cb.checked) return; x.ok=new Date().toISOString(); x.okAv=valgt||''; if(db) db.child('handleliste/'+x.id).update({ok:x.ok,okAv:x.okAv}).catch(function(){status('Kunne ikke lagre delt.')}); toast('🛒 '+x.tekst+' — kjøpt'); tegnHandle() };
  var sp=document.createElement('span'); sp.className='hl-txt2'; sp.textContent=x.tekst; sp.title='Trykk for å rette'; sp.onclick=function(){ if(el.classList.contains('sveipet')){el.classList.remove('sveipet');return} HL_RED=x.id; tegnHandle() };
  var avs=document.createElement('span'); avs.className='hl-av'; avs.textContent=(PMAP[x.av]?PMAP[x.av].dyr:'')+(x.ts?' '+x.ts.slice(8,10)+'.'+x.ts.slice(5,7):'');
  inn.appendChild(cb); inn.appendChild(sp); inn.appendChild(avs);
  var del=document.createElement('button'); del.type='button'; del.className='hl-slett'; del.textContent='Slett'; del.tabIndex=-1; del.setAttribute('aria-label','Slett '+x.tekst); del.onclick=function(){hlSlett(x)};
  el.appendChild(del); el.appendChild(inn);
  /* sveip til venstre viser Slett — trykk Slett for å slette (aldri slett på selve sveipet, så et skjevt tommeltrykk ikke tar en vare) */
  var x0=null,y0=0,dx=0,hor=null;
  el.addEventListener('touchstart',function(e){var t=e.touches[0]; x0=t.clientX; y0=t.clientY; dx=0; hor=null; inn.style.transition='none'; el.classList.add('drar')},{passive:true});
  el.addEventListener('touchmove',function(e){if(x0===null) return; var t=e.touches[0]; var ddx=t.clientX-x0, ddy=t.clientY-y0;
    if(hor===null&&(Math.abs(ddx)>8||Math.abs(ddy)>8)) hor=Math.abs(ddx)>Math.abs(ddy);
    if(!hor) return; var base=el.classList.contains('sveipet')?-84:0; dx=Math.max(-120,Math.min(0,base+ddx)); inn.style.transform='translateX('+dx+'px)'},{passive:true});
  el.addEventListener('touchend',function(){ if(x0===null) return; inn.style.transition=''; inn.style.transform=''; el.classList.remove('drar'); if(hor){ var aapne=dx<-42; document.querySelectorAll('#hl-liste li.sveipet').forEach(function(o){if(o!==el)o.classList.remove('sveipet')}); el.classList.toggle('sveipet',aapne) } x0=null },{passive:true});
  return el;
}
/* v1.66 (Thor 03.11.2026): fullførte varer vises sammenfoldet, nyeste først, gruppert per dag; «Legg tilbake» angrer; eldre enn 14 dager slettes */
var HL_DAGER=14, HL_APEN=false;
function hlDag(iso){ var d=new Date(iso); if(isNaN(d)) return ''; var i=new Date(); i.setHours(0,0,0,0); var x=new Date(d); x.setHours(0,0,0,0); var n=Math.round((i-x)/864e5);
  if(n<=0) return 'I dag'; if(n===1) return 'I går'; var dn=['søndag','mandag','tirsdag','onsdag','torsdag','fredag','lørdag'][x.getDay()];
  return dn.charAt(0).toUpperCase()+dn.slice(1)+' '+x.getDate()+'.'+(x.getMonth()+1)+'.' }
function tegnHandleFerdig(){
  var kn=document.getElementById('hl-ferdig-knapp'), bx=document.getElementById('hl-ferdig'); if(!kn||!bx) return;
  var grense=Date.now()-HL_DAGER*864e5, ferdig=[];
  Object.keys(HANDLE).forEach(function(k){ var x=HANDLE[k]; if(!x||!x.tekst||!x.ok) return; var t=Date.parse(x.ok);
    if(!isNaN(t)&&t<grense){ delete HANDLE[k]; if(db) db.child('handleliste/'+k).remove().catch(function(){}); return }
    ferdig.push(x) });
  ferdig.sort(function(a,b){return (a.ok||'')<(b.ok||'')?1:-1});
  kn.hidden=!ferdig.length; if(!ferdig.length){ bx.hidden=true; bx.innerHTML=''; return }
  kn.textContent=(HL_APEN?'▾':'▸')+' Fullført ('+ferdig.length+') — siste '+HL_DAGER+' dager'; kn.setAttribute('aria-expanded',HL_APEN?'true':'false');
  kn.onclick=function(){ HL_APEN=!HL_APEN; tegnHandleFerdig() };
  bx.hidden=!HL_APEN; bx.innerHTML=''; if(!HL_APEN) return;
  var sist='', ul=null;
  ferdig.forEach(function(x){ var dg=hlDag(x.ok);
    if(dg!==sist){ sist=dg; var h=document.createElement('h3'); h.textContent=dg; bx.appendChild(h); ul=document.createElement('ul'); bx.appendChild(ul) }
    var el=document.createElement('li'); var sp=document.createElement('span'); sp.className='hl-txt'; sp.textContent=x.tekst;
    var av=document.createElement('span'); av.className='hl-av'; av.textContent=x.okAv&&PMAP[x.okAv]?PMAP[x.okAv].dyr:'';
    var b=document.createElement('button'); b.type='button'; b.textContent='Legg tilbake'; b.setAttribute('aria-label','Legg tilbake på lista: '+x.tekst);
    b.onclick=function(){ x.ok=null; x.okAv=null; if(db) db.child('handleliste/'+x.id).update({ok:null,okAv:null}).catch(function(){status('Kunne ikke lagre delt.')}); toast('🛒 '+x.tekst+' — tilbake på lista'); tegnHandle() };
    el.appendChild(sp); el.appendChild(av); el.appendChild(b); ul.appendChild(el) });
}
function lagreHandle(linjer){
  var av=valgt||'thor', ts=new Date().toISOString(), n=0, m=0;
  linjer.forEach(function(x){ var id='h-'+Date.now().toString(36)+'-'+(n++); var o={id:id,tekst:x,butikk:hlGjett(x),av:av,ts:ts,ok:null}; if(o.butikk==='dagligvare') m++; HANDLE[id]=o; if(db) db.child('handleliste/'+id).set(o).catch(function(){status('Kunne ikke lagre delt — prøv igjen.')}) });
  tegnHandle(); var a=linjer.length-m; toast([a?'🛒 '+a+' lagt i Handle':'',m?'🥕 '+m+' lagt i Kjøkken (matbutikk)':''].filter(Boolean).join(' · '));
}
(function(){
  var felt=document.getElementById('hl-tekst'), knapp=document.getElementById('hl-lagre'), forslag=document.getElementById('hl-forslag'); if(!felt||!knapp) return;
  kobleMik(document.getElementById('hl-mik'), felt);
  function visForslag(linjer){
    forslag.innerHTML=''; forslag.hidden=false;
    var h=document.createElement('div'); h.className='small'; h.textContent='Rett om noe ble feil, så lagre:'; forslag.appendChild(h);
    linjer.forEach(function(x){ var r=document.createElement('div'); r.className='rad'; var i=document.createElement('input'); i.value=x; var b=document.createElement('button'); b.type='button'; b.textContent='✕'; b.setAttribute('aria-label','Fjern'); b.onclick=function(){r.remove()}; r.appendChild(i); r.appendChild(b); forslag.appendChild(r) });
    var kn=document.createElement('div'); kn.className='hl-knapper';
    var ok=document.createElement('button'); ok.type='button'; ok.className='ok'; ok.textContent='Lagre linjene';
    ok.onclick=function(){ var ut=[]; forslag.querySelectorAll('.rad input').forEach(function(i){var v=i.value.trim(); if(v) ut.push(v)}); if(!ut.length){forslag.hidden=true;return} lagreHandle(ut); felt.value=''; forslag.hidden=true; forslag.innerHTML='' };
    var nei=document.createElement('button'); nei.type='button'; nei.className='nei'; nei.textContent='Avbryt'; nei.onclick=function(){forslag.hidden=true;forslag.innerHTML=''};
    kn.appendChild(ok); kn.appendChild(nei); forslag.appendChild(kn); forslag.querySelector('.rad input')&&forslag.querySelector('.rad input').focus();
  }
  knapp.onclick=function(){ var linjer=delLinjer(felt.value); if(!linjer.length){felt.focus();toast('Hva må kjøpes?');return} if(linjer.length===1){lagreHandle(linjer);felt.value='';return} visForslag(linjer) };
  felt.addEventListener('keydown',function(e){ if(e.key==='Enter'){e.preventDefault();knapp.click()} });
})();
function lagreOppg(o){o.ts=new Date().toISOString(); try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(e){}
  if(db){var dok=JSON.parse(JSON.stringify(o)); if(!dok.rull) delete dok.rull; db.child('oppgaver/'+o.id).set(dok).catch(function(){status('Kunne ikke lagre delt — ligger på denne enheten.')})}}
function settHopp(k,slots,paa){var u=ukeDoc(k); if(!u.hopp) u.hopp={}; var upd={};
  slots.forEach(function(sl){ if(paa) u.hopp[sl]=Date.now(); else delete u.hopp[sl]; upd['uker/'+k+'/hopp/'+sl]=paa?u.hopp[sl]:null });
  lagreLokalt(); tegn(); if(db){upd['uker/'+k+'/ts']=new Date().toISOString(); db.update(upd).catch(function(){status('Kunne ikke lagre delt.')})}}
function arkForekomst(knapp){var t=knapp&&knapp.closest?knapp.closest('.tile'):null, tm=t?t.querySelector('.tmain'):null; if(!tm||!tm.dataset.k) return null;
  var sl=tm.dataset.f?tm.dataset.f.split(','):(tm.dataset.s?[tm.dataset.s]:[]); if(!sl.length) return null;
  return {k:tm.dataset.k, slots:sl, dato:addDays(ukeFraKey(tm.dataset.k),+sl[0].split('|')[1])}}
/* v1.53.2 (Thor 19.10): de voksne kan selv velge hvilken bolk en oppgave står i (f.eks. fra Huskelapper til I løpet av dagen) */
/* v1.101.0 (Thor 17.12.2026): «Fritid» — kveldstur, venner, tid ute. Teller aldri som husarbeid. Valglista har de mest brukte øverst. */
var GRUPPE_VALG=[['Mest brukt',['Dagen','Huskelapper','Fritid','Kveld','Morgen','Trening']],['Hus og rutiner',['Rydding','Vask','Grovvask','Vedlikehold','Sesong','Hytta','Måltider','Etter skolen','Sikkerhet']]];
function erFritid(o){ return !!o&&(o.gruppe||o.kat)==='Fritid'; }
var GRUPPE_NAVN={'Fritid':'Fritid','Trening':'Trening','Morgen':'Morgen','Etter skolen':'Når du kommer hjem','Dagen':'I løpet av dagen','Måltider':'Måltider','Rydding':'Rydding / husøkta','Grovvask':'Grovvask / husvasken','Vask':'Vask og bestilling','Vedlikehold':'Vedlikehold hus, hage og bil','Hytta':'Hytta og Airbnb','Sesong':'Modent nå','Sikkerhet':'Sikkerhet','Huskelapper':'Huskelapper','Kveld':'Kveld — før legging'};
/* v1.83 (Thor 23.11.2026): huskelapper uten varsel står i «Huskelapper» sent på dagen, rett før kvelden — det viktige kommer først. Med varsel: «I løpet av dagen», sortert etter klokkeslettet. Valgt bolk i arket (o.gruppe) vinner alltid. */
/* v1.84 (Thor 23.11.2026): LUKER — dagen har et begrenset antall luker rundt måltidene. Varsel settes på en luke, ikke et fritt klokkeslett;
   overskriftene på tavla viser hvor mye luka rommer, og kvelden etter middag er familie og par. Kan overstyres fra innstillinger/luker; innstillinger/storokt/<dato>=true gir en stor økt. */
var LUKER_STD={hverdag:[{id:'morgen',navn:'Morgen',tid:'07:00'},{id:'lunsj',navn:'Lunsj',tid:'11:30'},{id:'hjem',navn:'På vei hjem',tid:'15:30'},{id:'ettermiddag',navn:'Etter middag',tid:'17:15',kap:60},{id:'kveld',navn:'Kveld — bare det lette',tid:'19:30',kap:30,seg:'kv'}],
  helg:[{id:'morgen',navn:'Morgen',tid:'08:30'},{id:'forlunsj',navn:'Før lunsj',tid:'09:30',kap:60,stor:90,seg:'fm',varsel:true},{id:'etterlunsj',navn:'Etter lunsj',tid:'12:30',kap:60,stor:150,seg:'em',varsel:true},{id:'kveld',navn:'Kveld — bare det lette',tid:'19:30',kap:30,seg:'kv'}]};
function lukerFor(dato){ var d=(typeof dato==='string')?new Date(dato+'T12:00:00'):dato, wd=(d.getDay()+6)%7, L=(INNST&&INNST.luker)||LUKER_STD; return (wd>=5?L.helg:L.hverdag)||[]; }
function lukerForOppg(o){ if(o&&o.int==='dato'&&o.dato) return lukerFor(o.dato); if(o&&o.int==='dager'&&(o.dager||[]).length&&(o.dager||[]).every(function(d){return d>=5})) return lukerFor('2026-11-28'); if(o&&(o.int==='dato'||o.int==='dager'||o.int==='hverdag'||o.int==='daglig'||o.int==='annenhver')) return lukerFor('2026-11-25'); var dg=(o&&o.dag===undefined)?3:(o?o.dag:3); return lukerFor(dg>=5?'2026-11-28':'2026-11-25'); }
function storOkt(yd){ return !!(INNST&&INNST.storokt&&INNST.storokt[yd]); }
function lukeKap(l,yd){ return (storOkt(yd)&&l.stor)?l.stor:(l.kap||0); }
function lukeForSeg(dato,seg){ var L=lukerFor(dato); for(var i=0;i<L.length;i++){ if(L[i].seg===seg) return L[i]; } return null; }
function lukeNavn(tid,dato){ var L=lukerFor(dato); for(var i=0;i<L.length;i++){ if(L[i].tid===tid) return L[i].navn.split(' — ')[0]; } return 'kl. '+tid; }
/* v1.84.2 (Thor 23.11.2026): tre soner. Helgedag: grønn til 2 t 30, oransje til 4 t 30 (2 t før og 2 t etter lunsj går om vi er smarte), rød over det — en hard økt.
   Hverdag: grønn til 1 t 30 (torsdag 2 t), oransje én time til, rød over. Huskelapper teller minst 10 min hver (hodet må med); har lappen egne minutter, gjelder de. */
function soner(yd){ var d=new Date(yd+'T12:00:00'), wd=(d.getDay()+6)%7, S=(INNST&&INNST.soner)||{}; if(wd===6) return {g:S.sonG||180,o:S.helgO||270}; /* v1.100.1 (Thor 15.12.2026): søndag er bufferdag — gul fra 2 t, oransje fra 3 t, rød som før */ if(wd>=5) return {g:S.helgG||150,o:S.helgO||270}; var g=(S.hverdagG||90)+(wd===3?30:0); return {g:g,o:g+(S.hverdagPluss||60)}; }
/* v1.98.0 (Thor 13.12.2026): fritid — fredag, lørdag og søndag er satt av til å lande, familie og par. Skravert grønn så lenge husarbeidet holder seg under fritidsgrensa
   (fredag 1 t, helg 1 t 30 — husøkta får plass), gul når fritida brukes, så oransje/rød som før. Grensene kan overstyres i innstillinger/fritid {dager,fre,helg}. */
function fritid(yd){ var d=new Date(yd+'T12:00:00'), wd=(d.getDay()+6)%7, F=(INNST&&INNST.fritid)||{}, D=F.dager||[4,5,6]; if(D.indexOf(wd)<0) return null; return {g:wd===4?(typeof F.fre==='number'?F.fre:60):wd===6?(typeof F.son==='number'?F.son:120):(typeof F.helg==='number'?F.helg:90)}; }
function sone(t,yd){ var Z=soner(yd), F=fritid(yd); if(t>Z.o) return 'r'; if(t>Z.g) return 'o'; return F?(t>F.g?'y':'f'):'g'; }
var SONE_R={f:0,g:0,y:1,o:2,r:3};
function erLapp(o){ return !!o&&(o.kat==='Huskelapper'||!!o.egen); }
/* v1.92.0 (Thor 6.12): anslag for huskelapper uten tid — ærend 20 min, praktisk jobb 30, resten 10 */
function lappGjett(n){ n=' '+String(n||'').toLowerCase()+' ';
  if(/montere|monter |bygg|rydd|vask|garasje|fest |pakke om|pynt|skap|sortere|male |maling|planlegg|analyse|gå igjennom/.test(n)) return 30;
  if(/hent|lever|retur|kjøp|handle|apotek|europris|jernia|netonnet|biltema|zalando|posten|pakke|gave|tur |kort/.test(n)) return 20;
  return 10; }
/* v1.95.0 (Thor 7.12.2026): huskelapp med varsel morgen, lunsj eller på vei hjem på en arbeidsdag (ikke i ferieuke) tas på jobb — teller ikke i fritida hjemme. Tidsmerket står, med 💼.
   Bare når datoen er oppgitt (måleren, fargekalenderen) — luke-varselet ser fortsatt lappen. */
/* v1.102.0 (Thor 17.12.2026): gjelder nå ALT med tidspunkt før kl. 16 på en arbeidsdag (også vedlikehold og oppgaver med «last») — hjemmekontoret på fredag er ikke fritid.
   Ikke i ferieuker, helg eller på røde dager. Flyttes noe slikt til fredag, spør appen ikke om fritid eller søndag. */
function rodDag(d){ var y=d.getFullYear(), md=(d.getMonth()+1)*100+d.getDate(); if([101,501,517,1225,1226].indexOf(md)>=0) return true;
  var a=y%19,b=Math.floor(y/100),c=y%100,e=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,f=(32+2*(b%4)+2*Math.floor(c/4)-e-(c%4))%7,g=Math.floor((a+11*e+22*f)/451),n=e+f-7*g+114;
  var p=new Date(y,Math.floor(n/31)-1,n%31+1,12), k=Math.round((new Date(y,d.getMonth(),d.getDate(),12)-p)/86400000); return [-3,-2,0,1,39,49,50].indexOf(k)>=0; }
function dagtid(o,dato){ if(!dato||!o||!o.minn||!o.minn.tid||o.minn.tid>='16:00') return false; var d=new Date(dato+'T12:00:00'); if((d.getDay()+6)%7>=5||rodDag(d)) return false; try{ if(erFerie(ukeKey(d))) return false }catch(e){} return true; }
function jobbLapp(o,dato){ return erLapp(o)&&dagtid(o,dato); }
function lastMin(o,dato){ if(!o||erFritid(o)||o.kat==='Trening'||o.kat==='Måltider'||o.kat==='Morgen'||o.tur||o.kos||dagtid(o,dato)) return 0; if(typeof o.last==='number') return Math.max(0,o.last); /* v1.94.0 (Thor 6.12): «last» = det som faktisk tar fritid hjemme (frisør på vei fra jobb = 0, snekkerjobb = bare Thors del) — min er fortsatt hele tida */
  if(erLapp(o)) return o.by==='liv'?0:((o.min||0)>1?o.min:(/\b(på jobb|kontoret|jobbpause)\b/i.test(o.navn||'')?0:lappGjett(o.navn))); /* v1.92.0: lappens egen tid styrer; mangler den, gjettes den ut fra ordene */ return (o.min||0)>=5?o.min:0; }
function lastTeller(o,dato){ return lastMin(o,dato)>0; }
/* v1.92.0 (Thor 6.12): tidsmerke på huskelappene — nærmeste trinn vises, det nøyaktige tallet (o.min) styrer belastningen */
function tidMerke(o,dato){ if(!erLapp(o)||(o.by==='liv'&&!o.last)) return ''; var jb=jobbLapp(o,dato), m=(o.min||0)>1?o.min:lastMin(o); if(!m) return ''; var t=m<=20?'¼ t':m<=45?'½ t':m<=90?'1 t':Math.round(m/60)+' t'; return '<span class="tid num" title="ca. '+minTxt(m)+(jb?' — tas på dagtid, teller ikke i fritida':'')+'">'+(jb?'💼 ':'')+t+'</span>'; }
/* v1.109.0 (Thor 18.12.2026): varselet skal si selve beskjeden, ikke «Huskelapp». Kort navn = overskriften (med ikonet), og under står
   tidsbruken, 💼 når den tas i jobbtida, og hvem som la den inn. Langt navn får hele linja under, så ingenting kuttes. */
function varselTekst(o,dato,fra){ /* v1.109.1 (Thor 18.12.2026): bare beskjeden — ingen tidsbruk eller avsender, så varselet blir lavt og lett å lese */
  var ik=String(o.ikon||(o.egen?'📌':'🔔')).trim(), navn=String(o.navn||'').trim();
  return {tittel:ik+' '+navn, tekst:''}; }
function minTxt(m){ var h=Math.floor(m/60), r=m%60; return h?(h+' t'+(r?' '+r:'')):(r+' min'); }
function lukeValg(o,dato,id,tid){ var L=dato?lukerFor(dato):lukerForOppg(o), fins=!tid||L.some(function(l){return l.tid===tid});
  return '<select id="'+id+'"><option value="">Ingen varsel</option>'+L.map(function(l){return '<option value="'+l.tid+'"'+(l.tid===tid?' selected':'')+'>'+esc(l.navn)+'</option>'}).join('')+'<option value="__kl"'+(fins?'':' selected')+'>Klokkeslett …</option></select><input type="time" id="'+id+'-kl" aria-label="Klokkeslett"'+(fins?' hidden':' value="'+esc(tid)+'"')+'>'; }
/* v1.86 (Thor 26.11.2026): klokkeslett-varsel i tillegg til lukene — for det som henger på et tidspunkt ute i verden (ta med noe til barnehagen).
   Få med vilje: maks KL_MAKS per person per dag, ellers er vi tilbake til varselstøyen. Merkes minn.kl=true; systemets egne tider teller ikke. */
var KL_MAKS=2;
function klKoble(sel,inp){ if(!sel||!inp) return; sel.addEventListener('change',function(){ inp.hidden=sel.value!=='__kl'; if(!inp.hidden){ try{inp.focus()}catch(e){} } }); }
function klLes(sel,inp){ if(!sel) return {tid:'',kl:false,mangler:false}; if(sel.value!=='__kl') return {tid:sel.value||'',kl:false,mangler:false}; var v=(inp&&inp.value)||''; return {tid:v,kl:true,mangler:!/^\d\d:\d\d$/.test(v)}; }
function klAntall(p,yd,utenId){ var n=0; OPPG.forEach(function(o){ if(!o||o.id===utenId||o.aktiv===false||!o.minn||!o.minn.kl||!o.minn.tid) return; if(minnTil(o).indexOf(p)<0) return;
  var paa=false; try{ paa=minnPaa(o,yd) }catch(e){ paa=(o.int==='dato'&&o.dato===yd) } if(paa) n++; }); return n; }
/* v1.98.1 (Thor 14.12.2026): taket på klokkeslett-varsler er skrudd av — ikke relevant, og det slo til feil (tirsdag 15.12 uten to varsler). klFull returnerer alltid tomt. */
function klFull(til,o){ return ''; var dager=[], i; if(o.int==='dato'&&o.dato) dager=[o.dato]; else for(i=0;i<14;i++) dager.push(ymd(addDays(NAA,i)));
  for(var a=0;a<til.length;a++) for(var b=0;b<dager.length;b++) if(klAntall(til[a],dager[b],o.id)>=KL_MAKS) return til[a]; return ''; }
function klFullTekst(p){ return 'Maks '+KL_MAKS+' klokkeslett-varsler per dag — '+((PMAP[p]&&PMAP[p].navn)||p)+' har '+KL_MAKS+'. Velg en luke.'; }
var SEG_DELAV={'Huskelapper':'em','Vedlikehold':'em','Hytta':'em','Fritid':'kv','Kveld':'kv'};
function segForG(o,g){ var t=(o.minn&&o.minn.tid)||''; if(t&&(g==='Huskelapper'||g==='Dagen'||g==='Fritid')){ return t<'12:00'?'fm':t<'19:00'?'em':'kv'; } return SEG_DELAV[g]||'fm'; }
/* det som står igjen i en luke for én person en dag — brukes av luke-varselet */
function lukeInnhold(p,dag,seg){ var m=mandag(dag), key=ukeKey(m), di=Math.round((new Date(dag.getFullYear(),dag.getMonth(),dag.getDate())-m)/86400000), ant=0, min=0, navn=[];
  planUkeM(m).forEach(function(s){ if(s.dag!==di||s.person!==p||!lastTeller(s.o)||erGjort(key,s.key)) return;
    if(segForG(s.o,gruppeFor(s.o))!==seg) return; ant++; min+=lastMin(s.o); navn.push(s.o.navn); });
  return {ant:ant,min:min,navn:navn}; }
function gruppeStd(o){ if(o.kat==='Fritid') return 'Fritid'; if(o.egen) return ((o.kat||'Huskelapper')==='Huskelapper'&&!(o.minn&&o.minn.tid))?'Huskelapper':'Dagen'; return o.kat||'Rydding' }
function gruppeFor(o){return (o.gruppe&&GRUPPER.indexOf(o.gruppe)>=0)?o.gruppe:gruppeStd(o)}
function byggArkMinn(o){var el=document.getElementById('ark-minn'); if(!el) return;
  var vis=erVoksen()&&!o.tur; /* v1.47: varsel på alle oppgaver */ el.hidden=!vis; if(!vis){el.innerHTML='';return}
  var tid=(o.minn&&o.minn.tid)||'';
  el.innerHTML='<label for="ark-minn-tid">⏰ Varsel</label>'+lukeValg(o,null,'ark-minn-tid',tid)+''+(tid?'<button type="button" id="ark-minn-fjern">Fjern varsel</button>':'')+
    '<small>'+(o.int==='dato'?(tid?'Varselet går på oppgavens dato. Velg en annen luke og trykk Ferdig.':'Velg en luke og trykk Ferdig — da får du varsel, og oppgaven legger seg i den luka.'):'Gjentakende: varsel hver gang den står på tavla. Luka sorterer også lista.')+'</small>';
  if(!o.bonus){var gn=gruppeFor(o); el.innerHTML+='<label for="ark-gruppe" style="margin-top:6px">📂 Står i</label><select id="ark-gruppe">'+GRUPPE_VALG.map(function(b){return '<optgroup label="'+b[0]+'">'+b[1].map(function(g){return '<option value="'+g+'"'+(g===gn?' selected':'')+'>'+esc(GRUPPE_NAVN[g]||g)+'</option>'}).join('')+'</optgroup>'}).join('')+'</select>';}
  if(o.egen) byggArkLapp(o,el);
  else if(o.int==='dato'&&!document.getElementById('ark-dagrad').innerHTML.trim()){ arkDatoRad(o,el); arkDatoKoble(el,function(){return (o.hvem||[])[0]||valgt}); }
  klKoble(document.getElementById('ark-minn-tid'),document.getElementById('ark-minn-tid-kl'));
  var fj=document.getElementById('ark-minn-fjern'); if(fj) fj.onclick=function(){document.getElementById('ark-minn-tid').value=''; var k=document.getElementById('ark-minn-tid-kl'); if(k) k.hidden=true; fj.remove()};}
/* v1.89 (Thor 1.12.2026): huskelappen kan endres fullt i arket — dato (også når den åpnes fra søket), hvem, poeng og tid. Lagres med «Ferdig». */
var LAPP_TID=[0,5,15,20,30,45,60,90,120];
function byggArkLapp(o,el){
  var utenDag=!document.getElementById('ark-dagrad').innerHTML.trim(); /* fra tavla har arket egen dagvelger */
  var h='';
  if(utenDag) arkDatoRad(o,el);
  var hv=(o.hvem||[]);
  h+='<label>👤 Til</label><div class="ark-red" id="ark-hvem">'+['thor','anniken','erik','vaarin','oscar'].map(function(id){var q=PMAP[id]; if(!q) return ''; return '<button type="button" class="hv'+(hv.indexOf(id)>=0?' on':'')+'" data-p="'+id+'" style="--pc:'+q.farge+'" aria-pressed="'+(hv.indexOf(id)>=0)+'">'+q.dyr+' '+esc(q.navn)+'</button>'}).join('')+'</div>';
  h+='<label>⭐ Poeng</label><div class="ark-red"><button type="button" class="stg" data-pg="-1" aria-label="Færre poeng">−</button><b id="ark-poeng">'+(+o.poeng||0)+'</b><button type="button" class="stg" data-pg="1" aria-label="Flere poeng">+</button>'+
     '<select id="ark-min" aria-label="Tid">'+LAPP_TID.map(function(m){return '<option value="'+m+'"'+((+o.min||0)===m?' selected':'')+'>'+(m?'⏱ '+minTxt(m):'⏱ vanlig (10 min)')+'</option>'}).join('')+((LAPP_TID.indexOf(+o.min||0)<0)?'<option value="'+(+o.min)+'" selected>⏱ '+minTxt(+o.min)+'</option>':'')+'</select></div>';
  el.insertAdjacentHTML('beforeend',h);
  arkDatoKoble(el,function(){var b=el.querySelector('#ark-hvem .on'); return b?b.dataset.p:valgt});
  el.querySelectorAll('#ark-hvem button').forEach(function(b){b.onclick=function(){var paa=!b.classList.contains('on');
    if(!paa&&el.querySelectorAll('#ark-hvem .on').length<2){toast('Lappen må gjelde noen');return}
    b.classList.toggle('on',paa); b.setAttribute('aria-pressed',paa)}});
  el.querySelectorAll('[data-pg]').forEach(function(b){b.onclick=function(){var t=document.getElementById('ark-poeng'); t.textContent=Math.max(0,Math.min(10,(+t.textContent||0)+(+b.dataset.pg)))}});
}
function arkDatoRad(o,el){ var st=datoStatus(o), v=st?st.effYmd:(o.dato||ymd(NAA));
  el.insertAdjacentHTML('afterbegin','<label for="ark-dato">📅 Dato '+datoChip(st)+'</label><div class="ark-red"><input type="date" id="ark-dato" value="'+esc(v)+'" data-fra="'+esc(v)+'"><button type="button" data-pluss="1">+1 dag</button><button type="button" data-pluss="7">+1 uke</button></div>'+
    (st&&st.gjort?'<small>Ny dato gir en ny runde — den står som ikke fullført der.</small>':(st&&st.utsatt?'<small>Utsatt fra '+esc(datoNorsk(new Date(o.dato+'T12:00:00')))+'.</small>':''))); }
function arkDatoKoble(el,hvem){ var di=document.getElementById('ark-dato'); if(!di) return; fdKal(di,hvem);
  el.querySelectorAll('[data-pluss]').forEach(function(b){b.onclick=function(){var v=ikkeFortid(di.value||ymd(NAA)), d=addDays(new Date(v+'T12:00:00'),+b.dataset.pluss); di.value=ymd(d)}}); }
function lesArkLapp(o){ /* returnerer true når noe som påvirker plan eller varsel er endret */
  var plan=false, di=document.getElementById('ark-dato');
  if(di&&di.value&&di.value!==di.dataset.fra&&settDato(o,di.value)) plan=true;
  var hb=document.querySelectorAll('#ark-hvem .on'); if(hb.length){ var ny=[].map.call(hb,function(b){return b.dataset.p}), gml=(o.hvem||[]).slice();
    if(ny.join()!==gml.join()){ o.hvem=ny; plan=true;
      if(o.minn&&o.minn.til){ var ekstra=o.minn.til.filter(function(p){return gml.indexOf(p)<0&&ny.indexOf(p)<0}); o.minn.til=ny.concat(ekstra); } } }
  var pg=document.getElementById('ark-poeng'); if(pg) o.poeng=+pg.textContent||0;
  var mn=document.getElementById('ark-min'); if(mn) o.min=+mn.value||0;
  return plan;
}
function byggArkSlett(o,occ){var el=document.getElementById('ark-slett'); if(!el) return;
  var vis=erVoksen()&&!o.tur; el.hidden=!vis; if(!vis){el.innerHTML='';return}
  var gjent=o.int!=='dato';
  el.innerHTML='<button type="button" class="slett-start" id="slett-start">🗑 Slett '+(o.egen?'lappen':'oppgaven')+'</button>';
  document.getElementById('slett-start').onclick=function(){
    var h='<div class="slett-bekr"><p><b>Slette «'+esc(o.navn)+'»?</b>'+(gjent?' Den gjentar seg.':'')+'</p>';
    if(gjent){ if(occ) h+='<button type="button" class="rod" id="slett-denne">Bare denne gangen ('+esc(datoNorsk(occ.dato))+')</button>';
      h+='<button type="button" class="'+(occ?'':'rod')+'" id="slett-alle">Alle framtidige'+(occ?' fra '+esc(datoNorsk(occ.dato)):'')+'</button>'; }
    else h+='<button type="button" class="rod" id="slett-en">Slett</button>';
    h+='<button type="button" id="slett-avbryt">Avbryt</button></div>'; el.innerHTML=h; try{el.scrollIntoView({block:'end',behavior:'smooth'})}catch(e){}
    var d=document.getElementById('ark');
    document.getElementById('slett-avbryt').onclick=function(){byggArkSlett(o,occ)};
    var b1=document.getElementById('slett-en'); if(b1) b1.onclick=function(){ var f={aktiv:o.aktiv};
      o.aktiv=false; o.slettet=new Date().toISOString(); o.slettetAv=valgt||'familie'; lagreOppg(o); d.close(); tegn();
      angreVis('Slettet: '+o.navn,function(){ if(f.aktiv===undefined) delete o.aktiv; else o.aktiv=f.aktiv; delete o.slettet; delete o.slettetAv; lagreOppg(o); tegn() }) };
    var b2=document.getElementById('slett-denne'); if(b2) b2.onclick=function(){ settHopp(occ.k,occ.slots,true); d.close();
      angreVis('Hoppet over '+datoNorsk(occ.dato),function(){settHopp(occ.k,occ.slots,false)}) };
    var b3=document.getElementById('slett-alle'); if(b3) b3.onclick=function(){ var f=o.slutt, fra=occ?occ.dato:new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate());
      o.slutt=ymd(fra); lagreOppg(o); d.close(); tegn();
      angreVis('Slettet fra '+datoNorsk(fra)+': '+o.navn,function(){ if(f) o.slutt=f; else delete o.slutt; lagreOppg(o); tegn() }) };
  };}
/* v1.51 (Thor 19.10.2026): sveip til venstre på en rute viser «Flytt» og «Slett». Sveipet gjør ingenting selv — knappene åpner arket. */
var SW_AAPEN=null;
function sveipLukk(){ if(SW_AAPEN){ SW_AAPEN.classList.remove('sw-open'); [].forEach.call(SW_AAPEN.children,function(c){if(!c.classList.contains('swipe-akt'))c.style.transform=''}); SW_AAPEN=null; } }
function sveipId(t){ var tm=t.querySelector('.tmain'); if(!tm) return null; var k=tm.dataset.s||(tm.dataset.f||'').split(',')[0]||''; return k.split('|')[0]||null }
function sveipBind(t){ var id=sveipId(t); if(!id||t.dataset.sw) return; var o=OPPG.filter(function(x){return x.id===id})[0]; if(!o||o.tur) return;
  t.dataset.sw='1'; t.classList.add('sw');
  var a=document.createElement('div'); a.className='swipe-akt';
  var tbS=t.querySelector('.tb'), naaS=tbS&&tbS.dataset.naa, tilS=naaS==='thor'?'anniken':naaS==='anniken'?'thor':null; if(!kanSendes(o)) tilS=null; /* v1.99.0: pila til den andre voksne */
  var SWW=tilS?222:148; t.style.setProperty('--sww',SWW+'px');
  a.innerHTML=(tilS?'<button type="button" class="sa-send" style="--sc:'+PMAP[tilS].farge+'" aria-label="Gi til '+PMAP[tilS].navn+'">➜<span>'+PMAP[tilS].navn+'</span></button>':'')+'<button type="button" class="sa-flytt" aria-label="Flytt">⏭<span>Flytt</span></button><button type="button" class="sa-slett" aria-label="Slett">🗑<span>Slett</span></button>';
  t.insertBefore(a,t.firstChild);
  var knapp=function(){return t.querySelector('.ti')||t.querySelector('.tb')||t.querySelector('.tmain')};
  if(tilS) a.querySelector('.sa-send').onclick=function(e){e.stopPropagation(); sveipLukk(); sendTil(o,tbS.dataset.k,+tbS.dataset.d,tilS)};
  a.querySelector('.sa-flytt').onclick=function(e){e.stopPropagation(); sveipLukk(); aapneArk(id,knapp()); setTimeout(function(){var r=document.getElementById('ark-dagrad'); if(r&&r.scrollIntoView) r.scrollIntoView({block:'center'})},60)};
  a.querySelector('.sa-slett').onclick=function(e){e.stopPropagation(); sveipLukk(); aapneArk(id,knapp()); setTimeout(function(){var b=document.getElementById('slett-start'); if(b) b.click()},60)};
  var x0=0,y0=0,dx=0,modus=null,start=0;
  t.addEventListener('touchstart',function(e){ if(e.touches.length!==1) return; x0=e.touches[0].clientX; y0=e.touches[0].clientY; dx=0; modus=null; start=t.classList.contains('sw-open')?-SWW:0; if(SW_AAPEN&&SW_AAPEN!==t) sveipLukk(); },{passive:true});
  t.addEventListener('touchmove',function(e){ var ddx=e.touches[0].clientX-x0, ddy=e.touches[0].clientY-y0;
    if(!modus){ if(Math.abs(ddx)>12&&Math.abs(ddx)>Math.abs(ddy)*1.5) modus='h'; else if(Math.abs(ddy)>10) modus='v'; else return; }
    if(modus!=='h') return; e.preventDefault(); dx=ddx; var p=Math.max(-SWW-12,Math.min(0,start+dx)); t.classList.add('sw-drag');
    [].forEach.call(t.children,function(c){if(!c.classList.contains('swipe-akt'))c.style.transform='translateX('+p+'px)'}); },{passive:false});
  t.addEventListener('touchend',function(){ if(modus!=='h') return; t.classList.remove('sw-drag'); [].forEach.call(t.children,function(c){if(!c.classList.contains('swipe-akt'))c.style.transform=''});
    var p=start+dx; if(p<-70){ t.classList.add('sw-open'); SW_AAPEN=t; } else { t.classList.remove('sw-open'); if(SW_AAPEN===t) SW_AAPEN=null; } modus=null; });
  t.addEventListener('click',function(e){ if(t.classList.contains('sw-open')&&!e.target.closest('.swipe-akt')){ e.stopPropagation(); e.preventDefault(); sveipLukk(); } },true);
}
document.addEventListener('touchstart',function(e){ if(SW_AAPEN&&!SW_AAPEN.contains(e.target)) sveipLukk(); },{passive:true});
function lagreArk(){
  var d=document.getElementById('ark'), id=d.dataset.id;
  var o=OPPG.filter(function(x){return x.id===id})[0]; if(!o){d.close();return}
  if(!erVoksen()){d.close();return}
  var klv=null, mi0=document.getElementById('ark-minn-tid');
  if(mi0&&!document.getElementById('ark-minn').hidden){ klv=klLes(mi0,document.getElementById('ark-minn-tid-kl'));
    if(klv.mangler){ toast('Velg et klokkeslett'); return }
    if(klv.kl&&lukerForOppg(o).some(function(l){return l.tid===klv.tid})) klv.kl=false; /* samme tid som en luke = luka */
    if(klv.kl&&!(o.minn&&o.minn.kl&&o.minn.tid===klv.tid)){ var tilK=(o.minn&&o.minn.til&&o.minn.til.length)?o.minn.til:((o.hvem&&o.hvem.length)?o.hvem:[valgt||'thor']), fullK=klFull(tilK,o); if(fullK){ toast(klFullTekst(fullK)); return } } }
  var nytt=document.getElementById('ark-notat').value.replace(/\s+$/,'');
  if(nytt)o.notat=nytt; else delete o.notat;
  var ni=document.getElementById('ark-navn-inn'), nyNavn=ni&&!ni.hidden?ni.value.replace(/\s+/g,' ').trim():''; var navnEndret=!!(nyNavn&&nyNavn!==o.navn);
  if(navnEndret) o.navn=nyNavn;
  var g0=gruppeFor(o); /* v1.83: bolken før varselet endres — ellers låses lappen til gammel bolk når varsel legges til/fjernes */
  var mi=document.getElementById('ark-minn-tid'), minnEndret=false;
  if(mi&&!document.getElementById('ark-minn').hidden){ var nt=klv?klv.tid:(mi.value||''), gt=(o.minn&&o.minn.tid)||'', nk=!!(klv&&klv.kl), gk=!!(o.minn&&o.minn.kl);
    if(nt!==gt||(nt&&nk!==gk)){ minnEndret=true; if(nt){ var iF=o.minn&&o.minn.iFerie; o.minn={tid:nt, til:(o.minn&&o.minn.til&&o.minn.til.length)?o.minn.til:((o.hvem&&o.hvem.length)?o.hvem.slice():[valgt||'thor']), av:valgt||(o.minn&&o.minn.av)||'thor'}; if(nk) o.minn.kl=true; if(iF) o.minn.iFerie=iF; } else delete o.minn; } }
  var dato0=o.dato, nyRunde=false; if(!o.egen&&o.int==='dato'&&!document.getElementById('ark-minn').hidden){ var dn=document.getElementById('ark-dato'); if(dn&&dn.value&&dn.value!==dn.dataset.fra){ var r=settDato(o,dn.value); nyRunde=r==='nyforekomst'; if(r==='tilbake'){d.close(); return} } }
  var lappEndret=false, snap0=JSON.stringify([o.hvem,o.poeng,o.min]); if(o.egen&&!document.getElementById('ark-minn').hidden) lappEndret=lesArkLapp(o); var lappAnnet=snap0!==JSON.stringify([o.hvem,o.poeng,o.min]);
  var omPlan=lappEndret&&!!o.minn;
  var gs=document.getElementById('ark-gruppe'), grEndret=false;
  if(gs&&!document.getElementById('ark-minn').hidden&&gs.value!==g0){ grEndret=true; if(gs.value===gruppeStd(o)) delete o.gruppe; else o.gruppe=gs.value; }
  o.ts=new Date().toISOString();
  try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(e){}
  if(db){var dok=JSON.parse(JSON.stringify(o));if(!dok.rull)delete dok.rull;db.child('oppgaver/'+id).set(dok).catch(function(){status('Kunne ikke lagre delt — ligger på denne enheten.')})}
  /* v1.58 (Thor 23.10): er en ny dato valgt i kalenderen, flytter «Ferdig» også oppgaven — uten å måtte trykke «Flytt til» først */
  var okb=document.querySelector('#ark-dagrad .dato-ok'); if(okb&&!okb.hidden){ okb.click(); tegn(); if(minnEndret){VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){}} return; }
  if(o.dato!==dato0){ angreVis('Flyttet: '+o.navn,function(){o.dato=dato0; lagreOppg(o); VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){} tegn()}); d.close(); tegn(); toast('Flyttet til '+datoNorsk(new Date(o.dato+'T12:00:00'))+(nyRunde?' — ikke fullført der':' ✓')); if(minnEndret||omPlan||o.minn){VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){}} return; }
  if(lappAnnet&&!minnEndret&&!grEndret&&!navnEndret){ d.close(); toast('Lagret ✓'); tegn(); if(omPlan){VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){}} return; }
  d.close(); toast(minnEndret?(o.minn?'⏰ Varsel: '+lukeNavn(o.minn.tid,o.dato||ymd(NAA)):'Varselet er fjernet'):(grEndret?'Flyttet til «'+(GRUPPE_NAVN[gruppeFor(o)]||gruppeFor(o))+'» ✓':(navnEndret||lappAnnet?'Lagret ✓':'Notatet er lagret ✓'))); tegn();
  if(minnEndret||omPlan){VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){}}
}
var ARK_BUNDET=false;
function arkInit(){ /* arket ligger nederst i dokumentet — bind knappene første gang det åpnes */
  if(ARK_BUNDET)return true;
  var d=document.getElementById('ark'); if(!d)return false;
  document.getElementById('ark-lagre').onclick=lagreArk;
  document.getElementById('ark-x').onclick=function(){d.close()};
  document.getElementById('ark-avbryt').onclick=function(){d.close()};
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  ARK_BUNDET=true; return true;
}

var valgt=null, FERD_OPEN=false;
/* v1.42 (Thor 19.10.2026): bla framover dag for dag over oppgavene — aldri bakover forbi i dag, og appen åpner alltid på i dag.
   Trykk på datoen for å hoppe rett til en dag i fargekalenderen (v1.100.0). */
var VIS_OFF=0, VIS_MAX=92, /* v1.100.0: tre måneder fram (Thor 15.12.2026), var to uker */ SKJULT_TS=0;
function visDag(){var t=new Date();return addDays(new Date(t.getFullYear(),t.getMonth(),t.getDate(),12),VIS_OFF)}
function antForDag(d){var m=mandag(d), k=ukeKey(m), di=(d.getDay()+6)%7;
  return planUke(m).filter(function(s){return s.dag===di&&!s.o.bonus&&(!valgt||s.person===valgt)&&!erGjort(k,s.key)}).length}
function tegnDagnav(){var el=document.getElementById('dagnav'); if(!el) return; var d=visDag(), n=antForDag(d);
  if(VIS_OFF===0&&!fravFor(d,valgt)){try{n+=forfalte().filter(function(s){return !valgt||s.person===valgt}).length}catch(e){}} /* i dag teller også det som henger igjen */
  var lbl=VIS_OFF===0?'I dag':(VIS_OFF===1?'I morgen':DAGER[(d.getDay()+6)%7]);
  el.innerHTML='<button type="button" id="dn-bak" aria-label="Dagen før"'+(VIS_OFF<=0?' disabled':'')+'>‹</button>'+
    '<div class="dn-mid"><div class="dn-dato" id="dn-velg" role="button" tabindex="0" aria-label="Velg dag i kalenderen">'+esc(lbl)+' '+d.getDate()+'.'+(d.getMonth()+1)+'. <span aria-hidden="true">📅</span></div><div class="dn-ant" id="dn-sub"></div>'+(VIS_OFF===0?'':'<button type="button" class="dn-idag" id="dn-idag">↩ I dag</button>')+'</div>'+
    '<button type="button" id="dn-fram" aria-label="Neste dag"'+(VIS_OFF>=VIS_MAX?' disabled':'')+'>›</button>';
  document.getElementById('dn-bak').onclick=function(){if(VIS_OFF>0){VIS_OFF--;tegn()}};
  document.getElementById('dn-fram').onclick=function(){if(VIS_OFF<VIS_MAX){VIS_OFF++;tegn()}};
  var ti=document.getElementById('dn-idag'); if(ti) ti.onclick=function(){VIS_OFF=0;tegn()};
  var dv=document.getElementById('dn-velg'); dv.onclick=function(){ var t0=new Date(), i0=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate(),12), inp=document.createElement('input'); inp.type='date'; inp.min=ymd(i0); inp.max=ymd(addDays(i0,VIS_MAX)); inp.value=ymd(visDag());
    inp.addEventListener('change',function(){ VIS_OFF=Math.max(0,Math.min(VIS_MAX,Math.round((new Date(inp.value+'T12:00:00')-i0)/86400000))); tegn(); }); fdAapne(inp,valgt); };
  dv.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){e.preventDefault();dv.onclick()} };}
document.addEventListener('visibilitychange',function(){ if(document.hidden){SKJULT_TS=Date.now();return}
  if(VIS_OFF&&SKJULT_TS&&Date.now()-SKJULT_TS>5*60000){VIS_OFF=0;try{tegn()}catch(e){}} }); /* tilbake i appen etter en stund = i dag */
/* v1.80.3 (Thor 16.11.2026): NAA ble bare satt da appen ble lastet. Sto appen åpen over natta (kjøkken-iPad, eller i bakgrunnen på telefonen),
   ble den stående på gårsdagen til den ble lukket. Nå sjekkes datoen hvert minutt og hver gang appen kommer fram igjen — nytt døgn = ny dag, ny uke og nye varsler. */
function dagSkifte(){ var n=new Date(); if(ymd(n)===ymd(NAA)) return false;
  var gammelMan=mandag(NAA), nyUke=ymd(mandag(n))!==ymd(gammelMan);
  if(ymd(visUke)===ymd(gammelMan)) visUke=mandag(n); /* ukeoversikten følger med hvis den sto på denne uka */
  NAA=n; VIS_OFF=0; VARSLET_NAA=false; if(nyUke) BACKUP_NAA=false;
  try{if(window.__nyRaskDag) window.__nyRaskDag()}catch(e){}
  try{tegn()}catch(e){}
  try{planleggVarsler()}catch(e){} try{planleggBackup()}catch(e){} try{ryddMinn()}catch(e){}
  return true }
document.addEventListener('visibilitychange',function(){ if(!document.hidden) dagSkifte() });
window.addEventListener('pageshow',dagSkifte); window.addEventListener('focus',dagSkifte);
setInterval(dagSkifte,60000);
try{valgt=localStorage.getItem('ft-person')||null}catch(e){}
(function(){var q='';try{q=(new URLSearchParams(location.search).get('p')||location.hash.replace('#','')||'').toLowerCase()}catch(e){}
  if(q==='vårin'||q==='varin')q='vaarin';
  if(q==='alle'){valgt=null;try{localStorage.removeItem('ft-person')}catch(e){}}
  else if(q&&PMAP[q]){valgt=q;try{localStorage.setItem('ft-person',q)}catch(e){}}})();
try{var lu=JSON.parse(localStorage.getItem('ft-uker')||'{}');UKER=lu||{}}catch(e){}
/* v1.91 (Thor 3.12.2026): én kilde for en datooppgaves faktiske dato og status — utsettelser fra tavla teller, og hakene leses på riktig forekomst */
function datoStatus(o){ if(!o||o.int!=='dato'||!o.dato) return null;
  var orig=new Date(o.dato+'T00:00:00'), uk0=ukeKey(orig), dag0=(orig.getDay()+6)%7, pre=o.id+'|'+dag0+'|', u0=UKER[uk0]||{};
  var eff=orig, utsatt=false; Object.keys(u0.utsett||{}).forEach(function(k){var v=u0.utsett[k]; if(v&&k.indexOf(pre)===0){var d=new Date(v+'T00:00:00'); if(!utsatt||d>eff){eff=d; utsatt=true}}});
  var gjort=false, sjekk=function(uk,ok){var g=(UKER[uk]||{}).gjort||{}; Object.keys(g).forEach(function(k){if(!gjort&&k.indexOf(o.id+'|')===0&&ok(k)&&erGjort(uk,k)) gjort=true})};
  var fl=u0.flytt||{}, dagerOrig=[dag0]; Object.keys(fl).forEach(function(k){if(k.indexOf(pre)===0&&fl[k]!=null) dagerOrig.push(+fl[k])});
  sjekk(uk0,function(k){var p=k.split('|'); return p.length===3&&dagerOrig.indexOf(+p[1])>=0});
  if(utsatt){ var ed=(eff.getDay()+6)%7; sjekk(ukeKey(eff),function(k){var p=k.split('|'); return +p[1]===ed&&p[3]==='u'+uk0+'-'+dag0}); }
  return {eff:eff, effYmd:ymd(eff), utsatt:utsatt, gjort:gjort, uk0:uk0, dag0:dag0};
}
function rytmeTekstEff(o){ var st=datoStatus(o); return st&&st.utsatt?'én gang: '+datoNorsk(st.eff)+' (utsatt fra '+datoNorsk(new Date(o.dato+'T12:00:00'))+')':rytmeTekst(o) }
function datoChip(st){ if(!st) return ''; var i0=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate());
  return st.gjort?'<span class="ds-chip ok">✓ Fullført</span>':'<span class="ds-chip'+(st.eff<i0?' sen':'')+'">○ Ikke fullført'+(st.eff<i0?' · henger':'')+'</span>'; }
/* flytter en datooppgave: ny dato = ny forekomst, alltid uavkrysset. Utsettelser fra tavla blir foreldet av seg selv (v1.52.2) — men lander den nye datoen på den opprinnelige, må utsettelsen fjernes */
function settDato(o,v){ var st=datoStatus(o); if(!st||!v||v===st.effYmd) return false; v=ikkeFortid(v); if(v===st.effYmd) return false;
  if(v===o.dato&&st.utsatt){ var u=UKER[st.uk0]||{}; Object.keys(u.utsett||{}).forEach(function(k){if(k.indexOf(o.id+'|'+st.dag0+'|')===0){var p=k.split('|'); utsett(st.uk0,o,+p[1],p[2],null)}}); return 'tilbake'; }
  o.dato=v; return st.gjort?'nyforekomst':true; }
function lagreLokalt(){try{localStorage.setItem('ft-uker',JSON.stringify(UKER))}catch(e){}}

function ukeDoc(key){if(!UKER[key])UKER[key]={gjort:{}};if(!UKER[key].gjort)UKER[key].gjort={};return UKER[key]}
/* v1.55 (Thor 19.10): én-veis kobling fra Livskraft — en A/B-økt logget der huker av treningsruta her. Familieteamet skriver aldri til Livskraft. */
var LK={thor:{},anniken:{}};
/* v1.90.0 (Thor 2.12.2026): hver rute godtar bare sin egen øktype — styrkeruta (x-okt-, x-ferieokt-) tar A/B/hjemmeøkt, 10-minutteren (x-atteminutt-) tar bare M. Feltet «lk» på en oppgave kan overstyre (f.eks. "M" eller "ABH"). Fortsatt bare lesing: Familieteamet skriver aldri til Livskraft. */
var LK_NAVN={A:'A',B:'B',H:'hjemmeøkt',M:'10-minutteren'};
function lkTyper(id){ if(!id) return null; var o=OPPG.filter(function(x){return x.id===id})[0]; if(o&&o.lk) return String(o.lk).split('');
  if(id.indexOf('x-atteminutt-')===0) return ['M']; if(id.indexOf('x-okt-')===0||id.indexOf('x-ferieokt-')===0) return ['A','B','H']; return null }
function lkType(slot,key){ if(!slot) return null; var pa=slot.split('|'), ty=lkTyper(pa[0]), p=pa[2], t; if(!ty) return null;
  try{ t=(LK[p]||{})[ymd(addDays(ukeFraKey(key),+pa[1]))] }catch(e){ return null }
  t=(t||[]).filter(function(x){return ty.indexOf(x)>=0}); return t.length?(LK_NAVN[t[t.length-1]]||t[t.length-1]):null }
function erGjortFT(key,slot){var u=UKER[key];return !!(u&&u.gjort&&u.gjort[slot])}
function erGjort(key,slot){return erGjortFT(key,slot)||!!lkType(slot,key)}
var BELONNING={}, INNLOST={}; /* innlost: '<uke>-<nivå>' -> {ts,by,tekst} — familien merker at belønningen faktisk ble gjort */
function innlos(key,idx,tekst,person){var id=key+'-'+idx; var dok={ts:new Date().toISOString(),by:person||'familie',tekst:tekst||''};
  INNLOST[id]=dok; tegn(); toast('🎉 Gjort — '+(tekst||'belønning'));
  if(db){db.child('innlost/'+id).set(dok).catch(function(){})}}
function angreInnlos(key,idx){var id=key+'-'+idx; delete INNLOST[id]; tegn(); if(db){db.child('innlost/'+id).set(null).catch(function(){})}} /* uke -> {ikon,tekst,hvorfor,by} — Bjørn/Ukesjekken skriver ukas familiestund */
function ukasStund(key){
  var b=BELONNING[key]; if(b&&b.tekst) return {ikon:b.ikon||'🎯',tekst:b.tekst,fra:'Bjørn'};
  var mnd=ukeFraKey(key).getMonth(); var ses=mnd>=9||mnd<=1?(mnd>=10||mnd<=1?'vinter':'host'):(mnd<=4?'vaar':(mnd<=7?'sommer':'host'));
  var liste=(INNST.sesong&&INNST.sesong[ses])||SESONG[ses]||[]; if(!liste.length) return null;
  var n=parseInt(key.slice(-2),10)||0; var v=liste[n%liste.length]; return {ikon:v[0],tekst:v[1],fra:'sesongforslag'};
}
var TILSTAND={}; /* oppgave-id -> {sist:'grov'|'lett', dato:'YYYY-MM-DD'} — for oppgaver med veksle:true */
/* Modus denne gangen: grov hvis det er lenge siden sist grov (≥ 10 dager) eller aldri; ellers lett. En hoppet-over uke gir automatisk grov. */
function modus(o,dato){
  if(!o.veksle) return null;
  var t=TILSTAND[o.id]; if(!t||!t.dato) return 'grov';
  var d=Math.round((dato-new Date(t.dato+'T00:00:00'))/86400000);
  if(t.sist==='grov'&&d<10) return 'lett';
  return 'grov';
}
function mdTag(o,dato){if(!o.veksle)return '';var m=modus(o,dato);return ' <span class="md '+m+'">'+(m==='grov'?'GROV':'lett')+'</span>'}
var PENDING={}; /* slot -> {key,val,ts} — egne trykk som ikke er bekreftet av delt lagring ennå */
/* v1.105.0 (Thor 18.12.2026): haken skal kjennes og synes før raden forsvinner. Haken vises straks (pop og fade), telefonen gir et lite dunk,
   og først etter animasjonen tegnes dagens liste på nytt. Resten av siden tegnes når telefonen har ledig tid. */
var HAK_MS=560, TEGN_T=null, IDAG_T=null, HAK_LAAS=0;
function tegnSnart(){ clearTimeout(TEGN_T); TEGN_T=setTimeout(function(){ (window.requestIdleCallback||function(f){setTimeout(f,0)})(function(){ try{tegnResten()}catch(e){console.error(e)} },{timeout:1500}) },350); }
function tegnEtterHak(){ HAK_LAAS=Date.now()+HAK_MS; clearTimeout(IDAG_T); IDAG_T=setTimeout(function(){ HAK_LAAS=0; try{tegnIdag();var fs=document.querySelector('#ferdigstripe summary');if(fs&&HAKET_NAA){fs.classList.remove('puls');void fs.offsetWidth;fs.classList.add('puls')}HAKET_NAA=false}catch(e){} tegnSnart(); },HAK_MS); }
var HAKET_NAA=false;
var HAP=null; function haptikk(){ try{ if(navigator.vibrate&&navigator.vibrate(12)) return; if(!HAP){ HAP=document.createElement('label'); HAP.setAttribute('aria-hidden','true'); HAP.style.cssText='position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none'; var i=document.createElement('input'); i.type='checkbox'; i.setAttribute('switch',''); i.tabIndex=-1; HAP.appendChild(i); document.body.appendChild(HAP); } HAP.click(); }catch(e){} } /* iOS 18+: et trykk på en «switch» gir haptikk */
function hakFeedback(el,paa){ haptikk(); var t=el&&el.closest?el.closest('.tile'):null; if(!t) return; t.classList.toggle('done',paa); t.classList.remove('haker','kollaps'); t.style.height='';
  if(!paa||t.closest('.kompakt')) return; HAKET_NAA=true; void t.offsetWidth; t.classList.add('haker'); /* grønn hake og strek med en gang */
  setTimeout(function(){ if(!t.isConnected||!t.classList.contains('haker')) return; t.style.height=t.offsetHeight+'px'; void t.offsetWidth; t.classList.add('kollaps'); },300); } /* så klapper raden sammen, og «Fullført i dag» blinker */
function toggle(key,slot,person){
  if(!erGjortFT(key,slot)&&lkType(slot,key)){toast('Logget i Livskraft ✓ — endres der');return}
  var u=ukeDoc(key); var naaGjort=!u.gjort[slot];
  var val=naaGjort?Date.now():null;
  if(naaGjort) u.gjort[slot]=val; else delete u.gjort[slot];
  PENDING[key+'#'+slot]={key:key,slot:slot,val:val,ts:Date.now()};
  lagreLokalt(); tegnEtterHak();
  if(naaGjort) try{stoppVarselNaa(OPPG.filter(function(o){return slot.indexOf(o.id+'|')===0})[0])}catch(e){}
  if(naaGjort){var p=OPPG.filter(function(o){return slot.indexOf(o.id+'|')===0})[0];if(['erik','vaarin','oscar'].indexOf(person)>=0)toast('+'+(p?p.poeng:1)+' ⭐ '+(PMAP[person]?PMAP[person].navn:'')); /* v1.105.0: voksne får bare angre-linja, ikke to meldinger per hake */
    angreVis('Huket av: '+(p?p.navn:''),function(){if(erGjort(key,slot))toggle(key,slot,person)},6000);
    if(p&&p.veksle){var md=modus(p,NAA);TILSTAND[p.id]={sist:md,dato:ymd(NAA)};if(db){db.child('tilstand/'+p.id).set({sist:md,dato:ymd(NAA),by:person||'familie'}).catch(function(){})}}}
  if(db){
    var upd={}; upd['uker/'+key+'/gjort/'+slot]=val; upd['uker/'+key+'/by']=person||'familie'; upd['uker/'+key+'/ts']=new Date().toISOString();
    db.update(upd).catch(function(e){status('Kunne ikke lagre delt — lagret på enheten. ('+(e&&e.message)+')')});
  }
}
/* Server-tilstand inn, men egne ferske trykk (siste 20 s) beholdes til de er bekreftet */
function taInnUke(id,gjortServer){
  var g={}; Object.keys(gjortServer||{}).forEach(function(k){if(gjortServer[k])g[k]=gjortServer[k]});
  var naa=Date.now();
  Object.keys(PENDING).forEach(function(pk){var p=PENDING[pk];
    if(p.key!==id) return;
    var bekreftet=(p.val?g[p.slot]===p.val:!g[p.slot]);
    if(bekreftet||naa-p.ts>20000){delete PENDING[pk];return}
    if(p.val) g[p.slot]=p.val; else delete g[p.slot];
  });
  var gammel=UKER[id]||{};
  UKER[id]={gjort:g,bytt:gammel.bytt||{},flytt:gammel.flytt||{},utsett:gammel.utsett||{},hopp:gammel.hopp||{}}; /* v1.79.1 (Thor 13.11): hopp må med, ellers kommer «Slett bare denne gangen» tilbake ved neste synk */
}
function feir(){var f=['#2560a8','#b03a6e','#c9820c','#6a4fc4','#1a9463','#e0a33a'];for(var i=0;i<60;i++){var d=document.createElement('div');d.className='konf';d.style.left=Math.random()*100+'vw';d.style.background=f[i%f.length];d.style.animationDelay=(Math.random()*.6)+'s';d.style.animationDuration=(1.4+Math.random())+'s';iToppen(d);setTimeout(function(x){return function(){x.remove()}}(d),3000)}toast('🎉 Alt gjort!')}
var toastT;function toast(t){var el=iToppen(document.getElementById('toast'));el.textContent=t;el.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){el.classList.remove('show')},1400)}
function status(t){document.getElementById('dbstat').textContent=(t?t+' · ':'')+'versjon '+VERSJON} /* v1.108.2: versjonen står nederst, så det er lett å se om telefonen har den nye */

/* ---------- v1.16: «Ferdig for i dag» og varsler ---------- */
var FERDIG={}; /* 'YYYY-MM-DD' -> {person:{ts,gjort,av}} — barnet melder at dagen er gjort; de voksne får varsel */
try{FERDIG=JSON.parse(localStorage.getItem('ft-ferdig')||'{}')||{}}catch(e){}
function ferdigFor(person){var d=FERDIG[ymd(NAA)];return !!(d&&d[person])}
function ferdigIDag(){var d=FERDIG[ymd(NAA)]||{};return ['erik','vaarin','oscar'].filter(function(id){return d[id]})}
/* v1.17 FRAVÆRSMODUS: fravaer/<dato>/<person> = {navn, varsel:'HH:MM', linjer:[{t:'HH:MM',x,hard,l}], lenke, kilde}.
   Den dagen vises bare fraværet for personen; husoppgavene skjules og telles ikke (huskelapper beholdes).
   Klokkeslett er ellers forbudt i appen — fraværsdager er det ene unntaket (Thor 13.10.2026). */
var FRAVAER={}, FRAV_LASTET=false;
try{FRAVAER=JSON.parse(localStorage.getItem('ft-fravaer')||'{}')||{}}catch(e){}
function fravFor(dato,person){var d=FRAVAER[typeof dato==='string'?dato:ymd(dato)];return (d&&person&&d[person])||null}
function fravHard(f){return (f.linjer||[]).filter(function(l){return l&&l.hard&&l.t}).map(function(l){return l.t+' '+l.x}).join(' · ')}
function settFravaer(person,dato,obj){var d=ymd(dato);if(!FRAVAER[d])FRAVAER[d]={};if(obj)FRAVAER[d][person]=obj;else delete FRAVAER[d][person];
  try{localStorage.setItem('ft-fravaer',JSON.stringify(FRAVAER))}catch(e){};tegn();
  if(db){db.child('fravaer/'+d+'/'+person).set(obj||null).catch(function(){status('Kunne ikke lagre fraværet delt.')})}}
function meldFerdig(person,angre,gjort,av){
  var dag=ymd(NAA); if(!FERDIG[dag])FERDIG[dag]={};
  if(angre){delete FERDIG[dag][person]}else{FERDIG[dag][person]={ts:Date.now(),gjort:gjort,av:av}}
  try{localStorage.setItem('ft-ferdig',JSON.stringify(FERDIG))}catch(e){}
  tegn(); toast(angre?'Angret':'✅ Ferdig meldt!');
  if(db){db.child('ferdig/'+dag+'/'+person).set(angre?null:FERDIG[dag][person]).catch(function(){status('Kunne ikke lagre «ferdig» delt.')})}
  if(!angre) ferdigVarsel(dag);
}
/* v1.26 (Thor 17.10): ÉN melding til begge voksne når barna har gjort ALT sitt — ikke ett varsel per trykk.
   Barn som er borte eller ikke har oppgaver i dag, ventes ikke på. Kommer tidligst 20:30 (aldri mas midt i kvelden), og
   ikke etter 21:30. Den voksne som er borte får ingen. Nøkkelen varsler/sendt/<dato>_ferdig gjør at det bare sendes én gang per dag. */
var BARN_FERDIG=['erik','vaarin'];
function ferdigVarsel(dag){
  if(!db||!INNST.ntfy) return;
  var dt=new Date(dag+'T00:00:00'), m=mandag(dt), di=Math.round((dt-m)/86400000), sl=planUke(m);
  var forv=BARN_FERDIG.filter(function(k){return !fravFor(dag,k)&&sl.some(function(s){return s.person===k&&s.dag===di&&!s.o.bonus})});
  var d=FERDIG[dag]||{};
  if(!forv.length||!forv.every(function(k){return d[k]&&(d[k].gjort||0)>=(d[k].av||0)})) return;
  var naa=new Date(), t=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),20,30,0), sent=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),21,30,0);
  if(naa>=sent) return;
  var n=lesNtfy(INNST.ntfy)||{}, ref=db.child('varsler/sendt/'+dag+'_ferdig');
  ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
    if(err||!committed) return;
    var ps=['thor','anniken'].filter(function(p){return n[p]&&!fravFor(dag,p)}); if(!ps.length) return;
    var hvem=forv.map(function(k){var q=PMAP[k];return q?q.dyr+' '+q.kort:''}).join(' og ');
    var at=(t-naa)>120000?Math.floor(t.getTime()/1000):null;
    Promise.all(ps.map(function(p){return ntfyPost(n[p],'Ferdig for i dag',hvem+' har gjort alt sitt i dag 🎉','white_check_mark',at,3,appLenke(p))}))
      .then(function(a){ if(!a.some(Boolean)) ref.set(null).catch(function(){}) });
  });
}
/* Varsel til de voksne via ntfy. Emnet er hemmelig og ligger bare i delt lagring (innstillinger.ntfy), aldri i repoet.
   Teksten holdes uten navn og uten klokkeslett: bare dyr + forbokstav og tallene. */
var NTFY_URL='https://ntfy.sh/';
/* v1.103.0 (Thor 18.12.2026): egne push-varsler. Har en person slått på «Varsler på denne telefonen», går alle varslene til den personen
   via familiens egen varseltjeneste (Cloudflare, innstillinger.push.url) i stedet for ntfy: samme emne, samme sekvens-id-er, samme
   bestill/avlys/liste-kall — bare en annen adresse. Varselet kommer da fra Familieteamet selv (eget ikon, også på Apple Watch), og et
   trykk åpner appen. Tjenesten har ingen kvote som ntfy (60 kall på rad / 250 i døgnet), så en avbestilling etter en hake kommer alltid fram.
   Har personen ingen telefon som tar imot når et varsel går, sender tjenesten det til ntfy i stedet — ingenting går tapt i overgangen. */
function pushPerson(topic){var p=INNST.push;if(!p||!p.url||!topic)return null;var n=lesNtfy(INNST.ntfy)||{};for(var k in n)if(n[k]===topic)return k;return null} /* v1.106.0 (Thor 18.12.2026): ntfy er faset ut — alle varsler går til egen tjeneste; telefoner som ikke er slått på, får ingenting */
function pushNoen(){var x=INNST.push;if(!x||!x.url||!x.paa)return false;for(var k in x.paa)if(x.paa[k])return true;return false}
function pushUrl(){return String((INNST.push&&INNST.push.url)||'').replace(/\/$/,'')}
function nBase(topic){return pushPerson(topic)?pushUrl()+'/k/':NTFY_URL}
function ftvEl(id){return document.getElementById(id)}
var FTV_START=0, FTV_NAVN={thor:'Thor',anniken:'Anniken',erik:'Erik',vaarin:'Vårin'};
function ftvStotte(){try{return !!(pushUrl()&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&(navigator.standalone||matchMedia('(display-mode: standalone)').matches))}catch(e){return false}}
function ftvTopic(p){var n=lesNtfy(INNST.ntfy)||{};return n[p]||''}
function ftvPaaHer(){try{return localStorage.getItem('ft-push-paa')||''}catch(e){return ''}}
function ftvB64(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function ftvPost(p,sti,b){return fetch(pushUrl()+'/k/'+encodeURIComponent(ftvTopic(p))+'/'+sti,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{})}).then(function(r){return r.json()})}
/* Flytt det som alt er bestilt hos ntfy for personen over til tjenesten (samme sekvens-id og tid), og slett det hos ntfy.
   Faste varsler som er slått av (f.eks. fabrikkrunden 18.12.2026), flyttes ikke — de slettes bare. */
function ftvFlytt(p){var topic=ftvTopic(p);if(!topic)return Promise.resolve(0);var av={};
  (Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler||{}).map(function(k){return INNST.varsler[k]})).forEach(function(v){if(v&&v.id&&v.aktiv===false)av[v.id]=1});
  return fetch(NTFY_URL+encodeURIComponent(topic)+'/json?poll=1&sched=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(txt){
    var naa=Date.now()/1000,alle=txt.split('\n').filter(Boolean).map(function(l){try{return JSON.parse(l)}catch(e){return null}}).filter(function(m){return m&&m.event==='message'&&m.time>naa+20});
    return alle.reduce(function(pr,m){return pr.then(function(n){var seq=m.sequence_id||m.id,mm=/^ft-\d{8}-(.+)-[a-z]+$/.exec(seq),slutt=!!(mm&&av[mm[1]]);
      var del=function(){return fetch(NTFY_URL+encodeURIComponent(topic)+'/'+encodeURIComponent(seq),{method:'DELETE',cache:'no-store'}).catch(function(){})};
      if(slutt)return del().then(function(){return n});
      var u=pushUrl()+'/k/'+encodeURIComponent(topic)+'/'+encodeURIComponent(seq)+'?title='+encodeURIComponent(m.title||'Familieteamet')+'&delay='+m.time+(m.click?'&click='+encodeURIComponent(m.click):'')+(m.tags&&m.tags.length?'&tags='+encodeURIComponent(m.tags.join(',')):'')+'&priority='+(m.priority||4);
      return fetch(u,{method:'POST',body:m.message||''}).then(function(r){if(!r.ok)return n;return del().then(function(){return n+1})}).catch(function(){return n})})},Promise.resolve(0));
  }).catch(function(){return -1})}
function ftvSlaPaa(){var p=valgt,st=ftvEl('ftv-status');if(!p||!ftvTopic(p)){st.textContent='Velg hvem du er øverst på tavla først.';return}
  st.textContent='Spør om lov …';
  Notification.requestPermission().then(function(x){if(x!=='granted')throw new Error('Varsler er ikke tillatt. Åpne Innstillinger → Varslinger → Familieteamet og slå på «Tillat varslinger».');
    return Promise.all([navigator.serviceWorker.ready,fetch(pushUrl()+'/vapid').then(function(r){return r.json()})])})
  .then(function(a){var reg=a[0];return reg.pushManager.getSubscription().then(function(sub){return sub||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ftvB64(a[1].key)})})})
  .then(function(sub){return ftvPost(p,'abonner',{sub:sub.toJSON(),enhet:FTV_NAVN[p]+' · '+(/iPad/.test(navigator.userAgent)?'iPad':/iPhone/.test(navigator.userAgent)?'iPhone':'enhet')})})
  .then(function(j){if(!j||!j.ok)throw new Error('Varseltjenesten svarte ikke riktig.');try{localStorage.setItem('ft-push-paa',p)}catch(e){}
    var allerede=INNST.push&&INNST.push.paa&&INNST.push.paa[p];st.textContent=allerede?'På ✓':'Flytter de bestilte varslene fra ntfy …';
    return (allerede?Promise.resolve(0):ftvFlytt(p)).then(function(n){return db.child('innstillinger/push/paa/'+p).set(true).then(function(){if(!INNST.push)INNST.push={};if(!INNST.push.paa)INNST.push.paa={};INNST.push.paa[p]=true;return n})})})
  .then(function(n){st.textContent='På ✓ '+(n>0?n+' bestilte varsler er flyttet over. ':'')+'Et testvarsel kommer om et øyeblikk.';return ftvPost(p,'test',{url:appLenke(p)})})
  .then(function(){tegnFtv()}).catch(function(e){st.textContent=String(e&&e.message||e)})}
function ftvSlaAv(){var p=ftvPaaHer();try{localStorage.removeItem('ft-push-paa')}catch(e){}
  navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){if(sub&&p)ftvPost(p,'avmeld',{sub:{endpoint:sub.endpoint}}).catch(function(){});}).catch(function(){});
  ftvEl('ftv-status').textContent='Av på denne telefonen. Varslene går til de andre telefonene dine — eller til ntfy hvis ingen tar imot.';tegnFtv()}
function ftvSjekk(){var p=ftvPaaHer()||valgt,e=ftvEl('ftv-logg');e.hidden=false;e.textContent='Henter …';
  function kl(t){var d=new Date(t);return d.getDate()+'.'+(d.getMonth()+1)+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+':'+('0'+d.getSeconds()).slice(-2)}
  ftvPost(p,'status',{}).then(function(j){var l=['Familieteamet '+VERSJON+' · '+(FTV_NAVN[p]||p)+' · telefoner: '+((j.telefoner||[]).join(', ')||'ingen')+' · planlagt: '+j.planlagt];
    (j.neste||[]).slice(0,4).forEach(function(x){l.push('neste  '+kl(x.naar)+'  '+String(x.tittel||'').replace(/^Familieteamet\s*·\s*/,'')+': '+x.tekst)});
    (j.logg||[]).slice(0,10).forEach(function(x){l.push(kl(x.t)+'  '+x.hva+(x.om?' om '+x.om:'')+(x.koder!==undefined?' → '+(x.koder||'ingen telefon')+(x.reserve?' (sendt via ntfy)':''):'')+(x.tekst?' «'+x.tekst+'»':''))});
    e.textContent=l.join('\n')}).catch(function(){e.textContent='Fikk ikke kontakt med varseltjenesten.'})}
function tegnFtv(){var w=ftvEl('ftv-wrap');if(!w)return;if(!pushUrl()){w.hidden=true;return}w.hidden=false;
  var paa=ftvPaaHer(),k=ftvEl('ftv-knapp'),t=ftvEl('ftv-test'),sj=ftvEl('ftv-sjekk'),st=ftvEl('ftv-status');
  if(!ftvStotte()){k.hidden=true;t.hidden=true;sj.hidden=true;if(!st.textContent)st.textContent='Åpne Familieteamet fra ikonet på Hjem-skjermen (ikke i Safari) for å slå på. Til da kommer varslene via ntfy.';return}
  k.hidden=false;k.textContent=paa?'Slå av varsler på denne telefonen':'Slå på varsler for '+(FTV_NAVN[valgt]||'deg');k.onclick=paa?ftvSlaAv:ftvSlaPaa;
  t.hidden=!paa;sj.hidden=!paa;sj.onclick=ftvSjekk;
  t.onclick=function(){st.textContent='Sender …';ftvPost(paa,'test',{url:appLenke(paa)}).then(function(j){st.textContent=j&&j.ok?'Sendt ✓ Lås skjermen for å se det på klokka.':'Kom ikke fram.'}).catch(function(){st.textContent='Fikk ikke kontakt med varseltjenesten.'})};
  if(!st.textContent)st.textContent=paa?'På ✓ for '+(FTV_NAVN[paa]||paa)+'.':'Av. Varslene kommer via ntfy til du slår dette på.'}
function ftvOppstart(){ /* abonnementet kan forsvinne (iOS-oppdatering, appen lagt til på nytt) — meld det inn på nytt ved oppstart, eller si fra */
  var p=ftvPaaHer();if(!p||!ftvStotte())return;
  navigator.serviceWorker.ready.then(function(reg){return reg.pushManager.getSubscription()}).then(function(sub){
    if(!sub){try{localStorage.removeItem('ft-push-paa')}catch(e){}tegnFtv();return}
    ftvPost(p,'abonner',{sub:sub.toJSON(),enhet:FTV_NAVN[p]+' · '+(/iPad/.test(navigator.userAgent)?'iPad':'iPhone')}).catch(function(){})}).catch(function(){})}
function lesNtfy(x){ if(!x) return null; if(typeof x==='string') return {thor:x}; return x }
function appLenke(person){ /* v1.21: lenka har både personen og familiekoden. Et varsel åpnes i Safari, som har et annet minne enn hjemskjerm-appen, så uten koden i lenka fikk Safari ingen delt lagring og viste gamle haker (Thor 14.10). Emnet er hemmelig, så koden er like godt vernet som før. */
  try{return location.origin+location.pathname+'?p='+encodeURIComponent(person||'alle')+(KODE?'&k='+encodeURIComponent(KODE):'')}catch(e){return ''}}
function ntfySeq(){return Array.prototype.slice.call(arguments).join('-').replace(/[^A-Za-z0-9_-]/g,'').slice(0,64)}
/* v1.100.2 (Thor 17.12.2026): en lapp ringte to timer etter at den var hakket av. ntfy avviste alt fra enheten (trolig kvoten: 60 kall på rad,
   250 meldinger i døgnet), og hver hake sendte 30–40 nye forsøk, så sperren aldri slapp. Nå: avvises et kall, tar appen pause (5 min, dobles til 30),
   prøver med få kall, og tar resten når det går igjen. Avbestilling rett etter en hake («viktig») går alltid. Siste svar ligger i varsler/ntfystatus. */
var NTP={til:0,trinn:0,proev:0}, NTP_T=null, NTP_LOGG=0; try{NTP=Object.assign(NTP,JSON.parse(localStorage.getItem('ft-ntfy-pause')||'{}'));NTP.proev=0}catch(e){}
function ntpLagre(){try{localStorage.setItem('ft-ntfy-pause',JSON.stringify({til:NTP.til,trinn:NTP.trinn}))}catch(e){}}
function ntpPaaNytt(ms){ clearTimeout(NTP_T); NTP_T=setTimeout(function(){ NTP.proev=0; VARSLET_NAA=false; SVEIP_SIST=0; try{ryddMinn();planleggVarsler()}catch(e){} },ms); }
function ntpLov(viktig){ if(viktig||!NTP.trinn) return true; if(Date.now()<NTP.til||NTP.proev>=3) return false; NTP.proev++; return true; }
function ntpSvar(kode){ /* 0 = kom ikke fram */ var naa=Date.now(), feil=kode===0||kode===429||kode>=500;
  if(feil){ if(naa>=NTP.til){ NTP.trinn=Math.min(4,NTP.trinn+1); NTP.til=naa+Math.min(30,5*Math.pow(2,NTP.trinn-1))*60000; ntpLagre(); ntpPaaNytt(NTP.til-naa+1000); }
    if(db&&naa-NTP_LOGG>60000){ NTP_LOGG=naa; db.child('varsler/ntfystatus').set({ok:false,kode:kode,ts:naa,by:valgt||'familie'}).catch(function(){}); } }
  else if(NTP.trinn&&kode<300){ NTP.trinn=0; NTP.til=0; ntpLagre(); ntpPaaNytt(2000); if(db) db.child('varsler/ntfystatus').set({ok:true,kode:kode,ts:naa,by:valgt||'familie'}).catch(function(){}); } }
document.addEventListener('visibilitychange',function(){ if(!document.hidden&&NTP.trinn) ntpPaaNytt(Math.max(1500,NTP.til-Date.now()+1000)) });
function ntfyPost(topic,tittel,tekst,tag,atUnix,prio,click,seq){ /* samme form som Livskraft v1.9 (verifisert på iPhone): spørring i adressen, teksten i kroppen. v1.33: seq = egen sekvens-id i stien — samme seq erstatter en planlagt melding, DELETE /<emne>/<seq> avbestiller den */
  var push=!!pushPerson(topic); if(!topic||!window.fetch||(!push&&!ntpLov())) return Promise.resolve(false);
  var u=nBase(topic)+encodeURIComponent(topic)+(seq?'/'+seq:'')+'?title='+encodeURIComponent('Familieteamet · '+tittel)+'&tags='+encodeURIComponent(tag||'bell')+'&priority='+(prio||4)+(atUnix?'&delay='+atUnix:'')+(click?'&click='+encodeURIComponent(click):'');
  try{return fetch(u,{method:'POST',body:tekst,keepalive:true}).then(function(r){if(!push)ntpSvar(r.status);return r.ok}).catch(function(){if(!push)ntpSvar(0);return false})}catch(e){return Promise.resolve(false)}
}
/* v1.32 (Thor 17.10.2026): huskelapp-varsler kan avbestilles — ntfy gir en id for hver bestilt melding, den lagres i varsler/sendt, og flyttes, endres eller slettes lappen, slettes den gamle meldingen hos ntfy før den går av. */
function ntfyPostId(topic,tittel,tekst,tag,atUnix,prio,click,seq){
  var push=!!pushPerson(topic); if(!topic||!window.fetch||(!push&&!ntpLov())) return Promise.resolve(null);
  var u=nBase(topic)+encodeURIComponent(topic)+(seq?'/'+seq:'')+'?title='+encodeURIComponent('Familieteamet · '+tittel)+'&tags='+encodeURIComponent(tag||'bell')+'&priority='+(prio||4)+(atUnix?'&delay='+atUnix:'')+(click?'&click='+encodeURIComponent(click):'');
  try{return fetch(u,{method:'POST',body:tekst,keepalive:true}).then(function(r){if(!push)ntpSvar(r.status);if(!r.ok)return null;return r.json().then(function(j){return (j&&j.id)||'ok'}).catch(function(){return 'ok'})}).catch(function(){if(!push)ntpSvar(0);return null})}catch(e){return Promise.resolve(null)}
}
/* v1.37 (Thor 18.10.2026): plenklipp-lappen ble flyttet, men varselet gikk likevel. Avbestilling går nå som GET /<emne>/<id>/delete — en enkel
   forespørsel uten CORS-preflight (DELETE med keepalive feiler stille i Safari) — og svarer om den lyktes, så posten i varsler/sendt bare fjernes når meldingen er borte. */
function ntfyAvbestill(topic,id,viktig){if(!topic||!id||id==='ok'||!window.fetch)return Promise.resolve(true); return ntfyDel(topic,id,viktig);}
/* v1.77.1 (Thor 11.11.2026): flyttede lapper ringte likevel (Slekt og venner-tavla kl. 20, Markedsplanen 19:30). Avbestillingen godtok 404 som «borte»
   og fjernet posten i varsler/sendt uten at noen sjekket at meldingen faktisk var avbestilt hos ntfy. Nå: DELETE /<emne>/<seq> (ntfy sin dokumenterte vei,
   uten keepalive så Safari tar preflighten), GET /delete bare som reserve når DELETE ikke kommer fram, og bare et 2xx-svar teller som avbestilt.
   I tillegg rydder sveipMinn() bort ethvert planlagt lapp-varsel hos ntfy som ikke lenger stemmer med tavla, uansett hvem som flyttet lappen. */
function ntfyDel(topic,seq,viktig){ var push=!!pushPerson(topic); if(!push&&!ntpLov(viktig)) return Promise.resolve(false); var u=nBase(topic)+encodeURIComponent(topic)+'/'+encodeURIComponent(seq);
  var sv=function(k){if(!push)ntpSvar(k)};
  try{ return fetch(u,{method:'DELETE',cache:'no-store'}).then(function(r){sv(r.status);return r.ok}).catch(function(){
      return fetch(u+'/delete',{cache:'no-store'}).then(function(r){sv(r.status);return r.ok}).catch(function(){sv(0);return false}); }); }catch(e){return Promise.resolve(false)} }
/* v1.37: lapper bestilt før v1.32 har ingen lagret id. Da letes meldingen opp blant de planlagte hos ntfy (samme dato, tittelen Huskelapp, samme tekst eller klokkeslett) og slettes på meldings-id. null = fikk ikke lest lista. */
function ntfyFinnLapp(topic,dato,tekst,tid){if(!topic||!window.fetch)return Promise.resolve([]);var naa=Date.now();
  return fetch(nBase(topic)+encodeURIComponent(topic)+'/json?poll=1&sched=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(txt){
    return txt.split('\n').filter(Boolean).map(function(l){try{return JSON.parse(l)}catch(e){return null}}).filter(function(m){
      if(!m||m.event!=='message'||m.time*1000<=naa||String(m.title||'').indexOf('Familieteamet · Huskelapp')!==0) return false;
      var tm=new Date(m.time*1000), hm=('0'+tm.getHours()).slice(-2)+':'+('0'+tm.getMinutes()).slice(-2);
      return ymd(tm)===dato&&((tekst!=null&&m.message===tekst)||(tid&&hm===tid)); }).map(function(m){return m.sequence_id||m.id}); /* v1.77.1 */
  }).catch(function(){return null});}
/* v1.100.2: haken avbestiller varselet med en gang (før: etter 1,5 s, og da var telefonen ofte lagt bort). Posten fjernes først når ntfy har bekreftet,
   så angres haken, bestilles varselet på nytt. Går det ikke, får den som huket av beskjed. */
function stoppVarselNaa(o){ if(!db||!o||!o.minn||!INNST.ntfy||!UKER_LASTET||!OPPG_LASTET) return;
  [0,1,2].forEach(function(d){ var dag=addDays(new Date(),d), yd=ymd(dag); if(!minnPaa(o,yd)||!minnGjort(o,yd)) return;
    var ref=db.child('varsler/sendt/'+yd+'_minn_'+o.id);
    ref.once('value').then(function(sn){ var e=sn.val(); if(!e||minnTidMs(yd,e.tid||o.minn.tid)<=Date.now()) return;
      return stoppMedNyeForsok(e,yd,o,ref,0); }).catch(function(){}); }); }
/* v1.105.0 (Thor 18.12.2026): «lot seg ikke stoppe» kom på hver hake. Nå prøver appen stille på nytt (etter 20 s og 2 min), og sier bare fra
   hvis varselet som ikke lot seg stoppe, er ditt eget og alle forsøk feilet. */
function stoppMedNyeForsok(e,yd,o,ref,n){ return avbestillMinn(e,yd,o,o.id,true).then(function(ok){ if(ok) return ref.set(null); if(!minnGjort(o,yd)) return;
  if(n<2){ setTimeout(function(){ if(minnGjort(o,yd)&&minnTidMs(yd,e.tid||o.minn.tid)>Date.now()) stoppMedNyeForsok(e,yd,o,ref,n+1) },n?120000:20000); return; }
  var mine=false; try{ mine=!!valgt&&minnMott(o,yd).indexOf(valgt)>=0 }catch(er){} if(mine) toast('Varselet for «'+String(o.navn||'').slice(0,40)+'» kan komme likevel'); }); }
function minnTidMs(yd,tid){ var h=String(tid||'').split(':'), d=new Date(yd+'T00:00:00'); return new Date(d.getFullYear(),d.getMonth(),d.getDate(),+h[0]||0,+h[1]||0,0).getTime(); }
function avbestillMinn(e,dato,o,id,viktig){var n=lesNtfy(INNST.ntfy)||{};
  if(!e.ids&&(id||o)){ var oid=id||o.id; /* v1.79.2: posten mangler id-er (bestillingen ble avbrutt underveis) — sekvens-id-en er fast, så slett den hos alle */
    var hvem=Object.keys(n).filter(function(p){return n[p]}); /* v1.105.0: bare dem lappen gjelder — før ble ntfy spurt for hele familien, og en treg ntfy ga feilmelding på hver hake */
    if(o){ try{ var mt=minnMott(o,dato); if(mt&&mt.length) hvem=hvem.filter(function(p){return mt.indexOf(p)>=0}) }catch(er){} }
    return Promise.all(hvem.map(function(p){return ntfyDel(n[p],ntfySeq('ft',dato,'minn',oid,p),viktig)})).then(function(a){return a.every(Boolean)}); }
  if(e.ids) return Promise.all(Object.keys(e.ids).map(function(p){var x=e.ids[p]; return x?ntfyAvbestill(x.t,x.id,viktig):true})).then(function(a){return a.every(Boolean)});
  var tekst=o?o.navn:null; if(tekst==null&&!e.tid) return Promise.resolve(true);
  return Promise.all(Object.keys(n).filter(function(p){return n[p]}).map(function(p){return ntfyFinnLapp(n[p],dato,tekst,e.tid).then(function(ids){
    if(ids===null) return false; return Promise.all(ids.map(function(id){return ntfyAvbestill(n[p],id)})).then(function(a){return a.every(Boolean)}); })})).then(function(a){return a.every(Boolean)});}
/* v1.33 (Thor 17.10.2026): kveldsvarsler med stopp:true («Ferdig for i dag?», kveldssjekken) avbestilles for den som er ferdig:
   har trykket «Ferdig for i dag», eller har hak på alt sitt i dag. Angres det, bestilles varselet på nytt så lenge klokka ikke har passert.
   Neste dag er en egen melding og går som vanlig. Hver melding har fast sekvens-id ft-<dato>-<varsel>-<person> hos ntfy, så avbestilling og
   ny bestilling er trygt fra alle enheter samtidig — samme id erstatter, DELETE fjerner. */
function dagFerdig(p,yd){
  if(FERDIG[yd]&&FERDIG[yd][p]) return true;
  if(!UKER_LASTET||!OPPG_LASTET) return false;
  var dt=new Date(yd+'T00:00:00'), m=mandag(dt), di=Math.round((dt-m)/86400000), key=ukeKey(m);
  var sl=planUke(m).filter(function(s){return s.person===p&&s.dag===di&&!s.o.bonus});
  return sl.length>0&&sl.every(function(s){return erGjort(key,s.key)});
}
/* v1.34 (Thor 17.10.2026): et varsel kan peke på én oppgave (oppg:'<id>') — da stoppes det når den oppgaven er hakket av denne uka, uansett dag eller hvem. Brukes for «Bestill maten» onsdag 20:10. */
function oppgGjort(id,yd){
  if(!UKER_LASTET||!OPPG_LASTET) return false;
  var m=mandag(new Date(yd+'T00:00:00')), key=ukeKey(m), sl=planUke(m).filter(function(s){return s.o.id===id});
  return sl.length>0&&sl.every(function(s){return erGjort(key,s.key)});
}
/* v1.64: varsel knyttet til en daglig oppgave (oppgDag) stoppes per person og per dag — egen hake, eller én hake i en samarbeidsoppgave */
function oppgGjortP(id,p,yd){
  if(!UKER_LASTET||!OPPG_LASTET) return false;
  var dt=new Date(yd+'T00:00:00'), m=mandag(dt), key=ukeKey(m), wd=(dt.getDay()+6)%7;
  var ids=[].concat(id), sl=planUke(m).filter(function(s){return ids.indexOf(s.o.id)>=0&&s.dag===wd}); /* v1.65: oppg kan være en liste — økt A tirsdag, økt B torsdag */
  if(!sl.length) return false;
  if(sl[0].o.samarbeid&&sl.some(function(s){return (s.person===p||['thor','anniken'].indexOf(s.person)>=0)&&erGjort(key,s.key)})) return true; /* en voksen huker for alle; et barn bare for seg */
  var mine=sl.filter(function(s){return s.person===p});
  return mine.length>0&&mine.every(function(s){return erGjort(key,s.key)});
}
/* v1.125.0 (Thor 28.12.2026): v.hvisIkke=[id,…] — varselet går bare når ingen av dem er hakket av denne uka, uansett hvem og hvilken dag. Sto de ikke på planen (borte), er det stille. */
function ingenHake(ids,yd){ if(!UKER_LASTET||!OPPG_LASTET) return true; var m=mandag(new Date(yd+'T00:00:00')), key=ukeKey(m), di=Math.round((new Date(yd+'T00:00:00')-m)/86400000);
  if(Object.keys((UKER[key]||{}).gjort||{}).some(function(k){return ids.indexOf(k.split('|')[0])>=0&&UKER[key].gjort[k]})) return false;
  return planUke(m).some(function(s){return ids.indexOf(s.o.id)>=0&&s.dag<di}); }
function varselFerdig(v,p,yd){ if(v.hvisIkke) return !ingenHake([].concat(v.hvisIkke),yd);
  return v.oppg?(v.oppgDag?oppgGjortP(v.oppg,p,yd):oppgGjort(v.oppg,yd)):dagFerdig(p,yd)}
function ntfySlett(topic,seq){if(!topic||!seq||!window.fetch)return Promise.resolve(false);return ntfyDel(topic,seq)} /* v1.77.1: DELETE, se ntfyDel */
var KVELD_T=null;
function kveldStopp(){
  if(!db||!INNST.varsler||!INNST.ntfy) return; clearTimeout(KVELD_T);
  KVELD_T=setTimeout(function(){
    var naa=new Date(), n=lesNtfy(INNST.ntfy)||{};
    var liste=Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler).map(function(k){return INNST.varsler[k]});
    [0,1,2].forEach(function(dd){ var dag=addDays(naa,dd), yd=ymd(dag), wd=(dag.getDay()+6)%7; /* v1.34: hele bestillingsvinduet, ikke bare i dag */
    liste.forEach(function(v){
      if(!v||!v.id||!v.tid) return;
      /* v1.65 (Thor 1.11): et varsel som er slått av, ikke gjelder denne dagen, eller har mistet en mottaker, avbestilles også når det alt er bestilt */
      var gjelder=v.aktiv!==false&&(v.dager||[]).indexOf(wd)>=0&&!(v.skoledag&&erFerie(ukeKey(dag)));
      var tilNaa=gjelder?(v.til&&v.til.length?v.til:['thor','anniken']):[];
      var kanStoppe=gjelder&&v.stopp&&(dd===0||v.oppg); /* «ferdig for i dag» gjelder bare i dag; oppgave-varsler kan stoppes før dagen */
      var hm=String(v.tid).split(':'), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0);
      if(t.getTime()-naa.getTime()<60000) return; /* gått av, eller for nær */
      var ref=db.child('varsler/sendt/'+yd+'_'+v.id);
      ref.once('value').then(function(snap){
        var e=snap.val(); if(!e) return; /* ikke bestilt ennå — planleggVarsler tar hensyn til ferdig når den bestiller */
        var stopp=e.stopp||{};
        Object.keys(n).forEach(function(p){ if(!n[p]||tilNaa.indexOf(p)>=0||stopp[p]||(e.til&&[].concat(e.til).indexOf(p)<0)) return; /* v1.100.2: e.til = de det ble bestilt til */
          ntfySlett(n[p],ntfySeq('ft',yd,v.id,p)).then(function(ok){ if(ok) ref.child('stopp/'+p).set(true).catch(function(){}) }); });
        if(!kanStoppe) return;
        tilNaa.forEach(function(p){
          if(!n[p]||fravFor(yd,p)) return; var seq=ntfySeq('ft',yd,v.id,p), f=varselFerdig(v,p,yd);
          if(f&&!stopp[p]){ ntfySlett(n[p],seq).then(function(ok){ if(ok) ref.child('stopp/'+p).set(true).catch(function(){}) }); }
          else if(!f&&stopp[p]&&t.getTime()-naa.getTime()>120000){
            ntfyPost(n[p],v.navn||'Påminnelse',v.tekst||'',v.tags||'bell',Math.floor(t.getTime()/1000),v.prio||4,v.click===false?'':(v.click||appLenke(p)),seq)
              .then(function(ok){ if(ok) ref.child('stopp/'+p).set(null).catch(function(){}) });
          }
        });
      }).catch(function(){});
    });
    });
    flyttGamleKveld();
  },1200);
}
/* Engangs overgang: kveldsvarsler som ble bestilt før v1.33 har ingen sekvens-id og kan ikke avbestilles ved navn. Én enhet henter de
   planlagte meldingene fra ntfy (sched=1), og bytter hver kjent kveldsmelding ut med en med sekvens-id: slett på meldings-id, bestill på nytt.
   Feiler slettingen, bestilles ingenting nytt — da kommer det heller to enn null. */
function flyttGamleKveld(){
  if(!db||!INNST.varsler||!INNST.ntfy||!window.fetch) return;
  var ref=db.child('varsler/seqflytt');
  ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
    if(err||!committed) return;
    var n=lesNtfy(INNST.ntfy)||{}, naa=new Date();
    var liste=(Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler).map(function(k){return INNST.varsler[k]})).filter(function(v){return v&&v.stopp&&v.id&&v.tid});
    var jobber=Object.keys(n).filter(function(p){return n[p]}).map(function(p){
      return fetch(nBase(n[p])+encodeURIComponent(n[p])+'/json?poll=1&sched=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(txt){
        var alle=txt.split('\n').filter(Boolean).map(function(l){try{return JSON.parse(l)}catch(e){return null}}).filter(function(m){return m&&m.event==='message'&&m.time*1000>naa.getTime()+60000});
        return Promise.all(alle.map(function(m){
          if(m.sequence_id&&m.sequence_id!==m.id) return null; /* har allerede sekvens-id */
          var tm=new Date(m.time*1000), yd=ymd(tm), wd=(tm.getDay()+6)%7, hm=('0'+tm.getHours()).slice(-2)+':'+('0'+tm.getMinutes()).slice(-2);
          var v=liste.filter(function(v){return (v.til||[]).indexOf(p)>=0&&(v.dager||[]).indexOf(wd)>=0&&v.tid===hm&&m.title==='Familieteamet · '+(v.navn||'Påminnelse')})[0];
          if(!v) return null;
          return ntfySlett(n[p],m.id).then(function(ok){ if(!ok) return;
            return ntfyPost(n[p],v.navn||'Påminnelse',v.tekst||'',v.tags||'bell',m.time,v.prio||4,v.click===false?'':(v.click||appLenke(p)),ntfySeq('ft',yd,v.id,p)); });
        }));
      });
    });
    Promise.all(jobber).then(function(){kveldStopp()}).catch(function(){ref.set(null).catch(function(){})}); /* feilet: neste enhet prøver igjen */
  });
}
var RYDD_T=null;
/* v1.39 (Thor 18.10.2026): ferier og dager man er borte er blank familietid. Huskelapp-varsler holdes stille for den som er borte eller i
   ferieuker — unntatt lapper personen har satt selv (minn.av), de ringer alltid. Lappen står fortsatt på tavla. */
/* v1.47 (Thor 19.10): alle oppgaver kan ha varsel. Engangsoppgaver på sin dato, gjentakende de dagene de faktisk står i planen. */
/* v1.56 (Thor 19.10.2026): «Minn på» følger tavla — samme plan som rutene (flytt, utsett, bytt, «slett bare denne gangen») — og varselet
   avbestilles når oppgaven er hakket av. Angres haken, bestilles det på nytt så lenge klokkeslettet ikke har passert. */
var PU_MEMO=null;
function planUkeM(m){ if(!PU_MEMO) return planUke(m); var k=ukeKey(m); return PU_MEMO[k]||(PU_MEMO[k]=planUke(m)); }
function minnSlots(o,yd){ var d=new Date(yd+'T00:00:00'), m=mandag(d), di=Math.round((d-m)/86400000); return planUkeM(m).filter(function(s){return s.o.id===o.id&&s.dag===di}); }
function minnPaa0(o,yd){ if(o.int==='dato') return o.dato===yd;
  var d=new Date(yd+'T12:00:00'), m=mandag(d), di=(d.getDay()+6)%7; try{return dagerIUka(o,m).indexOf(di)>=0}catch(e){return false} }
function minnPaa(o,yd){ if(!o||o.aktiv===false||!o.minn||!o.minn.tid) return false; if(!UKER_LASTET||!OPPG_LASTET) return minnPaa0(o,yd);
  try{return minnSlots(o,yd).length>0}catch(e){return minnPaa0(o,yd)} }
function minnGjort(o,yd){ if(!o||!UKER_LASTET||!OPPG_LASTET) return false;
  try{ var key=ukeKey(mandag(new Date(yd+'T00:00:00'))), sl=minnSlots(o,yd); return sl.length>0&&sl.every(function(s){return erGjort(key,s.key)}); }catch(e){return false} }
function minnMott(o,yd){ var ut=[], sl=[]; if(UKER_LASTET&&OPPG_LASTET){ try{sl=minnSlots(o,yd)}catch(e){sl=[]} }
  minnTil(o).forEach(function(p){ var mine=sl.filter(function(s){return s.orig===p&&s.person!==p}); /* byttet: varselet går til den som har overtatt */
    (mine.length?mine.map(function(s){return s.person}):[p]).forEach(function(q){ if(ut.indexOf(q)<0) ut.push(q) }); });
  return ut; }
function minnStille(o,p,dag){ if(o&&o.minn&&(o.minn.av===p||o.minn.iFerie)) return false; /* v1.79: minn.iFerie — varselet går også i ferie/på tur (Thor 12.11: lett overflatevask i jula) */ return !!(fravFor(dag,p)||erFerie(ukeKey(dag))); }
function minnTil(o){ return (o.minn&&o.minn.til&&o.minn.til.length?o.minn.til:(o.hvem||[])); }
function ryddMinn(){ /* kjører når oppgavene endres: varsler for lapper som ikke lenger står på den datoen/det klokkeslettet, avbestilles */
  if(!db||!OPPG_LASTET||!UKER_LASTET) return; clearTimeout(RYDD_T); /* v1.56: vent på ukas haker og flytt, ellers stemmer ikke planen */
  RYDD_T=setTimeout(function(){
    db.child('varsler/sendt').orderByKey().startAt(ymd(new Date())).once('value').then(function(snap){
      var v=snap.val()||{}, endret=false, jobber=[], nt=lesNtfy(INNST.ntfy)||{}, naaMs=Date.now(); PU_MEMO={};
      try{
      Object.keys(v).forEach(function(k){var i=k.indexOf('_minn_'); if(i<0) return;
        var dato=k.slice(0,i), id=k.slice(i+6), e=v[k]||{}, o=null;
        for(var j=0;j<OPPG.length;j++){if(OPPG[j].id===id){o=OPPG[j];break}}
        var gyldig=o&&minnPaa(o,dato)&&(!e.tid||e.tid===o.minn.tid)&&minnMott(o,dato).some(function(p){return !minnStille(o,p,new Date(dato+'T00:00:00'))}); /* v1.39: alle mottakerne borte/ferie → avbestill */
        if(gyldig){ /* v1.56: hakket av, eller byttet til en annen — gjelder bare varsler som ikke har gått ennå */
          var tm=String(e.tid||o.minn.tid).split(':'), dd=new Date(dato+'T00:00:00'), tt=new Date(dd.getFullYear(),dd.getMonth(),dd.getDate(),+tm[0],+tm[1]||0,0).getTime();
          if(tt-naaMs>60000){
            if(minnGjort(o,dato)) gyldig=false;
            else if(e.ids){ var mo=minnMott(o,dato).filter(function(p){return nt[p]&&!minnStille(o,p,dd)});
              if(!mo.every(function(p){return e.ids[p]})||!Object.keys(e.ids).every(function(p){return mo.indexOf(p)>=0})) gyldig=false; }
          }
        }
        if(gyldig) return;
        if(!e.ids&&e.ts&&naaMs-e.ts<180000) return; /* v1.79.2: bestilles akkurat nå på en enhet — sveipMinn tar den om den ikke stemmer */
        endret=true; jobber.push((e.tid&&minnTidMs(dato,e.tid)<=naaMs?Promise.resolve(true):avbestillMinn(e,dato,o,id)).then(function(ok){ if(ok) return db.child('varsler/sendt/'+k).set(null); }).catch(function(){})); /* v1.37: feilet den, står posten og prøves igjen neste gang */
      });
      /* v1.56: mangler et varsel som skal gå (haken angret, flyttet hit, byttet hit) — bestill */
      for(var d=0;d<3&&!endret;d++){ (function(dag){ var yd=ymd(dag);
        OPPG.forEach(function(o){ if(endret||v[yd+'_minn_'+o.id]||!minnPaa(o,yd)||minnGjort(o,yd)) return;
          var hm=String(o.minn.tid).split(':'), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0).getTime();
          if(t-naaMs>120000&&minnMott(o,yd).some(function(p){return nt[p]&&!minnStille(o,p,dag)})) endret=true; }); })(addDays(new Date(),d)); }
      } finally { PU_MEMO=null; }
      Promise.all(jobber).then(function(){ if(endret){VARSLET_NAA=false; planleggVarsler()} sveipMinn(); });
    }).catch(function(){});
  },1500);
}
/* v1.77.1: sveip hos ntfy — alle planlagte lapp-varsler (sekvens-id ft-<dato>-minn-<id>-<person>) som ikke lenger står på den datoen, det klokkeslettet
   og til den personen på tavla, avbestilles. Fanger også opp varsler der posten i varsler/sendt er borte (flyttet på en annen enhet, av en kjøring, eller før v1.77.1). */
var SVEIP_SIST=0;
function sveipMinn(){
  if(!db||!OPPG_LASTET||!UKER_LASTET||!FRAV_LASTET||!window.fetch) return; var naaMs=Date.now(); if(naaMs-SVEIP_SIST<45000) return; SVEIP_SIST=naaMs;
  var nt=lesNtfy(INNST.ntfy)||{};
  Object.keys(nt).filter(function(p){return nt[p]}).forEach(function(p){ var topic=nt[p];
    fetch(nBase(topic)+encodeURIComponent(topic)+'/json?poll=1&sched=1',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(txt){
      var slettet={};
      txt.split('\n').filter(Boolean).forEach(function(l){ var m; try{m=JSON.parse(l)}catch(e){return}
        if(!m||m.event!=='message'||!m.sequence_id||m.time*1000<=Date.now()+60000) return;
        var mt=/^ft-(\d{4}-\d{2}-\d{2})-minn-/.exec(m.sequence_id); if(!mt||slettet[m.sequence_id]) return; var dato=mt[1];
        var o=null; for(var j=0;j<OPPG.length;j++){ if(ntfySeq('ft',dato,'minn',OPPG[j].id,p)===m.sequence_id){o=OPPG[j];break} }
        var gyldig=false;
        if(o&&o.minn&&o.minn.tid){ PU_MEMO={}; try{
          var tm=new Date(m.time*1000), hm=('0'+tm.getHours()).slice(-2)+':'+('0'+tm.getMinutes()).slice(-2), dd=new Date(dato+'T00:00:00');
          gyldig=ymd(tm)===dato&&hm===o.minn.tid&&minnPaa(o,dato)&&!minnGjort(o,dato)&&minnMott(o,dato).indexOf(p)>=0&&!minnStille(o,p,dd);
        }catch(e){gyldig=true} finally{PU_MEMO=null} } /* i tvil: la varselet stå */
        if(gyldig) return; slettet[m.sequence_id]=1;
        ntfyDel(topic,m.sequence_id).then(function(ok){ if(!ok) return; var k=dato+'_minn_'+(o?o.id:''); if(o) db.child('varsler/sendt/'+k+'/ids/'+p).once('value').then(function(sn){var x=sn.val(); if(x&&x.id===m.sequence_id&&!gyldig) db.child('varsler/sendt/'+k+'/ids/'+p).set(null).catch(function(){})}).catch(function(){}) });
      });
    }).catch(function(){});
  });
}
function varsle(tittel,tekst,tag){ /* til begge voksne nå */
  var n=lesNtfy(INNST.ntfy)||{}, ps=['thor','anniken'].filter(function(p){return n[p]}); if(!ps.length) return Promise.resolve(false);
  return Promise.all(ps.map(function(p){return ntfyPost(n[p],tittel,tekst,tag,null,null,appLenke(p))})).then(function(a){return a.some(Boolean)});
}
/* Strategiske varsler (Thor 12.10): få, faste tider — ikke «heng». Planen ligger i innstillinger/varsler i delt lagring:
   [{id, navn, tekst, dager:[0–6], tid:'HH:MM', til:['thor','anniken'], tags, aktiv}]. ntfy leverer forsinket (inntil 3 døgn),
   så hver enhet som åpner tavla bestiller de neste tre dagene; varsler/sendt/<dato>_<id> sørger for at bare én enhet bestiller. */
var VARSLET_NAA=false;
/* v1.23 (Thor 15.10): BACKUP-LUKA-VARSELET. Bare når noe faktisk ligger på lørdagsblokka — ellers ingen varsel.
   Statussjekken gjøres første gang tavla åpnes etter fredag kl. 18 (da er uka avgjort), og ett varsel bestilles til lørdag morgen.
   Hus (lørdag) = torsdagstimen som ikke ble tatt + det som er lagt på luka med knappen. Bil (søndag, v1.24) = bilvasken fra tirsdag som ikke ble tatt.
   Teksten er kort og gir tida: «ca. 30 min, så er resten av dagen fri». */
var UKER_LASTET=false, OPPG_LASTET=false, BACKUP_NAA=false;
function backupLuka(dag,type){ /* v1.24: type 'hus' (lørdag) eller 'bil' (søndag) */
  var man=mandag(dag), key=ukeKey(man), di=(dag.getDay()+6)%7, voksne=['thor','anniken'], til={};
  planUke(man).forEach(function(s){
    if(erRutine(s.o)||s.o.bonus||s.o.egen||erGjort(key,s.key)) return;
    var erBil=s.o.luka==='bil'; if((type==='bil')!==erBil) return;
    var paaLuka=s.dag===di&&s.utsatt;
    var igjen=erBil?(s.dag<di):(s.dag===3&&['uke','2uke','3uke','4uke'].indexOf(s.o.int)>=0&&['Rydding','Grovvask','Vask'].indexOf(s.o.kat)>=0);
    if(!paaLuka&&!igjen) return;
    var p=erBil?'thor':s.person; if(voksne.indexOf(p)<0) return; /* barna har sin egen tavle; bilvask går til Thor */
    til[p]=(til[p]||0)+(s.o.min||15);
  });
  var ps=Object.keys(til); if(!ps.length) return null;
  var maks=Math.max.apply(null,ps.map(function(p){return til[p]})), min=Math.max(15,Math.ceil(maks/15)*15);
  var tekst=type==='bil'
    ?'Bilvasken ligger på søndagsblokka — ca. '+min+' min, så er bilene fine og resten av dagen fri.'
    :'Husvasken ligger på lørdagsblokka — ca. '+min+' min'+(ps.length>1?' hver, ta det sammen':'')+', så er resten av dagen fri.';
  return {til:ps, tekst:tekst, tag:type==='bil'?'red_car':'sparkles'};
}
function planleggBackup(){
  if(BACKUP_NAA||!db||!INNST.ntfy||!FRAV_LASTET||!UKER_LASTET||!OPPG_LASTET) return;
  /* v1.28.1 (Thor 17.10): backup-varselet respekterer av-bryteren i innstillinger/varsler (id backup-luka). Står den på aktiv:false, sendes ingenting — lørdagsøkta kl. 9 tar over. */
  var bl=INNST.varsler?(Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler).map(function(k){return INNST.varsler[k]})).filter(function(v){return v&&v.id==='backup-luka'})[0]:null;
  if(bl&&bl.aktiv===false){ BACKUP_NAA=true; return; }
  var naa=new Date(), man=mandag(naa), fre18=addDays(man,4); fre18.setHours(18,0,0,0);
  if(naa<fre18) return; BACKUP_NAA=true;
  var n=lesNtfy(INNST.ntfy)||{}, hm=String(INNST.backupTid||'09:30').split(':');
  [['hus',5],['bil',6]].forEach(function(x){
    var dag=addDays(man,x[1]), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0);
    if(t.getTime()-naa.getTime()<120000) return;
    var b=backupLuka(dag,x[0]); if(!b) return;
    var ly=ymd(dag), ref=db.child('varsler/sendt/'+ly+'_backup_'+x[0]);
    ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
      if(err||!committed) return;
      var ps=b.til.filter(function(p){return n[p]&&!fravFor(ly,p)}); if(!ps.length){ ref.set(null).catch(function(){}); return; }
      Promise.all(ps.map(function(p){return ntfyPost(n[p],'Backup-luka',b.tekst,b.tag,Math.floor(t.getTime()/1000),3,appLenke(p),ntfySeq('ft',ly,'backup',x[0],p))})) /* v1.56: sekvens-id, så den kan avbestilles */
        .then(function(a){ if(!a.some(Boolean)){ ref.set(null).catch(function(){}); return; } ref.update({til:ps.filter(function(p,i){return a[i]})}).catch(function(){}) });
    });
  });
}
/* v1.84: ett varsel per arbeidsluke i helga til de voksne — hva som ligger der mot hva luka rommer. Samme sekvens-id erstatter en bestilt melding, så teksten følger tavla.
   Ingen varsel når luka er tom, i ferier, til den som er borte, eller når et fast varsel alt går til samme person inntil 30 min før. */
function planleggLuker(naa,n,liste){ if(!db) return; PU_MEMO={}; try{
  for(var d=0;d<2;d++){(function(dag){ var yd=ymd(dag), wd=(dag.getDay()+6)%7; if(erFerie(ukeKey(dag))) return;
    lukerFor(dag).forEach(function(l){ if(!l.varsel||!l.seg||!l.tid) return;
      var hm=String(l.tid).split(':'), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0), tm=+hm[0]*60+(+hm[1]||0);
      if(t.getTime()-naa.getTime()<120000) return;
      ['thor','anniken'].forEach(function(p){ if(!n[p]||fravFor(yd,p)) return;
        if((liste||[]).some(function(v){ if(!v||v.aktiv===false||!v.tid||(v.dager||[]).indexOf(wd)<0||(v.til||[]).indexOf(p)<0) return false; var a=String(v.tid).split(':'), vm=+a[0]*60+(+a[1]||0); return vm<=tm&&tm-vm<=30; })) return;
        var inn=lukeInnhold(p,dag,l.seg), kap=lukeKap(l,yd), ref=db.child('varsler/sendt/'+yd+'_luke_'+l.id+'_'+p), seq=ntfySeq('ft',yd,'luke',l.id,p);
        ref.once('value').then(function(snap){ var cur=snap.val();
          if(!inn.ant){ if(cur){ ntfyDel(n[p],seq); ref.set(null).catch(function(){}); } return; }
          var sig=inn.ant+'|'+inn.min+'|'+kap; if(cur&&cur.sig===sig) return;
          var tekst=inn.ant+' ting \u00b7 '+minTxt(inn.min)+(inn.min>120?' \u2014 mer enn luka rommer, velg bort noe':'')+'\n'+inn.navn.slice(0,3).join(' \u00b7 ');
          return ref.set({ts:Date.now(),sig:sig,by:valgt||'familie'}).then(function(){ return ntfyPost(n[p],l.navn.split(' \u2014 ')[0],tekst,'hourglass_flowing_sand',Math.floor(t.getTime()/1000),3,appLenke(p),seq); }).then(function(ok){ if(!ok) ref.set(null).catch(function(){}); });
        }).catch(function(){});
      }); }); })(addDays(naa,d)); }
  } finally { PU_MEMO=null; } }
function planleggVarsler(){
  if(VARSLET_NAA||!db||!INNST.varsler||!INNST.ntfy||!FRAV_LASTET||!UKER_LASTET||!OPPG_LASTET||(NTP.trinn&&Date.now()<NTP.til&&!pushNoen())) return; VARSLET_NAA=true; /* v1.103.3: ntfy-sperra stopper ikke dem som har egne varsler (ntfyPostId sperrer fortsatt ntfy-mottakerne) */ /* v1.79.2 (Thor 14.11.2026): XPeng-vasken ringte lørdag selv om den var flyttet til fredag og hakket av — en enhet som åpnet tavla før ukas haker og flytt var lastet, bestilte ut fra grunnplanen. Nå venter all bestilling på ferske oppgaver OG uker; listenerne under kaller planleggVarsler når de er på plass. */ /* v1.17: vent til fraværet er lest, ellers går faste varsler til den som er borte */
  var naa=new Date(), n=lesNtfy(INNST.ntfy)||{};
  var liste=Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler).map(function(k){return INNST.varsler[k]});
  for(var d=0;d<3;d++){(function(d){var dag=addDays(naa,d), yd=ymd(dag), wd=(dag.getDay()+6)%7;
    /* v1.17: ett varsel per fraværsdag per person, ved blokkens start — harde tidspunkt på én linje, lenke til dagen */
    PERS.forEach(function(p){var f=fravFor(yd,p.id); if(!f||!f.varsel||!n[p.id]) return;
      var hm2=String(f.varsel).split(':'); var t2=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm2[0],+hm2[1]||0,0);
      if(t2.getTime()-naa.getTime()<120000) return;
      var key2=yd+'_frav_'+p.id, ref2=db.child('varsler/sendt/'+key2);
      ref2.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
        if(err||!committed) return;
        ntfyPost(n[p.id],p.navn+'s dag · '+(f.navn||'Borte'),fravHard(f)||'Fri i dag',f.tags||'airplane',Math.floor(t2.getTime()/1000),4,f.click===false?'':appLenke(p.id))
          .then(function(ok){ if(!ok) ref2.set(null).catch(function(){}) });
      });
    });
    planleggPakk(naa,n,yd); /* v1.18 */
    if(d===0){ try{planleggLuker(naa,n,liste)}catch(e){} } /* v1.84 */
    /* v1.20: huskelapper med \u00abMinn p\u00e5\u00bb \u2014 ett varsel per lapp og person p\u00e5 lappens dato og klokkeslett; flyttes lappen, f\u00f8lger varselet datoen (ny n\u00f8kkel) */
    PU_MEMO={}; try{
    OPPG.forEach(function(o){ if(!minnPaa(o,yd)||minnGjort(o,yd)) return; /* v1.47: ikke bare huskelapper · v1.56: ikke det som alt er hakket av */
      var mott=minnMott(o,yd); /* v1.56: følger bytt på tavla */
      var hm3=String(o.minn.tid).split(':'); var t3=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm3[0],+hm3[1]||0,0);
      var fram3=t3.getTime()-naa.getTime(); if(fram3<15000) return; /* v1.103.3 (Thor 18.12.2026): en lapp lagt inn ett minutt før ringte aldri — egne varsler bestilles helt ned til 15 s før, ntfy fortsatt 2 min */
      if(fram3<120000&&!mott.some(function(p){return n[p]&&pushPerson(n[p])})) return;
      var key3=yd+'_minn_'+o.id, ref3=db.child('varsler/sendt/'+key3);
      ref3.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
        if(err||!committed) return;
        var ps=mott.filter(function(p){return n[p]&&!minnStille(o,p,dag)&&(fram3>=120000||pushPerson(n[p]))}); /* v1.39 · v1.103.3: under 2 min bare egne varsler */ if(!ps.length){ ref3.set(null).catch(function(){}); return; }
        var fra=(o.minn.av&&PMAP[o.minn.av]&&ps.length>1)?' fra '+PMAP[o.minn.av].navn:'';
        var vt=varselTekst(o,yd,fra); Promise.all(ps.map(function(p){return ntfyPostId(n[p],vt.tittel,vt.tekst,'',Math.floor(t3.getTime()/1000),4,appLenke(p),ntfySeq('ft',yd,'minn',o.id,p))}))
          .then(function(a){ if(!a.some(Boolean)){ ref3.set(null).catch(function(){}); return; }
            var ids={}; ps.forEach(function(p,i){ if(a[i]) ids[p]={t:n[p],id:ntfySeq('ft',yd,'minn',o.id,p)} }); /* v1.33: sekvens-id — det er den ntfy sletter på */ ref3.update({tid:o.minn.tid,ids:ids}).catch(function(){}) });
      });
    }); } finally { PU_MEMO=null; }
    liste.forEach(function(v){ if(!v||v.aktiv===false||!v.id||!v.tid||(v.dager||[]).indexOf(wd)<0) return;
      if(v.skoledag&&erFerie(ukeKey(dag))) return; /* skolerutine-varsler er stille i ferieuker */
      var hm=String(v.tid).split(':'); var t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0);
      if(t.getTime()-naa.getTime()<120000) return; /* passert, eller for nær til å bestilles */
      var key=yd+'_'+v.id, ref=db.child('varsler/sendt/'+key);
      ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
        if(err||!committed) return;
        var ps=(v.til&&v.til.length?v.til:['thor','anniken']).filter(function(p){return n[p]&&!fravFor(yd,p)}); /* v1.17: ingen faste varsler til den som er borte */
        if(v.stopp&&(yd===ymd(new Date())||v.oppg)){var st={};ps=ps.filter(function(p){if(varselFerdig(v,p,yd)){st[p]=true;return false}return true});if(Object.keys(st).length)ref.child('stopp').update(st).catch(function(){})} /* v1.33: ferdig allerede — ikke bestill */
        if(!ps.length){ if(!v.stopp||(yd!==ymd(new Date())&&!v.oppg)) ref.set(null).catch(function(){}); return; }
        ref.child('til').set(ps.concat(Object.keys(st||{}))).catch(function(){}); /* v1.100.2 */
        Promise.all(ps.map(function(p){return ntfyPost(n[p],v.navn||'Påminnelse',v.tekst||'',v.tags||'bell',Math.floor(t.getTime()/1000),v.prio||4,v.click===false?'':(v.click||appLenke(p)),ntfySeq('ft',yd,v.id,p))}))
          .then(function(a){ if(!a.some(Boolean)) ref.set(null).catch(function(){}) }); /* gikk det ikke: la neste enhet prøve */
      });
    })})(d)}
  /* rydd: bestillinger eldre enn 7 dager */
  var grense=ymd(addDays(naa,-7));
  db.child('varsler/sendt').once('value',function(snap){var v=snap.val()||{};Object.keys(v).forEach(function(k){if(k.slice(0,10)<grense)db.child('varsler/sendt/'+k).set(null).catch(function(){})})});
  kveldStopp();
}

/* ---------- v1.18 Pakkelistene (Thor 13.10): pakkelister/<type> = {navn,ikon,rekke,linjer:{id:{x,kat,ses,sted,rekke}}}; pakk/<type> = {dato,ses,sted,haket:{id:ts}} ---------- */
var PAKKL={}, PAKK={}, PK_EDIT={}, TURER_LASTET=false, TURER={}, DYNER={};
/* v1.19 TURER (Thor 13.10): turer/<id> = {navn, fra:'YYYY-MM-DD', til, hvem:[ids], type:hytte|syden|par|forretning|solo|dag, sted:''|hytte|hotell, kilde, ts}.
   Turen er kjernen: pakkelista, pakkeslagene (varsler + oppgaver per person) og tavla utledes fra den. Bjørn oppretter turer i Ukesjekken; de voksne kan legge til i appen. */
var TUR_TYPE={hytte:'Hyttetur',syden:'Sydentur',par:'Partur',forretning:'Jobbreise',solo:'Solotur',dag:'Dagstur'};
var TUR_BAG={hytte:'IKEA-posene + kj\u00f8lebag',syden:'to kofferter + h\u00e5ndbagasje',par:'\u00e9n bag per voksen',forretning:'kabinkoffert',solo:'\u00e9n bag',dag:'sekk'};
function turListe(){return Object.keys(TURER).map(function(k){var t=TURER[k]||{};return Object.assign({id:k},t)}).filter(function(t){return t.fra&&t.aktiv!==false}).sort(function(a,b){return a.fra<b.fra?-1:1})}
function turDager(t){return Math.round((new Date((t.til||t.fra)+'T00:00:00')-new Date(t.fra+'T00:00:00'))/86400000)+1}
function harHjem(type){var l=(PAKKL[type]||{}).linjer||{};return Object.keys(l).some(function(k){return l[k]&&l[k].steg==='hjem'})}
function pakkeslag(t){ var ut=pakkeslagUt(t); /* v1.115.0 (Thor 20.12.2026): økt 9 = pakk hjem, dagen før hjemreisen (turer/<id>.hjemTid overstyrer 19:00) */
  if(t.type!=='dag'&&turDager(t)>3&&harHjem(t.type)) ut.push({n:9,dato:ymd(addDays(new Date(t.til+'T00:00:00'),-1)),tid:t.hjemTid||'19:00',navn:'Pakk hjem, del 1',tekst:'Klær og småting i bagene i kveld, så går det fort i morgen. Trykk her for å åpne hjemlista.',min:20});
  /* v1.127.0 (Thor 30.12.2026): økt 8 = lad bilen før hjemreisen, på alle hytteturer med overnatting. To døgn før siste dag kl. 12, men aldri før dagen etter ankomst; på én natt: ankomstkvelden */
  if(t.type==='hytte'&&t.fra>='2027-01-01'&&turDager(t)>1){ var dg=turDager(t), hj=new Date(t.til+'T00:00:00');
    ut.push({n:8,ikon:'\uD83D\uDD0C',dato:ymd(addDays(hj,dg>3?-2:-1)),tid:dg>2?'12:00':'19:00',navn:'Lad e-Golfen og XPeng før hjemreisen',tekst:'Sett på bilen med minst strøm først, og bytt når den er ferdig. e-Golfen: 50 til 100 % tar 3–3,5 timer på hytteladeren.',min:5}); }
  return ut }
function pakkeslagUt(t){ /* n\u00e5r pakkingen skjer (Thor 13.10: ikke dagen f\u00f8r \u2014 start tidlig i uka, s\u00e5 ferien ikke starter med pakking) */
  var D=new Date(t.fra+'T00:00:00'), n=turDager(t), wd=(D.getDay()+6)%7, ut=[];
  if(t.type==='dag') return ut; /* v1.97 (Thor 13.12.2026): turer/<id>.slag=[{dato,tid,navn,tekst,min}] overstyrer pakkeøktene (f.eks. to økter søndagen før); avreisedagen (n:3) går som før */
  if(t.slag&&Object.keys(t.slag).length){ var sl0=Object.keys(t.slag).map(function(k){return t.slag[k]}).filter(function(x){return x&&x.dato}).sort(function(a,b){return (a.dato+(a.tid||''))<(b.dato+(b.tid||''))?-1:1});
    sl0.forEach(function(x,i){ut.push({n:i<2?i+1:i+2,dato:x.dato,tid:x.tid||'19:00',navn:x.navn||'Pakkeøkt',tekst:x.tekst||'',min:x.min})});
    if(sl0.length){ ut.push({n:3,dato:t.fra,tid:'07:00',navn:'Restene f\u00f8r dere drar',tekst:'I dag: '+t.navn+'. Ladere, toalettsaker, kj\u00f8leskapet \u2014 og \u00abRett f\u00f8r dere drar\u00bb i lista.'}); return ut; } }
  /* v1.70 (Thor 7.11): dagstur = lavterskel \u2014 ingen pakkepåminnelse dagen før; turen står som kort på tavla samme dag */
  if(t.type==='forretning'||(n<=1&&t.type!=='solo'&&t.type!=='par')){ ut.push({n:1,dato:ymd(addDays(D,-1)),tid:'19:00',navn:'Pakk i kveld',tekst:'I morgen: '+t.navn+'. '+(TUR_BAG[t.type]||'bag')+' \u2014 \u00e5pne lista og hak av.'}); return ut; }
  var start=addDays(D,n>=5?-5:-3); if(wd>=3&&wd<=6&&n<5&&n>2){ start=addDays(D,-(wd-1)); } /* avreise tor\u2013s\u00f8n: start tirsdag samme uke; korte solo-/parturer (1\u20132 netter) starter tre dager f\u00f8r */
  if(ymd(start)>=t.fra) start=addDays(D,-1);
  var ferdig=addDays(D,-1);
  /* v1.116.0 (Thor 20.12.2026): helgetur på hytta pakkes i to deler, og aldri på torsdag (husøkta) */
  if(t.type==='hytte'&&n<=4&&wd>=4){ ut.push({n:1,dato:ymd(addDays(D,-(wd-2))),tid:'19:00',navn:'Pakk del 1: klær',tekst:t.navn+' '+datoNorsk(D)+'. Steg 1 i pakkelista, og sengetøyet. Trykk her for å åpne lista.',min:20});
    ut.push({n:2,dato:ymd(wd===4?D:ferdig),tid:wd===4?'15:00':'17:00',navn:'Pakk del 2: yttertøy, småting, mat og bilen',tekst:'Resten av pakkelista, og alt i bilen. Trykk her for å åpne lista.',min:30});
    if(wd!==4) ut.push({n:3,dato:t.fra,tid:'07:00',navn:'Rett før dere drar',tekst:'I dag: '+t.navn+'. Ladere, siste bager og kjølebagen.'}); return ut; }
  if(ferdig.getDay()===4) ferdig=addDays(ferdig,-1);
  ut.push({n:1,dato:ymd(start),tid:'19:00',navn:'Start pakkingen \u2014 15 min',tekst:t.navn+' '+datoNorsk(D)+': legg fram kl\u00e6r p\u00e5 senga og hent fram '+(TUR_BAG[t.type]||'bagen')+'. Lista ligger p\u00e5 tavla.'});
  if(ymd(ferdig)>ymd(start)) ut.push({n:2,dato:ymd(ferdig),tid:'19:00',navn:'Pakk ferdig',tekst:t.navn+' i morgen: pakk alt som ikke brukes f\u00f8r avreise. Hak av i lista.'});
  ut.push({n:3,dato:t.fra,tid:'07:00',navn:'Restene f\u00f8r dere drar',tekst:'I dag: '+t.navn+'. Ladere, toalettsaker, kj\u00f8leskapet \u2014 og \u00abRett f\u00f8r dere drar\u00bb i lista.'});
  return ut;
}
function synkTurOppg(){ /* pakkeslagene blir ekte oppgaver p\u00e5 tavla til hver som reiser (ikke avreisedagen \u2014 den er fravaer) */
  OPPG=OPPG.filter(function(o){return !o.tur});
  turListe().forEach(function(t){ var hv=(t.hvem&&t.hvem.length)?t.hvem:['thor','anniken'];
    pakkeslag(t).forEach(function(sl){ if(sl.n===3) return;
      OPPG.push({id:'tur-'+t.id+'-'+sl.n,navn:(sl.ikon||'\uD83E\uDDF3')+' '+sl.navn+(sl.n===8?'':': '+t.navn),ikon:sl.ikon||'\uD83E\uDDF3',kat:'Dagen',int:'dato',dato:sl.dato,hvem:sl.n>3?hv.filter(function(p){return p==='thor'||p==='anniken'}):hv,poeng:2,min:sl.min||15,aktiv:true,tur:t.id,notat:sl.tekst+'\n\n'+(TUR_BAG[t.type]&&sl.n!==8?'Bag: '+TUR_BAG[t.type]+'.':'')+(t.type==='solo'||t.type==='par'?' Pakk lett: 3 topper, 2 bukser, 1 jakke i \u00e9n fargefamilie \u2014 toalettmappa som alltid st\u00e5r ferdig \u2014 ett par sko p\u00e5, maks ett i bagen.':'')}); }); });
  /* dyne-registeret peker p\u00e5 hvilken dyne som skal hjem neste tur */
  var hd=OPPG.filter(function(o){return o.id==='hy-dyne'})[0]; if(hd&&Object.keys(DYNER).length){var hj=dyneHjemme(); hd.navn=hj.length?'Hytta: dyne nr '+hj.join(' og ')+' opp igjen (vasket) \u2014 ingen hjem denne turen':'Hytta: dyne nr '+dyneNeste()+' hjem til vask'}
}
function dyneHjemme(){return Object.keys(DYNER).filter(function(k){return /^\d+$/.test(k)&&DYNER[k]&&DYNER[k].hvor==='hjemme'}).sort(function(a,b){return +a-+b})}
function dyneNeste(){ var k=Object.keys(DYNER).filter(function(k){return /^\d+$/.test(k)&&DYNER[k]&&DYNER[k].hvor!=='hjemme'}).sort(function(a,b){var sa=DYNER[a].sistVasket||'',sb=DYNER[b].sistVasket||'';return sa<sb?-1:sa>sb?1:(+a-+b)})[0]; return k||''; }
function turForType(type){ var i=ymd(NAA), t=turListe().filter(function(t){return t.type===type&&(t.til||t.fra)>=i})[0]; return t||null }
function pkSet(type,obj){if(!db)return;db.child('pakk/'+type).update(obj).catch(function(){})}
function pkLinjer(type){var l=(PAKKL[type]||{}).linjer||{};return Object.keys(l).map(function(k){var x=l[k]||{};return {id:k,x:x.x||'',kat:x.kat||'',ses:x.ses||'',sted:x.sted||'',rekke:x.rekke||0,p:x.p||'',steg:x.steg||'',tas:x.tas||'',xk:x.xk||'',ikon:x.ikon||''}}).sort(function(a,b){return a.rekke-b.rekke})}
/* v1.25 TURKNAPPEN (Thor 17.10): alt om turen p\u00e5 ett sted \u2014 plan (lenke), faktaboks (turer/<id>.info=[{k,v,l}]) og dag for dag fra fravaer/<dato>/<person>. */
function turInfo(t){
  var dager=[], d=new Date(t.fra+'T00:00:00'), slutt=t.til||t.fra, hv=(t.hvem&&t.hvem.length)?t.hvem:['thor','anniken'];
  while(ymd(d)<=slutt){ dager.push(ymd(d)); d=addDays(d,1); }
  var dagH=dager.map(function(ds){
    var per={}, rek=[];
    hv.forEach(function(p){ var f=fravFor(ds,p); if(!f) return; var sist='00:00'; (f.linjer||[]).forEach(function(l){ if(!l||!l.x) return; var m=/^(\d\d:\d\d)/.exec(l.t||l.x); if(m) sist=m[1]; var k=(l.t||'')+'|'+l.x; if(!per[k]){per[k]={l:l,p:[],o:sist,n:rek.length};rek.push(k)} per[k].p.push(p); }); });
    if(!rek.length) return '';
    rek.sort(function(a,b){var x=per[a],y=per[b]; return x.o<y.o?-1:x.o>y.o?1:x.n-y.n});
    var D=new Date(ds+'T00:00:00');
    return '<div class="td"><b>'+DAGK[(D.getDay()+6)%7]+' '+datoNorsk(D)+'</b>'+rek.map(function(k){ var o=per[k], l=o.l, hvem=o.p.length<hv.length?o.p.map(function(p){return (PMAP[p]||{}).dyr||''}).join('')+' ':'';
      var tt=l.t||'', xx=l.x, mm=!tt&&/^(\d\d:\d\d)(\s*[\u2013-]\s*\d\d:\d\d)?\s+/.exec(xx); if(mm){tt=mm[1];xx=xx.slice(mm[0].length);xx=xx.charAt(0).toUpperCase()+xx.slice(1)}
      var tx=esc(xx); if(l.l) tx='<a href="'+esc(l.l)+'" target="_blank" rel="noopener">'+tx+' \u2197</a>';
      return '<div class="tl'+(l.hard?' h':'')+'"><span class="tt">'+esc(tt)+'</span><span>'+hvem+tx+'</span></div>'; }).join('')+'</div>';
  }).join('');
  var info=(t.info||[]).filter(function(x){return x&&x.k}).map(function(x){ var v=esc(x.v||''); if(x.l) v='<a href="'+esc(x.l)+'" target="_blank" rel="noopener">'+v+' \u2197</a>'; return '<div class="tf"><span>'+esc(x.k)+'</span><span>'+v+'</span></div>'; }).join('');
  if(!dagH&&!info&&!t.plan) return '';
  return '<details class="turinfo"'+(TI_OPEN[t.id]?' open':'')+' data-tid="'+esc(t.id)+'"><summary>Alt om turen</summary>'+(info?'<div class="tfs">'+info+'</div>':'')+dagH+(t.plan?'<p class="small"><a href="'+esc(t.plan)+'" target="_blank" rel="noopener">Hele planen med bestillinger \u2197</a></p>':'')+'</details>';
}
var TI_OPEN={};
/* v1.113.0 (Thor 20.12.2026): én kort liste nedover, med én linje per person i hvert steg. Linjene i pakkelister/<type>/linjer har p (thor|anniken|erik|vaarin|oscar|felles),
   steg (seng|klaer|ytter|sol|jobb|basis|felles|slutt|ekstra|plass|hjem), ses (vinter|host|sommer|jul|utenjul = vinter utenom jula, flere med mellomrom) og tas (dato: pakkes først da).
   Det som hakes av, forsvinner fra steget og ligger under «Pakket». pakk/<type>/tur sier hvilken tur hakene gjelder, så neste tur starter blank. */
var PK_STEG=[['seng','Aller først'],['klaer','Klær'],['ytter','Yttertøy'],['sol','Sol og bad'],['jobb','Jobb'],['basis','Småting'],['felles','Mat og utstyr'],['slutt','Rett før dere drar'],['ekstra','Ofte med'],['plass','Hvis det er plass'],['hjem','Pakk hjem']];
var PK_FERD={}, PK_IKON={seng:'\uD83D\uDECF\uFE0F',klaer:'\uD83D\uDC55',ytter:'\uD83E\uDDE5',sol:'\uD83C\uDFD6\uFE0F',jobb:'\uD83D\uDCBC',basis:'\uD83E\uDEA5',felles:'\uD83E\uDDFA',slutt:'\uD83D\uDEAA',ekstra:'\uD83D\uDCCC',plass:'\uD83D\uDE97',hjem:'\uD83C\uDFE0'};
function pkSes(type,tur){ var m=tur?+tur.fra.slice(5,7):NAA.getMonth()+1; return (m===12||m<=3||(m===4&&type==='hytte'))?'vinter':(m>=6&&m<=8)?'sommer':'host' }
function pkData(t){ /* alt som trengs for å tegne én liste */
  var naaY=ymd(NAA), L=PAKKL[t]||{}, st=PAKK[t]||{}, tur=turForType(t), gml=!!st.tur&&st.tur!==(tur?tur.id:''), hk=gml?{}:(st.haket||{});
  var ses=(tur?(st.tur===tur.id&&st.ses):(!gml&&st.ses))||pkSes(t,tur), sted=st.sted||(tur&&tur.sted)||'', aar=tur?tur.fra.slice(0,4):'', jul=!!tur&&tur.fra<=aar+'-12-24'&&(tur.til||tur.fra)>=aar+'-12-24';
  var alle=((t==='dag'||L.egen)?[]:pkLinjer('basis')).map(function(l){l.basis=true;l.lid=l.id;l.id='b_'+l.id;return l}).concat(pkLinjer(t).map(function(l){l.lid=l.id;return l}));
  var kort=!!tur&&turDager(tur)<=4; if(kort) alle.forEach(function(l){if(l.xk) l.x=l.xk}); /* helgetur: færre klær */
  var delt=alle.some(function(l){return l.p});
  alle.forEach(function(l){ if(delt&&!l.p) l.p='felles'; if(!l.steg&&l.kat==='Egne') l.steg='ekstra'; });
  var passer=function(s){return !s||s.split(' ').some(function(x){return x===ses||(x==='jul'&&jul)||(x==='fest'&&!!tur&&!!tur.fest)||(!!tur&&(tur.merk||[]).indexOf(x)>=0)|| /* v1.119.1 (Thor 21.12.2026): turer/<id>.fest=true viser pent antrekk og pensko */ (x==='utenjul'&&ses==='vinter'&&!jul)})};
  var hjem=!!tur&&t!=='dag'&&naaY>tur.fra&&naaY>=ymd(addDays(new Date((tur.til||tur.fra)+'T00:00:00'),-1))&&harHjem(t); /* mot slutten av turen viser lista bare hjemreisen */
  var med=tur&&tur.hvem&&tur.hvem.length?tur.hvem:null, vis=alle.filter(function(l){return passer(l.ses)&&(!med||!PMAP[l.p]||med.indexOf(l.p)>=0)&&(!l.sted||l.sted===sted)&&(l.steg==='hjem')===hjem&&!(l.steg==='plass'&&tur&&(tur.merk||[]).indexOf('dyner')>=0)}); /* v1.119.2 (Thor 21.12.2026): turer/<id>.merk=['dyner'] — dyneturer pakkes lett: «Hvis det er plass» vises ikke, linjer med ses «dyner» vises */
  var sen=function(l){return !!(l.tas&&tur&&l.tas>naaY&&l.tas>tur.fra&&l.tas<=(tur.til||tur.fra)&&!hk[l.id])};
  return {t:t,L:L,hjem:hjem,kort:kort,st:st,tur:tur,gml:gml,hk:hk,ses:ses,sted:sted,jul:jul,delt:delt,alle:alle,passer:passer,vis:vis.filter(function(l){return !sen(l)}),senere:vis.filter(sen)};
}
function pkIgjen(D,p){return D.vis.filter(function(l){return (!p||l.p===p)&&!D.hk[l.id]}).length}
function pkRad(D,l){ var ja=!!D.hk[l.id], rett=PK_EDIT[D.t]&&erVoksen();
  return '<div class="pl'+(ja?' ja':'')+(valgt&&l.p===valgt?' meg':'')+'"><button class="hk" type="button" data-pk="hak" data-t="'+D.t+'" data-id="'+esc(l.id)+'" aria-pressed="'+ja+'"><i>'+(ja?'\u2713':'')+'</i><span>'+(PMAP[l.p]?'<b>'+PMAP[l.p].dyr+' '+esc(PMAP[l.p].navn)+'</b>':l.ikon?'<u>'+esc(l.ikon)+'</u>':'')+esc(l.x)+'</span></button>'+(rett?'<button class="x" type="button" data-pk="slett" data-t="'+(l.basis?'basis':D.t)+'" data-id="'+esc(l.lid)+'" aria-label="Fjern linja">\u2715</button>':'')+'</div>' }
function pkKropp(D){
  var t=D.t, hk=D.hk, dagtur=t==='dag', h='';
  var min=D.vis, tips=(D.L.tips||[]), nr=0, del={}, rk=[];
  min.forEach(function(l){var k=l.steg||l.kat||'Annet'; if(!del[k]){del[k]=[];rk.push(k)} del[k].push(l)});
  var ord=PK_STEG.map(function(x){return x[0]}); rk.sort(function(a,b){var x=ord.indexOf(a),y=ord.indexOf(b); if(x<0)x=dagtur?-1:5.5; if(y<0)y=dagtur?-1:5.5; return x-y});
  var navn=function(k){var x=PK_STEG[ord.indexOf(k)]; return k==='ekstra'?'Ofte med'+(t==='hytte'?' til hytta':''):x?x[1]:k};
  var blokk=function(k){ var g=del[k], rest=g.filter(function(l){return !hk[l.id]}), siste=k==='seng'||k==='slutt'||k==='ekstra'||k==='plass'||k==='hjem', n=siste||dagtur?0:++nr;
    var tp=tips.filter(function(x){return x&&x.steg===k&&D.passer(x.ses)}).map(function(x){return '<p class="tips">'+esc(x.x)+'</p>'}).join('');
    var ik=PK_IKON[k]||'', topp=(ik?'<i>'+ik+'</i>':'')+'<span>'+(n?n+'. ':'')+esc(navn(k))+'</span>';
    if(dagtur&&!/^1/.test(k)&&ord.indexOf(k)<0){ var nk=t+'|'+k, aap=NIV_OPEN[nk]; return '<details class="ps niv"'+(aap?' open':'')+' data-niv="'+esc(nk)+'"><summary>'+topp+'<em>'+(rest.length?rest.length+' ting':'\u2713')+'</em></summary>'+rest.map(function(l){return pkRad(D,l)}).join('')+'</details>' }
    if(!rest.length) return '<div class="ps ferdig"><h4>'+topp+'<em>\u2713 pakket</em></h4></div>';
    return '<div class="ps'+(k==='slutt'?' slutt':'')+'" data-steg="'+esc(k)+'"><h4>'+topp+'<em>'+rest.length+(rest.length<g.length?' igjen':'')+'</em></h4>'+tp+rest.map(function(l){return pkRad(D,l)}).join('')+'</div>'; };
  var bak={slutt:1,ekstra:1,plass:1,hjem:1}; h+=rk.filter(function(k){return !bak[k]}).map(blokk).join('');
  var sen=D.senere; if(sen.length){ var sd=sen.map(function(l){return l.tas}).sort()[0], sk='s|'+t; h+='<details class="ps sen" data-ferd="'+sk+'"'+(PK_FERD[sk]?' open':'')+'><summary><i>\uD83D\uDDD3\uFE0F</i><span>Vent med dette til '+datoNorsk(new Date(sd+'T00:00:00'))+'</span><em>'+sen.length+'</em></summary>'+sen.map(function(l){return pkRad(D,l)}).join('')+'</details>'; }
  var fer=min.filter(function(l){return hk[l.id]}).sort(function(a,b){return hk[b.id]-hk[a.id]}), fk='f|'+t;
  if(fer.length) h+='<details class="ps pakket" data-ferd="'+fk+'"'+(PK_FERD[fk]?' open':'')+'><summary><i>\u2713</i><span>Pakket</span><em>'+fer.length+'</em></summary>'+fer.map(function(l){return pkRad(D,l)}).join('')+'</details>';
  h+=['hjem','slutt','ekstra','plass'].filter(function(k){return del[k]}).map(blokk).join('');
  h+='<form class="ny" data-pk="ny" data-t="'+t+'" data-p="'+(D.delt?'felles':'')+'" autocomplete="off"><input type="text" placeholder="'+(D.hjem?'Husk til neste tur …':'Legg til noe dere vil huske …')+'" maxlength="120" required><button type="submit" aria-label="Legg til">\uFF0B</button></form>';
  if(erVoksen()) h+='<details class="pkm" data-ferd="m|'+t+'"'+(PK_FERD['m|'+t]?' open':'')+'><summary>Sesong, rett eller nullstill</summary><div class="chips">'+[['vinter','\u2744\uFE0F Vinter'],['host','\uD83C\uDF42 Høst og vår'],['sommer','\u2600\uFE0F Sommer']].map(function(x){return '<button type="button" class="edit'+(D.ses===x[0]?' on':'')+'" data-pk="ses" data-t="'+t+'" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')
    +(D.alle.some(function(l){return l.sted})?[['hytte','Hytta'],['hotell','Hotell']].map(function(x){return '<button type="button" class="edit'+(D.sted===x[0]?' on':'')+'" data-pk="sted" data-t="'+t+'" data-v="'+x[0]+'">'+x[1]+'</button>'}).join(''):'')
    +'<button type="button" class="edit'+(PK_EDIT[t]?' on':'')+'" data-pk="edit" data-t="'+t+'">\u270E Fjern linjer</button><button type="button" class="edit" data-pk="null" data-t="'+t+'">\u21BA Nullstill kryssene</button></div>'
    +(D.tur?'':'<label class="small">Reisedato <input type="date" data-pk="dato" data-t="'+t+'" value="'+esc(D.st.dato||'')+'" min="'+ymd(NAA)+'"></label>')+'</details>';
  return h;
}
/* Pakkeøktene og lista henger sammen (Thor 20.12.2026): økt 1 = din egen liste, økt 2 = Felles, avreise = «Rett før dere drar».
   Er alt i en økt krysset av i lista, hakes oppgaven av på tavla. Angres en linje etterpå, kommer oppgaven tilbake. */
function pkFaseNr(D){ return D.tur?pakkeslag(D.tur).filter(function(s){return s.n<3&&s.dato<=D.tur.fra}).map(function(s){return s.n}):[] }
function pkFaseLinjer(D,n,p){ var to=pkFaseNr(D).length>1; return D.vis.filter(function(l){ if(l.steg==='slutt'||l.steg==='ekstra'||l.steg==='plass'||l.steg==='hjem') return false;
  if(!to) return !D.delt||l.p===p||l.p==='felles'; if(D.delt){ var sent=l.steg==='basis'||(D.kort&&l.steg==='ytter'); /* v1.117.0: småting brukes til siste kveld */ return n===1?l.p===p&&!sent:l.p==='felles'||(sent&&l.p===p) } return n===1?l.steg==='klaer':l.steg!=='klaer' }) }
function pkFaseKlar(D,n,p){ var L=n===9?D.vis.filter(function(l){return l.steg==='hjem'&&!/^Avreisedagen/.test(l.kat)}):D.hjem?[]:pkFaseLinjer(D,n,p); return L.length>0&&L.every(function(l){return D.hk[l.id]}) }
function pkSettOppg(id,dato,p,ja){ var m=mandag(new Date(dato+'T00:00:00')), upd={}, sett={}; [m,mandag(NAA)].forEach(function(mm){ var key=ukeKey(mm); if(sett[key]) return; sett[key]=1;
    planUke(mm).forEach(function(x){ if(x.o.id!==id||x.person!==p||erGjortFT(key,x.key)===ja) return; var u=ukeDoc(key), val=ja?Date.now():null; if(ja) u.gjort[x.key]=val; else delete u.gjort[x.key];
      PENDING[key+'#'+x.key]={key:key,slot:x.key,val:val,ts:Date.now()}; upd['uker/'+key+'/gjort/'+x.key]=val; upd['uker/'+key+'/ts']=new Date().toISOString(); }); });
  if(!Object.keys(upd).length) return false; lagreLokalt(); tegnEtterHak(); if(db) db.update(upd).catch(function(){}); return true }
function pkEtterHak(D,id,ja){ if(!D.tur||!UKER_LASTET||!OPPG_LASTET) return ''; var hk=Object.assign({},D.hk); if(ja) hk[id]=1; else delete hk[id]; var E=Object.assign({},D,{hk:hk}), navn='';
  pakkeslag(D.tur).filter(function(s){return s.n===9||(s.n<3&&s.dato<=D.tur.fra)}).forEach(function(s){ (D.tur.hvem||['thor','anniken']).forEach(function(p){ var f=pkFaseKlar(D,s.n,p), e=pkFaseKlar(E,s.n,p); if((e||f)&&pkSettOppg('tur-'+D.tur.id+'-'+s.n,s.dato,p,e)&&e) navn='Pakkeøkta er ferdig \uD83C\uDF89' }) });
  return navn }
function pkAapne(type,fase){ var D=pkData(type), k=valgt||'thor', aktiv; if(!PAKKL[type]) return false;
  if(D.hjem) fase=9; if(!fase) fase=D.tur&&D.tur.fra<=ymd(NAA)?3:pkFaseKlar(D,1,k)&&!pkFaseKlar(D,2,k)?2:1;
  PK_OPEN[type]=true; tegnPakk(); if(window.visFane) visFane('pakk',false);
  var w=document.querySelector('#pk-liste details[data-pkt="'+type+'"]'); if(!w) return false; var alle=[].slice.call(w.querySelectorAll('.ps')), mal=fase===3?w.querySelector('.ps.slutt'):fase===2?w.querySelector((D.kort?'[data-steg=ytter]:not(.ferdig),':'')+'[data-steg=felles]'):alle.filter(function(e){return !e.matches('.ferdig,.pakket,.sen,.slutt')})[0];
  if(!mal||mal===alle[0]) mal=w; window.FT_HOPP=true; window.scrollTo(0,0); var y=mal.getBoundingClientRect().top+window.pageYOffset-12; window.scrollTo(0,Math.max(0,y)); return true }
function pkOppg(id){ var m=/^tur-(.+)-([129])$/.exec(id||''), t=m&&TURER[m[1]]; if(!t||t.type==='dag'||!PAKKL[t.type]||(turForType(t.type)||{}).id!==m[1]) return false; return pkAapne(t.type,+m[2]) }
var PK_HASH=null; function pkHash(h){ var m=/#pakk(?:-(\d))?$/.exec(h||location.hash); if(!m) return; PK_HASH=m[1]?+m[1]:-1; try{history.replaceState(null,'',location.pathname+location.search)}catch(e){} pkFraHash() }
function pkFraHash(){ if(PK_HASH===null||!Object.keys(PAKKL).length||!TURER_LASTET) return; var f=PK_HASH, i=ymd(NAA), t=turListe().filter(function(x){return x.type!=='dag'&&PAKKL[x.type]&&(x.til||x.fra)>=i})[0]; PK_HASH=null; if(t) pkAapne(t.type,f>0&&(f<4||f===9)?f:0); else if(window.visFane) visFane('pakk') }
window.addEventListener('hashchange',function(){pkHash()});
window.addEventListener('load',function(){pkHash()});
if(navigator.serviceWorker) navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='aapne'&&/#pakk/.test(e.data.url||'')) pkHash(e.data.url)});
function pkListe(t,aktiv){ var D=pkData(t), L=D.L, dato=D.tur?D.tur.fra:(D.gml?'':D.st.dato), n=D.vis.length, m=n-pkIgjen(D), aap=PK_OPEN[t]===undefined?!!aktiv:PK_OPEN[t];
  return '<details class="pkl'+(aktiv?' aktiv':'')+'"'+(aap?' open':'')+' data-pkt="'+t+'"><summary><span>'+(aktiv?(D.hjem?'Pakk hjem':'Pakkeliste'):(L.ikon||'\uD83E\uDDF3')+' '+esc(L.navn||t))+'</span><em>'+(dato&&!aktiv?datoNorsk(new Date(dato+'T00:00:00'))+' \u00b7 ':'')+(aktiv||m?m+' av '+n+' pakket':n+' ting')+'</em>'+(aktiv||m?'<div class="bar"><i style="width:'+(n?Math.round(m/n*100):0)+'%"></i></div>':'')+'</summary>'+pkKropp(D)+'</details>' }
/* v1.117.0 (Thor 20.12.2026): pakkingen har sitt eget felt øverst på I dag, fra første pakkeøkt til avreise, også på avreisedagen. Øktene kan ikke flyttes:
   fristen er avreisen, og datoen blir stående så historikken viser om vi startet for sent. Det som ikke er gjort, blir stående her til det er pakket. */
function pkKortTur(){ var i=ymd(NAA); return turListe().filter(function(x){ if(x.type==='dag'||!PAKKL[x.type]||(valgt!==null&&(x.hvem||[]).indexOf(valgt)<0)||(turForType(x.type)||{}).id!==x.id) return false;
  if(pkData(x.type).hjem) return true; if(x.fra<i) return false; var s=pakkeslag(x).filter(function(q){return q.n<3})[0]; return x.fra===i||!!(s&&s.dato<=i) })[0] }
function pkKortRader(t){ var D=pkData(t.type), i=ymd(NAA), ut=[], v=erVoksen(), ig=function(f){return D.vis.filter(function(l){return !D.hk[l.id]&&f(l)}).length};
  if(D.hjem){ ut.push({f:9,x:'Pakk hjem',n:ig(function(l){return l.steg==='hjem'})}); return ut }
  var bak={slutt:1,ekstra:1,plass:1,hjem:1}, S=pakkeslag(t), sl=function(n){return S.filter(function(s){return s.n===n&&s.dato<=i})[0]}, s1=sl(1), s2=sl(2);
  var rad=function(p,navn){ var alt=ig(function(l){return l.p===p&&!bak[l.steg]}), en=pkFaseLinjer(D,1,p).filter(function(l){return !D.hk[l.id]}).length, f=s1&&pakkGjort(t,s1,p); if(alt&&!(f&&en)) ut.push({f:1,p:p,x:navn,n:alt,sl:s1,sen:!!(s1&&en&&s1.dato<i)}) };
  if(D.delt){ if(valgt) rad(valgt,'Din liste'); else ['thor','anniken','erik','vaarin','oscar'].forEach(function(p){if(!t.hvem||t.hvem.indexOf(p)>=0) rad(p,PMAP[p].navn)});
    if(valgt==='anniken'&&(t.hvem||[]).indexOf('oscar')>=0) rad('oscar','Oscar'); }
  if(v){ var n2=ig(function(l){return !bak[l.steg]&&(!D.delt||l.p==='felles')}), f2=s2&&pakkGjort(t,s2,valgt||'thor'); if(n2&&!f2&&(s2||!D.delt||t.fra===i)) ut.push({f:2,p:valgt||'',x:D.delt?'Mat og utstyr':'Pakkelista',n:n2,sl:s2,sen:!!(s2&&s2.dato<i)}) }
  if(v&&t.fra===i) ut.push({f:3,x:'Rett før dere drar',n:ig(function(l){return l.steg==='slutt'})});
  return ut }
function pkOppgIKort(id){ var m=/^tur-(.+)-([12])$/.exec(id||''), t=m&&pkKortTur(); return !!(t&&t.id===m[1]) }
function pkKort(){ var k=document.getElementById('pk-kort'); if(!k) return; var t=VIS_OFF>0?null:pkKortTur(); if(!t){k.hidden=true;return}
  var R=pkKortRader(t), i=ymd(NAA), om=Math.round((new Date(t.fra+'T00:00:00')-new Date(i+'T00:00:00'))/86400000), h='<h3><span>\uD83E\uDDF3 Pakking</span><em>'+esc(t.navn)+' \u00b7 '+(t.fra<i?'snart hjem':om<=0?'i dag':om===1?'i morgen':'om '+om+' dager')+'</em></h3>';
  R=R.filter(function(x){return x.n});
  h+=R.map(function(x,q){ return '<div class="pr"><button type="button" class="pg" data-q="'+q+'"><b>'+esc(x.x)+'</b><span>'+x.n+' igjen'+(x.sen?' \u00b7 <i>henger fra '+(x.sl.dato===ymd(addDays(new Date(i+'T00:00:00'),-1))?'i går':['mandag','tirsdag','onsdag','torsdag','fredag','lørdag','søndag'][(new Date(x.sl.dato+'T00:00:00').getDay()+6)%7])+'</i>':'')+'</span><u>\u203A</u></button>'+(x.sl&&x.p&&x.f<3?'<button type="button" class="pf" data-q="'+q+'" aria-label="Merk '+esc(x.x)+' som ferdig"></button>':'')+'</div>' }).join('')||'<div class="pr"><button type="button" class="pg" data-q="-1"><b>\u2713 Alt er pakket</b><u>\u203A</u></button></div>';
  k.innerHTML=h; k.hidden=false;
  k.querySelectorAll('.pg').forEach(function(b){b.onclick=function(){var x=R[+b.dataset.q]; pkAapne(t.type,x?x.f:0)}});
  k.querySelectorAll('.pf').forEach(function(b){b.onclick=function(){var x=R[+b.dataset.q]; haptikk(); var ok=false; (x.f===2?(t.hvem||[x.p]):[x.p]).forEach(function(p){ok=pkSettOppg('tur-'+t.id+'-'+x.sl.n,x.sl.dato,p,true)||ok}); if(ok) toast('Pakkeøkta er ferdig \uD83C\uDF89'); pkKort()}});
}
function tegnPakk(){
  var w=document.getElementById('pk-liste'); if(!w) return;
  var typer=Object.keys(PAKKL).filter(function(t){return t!=='basis'}).sort(function(a,b){return (PAKKL[a].rekke||0)-(PAKKL[b].rekke||0)});
  if(!typer.length){w.innerHTML='<p class="small">Ingen lister ennå — Bjørn legger dem inn.</p>';return}
  var naaY=ymd(NAA), h='', kladd={}, fok=null;
  w.querySelectorAll('form.ny').forEach(function(f){var i=f.querySelector('input'),k=f.getAttribute('data-t')+'|'+f.getAttribute('data-p'); if(i.value)kladd[k]=i.value; if(document.activeElement===i)fok=k});
  typer.forEach(function(t){var st=PAKK[t]||{}; if(st.dato&&st.dato<ymd(addDays(NAA,-1))&&!turForType(t)) pkSet(t,{dato:null,haket:null})}); /* reisedatoen er passert: nullstill */
  var kommende=turListe().filter(function(t){return (t.til||t.fra)>=naaY}).slice(0,4), brukt={};
  var dgr=function(t){return Math.round((new Date(t.fra+'T00:00:00')-new Date(naaY+'T00:00:00'))/86400000)};
  var aktiv=kommende.filter(function(t){return t.type!=='dag'&&PAKKL[t.type]&&dgr(t)<=10})[0]; if(aktiv) kommende=[aktiv].concat(kommende.filter(function(t){return t!==aktiv}));
  kommende.forEach(function(t){ var D=new Date(t.fra+'T00:00:00'), om=dgr(t), L=PAKKL[t.type]||{}, er=t===aktiv;
    h+='<div class="tur"><span class="ti2">'+(t.ikon||L.ikon||'\uD83E\uDDF3')+'</span><span class="tx"><b>'+esc(t.navn)+'</b><span class="m">'+DAGK[(D.getDay()+6)%7]+' '+datoNorsk(D)+(t.til&&t.til!==t.fra?'\u2013'+datoNorsk(new Date(t.til+'T00:00:00')):'')+' \u00b7 '+(om<=0?'i dag':om===1?'i morgen':'om '+om+' dager')+'</span></span><span class="tk">'+(t.plan?'<a href="'+esc(t.plan)+'" target="_blank" rel="noopener">\uD83D\uDCC4 Plan</a>':'')+(er||!PAKKL[t.type]?'':'<button type="button" data-pk="aapne" data-t="'+esc(t.type)+'">Lista \u2192</button>')+(t.type==='dag'&&erVoksen()?'<button type="button" class="skyv" data-pk="skyv" data-t="'+esc(t.id)+'" title="Flytt turen én uke fram">Ikke denne uka \u2192</button>':'')+'</span></div>'+(er?pkListe(t.type,true):'')+turInfo(t);
    if(er) brukt[t.type]=1;
  });
  h+='<h4 class="andre">'+(aktiv?'Andre lister':'Listene')+'</h4>'+typer.filter(function(t){return !brukt[t]}).map(function(t){return pkListe(t,false)}).join('');
  if(erVoksen()){ h+='<details class="om" id="nytur-wrap"><summary>\uFF0B Legg til en tur (voksne)</summary><form class="nytur" data-pk="nytur" autocomplete="off"><input class="full" name="navn" placeholder="Hva heter turen? (f.eks. Hytta vinterferie)" required maxlength="60"><label class="small">Fra<input type="date" name="fra" required min="'+naaY+'"></label><label class="small">Til<input type="date" name="til" min="'+naaY+'"></label><select name="type">'+Object.keys(TUR_TYPE).map(function(k){return '<option value="'+k+'">'+TUR_TYPE[k]+'</option>'}).join('')+'</select><select name="sted"><option value="">Sted: annet</option><option value="hytte">Hytta</option><option value="hotell">Hotell</option></select><div class="hv full">'+PERS.map(function(p){return '<label><input type="checkbox" name="hvem" value="'+p.id+'"'+(p.id==='thor'||p.id==='anniken'?' checked':'')+'> '+p.dyr+' '+p.navn+'</label>'}).join('')+'</div><button class="edit full" type="submit">Lagre turen</button><p class="small full" style="margin:0">Pakkeslagene legges p\u00e5 tavla til hver som reiser: start tidlig i uka, pakk ferdig dagen f\u00f8r, restene p\u00e5 avreisedagen. Bj\u00f8rn legger inn turer fra kalenderen hver s\u00f8ndag.</p></form></details>'; }
  w.innerHTML=h; pkKort();
  w.querySelectorAll('form.ny').forEach(function(f){var k=f.getAttribute('data-t')+'|'+f.getAttribute('data-p'),i=f.querySelector('input'); if(kladd[k])i.value=kladd[k]; if(fok===k)i.focus({preventScroll:true})});
  w.querySelectorAll('details[data-ferd]').forEach(function(d){d.addEventListener('toggle',function(){PK_FERD[d.getAttribute('data-ferd')]=d.open})});
  w.querySelectorAll('details[data-pkt]').forEach(function(d){d.addEventListener('toggle',function(){PK_OPEN[d.getAttribute('data-pkt')]=d.open})});
  w.querySelectorAll('details[data-niv]').forEach(function(d){d.addEventListener('toggle',function(){var k=d.getAttribute('data-niv');if(!!NIV_OPEN[k]===d.open)return;NIV_OPEN[k]=d.open;tegnPakk()})});
  w.querySelectorAll('details.turinfo').forEach(function(d){d.addEventListener('toggle',function(){TI_OPEN[d.getAttribute('data-tid')]=d.open})});
  pkFraHash();
}
var PK_OPEN={}, NIV_OPEN={};
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-pk]'); if(!b||b.tagName==='INPUT'||b.tagName==='FORM') return;
  var a=b.getAttribute('data-pk'), t=b.getAttribute('data-t'); if(!a||!t) return;
  if(!db){toast('Trenger delt lagring');return}
  var pD=(a==='hak'||a==='ses')?pkData(t):null, tid=pD&&pD.tur?pD.tur.id:null;
  if(a==='hak'){var id=b.getAttribute('data-id'), ja=!pD.hk[id], u={tur:tid}; if(pD.gml){u.haket={};u.haket[id]=Date.now()} else u['haket/'+id]=ja?Date.now():null; haptikk(); var fx=pkEtterHak(pD,id,ja); pkSet(t,u); if(db&&tid){ var li=pD.vis.concat(pD.senere).filter(function(l){return l.id===id})[0]; db.child('pakklogg/'+tid+'/'+id).set(ja&&li?{ts:Date.now(),x:li.x,p:li.p||'',s:li.steg||'',av:valgt||''}:null).catch(function(){}) } toast(fx||(ja?'Pakket \u2713':'Tilbake på lista'));}
  else if(a==='ses'||a==='sted'){var v=b.getAttribute('data-v'), cur=(PAKK[t]||{})[a]||''; var u2={};u2[a]=(cur===v&&a==='sted')?'':v; if(a==='ses'){u2.tur=tid; if(pD.gml)u2.haket=null} pkSet(t,u2);}
  else if(a==='edit'){PK_EDIT[t]=!PK_EDIT[t];tegnPakk()}
  else if(a==='aapne'){var dd=document.querySelector('#pk-liste details[data-pkt="'+t+'"]'); if(dd){PK_OPEN[t]=true;dd.open=true;dd.scrollIntoView({behavior:'smooth',block:'start'})}}
  else if(a==='null'){if(!confirm('Fjerne alle kryssene i denne lista?')) return; pkSet(t,{haket:null,dato:null,tur:null,ses:null});toast('Lista er nullstilt')}
  else if(a==='skyv'){ /* v1.27: dagstur som ikke passer denne uka flyttes sju dager fram — alle som reiser, pakkeslag og varsler følger med */
    var tt=TURER[t]; if(!tt||!tt.fra) return; var nf=ymd(addDays(new Date(tt.fra+'T00:00:00'),7)), nt=ymd(addDays(new Date((tt.til||tt.fra)+'T00:00:00'),7));
    var nid=t.replace(/^t\d{8}/,'t'+nf.replace(/-/g,'')); var kopi=Object.assign({},tt,{fra:nf,til:nt,by:valgt||'familie',ts:new Date().toISOString(),skjovet:(tt.skjovet||0)+1});
    var up={}; up['turer/'+t]=null; up['turer/'+nid]=kopi; up['pakk/'+tt.type+'/haket']=null;
    db.update(up).then(function(){toast('Flyttet til '+DAGK[(new Date(nf+'T00:00:00').getDay()+6)%7]+' '+datoNorsk(new Date(nf+'T00:00:00')))}).catch(function(){status('Fikk ikke flyttet turen.')}); }
  else if(a==='slett'){var id2=b.getAttribute('data-id');db.child('pakkelister/'+t+'/linjer/'+id2).set(null).then(function(){toast('Linja er fjernet')}).catch(function(){})}
});
document.addEventListener('change',function(e){
  var i=e.target; if(!i||i.getAttribute('data-pk')!=='dato') return; var t=i.getAttribute('data-t'); if(!db) return;
  var u={dato:i.value||null}; if(!i.value) u.haket=null; pkSet(t,u); if(i.value){toast('Varsel kvelden før kl. 19');VARSLET_NAA=false;setTimeout(planleggVarsler,800)}
});
document.addEventListener('submit',function(e){
  var f=e.target; if(f&&f.getAttribute('data-pk')==='nytur'){ e.preventDefault(); if(!db){toast('Trenger delt lagring');return}
    var navn=(f.navn.value||'').trim(), fra=f.fra.value, til=f.til.value||fra, type=f.type.value, sted=f.sted.value, hv=[].slice.call(f.querySelectorAll('input[name=hvem]:checked')).map(function(x){return x.value});
    if(!navn||!fra) return; if(til<fra) til=fra; var id='t'+fra.replace(/-/g,'')+'-'+type;
    db.child('turer/'+id).set({navn:navn,fra:fra,til:til,type:type,sted:sted,hvem:hv,kilde:'app',by:valgt||'familie',ts:new Date().toISOString()}).then(function(){toast('Turen er lagt inn \u2014 pakkeslagene ligger p\u00e5 tavla');f.reset()}).catch(function(){}); return; }
  if(!f||f.getAttribute('data-pk')!=='ny') return; e.preventDefault(); if(!db) return;
  var t=f.getAttribute('data-t'), tx=f.querySelector('input[type=text]'), pp=f.getAttribute('data-p');
  var x=(tx.value||'').trim(); if(!x) return;
  var id='n'+Date.now().toString(36), rk=900+pkLinjer(t).length, ny={x:x,kat:'Egne',steg:'ekstra',ses:'',sted:'',rekke:rk,by:valgt||'familie',ts:new Date().toISOString()}; if(pp) ny.p=pp; tx.value='';
  db.child('pakkelister/'+t+'/linjer/'+id).set(ny).then(function(){toast(pkData(t).hjem?'Står på neste pakkeliste':'Lagt til')}).catch(function(){status('Fikk ikke lagret linja.')});
});
/* v1.56 (Thor 19.10.2026): backup-luka og pakkeslagene avbestilles for den som har gjort jobben før varselet går, og bestilles på nytt
   om haken angres. Gjelder varsler bestilt fra v1.56 (de har sekvens-id og mottakerliste i varsler/sendt). Avreisedagen («Restene») går alltid. */
function pakkGjort(tu,sl,p){ if(!UKER_LASTET||!OPPG_LASTET) return false;
  try{ var m=mandag(new Date(sl.dato+'T00:00:00')), key=ukeKey(m), id='tur-'+tu.id+'-'+sl.n;
    var s=planUke(m).filter(function(x){return x.o.id===id&&x.person===p}); return s.length>0&&s.every(function(x){return erGjort(key,x.key)}); }catch(e){return false} }
var GJORT_T=null;
function ryddGjort(){
  if(!db||!INNST.ntfy||!UKER_LASTET||!OPPG_LASTET||!window.fetch) return; clearTimeout(GJORT_T);
  GJORT_T=setTimeout(function(){
    var naa=new Date(), n=lesNtfy(INNST.ntfy)||{}, man=mandag(naa), jobb=[], hb=String(INNST.backupTid||'09:30').split(':');
    [['hus',5],['bil',6]].forEach(function(x){ var dag=addDays(man,x[1]), ly=ymd(dag), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hb[0],+hb[1]||0,0);
      jobb.push({sti:ly+'_backup_'+x[0], t:t, seq:function(p){return ntfySeq('ft',ly,'backup',x[0],p)},
        ferdig:function(){var b=backupLuka(dag,x[0]), til=b?b.til:[]; return function(p){return til.indexOf(p)<0}},
        post:function(p){var b=backupLuka(dag,x[0]); return b?ntfyPost(n[p],'Backup-luka',b.tekst,b.tag,Math.floor(t.getTime()/1000),3,appLenke(p),ntfySeq('ft',ly,'backup',x[0],p)):Promise.resolve(false)}}); });
    turListe().forEach(function(tu){ pakkeslag(tu).forEach(function(sl){ if(sl.n===3) return;
      var hm=sl.tid.split(':'), dag=new Date(sl.dato+'T00:00:00'), t=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0);
      jobb.push({sti:sl.dato+'_pakk_'+tu.id+'_'+sl.n, t:t, seq:function(p){return ntfySeq('ft',sl.dato,'pakk',tu.id,sl.n,p)},
        ferdig:function(){return function(p){return (sl.n>3&&p!=='thor'&&p!=='anniken')||pakkGjort(tu,sl,p)}}, /* v1.116.2: handling på tur varsles bare til de voksne */
        post:function(p){return ntfyPost(n[p],(sl.n===8?sl.ikon+' ':'Pakkelista \u00b7 ')+sl.navn,sl.tekst,sl.n===8?'electric_plug':'luggage',Math.floor(t.getTime()/1000),4,appLenke(p)+(sl.n<4||sl.n===9?'#pakk-'+sl.n:''),ntfySeq('ft',sl.dato,'pakk',tu.id,sl.n,p))}}); }); });
    jobb.forEach(function(j){ var igjen=j.t.getTime()-naa.getTime(); if(igjen<60000||igjen>3*86400000) return;
      var ref=db.child('varsler/sendt/'+j.sti);
      ref.once('value').then(function(snap){ var e=snap.val(); if(!e||!e.til) return; var stopp=e.stopp||{}, ferdig=j.ferdig();
        [].concat(e.til).forEach(function(p){ if(!n[p]) return; var f=ferdig(p);
          if(f&&!stopp[p]) ntfySlett(n[p],j.seq(p)).then(function(ok){ if(ok) ref.child('stopp/'+p).set(true).catch(function(){}) });
          else if(!f&&stopp[p]&&igjen>120000) j.post(p).then(function(ok){ if(ok) ref.child('stopp/'+p).set(null).catch(function(){}) });
        }); }).catch(function(){});
    });
  },1500);
}
function planleggPakk(naa,n,yd){ /* v1.19: pakkeslagene per tur og person; uten tur: ett varsel kvelden f\u00f8r reisedato (v1.18) */
  turListe().forEach(function(t){ var hv=(t.hvem&&t.hvem.length)?t.hvem:['thor','anniken'];
    pakkeslag(t).forEach(function(sl){ if(sl.dato!==yd) return; var hm=sl.tid.split(':'), dag=new Date(yd+'T00:00:00'), tt=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),+hm[0],+hm[1]||0,0); if(tt.getTime()-naa.getTime()<120000) return;
      var key=yd+'_pakk_'+t.id+'_'+sl.n, ref=db.child('varsler/sendt/'+key);
      ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
        if(err||!committed) return;
        var ps=hv.filter(function(p){return n[p]&&(sl.n<3||p==='thor'||p==='anniken')&&(sl.n===3||!pakkGjort(t,sl,p))}); if(!ps.length){ref.set(null).catch(function(){});return} /* v1.56: ferdig pakket = ikke varsel */
        Promise.all(ps.map(function(p){return ntfyPost(n[p],(sl.n===8?sl.ikon+' ':'Pakkelista \u00b7 ')+sl.navn,sl.tekst,sl.n===8?'electric_plug':'luggage',Math.floor(tt.getTime()/1000),4,appLenke(p)+(sl.n<4||sl.n===9?'#pakk-'+sl.n:''),ntfySeq('ft',yd,'pakk',t.id,sl.n,p))}))
          .then(function(a){ if(!a.some(Boolean)){ ref.set(null).catch(function(){}); return; } ref.update({til:ps.filter(function(p,i){return a[i]})}).catch(function(){}) });
      });
    });
  });
  var harTur={}; turListe().forEach(function(t){harTur[t.type]=1});
  Object.keys(PAKK).forEach(function(t){var st=PAKK[t]||{}; if(!st.dato||harTur[t]) return; if(ymd(addDays(new Date(st.dato+'T00:00:00'),-1))!==yd) return;
    var dag=new Date(yd+'T00:00:00'), tt=new Date(dag.getFullYear(),dag.getMonth(),dag.getDate(),19,0,0); if(tt.getTime()-naa.getTime()<120000) return;
    var key=yd+'_pakk_'+t, ref=db.child('varsler/sendt/'+key), L=PAKKL[t]||{};
    ref.transaction(function(cur){ if(cur) return; return {ts:Date.now(),by:valgt||'familie'} },function(err,committed){
      if(err||!committed) return;
      var ps=['thor','anniken'].filter(function(p){return n[p]}); /* v1.41 (Thor 18.10): pakking er turvarsel — går alltid, også til den som er borte */ if(!ps.length){ref.set(null).catch(function(){});return}
      var ant=pkLinjer('basis').length+pkLinjer(t).length;
      Promise.all(ps.map(function(p){return ntfyPost(n[p],'Pakkelista · '+(L.navn||t),'I morgen: '+(L.navn||t)+'. Åpne lista og hak av mens dere pakker ('+ant+' linjer).','luggage',Math.floor(tt.getTime()/1000),4,appLenke(p)+'#pakk')}))
        .then(function(a){ if(!a.some(Boolean)) ref.set(null).catch(function(){}) });
    });
  });
}

/* ---------- v1.19 Ajourhet: tre tall nederst ---------- */
function tegnAjour(){
  var w=document.getElementById('ajour-liste'); if(!w) return;
  var man=mandag(NAA), i0=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate());
  var K={'Vedlikehold':{navn:'Vedlikehold',kat:['Vedlikehold','Hytta','Sikkerhet']},'Vask':{navn:'Vask',kat:['Grovvask','Vask']},'Sesong':{navn:'Sesong',kat:['Sesong']}};
  var tall={}; Object.keys(K).forEach(function(k){tall[k]={plan:0,gjort:0,henger:0}});
  for(var wi=0;wi<8;wi++){ var m=addDays(man,-7*wi), key=ukeKey(m);
    planUke(m).forEach(function(s){ if(erRutine(s.o)||s.o.bonus||s.o.egen||s.o.tur) return; var d=addDays(m,s.dag); if(d>i0||d<STARTDATO) return;
      Object.keys(K).forEach(function(k){ if(K[k].kat.indexOf(s.o.kat)<0) return; tall[k].plan++; if(erGjort(key,s.key)) tall[k].gjort++; else if(s.o.int==='dato'||(i0-d)<=3*86400000) tall[k].henger++; }); }); }
  w.innerHTML=Object.keys(K).map(function(k){ var t=tall[k], pct=t.plan?Math.round(t.gjort/t.plan*100):100, nx=nesteAv(function(o){return K[k].kat.indexOf(o.kat)>=0&&!erRutine(o)&&!o.tur},i0);
    var cls=t.henger?'varsel':(pct>=75?'ok':''); return '<div class="aj '+cls+'"><b>'+K[k].navn+'</b><div class="n">'+pct+' %</div><div class="m">'+t.gjort+' av '+t.plan+' siste 8 uker'+(t.henger?' \u00b7 <b style="display:inline;text-transform:none;letter-spacing:0;color:var(--warn)">'+t.henger+' henger</b>':'')+(nx?'<br>Neste: '+DAGK[(nx.getDay()+6)%7]+' '+datoNorsk(nx):'')+'</div></div>' }).join('');
}
/* seksjonene kan trekkes sammen; husk per enhet (Thor 13.10) */
var SEK_STD={slik:1,historikk:1,aaret:1,bank:1,uka:0,lag:0,idag:0,pakk:1,ajour:0,penger:1};
function SEK_INN(id,std){ try{var v=localStorage.getItem('ft-sek-'+id); if(v!==null) return v==='1'}catch(e){} return std===undefined?!!SEK_STD[id]:!!std }
document.addEventListener('click',function(e){ var h=e.target.closest&&e.target.closest('.card>h2'); if(!h) return; var c=h.parentNode; if(!c.id||c.id==='idag'||c.id==='pakk') return; var inn=!c.classList.contains('inn'); c.classList.toggle('inn',inn); if(!inn&&c.id==='bank'&&BANK_SKITTEN){BANK_SKITTEN=false;try{tegnBank()}catch(er){}} try{localStorage.setItem('ft-sek-'+c.id,inn?'1':'0')}catch(err){} });
(function(){ document.querySelectorAll('section.card[id]').forEach(function(c){ if(c.id==='idag'||c.id==='pakk') return; c.classList.toggle('inn',c.id==='bank'?true:SEK_INN(c.id)); }); })(); /* v1.103.2: Oppgavebanken starter alltid lukket */

/* ---------- tegning ---------- */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ptag(p){var x=PMAP[p];return x?'<span class="ptag" style="--pc:'+x.farge+'">'+(x.dyr?x.dyr+' ':'')+esc(x.navn)+'</span>':''}

function tegnHvem(){
  var h=document.getElementById('hvem');h.innerHTML='';
  var alle=[{id:'alle',navn:'Alle',farge:'var(--ink)',dyr:'👨‍👩‍👧‍👦'}].concat(PERS);
  alle.forEach(function(p){
    var b=document.createElement('button');b.style.setProperty('--pc',p.farge);
    b.innerHTML='<span class="dyr">'+p.dyr+'</span>'+esc(p.navn);
    if((valgt||'alle')===p.id)b.classList.add('on');
    b.onclick=function(){valgt=p.id==='alle'?null:p.id;try{if(valgt)localStorage.setItem('ft-person',valgt);else localStorage.removeItem('ft-person')}catch(e){};tegn()};
    h.appendChild(b);
  });
  var on=h.querySelector('.on'); if(on&&h.scrollWidth>h.clientWidth) h.scrollLeft=Math.max(0,on.offsetLeft-(h.clientWidth-on.offsetWidth)/2); /* v1.76: den valgte står synlig i den sveipbare raden */
}

/* Oppgaver som IKKE er rutiner og som ikke ble gjort på dagen sin, henger igjen til de er gjort (badet er fortsatt skittent).
   Rutiner (hverdag/daglig/faste dager) henger aldri igjen — de er nye hver dag, og den glemte dagen står tom i uketabellen. */
function erRutine(o){return o.int==='hverdag'||o.int==='daglig'||o.int==='dager'||o.int==='annenhver'}
function forfalte(){
  var man=mandag(NAA), dIdx=(NAA.getDay()+6)%7, ut=[];
  for(var w=0;w<13;w++){var m=addDays(man,-7*w), k=ukeKey(m);
    planUke(m).forEach(function(s){
      if(erRutine(s.o)) return;
      if(s.o.bonus) return; /* v1.16: bonus er frivillig — maser aldri */
      if(erDagsvarsel(s.o)) return; /* v1.93.0: dagsvarsel — ikke gjort i dag, så er den borte */
      if(s.o.samarbeid&&BARN_FERDIG.concat(['oscar']).indexOf(s.person)>=0) return; /* v1.26: samarbeid henger bare hos de voksne */
      if(s.o.int==='uke'&&w>0) return; /* ukentlige kommer igjen neste uke uansett */
      if(s.o.int==='uke'&&w===0){ /* husøkta torsdag: henger IKKE daglig — lander på SØNDAG én gang (v1.57, var lørdag), ellers faller den */
        if(!(s.dag<dIdx&&dIdx===6)) return; }
      var passert=(w>0)||(s.dag<dIdx); if(!passert) return;
      /* v1.17.1 (Thor 13.10): periodiske oppgaver henger maks 3 dager — glemte du den, venter du til neste runde. Datooppgaver og huskelapper henger til de er gjort. */
      if(s.o.int!=='dato'&&!s.o.egen){ /* v1.57 (Thor 22.10): fredag kveld og lørdag er fri — ingenting henger der. Det som glapp i uka lander på søndag (inntil 5 dager gammelt), ellers maks 3 dager som før. */
        if(dIdx===4||dIdx===5) return;
        var dgr=Math.round((addDays(mandag(NAA),dIdx)-addDays(m,s.dag))/86400000), tak=(dIdx===6)?5:3;
        if(dgr>tak&&!(s.o.luka==='bil'&&w===0&&dIdx===6)) return; }
      if(addDays(m,s.dag)<STARTDATO) return; /* ingenting fra før appen fantes */
      if(erGjort(k,s.key)) return;
      /* engangsoppgaver med dato henger igjen til de er krysset av (Thors regel 14.9.2026).
         Ingen utløpsdato — vil du bli kvitt den, kryss den av eller flytt datoen i banken. */
      if(valgt&&s.person!==valgt) return;
      /* periodiske: bare den nyeste ugjorte forekomsten per oppgave og person */
      if(ut.some(function(x){return x.o.id===s.o.id&&x.person===s.person})) return;
      ut.push({o:s.o,dag:s.dag,person:s.person,orig:s.orig,key:s.key,ukeKey:k,dato:addDays(m,s.dag),forfalt:true,utsatt:s.utsatt,fraUke:s.fraUke,fraKey:s.fraKey,flyttet:s.flyttet,fraDag:s.fraDag}); /* v1.19: flyttet/fraDag må med, ellers nøkles en utsettelse på feil dag */
    });
  }
  return ut;
}
function glemtIGaar(){
  var ig=addDays(NAA,-1), m=mandag(ig), k=ukeKey(m), d=(ig.getDay()+6)%7;
  return planUke(m).filter(function(s){return erRutine(s.o)&&!s.o.bonus&&s.dag===d&&!erGjort(k,s.key)&&(!valgt||s.person===valgt)}).map(function(s){s.ukeKey=k;return s});
}
function tegnIdag(){ try{pkKort()}catch(e){}
  var FRAM=VIS_OFF>0, NAA=FRAM?visDag():window.NAA; tegnDagnav(); /* v1.42: lokal NAA = dagen som vises */
  var man=mandag(NAA), key=ukeKey(man), dIdx=(NAA.getDay()+6)%7;
  var pv=valgt?PMAP[valgt]:null;
  var fv=valgt?fravFor(NAA,valgt):null;
  document.getElementById('idag-h').innerHTML=(pv?pv.dyr+' '+esc(pv.navn)+'s dag':'Hele laget 👨‍👩‍👧‍👦')+(fv?' · '+esc(fv.navn||'Borte'):'')+' <span class="small">· '+DAGER[dIdx].toLowerCase()+' '+datoNorsk(NAA)+(erFerie(key)?' · ferieuke':'')+'</span>';
  var dsub=document.getElementById('dn-sub'); if(dsub) dsub.textContent=DAGER[dIdx].toLowerCase()+(pv?'':' · hele laget')+(erFerie(key)?' · ferieuke':''); /* v1.119.0: kort — personen står i pillen, turen i turkortet */ /* v1.71: overskrifta er flyttet inn i dagvelgeren for å spare høyde */
  if(!KODE){document.getElementById('idag-liste').innerHTML='<p class="small" style="padding:10px 0;line-height:1.5"><b>Denne fanen mangler familiekoden</b>, så den kan ikke se hva som er huket av — listene her ville vært gamle. Åpne Familieteamet fra hjem-skjermen, eller lenka dere fikk med koden i seg.</p>';return} /* v1.21: aldri vis haker uten delt lagring */
  document.getElementById('dagplan').innerHTML=''; /* ingen dagsplan: tavla er ikke en kalender — det viktigste er at det blir gjort i løpet av dagen */
  var slots=planUke(man).filter(function(s){return s.dag===dIdx&&(!valgt||s.person===valgt)});
  slots.forEach(function(s){s.ukeKey=key});
  var henger=(fv||FRAM)?[]:forfalte(); /* v1.42: «henger igjen» vises bare på i dag */ /* v1.17: på en fraværsdag maser tavla ikke om det som henger */
  var grp={'Henger igjen':henger}; GRUPPER.forEach(function(g){grp[g]=[]});
  var erTorsdag=(dIdx===3), erLordag=(dIdx===5);
  /* Huskelapper (lagt inn med «+ Legg til noe jeg må huske») får sin egen bolk, uansett kategori. */
  grp['Bonus']=[];
  /* v1.83: gamle huskelapper uten varsel henger i «Huskelapper» før kvelden, ikke øverst */
  var iKort=function(s){return !FRAM&&pkOppgIKort(s.o.id)&&!erGjort(s.ukeKey||ukeKey(mandag(NAA)),s.key)}; henger=henger.filter(function(s){return !iKort(s)});
  grp['Henger igjen']=henger.filter(function(s){ if(s.o.egen&&gruppeFor(s.o)==='Huskelapper'){grp['Huskelapper'].push(s);return false} return true });
  slots.forEach(function(s){if(iKort(s)) return; var g=gruppeFor(s.o); (grp[g]||(grp[g]=[])).push(s)}); /* v1.72 (Thor 7.11): bonus er et poengbegrep for barnas ukemål, ikke en egen bolk — sesongjobber står under Modent nå, vedlikehold under Vedlikehold */ /* v1.46 (Thor 19.10): huskelapper ligger i «I løpet av dagen», sortert etter varseltid */
  /* v1.49 (Thor 19.10.2026): torsdag er husdagen — husvasken og husøkta står øverst, med tidspunkt. Tidene ligger i innstillinger/torsdag. */
  var TT=(INNST&&INNST.torsdag)||{}, tVask=TT.vask||'17:00–18:30', tOkt=TT.okt||'19:00–20:00', tOktB=TT.oktBarn||'18:30–19:00';
  /* barna tar sin del rett etter husvasken, før leggetid; de voksne fortsetter etterpå (Thor 19.10) */
  var erB=!!(valgt&&['erik','vaarin','oscar'].indexOf(valgt)>=0);
  var navnRydding=erTorsdag?(erB?'🧹 Husøkta · '+tOktB:(valgt?'🧹 Husøkta · '+tOkt:'🧹 Husøkta · barna '+tOktB+' · voksne '+tOkt)):'Ryddejobb';
  var navnHenger=erLordag?'🧹 Lørdagsøkta — det som henger igjen fra uka':'⏰ Henger igjen — ikke gjort ennå';
  var html='';
  var navnG={'Morgen':'Morgen','Etter skolen':'Når du kommer hjem','Dagen':'I løpet av dagen','Vedlikehold':'🔧 Vedlikehold hus, hage og bil','Hytta':'🏔️ Hytta og Airbnb','Grovvask':'🧽 Grovvask','Måltider':'Måltider','Kveld':'Kveld — før legging','Rydding':navnRydding,'Vask':'Vask og bestilling','Sesong':'Modent nå','Sikkerhet':'🛟 Sikkerhet — brann, varslere og førstehjelp','Huskelapper':'📌 Huskelapper','Fritid':'🌿 Fritid','Bonus':'🎁 Bonus — ekstra poeng','Henger igjen':navnHenger};
  /* Barna ser dagen i dagens rekkefolge: morgen forst, og det som henger igjen til slutt.
     Voksne ser det som henger igjen overst, fordi de planlegger uka. */
  var BARN=['erik','vaarin','oscar'];
  var erBarn=!!(valgt&&BARN.indexOf(valgt)>=0);
  /* v1.53 (Thor 19.10): voksne ser det som skjer i dag først — morgen, dagens tidspunkter, og bonus de skal gjøre sammen med barna — før gamle etterslep og rutinevedlikehold */
  var TOPP_V=['Morgen','Dagen','Bonus','Henger igjen'];
  var rekke=erBarn?GRUPPER.concat(['Bonus','Henger igjen']):TOPP_V.concat(GRUPPER.filter(function(g){return TOPP_V.indexOf(g)<0}));
  if(erTorsdag){ navnG['Grovvask']='🧽 Husvasken · '+tVask; rekke=['Grovvask','Rydding'].concat(rekke.filter(function(g){return g!=='Grovvask'&&g!=='Rydding'}));
    /* v1.52 (Thor 19.10): husvasken samler all torsdagsvask for alle fem — grovvask pluss oppgaver merket husvask:true (torsdagstimen, trappa) */
    Object.keys(grp).forEach(function(g){ if(g==='Grovvask'||g==='Henger igjen') return; grp[g]=grp[g].filter(function(s){ if(s.o.husvask){grp['Grovvask'].push(s);return false} return true }) }); /* v1.54: også bonus-oppgaver merket husvask (Eriks sofaer) */ }
  /* v1.54 (Thor 19.10): onsdag er Annikens husvaskrunde 13–15 (admindagen) — hennes vask samles øverst med tidspunkt */
  var erOnsdag=(dIdx===2);
  if(erOnsdag){ var OO=(INNST&&INNST.onsdag)||{};
    Object.keys(grp).forEach(function(g){ if(g==='Grovvask'||g==='Henger igjen') return; grp[g]=grp[g].filter(function(s){ if(s.o.husvask){grp['Grovvask'].push(s);return false} return true }) }); /* v1.54: også bonus-oppgaver merket husvask (Eriks sofaer) */
    if(grp['Grovvask'].length){ navnG['Grovvask']='🧽 Husvaskrunden · '+(OO.vask||'13:00–15:00'); rekke=['Grovvask'].concat(rekke.filter(function(g){return g!=='Grovvask'})); } }
  /* v1.54: treningsøkta er prioritert — øverst på treningsdagen, rett under husvasken på torsdag/onsdag */
  var harTrening=!!(grp['Trening']&&grp['Trening'].length);
  if(harTrening){ var tider=[]; grp['Trening'].forEach(function(s){var t=s.o.tid||''; if(t&&tider.indexOf(t)<0) tider.push(t)});
    navnG['Trening']='🏋️ Trening'+(tider.length?' · '+tider.join(' / '):'');
    rekke=rekke.filter(function(g){return g!=='Trening'});
    var etter=((erTorsdag)||(erOnsdag&&grp['Grovvask'].length))?rekke.indexOf('Grovvask')+1:0; rekke.splice(etter,0,'Trening'); }
  /* v1.84.4 (Thor 23.11.2026): husvasken kommer ETTER morgenen, treningsøkta og dagens faste punkter — den tas på ettermiddagen/kvelden, så den skal ikke stå øverst */
  if(erTorsdag||(erOnsdag&&grp['Grovvask'].length)){ var forst=['Morgen','Trening','Etter skolen','Dagen'].filter(function(g){return rekke.indexOf(g)>=0}); rekke=forst.concat(rekke.filter(function(g){return forst.indexOf(g)<0})); }
  var FERD=[]; /* v1.29 (Thor 17.10): det som er huket flyttes ut av gruppene og ned i én lav stripe nederst */
  /* v1.70 (Thor 7.11.2026): dagen brytes opp i Formiddag / Ettermiddag / Kveld på lørdag og søndag — jobbene før lunsj, turen og huskelappene etterpå, kvelden sist.
     Dagens tur (turer/<id>, type dag) står som eget kort øverst i Ettermiddag med sitt eget ikon (🥾 tur, ⚽ fotball …) og lenke til pakkelista. */
  var erHelg=(dIdx===5||dIdx===6), ydag=ymd(NAA);
  var SEG={fm:'',em:'',kv:''}, SEGMIN={fm:0,em:0,kv:0}, LAPP={n:0,min:0}; /* v1.72: formiddag = det som må unna og ute-jobbene (dagslys) · ettermiddag = turen, så vedlikehold inne og huskelapper */
  /* v1.70.1: huskelapper og «I løpet av dagen» sorteres etter klokkeslettet på lappen (varsel/minn): før 12 = formiddag, 12–17 = ettermiddag, etter 17 = kveld; uten klokkeslett gjelder gruppas plass */
  /* v1.96.0 (Thor 9.12.2026): hverdag deles i Morgen (før du drar) · Etter lunsj · Kveld. Morgen = morgenbolken, treningen og det som har varsel før kl. 10.
     Alt annet uten tidspunkt (vask, etterslep, vedlikehold, huskelapper) står etter lunsj, så det tidlige aldri drukner. Helga er som før. */
  function segFor(o,g){ if(erHelg) return segForG(o,g); if(g==='Kveld') return 'kv'; if(g==='Henger igjen') return 'em';
    var t=(o.minn&&o.minn.tid)||''; if(t) return t<'10:00'?'fm':t<'19:00'?'em':'kv'; return (g==='Morgen'||g==='Trening')?'fm':g==='Fritid'?'kv':'em'; }
  var turer=turListe().filter(function(t){return t.fra<=ydag&&(t.til||t.fra)>=ydag&&(t.type==='dag'||(t.til||t.fra)===t.fra)&&/* v1.119.4: turer over flere dager står ikke som rute — Pakking-blokka og turkortet dekker dem */(!valgt||!(t.hvem&&t.hvem.length)||t.hvem.indexOf(valgt)>=0)});
  /* v1.70.1 (Thor 7.11): turen er en vanlig rute i samme størrelse som de andre — trykk åpner turen (plan, pakkeliste) i Pakkelistene */
  var turK=turer.map(function(t){var L=PAKKL[t.type]||{}, med=((t.info||[]).filter(function(i){return i&&i.v&&/^med$/i.test(i.k||'')})[0]||{}).v||'';
    return '<div class="tile turtile" style="--pc:var(--accent)"><button class="tmain" type="button" data-tur="'+esc(t.id)+'" data-tt="'+esc(t.type||'')+'"><span class="ik">'+(t.ikon||L.ikon||'\uD83E\uDDF3')+'</span><span class="tx"><span class="nm">'+esc(t.navn)+'</span><span class="mt">'+esc(med?'Med: '+med:'Trykk for plan og pakkeliste')+'</span></span></button></div>'}).join('');
  if(turK) turK='<div class="tiles">'+turK+'</div>';
  rekke.forEach(function(g){
    if(!grp[g].length){ if(erTorsdag&&g==='Grovvask') SEG[erHelg?'fm':'em']+='<div class="grp hv">'+esc(navnG[g])+'</div><p class="small" style="margin:4px 0 10px">'+(harTrening&&valgt?'Din husvask tok du på onsdag — i dag er det økta. 💪':'Ingenting på deg denne torsdagen — hjelp den som trenger det. 🙌')+'</p>'; return; }
    var gh='', ghArr=[];
    /* «Alle»-visning: samme oppgave for flere personer samme dag = én rute med avatarer */
    var liste=grp[g];
    /* Forfalte ruter slås IKKE sammen: de kan komme fra ulike uker, og hver av dem må beholde sin egen ukeKey */
    if(!valgt){var by={},ord=[];liste.forEach(function(s){var k=s.o.id+'|'+s.dag+'|'+(s.ukeKey||key);if(!by[k]){by[k]=[];ord.push(k)}by[k].push(s)});
      liste=ord.map(function(k){var arr=by[k];if(arr.length===1)return arr[0];var a=arr[0];return {o:a.o,dag:a.dag,person:a.person,orig:a.orig,key:a.key,ukeKey:a.ukeKey,felles:arr}})}
    liste.sort(function(a,b){var da=(a.felles?a.felles.every(function(x){return erGjort(a.ukeKey||key,x.key)}):erGjort(a.ukeKey||key,a.key))?1:0,dbb=(b.felles?b.felles.every(function(x){return erGjort(b.ukeKey||key,x.key)}):erGjort(b.ukeKey||key,b.key))?1:0;if(da!==dbb)return da-dbb;{var ta=(a.o.minn&&a.o.minn.tid)||'99:99',tb=(b.o.minn&&b.o.minn.tid)||'99:99';if(ta!==tb)return ta<tb?-1:1}{var fa=a.forfalt?1:0,fb2=b.forfalt?1:0;if(fa!==fb2)return fa-fb2;if(fa&&a.dato&&b.dato&&a.dato.getTime()!==b.dato.getTime())return b.dato-a.dato}return (a.person>b.person)?1:-1}).forEach(function(s){
      if(s.felles){
        var fk=s.ukeKey||key;
        var alleD=s.felles.every(function(x){return erGjort(fk,x.key)}), antD=s.felles.filter(function(x){return erGjort(fk,x.key)}).length;
        var av=s.felles.map(function(x){var q=PMAP[x.person];return '<span class="av'+(erGjort(fk,x.key)?' ok':'')+'" style="--pc:'+q.farge+'" title="'+esc(q.navn)+'">'+esc(q.kort)+'</span>'}).join('');
        var rkF=rytmeKort(s.o), metaF=(s.o.minn&&s.o.minn.tid?'⏰ '+esc(lukeNavn(s.o.minn.tid,ydag))+' · ':'')+(rkF?'↻ '+rkF+' · ':'')+(s.o.min?s.o.min+' min · ':'')+'alle sammen · '+antD+' av '+s.felles.length+(s.o.notat||s.o.lenke?' · trykk ⓘ for stegene':'');
        var tF='<div class="tile'+(alleD?' done':'')+(s.o.bonus?' bonus':'')+'" style="--pc:var(--accent)"><button class="tmain" data-k="'+esc(fk)+'" data-f="'+esc(s.felles.map(function(x){return x.key}).join(','))+'" aria-pressed="'+alleD+'"><span class="chk">✓</span><span class="ik">'+s.o.ikon+'</span><span class="tx"><span class="nm">'+esc(s.o.navn)+bildeMerke(s.o)+'<span class="pt num">+'+(s.o.poeng*s.felles.length)+'</span></span><span class="mt">'+metaF+'</span><span class="avs">'+av+'</span></span></button><span class="side">'+arkKnapp(s.o)+'<button hidden class="tb" title="Utsett for alle" aria-label="Utsett for alle" data-k="'+esc(s.felles[0].ukeKey||key)+'" data-o="'+esc(s.o.id)+'" data-d="'+s.dag+'" data-dag0="'+(s.felles[0].flyttet?s.felles[0].fraDag:s.dag)+'" data-felles="'+esc(s.felles.map(function(x){return x.orig}).join(','))+'">⇄</button></span></div>';
        if(alleD) FERD.push(tF); else ghArr.push({h:tF,seg:segFor(s.o,g)});
        return;
      }
      var done=erGjort(s.ukeKey||key,s.key), p=PMAP[s.person]; if(valgt&&!s.forfalt&&!done&&lastTeller(s.o,ydag)){ /* v1.92.0: avhuket teller ikke — måleren synker for hver hake · v1.95.0: jobb-lapper teller ikke */ SEGMIN[segFor(s.o,g)]+=lastMin(s.o,ydag); if(erLapp(s.o)&&lastMin(s.o,ydag)){LAPP.n++;LAPP.min+=lastMin(s.o,ydag)} }
      var rk=rytmeKort(s.o), meta=(s.o.minn&&s.o.minn.tid?'⏰ '+esc(lukeNavn(s.o.minn.tid,ydag))+' · ':'')+(rk?'↻ '+rk+' · ':'')+(s.o.min&&!erLapp(s.o)?s.o.min+' min':'')+(valgt?'':' · '+p.navn)+(slStatus(s.o)?' · 🛒 '+slStatus(s.o).n+' av '+slStatus(s.o).av+' kjøpt':(s.o.notat?' · '+esc(kortNotat(s.o.notat)):''));
      if(s.o.lenke) meta+=' · <a href="'+s.o.lenke+'" onclick="event.stopPropagation()">'+esc(s.o.lenkenavn||'åpne')+'</a>';
      if(s.byttet) meta='⇄ for '+PMAP[s.orig].navn+' · '+meta;
      if(s.flyttet) meta='→ fra '+DAGK[s.fraDag]+' · '+meta;
      if(s.utsatt&&s.fraDato) meta='⏭ utsatt fra '+datoNorsk(s.fraDato)+' · '+meta;
      if(s.forfalt){var dg=Math.round((new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate())-new Date(s.dato.getFullYear(),s.dato.getMonth(),s.dato.getDate()))/86400000);
        meta='skulle vært '+DAGK[s.dag]+' '+datoNorsk(s.dato)+(dg>6?' · <b>'+dg+' dager forfalt</b>':'')+' · '+meta;}
      meta=meta.replace(/^(\s*·\s*)+/,'').replace(/(\s*·\s*)+$/,''); /* huskelapper uten minutter skal ikke ende på en ensom prikk */
      if(!erBarn){var tm=tidMerke(s.o,ydag); if(tm) meta=tm+(meta?' ':'')+meta;} /* v1.92.0: tidsmerket først i linja under, så det aldri kuttes bort av lange navn */
      var tk=s.ukeKey||key;
      var navnVis=s.o.navn; if(done&&lkTyper(s.o.id)){var lt=lkType(s.key,tk); navnVis+=lt?' — logget i Livskraft ('+lt+') ✓':(s.o.kat==='Trening'?' — bonusøkt (ikke logget i Livskraft)':'');}
      var tS='<div class="tile'+(done?' done':'')+(s.forfalt?' hg':'')+(s.o.bonus?' bonus':'')+'" style="--pc:'+p.farge+'"><button class="tmain" data-k="'+esc(tk)+'" data-s="'+esc(s.key)+'" data-p="'+esc(s.person)+'" aria-pressed="'+done+'"><span class="chk">✓</span><span class="ik">'+s.o.ikon+'</span><span class="tx"><span class="nm">'+esc(navnVis)+bildeMerke(s.o)+mdTag(s.o,s.dato||NAA)+(s.o.bonus?'<span class="pt num bo">+'+s.o.poeng+' bonus</span>':'<span class="pt num">+'+s.o.poeng+'</span>')+'</span><span class="mt">'+meta+'</span></span></button><span class="side">'+arkKnapp(s.o)+'<button hidden class="tb" title="Bytt oppgaven til en annen" aria-label="Bytt til en annen" data-k="'+esc(tk)+'" data-o="'+esc(s.o.id)+'" data-d="'+s.dag+'" data-fra="'+esc(s.orig)+'" data-naa="'+esc(s.person)+'" data-dag0="'+(s.flyttet?s.fraDag:s.dag)+'"'+(s.forfalt?' data-forfalt="1"':'')+(s.utsatt?' data-uts="'+esc(s.fraUke)+'" data-utsk="'+esc(s.fraKey)+'"':'')+'>⇄</button></span></div>';
      if(done) FERD.push(tS); else ghArr.push({h:tS,seg:segFor(s.o,g)});
    });
    /* v1.70: huskelapper — de tre første vises, resten bak ett trykk, så de ikke skygger for det viktige (barna ser alle sine) */
    var MAKS_LAPP=5; gh=ghArr.length?'x':'';
    if(!gh&&erTorsdag&&g==='Grovvask') SEG[erHelg?'fm':'em']+='<div class="grp hv">'+esc(navnG[g])+'</div><p class="small" style="margin:4px 0 10px">✓ Din del av husvasken er gjort.</p>';
    ['fm','em','kv'].forEach(function(seg){ var arr=ghArr.filter(function(x){return x.seg===seg}).map(function(x){return x.h}); if(!arr.length) return;
      var inner=arr.join('');
      if(g==='Huskelapper'&&!erBarn&&arr.length>MAKS_LAPP) inner=arr.slice(0,MAKS_LAPP).join('')+'</div><details class="merlapper"><summary>+ '+(arr.length-MAKS_LAPP)+' huskelapp'+(arr.length-MAKS_LAPP===1?'':'er')+' til \u2014 trykk for \u00e5 se</summary><div class="tiles">'+arr.slice(MAKS_LAPP).join('')+'</div></details><div class="tiles" hidden>';
      SEG[seg]+=((erHelg&&g==='Kveld')||g==='Dagen'||(!erHelg&&g==='Morgen'&&seg==='fm')?'':'<div class="grp'+(g==='Henger igjen'?' hg':'')+(erTorsdag&&g==='Grovvask'?' hv':'')+'">'+esc(navnG[g]||g)+'</div>')+'<div class="tiles">'+inner+'</div>'; }); /* v1.71: i helga står «Kveld» alt som skille — gruppenavnet gjentas ikke */
  });
  /* v1.84: lukene som overskrifter — navn, ikke klokkeslett; voksne ser hvor mye luka rommer. Kvelden etter middag er familie og par, alle dager. */
  function kapTxt(seg){ if(!valgt||erBarn) return ''; var m=SEGMIN[seg]; if(seg==='kv') return '<span class="kap'+(m>30?' over':'')+'">'+(m?minTxt(m)+' / ':'')+'30 min</span>'; return m?'<span class="kap'+(m>120?' over':'')+'">'+minTxt(m)+'</span>':''; }
  function skille(ik,navn,seg,under){ return '<div class="skille"><span class="sn">'+ik+' '+navn+'</span>'+kapTxt(seg)+'</div>'+(under?'<p class="skund">'+under+'</p>':''); }
  var kvSkille=skille('\uD83C\uDF19','Kveld','kv',erBarn?'familietid':'familie \u00b7 par \u00b7 venner');
  /* belastningsmåleren: tre soner som bakgrunn, fyllet i sonens farge */
  var BELAST=''; if(valgt&&!erBarn){ var bTot=SEGMIN.fm+SEGMIN.em+SEGMIN.kv, Z=soner(ydag), bMax=Math.round(Z.o*4/3), bF=fritid(ydag), bZ=sone(bTot,ydag), bS={f:'gron',g:'gron',y:'gul',o:'ora',r:'rod'}[bZ];
    BELAST='<div class="dagrad belast '+bS+'" title="'+(bF?'Fritid til '+minTxt(bF.g)+' \u00b7 gul til '+minTxt(Z.g):'Gr\u00f8nn til '+minTxt(Z.g))+' \u00b7 oransje til '+minTxt(Z.o)+' \u00b7 r\u00f8d over"><div class="bz'+(bF?' f4':'')+'">'+(bF?'<i class="bf" style="width:'+(bF.g/bMax*100)+'%"></i><i class="by" style="width:'+((Z.g-bF.g)/bMax*100)+'%"></i>':'<i style="width:'+(Z.g/bMax*100)+'%"></i>')+'<i style="width:'+((Z.o-Z.g)/bMax*100)+'%"></i><i></i><b style="width:'+Math.min(100,bTot/bMax*100)+'%"></b></div><p class="dagtxt">\uD83E\uDDF9 <b>'+minTxt(bTot)+'</b>'+(bF?' <span class="blapp">\u00b7 \uD83C\uDF3F '+(bZ==='f'?'fritid':'bruker av fritida')+'</span>':'')+(LAPP.n?' <span class="blapp">\u00b7 \uD83D\uDCCC '+LAPP.n+'</span>':'')+'</p></div>'; }
  if(erHelg){
    html+=(SEG.fm?skille('\u2600\uFE0F','F\u00f8r lunsj','fm')+SEG.fm:'')+(SEG.em||turK?skille('\uD83E\uDDED','Etter lunsj','em')+turK+SEG.em:'')+kvSkille+SEG.kv;
  } else html+=(SEG.fm?skille('\uD83C\uDF05','Morgen \u2014 f\u00f8r du drar','fm'):'')+SEG.fm+(SEG.em||turK?skille('\u2600\uFE0F',erBarn?'Etter skolen':'Etter lunsj','em'):'')+turK+SEG.em+kvSkille+SEG.kv; /* v1.96.0 */
  if(FERD.length) html+='<details class="ferdigstripe"'+(FERD_OPEN?' open':'')+' id="ferdigstripe"><summary>✓ Fullført'+(FRAM?'':' i dag')+' <span class="num">('+FERD.length+')</span> <span class="small">— trykk på en for å angre</span></summary><div class="tiles kompakt">'+FERD.join('')+'</div></details>';
  /* dagsframdrift + feiring */
  var pl=slots.filter(function(s){return !s.o.bonus});
  var antAlle=pl.length, antGjort=pl.filter(function(s){return erGjort(key,s.key)}).length;
  var frem='';
  if(erBarn){var tp=ukeTall(man).per[valgt];frem+='<div class="barnpoeng">Denne uka: <b class="num">'+tp.gjort+'</b> poeng <span class="small">· '+tp.antG+' av '+tp.ant+' oppgaver gjort'+(tp.bonus?' · 🎁 +'+tp.bonus+' bonus':'')+'</span></div>'}
  else if(!FRAM){var fb=ferdigIDag();if(fb.length)frem+='<div class="ferdigbadge">✅ Ferdig for i dag: '+fb.map(function(id){var q=PMAP[id];return q?q.dyr+' '+esc(q.navn):''}).join(', ')+'</div>'}
  if(antAlle){var pct=Math.round(antGjort/antAlle*100);
    frem+='<div class="dagrad"><div class="dagbar"><div class="dagfill" style="width:'+pct+'%"></div></div><p class="dagtxt">'+(antGjort===antAlle?'<b>Alt gjort!</b> 🎉':'<b>'+antGjort+' av '+antAlle+'</b> gjort · '+(antAlle-antGjort)+' igjen')+'</p></div>'+BELAST; BELAST='';
    if(!FRAM&&antGjort===antAlle&&!window.__feiret){window.__feiret=true;feir()}else if(antGjort<antAlle)window.__feiret=false;}
  if(valgt&&!erBarn){ var pdI=null; try{ pdI=prosjektDag(ydag) }catch(e){} if(pdI) frem+='<div class="prodag">\uD83E\uDDF0 <b>Prosjektdag</b> \u2014 '+esc(prosjektTekst(pdI))+'. Hold resten av dagen lett'+(pdI.begge?' \u00b7 dere er begge med: ordne barnevakt':'')+'.</div>'; }
  frem+=BELAST;
  var gl=[]; /* v1.71 (Thor 7.11): «Ikke huket i går» er tatt bort — rutiner som gikk forbi tas ikke igjen; datolapper henger igjen av seg selv (forfalte) */
  if(gl.length){
    var gkn=gl.map(function(s){return '<button class="gk" data-k="'+esc(s.ukeKey)+'" data-s="'+esc(s.key)+'" data-p="'+esc(s.person)+'">'+s.o.ikon+' '+esc(s.o.navn)+(valgt?'':' · '+esc(PMAP[s.person].navn))+' ✓?</button>'}).join('');
    var gsm='<span class="small">Trykk hvis det ble gjort likevel. Ellers står dagen tom — rutiner tas ikke igjen.</span>';
    /* Mange glemte haker skal ikke skyve dagen nedover: da legges de sammenslatt bak ett trykk. */
    frem+=gl.length>2
      ? '<details class="glemt"><summary>Ikke huket i går ('+gl.length+') — trykk for å se</summary>'+gkn+gsm+'</details>'
      : '<div class="glemt">Ikke huket i går: '+gkn+gsm+'</div>';
  }
  var fvVis=fv&&(function(){ /* v1.119.4 (Thor 21.12.2026): turkortet bare første og siste dag av turen — dagene imellom gir ikke noe nytt */
    var d0=new Date(NAA), d1=new Date(NAA); d0.setDate(d0.getDate()-1); d1.setDate(d1.getDate()+1);
    var f0=fravFor(d0,valgt), f1=fravFor(d1,valgt);
    return !(f0&&f1&&(f0.navn||'')===(fv.navn||'')&&(f1.navn||'')===(fv.navn||''));
  })();
  if(fv&&fvVis){ /* v1.17: fraværsdag — dagens plan øverst, harde tidspunkt i fet, resten flyter */
    var kl0=('0'+NAA.getHours()).slice(-2)+':'+('0'+NAA.getMinutes()).slice(-2), igjen=function(l){return l&&(FRAM||!l.t||l.t>=kl0)}; /* v1.119.3 (Thor 21.12.2026): linjer med passert klokkeslett forsvinner i dag */
    var fl=(fv.linjer||[]).filter(igjen).map(function(l){if(!l)return '';var tx=esc(l.x||'');if(l.l)tx='<a href="'+esc(l.l)+'" target="_blank" rel="noopener">'+tx+' ↗</a>';
      return '<li class="'+(l.hard?'hard':'')+'">'+(l.t?'<span class="t">'+(l.hard?'⏰ ':'')+esc(l.t)+'</span> ':'')+tx+'</li>'}).join('');
    var fb2=fv.lenke?'<a href="'+esc(fv.lenke)+'" target="_blank" rel="noopener">Hele planen ↗</a> · ':'';
    var fls=(fv.linjer||[]).filter(igjen), kort=function(s){s=String(s||'').split(/ — |: /)[0];return s.length>42?s.slice(0,40).replace(/\s+\S*$/,'')+' …':s}, kl=('0'+NAA.getHours()).slice(-2)+':'+('0'+NAA.getMinutes()).slice(-2), nx=fls.filter(function(l){return l.t})[0]||fls[0];
    /* v1.118.0 (Thor 21.12.2026): turkortet er to linjer — navn + det neste som skjer; resten bak ett trykk */
    html='<details class="frav"><summary><b>'+esc(fv.navn||'Borte')+'</b>'+(nx?' · '+(nx.t?esc(nx.t)+' ':'')+esc(kort(nx.x)):'')+'<span>'+(fls.length>1?'Resten av dagen ('+fls.length+') ›':fls.length?'Mer ›':'Ferdig for i dag ›')+'</span></summary>'+(fl?'<ul>'+fl+'</ul>':'<p class="tom">'+((fv.linjer||[]).filter(Boolean).length?'Alt i planen for i dag er passert.':'Ingen plan lagt inn — bare fri.')+'</p>')+'<div class="fravfot">'+fb2+'Husoppgavene dine er satt på pause i dag. <button type="button" class="edit" id="frav-av">Ikke borte likevel</button>'+(fv.kilde==='manuell'?' <button type="button" class="edit" id="frav-av-alle">Hjemme igjen — ta bort resten</button>':'')+'</div></details>'+html;
  } else if(!valgt){ var borte=PERS.filter(function(p){return fravFor(NAA,p.id)}); if(borte.length) html='<div class="fravchip">🧳 Borte i dag: '+borte.map(function(p){var f=fravFor(NAA,p.id);return p.dyr+' '+esc(p.navn)+(f.navn?' ('+esc(f.navn)+')':'')}).join(' · ')+'</div>'+html; }
  if(!html) html='<p class="tom">Ingen oppgaver '+(FRAM?'denne dagen':'i dag')+' — fri! 🎉</p>';
  /* v1.119.0 (Thor 21.12.2026): «Alt er gjort — fri!» er tatt bort — fremdriftsbarene viser det */
  /* v1.28 (Thor 17.10): «Jeg er borte» — glemt å legge inn i kalenderen? Én knapp, foreslått dato, så er husoppgavene på pause til og med den dagen */
  var merB=document.getElementById('mer-borte'); if(merB) merB.innerHTML='';
  var bbtn=document.getElementById('borte-btn'); if(bbtn) bbtn.hidden=!(valgt&&erVoksen()&&!fv&&!FRAM);
  if(valgt&&erVoksen()&&!fv&&!FRAM&&merB){ merB.innerHTML='<div class="borterad"><p class="small" style="margin:0 0 8px">Husoppgavene dine settes på pause til og med datoen — akkurat som ved en tur. «Hjemme igjen» på fraværsdagen tar det bort.</p><form id="borte-form" autocomplete="off"><label class="small">Til og med <input type="date" id="borte-til" min="'+ymd(NAA)+'" value="'+ymd(addDays(NAA,1))+'"></label><input id="borte-hva" placeholder="Hvor / hva (valgfritt)" maxlength="40"><button type="submit" class="edit">Sett borte</button></form></div>'; }
  if(erBarn&&!FRAM){var fm=ferdigFor(valgt);html+='<div class="ferdigrad">'+(fm?'<button id="ferdig-btn" class="meldt" data-angre="1">✓ Du meldte ferdig for i dag</button><span class="small">Når alle har gjort alt sitt, får mamma og pappa én beskjed i kveld. Trykk igjen hvis du angret.</span>':'<button id="ferdig-btn">✅ Ferdig for i dag</button><span class="small">Trykk når alt ditt er gjort.</span>')+'</div>'}
  /* v1.53.1 (Thor 19.10): den grønne «Du ser …»-beskjeden er fjernet — datoen står allerede i dagvelgeren */
  var el=document.getElementById('idag-liste');el.style.opacity='';el.innerHTML=frem+html; window.__FT_LIVE=true;
  if(window.__FT_KO&&window.__FT_KO.length){ var ko=window.__FT_KO; window.__FT_KO=null; setTimeout(function(){ ko.forEach(function(q){ /* v1.108.3: haker trykket på bildet før koden var klar, utføres nå */
    var b=[].filter.call(el.querySelectorAll('.tmain'),function(x){return x.dataset.k===q.k&&(x.dataset.s||'')===q.s&&(x.dataset.f||'')===q.f})[0]; var t=b&&b.closest('.tile'); if(b&&t&&!t.classList.contains('done')) b.click(); }); },0); }
  try{ if(!FRAM&&valgt) localStorage.setItem('ft-idag-bilde',JSON.stringify({d:ymd(window.NAA),p:valgt,h:frem+html})) }catch(e){} /* v1.108.0: bilde av dagens liste vises med en gang neste gang appen åpnes */
  var fs=document.getElementById('ferdigstripe'); if(fs) fs.addEventListener('toggle',function(){FERD_OPEN=fs.open});
  var fbtn=document.getElementById('ferdig-btn');if(fbtn)fbtn.onclick=function(){meldFerdig(valgt,!!fbtn.dataset.angre,antGjort,antAlle)};
  var fav=document.getElementById('frav-av');if(fav)fav.onclick=function(){if(confirm('Ta bort fraværet for i dag? Husoppgavene kommer tilbake.'))settFravaer(valgt,NAA,null)};
  var fa2=document.getElementById('frav-av-alle');if(fa2)fa2.onclick=function(){if(!confirm('Ta bort fraværet fra i dag og framover?'))return;var d=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate()),n=0;while(n<31){var f=fravFor(d,valgt);if(!f)break;if(f.kilde!=='manuell')break;settFravaer(valgt,d,null);d=addDays(d,1);n++}};
  var bb=document.getElementById('borte-btn'), bf=document.getElementById('borte-form'), bd=document.getElementById('bortedlg');
  if(bb&&bf&&bd){ bb.onclick=function(){ if(!bd.open) bd.showModal(); setTimeout(function(){var t=document.getElementById('borte-til'); if(t) t.focus()},50) };
    var bx=document.getElementById('borte-x'); if(bx) bx.onclick=function(){bd.close()}; bd.onclick=function(e){if(e.target===bd)bd.close()};
    bf.onsubmit=function(ev){ev.preventDefault(); if(bd.open) bd.close(); var til=document.getElementById('borte-til').value||ymd(NAA), hva=(document.getElementById('borte-hva').value||'').trim()||'Borte';
      if(til<ymd(NAA)) til=ymd(NAA); var d=new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate()), n=0;
      while(ymd(d)<=til&&n<31){ if(!fravFor(d,valgt)) settFravaer(valgt,d,{navn:hva,kilde:'manuell',varsel:'',linjer:[],by:valgt,ts:new Date().toISOString()}); d=addDays(d,1); n++; }
      toast('Borte til og med '+DAGK[(new Date(til+'T00:00:00').getDay()+6)%7]+' '+datoNorsk(new Date(til+'T00:00:00'))+' — husoppgavene er på pause'); };
  }
  el.querySelectorAll('.gk').forEach(function(b){b.onclick=function(){haptikk();toggle(b.dataset.k,b.dataset.s,b.dataset.p)}});
  el.querySelectorAll('[data-tur]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation(); var dd=document.querySelector('#pk-liste details[data-pkt="'+b.dataset.tt+'"]'), pk=document.getElementById('pakk');
    if(dd){PK_OPEN[b.dataset.tt]=true; dd.open=true; dd.scrollIntoView({behavior:'auto',block:'start'})} else if(pk) pk.scrollIntoView({behavior:'smooth',block:'start'}); }});
  if(erVoksen()) el.querySelectorAll('.tiles:not(.kompakt) .tile:not(.turtile)').forEach(sveipBind); /* v1.51: sveip til venstre — Flytt og Slett (bare voksne) */
  el.querySelectorAll('.ti').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();aapneArk(b.dataset.ark,b)}});
  el.querySelectorAll('.tmain:not([data-tur])').forEach(function(b){b.onclick=function(){ try{ var tl=b.closest('.tile'); hakFeedback(b,!(tl&&tl.classList.contains('done'))) }catch(e){}
    if(b.dataset.f){var keys=b.dataset.f.split(','),alle=keys.every(function(k){return erGjort(b.dataset.k,k)});
      keys.forEach(function(k){if(erGjort(b.dataset.k,k)===alle)toggle(b.dataset.k,k,k.split('|')[2])});return}
    if(AAPNE_PAA_TRYKK){var oid0=tileOid(b);if(oid0){if(!pkOppg(oid0))aapneArk(oid0,b);return}}
    /* v1.27 (Thor 17.10): pakkeslag for en tur er én hendelse — haker en voksen den av, gjelder det alle som reiser */
    var oid=(b.dataset.s||'').split('|')[0], ob=OPPG.filter(function(x){return x.id===oid})[0];
    if(ob&&ob.tur&&erVoksen()){var pr=b.dataset.s.split('|'), paa=!erGjort(b.dataset.k,b.dataset.s);
      (ob.hvem||[]).forEach(function(pp){var kk=slotFor(pr,pp); if(erGjort(b.dataset.k,kk)!==paa) toggle(b.dataset.k,kk,pp)}); return}
    /* v1.38 (Thor 18.10.2026): samarbeidsoppgaver hakes for alle som har den samme dag, uansett hvem som trykker — f.eks. tran til barna: den som gir den, huker av for alle */
    if(ob&&ob.samarbeid){var pr2=b.dataset.s.split('|'), paa2=!erGjort(b.dataset.k,b.dataset.s);
      /* v1.59 (Thor 24.10): samVoksen — huker et barn av, gjelder det bare barnet; huker en voksen av, gjelder det alle (tran til barna) */
      if(ob.samVoksen&&['erik','vaarin','oscar'].indexOf(pr2[2])>=0){toggle(b.dataset.k,b.dataset.s,b.dataset.p);return}
      samPersSlot(ob,b.dataset.k,pr2).forEach(function(pp){var kk=slotFor(pr2,pp); if(erGjort(b.dataset.k,kk)!==paa2) toggle(b.dataset.k,kk,pp)}); return}
    toggle(b.dataset.k,b.dataset.s,b.dataset.p)};
    /* v1.19 (Thor 13.10): trykk på teksten åpner arket; haken tas i venstre del av ruta (boksen til midten av ikonet) */
    b.addEventListener('click',function(ev){var tx=ev.target.closest&&ev.target.closest('.tx'); if(!tx) return; ev.stopImmediatePropagation(); var oid1=tileOid(b); if(oid1&&!b.dataset.tur&&!pkOppg(oid1)) aapneArk(oid1,b)},true);
  });
  el.querySelectorAll('.tb').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();
    var tile=b.parentNode; var eks=tile.querySelector('.velg'); if(eks){eks.remove();return}
    document.querySelectorAll('.velg').forEach(function(v){v.remove()});
    var o=OPPG.filter(function(x){return x.id===b.dataset.o})[0]; if(!o)return;
    var v=document.createElement('div'); v.className='velg';
    if(b.dataset.felles){ /* felles oppgave: utsett for alle sammen */
      var pers=b.dataset.felles.split(','), lf=document.createElement('div'); lf.className='vl'; lf.textContent='Utsett for alle til'; v.appendChild(lf);
      var basisF=addDays(ukeFraKey(b.dataset.k),+b.dataset.dag0);
      [[1,'i morgen'],[2,'+2 dager'],[7,'neste uke']].forEach(function(x){var k=document.createElement('button');k.style.setProperty('--pc','var(--warn)');k.textContent='⏭ '+x[1];
        k.onclick=function(e){e.stopPropagation();pers.forEach(function(pp){utsett(b.dataset.k,o,+b.dataset.dag0,pp,ymd(addDays(basisF,x[0])))})};v.appendChild(k)});
      var dif=document.createElement('input'); dif.type='date'; dif.className='vdato'; dif.min=ymd(addDays(basisF,1));
      dif.onclick=function(e){e.stopPropagation()}; dif.onchange=function(e){e.stopPropagation();if(dif.value)pers.forEach(function(pp){utsett(b.dataset.k,o,+b.dataset.dag0,pp,dif.value)})}; v.appendChild(dif);
      tile.appendChild(v); return;
    }
    if(b.dataset.uts){ /* en utsatt oppgave: bare angre */
      var l0=document.createElement('div'); l0.className='vl'; l0.textContent='Utsatt oppgave'; v.appendChild(l0);
      var k0=document.createElement('button'); k0.style.setProperty('--pc','var(--ink2)'); k0.className='orig'; k0.textContent='↩ Tilbake til opprinnelig dag';
      var pr=b.dataset.utsk.split('|'); k0.onclick=function(e){e.stopPropagation();utsett(b.dataset.uts,o,+pr[1],pr[2],null)}; v.appendChild(k0);
      tile.appendChild(v); return;
    }
    var l1=document.createElement('div'); l1.className='vl'; l1.textContent='Hvem tar den i dag?'; v.appendChild(l1);
    PERS.forEach(function(p){ if(p.id===b.dataset.naa) return;
      var k=document.createElement('button'); k.style.setProperty('--pc',p.farge); k.textContent=(p.id===b.dataset.fra?'↩ ':'')+p.navn; if(p.id===b.dataset.fra)k.className='orig';
      k.onclick=function(e){e.stopPropagation();bytt(b.dataset.k,o,+b.dataset.dag0,b.dataset.fra,p.id)}; v.appendChild(k)});
    if(o.int!=='dato'){
      var l2=document.createElement('div'); l2.className='vl'; l2.textContent='…eller flytt til en annen dag denne uka'; v.appendChild(l2);
      for(var d=0;d<7;d++){(function(d){var k=document.createElement('button'); k.style.setProperty('--pc','var(--ink2)'); k.textContent=(d===+b.dataset.dag0?'↩ ':'')+DAGK[d]; if(d===+b.dataset.d)k.className='naa';
        k.onclick=function(e){e.stopPropagation();fridagSjekk(ymd(addDays(ukeFraKey(b.dataset.k),d)),function(y){var d2=Math.round((new Date(y+'T00:00:00')-ukeFraKey(b.dataset.k))/86400000);flytt(b.dataset.k,o,+b.dataset.dag0,b.dataset.fra,d2===+b.dataset.dag0?null:d2)},o)}; v.appendChild(k)})(d)}
    }
    { /* utsett til en dato — i morgen, +2, neste uke, eller velg selv (gjelder alle typer) */
      var l3=document.createElement('div'); l3.className='vl'; l3.textContent='…eller utsett til'; v.appendChild(l3);
      var basis=addDays(ukeFraKey(b.dataset.k),+b.dataset.dag0);
      [[1,'i morgen'],[2,'+2 dager'],[7,'neste uke']].forEach(function(x){var k=document.createElement('button');k.style.setProperty('--pc','var(--warn)');k.textContent='⏭ '+x[1];
        k.onclick=function(e){e.stopPropagation();fridagSjekk(ymd(addDays(basis,x[0])),function(y){utsett(b.dataset.k,o,+b.dataset.dag0,b.dataset.fra,y)},o)};v.appendChild(k)});
      var di=document.createElement('input'); di.type='date'; di.className='vdato'; di.min=ymd(addDays(basis,1)); di.setAttribute('aria-label','Velg dato');
      di.onclick=function(e){e.stopPropagation()}; di.onchange=function(e){e.stopPropagation();if(di.value)fridagSjekk(di.value,function(y){utsett(b.dataset.k,o,+b.dataset.dag0,b.dataset.fra,y)},o)}; v.appendChild(di); fdKal(di,function(){return b.dataset.fra});
    }
    tile.appendChild(v);
  }});
  document.addEventListener('click',function(){document.querySelectorAll('.velg').forEach(function(v){v.remove()})},{once:true});
}

var MAAL_BARN=['erik','vaarin','oscar'];
/* v1.62 (Thor 31.10.2026): dugnad, engangsjobber og sesongjobber er alltid bonus — de skal aldri heve ukemålet, uansett hvem som legger dem inn */
var IKKE_BONUS_KAT={'Fritid':1,'Huskelapper':1,'Dagen':1,'Måltider':1,'Morgen':1,'Etter skolen':1,'Kveld':1,'Trening':1}; /* v1.72 (Thor 7.11): ærend (kjøp kyllingfilet), tining og matbestilling er ikke bonus — de er dagens jobb */
/* v1.93.0 (Thor 6.12): dagsvarsler (start middagen, ta opp fra fryseren) gjelder bare sin dag — de henger aldri igjen, og én voksens hake gjelder for begge */
function erDagsvarsel(o){ return !!o&&(o.dagsvarsel===true||/^x-(middag|tine)-/.test(o.id||'')); }
function dagsvarselFiks(){ OPPG.forEach(function(o){ if(!erDagsvarsel(o)) return; o.dagsvarsel=true; if(o.hvem&&o.hvem.filter(function(p){return p==='thor'||p==='anniken'}).length>1) o.samarbeid=true; }); }
function laasBonus(){dagsvarselFiks();OPPG.forEach(function(o){if(!o||o.bonus||o.bonus===false)return;
  if((o.int==='dato'&&!IKKE_BONUS_KAT[o.kat])||((o.kat==='Sesong'||o.kat==='Hytta')&&o.int==='uker'&&(o.hver||0)>=13))o.bonus=true})}
function ukeTall(man){
  var key=ukeKey(man), slots=planUke(man), sum=0, gjort=0, per={};
  PERS.forEach(function(p){per[p.id]={plan:0,gjort:0,ant:0,antG:0,bonus:0}});
  /* v1.16: bonus:true = ekstra poeng utenfor ukemålet — teller i «gjort», aldri i «planlagt» eller målet */
  /* v1.62 (Thor 31.10.2026): ukemålet er BARNAS — bare barnas faste oppgaver avgjør målet, så de alltid kan nå det selv om de voksnes vask og dugnader ryker. De voksne vises i tabellen, men teller ikke. */
  slots.forEach(function(s){var pp=s.o.poeng||0,bo=!!s.o.bonus,ba=MAAL_BARN.indexOf(s.person)>=0;if(!bo){if(ba)sum+=pp;per[s.person].plan+=pp;per[s.person].ant++}
    if(erGjort(key,s.key)){if(ba)gjort+=pp;per[s.person].gjort+=pp;if(bo)per[s.person].bonus+=pp;else per[s.person].antG++}});
  var maal=Math.round(sum*(INNST.prosent||75)/100);
  return {key:key,sum:sum,gjort:gjort,maal:maal,per:per};
}

function tegnLag(){
  var man=mandag(NAA), t=ukeTall(man);
  document.getElementById('lag-tall').innerHTML='<span class="num">'+fmt(t.gjort)+'</span> <small>av '+fmt(t.maal)+' poeng · uke '+isoWeek(man).w+'</small>';
  var pct=t.sum?Math.min(100,t.gjort/t.sum*100):0, mk=t.sum?t.maal/t.sum*100:75;
  document.getElementById('lag-fill').style.width=pct+'%';
  document.getElementById('lag-mark').style.left='calc('+mk+'% - 1px)';
  var rest=t.maal-t.gjort;
  document.getElementById('lag-txt').innerHTML=(rest<=0?'<b>Ukemålet er nådd!</b>':'<b>'+fmt(rest)+' poeng igjen</b> til ukemålet')+' <span class="small">· barnas planlagte '+fmt(t.sum)+' poeng — de voksnes vask og dugnad teller ikke</span>';
  var h='<tr><th>Spiller</th><th class="c">Poeng</th><th class="c">Av planlagt</th><th class="c">Oppgaver</th></tr>';
  PERS.forEach(function(p){var x=t.per[p.id];h+='<tr><td>'+ptag(p.id)+'</td><td class="c num"><b>'+x.gjort+'</b>'+(x.bonus?' <span class="small">(+'+x.bonus+' bonus)</span>':'')+'</td><td class="c num">'+x.plan+'</td><td class="c num">'+x.antG+' / '+x.ant+'</td></tr>'});
  document.getElementById('lag-tbl').innerHTML=h;
  tegnTrapp(t);
}
/* Uker der lagmålet er nådd: rekke på rad (inkl. denne uka hvis nådd) og antall av siste 8 */
function ukeStatus(){
  var man=mandag(NAA), rekke=0, naaddNaa=false, brutt=false, liste=[];
  for(var i=0;i<16;i++){var m=addDays(man,-7*i);var key=ukeKey(m);var t=UKER[key]?ukeTall(m):null;var naadd=!!(t&&t.maal>0&&t.gjort>=t.maal)||!!(INNST.godskrevet&&INNST.godskrevet[key]); /* v1.35: godskrevne uker (Thor 18.10: oppstartsukene) teller som nådd */
    liste.push(naadd);
    if(i===0)naaddNaa=naadd;
    if(!brutt){if(naadd)rekke++;else if(i>0)brutt=true;}}
  return {rekke:rekke,naaddNaa:naaddNaa,av:function(n){var c=0;for(var i=0;i<n&&i<liste.length;i++)if(liste[i])c++;return c}};
}
/* v1.63 (Thor 31.10.2026): BELØNNINGSBANKEN. En opptjent belønning står til den er haket av — også over i neste uke.
   Saldoen regnes fra appens første uke. Maks to av samme slag til gode: når en tredje opptjenes i en avsluttet uke,
   faller den eldste bort (lagres i innlost med by:'tak', så saldoen er stabil). Hver hake tar den eldste. */
var BANK_TAK=2, BANK=[];
function naaddUke(m){var key=ukeKey(m);var t=UKER[key]?ukeTall(m):null;return !!(t&&t.maal>0&&t.gjort>=t.maal)||!!(INNST.godskrevet&&INNST.godskrevet[key])}
function belBank(trapp){
  var man=mandag(NAA), uker=[];
  for(var m=mandag(STARTDATO);m<=man;m=addDays(m,7))uker.push({key:ukeKey(m),n:naaddUke(m)});
  var siste=uker.length-1, ut=[], skriv={};
  trapp.forEach(function(r,i){
    var kø=[], rekke=0, sist=-999, inn=[];
    uker.forEach(function(u,j){
      rekke=u.n?rekke+1:0; var tj=false;
      if(r.krav===1&&!r.av) tj=u.n;
      else if(!r.av) tj=u.n&&rekke>=r.krav&&rekke%r.krav===0;
      else {var c=0;for(var w=Math.max(0,j-r.av+1);w<=j;w++)if(uker[w].n)c++; tj=c>=r.krav&&(j-sist)>=r.av;}
      if(!tj)return; sist=j; var id=u.key+'-'+i, il=INNLOST[id];
      if(il){if(il.by!=='tak')inn.push({id:id,key:u.key,ts:il.ts});return}
      kø.push({id:id,key:u.key,j:j});
      while(kø.length>BANK_TAK){ var d=kø.shift(); skriv[d.id]={ts:new Date().toISOString(),by:'tak',tekst:'falt bort — maks '+BANK_TAK+' til gode'}; }
    });
    var vis=kø.slice(-BANK_TAK); inn.sort(function(a,b){return a.ts<b.ts?1:-1});
    ut.push({antall:vis.length,eldste:vis[0]||null,sisteInn:inn[0]||null});
  });
  Object.keys(skriv).forEach(function(id){INNLOST[id]=skriv[id]; if(db){db.child('innlost/'+id).set(skriv[id]).catch(function(){})}});
  return ut;
}
var rullIdx=0, rullTimer=null;
function tegnTrapp(t){
  var trapp=(INNST.trapp&&INNST.trapp.length)?INNST.trapp:SEED_TRAPP, st=ukeStatus(), rest=Math.max(0,t.maal-t.gjort);
  BANK=belBank(trapp);
  var h='<tr><th></th><th>Belønning</th><th class="c">Status</th></tr>';
  var linjer=[];
  trapp.forEach(function(n,i){
    var krav=n.av?n.krav+' av '+n.av+' uker':(n.krav===1?'lagmålet én uke':n.krav+' uker på rad');
    if(n.krav===1&&!n.av){var st1=ukasStund(ukeKey(mandag(NAA)));if(st1){n=Object.assign({},n,{ikon:st1.ikon,navn:'Ukas familiestund: '+st1.tekst,tekst:(st1.fra==='Bjørn'?'Bjørns forslag for denne uka':'Sesongforslag — Bjørn bytter det ut søndag')+'. Passer det ikke, velger dere noe annet — poenget er tid sammen.'})}}
    var har=n.av?st.av(n.av):st.rekke, b=BANK[i], naadd=b.antall>0;
    var nyInn=b.sisteInn&&(Date.now()-new Date(b.sisteInn.ts).getTime())<3*864e5;
    var status=naadd?'<span class="naadd">🎁 '+b.antall+' til gode</span><br><button class="edit inl" data-a="gjort" data-k="'+b.eldste.key+'" data-i="'+i+'" data-t="'+esc(n.navn)+'">Vi gjorde det!</button>':(function(){ if(n.av) return '<span class="num">'+har+' av '+n.av+' uker</span>'; if(n.krav===1) return '<span class="small">ikke nådd ennå denne uka</span>'; var neste=(Math.floor(st.rekke/n.krav)+1)*n.krav; return '<span class="num">'+st.rekke+' på rad · neste ved '+neste+'</span>' })();
    if(nyInn) status+='<br><span class="small">🎉 sist gjort '+datoNorsk(new Date(b.sisteInn.ts))+'</span> <button class="edit inl" data-a="angre" data-k="'+b.sisteInn.key+'" data-i="'+i+'">angre</button>';
    h+='<tr><td class="ikon">'+n.ikon+'</td><td class="navn">'+esc(n.navn)+' <span class="pill grey">'+krav+'</span><small>'+esc(n.tekst)+'</small></td><td class="c">'+status+'</td></tr>';
    var linje=naadd?(b.antall>1?b.antall+' til gode — ':'Opptjent — ')+n.navn.toLowerCase()+' står for tur!':(st.naaddNaa?'Denne uka er i boks. '+(n.krav-har)+' uke'+(n.krav-har===1?'':'r')+' til '+n.navn.toLowerCase():rest+' poeng igjen denne uka'+(n.krav>1?' · '+(n.krav-har)+' uke'+(n.krav-har===1?'':'r')+' til '+n.navn.toLowerCase():' → '+n.navn.toLowerCase()));
    linjer.push('<span class="ik">'+n.ikon+'</span><span>'+esc(n.navn)+'<small>'+esc(linje)+'</small></span>');
  });
  document.getElementById('trapp-tbl').innerHTML=h;
  document.querySelectorAll('#trapp-tbl .inl').forEach(function(b){b.onclick=function(){if(b.dataset.a==='gjort')innlos(b.dataset.k,+b.dataset.i,b.dataset.t,valgt);else angreInnlos(b.dataset.k,+b.dataset.i)}});
  RULL=linjer; visRull();
  if(!rullTimer){var rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;rullTimer=setInterval(function(){rullIdx++;visRull()},rm?12000:4500)}
}
var RULL=[];function visRull(){if(!RULL.length)return;document.getElementById('lag-rull').innerHTML=RULL[rullIdx%RULL.length]}

function tegnUke(){
  var man=visUke, key=ukeKey(man), w=isoWeek(man), idx=ukeIndex(man);
  document.getElementById('uke-tittel').textContent='Uke '+w.w+' · '+datoNorsk(man)+'–'+datoNorsk(addDays(man,6))+' '+w.y;
  var erNaa=key===ukeKey(NAA), dIdx=(NAA.getDay()+6)%7;
  document.getElementById('uke-sub').textContent=(valgt?PMAP[valgt].navn+'s':'Hele lagets')+' plan. Torsdag er ryddedagen'+(key==='2026-W37'?' — denne uka ble den flyttet til lørdag.':'.');
  var slots=planUke(man).filter(function(s){return !valgt||s.person===valgt});
  var rader={}; var orden=[];
  slots.forEach(function(s){var rk=s.o.id+(valgt?'':'|'+s.person);if(!rader[rk]){rader[rk]={o:s.o,person:s.person,dager:{}};orden.push(rk)}rader[rk].dager[s.dag]=s});
  orden.sort(function(a,b){var A=rader[a],B=rader[b];var ga=GRUPPER.indexOf(A.o.kat),gb=GRUPPER.indexOf(B.o.kat);if(ga!==gb)return ga-gb;if(A.person!==B.person)return PERS.findIndex(function(p){return p.id===A.person})-PERS.findIndex(function(p){return p.id===B.person});return 0});
  var h='<tr><th>Oppgave</th>';DAGK.forEach(function(d,i){h+='<th class="c'+(erNaa&&i===dIdx?' today':'')+'">'+d+'<br><span class="small num">'+datoNorsk(addDays(man,i))+'</span></th>'});h+='<th class="c">P</th></tr>';
  if(!orden.length) h+='<tr><td colspan="9" class="tom">Ingen oppgaver denne uka.</td></tr>';
  orden.forEach(function(rk){var r=rader[rk];
    var kanRed=erVoksen()&&!r.o.tur, inn=r.o.ikon+' <span class="uke-navn">'+esc(r.o.navn)+'</span>'+mdTag(r.o,addDays(man,r.o.dag===undefined?3:r.o.dag))+(valgt?'':'<small>'+ptag(r.person)+'</small>');
    h+='<tr><td class="navn">'+(kanRed?'<button type="button" class="uke-red" data-id="'+esc(r.o.id)+'" title="Endre oppgaven">'+inn+'</button>':inn)+'</td>';
    for(var d=0;d<7;d++){var s=r.dager[d];
      if(!s){h+='<td class="c"><span class="cell na"></span></td>';continue}
      var done=erGjort(key,s.key);
      h+='<td class="c'+(erNaa&&d===dIdx?' today':'')+'"><button class="cell'+(done?' done':'')+'" data-k="'+esc(key)+'" data-s="'+esc(s.key)+'" data-p="'+esc(s.person)+'" aria-label="'+esc(r.o.navn+' '+DAGER[d])+'" aria-pressed="'+done+'">'+(done?'✓':'')+'</button></td>';
    }
    h+='<td class="c num">'+r.o.poeng+(r.o.bonus?' 🎁':'')+'</td></tr>';
  });
  var t=document.getElementById('uke-tbl');t.innerHTML=h;
  t.querySelectorAll('.cell').forEach(function(b){b.onclick=function(){haptikk();toggle(b.dataset.k,b.dataset.s,b.dataset.p)}});
  t.querySelectorAll('.uke-red').forEach(function(b){b.onclick=function(){fyllSkjema(b.dataset.id)}}); /* v1.22: endre rett fra Uka */
}

function tegnSlik(){
  var sec=document.getElementById('slik'); if(!sec) return;
  var voksen=!valgt||valgt==='thor'||valgt==='anniken'; sec.hidden=!voksen; if(!voksen) return;
  var man=mandag(NAA), per={}, ikke={}, uts=0, flyt=0, naadd=0, uker=0, dIdx=(NAA.getDay()+6)%7;
  PERS.forEach(function(p){per[p.id]={g:0,p:0}});
  for(var i=0;i<4;i++){var m=addDays(man,-7*i), k=ukeKey(m); if(!UKER[k]&&i>0) continue; uker++;
    var t=ukeTall(m); if(t.maal>0&&t.gjort>=t.maal) naadd++;
    PERS.forEach(function(p){per[p.id].g+=t.per[p.id].gjort;per[p.id].p+=t.per[p.id].plan});
    planUke(m).forEach(function(s){if(i===0&&s.dag>=dIdx) return; if(!erGjort(k,s.key)){ikke[s.o.navn]=(ikke[s.o.navn]||0)+1}});
    var u=UKER[k]||{}; uts+=Object.keys(u.utsett||{}).length; flyt+=Object.keys(u.flytt||{}).length+Object.keys(u.bytt||{}).length;
  }
  var h='<tr><th>Spiller</th><th class="c">Gjort av planlagt</th><th class="c">Andel</th></tr>';
  PERS.forEach(function(p){var x=per[p.id];h+='<tr><td>'+ptag(p.id)+'</td><td class="c num">'+x.g+' / '+x.p+'</td><td class="c num"><b>'+(x.p?Math.round(x.g/x.p*100):0)+' %</b></td></tr>'});
  var topp=Object.keys(ikke).sort(function(a,b){return ikke[b]-ikke[a]}).slice(0,3);
  h+='<tr><td>Oftest ikke gjort</td><td colspan="2">'+(topp.length?topp.map(function(n){return esc(n)+' ('+ikke[n]+')'}).join(' · '):'—')+'</td></tr>';
  h+='<tr><td>Flyttet/byttet · utsatt</td><td colspan="2" class="num">'+flyt+' · '+uts+'</td></tr>';
  h+='<tr><td>Ukemål nådd</td><td colspan="2" class="num">'+naadd+' av '+uker+' uker</td></tr>';
  OPPG.filter(function(o){return o.veksle&&o.aktiv!==false}).forEach(function(o){var t=TILSTAND[o.id];h+='<tr><td>'+esc(o.navn)+'</td><td colspan="2">'+(t&&t.dato?'sist '+(t.sist==='grov'?'GROV':'lett')+' '+datoNorsk(new Date(t.dato+'T00:00:00'))+' → neste: '+(modus(o,NAA)==='grov'?'GROV':'lett'):'ikke vasket ennå → GROV')+'</td></tr>'});
  document.getElementById('slik-tbl').innerHTML=h;
  var aP=0,aG=0;PERS.forEach(function(p){aG+=per[p.id].g;aP+=per[p.id].p}); var andel=aP?Math.round(aG/aP*100):0;
  document.getElementById('slik-txt').textContent=andel>=75?'Laget ligger over ukemålet. Vurder om noe kan gjøres sjeldnere — Ukesjekken foreslår det på søndag.':andel>=55?'Laget ligger under ukemålet, men ikke langt. Se hva som oftest ikke blir gjort: er det for mye, feil dag, eller glemte haker?':'Under 55 % over fire uker betyr at planen er for stor for uka deres. Ukesjekken bør fjerne eller flytte — ikke dere jobbe mer.';
}
function tegnHist(){
  var h='<tr><th>Uke</th><th class="c">Poeng</th><th class="c">Mål</th><th class="c">Nådd</th><th>Stund</th>'+PERS.map(function(p){return '<th class="c">'+esc(p.kort)+'</th>'}).join('')+'</tr>';
  var man=mandag(NAA), n=0;
  for(var i=0;i<8;i++){var m=addDays(man,-7*i);var key=ukeKey(m);if(i>0&&!UKER[key])continue;var t=ukeTall(m);
    h+='<tr'+(i===0?' class="today"':'')+'><td class="num">Uke '+isoWeek(m).w+' <span class="small">'+datoNorsk(m)+'</span></td><td class="c num"><b>'+t.gjort+'</b></td><td class="c num">'+t.maal+'</td><td class="c">'+(t.gjort>=t.maal&&t.maal>0?'✅':(i===0?'…':'—'))+'</td><td class="small">'+(function(){var a=[];for(var j=0;j<5;j++){var x=INNLOST[key+'-'+j];if(x)a.push('🎉 '+esc(x.tekst||''))}return a.join('<br>')||'—'})()+'</td>'+PERS.map(function(p){return '<td class="c num">'+t.per[p.id].gjort+'</td>'}).join('')+'</tr>';n++}
  h+='<tr><td colspan="10" class="small">E = Erik · V = Vårin · O = Oscar · T = Thor · A = Anniken. Uker uten registreringer vises ikke.</td></tr>';
  document.getElementById('hist-tbl').innerHTML=h;
}
function tegnVedl(){
  var el=document.getElementById('vedl-tbl'); if(!el) return;
  var man=mandag(NAA), h='<tr><th>Uke</th><th>Jobber</th><th class="c">Min</th></tr>', tot=0;
  for(var w=0;w<12;w++){var m=addDays(man,7*w), key=ukeKey(m);
    var sl=planUke(m).filter(function(s){return (s.o.kat==='Vedlikehold'||s.o.kat==='Hytta')&&!erGjort(key,s.key)});
    var seen={}, navn=[], min=0; sl.forEach(function(s){if(seen[s.o.id])return;seen[s.o.id]=1;navn.push(s.o.ikon+' '+esc(s.o.navn)+' <span class="small">'+DAGK[s.dag]+'</span>');min+=s.o.min||0});
    tot+=min;
    h+='<tr'+(w===0?' class="today"':'')+'><td class="num">Uke '+isoWeek(m).w+' <span class="small">'+datoNorsk(m)+'</span></td><td>'+(navn.length?navn.join('<br>'):'<span class="small">—</span>')+'</td><td class="c num">'+(min||'')+'</td></tr>';
  }
  h+='<tr><td colspan="3" class="small">Til sammen '+tot+' min de neste 12 ukene ≈ '+Math.round(tot/12)+' min per uke.</td></tr>';
  /* v1.16: jobber merket 💼 i notatet er kandidater for å sette bort — synlig så beslutningen kan tas, ikke glemmes */
  var sb=OPPG.filter(function(o){return o.aktiv!==false&&o.notat&&o.notat.indexOf('💼')>=0});
  if(sb.length){var sm=0;h+='<tr><td colspan="3"><b>💼 Kandidater for å sette bort</b> <span class="small">— timer per år hjemme mot pris ute. Dere bestemmer; Bjørn fjerner raden når det er avgjort.</span><br>'+sb.map(function(o){var g=o.int==='uker'?Math.round(52/(o.hver||4)):({hverdag:260,daglig:365,annenhver:183,uke:52,'2uke':26,'3uke':17,'4uke':13,kvartal:4,dager:52*((o.dager||[]).length||1)}[o.int]||1);var tm=Math.round((o.min||0)*g/60);sm+=tm;return o.ikon+' '+esc(o.navn)+' <span class="small num">· '+intNavn(o)+' · ≈ '+tm+' t/år</span>'}).join('<br>')+'<br><span class="small num">Til sammen ≈ '+sm+' timer i året.</span></td></tr>'}
  el.innerHTML=h;
}

var INTNAVN={hverdag:'hver hverdag',daglig:'hver dag',annenhver:'annenhver dag',dager:'faste dager',uke:'hver uke',"2uke":'hver 2. uke',"3uke":'hver 3. uke',"4uke":'hver 4. uke',kvartal:'hver 3. mnd',uker:'hver N. uke',dato:'én dato'};
function intNavn(o){if(o.int==='folger')return (o.hverN>2?'hver '+o.hverN+'.':'annenhver')+' søppeltur';if(o.int==='uker'){var n=o.hver||4;return n===52?'hvert år':n===26?'hvert halvår':n===13?'hver 3. mnd':'hver '+n+'. uke'}return INTNAVN[o.int]||o.int}
function nesteGang(o){
  var man=mandag(NAA), dIdx=(NAA.getDay()+6)%7;
  for(var w=0;w<60;w++){var m=addDays(man,7*w);var dg=dagerIUka(o,m);for(var i=0;i<dg.length;i++){if(w===0&&dg[i]<dIdx)continue;return addDays(m,dg[i])}}
  return null;
}
function tegnBank(){
  var h='<tr><th></th><th>Oppgave</th><th>Rytme</th><th>Hvem</th><th class="c">Poeng</th><th class="c">Min</th><th>Neste</th><th></th></tr>';
  var liste=OPPG.filter(function(o){return !o.tur}).sort(function(a,b){var ga=GRUPPER.indexOf(a.kat),gb=GRUPPER.indexOf(b.kat);return ga-gb});
  liste.forEach(function(o){
    var ryt=intNavn(o);
    if(o.int==='dager')ryt=(o.dager||[]).map(function(d){return DAGK[d]}).join('+');
    else if(['uke','2uke','3uke','4uke','kvartal','uker'].indexOf(o.int)>=0)ryt+=' · '+DAGK[o.dag===undefined?3:o.dag]+(o.slakk?' · ±'+o.slakk+' u':'');
    else if(o.int==='dato')ryt=o.dato.split('-').reverse().join('.');
    var hv=o.rull?o.rull.map(ptag).join('')+'<span class="small">bytter</span>':(o.hvem||[]).map(ptag).join('');
    var ng=nesteGang(o);
    h+='<tr style="'+(o.aktiv===false?'opacity:.5':'')+'"><td class="ikon">'+o.ikon+'</td><td class="navn">'+esc(o.navn)+(o.forslag?' <span class="pill grey">forslag</span>':'')+(o.bonus?' <span class="pill gold">bonus</span>':'')+(o.samarbeid?' <span class="pill grey">🤝 samarbeid</span>':'')+(o.aktiv===false?' <span class="pill warn">av</span>':'')+(o.lenke?' <a href="'+o.lenke+'">'+esc(o.lenkenavn)+' →</a>':'')+(o.notat?'<br><span class="small">'+lenkTekst(o.notat)+'</span>':'')+'<small>'+esc(o.kat)+'</small></td><td>'+ryt+'</td><td>'+hv+'</td><td class="c num">'+o.poeng+'</td><td class="c num">'+(o.min||'')+'</td><td class="num">'+(ng?DAGK[(ng.getDay()+6)%7]+' '+datoNorsk(ng):'—')+'</td><td><button class="edit" data-id="'+esc(o.id)+'">endre</button></td></tr>';
  });
  var t=document.getElementById('bank-tbl');t.innerHTML=h;
  t.querySelectorAll('.edit').forEach(function(b){b.onclick=function(){fyllSkjema(b.dataset.id)}});
}

/* ---------- skjema ---------- */
function fyllHvem(){var d=document.getElementById('f-hvem');d.innerHTML=PERS.map(function(p){return '<label style="display:inline-flex;gap:4px;align-items:center;color:var(--ink)"><input type="checkbox" name="hv" value="'+p.id+'"> '+esc(p.navn)+'</label>'}).join('')+'<label style="display:inline-flex;gap:4px;align-items:center;color:var(--ink)"><input type="checkbox" id="f-rull"> bytter annenhver uke</label><label style="display:inline-flex;gap:4px;align-items:center;color:var(--ink)"><input type="checkbox" id="f-aktiv" checked> aktiv</label><label style="display:inline-flex;gap:4px;align-items:center;color:var(--ink)"><input type="checkbox" id="f-bonus"> 🎁 bonus — ekstra poeng utenfor ukemålet</label><label style="display:inline-flex;gap:4px;align-items:center;color:var(--ink)"><input type="checkbox" id="f-samarbeid"> 🤝 samarbeid — følger de voksne, henger aldri hos barna</label>'}
function fyllSkjema(id){
  var o=OPPG.filter(function(x){return x.id===id})[0];if(!o)return;
  document.getElementById('ny-wrap').open=true;
  document.getElementById('f-id').value=o.id;document.getElementById('f-navn').value=o.navn;document.getElementById('f-ikon').value=o.ikon||'';
  document.getElementById('f-kat').value=o.kat;document.getElementById('f-int').value=o.int==='dager'?'hverdag':o.int;
  document.getElementById('f-dag').value=String(o.dag===undefined?3:o.dag);document.getElementById('f-dato').value=o.dato||'';
  document.getElementById('f-poeng').value=o.poeng;document.getElementById('f-min').value=o.min||'';
  document.getElementById('f-hver').value=o.hver||'';document.getElementById('f-slakk').value=o.slakk||'';document.getElementById('f-notat').value=o.notat||'';
  var hv=o.rull||o.hvem||[];document.querySelectorAll('#f-hvem input[name=hv]').forEach(function(c){c.checked=hv.indexOf(c.value)>=0});
  document.getElementById('f-rull').checked=!!o.rull;document.getElementById('f-aktiv').checked=o.aktiv!==false;document.getElementById('f-bonus').checked=!!o.bonus;var fs=document.getElementById('f-samarbeid');if(fs)fs.checked=!!o.samarbeid;
  gaaTil('ny-wrap');
}
document.getElementById('f-avbryt').onclick=function(){document.getElementById('ny').reset();document.getElementById('f-id').value=''};
document.getElementById('ny').onsubmit=function(e){
  e.preventDefault();
  var hv=[].slice.call(document.querySelectorAll('#f-hvem input[name=hv]:checked')).map(function(c){return c.value});
  if(!hv.length){alert('Velg minst én person.');return}
  var id=document.getElementById('f-id').value||('x-'+Date.now().toString(36));
  var o={id:id,navn:document.getElementById('f-navn').value.trim(),ikon:document.getElementById('f-ikon').value.trim()||'🧺',kat:document.getElementById('f-kat').value,int:document.getElementById('f-int').value,dag:+document.getElementById('f-dag').value,poeng:+(document.getElementById('f-poeng').value.replace(/\s/g,''))||1,min:+(document.getElementById('f-min').value.replace(/\s/g,''))||0,aktiv:document.getElementById('f-aktiv').checked,by:valgt||'familie',ts:new Date().toISOString()};
  if(o.int==='dato'){o.dato=document.getElementById('f-dato').value;if(!o.dato){alert('Velg dato.');return} var gd=OPPG.filter(function(x){return x.id===id})[0]; if(!gd||gd.dato!==o.dato) o.dato=ikkeFortid(o.dato)}
  if(o.int==='uker'){o.hver=+(document.getElementById('f-hver').value.replace(/\s/g,''))||4;o.slakk=+(document.getElementById('f-slakk').value.replace(/\s/g,''))||0;var g0=OPPG.filter(function(x){return x.id===id})[0];if(!(g0&&g0.fra))o.fra=ukeKey(NAA)}
  var nt=document.getElementById('f-notat').value.trim();if(nt)o.notat=nt;
  o.bonus=document.getElementById('f-bonus').checked;
  var fs2=document.getElementById('f-samarbeid'); if(fs2&&fs2.checked) o.samarbeid=true; else delete o.samarbeid;
  if(document.getElementById('f-rull').checked&&hv.length>1){o.rull=hv;o.hvem=[]}else{o.hvem=hv;o.rull=null}
  var gammel=OPPG.filter(function(x){return x.id===id})[0];
  if(gammel){Object.keys(o).forEach(function(k){gammel[k]=o[k]});if(!o.rull)delete gammel.rull;delete gammel.forslag}else OPPG.push(o);
  try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(e){}
  if(db){var dok=JSON.parse(JSON.stringify(o));if(!dok.rull)delete dok.rull;dok.forslag=false;db.child('oppgaver/'+id).set(dok).catch(function(er){status('Kunne ikke lagre oppgaven delt.')})}
  document.getElementById('ny').reset();document.getElementById('f-id').value='';toast('Lagret ✓');tegn();
};
document.getElementById('i-frav-btn').onclick=function(){var p=document.getElementById('i-frav-p').value,t=(document.getElementById('i-frav-t').value||'').trim()||'Borte';settFravaer(p,NAA,{navn:t,kilde:'manuell',linjer:[],ts:new Date().toISOString()});toast(PMAP[p].navn+' er borte i dag')};
document.getElementById('innst').onsubmit=function(e){
  e.preventDefault();
  INNST.prosent=+(document.getElementById('i-prosent').value.replace(/\s/g,''))||75;
  var trapp=JSON.parse(JSON.stringify((INNST.trapp&&INNST.trapp.length)?INNST.trapp:SEED_TRAPP));
  for(var i=0;i<5;i++){var v=(document.getElementById('i-t'+i).value||'').trim();if(v&&trapp[i]){var d=v.split(':');if(d.length>1){trapp[i].navn=d[0].trim();trapp[i].tekst=d.slice(1).join(':').trim()}else trapp[i].tekst=v}}
  INNST.trapp=trapp;
  INNST.ntfy={};['thor','anniken','erik','vaarin'].forEach(function(p){INNST.ntfy[p]=(document.getElementById('i-ntfy-'+p).value||'').trim()});
  try{localStorage.setItem('ft-innst',JSON.stringify(INNST))}catch(e){}
  if(db){db.child('innstillinger').update({id:'main',/* v1.57: update, ikke set — set slettet nøkler appen ikke kjenner (hyttesjekk, backupDag …) */prosent:INNST.prosent,plan:INNST.plan||null,trapp:INNST.trapp,ferie:INNST.ferie||null,ntfy:INNST.ntfy||null,varsler:INNST.varsler||null,godskrevet:INNST.godskrevet||null,by:valgt||'familie',ts:new Date().toISOString()}).catch(function(er){status('Kunne ikke lagre innstillinger delt.')})}
  toast('Lagret ✓');tegn();
};
function fyllInnst(){var tr=(INNST.trapp&&INNST.trapp.length)?INNST.trapp:SEED_TRAPP;for(var i=0;i<5;i++){var el=document.getElementById('i-t'+i);if(el&&tr[i]&&document.activeElement!==el)el.value=tr[i].navn+': '+tr[i].tekst}
  document.getElementById('i-prosent').value=INNST.prosent||75;
  var n=lesNtfy(INNST.ntfy)||{};['thor','anniken','erik','vaarin'].forEach(function(p){var ni=document.getElementById('i-ntfy-'+p);if(ni&&document.activeElement!==ni)ni.value=n[p]||''});
  var vl=document.getElementById('i-varsler');if(vl){var liste=INNST.varsler?(Array.isArray(INNST.varsler)?INNST.varsler:Object.keys(INNST.varsler).map(function(k){return INNST.varsler[k]})):[];
    vl.innerHTML=liste.length?'<b>Faste varsler</b> (Bjørn endrer dem i søndagssjekken): '+liste.filter(function(v){return v&&v.aktiv!==false}).map(function(v){return esc(v.navn||v.id)+' · '+(v.dager||[]).map(function(d){return DAGK[d]}).join('/')+' '+esc(v.tid||'')+' → '+(v.til||['thor','anniken']).map(function(p){return PMAP[p]?PMAP[p].kort:p}).join('+')}).join(' · '):'Ingen faste varsler ennå.'}}
document.querySelectorAll('[data-ntfytest]').forEach(function(b){b.onclick=function(){var p=b.dataset.ntfytest,t=(document.getElementById('i-ntfy-'+p).value||'').trim();if(!t){toast('Skriv inn et emne først');return}ntfyPost(t,'Test','Varsler virker ✓ — '+(PMAP[p]?PMAP[p].navn:p),'bell',null,null,appLenke(p)).then(function(ok){toast(ok?'Sendt — sjekk ntfy-appen':'Fikk ikke sendt (nett?)')})}});

/* ---------- samle ---------- */
function tegnNyRask(){
  var w=document.getElementById('ny-rask-wrap'); if(!w) return;
  var VOKSNE=['thor','anniken'], mer=document.getElementById('mer'), body=document.getElementById('ny-body');
  if(body&&w.parentNode!==body){ body.appendChild(w); var dt=document.getElementById('ny-rask'); if(dt) dt.open=true; } /* v1.31: skjemaet bor i en egen dialog */
  var voks=!!(valgt&&VOKSNE.indexOf(valgt)>=0); w.hidden=!voks;
  if(mer) mer.hidden=!voks;
  ['ny-aapne','sok-btn'].forEach(function(id){var b=document.getElementById(id); if(b) b.hidden=!voks}); /* v1.69: .handl{display:flex} overstyrer [hidden] på raden — skjul knappene selv, barna ser dem ikke */
  try{tegnHandle()}catch(e){} /* v1.61 */
  if(!w.hidden&&window.__nyRaskHvem)window.__nyRaskHvem();
}

/* ---------- v1.68 Pengeplanen (Thor 7.11): pengeplan/<YYYY-MM> (første måned i perioden) =
   {navn,status,potter:{fgo:{ramme,rammeTekst,inn:{id:{x,belop}}},kort:{thor:{mnd},anniken:{mnd},saldo:{thor,anniken,dato}}},
    linjer:{id:{pott:'fgo'|'thor'|'anniken'|'utenfor',mnd,x,belop,tak,notat,betaler,rekke,kilde,brukt:{ts,av,belop},slettet,under:{id:{x,belop,rekke,ok}}}}}
   Appen eier den aktive perioden. Bjørn lager neste periode den 25. og speiler hakene til Pengestrømmene hver kveld. ---------- */
var PENGE={}, PP_MND=['','jan','feb','mar','apr','mai','jun','jul','aug','sep','okt','nov','des'], PP_ARM={}, PP_OPEN={}, PP_NY='';
function ppPid(d){var y=d.getFullYear(),m=d.getMonth()+1,st=m%2?m:m-1;return y+'-'+(st<10?'0':'')+st}
function ppNeste(pid){var y=+pid.slice(0,4),m=+pid.slice(5)+2;if(m>12){m-=12;y++}return y+'-'+(m<10?'0':'')+m}
function ppKr(n){return Math.round(n||0).toLocaleString('nb-NO').replace(/[  ]/g,' ')}
function ppNavn(pid){var m=+pid.slice(5);return PP_MND[m]+'–'+PP_MND[m+1>12?1:m+1]}
function ppLinjer(P){var L=(P&&P.linjer)||{};return Object.keys(L).map(function(k){var x=L[k]||{};x.id=k;return x}).filter(function(x){return x.x&&!x.slettet})}
function ppBelop(x){return x.brukt&&x.brukt.belop!=null?+x.brukt.belop:(+x.belop||0)}
function ppSum(li){var b=0,v=0;li.forEach(function(x){if(x.brukt)b+=ppBelop(x);else v+=(+x.belop||0)});return {b:b,v:v}}
function ppSort(a,b){var ab=a.brukt?1:0,bb=b.brukt?1:0;if(ab!==bb)return ab-bb;if((a.mnd||0)!==(b.mnd||0))return (a.mnd||0)-(b.mnd||0);return (a.rekke||0)-(b.rekke||0)}
function ppBar(segs,tot,etikett){
  var sum=0;segs.forEach(function(g){sum+=g.v>0?g.v:0});var max=Math.max(tot,sum)||1,over=sum>tot;
  return '<div class="pp-bar'+(over?' over':'')+'" role="img" aria-label="'+esc(etikett)+'">'+segs.map(function(g){return g.v>0?'<i class="'+g.c+'" style="width:'+(g.v/max*100).toFixed(2)+'%"></i>':''}).join('')+(over?'<b class="pp-tak" style="left:calc('+(tot/max*100).toFixed(2)+'% - 1px)"></b>':'')+'</div>';
}
function ppLedig(n){return n>=0?'<b class="ok">ledig '+ppKr(n)+'</b>':'<b class="bad">over med '+ppKr(-n)+'</b>'}
function ppRad(pid,x,pers){
  var b=!!x.brukt, under='';
  if(x.under){var U=Object.keys(x.under).map(function(k){var u=x.under[k]||{};u.id=k;return u}).sort(function(a,c){return (a.rekke||0)-(c.rekke||0)});
    var ant=U.filter(function(u){return u.ok}).length, su=U.reduce(function(a,u){return a+(+u.belop||0)},0);
    under='<details class="pp-under" data-ppu="'+x.id+'"'+(PP_OPEN[x.id]?' open':'')+'><summary>'+ant+' av '+U.length+' kjøpt · sum '+ppKr(su)+'</summary><ul>'+
      U.map(function(u){return '<li class="'+(u.ok?'ok':'')+'"><label><input type="checkbox" data-pp="under" data-p="'+pid+'" data-id="'+x.id+'" data-u="'+u.id+'"'+(u.ok?' checked':'')+'> '+esc(u.x)+'</label><span>'+ppKr(u.belop)+'</span></li>'}).join('')+'</ul></details>';}
  var meta=PP_MND[x.mnd]||''; if(x.tak) meta+=' · tak '+ppKr(x.tak); if(x.betaler) meta+=' · '+esc(x.betaler); if(x.notat) meta+=' · '+esc(x.notat); if(b&&x.brukt.av&&PMAP[x.brukt.av]) meta+=' · ✓ '+PMAP[x.brukt.av].navn;
  return '<li class="pp-rad'+(b?' brukt':'')+'"><input type="checkbox" data-pp="hak" data-p="'+pid+'" data-id="'+x.id+'"'+(b?' checked':'')+' aria-label="Kjøpt: '+esc(x.x)+'">'+
    '<span class="pp-tx"><span class="pp-tn">'+(pers?'<i class="pp-dot '+x.pott+'"></i>':'')+esc(x.x)+'</span> <small>'+meta+'</small>'+under+'</span>'+
    '<button type="button" class="pp-bel" data-pp="bel" data-p="'+pid+'" data-id="'+x.id+'" aria-label="Endre beløp">'+ppKr(ppBelop(x))+'</button>'+
    '<button type="button" class="pp-x'+(PP_ARM[x.id]?' arm':'')+'" data-pp="slett" data-p="'+pid+'" data-id="'+x.id+'" aria-label="Fjern linja">'+(PP_ARM[x.id]?'Fjern':'×')+'</button></li>';
}
function tegnPenger(){
  var sek=document.getElementById('penger'); if(!sek) return;
  var voks=!!(valgt&&(valgt==='thor'||valgt==='anniken')); sek.hidden=!voks; if(!voks) return;
  var pk=document.getElementById('pakk'); if(pk&&sek.nextElementSibling!==pk) pk.insertAdjacentElement('beforebegin',sek);
  var pid=ppPid(new Date()), P=PENGE[pid], per=document.getElementById('pp-per'), sum=document.getElementById('pp-sum'), w=document.getElementById('pp-body');
  per.textContent='· '+ppNavn(pid);
  if(!P){ sum.textContent='Ingen plan for perioden ennå'; w.innerHTML='<p class="small">Bjørn lager planen for neste periode den 25. i måneden før.</p>'; return }
  var L=ppLinjer(P), F=L.filter(function(x){return x.pott==='fgo'}).sort(ppSort), K=L.filter(function(x){return x.pott==='thor'||x.pott==='anniken'}), U=L.filter(function(x){return x.pott==='utenfor'}).sort(ppSort);
  var PO=P.potter||{}, fp=PO.fgo||{}, fr=+fp.ramme||0, fs=ppSum(F), fl=fr-fs.b-fs.v;
  var kp=PO.kort||{}, tT=(+((kp.thor||{}).mnd)||0)*2, tA=(+((kp.anniken||{}).mnd)||0)*2;
  var KT=K.filter(function(x){return x.pott==='thor'}), KA=K.filter(function(x){return x.pott==='anniken'}), sT=ppSum(KT), sA=ppSum(KA);
  var kl=tT+tA-sT.b-sT.v-sA.b-sA.v;
  sum.innerHTML='🎁 FGO '+(fl>=0?'<span class="ok">'+ppKr(fl)+' ledig</span>':'<span class="bad">'+ppKr(-fl)+' over</span>')+' · 💳 kortene '+(kl>=0?'<span class="ok">'+ppKr(kl)+' ledig</span>':'<span class="bad">'+ppKr(-kl)+' over</span>');
  var h='<p class="sub" style="margin-top:4px">Vedtatt plan for '+ppNavn(pid)+'. Hak av når noe er kjøpt, så fyller søylen seg. Trykk på beløpet for å rette det. Det FGO ikke bruker, blir stående til neste år.</p>';
  h+='<div class="pp-leg"><span><i class="b"></i>brukt</span><span><i class="v"></i>vedtatt, ikke kjøpt</span><span><i></i>ledig</span></div>';
  /* FGO */
  var inn=fp.inn?Object.keys(fp.inn).map(function(k){return fp.inn[k]}):[], innS=inn.reduce(function(a,x){return a+(+x.belop||0)},0);
  h+='<div class="pp-pott"><div class="pp-ph"><b>🎁 FGO · ferie, gaver og gøy</b><span>ramme '+ppKr(fr)+(fp.rammeTekst?' · '+esc(fp.rammeTekst):'')+'</span></div>'+
     ppBar([{v:fs.b,c:'b fgo'},{v:fs.v,c:'v fgo'}],fr,'FGO: brukt '+ppKr(fs.b)+', vedtatt '+ppKr(fs.v)+' av '+ppKr(fr))+
     '<div class="pp-tall">Brukt <b>'+ppKr(fs.b)+'</b> · vedtatt <b>'+ppKr(fs.v)+'</b> · '+ppLedig(fl)+' av '+ppKr(fr)+'</div>'+
     (inn.length?'<div class="pp-inn">Inn i perioden <b>'+ppKr(innS)+'</b> ('+inn.map(function(x){return esc(x.x)+' '+ppKr(x.belop)}).join(' · ')+') − ramme '+ppKr(fr)+' = <b>ca. '+ppKr(innS-fr)+'</b> + det som står på kontoen spares til neste år.</div>':'')+
     '<ul class="pp-li">'+F.map(function(x){return ppRad(pid,x,false)}).join('')+'</ul></div>';
  /* Brukskortene */
  h+='<div class="pp-pott"><div class="pp-ph"><b>💳 Brukskortene · sammen</b><span>Thor '+ppKr(tT/2)+' + Anniken '+ppKr(tA/2)+' i måneden</span></div>'+
     ppBar([{v:sT.b,c:'b thor'},{v:sT.v,c:'v thor'},{v:sA.b,c:'b anniken'},{v:sA.v,c:'v anniken'}],tT+tA,'Brukskortene: brukt '+ppKr(sT.b+sA.b)+', vedtatt '+ppKr(sT.v+sA.v)+' av '+ppKr(tT+tA))+
     '<div class="pp-tall">Brukt <b>'+ppKr(sT.b+sA.b)+'</b> · vedtatt <b>'+ppKr(sT.v+sA.v)+'</b> · '+ppLedig(kl)+' av '+ppKr(tT+tA)+'</div>'+
     '<div class="pp-pers"><div><b><i class="pp-dot thor"></i>Thor</b>brukt '+ppKr(sT.b)+' · vedtatt '+ppKr(sT.v)+'<br>'+ppLedig(tT-sT.b-sT.v)+' av '+ppKr(tT)+'</div>'+
     '<div><b><i class="pp-dot anniken"></i>Anniken · familiekortet</b>brukt '+ppKr(sA.b)+' · vedtatt '+ppKr(sA.v)+'<br>'+ppLedig(tA-sA.b-sA.v)+' av '+ppKr(tA)+'</div></div>'+
     '<ul class="pp-li">'+K.sort(function(a,b){return a.pott===b.pott?ppSort(a,b):(a.pott==='thor'?-1:1)}).map(function(x){return ppRad(pid,x,true)}).join('')+'</ul>';
  var sd=kp.saldo||{};
  h+='<details class="pp-saldo"'+(PP_OPEN._saldo?' open':'')+' data-ppu="_saldo"><summary>Saldo på kortene nå (valgfritt)'+(sd.dato?' · sist '+esc(sd.dato):'')+'</summary>'+
     '<label>Thor <input type="number" inputmode="numeric" data-pp="saldo" data-p="'+pid+'" data-hvem="thor" value="'+(sd.thor!=null?sd.thor:'')+'"></label>'+
     '<label>Anniken <input type="number" inputmode="numeric" data-pp="saldo" data-p="'+pid+'" data-hvem="anniken" value="'+(sd.anniken!=null?sd.anniken:'')+'"></label>'+
     ((sd.thor!=null||sd.anniken!=null)?'<div>Gjenstår vedtatt, ikke kjøpt: Thor '+ppKr(sT.v)+(sd.thor!=null?' (saldo '+ppKr(sd.thor)+')':'')+' · Anniken '+ppKr(sA.v)+(sd.anniken!=null?' (saldo '+ppKr(sd.anniken)+')':'')+'</div>':'')+'</details></div>';
  /* Utenfor */
  if(U.length) h+='<div class="pp-pott"><div class="pp-ph"><b>🧾 Betales utenfor FGO og kortene</b><span>telles ikke i søylene</span></div><ul class="pp-li">'+U.map(function(x){return ppRad(pid,x,false)}).join('')+'</ul></div>';
  /* Ny linje */
  var m0=+pid.slice(5);
  h+='<form class="pp-ny" data-pp="ny" data-p="'+pid+'" autocomplete="off"><input name="x" placeholder="Ny linje — hva? (f.eks. Skøyter Vårin)" maxlength="60" required>'+
     '<input name="belop" type="number" inputmode="numeric" placeholder="kr" required min="0">'+
     '<select name="pott"><option value="fgo">🎁 FGO</option><option value="anniken">💳 Anniken</option><option value="thor">💳 Thor</option><option value="utenfor">🧾 Utenfor</option></select>'+
     '<select name="mnd"><option value="'+m0+'">'+PP_MND[m0]+'</option><option value="'+(m0+1)+'">'+PP_MND[m0+1]+'</option></select>'+
     '<button type="submit" id="pp-nyknapp">Legg til</button><span class="pp-varsel" id="pp-varsel" hidden></span></form>';
  /* Neste periode */
  var nid=ppNeste(pid), N=PENGE[nid];
  if(N){ var NL=ppLinjer(N).sort(ppSort), ikon={fgo:'🎁',thor:'💳 Thor',anniken:'💳 Anniken',utenfor:'🧾'};
    h+='<div class="pp-pott"><div class="pp-ph"><b>→ Neste: '+ppNavn(nid)+'</b><span>'+(N.status==='utkast'?'utkast · dere retter det når perioden starter':'klar')+'</span></div><div class="pp-neste"><ul>'+
      NL.map(function(x){return '<li>'+PP_MND[x.mnd]+' · '+esc(x.x)+' · <b>'+ppKr(x.belop)+'</b> <small>'+(ikon[x.pott]||'')+'</small></li>'}).join('')+'</ul></div></div>'; }
  w.innerHTML=h;
  w.querySelectorAll('details[data-ppu]').forEach(function(d){d.addEventListener('toggle',function(){PP_OPEN[d.getAttribute('data-ppu')]=d.open})});
}
function ppRef(p,id){return db.child('pengeplan/'+p+'/linjer/'+id)}
document.addEventListener('change',function(e){
  var t=e.target; if(!t||!t.getAttribute) return; var a=t.getAttribute('data-pp'); if(!a) return;
  if(!db){toast('Trenger delt lagring');return}
  var p=t.getAttribute('data-p'), id=t.getAttribute('data-id'), P=PENGE[p]||{}, x=((P.linjer||{})[id])||{}, naa=new Date().toISOString();
  if(a==='hak'){ if(t.checked){ ppRef(p,id).update({brukt:{ts:naa,av:valgt||'',belop:+x.belop||0}}).then(function(){toast('✓ '+(x.x||'')+' · '+ppKr(x.belop))}).catch(function(){status('Kunne ikke lagre delt.')}) } else ppRef(p,id).child('brukt').set(null).catch(function(){}) }
  else if(a==='under'){ ppRef(p,id).child('under/'+t.getAttribute('data-u')+'/ok').set(t.checked?naa:null).catch(function(){}) }
  else if(a==='belin'){ var n=Math.round(+t.value); if(!(n>=0)){tegnPenger();return} var u=x.brukt?{'brukt/belop':n}:{belop:n}; u.endret=naa; u.endretAv=valgt||''; ppRef(p,id).update(u).catch(function(){}) }
  else if(a==='saldo'){ var v=t.value===''?null:Math.round(+t.value), u2={dato:naa.slice(8,10)+'.'+naa.slice(5,7)}; u2[t.getAttribute('data-hvem')]=v; db.child('pengeplan/'+p+'/potter/kort/saldo').update(u2).catch(function(){}) }
});
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button[data-pp]'); if(!b) return; var a=b.getAttribute('data-pp'), p=b.getAttribute('data-p'), id=b.getAttribute('data-id');
  if(a==='bel'){ var x=((PENGE[p]||{}).linjer||{})[id]||{}; var inp=document.createElement('input'); inp.type='number'; inp.inputMode='numeric'; inp.className='pp-belin'; inp.value=ppBelop(x); inp.setAttribute('data-pp','belin'); inp.setAttribute('data-p',p); inp.setAttribute('data-id',id); inp.setAttribute('aria-label','Nytt beløp');
    inp.addEventListener('keydown',function(k){if(k.key==='Enter')inp.blur()}); inp.addEventListener('blur',function(){setTimeout(tegnPenger,300)}); b.replaceWith(inp); inp.focus(); inp.select(); }
  else if(a==='slett'){ if(!db) return; if(!PP_ARM[id]){PP_ARM={};PP_ARM[id]=1;tegnPenger();setTimeout(function(){if(PP_ARM[id]){delete PP_ARM[id];tegnPenger()}},4000);return}
    delete PP_ARM[id]; ppRef(p,id).update({slettet:new Date().toISOString(),slettetAv:valgt||''}).then(function(){toast('Linja er fjernet fra perioden')}).catch(function(){}) }
});
document.addEventListener('submit',function(e){
  var f=e.target; if(!f||f.getAttribute('data-pp')!=='ny') return; e.preventDefault(); if(!db){toast('Trenger delt lagring');return}
  var p=f.getAttribute('data-p'), P=PENGE[p]||{}, x=f.x.value.trim(), bel=Math.round(+f.belop.value), pott=f.pott.value, mnd=+f.mnd.value; if(!x||!(bel>=0)) return;
  var vs=document.getElementById('pp-varsel'), kn=document.getElementById('pp-nyknapp');
  if(pott==='fgo'){ var fr=+(((P.potter||{}).fgo||{}).ramme)||0, s=ppSum(ppLinjer(P).filter(function(y){return y.pott==='fgo'})), over=s.b+s.v+bel-fr, sig=x+'|'+bel;
    if(over>0&&PP_NY!==sig){ PP_NY=sig; vs.hidden=false; vs.textContent='Dette sprenger FGO-rammen med '+ppKr(over)+' — de tas fra det som skulle spares til neste år.'; kn.textContent='Legg til likevel'; kn.className='varsle'; return } }
  PP_NY=''; var id='n'+Date.now().toString(36);
  db.child('pengeplan/'+p+'/linjer/'+id).set({x:x,belop:bel,pott:pott,mnd:mnd,rekke:99,av:valgt||'',ts:new Date().toISOString()}).then(function(){toast('Lagt til: '+x)}).catch(function(){status('Kunne ikke lagre delt.')});
});

function tegnMidlenke(){var a=document.getElementById('midlenke');if(!a)return;var l=INNST.middagLenke;if(l&&/^https:\/\//.test(l)){a.href=l;a.hidden=false}else a.hidden=true}
/* v1.104.0 (Thor 18.12.2026): widget «Dagens fokus» på hjemskjermen. Tavla regner ut dagens og morgendagens liste for den som har lese-id
   (innstillinger/push/les/<person>) og sender den til varseltjenesten med personens kanal. Widgeten leser den med lese-id-en — familiekoden forlater aldri appen. */
var FOKUS_T=null;
/* v1.123.0 (Thor 22.12.2026): widgeten viser også dagens hendelser og belastningen. kalender/ skrives av Claude (leser familiekalenderen) hver morgen:
   {ts, dager:{'ÅÅÅÅ-MM-DD':[{t,s,n}]}} — t = start, s = slutt, tom t = hele dagen. Er personen på tur, tas dagsprogrammet (fravaer/<dato>/<person>/linjer) med. */
var KALENDER={};
/* v1.123.1 (Thor 22.12.2026): dagens middag fra Kjøkken står på kalendersiden når dagen har under to kalenderhendelser. Menyen er stor (ca. 220 kB),
   så den hentes bare når Kjøkken er oppdatert, og bare navn og spisetid tas vare på. */
var MIDDAG={ts:'',d:{}}; try{MIDDAG=JSON.parse(localStorage.getItem('ft-middag')||'null')||MIDDAG}catch(e){}
function middagLes(meny){ var ut={}; Object.keys(meny||{}).forEach(function(k){ try{ var u=JSON.parse(meny[k].j); (u.dager||[]).forEach(function(x){ if(!x||!x.dt||!x.navn) return;
  var m=String(x.start||'').match(/mat (\d{1,2}:\d{2})/g)||String(x.start||'').match(/kl\. (\d{1,2}:\d{2})/g), t=m?m[m.length-1].replace(/^\D+/,''):''; ut[x.dt]={n:String(x.navn).slice(0,60),t:t}; }) }catch(e){} }); return ut }
function middagSync(ts){ if(!db||!ts||MIDDAG.ts===ts) return; db.child('kjokken/meny').once('value').then(function(s){ var d=middagLes(s.val()); if(!Object.keys(d).length) return; MIDDAG={ts:ts,d:d}; try{localStorage.setItem('ft-middag',JSON.stringify(MIDDAG))}catch(e){} fokusSync() }).catch(function(){}) }
function fokusKal(p,dag){ var yd=ymd(dag), ut=[], sett={};
  function legg(t,s,n,m){ n=String(n||'').trim().slice(0,80); var k=n.toLowerCase(); if(!n||sett[k]) return; sett[k]=1; ut.push({t:/^\d{1,2}:\d{2}$/.test(t||'')?t:'',s:/^\d{1,2}:\d{2}$/.test(s||'')?s:'',n:n,m:m?1:undefined}); }
  var K=(KALENDER&&KALENDER.dager)||{}; Object.keys(K[yd]||{}).forEach(function(i){var h=K[yd][i]; if(h) legg(h.t,h.s,h.n)}); var antKal=ut.length;
  var f=FRAVAER&&FRAVAER[yd]&&FRAVAER[yd][p]; if(f){ var L=f.linjer||[]; Object.keys(L).forEach(function(i){ if(L[i]) legg(L[i].t,'',L[i].x) }); if(!ut.length&&f.navn) legg('','',f.navn); }
  var M=MIDDAG.d[yd]; if(M&&antKal<2&&!ut.some(function(x){return M.t?x.t===M.t:/spis|middag|\bmat\b|invitert/i.test(x.n)})) legg(M.t,'',M.n,1);
  ut.sort(function(a,b){ var x=a.t?('0'+a.t).slice(-5):a.m?'16:30':'', y=b.t?('0'+b.t).slice(-5):b.m?'16:30':''; return x<y?-1:x>y?1:0 });
  return ut.slice(0,12) }
function fokusRader(p,dag,medHenger){var man=mandag(dag),key=ukeKey(man),di=(dag.getDay()+6)%7,yd=ymd(dag),ut=[],gjort=0;
  planUke(man).forEach(function(s){ if(s.dag!==di||s.person!==p||!s.o) return; if(s.o.bonus) return;
    if(erGjort(key,s.key)){gjort++;return} if(medHenger&&pkOppgIKort(s.o.id)) return;
    var t=(s.o.minn&&s.o.minn.tid&&minnPaa(s.o,yd))?String(s.o.minn.tid):'';
    ut.push({n:String(s.o.navn||'').slice(0,80),t:t,i:String(s.o.ikon||'').slice(0,4),g:gruppeFor(s.o),m:+s.o.min||0}); });
  if(medHenger&&!fravFor(yd,p)){ /* v1.123.1: samme regel som tavla — på en fraværsdag vises ikke det som henger */ var v0=valgt; try{ valgt=p; forfalte().forEach(function(s){ if(pkOppgIKort(s.o.id)) return; ut.push({n:String(s.o.navn||'').slice(0,80),t:'',i:String(s.o.ikon||'').slice(0,4),g:'Henger',m:+s.o.min||0,h:1}) }) }catch(e){} finally{ valgt=v0 } }
  var rek=['Morgen','Dagen','Huskelapper','Etter skolen','Trening','Måltider','Rydding','Vask','Grovvask','Vedlikehold','Hytta','Sesong','Sikkerhet','Fritid','Kveld','Henger'];
  ut.sort(function(a,b){ if(a.t&&b.t) return a.t<b.t?-1:a.t>b.t?1:0; if(a.t!==b.t) return a.t?-1:1; return rek.indexOf(a.g)-rek.indexOf(b.g) });
  var Z={g:90,o:150}, last=0; try{ last=dagLast(p,yd); Z=soner(yd) }catch(e){}
  return {dato:yd,gjort:gjort,rader:ut.slice(0,30),last:last,gronn:Z.g,oransje:Z.o} }
/* v1.123.2 (Thor 22.12.2026): widgeten sto stille fordi sendingen ventet 3 s og døde når appen ble lukket før det. Nå 0,8 s, og en ventende
   sending går ut med en gang appen legges bort (keepalive fullfører den i bakgrunnen). */
function fokusSync(){ clearTimeout(FOKUS_T); FOKUS_T=setTimeout(fokusSend,800); }
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden'&&FOKUS_T){ clearTimeout(FOKUS_T); fokusSend() } });
function fokusSend(){ FOKUS_T=null; try{
  var x=INNST&&INNST.push; if(!x||!x.url||!x.les||!UKER_LASTET||!OPPG_LASTET||!window.fetch) return; var n=lesNtfy(INNST.ntfy)||{};
  Object.keys(x.les).forEach(function(p){ var les=x.les[p]; if(!les||!n[p]) return; var i=new Date();
    var data={person:(PMAP[p]&&PMAP[p].navn)||p,laget:Date.now(),dager:[fokusRader(p,new Date(i.getFullYear(),i.getMonth(),i.getDate()),true),fokusRader(p,addDays(new Date(i.getFullYear(),i.getMonth(),i.getDate()),1),false)],kal:[]};
    for(var q=0;q<8;q++){ var dg=addDays(new Date(i.getFullYear(),i.getMonth(),i.getDate()),q), hl=fokusKal(p,dg); if(hl.length) data.kal.push({dato:ymd(dg),h:hl}); }
    var sig=JSON.stringify([data.dager,data.kal]), lk='ft-fokus-'+p, gml=null; try{gml=JSON.parse(localStorage.getItem(lk)||'null')}catch(e){}
    if(gml&&gml.sig===sig&&Date.now()-gml.t<30*60000) return;
    fetch(String(x.url).replace(/\/$/,'')+'/k/'+encodeURIComponent(n[p])+'/fokus',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({les:les,data:data})})
      .then(function(r){ if(r.ok) try{localStorage.setItem(lk,JSON.stringify({sig:sig,t:Date.now()}))}catch(e){} }).catch(function(){});
  }); }catch(e){} }
/* v1.107.0 (Thor 18.12.2026): appen hang ved åpning — hver databaselytter (10+) tegnet hele siden på nytt (ca. 0,4 s hver på en mobil).
   Nå samles alle kall i samme øyeblikk til én tegning: dagens liste først (det du skal trykke på), resten av siden når telefonen har ledig tid,
   og Oppgavebanken bare når den er åpen. tegnAlt() tegner alt med en gang der noe trenger det. */
var TEGN_RAF=0, BANK_SKITTEN=false;
function tegnAlt(){tegnMidlenke();tegnHvem();tegnIdag();tegnResten()}
function tegnResten(){tegnLag();tegnUke();tegnSlik();tegnVedl();tegnHist();var bk=document.getElementById('bank');if(bk&&bk.classList.contains('inn')&&!document.getElementById('ny-wrap').open){BANK_SKITTEN=true}else{BANK_SKITTEN=false;tegnBank()}fyllInnst();tegnNyRask();tegnPakk();tegnPenger();tegnAjour();try{fokusSync()}catch(e){}}
function tegn(){ if(Date.now()<HAK_LAAS) return; /* v1.108.3: under hake-animasjonen tegnes ikke lista på nytt — databasen svarer straks på haken og visket ut animasjonen */ if(TEGN_RAF) return; TEGN_RAF=(window.requestAnimationFrame||function(f){return setTimeout(f,16)})(function(){ TEGN_RAF=0; try{tegnMidlenke();tegnHvem();tegnIdag()}catch(e){console.error(e)} tegnSnart(); }); }
document.getElementById('uke-forrige').onclick=function(){visUke=addDays(visUke,-7);tegnUke()};
document.getElementById('uke-neste').onclick=function(){visUke=addDays(visUke,7);tegnUke()};
document.getElementById('uke-naa').onclick=function(){visUke=mandag(NAA);tegnUke()};
function gaaTil(id){var m=document.getElementById(id);if(!m)return;var off=0;document.querySelectorAll('.dale-nav').forEach(function(n){var cs=getComputedStyle(n);if(cs.position==='sticky'||cs.position==='fixed'){var r=n.getBoundingClientRect();if(r.top<=1)off=Math.max(off,r.height)}});var y=m.getBoundingClientRect().top+window.pageYOffset-off-16;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})}
/* ---------- v1.120.0 (Thor 22.12.2026): bilder på oppgaver og huskelapper — ta bilde med kameraet eller velg fra telefonen ----------
   Oppgaven har bare en liste over bilde-id-er (oppgaver/<id>/bilder/<bid>=tid), så lista er like rask som før. Miniatyr og bildetekst ligger i
   bilder/<id>/<bid>, selve bildet i bildefull/<bid> og hentes først når det åpnes. Bildene ligger bare i familiens database, aldri i repoet. */
var BILDE_CACHE={}, BILDE_VENTER={}, NY_BILDER=[], BILDE_N=0;
function bildeAnt(o){return o&&o.bilder?Object.keys(o.bilder).length:0}
function bildeMerke(o){var n=bildeAnt(o);return n?'<span class="bm" aria-label="'+n+(n===1?' bilde':' bilder')+'">📷'+(n>1?' '+n:'')+'</span>':''}
function bildeKrymp(fil){
  return new Promise(function(ok,feil){var u=URL.createObjectURL(fil),im=new Image();im.onload=function(){ok([im,u])};im.onerror=function(){URL.revokeObjectURL(u);feil(new Error('format'))};im.src=u}).then(function(x){
    function lag(maks,kval){var im=x[0],s=Math.min(1,maks/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));
      var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',kval)}
    var r={full:lag(1600,0.8),mini:lag(260,0.7)};URL.revokeObjectURL(x[1]);return r})}
function bildeLagre(id,b){ /* svarer først når databasen har tatt imot bildet */
  if(!db) return Promise.reject(new Error('nett'));
  var bid='b'+Date.now().toString(36)+(BILDE_N++).toString(36)+Math.random().toString(36).slice(2,6), ts=Date.now(), upd={};
  upd['oppgaver/'+id+'/bilder/'+bid]=ts; upd['bilder/'+id+'/'+bid]={mini:b.mini,by:valgt||'familie',ts:ts}; upd['bildefull/'+bid]=b.full;
  BILDE_CACHE[bid]=b.full; return db.update(upd)}
function bildeFiler(liste,hver){ /* ett om gangen, så telefonen ikke går tom for minne */
  return [].slice.call(liste||[]).reduce(function(p,f){return p.then(function(){return bildeKrymp(f).then(hver,function(){toast('Kunne ikke lese bildet')})})},Promise.resolve())}
function bildeKnapper(el,naarValgt){ /* to knapper: på Android gir bildevelgeren ikke kamera, så kameraet har sin egen */
  el.innerHTML='<label class="bk">📷 Ta bilde<input type="file" accept="image/*" capture="environment"></label><label class="bk">🖼️ Velg bilder<input type="file" accept="image/*" multiple></label>';
  el.querySelectorAll('input').forEach(function(i){
    i.addEventListener('click',function(){window.FT_KAMERA=Date.now()}); /* kameraet skjuler appen: ikke last inn ny versjon mens det er åpent */
    i.addEventListener('cancel',function(){window.FT_KAMERA=0});
    i.onchange=function(){var f=[].slice.call(i.files||[]);i.value='';if(!f.length){window.FT_KAMERA=0;return}
      window.FT_KAMERA=Date.now();Promise.resolve(naarValgt(f)).catch(function(){}).then(function(){window.FT_KAMERA=0})}})}
function byggArkBilder(o){
  var el=document.getElementById('ark-bilder'); if(!el) return; var kan=erVoksen()&&!o.tur;
  el.innerHTML='<div class="bl-rad"></div><div class="bl-kn"></div>'; el.hidden=!(kan||bildeAnt(o)); if(el.hidden) return;
  var rad=el.firstChild; tegnArkBilder(o,rad);
  if(kan) bildeKnapper(el.lastChild,function(filer){
    BILDE_VENTER[o.id]=(BILDE_VENTER[o.id]||0)+filer.length; vent();
    function vent(){var r=arkRad(o.id);if(!r)return;r.querySelectorAll('.bl-vent').forEach(function(x){x.remove()});for(var i=0;i<(BILDE_VENTER[o.id]||0);i++){var s=document.createElement('span');s.className='bl-vent';s.textContent='Lagrer …';r.appendChild(s)}}
    return bildeFiler(filer,function(b){return bildeLagre(o.id,b).catch(function(e){toast(e&&e.message==='nett'?'Ingen nettkontakt — prøv igjen':'Bildet ble ikke lagret')})}).then(function(){
      BILDE_VENTER[o.id]=0; var r=arkRad(o.id); if(r) tegnArkBilder(o,r); tegn()})});
}
function arkRad(id){var d=document.getElementById('ark');return d&&d.open&&d.dataset.id===id?d.querySelector('#ark-bilder .bl-rad'):null}
function tegnArkBilder(o,rad){
  if(!bildeAnt(o)||!db){rad.innerHTML=bildeAnt(o)?'<span class="small">Bildene vises når appen har nett.</span>':'';return}
  if(!rad.children.length) rad.innerHTML=Object.keys(o.bilder).map(function(){return '<span class="bl-vent"></span>'}).join('');
  db.child('bilder/'+o.id).once('value').then(function(sn){var v=sn.val()||{}, L=Object.keys(v).sort(function(a,b){return (v[a].ts||0)-(v[b].ts||0)}).map(function(k){return {id:k,mini:v[k].mini,tekst:v[k].tekst||''}});
    rad.innerHTML=L.map(function(b,i){return '<button type="button" class="bl-m" data-i="'+i+'" aria-label="Åpne bilde '+(i+1)+(b.tekst?': '+esc(b.tekst):'')+'"><img alt="" src="'+esc(b.mini)+'"></button>'}).join('');
    rad.querySelectorAll('.bl-m').forEach(function(b){b.onclick=function(e){e.stopPropagation();bildeVis(o,L,+b.dataset.i)}});
  }).catch(function(){rad.innerHTML='<span class="small">Fikk ikke hentet bildene.</span>'})}
function bildeVis(o,L,i){
  var d=document.getElementById('bildedlg'), im=d.querySelector('img'), tx=d.querySelector('.bv-tekst'), fl=d.querySelector('.bv-flate'), sl=d.querySelector('.bv-slett');
  function vis(n){i=(n+L.length)%L.length; var b=L[i]; fl.classList.remove('stor'); fl.scrollTo(0,0); im.src=b.mini; im.alt=b.tekst||'Bilde '+(i+1);
    tx.innerHTML=(L.length>1?'<b>'+(i+1)+' av '+L.length+'</b> ':'')+esc(b.tekst); d.querySelectorAll('.bv-nav').forEach(function(x){x.hidden=L.length<2}); sl.textContent='🗑 Slett'; sl.dataset.sikker='';
    if(BILDE_CACHE[b.id]) im.src=BILDE_CACHE[b.id];
    else db.child('bildefull/'+b.id).once('value').then(function(s){var v=s.val();if(!v)return;BILDE_CACHE[b.id]=v;if(L[i]===b)im.src=v}).catch(function(){toast('Fikk ikke hentet bildet')})}
  sl.hidden=!erVoksen();
  sl.onclick=function(){ if(!sl.dataset.sikker){sl.dataset.sikker='1';sl.textContent='Trykk igjen for å slette';return}
    var b=L[i],upd={}; upd['oppgaver/'+o.id+'/bilder/'+b.id]=null; upd['bilder/'+o.id+'/'+b.id]=null; upd['bildefull/'+b.id]=null;
    db.update(upd).then(function(){delete BILDE_CACHE[b.id]; if(o.bilder){delete o.bilder[b.id]; if(!bildeAnt(o)) delete o.bilder} d.close(); var r=arkRad(o.id); if(r) tegnArkBilder(o,r); tegn(); toast('Bildet er slettet')}).catch(function(){toast('Kunne ikke slette')})};
  d.querySelector('.bv-forrige').onclick=function(){vis(i-1)}; d.querySelector('.bv-neste').onclick=function(){vis(i+1)};
  d.querySelector('.bv-lukk').onclick=function(){d.close()};
  im.onclick=function(e){var r=im.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height; if(fl.classList.toggle('stor')) fl.scrollTo(im.offsetWidth*x-fl.clientWidth/2,im.offsetHeight*y-fl.clientHeight/2)}; /* trykk = zoom der du trykket */
  var sx=null; fl.ontouchstart=function(e){sx=e.touches.length===1&&!fl.classList.contains('stor')?e.touches[0].clientX:null}; fl.ontouchend=function(e){if(sx===null||L.length<2)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)vis(i+(dx<0?1:-1))};
  d.onkeydown=function(e){if(L.length>1&&e.key==='ArrowRight')vis(i+1);if(L.length>1&&e.key==='ArrowLeft')vis(i-1)};
  vis(i); if(!d.open) d.showModal()}
/* bilder på en ny huskelapp: ligger klare i skjemaet og lagres sammen med lappen */
function tegnNyBilder(){var r=document.getElementById('nr-bilder'); if(!r) return;
  r.innerHTML=NY_BILDER.map(function(b,i){return '<button type="button" class="bl-m" data-i="'+i+'" aria-label="Fjern bilde '+(i+1)+'"><img alt="" src="'+b.mini+'"><i>✕</i></button>'}).join('');
  r.querySelectorAll('.bl-m').forEach(function(b){b.onclick=function(){NY_BILDER.splice(+b.dataset.i,1);tegnNyBilder()}})}
function lagreNyBilder(id){var L=NY_BILDER; NY_BILDER=[]; tegnNyBilder(); if(!L.length) return; window.FT_KAMERA=Date.now();
  Promise.all(L.map(function(b){return bildeLagre(id,b)})).then(function(){tegn()},function(){toast('Lappen er lagret, men ikke bildene — prøv igjen med nett')}).then(function(){window.FT_KAMERA=0})}
(function(){var k=document.getElementById('nr-bildekn'); if(k) bildeKnapper(k,function(f){return bildeFiler(f,function(b){NY_BILDER.push(b);tegnNyBilder()})})})();

/* ---------- «Legg til noe jeg må huske» (voksne): egen oppgave med dato ---------- */
(function(){
  var w=document.getElementById('ny-rask'); if(!w) return;
  var tIn=document.getElementById('nr-tekst'), dIn=document.getElementById('nr-dato'), hRad=document.getElementById('nr-hvem'), tilPerson=null;
  function byggHvem(){
    hRad.innerHTML='';
    ['thor','anniken','erik','vaarin'].forEach(function(id){
      var q=PMAP[id]; if(!q) return;
      var b=document.createElement('button'); b.type='button'; b.style.setProperty('--pc',q.farge);
      b.innerHTML=q.dyr+' '+esc(q.navn); b.dataset.p=id;
      b.onclick=function(){settHvem(id)};
      hRad.appendChild(b);
    });
    settHvem(valgt||'thor');
  }
  function settHvem(id){tilPerson=id;hRad.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x.dataset.p===id)}); var ml=document.getElementById('nr-megl'); if(ml) ml.hidden=(id===(valgt||'thor'));}
  function fyllLuker(){var mt=document.getElementById('nr-tid'); if(!mt) return; var f=mt.value; mt.innerHTML=lukerFor(dIn.value||ymd(NAA)).map(function(l){return '<option value="'+l.tid+'">'+esc(l.navn)+'</option>'}).join('')+'<option value="__kl">Klokkeslett …</option>'; if(f) mt.value=f; if(!mt.value&&mt.options.length) mt.selectedIndex=Math.min(1,mt.options.length-2);}
  dIn.addEventListener('change',fyllLuker);
  klKoble(document.getElementById('nr-tid'),document.getElementById('nr-kl'));
  document.getElementById('nr-tid').addEventListener('change',function(){ var mk0=document.getElementById('nr-minn'); if(mk0&&this.value==='__kl') mk0.checked=true; });
  function settDato(n){var d=addDays(NAA,n);dIn.value=ymd(d);fyllLuker();
    w.querySelectorAll('button.dag').forEach(function(b){b.classList.toggle('on',+b.dataset.d===n)})}
  w.querySelectorAll('button.dag').forEach(function(b){b.onclick=function(){settDato(+b.dataset.d)}});
  dIn.onchange=function(){w.querySelectorAll('button.dag').forEach(function(b){b.classList.remove('on')})}; fdKal(dIn,function(){return tilPerson||valgt});
  byggHvem(); window.__nyRaskHvem=function(){settHvem(valgt||'thor')};
  settDato(0);
  /* v1.123.3: skjemaet fikk datoen bare da appen ble lastet, og sto på gårsdagen når appen lå åpen over natta. Nytt døgn: valgt knapp regnes på nytt */
  window.__nyRaskDag=function(){ var b=w.querySelector('button.dag.on'); if(b) settDato(+b.dataset.d); else if(dIn.value!==ikkeFortid(dIn.value)) settDato(0) };
  /* Mikrofon: bruker nettleserens egen talegjenkjenning når den finnes (Safari/Chrome). Ellers skjules knappen —
     og på iPhone/iPad kan man uansett bruke mikrofonen på tastaturet. */
  /* v1.61: felles diktering (norsk bokmål, lytter til du trykker stopp) — se kobleMik() */
  kobleMik(document.getElementById('nr-mik'), tIn);
  document.getElementById('nr-lagre').onclick=function(){
    dagSkifte(); var tekst=tIn.value.trim(), dato=ikkeFortid(dIn.value);
    if(!tekst){tIn.focus();toast('Skriv hva som må gjøres');return}
    if(!dato){settDato(0);dato=dIn.value}
    var person=tilPerson||valgt||'thor';
    var id='x-'+Date.now().toString(36);
    var o={id:id,navn:tekst,ikon:'📌',kat:'Huskelapper',int:'dato',dato:dato,hvem:[person],poeng:1,min:0,egen:true,aktiv:true,by:person,ts:new Date().toISOString()};
    /* v1.20: valgfri p\u00e5minnelse \u2014 ett ntfy-varsel p\u00e5 valgt klokkeslett til den lappen gjelder (og evt. den som skrev den). Ingen tid valgt = som f\u00f8r. */
    var mk=document.getElementById('nr-minn'), mt=document.getElementById('nr-tid'), mm=document.getElementById('nr-meg');
    var ki=document.getElementById('nr-kl');
    if(mk&&mk.checked&&mt&&mt.value){ var til=[person]; var meg=valgt||'thor'; if(mm&&mm.checked&&meg!==person) til.push(meg);
      var kv=klLes(mt,ki); if(kv.mangler){ toast('Velg et klokkeslett'); if(ki) ki.focus(); return }
      if(kv.kl&&lukerFor(dato).some(function(l){return l.tid===kv.tid})) kv.kl=false;
      if(kv.kl){ var fullN=klFull(til,o); if(fullN){ toast(klFullTekst(fullN)); return } }
      o.minn={tid:kv.tid,til:til,av:meg}; if(kv.kl) o.minn.kl=true; }
    OPPG.push(o);
    try{localStorage.setItem('ft-oppg',JSON.stringify(OPPG))}catch(e){}
    if(db){db.child('oppgaver/'+id).set(o).catch(function(){status('Kunne ikke lagre delt — ligger på denne enheten.')})}
    lagreNyBilder(id);
    tIn.value=''; if(ki){ki.value='';ki.hidden=true} if(mt&&mt.value==='__kl'){mt.value=''} settDato(0); if(mk){mk.checked=false} if(mm){mm.checked=false} tegn(); settHvem(valgt||'thor');
    var nd2=document.getElementById('nydlg'); if(nd2&&nd2.open) nd2.close(); /* v1.31: dialogen lukker seg når du har lagt til */
    toast((person===valgt?'Lagt til ':PMAP[person].navn+': ') + (dato===ymd(NAA)?'i dag':datoNorsk(new Date(dato+'T00:00:00'))) + (o.minn?' \u00b7 minner kl. '+o.minn.tid:'') + ' \u2713');
    if(o.minn&&db) VARSLET_NAA=false, planleggVarsler();
  };
  tIn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();document.getElementById('nr-lagre').click()}});
  var nd=document.getElementById('nydlg'), na=document.getElementById('ny-aapne'), nx=document.getElementById('ny-avbryt');
  if(na&&nd){ na.onclick=function(){ dagSkifte(); settDato(document.body.dataset.fane==='idag'?VIS_OFF:0); /* v1.124.3 (Thor 25.12.2026): lappen får dagen du står på i dagslista; fra de andre fanene i dag */ var dt=document.getElementById('ny-rask'); if(dt) dt.open=true; if(!nd.open) nd.showModal(); setTimeout(function(){tIn.focus()},50); };
    if(nx) nx.onclick=function(){nd.close()}; nd.addEventListener('click',function(e){if(e.target===nd)nd.close()}); }
})();
/* ---------- v1.69 (Thor 7.11): Søk — finn en oppgave, se når den kommer og hvor lenge det er igjen, og endre rytmen (bare voksne; knappen bor i #mer) ---------- */
(function(){
  var dlg=document.getElementById('sokdlg'), btn=document.getElementById('sok-btn'), inn=document.getElementById('sok-inn'), ut=document.getElementById('sok-ut');
  if(!dlg||!btn||!inn||!ut) return;
  var SJELDEN=['uker','2uke','3uke','4uke','kvartal','dato'];
  function idag0(){return new Date(NAA.getFullYear(),NAA.getMonth(),NAA.getDate())}
  function finn(id){return OPPG.filter(function(x){return x.id===id})[0]}
  function neste(o){ if(o.aktiv===false) return null; if(o.int==='dato'){ var st=datoStatus(o); return st?st.eff:null } try{return nesteGang(o)}catch(e){return null} }
  function igjen(d){ var n=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-idag0())/86400000);
    if(n<0) return 'passert'; if(n===0) return 'i dag'; if(n===1) return 'i morgen';
    return 'om '+n+' dager'+(n>=14?' (ca. '+Math.round(n/7)+' uker)':''); }
  function norm(t){return String(t||'').toLowerCase()}
  function ukerAv(o){ if(o.int==='uker') return o.hver||4; return {'uke':1,'2uke':2,'3uke':3,'4uke':4,'kvartal':13}[o.int]||0 }
  function kanSteg(o){ return o.aktiv!==false && !o.ikkeSammeUke && ukerAv(o)>0 }
  function hvemTxt(o){ return (o.rull&&o.rull.length?o.rull:(o.hvem||[])).map(function(h){return (PMAP[h]||{navn:h}).navn}).join(', ') }
  var FIL=''; /* v1.89 (Thor 1.12.2026): «📌 Huskelapper» viser alle lappene framover (også de som henger igjen), søk virker innenfor */
  function lapper(){ var i0=idag0(); return OPPG.filter(function(o){return o.egen&&o.navn&&o.aktiv!==false&&!o.tur&&o.dato}).map(function(o){return {o:o,d:new Date(o.dato+'T00:00:00'),r:0}})
      .filter(function(x){return x.d>=addDays(i0,-14)}).sort(function(a,b){return a.d-b.d}); }
  function treff(q){
    var liste=OPPG.filter(function(o){return !o.tur&&o.navn&&(FIL!=='lapp'||o.egen)});
    if(!q&&FIL==='lapp') return lapper().slice(0,60);
    if(!q) return liste.filter(function(o){return o.aktiv!==false&&SJELDEN.indexOf(o.int)>=0}).map(function(o){return {o:o,d:neste(o),r:0}})
      .filter(function(x){return x.d&&x.d>=idag0()}).sort(function(a,b){return a.d-b.d}).slice(0,12);
    var ord=norm(q).split(/\s+/).filter(Boolean);
    return liste.map(function(o){ var nv=norm(o.navn), alt=nv+' '+norm(o.notat)+' '+norm(o.kat)+' '+norm(hvemTxt(o));
        if(!ord.every(function(w){return alt.indexOf(w)>=0})) return null;
        return {o:o, d:neste(o), r:(ord.every(function(w){return nv.indexOf(w)>=0})?0:1)+(o.aktiv===false?2:0)} })
      .filter(Boolean).sort(function(a,b){return a.r-b.r||((a.d?a.d.getTime():9e15)-(b.d?b.d.getTime():9e15))}).slice(0,25);
  }
  function rad(x){ var o=x.o, d=x.d, n=ukerAv(o), hv=hvemTxt(o);
    var h='<div class="sok-rad'+(o.aktiv===false?' av':'')+'">';
    h+='<button type="button" class="sok-navn" data-aapne="'+esc(o.id)+'"><span class="ik">'+(o.ikon||'🧺')+'</span><span><b>'+esc(o.navn)+'</b><span class="small">'+(o.aktiv===false?'slått av':esc(rytmeTekstEff(o)))+(hv?' · '+esc(hv):'')+'</span></span></button>';
    if(o.aktiv!==false) h+='<div class="sok-naar">'+(d?'<b>'+DAGER[(d.getDay()+6)%7].slice(0,3).toLowerCase()+' '+datoNorsk(d)+(d.getFullYear()!==NAA.getFullYear()?d.getFullYear():'')+'</b> <span>· '+igjen(d)+'</span>':'<span>Ingen dato framover</span>')+(o.int==='dato'?' '+datoChip(datoStatus(o)):'')+'</div>';
    if(o.aktiv!==false&&o.int==='dato') h+='<label class="sok-steg">Flytt til <input type="date" data-dato="'+esc(o.id)+'" value="'+esc(d?ymd(d):(o.dato||''))+'"></label>';
    else if(kanSteg(o)) h+='<div class="sok-steg"><button type="button" data-steg="-1" data-sid="'+esc(o.id)+'" aria-label="Oftere">−</button><b>'+(n===1?'hver uke':'hver '+n+'. uke')+'</b><button type="button" data-steg="1" data-sid="'+esc(o.id)+'" aria-label="Sjeldnere">+</button></div>';
    return h+'</div>';
  }
  /* Som i Påminnelser: neste gang står som før, den nye rytmen gjelder derfra */
  function steg(id,dlt){ var o=finn(id); if(!o) return; var n=ukerAv(o), ny=Math.max(1,Math.min(52,n+dlt)); if(ny===n) return;
    var d=neste(o);
    if(o.int!=='uker'){ if(o.dag===undefined) o.dag=3; o.int='uker'; delete o.skift; }
    o.hver=ny; o.fra=ukeKey(d?mandag(d):NAA); o.by=valgt||'familie';
    lagreOppg(o); tegn(); vis(); toast(ny===1?'Hver uke fra neste gang':'Hver '+ny+'. uke fra neste gang'); }
  function flyttDato(id,v){ var o=finn(id); if(!o||!v) return; var r=settDato(o,v); if(!r) return; if(r==='tilbake'){vis();return} o.by=valgt||'familie';
    lagreOppg(o); if(o.minn){VARSLET_NAA=false; try{ryddMinn();planleggVarsler()}catch(e){}} tegn(); vis(); toast('Flyttet til '+datoNorsk(new Date(v+'T12:00:00'))+(r==='nyforekomst'?' — ikke fullført der':'')); }
  function vis(){ var q=inn.value.trim(), L=treff(q);
    ut.innerHTML=(q?'':'<p class="small" style="margin:0 0 8px">'+(FIL==='lapp'?'Alle huskelappene, eldste først. Trykk på en lapp for å endre dato, hvem, poeng og varsel.':'Det som kommer snart. Skriv for å søke i alle oppgavene. Trykk på en oppgave for å endre dato, notat og varsel.')+'</p>')
      +(L.length?'<div style="display:flex;flex-direction:column;gap:8px">'+L.map(rad).join('')+'</div>':'<p class="small">Fant ingen oppgave med «'+esc(q)+'».</p>');
    ut.querySelectorAll('[data-steg]').forEach(function(b){b.onclick=function(){steg(b.dataset.sid,+b.dataset.steg)}});
    ut.querySelectorAll('input[data-dato]').forEach(function(i){i.onchange=function(){flyttDato(i.dataset.dato,i.value)}; fdKal(i)});
    ut.querySelectorAll('[data-aapne]').forEach(function(b){b.onclick=function(){dlg.close(); aapneArk(b.dataset.aapne)}});
  }
  document.querySelectorAll('#sok-filter button').forEach(function(b){b.onclick=function(){FIL=b.dataset.f;
    document.querySelectorAll('#sok-filter button').forEach(function(x){x.classList.toggle('on',x===b); x.setAttribute('aria-pressed',x===b)}); vis()}});
  btn.onclick=function(){ if(!dlg.open) dlg.showModal(); vis(); setTimeout(function(){inn.focus()},50) };
  inn.addEventListener('input',vis);
  var sx=document.getElementById('sok-x'); if(sx) sx.onclick=function(){dlg.close()};
  dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
})();
fyllHvem();
try{var lo=JSON.parse(localStorage.getItem('ft-oppg')||'null');if(lo&&lo.length)OPPG=lo}catch(e){}
try{var li=JSON.parse(localStorage.getItem('ft-innst')||'null');if(li)INNST=li}catch(e){}
tegn();
status('Lagret på denne enheten. Kobler til delt lagring …');

/* ---------- innhold fra repoet (agentstyrt) + delt database (Firebase) ---------- */
function slaaSammenOppg(liste){
  liste.forEach(function(x){if(!x||!x.id)return;var o=OPPG.filter(function(y){return y.id===x.id})[0];
    if(o){Object.keys(x).forEach(function(k){o[k]=x[k]});if(!x.rull)delete o.rull;if(!x.bilder)delete o.bilder}else OPPG.push(x)});
  laasBonus();
}
(async function(){
  /* 1) innholdet: data/oppgaver.json + data/innstillinger.json — Bjørn og Liv oppdaterer disse i repoet */
  try{
    var r1=await fetch('data/oppgaver.json?v='+Date.now(),{cache:'no-store'}); if(r1.ok){var lo=await r1.json(); if(lo&&lo.length){OPPG=JSON.parse(JSON.stringify(lo));laasBonus();}}
    /* v1.22 (Thor 15.10): repo-banken kan være eldre enn delt lagring — oppgaver som er flyttet eller skrudd av blinket inn et halvt sekund.
       Legg på det enheten sist så fra delt lagring før første tegning; delt lagring overstyrer like etter som før. */
    try{var hu=JSON.parse(localStorage.getItem('ft-oppg-delt')||'null'); if(hu&&hu.length) slaaSammenOppg(hu)}catch(e){}
    var r2=await fetch('data/innstillinger.json?v='+Date.now(),{cache:'no-store'}); if(r2.ok){var li=await r2.json(); if(li){if(li.prosent)INNST.prosent=li.prosent;if(li.trapp)INNST.trapp=li.trapp;if(li.sesong)INNST.sesong=li.sesong;if(li.ferie)INNST.ferie=li.ferie;if(li.plan)INNST.plan=Object.assign({},INNST.plan||{},li.plan)}}
    tegn();
  }catch(e){}
  /* 2) delt lagring */
  if(!KODE){status('Ingen familiekode. Åpne lenka du fikk (den har koden i seg), så husker enheten den.');document.getElementById('dbpill').textContent='mangler familiekode';return}
  if(!(window.firebase&&firebase.initializeApp)){status('Fikk ikke lastet delt lagring — lagres på enheten til neste gang.');document.getElementById('dbpill').textContent='lagres på enheten';return}
  try{
    firebase.initializeApp(FIREBASE);
    db=firebase.database().ref('fam/'+KODE); dbOk=true;
    db.child('oppgaver').on('value',function(snap){var v=snap.val()||{};OPPG_LASTET=true;setTimeout(planleggBackup,0);var li=Object.keys(v).map(function(k){return v[k]});try{localStorage.setItem('ft-oppg-delt',JSON.stringify(li))}catch(e){};slaaSammenOppg(li);synkTurOppg();tegn();ryddMinn();kveldStopp();planleggVarsler()});
    db.child('innlost').on('value',function(snap){INNLOST=snap.val()||{};tegn()});
    db.child('handleliste').on('value',function(snap){HANDLE=snap.val()||{};tegnHandle()}); /* v1.61 */
    db.child('handlelaer').on('value',function(snap){var v=snap.val()||{}; Object.keys(v).forEach(function(k){HL_LAER[k.replace(/_/g,' ')]=v[k]}); try{localStorage.setItem('ft-handlelaer',JSON.stringify(HL_LAER))}catch(e){} tegnHandle()}); /* v1.77: lærte butikkvalg, delt */
    ['thor','anniken'].forEach(function(p){ db.child('okt/'+p+'/okter').limitToLast(60).on('value',function(snap){var m={}; snap.forEach(function(c){var o=c.val(); if(o&&o.dato&&LK_NAVN[o.type]) (m[o.dato]||(m[o.dato]=[])).push(o.type)}); LK[p]=m; tegn()},function(){}) }); /* v1.55: les Livskraft-øktene (bare lesing) */
    db.child('belonning').on('value',function(snap){BELONNING=snap.val()||{};tegn()});
    db.child('tilstand').on('value',function(snap){TILSTAND=snap.val()||{};tegn()});
    db.child('ferdig').on('value',function(snap){var v=snap.val()||{};Object.keys(v).forEach(function(d){FERDIG[d]=v[d]||{}});Object.keys(FERDIG).forEach(function(d){if(!v[d])FERDIG[d]={}});try{localStorage.setItem('ft-ferdig',JSON.stringify(FERDIG))}catch(e){};tegn();kveldStopp()});
    db.child('pakkelister').on('value',function(snap){PAKKL=snap.val()||{};tegnPakk()});
    db.child('pengeplan').on('value',function(snap){PENGE=snap.val()||{};tegnPenger()}); /* v1.68 */
    db.child('turer').on('value',function(snap){TURER=snap.val()||{};TURER_LASTET=true;synkTurOppg();tegn();VARSLET_NAA=false;planleggVarsler()});
    db.child('kalender').on('value',function(snap){KALENDER=snap.val()||{};try{fokusSync()}catch(e){}}); /* v1.123.0 */
    db.child('kjokken/status').on('value',function(snap){var x=snap.val();try{middagSync(x&&x.ts)}catch(e){}}); /* v1.123.1 */
    db.child('dyner').on('value',function(snap){DYNER=snap.val()||{};synkTurOppg();tegn()});
    db.child('pakk').on('value',function(snap){PAKK=snap.val()||{};tegnPakk()});
    db.child('fravaer').on('value',function(snap){FRAVAER=snap.val()||{};FRAV_LASTET=true;setTimeout(planleggBackup,0);try{localStorage.setItem('ft-fravaer',JSON.stringify(FRAVAER))}catch(e){};tegn();planleggVarsler();ryddMinn()}); /* v1.39: nytt fravær kan avbestille lapp-varsler */
    db.child('innstillinger').on('value',function(snap){var x=snap.val();if(x){if(x.prosent)INNST.prosent=x.prosent;if(x.plan)INNST.plan=Object.assign({},INNST.plan||{},x.plan);if(x.trapp&&x.trapp.length)INNST.trapp=x.trapp;if(x.ferie)INNST.ferie=x.ferie;if(x.backupDag!==undefined)INNST.backupDag=x.backupDag;if(x.backupDagBil!==undefined)INNST.backupDagBil=x.backupDagBil;/* v1.57: backupdagene styres fra banken */INNST.ntfy=lesNtfy(x.ntfy);INNST.push=x.push||null;/* v1.103.0 */if(x.varsler)INNST.varsler=x.varsler;INNST.godskrevet=x.godskrevet||null;tegn();try{tegnFtv();if(!FTV_START){FTV_START=1;ftvOppstart()}}catch(e){}planleggVarsler()}});
    var LOKALT_FOER=JSON.parse(JSON.stringify(UKER)), foersteSnap=true;
    db.child('uker').on('value',function(snap){
      var v=snap.val()||{}; var n=0;
      if(foersteSnap){ foersteSnap=false;
        /* haker som ble satt mens enheten var uten delt lagring: last dem opp, ikke mist dem */
        var upd={}, ant=0;
        Object.keys(LOKALT_FOER).forEach(function(uk){var lg=(LOKALT_FOER[uk]||{}).gjort||{};var sv=(v[uk]||{}).gjort||{};
          Object.keys(lg).forEach(function(k){if(lg[k]&&!sv[k]){upd['uker/'+uk+'/gjort/'+k]=lg[k];ant++}})});
        if(ant){upd['uker/'+Object.keys(LOKALT_FOER)[0]+'/ts']=new Date().toISOString();db.update(upd).then(function(){toast('☁️ '+ant+' haker fra enheten lastet opp')}).catch(function(){})}
      }
      Object.keys(v).forEach(function(id){var x=v[id]||{};taInnUke(id,x.gjort||{});var bt={};Object.keys(x.bytt||{}).forEach(function(k){if(x.bytt[k])bt[k]=x.bytt[k]});UKER[id].bytt=bt;var fl={};Object.keys(x.flytt||{}).forEach(function(k){if(x.flytt[k]!==null&&x.flytt[k]!==undefined)fl[k]=x.flytt[k]});UKER[id].flytt=fl;var ut2={};Object.keys(x.utsett||{}).forEach(function(k){if(x.utsett[k])ut2[k]=x.utsett[k]});UKER[id].utsett=ut2;var hp2={};Object.keys(x.hopp||{}).forEach(function(k){if(x.hopp[k])hp2[k]=x.hopp[k]});UKER[id].hopp=hp2;n++});
      lagreLokalt();tegn();UKER_LASTET=true;planleggBackup();kveldStopp();try{ryddMinn();ryddGjort();planleggVarsler()}catch(e){} /* v1.56: haker og flytt styrer også «Minn på», backup-luka og pakkingen */
      document.getElementById('dbpill').textContent='lagres delt';
      status('Delt lagring tilkoblet · '+n+' uke'+(n===1?'':'r')+' registrert.');
    },function(e){status('Delt lagring avviste tilkoblingen — er familiekoden riktig? ('+(e&&e.message)+')');document.getElementById('dbpill').textContent='lagres på enheten'});
  }catch(e){status('Delt lagring feilet — lagres på enheten.')}
})();

/* ---------- ukerapport (til Bjørns bruksanalyse) ---------- */
document.getElementById('rapport').onclick=function(){
  var man=mandag(NAA), ut={laget:new Date().toISOString(),uker:[]};
  for(var i=0;i<8;i++){var m=addDays(man,-7*i);var key=ukeKey(m);if(!UKER[key])continue;var t=ukeTall(m);var u=UKER[key];
    var per={};PERS.forEach(function(p){per[p.id]=[t.per[p.id].gjort,t.per[p.id].plan,t.per[p.id].antG,t.per[p.id].ant]});
    var slots=planUke(m), ikke={};slots.forEach(function(s){if(!erGjort(key,s.key)){ikke[s.o.id]=(ikke[s.o.id]||0)+1}});
    var dager={};Object.keys(u.gjort||{}).forEach(function(k){var ts=u.gjort[k];if(ts){var d=new Date(ts);var dk=DAGK[(d.getDay()+6)%7]+'/'+d.getHours();dager[dk]=(dager[dk]||0)+1}});
    ut.uker.push({uke:key,poeng:t.gjort,maal:t.maal,plan:t.sum,per:per,ikkeGjort:ikke,bytt:Object.keys(u.bytt||{}),flytt:u.flytt||{},naarHuket:dager});
  }
  var txt='FAMILIETEAMET UKERAPPORT\n'+JSON.stringify(ut);
  (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt):Promise.reject()).then(function(){toast('Kopiert — lim inn i chatten til Bjørn')}).catch(function(){prompt('Kopier teksten:',txt)});
};

/* ---------- topp ---------- */
var tt=document.getElementById('dale-totop');
window.addEventListener('scroll',function(){tt.classList.toggle('show',window.scrollY>500)},{passive:true});
tt.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
