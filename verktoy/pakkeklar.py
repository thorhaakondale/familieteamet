#!/usr/bin/env python3
"""Pakkeklar (Thor 20.12.2026, utvidet 28.12.2026): er vi der vi skal være før en tur, ferie, høytid eller gjester?
Leser power-øktene, vask og rydding for begge voksne, turene og kalenderen, skriver historikk og slår ETT varsel av eller på. Lager aldri lapper.
Varselet kommer mandag i uka før (eller tirsdag), så det gjøres på hverdagskvelder og ikke i helga.
Bruk: FT_BASE=<familiens base> python3 pakkeklar.py [--dato ÅÅÅÅ-MM-DD] [--skriv]
Skriver bare til historikk/pakkeklar, historikk/turer og varselet med id «pakkeklar»."""
import json, os, re, sys, urllib.request
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo
B = os.environ['FT_BASE'].rstrip('/'); OSLO = ZoneInfo('Europe/Oslo'); SKRIV = '--skriv' in sys.argv
I_DAG = date.fromisoformat(sys.argv[sys.argv.index('--dato') + 1]) if '--dato' in sys.argv else datetime.now(OSLO).date()
DAGER = ['mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag', 'søndag']

def kall(sti, metode='GET', data=None):
    r = urllib.request.Request(f'{B}/{sti}.json', method=metode, headers={'Content-Type': 'application/json'},
                               data=None if data is None else json.dumps(data, ensure_ascii=False).encode())
    return json.load(urllib.request.urlopen(r, timeout=30))

def uke(d): a = d.isocalendar(); return f'{a[0]}-W{a[1]:02d}'

oppg, uker, innst = kall('oppgaver') or {}, kall('uker') or {}, kall('innstillinger') or {}
turer, frav = kall('turer') or {}, kall('fravaer') or {}
hist, logg = kall('historikk') or {}, kall('pakklogg') or {}
kal = (kall('kalender') or {}).get('dager') or {}  # familiekalenderen, 14 dager fram
ferie, forste = innst.get('ferie') or [], date(2027, 1, 4)  # øktene flyttet til tirsdag og torsdag 28.12.2026

def borte(d, p):
    if p in (frav.get(d.isoformat()) or {}): return True
    return any(t and t.get('aktiv') is not False and t.get('type') != 'dag' and t.get('fra') and p in (t.get('hvem') or [])
               and t['fra'] <= d.isoformat() <= (t.get('til') or t['fra']) for t in turer.values())

def power(slutt):
    """(gjort, planlagt) de sju dagene før datoen. Dager Anniken er borte, teller ikke."""
    g = n = 0
    for i in range(1, 8):
        d = slutt - timedelta(days=i)
        if d < forste or borte(d, 'anniken'): continue
        o = oppg.get('x-power-ann') or {}
        if o.get('aktiv') is False or d.weekday() not in (o.get('dager') or []): continue
        n += 1; gj = (uker.get(uke(d)) or {}).get('gjort') or {}
        # reserveøkta teller for den økta den dekker: onsdag for tirsdag, søndag for torsdag
        res = [oid for oid, r in oppg.items() if r and (r.get('bareHvis') or {}).get('id') == 'x-power-ann' and r['bareHvis'].get('dag') == d.weekday()]
        g += any(v and (k.startswith(f'x-power-ann|{d.weekday()}|') or k.split('|')[0] in res) for k, v in gj.items())
    return g, n

HUS = ('Vask', 'Grovvask', 'Rydding', 'Sesong')
VASKORD = re.compile(r'vask|rydd|støv|tørk|gulv|pakk inn|gavepapir', re.I)
IKKE = re.compile(r'xpeng|golf|bil|garasje|hytta|dyne|tepperens|trommel|dunk|maskin|påminnelser', re.I)

def etterslep():
    """Vask og rydding hjemme som sto på planen de siste 14 dagene og ikke er krysset av. Hver jobb telles én gang."""
    ut = {}
    for oid, o in oppg.items():
        if not o or o.get('aktiv') is False or o.get('slettet') or oid.startswith('x-power') or not {'thor', 'anniken'} & set(o.get('hvem') or []): continue
        navn = o.get('navn') or ''
        if not (o.get('kat') in HUS or (oid.startswith('x-grunnvask') and o.get('int') == 'dato')) or not VASKORD.search(navn) or IKKE.search(navn): continue
        for i in range(1, 15):
            d = I_DAG - timedelta(days=i); u = uke(d)
            if o.get('int') == 'dato': treff = o.get('dato') == d.isoformat()
            elif o.get('int') in ('uker', '3uke') and o.get('fra') and not (o.get('til') and u > o['til']):
                # samme regler som appen: skift flytter startuka, unntak flytter dagen i én uke
                start = o['fra']
                for k, w in sorted((o.get('skift') or {}).items()):
                    if k <= u and w: start = w
                f = date.fromisocalendar(int(start[:4]), int(start[-2:]), 1); uk = (d - timedelta(days=d.weekday()) - f).days // 7
                hver = 3 if o['int'] == '3uke' else int(o.get('hver') or 4)
                treff = d.weekday() == (o.get('unntak') or {}).get(u, o.get('dag', 3)) and uk >= 0 and uk % hver == 0
            else: treff = False
            if not treff or u in ferie or all(borte(d, p) for p in o['hvem']): continue
            pre = f'{oid}|{d.weekday()}|'
            ny = max((v for k, v in ((uker.get(u) or {}).get('utsett') or {}).items() if k.startswith(pre) and isinstance(v, str)), default='')
            if ny >= I_DAG.isoformat(): break  # flyttet til en ny dag: den har en plan
            uu = {uke(d + timedelta(days=x)) for x in range(0, (I_DAG - d).days + 1)}
            if any(k.startswith(oid + '|') and v for w in uu for k, v in ((uker.get(w) or {}).get('gjort') or {}).items()): break
            ut[oid] = (navn, int(o.get('min') or 30)); break
    return sorted(ut.values(), key=lambda x: -x[1])

g, n = power(I_DAG); igjen = etterslep(); igjen_min = sum(m for _, m in igjen)
nivaa = 'bak' if (n and g * 2 < n) or igjen_min >= 45 else 'ok' if n else 'ukjent'
pakk = sorted(((date.fromisoformat(t['fra']), k, t) for k, t in turer.items() if t and t.get('fra')
               and t.get('aktiv') is not False and t.get('type') != 'dag'), key=lambda x: x[0])

def paaske(y):
    a, b, c = y % 19, y // 100, y % 100
    h = (19 * a + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30; l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7
    m = h + l - 7 * ((a + 11 * h + 22 * l) // 451) + 114
    return date(y, m // 31, m % 31 + 1)

# Hendelser: turer, høytider, første feriehelg og egne viktige dager (innstillinger/viktige = {dato: navn}).
hend = [(f, k, f"{t.get('navn') or 'Turen'} starter {DAGER[f.weekday()]}", True) for f, k, t in pakk]
fri = []
for y in (I_DAG.year, I_DAG.year + 1):
    fri += [(date(y, 12, 24), 'jul', 'Julaften'), (paaske(y) - timedelta(days=3), 'paaske', 'Påsken'), (date(y, 5, 17), '17mai', '17. mai')]
for u in ferie:
    man = date.fromisocalendar(int(u[:4]), int(u[-2:]), 1)
    if uke(man - timedelta(days=7)) not in ferie: fri.append((man - timedelta(days=2), 'ferie', 'Ferien'))
fri += [(date.fromisoformat(d), 'viktig', x) for d, x in (innst.get('viktige') or {}).items()]
GJEST = re.compile(innst.get('gjesteord') or r'gjester|selskap|besøk|julebord hjemme|hjemme hos oss', re.I)
fri += [(date.fromisoformat(d), 'gjester', 'Gjestene') for d, l in kal.items() if any(GJEST.search(x.get('n') or '') for x in l or [] if x)]
hend += [(d, f'{i}-{d.isoformat()}', f"{x} {'starter' if i in ('ferie', 'paaske') else 'kommer' if i == 'gjester' else 'er på'} {DAGER[d.weekday()]}", False)
         for d, i, x in fri if not borte(d, 'anniken') or not borte(d, 'thor')]
alt = [(h.get('tur'), date.fromisoformat(h['start']), h.get('erTur')) for dato, h in (hist.get('pakkeklar') or {}).items()
       if h and h.get('varslet') and dato != I_DAG.isoformat()]
def varslet_foer(f, k, er_tur):  # ett varsel når ferie, høytid og tur ligger tett; to turer på rad får hvert sitt
    return any(k == ak or (abs((f - af).days) <= 10 and not (er_tur and at)) for ak, af, at in alt)
# Fredagskjøringen varsler mandag kveld, 2–8 dager før. Tirsdagskjøringen tar det som har kommet til siden.
MANDAG = I_DAG + timedelta(days=(7 - I_DAG.weekday()) % 7 or 7)
NAAR = MANDAG if I_DAG.weekday() >= 4 else I_DAG
hjemme = uke(NAAR) not in ferie and not (borte(NAAR, 'thor') and borte(NAAR, 'anniken'))
naer = sorted((h for h in hend if hjemme and 2 <= (h[0] - NAAR).days <= 8), key=lambda h: (h[0], not h[3], h[1].startswith('ferie')))
for_tur = next((h for h in naer if not varslet_foer(h[0], h[1], h[3])), None)
varsle = bool(for_tur and nivaa == 'bak')
iso = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
v = {'id': 'pakkeklar', 'aktiv': False, 'by': 'bjorn', 'ts': iso}
if varsle:
    # Ledige hverdagskvelder før hendelsen (man–tor), uten noe i kalenderen etter kl. 17.
    kvelder = [d for d in (NAAR + timedelta(days=x) for x in range(1, (for_tur[0] - NAAR).days)) if d.weekday() < 4
               and not any((x.get('s') or x.get('t') or '') > '17:00' for x in kal.get(d.isoformat()) or [] if x)]
    if len(kvelder) > 2: kvelder = [kvelder[0], next((d for d in kvelder[1:] if (d - kvelder[0]).days >= 2), kvelder[1])]  # en kveld fri imellom
    naar_tekst = ' og '.join(DAGER[d.weekday()] for d in kvelder) or 'i kveld'
    def kort(t): return re.sub(r'\s*(💡 tips|\(.*?\))', '', t).split(' — ')[0].strip()
    ting = [kort(t) for t, _ in igjen[:2]] or ['En maskin og en rask runde på badet']
    v.update(aktiv=True, navn=f"{for_tur[2].rsplit(' ', 1)[0] + ' neste ' + for_tur[2].rsplit(' ', 1)[1] if (for_tur[0] - NAAR).days >= 6 else for_tur[2]}: en økt {naar_tekst}?"[:110], tags='basket', prio=3, tid='19:30', dager=[NAAR.weekday()],
             til=['thor', 'anniken'], tekst=f"{' · '.join(ting)}. Så er helga fri. Alt gjort? Da er dere i rute."[:200])

# Turer som er over: lagre én linje hver, så mønsteret kan leses etter tre–fire turer.
nye = {}
for f, k, t in pakk:
    if date.fromisoformat(t.get('til') or t['fra']) >= I_DAG or k in (hist.get('turer') or {}) or not logg.get(k): continue
    start = datetime.combine(f, datetime.min.time(), OSLO).timestamp() * 1000
    ts = sorted(x['ts'] for x in logg[k].values() if x and x.get('ts') and x['ts'] < start + 864e5 and x.get('s') != 'hjem')
    pg, pn = power(f)
    nye[k] = {'navn': t.get('navn') or '', 'fra': t['fra'], 'power': [pg, pn], 'kryss': len(ts),
              'forste_dager_for': round((start - ts[0]) / 864e5, 1) if ts else None,
              'andel_avreisedagen': round(sum(x >= start for x in ts) / len(ts), 2) if ts else None, 'ts': iso}

linje = {'power': [g, n], 'igjen': [t for t, _ in igjen][:6], 'igjen_min': igjen_min, 'nivaa': nivaa, 'tur': for_tur[1] if for_tur else None, 'start': for_tur[0].isoformat() if for_tur else None, 'erTur': bool(for_tur and for_tur[3]), 'varslet': varsle, 'ts': iso}
if SKRIV:
    liste = innst.get('varsler') or []; par = list(enumerate(liste)) if isinstance(liste, list) else list(liste.items())
    ix = next((i for i, x in par if x and x.get('id') == 'pakkeklar'), None)
    if ix is None: ix = max((int(i) for i, _ in par), default=-1) + 1
    if ix is not None and (varsle or any(x and x.get('id') == 'pakkeklar' for _, x in par)):
        kall(f'innstillinger/varsler/{ix}', 'PATCH', v)
        les = kall(f'innstillinger/varsler/{ix}'); assert les['id'] == 'pakkeklar' and les['aktiv'] == varsle, 'varselet ble ikke skrevet'
    kall(f'historikk/pakkeklar/{I_DAG.isoformat()}', 'PUT', linje)
    for k, x in nye.items(): kall(f'historikk/turer/{k}', 'PUT', x)
print(json.dumps({'dato': I_DAG.isoformat(), **linje, 'varsel': v if varsle else None, 'nye_turer': nye,
                  'turer_i_historikken': {**(hist.get('turer') or {}), **nye}, 'laering': hist.get('laering') or {}, 'skrevet': SKRIV}, ensure_ascii=False, indent=1))
