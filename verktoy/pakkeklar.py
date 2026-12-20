#!/usr/bin/env python3
"""Pakkeklar (Thor 20.12.2026): er vi der vi skal være før en tur?
Leser power-øktene og turene, skriver historikk og slår ETT varsel av eller på. Lager aldri lapper.
Bruk: FT_BASE=<familiens base> python3 pakkeklar.py [--dato ÅÅÅÅ-MM-DD] [--skriv]
Skriver bare til historikk/pakkeklar, historikk/turer og varselet med id «pakkeklar»."""
import json, os, sys, urllib.request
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
ferie, forste = innst.get('ferie') or [], date(2026, 12, 1)  # øktene ble lagt inn 30.11.2026 om kvelden

def borte(d, p):
    if p in (frav.get(d.isoformat()) or {}): return True
    return any(t and t.get('aktiv') is not False and t.get('type') != 'dag' and t.get('fra') and p in (t.get('hvem') or [])
               and t['fra'] <= d.isoformat() <= (t.get('til') or t['fra']) for t in turer.values())

def power(slutt):
    """(gjort, planlagt) de sju dagene før datoen. Ferie og dager Anniken er borte, teller ikke."""
    g = n = 0
    for i in range(1, 8):
        d = slutt - timedelta(days=i)
        if d < forste or uke(d) in ferie or borte(d, 'anniken'): continue
        for oid in ('x-power-ann', 'x-power-ann-son'):
            o = oppg.get(oid) or {}
            if o.get('aktiv') is False or d.weekday() not in (o.get('dager') or []): continue
            n += 1; pre = f'{oid}|{d.weekday()}|'
            g += any(k.startswith(pre) and v for k, v in ((uker.get(uke(d)) or {}).get('gjort') or {}).items())
    return g, n

g, n = power(I_DAG); nivaa = 'ukjent' if not n else 'ok' if g * 2 >= n else 'bak'
pakk = sorted(((date.fromisoformat(t['fra']), k, t) for k, t in turer.items() if t and t.get('fra')
               and t.get('aktiv') is not False and t.get('type') != 'dag'), key=lambda x: x[0])
for_tur = next(((f, k, t) for f, k, t in pakk if 2 <= (f - I_DAG).days <= 5), None)
alt = {h.get('tur') for dato, h in (hist.get('pakkeklar') or {}).items() if h and h.get('varslet') and dato != I_DAG.isoformat()}
varsle = bool(for_tur and nivaa == 'bak' and for_tur[1] not in alt)
iso = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
v = {'id': 'pakkeklar', 'aktiv': False, 'by': 'bjorn', 'ts': iso}
if varsle:
    # tirsdag: samme kveld. Fredag: lørdag formiddag, så helga kan brukes.
    naar, tid = (I_DAG + timedelta(days=1), '10:00') if I_DAG.weekday() == 4 else (I_DAG, '19:30')
    f, _, t = for_tur
    v.update(aktiv=True, navn='Klare for turen? 🧺', tags='basket', prio=3, tid=tid, dager=[naar.weekday()], til=['thor', 'anniken'],
             tekst=f"{t.get('navn') or 'Turen'} starter {DAGER[f.weekday()]}. Skittentøyet er ikke krysset av den siste uka. "
                   f"En maskin i {'dag' if tid == '10:00' else 'kveld'}, så er klærne rene til pakkingen. Er det gjort, er dere i rute.")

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

linje = {'power': [g, n], 'nivaa': nivaa, 'tur': for_tur[1] if for_tur else None, 'varslet': varsle, 'ts': iso}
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
                  'turer_i_historikken': {**(hist.get('turer') or {}), **nye}, 'skrevet': SKRIV}, ensure_ascii=False, indent=1))
