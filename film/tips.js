/* Grunnlista. Nye tips og endringer legges i databasen (film/tips/<id>) av kjøringen «FAM Filmtips» og vinner over denne.
   s sesong · g gruppe · n rekkefølge (lavest = anbefales mest) · t tittel · m fakta · imdb (tall som tekst, bare når sjekket) · r råd: ja|ok|nei
   rt rådet i ord · x om filmen · h hvor · lei koster ekstra · l lenkene [[tjeneste,adresse],…], én for hver tjeneste i h, beste først · i IMDb-id eller søk · j JustWatch-side */
var D='https://www.disneyplus.com/no-no/browse/entity-',JW='https://www.justwatch.com/no/',NF='https://www.netflix.com/search?q=',HB='https://www.hbomax.com/no/no',T2='https://play.tv2.no/',NRK='https://tv.nrk.no/',SF='https://www.sfanytime.com/no/movie/';
var TIPS={
hp:{s:['jul','fredag'],g:'alle',n:1,t:'Harry Potter og de vises stein',m:'Ny serie · 8 episoder · best fra ca. 9 år',r:'ja',rt:'Felles serie for hele vinteren. De som har sett de to første episodene, er begeistret.',x:'To episoder 1. juledag kl. 9, så én ny hver mandag fra 4. januar til 8. februar. Se sammen med de yngste, den kan bli skummel.',h:'HBO Max',u:HB,un:'HBO Max',i:'Harry Potter 2026 series'},
klaus:{s:['jul'],g:'alle',n:2,t:'Klaus',m:'2019 · 1 t 36 min',imdb:'8,2',r:'ja',rt:'Beste julefilm på lista, og like fin for voksne.',x:'Et bortskjemt postbud og en leketøysmaker starter julenisse-tradisjonen.',h:'Netflix',u:NF+'Klaus',un:'Netflix',i:'tt4729430',j:'movie/klaus'},
zoo:{s:['jul'],g:'alle',n:3,t:'Zootropolis 2',m:'2025 · 1 t 48 min · fra 7 år',imdb:'7,3',r:'ja',rt:'Trygt valg når alle skal like det.',x:'Judy og Nick går undercover for å løse et nytt mysterium.',h:'Disney+',u:D+'0818ff05-d4fd-4419-92ed-4f907f09bacb',un:'Disney+',i:'Zootopia 2',j:'movie/zootopia-2'},
kpop:{s:['jul'],g:'alle',n:4,t:'KPop Demon Hunters',m:'2025 · 1 t 35 min · fra 9 år',imdb:'7,4',r:'ja',rt:'Se den på nytt som syng med-versjon.',x:'Popstjerner som jakter demoner.',h:'Netflix',u:NF+'KPop%20Demon%20Hunters',un:'Netflix',i:'KPop Demon Hunters',j:'movie/kpop-demon-hunters'},
alene:{s:['jul'],g:'alle',n:5,t:'Alene hjemme',m:'1990 · 1 t 43 min · fra 9 år',imdb:'7,8',r:'ja',rt:'Tåler å ses hvert år.',x:'Kevin mot innbruddstyvene.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'tt0099785',j:'movie/home-alone'},
julflak:{s:['jul'],g:'alle',n:6,t:'Solan og Ludvig: Jul i Flåklypa',m:'2013 · 1 t 16 min',imdb:'6,8',r:'ja',rt:'Kort og norsk, og de minste henger med.',x:'Reodors snømaskin løper løpsk rett før jul.',h:'TV 2 Play',u:T2,un:'TV 2 Play',i:'Solan og Ludvig Jul i Flåklypa'},
skimmer:{s:['jul'],g:'alle',n:7,t:'Skimmer',m:'Årets NRK-julekalender · 24 × 21 min · for alle',r:'ok',rt:'Fin å ta to–tre episoder av om gangen.',x:'Liva flytter fra byen til bygda og får en venn som bygger kjelke.',h:'NRK TV',u:NRK+'programmer/jul',un:'NRK TV',i:'Skimmer 2026'},
polar:{s:['jul'],g:'alle',n:8,t:'Polarekspressen',m:'2004 · 1 t 40 min · fra 6 år',imdb:'6,6',r:'ok',rt:'Stemningsfull, men litt stiv animasjon.',x:'Nattoget til Nordpolen.',h:'HBO Max, Netflix eller Disney+',u:NF+'Polarekspressen',un:'Netflix',i:'tt0338348',j:'movie/the-polar-express'},
pingle:{s:['jul'],g:'alle',n:9,t:'En pingles dagbok: Juleferieparadiset',m:'2026 · 1 t 13 min · fra 6 år',imdb:'5,2',r:'ok',rt:'La barna se den alene. Ikke bruk en felleskveld på den.',x:'Familien rømmer fra julestria til en øy, og alt går galt.',h:'Disney+',u:D+'d31d78db-8489-424f-99b1-cc3640ede23c',un:'Disney+',i:'Diary of a Wimpy Kid Christmas The Getaway'},

gratassg:{s:['jul'],g:'sma',n:1,t:'Gråtass redder gården',m:'2017 · 1 t 13 min · for alle',imdb:'6,9',r:'ja',rt:'Traktor, gård og helt snill. Første valg for den minste.',x:'Den lille grå traktoren må redde gården fra motorveien.',h:'TV 2 Play',u:T2,un:'TV 2 Play',i:'Gråtass redder gården',j:'movie/little-grey-fergie-saves-the-farm'},
snekker:{s:['jul'],g:'sma',n:2,t:'Snekker Andersen og julenissen',m:'2016 · 1 t 10 min · for alle',r:'ja',rt:'Snill og kort. Fin på formiddagen.',x:'Snekkeren og nissen bytter jobb på julaften.',h:'NRK TV',u:NRK+'program/KOIF75000515',un:'NRK TV',i:'tt5531536'},
stjerne:{s:['jul'],g:'sma',n:3,t:'Reisen til julestjernen',m:'2012 · 1 t 13 min · for alle',imdb:'5,7',r:'ok',rt:'Den gamle fra 1976 er bedre (6,5). Den går på NRK1 julaften.',x:'Kongens datter forsvinner på jakt etter julestjernen.',h:'NRK TV',u:NRK+'program/MSUI20000011',un:'NRK TV',i:'tt2034761'},
gratassv:{s:['jul'],g:'sma',n:4,t:'Gråtass får en ny venn',m:'1 t 26 min · for alle',imdb:'5,8',r:'ok',rt:'Ta den når den første er sett ti ganger.',x:'Gråtass er ensom som eneste levende maskin på gården.',h:'TV 2 Play',u:T2,un:'TV 2 Play',i:'Gråtass får en ny venn',j:'movie/gratass-far-en-ny-venn'},

flak:{s:['jul'],g:'norsk',n:1,t:'Flåklypa Grand Prix',m:'1975 · 1 t 28 min',imdb:'8,4',r:'ja',rt:'Den beste norske av dem alle. Sett av kvelden.',x:'Reodor Felgen bygger Il Tempo Gigante.',h:'TV 2 Play, og på TV 2 1. juledag 19.30',u:T2,un:'TV 2 Play',i:'tt0073000'},
bygg72:{s:['jul'],g:'norsk',n:2,t:'Norske byggeklosser (1972)',m:'Rolv Wesenlund · 1 t 34 min · for alle',imdb:'6,6',r:'ja',rt:'Start med denne. Den er best av de to, og det er lenge siden dere så den.',x:'Et par kjøper hus som skal stå ferdig på ti måneder. Wesenlund spiller sju roller.',h:'Leie: Apple TV eller YouTube',lei:1,apple:'Norske byggeklosser',u:'https://www.filmweb.no/streamingguide/film/45644',un:'Hvor leie',i:'tt0069021'},
bygg18:{s:['jul'],g:'norsk',n:3,t:'Norske byggeklosser (2018)',m:'Atle Antonsen · 1 t 39 min · fra 12 år på Viaplay',imdb:'5,7',r:'ok',rt:'Se den kvelden etter hvis 1972-utgaven falt i smak. Morsom å sammenligne, men svakere.',x:'Et par pusser opp et arvet hus, og Antonsen dukker opp i rolle etter rolle.',h:'TV 2 Play: med i noen abonnement, ellers leie 39 kr',lei:1,apple:'Norske byggeklosser',u:SF+'norske-byggeklosser',un:'SF Anytime',i:'tt7597486'},
born:{s:['jul'],g:'norsk',n:4,t:'Børning',m:'2014 · 1 t 33 min · for alle',imdb:'6,2',r:'ok',rt:'Lett underholdning for de bilglade.',x:'Billøp fra Oslo til Nordkapp.',h:'Leie: TV 2 Play eller SF Anytime (49 kr)',lei:1,apple:'Børning',u:T2,un:'TV 2 Play',i:'Børning 2014',j:'movie/burning'},
notter:{s:['jul'],g:'norsk',n:5,t:'Julenøtter',m:'Quiz · fra 1. juledag',r:'ok',rt:'Fin når dere heller vil gruble sammen enn å se film.',x:'Nye gåter fra Bache og Gokstad.',h:'NRK',u:NRK,un:'NRK TV',i:'Julenøtter'},

holdovers:{s:['jul','vinter'],g:'voksen',n:1,t:'The Holdovers',m:'2023 · 2 t 13 min',imdb:'7,9',r:'ja',rt:'Første valg for en rolig kveld for to. Varm, morsom og litt sår.',x:'En sur lærer, en elev og en kokk blir igjen på skolen i jula.',h:'Leie: TV 2 Play (ca. 29 kr) eller Apple TV',lei:1,apple:'The Holdovers',u:T2,un:'TV 2 Play',i:'tt14849194',j:'movie/the-holdovers'},
jens:{s:['jul'],g:'voksen',n:3,t:'Jens i Patagonia',m:'Dokumentar · 5 episoder · alle ute 1. juledag',r:'ja',rt:'Ro, natur og hester. De store barna kan også like den.',x:'Jens Kvernmo vil leve som argentinsk cowboy.',h:'NRK TV',u:NRK,un:'NRK TV',i:'Jens i Patagonia'},
stargate:{s:['jul'],g:'voksen',n:4,t:'Stargate – en julefortelling',m:'2025 · 1 t 30 min · fra 9 år',imdb:'7,5',r:'ja',rt:'Et drama som setter spor. Velg den bare når dere tåler noe sårt, for faren drikker.',x:'To søstre på Tøyen må klare seg når faren svikter som juletreselger.',h:'HBO Max',u:HB,un:'HBO Max',i:'tt29010529'},
love:{s:['jul'],g:'voksen',n:5,t:'Love Actually',m:'2003 · 2 t 15 min',imdb:'7,5',r:'ok',rt:'Koselig gjensyn, men neppe noe nytt.',x:'Kjærlighetshistorier i London som møtes i jula.',h:'TV 2 Play',apple:'Love Actually',u:T2,un:'TV 2 Play',i:'tt0314331',j:'movie/love-actually'},
holiday:{s:['jul'],g:'voksen',n:6,t:'The Holiday',m:'2006 · 2 t 16 min',imdb:'7,0',r:'ok',rt:'Lett og varm. Godt for sene kvelder.',x:'To kvinner bytter hus i jula.',h:'TV 2 Play',apple:'The Holiday',u:T2,un:'TV 2 Play',i:'tt0457939',j:'movie/the-holiday'},
bryllup:{s:['jul'],g:'voksen',n:7,t:'Bryllupsfesten',m:'1989 · 1 t 38 min · fra 15 år',imdb:'5,5',r:'nei',rt:'Hopp over, med mindre dere har gode minner fra den. Skuespillerne koser seg, men historien er tynn.',x:'En konkurs finansmann bruker datterens bryllup til forsikringssvindel.',h:'Leie: TV 2 Play (ca. 39 kr) eller SF Anytime (49 kr)',lei:1,apple:'Bryllupsfesten',u:SF+'bryllupsfesten',un:'SF Anytime',i:'tt0131988'},

gravity:{s:['fredag'],g:'alle',n:3,t:'Gravity Falls',m:'2 sesonger · 41 episoder · fra 9 år',imdb:'8,9',r:'ja',rt:'Høyest karakter på lista. Smart nok for voksne også.',x:'Tvillinger på sommerferie avslører mystikk i en liten by.',h:'Disney+',u:D+'9995dda1-d70a-4d15-98ba-72f1d10fa406',un:'Disney+',i:'tt1865718',j:'tv-series/gravity-falls'},
percy:{s:['fredag'],g:'alle',n:4,t:'Percy Jackson',m:'2 sesonger · ca. 40 min · best fra ca. 9 år',imdb:'7,0',r:'ok',rt:'Naturlig neste når Harry Potter er slutt.',x:'En gutt oppdager at han er sønn av en gresk gud.',h:'Disney+',u:D+'f1c31566-ec05-4d30-b23f-3177442233f4',un:'Disney+',i:'Percy Jackson and the Olympians'},
bear:{s:['fredag'],g:'voksen',n:1,t:'The Bear',m:'5 sesonger · ca. 34 min · fra 16 år',imdb:'8,5',r:'ja',rt:'Passer dere: håndverk, høye krav og det å drive noe eget. Kort nok til en sliten fredag.',x:'En toppkokk overtar brorens nedslitte smørbrødsjappe.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'tt14452776',j:'tv-series/the-bear-2022'},
dropout:{s:['fredag'],g:'voksen',n:3,t:'The Dropout',m:'8 episoder · ca. 50 min · merket 18 år',imdb:'7,5',r:'ja',rt:'Sann gründerhistorie med en klar slutt, så den binder dere ikke lenge.',x:'Theranos solgte blodprøver som ikke virket.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'The Dropout',j:'tv-series/the-dropout'},
thisisus:{s:['fredag'],g:'voksen',n:4,t:'This Is Us',m:'6 sesonger · fra 12 år',imdb:'8,7',r:'ja',rt:'Familiedrama som setter spor. Lang, så velg den når dere vil ha noe å leve med.',x:'Tre søsken og foreldrene deres, fortalt på kryss av tiår.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'tt5555260',j:'tv-series/this-is-us'},
chef:{s:['fredag'],g:'voksen',n:5,t:'Chef’s Table',m:'7 sesonger · hver episode står alene',imdb:'8,5',r:'ok',rt:'Rolig og inspirerende. Ta én episode når dere mangler noe.',x:'Portretter av kokker som har bygget noe eget.',h:'Netflix',u:NF+'Chefs%20Table',un:'Netflix',i:'tt4295140',j:'tv-series/chefs-table'},

padd:{s:['vinter'],g:'alle',n:1,t:'Paddington',m:'2014 · 1 t 35 min · fra 7 år',imdb:'7,3',r:'ja',rt:'Varm og morsom for alle aldre.',x:'En bjørn fra Peru flytter inn hos en familie i London.',h:'TV 2 Play eller HBO Max',u:T2,un:'TV 2 Play',i:'tt1109624',j:'movie/paddington'},
cool:{s:['vinter'],g:'alle',n:2,t:'Cool Runnings',m:'1993 · 1 t 38 min · fra 7 år',imdb:'7,0',r:'ja',rt:'Perfekt etter en dag i bakken.',x:'Jamaicas første bobslag vil til vinter-OL.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'tt0106611',j:'movie/cool-runnings'},
born2:{s:['vinter'],g:'alle',n:3,t:'Børning 2',m:'2016 · 1 t 37 min · fra 6 år',imdb:'5,9',r:'ok',rt:'Fart på is. Mer moro enn god film.',x:'Vinterløp fra Bergen til Murmansk.',h:'HBO Max, eller leie på TV 2 Play (49 kr)',u:HB,un:'HBO Max',i:'Børning 2',j:'movie/burnout-2'},

wall:{s:['paske'],g:'alle',n:1,t:'Wallace og Gromit: Hevnen',m:'2024 · 1 t 19 min · fra 6 år',imdb:'7,5',r:'ja',rt:'Påskekrim hele familien kan se.',x:'En oppfinnelse går amok, og en gammel fiende er tilbake.',h:'Netflix',u:NF+'Wallace%20Gromit',un:'Netflix',i:'Wallace & Gromit Vengeance Most Fowl',j:'movie/wallace-and-gromit-vengeance-most-fowl'},
enola:{s:['paske'],g:'alle',n:2,t:'Enola Holmes',m:'2020 · 2 t 4 min · for de store',imdb:'6,7',r:'ok',rt:'Krim for de eldste barna. For lang og spennende for de minste.',x:'Sherlocks lillesøster leter etter moren sin.',h:'Netflix',u:NF+'Enola%20Holmes',un:'Netflix',i:'Enola Holmes',j:'movie/enola-holmes'},
knives:{s:['paske'],g:'voksen',n:1,t:'Knives Out',m:'2019 · 2 t 10 min · fra 12 år',imdb:'7,9',r:'ja',rt:'Beste påskekrim på én kveld.',x:'En rik forfatter dør, og hele familien er mistenkt.',h:'HBO Max',u:HB,un:'HBO Max',i:'tt8946378',j:'movie/knives-out'},
only:{s:['paske'],g:'voksen',n:2,t:'Only Murders in the Building',m:'6 sesonger · ca. 35 min · fra 15 år',imdb:'8,0',r:'ja',rt:'Lett og lun krim, en episode eller to hver kveld.',x:'Tre naboer lager podkast om et drap i bygget.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'Only Murders in the Building',j:'tv-series/only-murders-in-the-building'},

eddie:{s:['host'],g:'alle',n:1,t:'Eddie the Eagle',m:'2016 · 1 t 46 min · for alle',imdb:'7,3',r:'ja',rt:'Oppmuntrende og sann. Viser barna at man ikke må være best.',x:'Britisk hopper uten talent vil til OL.',h:'Leie: Apple TV (ca. 39 kr) eller SF Anytime (49 kr)',lei:1,apple:'Eddie the Eagle',u:JW+'movie/eddie-the-eagle',un:'Hvor leie',i:'tt1083452',j:'movie/eddie-the-eagle'},
herfra:{s:['host'],g:'alle',n:2,t:'Solan og Ludvig: Herfra til Flåklypa',m:'2015 · 1 t 18 min · for alle',imdb:'6,5',r:'ok',rt:'Fin når de minste skal være med.',x:'Osteløp mellom to bygder.',h:'TV 2 Play: med i noen abonnement, ellers leie ca. 39 kr',lei:1,apple:'Herfra til Flåklypa',u:T2,un:'TV 2 Play',i:'Solan og Ludvig Herfra til Flåklypa',j:'movie/louis-and-nolan-the-big-cheese-race'},
budapest:{s:['host'],g:'voksen',n:1,t:'The Grand Budapest Hotel',m:'2014 · 1 t 39 min · fra 15 år',imdb:'8,1',r:'ja',rt:'Vakker, morsom og kort. God for to.',x:'En hotellvert blir mistenkt for drap.',h:'Disney+',u:'https://www.disneyplus.com/no-no',un:'Disney+',i:'tt2278388',j:'movie/the-grand-budapest-hotel'}
};
var TVPROG={jul:[
['2026-12-23','Lille julaften',[['19.45','Kvelden før kvelden','NRK'],['21.00','Grevinnen og hovmesteren (ca.)','NRK']]],
['2026-12-24','Julaften',[['07.30','Jul på Dyredilla','NRK'],['11.00','Tre nøtter til Askepott','NRK'],['12.25','Reisen til julestjernen (1976)','NRK1'],['14.00','Donald Duck og vennene hans','NRK'],['14.20','Solan og Ludvig: Jul i Flåklypa','TV 2'],['17.00','Sølvguttene synger julen inn','NRK']]],
['2026-12-25','1. juledag',[['12.30','Fjols til fjells','NRK1'],['12.45','Olsenbanden og Dynamitt-Harry','TV 2'],['16.55','Olsenbanden jr. på rocker’n','TV 2'],['19.30','Flåklypa Grand Prix','TV 2']]],
['2026-12-26','2. juledag',[['19.45','Norge Rundt, julespesial','NRK1']]],
['2026-12-28','Mandag 28. desember',[['19.35','Julenatt i Blåfjell','NRK3']]],
['2026-12-29','Tirsdag 29. desember',[['19.20','Solan og Ludvig: Herfra til Flåklypa','TV 2'],['19.45','Blåfjell 2: Jakten på det magiske horn','NRK3']]],
['2026-12-30','Onsdag 30. desember',[['19.35','Sauen Shaun-filmen: Farmageddon','NRK3']]]
]};
/* Lenker til selve tittelen, sjekket 22.12.2026. Vinner over u/un/apple. */
var T='https://play.tv2.no/film/',H='https://www.hbomax.com/no/no/',A='https://tv.apple.com/no/',AS=A+'search?term=';
var LENKER={
hp:[['HBO Max',H+'show/9d3f89d6-da94-4780-88d1-d12a36887992']],
alene:[['Disney+',D+'45e4a68f-d9df-45f7-8e81-01b4ca5524e9']],
julflak:[['TV 2 Play',T+'solan-og-ludvig-jul-i-flaaklypa-e8zpdmqg']],
polar:[['HBO Max',H+'movie/f98c234d-660a-417e-9732-0d920d4b40f8'],['Netflix',NF+'Polarekspressen'],['Disney+','https://www.disneyplus.com/no-no']],
gratassg:[['TV 2 Play',T+'graatass-redder-gaarden-xzssw3sh']],
gratassv:[['TV 2 Play',T+'graatass-faar-en-ny-venn-2b9mbbhz']],
flak:[['TV 2 Play',T+'flaaklypa-grand-prix-8hgdhw3r']],
bygg72:[['Apple TV',A+'movie/norske-byggeklosser/umc.cmc.mkzcm6aks65uk3hmumgfxoo4?l=nb'],['YouTube','https://www.youtube.com/results?search_query=Norske+byggeklosser+1972']],
bygg18:[['TV 2 Play',T+'norske-byggeklosser-jeajdymf'],['SF Anytime',SF+'norske-byggeklosser'],['Apple TV',AS+'Norske%20byggeklosser']],
born:[['TV 2 Play',T+'boerning-sf7kdaqs'],['SF Anytime',SF+'the-burning'],['Apple TV',AS+'B%C3%B8rning']],
notter:[['NRK TV',NRK+'serie/julenoetter']],
holdovers:[['TV 2 Play',T+'the-holdovers-aev598xt'],['Apple TV',AS+'The%20Holdovers']],
stargate:[['HBO Max',H+'movie/2358db1d-e5be-4277-905e-2b0f6b707d27']],
love:[['TV 2 Play',T+'love-actually-6mqm91ws']],
holiday:[['TV 2 Play',T+'the-holiday-wp78hgzr']],
bryllup:[['TV 2 Play',T+'bryllupsfesten-2byw0p8t'],['SF Anytime',SF+'bryllupsfesten'],['Apple TV',A+'movie/bryllupsfesten/umc.cmc.7i2qzpvegfkatpbzlw96ycjna?l=nb']],
bear:[['Disney+',D+'05eb6a8e-90ed-4947-8c0b-e6536cbddd5f']],
dropout:[['Disney+',D+'13988f84-f1c8-40dd-a73c-4e71ab4bbe63']],
thisisus:[['Disney+',D+'9dc170da-85db-475d-9df4-6572f15ffb00']],
padd:[['TV 2 Play',T+'paddington-norsk-tale-z6e5eybw'],['HBO Max',H+'movie/ab2a60fd-a71c-43b8-aef1-1932a50e94da']],
cool:[['Disney+',D+'02ba63fe-c808-4ed4-8155-c3cbf9abed79']],
born2:[['HBO Max',H+'movie/96bc6e9e-eb4b-4a75-bf35-f240ca13f5c2'],['TV 2 Play',T+'boerning-2-a88ambkq']],
knives:[['HBO Max',H+'movie/f91f813c-b593-410c-95eb-ecbf222f979e']],
only:[['Disney+',D+'ef31c7e1-cd0f-4e07-848d-1cbfedb50ddf']],
eddie:[['Apple TV',AS+'Eddie%20the%20Eagle'],['SF Anytime',SF+'eddie-the-eagle']],
herfra:[['TV 2 Play',T+'solan-og-ludvig-herfra-til-flaaklypa-03y9r9nx'],['Apple TV',AS+'Herfra%20til%20Fl%C3%A5klypa']],
budapest:[['Disney+',D+'6a6e4a89-b567-47af-9943-1b5230a2d6cd']]
};
Object.keys(LENKER).forEach(function(k){TIPS[k].l=LENKER[k]});
