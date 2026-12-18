// Familieteamet-kanalen lokalt: ntfy-lik planlegging (seq, erstatt, slett, liste), flere telefoner, og ntfy som reserve uten telefoner.
import http from 'node:http';
import { b64u, fraB64u } from '../src/webpush.js';
const W = process.env.W || 'http://127.0.0.1:8787';
const te = new TextEncoder(), td = new TextDecoder();
let ok = 0, feil = 0; const sjekk = (n, c) => { c ? ok++ : feil++; console.log((c ? '✅ ' : '❌ ') + n); };
const vent = ms => new Promise(r => setTimeout(r, ms));
async function hkdf(salt, ikm, info, len) { const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8)); }
const cat = (...a) => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o };
async function telefon() { const ua = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']); return { ua, pub: new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey)), auth: crypto.getRandomValues(new Uint8Array(16)) }; }
const tlf = { a: await telefon(), b: await telefon() };
let mottatt = [], ntfy = [], kode = {};
const srv = http.createServer(async (req, res) => {
  const deler = []; for await (const d of req) deler.push(d); const body = new Uint8Array(Buffer.concat(deler));
  if (req.url.startsWith('/ntfy/')) { ntfy.push({ url: req.url, tekst: td.decode(body) }); res.writeHead(200); return res.end('{}'); }
  const hvem = req.url.split('/').pop(), t = tlf[hvem]; let n = null;
  try { const salt = body.slice(0, 16), idlen = body[20], asPub = body.slice(21, 21 + idlen), ct = body.slice(21 + idlen);
    const asKey = await crypto.subtle.importKey('raw', asPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const delt = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, t.ua.privateKey, 256));
    const ikm = await hkdf(t.auth, delt, cat(te.encode('WebPush: info\0'), t.pub, asPub), 32);
    const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
    const kk = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']);
    const klar = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, kk, ct)); n = JSON.parse(td.decode(klar.slice(0, klar.lastIndexOf(2)))).notification; } catch (e) {}
  mottatt.push({ hvem, t: Date.now(), n }); res.writeHead(kode[hvem] || 201); res.end();
}).listen(8790);
const K = 'ft-test-' + Math.random().toString(36).slice(2, 10), K2 = 'ft-tom-' + Math.random().toString(36).slice(2, 10);
const U = 'https://thorhaakondale.github.io/familieteamet/?p=thor';
const sub = h => ({ endpoint: 'http://127.0.0.1:8790/push/' + h, keys: { p256dh: b64u(tlf[h].pub), auth: b64u(tlf[h].auth) } });
const post = (sti, body, json) => fetch(W + sti, { method: 'POST', headers: json ? { 'Content-Type': 'application/json' } : {}, body: json ? JSON.stringify(body) : body }).then(async r => ({ s: r.status, j: await r.json().catch(() => null) }));
const om = s => Math.floor(Date.now() / 1000) + s;
const q = (tittel, d, click) => '?title=' + encodeURIComponent('Familieteamet · ' + tittel) + '&tags=bell&priority=4' + (d ? '&delay=' + d : '') + (click ? '&click=' + encodeURIComponent(click) : '');

sjekk('abonner telefon A', (await post(`/k/${K}/abonner`, { sub: sub('a'), enhet: 'Thor iPhone' }, true)).j.ok);
sjekk('abonner telefon B (samme person, to enheter)', (await post(`/k/${K}/abonner`, { sub: sub('b'), enhet: 'Thor iPad' }, true)).j.antall === 2);
let r = await post(`/k/${K}/x-lapp-1${q('Huskelapp', om(4), U)}`, 'Ta ut av fryseren'); sjekk('planlegg med seq (ntfy-format)', r.j.id === 'x-lapp-1' && r.j.sequence_id === 'x-lapp-1');
r = await post(`/k/${K}/x-lapp-1${q('Huskelapp', om(5), U)}`, 'Ta ut av fryseren (flyttet)'); sjekk('samme seq erstatter', r.j.id === 'x-lapp-1');
await post(`/k/${K}/x-lapp-2${q('Huskelapp', om(4), U)}`, 'Skal avlyses');
await post(`/k/${K}/x-lapp-3${q('Huskelapp', om(4), U)}`, 'Skal avlyses via GET');
const liste = await fetch(`${W}/k/${K}/json?poll=1&sched=1`).then(r => r.text());
const linjer = liste.trim().split('\n').map(l => JSON.parse(l));
sjekk('lista har 3 planlagte, i ntfy-format', linjer.length === 3 && linjer.every(m => m.event === 'message' && m.sequence_id && m.time > Date.now() / 1000 && m.title.startsWith('Familieteamet · Huskelapp')));
const fetchDel = await fetch(`${W}/k/${K}/x-lapp-2`, { method: 'DELETE', headers: { Origin: 'https://thorhaakondale.github.io' } }).then(r => r.json());
sjekk('DELETE avlyser', fetchDel.fantes === true);
sjekk('GET …/delete avlyser (reserveveien)', (await fetch(`${W}/k/${K}/x-lapp-3/delete`).then(r => r.json())).fantes === true);
await vent(6500);
const a = mottatt.filter(m => m.hvem === 'a'), b = mottatt.filter(m => m.hvem === 'b');
sjekk('bare det flyttede varselet kom, på begge enhetene', a.length === 1 && b.length === 1 && a[0].n.body.includes('flyttet'));
sjekk('tittel uten «Familieteamet ·», emoji fra tags, lenke åpner appen', a[0].n.title === 'Huskelapp' && a[0].n.body.startsWith('🔔') && a[0].n.navigate === U);
sjekk('lista er tom etterpå', (await fetch(`${W}/k/${K}/json?poll=1&sched=1`).then(r => r.text())).trim() === '');
mottatt = []; r = await post(`/k/${K}${q('Ferdig for i dag', null, U)}`, 'Alt gjort 🎉'); sjekk('uten delay: sendes med en gang til begge', mottatt.length === 2 && r.j.levert === 2);
mottatt = []; kode.b = 410; await post(`/k/${K}${q('X', null)}`, 'x'); const st = await post(`/k/${K}/status`, {}, true);
sjekk('telefon som er borte (410) fjernes, den andre beholdes', st.j.telefoner.length === 1 && st.j.telefoner[0] === 'Thor iPhone');
ntfy = []; r = await post(`/k/${K2}${q('Huskelapp', null, U)}`, 'Ingen telefon ennå');
sjekk('kanal uten telefoner: varselet går til ntfy i stedet (reserve)', ntfy.length === 1 && ntfy[0].url.includes(K2) && ntfy[0].tekst === 'Ingen telefon ennå' && r.j.reserve === true);
sjekk('fremmed lenke i click blir ikke med', (await post(`/k/${K}${q('X', om(100), 'https://evil.example/')}`, 'x')).j.id && !(await fetch(`${W}/k/${K}/json`).then(r => r.text())).includes('evil'));
sjekk('ugyldig kanalnavn avvises', (await post(`/k/kort${q('X', null)}`, 'x')).s >= 400);
const LES = 'les' + 'x'.repeat(20) + Math.random().toString(36).slice(2, 8);
sjekk('fokus uten kanal kan ikke skrives (bare lese-id)', (await fetch(`${W}/f/${LES}`, { method: 'POST', body: '{}' })).status >= 400);
sjekk('ukjent lese-id gir tom liste (200)', (await fetch(`${W}/f/${LES}`).then(r => r.json())).tom === true);
r = await post(`/k/${K}/fokus`, { les: LES, data: { dato: '2026-12-18', igjen: 2, rader: [{ n: 'Test', t: '15:00' }] } }, true);
sjekk('fokus skrives via kanalen', r.j.ok === true);
const fk = await fetch(`${W}/f/${LES}`).then(r => r.json());
sjekk('fokus leses med lese-id', fk.igjen === 2 && fk.rader[0].n === 'Test' && fk.mottatt > 0);
sjekk('for kort lese-id avvises', (await post(`/k/${K}/fokus`, { les: 'kort', data: {} }, true)).s === 400);
srv.close(); console.log(`\nOK ${ok}  FEIL ${feil}`); process.exit(feil ? 1 : 0);
