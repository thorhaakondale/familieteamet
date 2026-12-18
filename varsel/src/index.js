/* Varsel — egen push-tjeneste for Livskraft (og senere Familieteamet).
   Appen bestiller «send denne meldingen om N sekunder»; et Durable Object per enhet holder abonnementet og
   én alarm. Når alarmen går, sendes en Web Push-melding til telefonen. Varselet vises med appens eget ikon,
   også på Apple Watch, og et trykk åpner appen. Ingen navn eller familiekode lagres — bare en tilfeldig
   enhets-id, push-abonnementet og neste melding. */
import { DurableObject } from 'cloudflare:workers';
import { sendPush, offentligNokkel } from './webpush.js';

const PUSH_VERTER = [/^web\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

function cors(req, env) {
  const o = req.headers.get('Origin') || '';
  const lov = (env.ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return {
    'Access-Control-Allow-Origin': lov.includes(o) ? o : lov[0] || '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
const svar = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', ...h } });
const gyldigDev = d => typeof d === 'string' && /^[A-Za-z0-9_-]{16,64}$/.test(d);
function gyldigUrl(u, env) {
  if (typeof u !== 'string' || u.length > 500) return false;
  return (env.ORIGINS || '').split(',').map(s => s.trim()).some(o => o && u.startsWith(o + '/'));
}
function gyldigSub(s, env) {
  try {
    if (!s || !s.endpoint || !s.keys || !s.keys.p256dh || !s.keys.auth) return false;
    const u = new URL(s.endpoint);
    if (env.TEST === '1' && u.hostname === '127.0.0.1') return true;
    return u.protocol === 'https:' && PUSH_VERTER.some(r => r.test(u.hostname));
  } catch { return false; }
}
const gyldigLes = l => typeof l === 'string' && /^[A-Za-z0-9_-]{20,64}$/.test(l);
const kort = (s, n) => String(s || '').slice(0, n);

export default {
  async fetch(req, env) {
    const h = cors(req, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    const url = new URL(req.url);
    try {
      if (req.method === 'GET' && url.pathname === '/vapid') {
        return svar({ key: offentligNokkel(JSON.parse(env.VAPID_JWK)) }, 200, h);
      }
      if (req.method === 'GET' && url.pathname === '/helse') return svar({ ok: true }, 200, h);
      // Familieteamet: ntfy-lik kanal per person (/k/<emne>[/<seq>]) — samme spørring som ntfy, så appen bare bytter adresse.
      const km = /^\/k\/([A-Za-z0-9_-]{8,64})(?:\/([A-Za-z0-9_-]{1,64}))?(?:\/(json|delete|abonner|status|test|avmeld|fokus))?$/.exec(url.pathname);
      if (km) {
        let [, kanal, seq, ekstra] = km;
        if (!ekstra && ['json', 'abonner', 'status', 'test', 'avmeld', 'delete', 'fokus'].includes(seq)) { ekstra = seq; seq = undefined; }
        const ks = env.KANAL.get(env.KANAL.idFromName(kanal));
        await ks.settNavn(kanal);
        if (req.method === 'GET' && ekstra === 'json' && !seq) return new Response(await ks.liste(), { status: 200, headers: { 'Content-Type': 'application/x-ndjson', ...h } });
        if ((req.method === 'DELETE' && !ekstra) || (req.method === 'GET' && ekstra === 'delete')) {
          if (!seq) return svar({ feil: 'seq' }, 400, h);
          return svar(await ks.slett(seq), 200, h);
        }
        if (req.method === 'POST' && ekstra === 'abonner') {
          const b = await req.json().catch(() => null);
          if (!b || !gyldigSub(b.sub, env)) return svar({ feil: 'sub' }, 400, h);
          return svar(await ks.abonner(b.sub, kort(b.enhet, 40)), 200, h);
        }
        if (req.method === 'POST' && ekstra === 'avmeld') { const b = await req.json().catch(() => ({})); return svar(await ks.avmeld(b && b.sub && b.sub.endpoint), 200, h); }
        if (req.method === 'POST' && ekstra === 'fokus') { // dagens fokus til widgeten: skrives med kanalen (hemmelig), leses med en egen lese-id
          const t = await req.text(); if (t.length > 16000) return svar({ feil: 'for stor' }, 400, h);
          const b = (() => { try { return JSON.parse(t) } catch { return null } })();
          if (!b || !gyldigLes(b.les) || typeof b.data !== 'object') return svar({ feil: 'les' }, 400, h);
          const fs = env.KANAL.get(env.KANAL.idFromName('f:' + b.les));
          return svar(await fs.settFokus(b.data), 200, h);
        }
        if (req.method === 'POST' && ekstra === 'status') return svar(await ks.status(), 200, h);
        if (req.method === 'POST' && ekstra === 'test') { const b = await req.json().catch(() => ({})); return svar(await ks.sendNa({ tittel: 'Familieteamet', tekst: kort(b.tekst || 'Testvarsel fra Familieteamet. Trykk på meg — da åpnes Familieteamet.', 200), url: gyldigUrl(b.url, env) ? b.url : '' }), 200, h); }
        if (req.method === 'POST' && !ekstra) {
          const tekst = kort(await req.text(), 400);
          const q = url.searchParams;
          let naar = 0; const d = q.get('delay') || q.get('at') || '';
          if (/^\d{9,11}$/.test(d)) naar = Number(d) * 1000; else if (/^\d+s$/.test(d)) naar = Date.now() + parseInt(d) * 1000; else if (/^\d+m$/.test(d)) naar = Date.now() + parseInt(d) * 60000;
          if (naar && naar > Date.now() + 30 * 86400000) return svar({ feil: 'for langt fram' }, 400, h);
          const click = q.get('click') || '';
          const m = { tittel: kort(q.get('title') || 'Familieteamet', 120), tekst, url: gyldigUrl(click, env) ? click : '', tags: kort(q.get('tags'), 60), prio: Number(q.get('priority') || 3) };
          return svar(await ks.legg(seq || '', naar, m), 200, h);
        }
        return svar({ feil: 'ukjent' }, 404, h);
      }
      const fm = /^\/f\/([A-Za-z0-9_-]{20,64})$/.exec(url.pathname);
      if (fm && req.method === 'GET') { const fs = env.KANAL.get(env.KANAL.idFromName('f:' + fm[1])); const d = await fs.hentFokus(); /* 200 også når tom: iPhonen avviser en widget som får 4xx ved installering */ return svar(d || { tom: true, dager: [] }, 200, { ...h, 'Cache-Control': 'no-store' }); }
      if (req.method !== 'POST') return svar({ feil: 'ukjent' }, 404, h);
      const b = await req.json().catch(() => null);
      if (!b || !gyldigDev(b.dev)) return svar({ feil: 'dev' }, 400, h);
      const stub = env.ENHET.get(env.ENHET.idFromName(b.dev));
      switch (url.pathname) {
        case '/abonner':
          if (!gyldigSub(b.sub, env)) return svar({ feil: 'sub' }, 400, h);
          return svar(await stub.abonner(b.sub, kort(b.app, 20)), 200, h);
        case '/plan': {
          const sek = Number(b.sek);
          if (!(sek >= 1 && sek <= 6 * 3600)) return svar({ feil: 'sek' }, 400, h);
          if (b.url && !gyldigUrl(b.url, env)) return svar({ feil: 'url' }, 400, h);
          return svar(await stub.plan(sek, { tittel: kort(b.tittel, 60), tekst: kort(b.tekst, 200), url: b.url || '', tag: kort(b.tag, 40) }), 200, h);
        }
        case '/avlys': return svar(await stub.avlys(typeof b.id === 'string' ? b.id.slice(0, 64) : ''), 200, h);
        case '/test': return svar(await stub.sendNa({ tittel: kort(b.tittel || 'Livskraft', 60), tekst: kort(b.tekst || 'Testvarsel — virker det, er alt klart.', 200), url: gyldigUrl(b.url, env) ? b.url : '', tag: 'test' }), 200, h);
        case '/status': return svar(await stub.status(), 200, h);
        default: return svar({ feil: 'ukjent' }, 404, h);
      }
    } catch (e) {
      return svar({ feil: 'intern', melding: String(e && e.message || e).slice(0, 200) }, 500, h);
    }
  },
};

export class Enhet extends DurableObject {
  async logg(hva, data) { // de siste 12 hendelsene per telefon — vises i appen under «Sjekk varslene»
    const l = (await this.ctx.storage.get('logg')) || [];
    l.unshift({ t: Date.now(), hva, ...(data || {}) });
    await this.ctx.storage.put('logg', l.slice(0, 12));
  }
  async abonner(sub, app) {
    await this.ctx.storage.put('sub', sub);
    await this.ctx.storage.put('app', app || '');
    return { ok: true };
  }
  async plan(sek, melding) {
    if (!(await this.ctx.storage.get('sub'))) return { ok: false, feil: 'ikke abonnert' };
    const id = crypto.randomUUID();
    const naar = Date.now() + sek * 1000;
    await this.ctx.storage.put('jobb', { id, naar, ...melding });
    await this.ctx.storage.setAlarm(naar);
    await this.logg('plan', { sek, id: id.slice(0, 8) });
    return { ok: true, id, naar };
  }
  async avlys(id) {
    // Med id: avlys bare den jobben — en avlysning som kommer fram etter en ny bestilling, rører ikke den nye.
    if (id) { const j = await this.ctx.storage.get('jobb'); if (!j || j.id !== id) { await this.logg('avlys-ignorert', { id: id.slice(0, 8) }); return { ok: true, uendret: true }; } }
    await this.logg('avlys', { id: (id || '').slice(0, 8) });
    await this.ctx.storage.delete('jobb');
    await this.ctx.storage.deleteAlarm();
    return { ok: true };
  }
  async status() {
    return { abonnert: !!(await this.ctx.storage.get('sub')), app: await this.ctx.storage.get('app'), jobb: await this.ctx.storage.get('jobb') || null, sist: await this.ctx.storage.get('sist') || null, alarm: await this.ctx.storage.getAlarm(), logg: (await this.ctx.storage.get('logg')) || [] };
  }
  async sendNa(melding) {
    const sub = await this.ctx.storage.get('sub');
    if (!sub) return { ok: false, feil: 'ikke abonnert' };
    // Deklarativ Web Push (WebKit, iOS 18.4+): iOS viser varselet selv og åpner «navigate» ved trykk, uten å være
    // avhengig av service workeren. Eldre iOS og andre nettlesere sender meldingen til service workeren, som viser den.
    const data = { web_push: 8030, notification: { title: melding.tittel || 'Livskraft', body: melding.tekst || '', navigate: melding.url || this.env.VAPID_SUB, tag: melding.tag || 'varsel', silent: false, lang: 'nb' } };
    const r = await sendPush(sub, data, JSON.parse(this.env.VAPID_JWK), this.env.VAPID_SUB, { ttl: 120 } /* ingen Topic-hode: Apple avviste «pause» med BadWebPushTopic (18.12.2026). Taggen i meldingen holder varslene samlet på telefonen. */);
    const sist = { ts: Date.now(), status: r.status, tekst: r.tekst };
    await this.logg('sendt', { status: r.status, tag: melding.tag || '', feil: r.tekst ? r.tekst.slice(0, 80) : undefined });
    await this.ctx.storage.put('sist', sist);
    if (r.status === 404 || r.status === 410) await this.ctx.storage.delete('sub'); // abonnementet er borte (appen slettet / varsler slått av)
    return { ok: r.status >= 200 && r.status < 300, ...sist };
  }
  async alarm() {
    const jobb = await this.ctx.storage.get('jobb');
    await this.logg('alarm', { harJobb: !!jobb });
    if (!jobb) return;
    await this.ctx.storage.delete('jobb');
    const r = await this.sendNa(jobb);
    if (!r.ok && r.status >= 500) throw new Error('push ' + r.status); // 5xx: Cloudflare prøver alarmen på nytt (2 s, 4 s …)
  }
}


/* ---------- Kanal: Familieteamet (en per person, nøkkel = personens hemmelige emne) ----------
   Holder alle planlagte varsler for personen (seq → melding), alle telefonene som har slått på varsler,
   og én alarm for det neste varselet. Har kanalen ingen telefoner når et varsel skal ut, logges det som ikke levert (ntfy er faset ut)
   */
const PREFIKS = /^Familieteamet\s*·\s*/;
const EMOJI = { white_check_mark: '✅', bell: '🔔', alarm_clock: '⏰', spiral_calendar: '🗓️', fork_and_knife: '🍴', snowflake: '❄️', warning: '⚠️', tada: '🎉', house: '🏠', broom: '🧹' };
export class Kanal extends DurableObject {
  async logg(hva, data) {
    const l = (await this.ctx.storage.get('logg')) || [];
    l.unshift({ t: Date.now(), hva, ...(data || {}) });
    await this.ctx.storage.put('logg', l.slice(0, 20));
  }
  async settNavn(k) { if ((await this.ctx.storage.get('kanal')) !== k) await this.ctx.storage.put('kanal', k); }
  async abonner(sub, enhet) {
    const subs = (await this.ctx.storage.get('subs')) || {};
    subs[sub.endpoint] = { sub, enhet: enhet || '', ts: Date.now() };
    await this.ctx.storage.put('subs', subs);
    await this.logg('abonner', { enhet: enhet || '', antall: Object.keys(subs).length });
    return { ok: true, antall: Object.keys(subs).length };
  }
  async settFokus(data) { await this.ctx.storage.put('fokus', { ...data, mottatt: Date.now() }); return { ok: true }; }
  async hentFokus() { return (await this.ctx.storage.get('fokus')) || null; }
  async avmeld(endpoint) {
    const subs = (await this.ctx.storage.get('subs')) || {};
    if (endpoint) delete subs[endpoint];
    await this.ctx.storage.put('subs', subs);
    return { ok: true, antall: Object.keys(subs).length };
  }
  async neste() {
    const alle = await this.ctx.storage.list({ prefix: 'm:' });
    let min = 0;
    for (const v of alle.values()) if (v.naar && (!min || v.naar < min)) min = v.naar;
    if (min) await this.ctx.storage.setAlarm(Math.max(min, Date.now() + 50)); else await this.ctx.storage.deleteAlarm();
  }
  async legg(seq, naar, m) {
    const id = seq || crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    if (!naar || naar <= Date.now() + 1000) { const r = await this.sendNa(m); return { id, sequence_id: id, time: Math.floor(Date.now() / 1000), event: 'message', ...r }; }
    await this.ctx.storage.put('m:' + id, { id, naar, ...m });
    await this.neste();
    await this.logg('plan', { id: id.slice(0, 24), om: Math.round((naar - Date.now()) / 60000) + ' min' });
    return { id, sequence_id: id, time: Math.floor(naar / 1000), event: 'message' };
  }
  async slett(seq) {
    const fantes = !!(await this.ctx.storage.get('m:' + seq));
    await this.ctx.storage.delete('m:' + seq);
    await this.neste();
    await this.logg('avlys', { id: seq.slice(0, 24), fantes });
    return { ok: true, id: seq, fantes };
  }
  async liste() {
    const alle = await this.ctx.storage.list({ prefix: 'm:' });
    const ut = [];
    for (const v of alle.values()) if (v.naar) ut.push(JSON.stringify({ id: v.id, sequence_id: v.id, event: 'message', time: Math.floor(v.naar / 1000), title: v.tittel, message: v.tekst, click: v.url || undefined }));
    return ut.join('\n') + (ut.length ? '\n' : '');
  }
  async status() {
    const subs = (await this.ctx.storage.get('subs')) || {};
    const alle = await this.ctx.storage.list({ prefix: 'm:' });
    const plan = [...alle.values()].sort((a, b) => a.naar - b.naar).slice(0, 8).map(v => ({ naar: v.naar, tittel: v.tittel, tekst: (v.tekst || '').slice(0, 60) }));
    return { telefoner: Object.values(subs).map(s => s.enhet || '?'), planlagt: alle.size, neste: plan, alarm: await this.ctx.storage.getAlarm(), logg: (await this.ctx.storage.get('logg')) || [] };
  }
  async sendNa(m) {
    const subs = (await this.ctx.storage.get('subs')) || {};
    let tittel = String(m.tittel || 'Familieteamet').replace(PREFIKS, '') || 'Familieteamet';
    // v1.109.1: varsler bestilt før 18.12.2026 kl. 20 har «Huskelapp»/«Påminnelse» som overskrift og beskjeden under — snu dem ved utsending
    const gml = /^(Huskelapp|Påminnelse)(?: fra (.+))?$/.exec(tittel.trim());
    if (gml && m.tekst) { const ik = gml[1] === 'Huskelapp' ? '📌' : '🔔', fra = gml[2] ? 'fra ' + gml[2] : '', navn = String(m.tekst).trim();
      if (navn.length <= 38) { tittel = ik + ' ' + navn; m = { ...m, tekst: fra || gml[1], tags: '' }; } else { tittel = ik + ' ' + (fra || gml[1]); m = { ...m, tekst: navn, tags: '' }; } }
    const emoji = (m.tags || '').split(',').map(t => EMOJI[t.trim()]).filter(Boolean)[0];
    const harEmoji = /^[\u2190-\u2BFF\u{1F000}-\u{1FAFF}]/u.test(tittel); // v1.109: ikonet står foran overskriften, ikke teksten
    const data = { web_push: 8030, notification: { title: (emoji && !harEmoji ? emoji + ' ' : '') + tittel, body: (m.tekst || ''), navigate: m.url || this.env.FT_URL || this.env.VAPID_SUB, tag: 'ft-' + (m.id || Date.now()), silent: false, lang: 'nb' } };
    const jwk = JSON.parse(this.env.VAPID_JWK);
    let levert = 0; const svarkoder = [];
    for (const [ep, s] of Object.entries(subs)) {
      let r; try { r = await sendPush(s.sub, data, jwk, this.env.VAPID_SUB, { ttl: 600 }); } catch (e) { r = { status: 0, tekst: String(e).slice(0, 80) }; }
      svarkoder.push(r.status);
      if (r.status >= 200 && r.status < 300) levert++;
      if (r.status === 404 || r.status === 410) delete subs[ep];
    }
    await this.ctx.storage.put('subs', subs);
    const reserve = false; // ntfy er faset ut (Thor 18.12.2026): ingen telefon = ikke levert, bare logget
    await this.logg('sendt', { koder: svarkoder.join(','), levert, reserve: reserve || undefined, tekst: (m.tekst || '').slice(0, 40) });
    return { ok: levert > 0 || reserve, levert, reserve };
  }
  async alarm() {
    const alle = await this.ctx.storage.list({ prefix: 'm:' });
    const naa = Date.now() + 1500;
    await this.logg('alarm', { klare: [...alle.values()].filter(v => v.naar <= naa).length });
    for (const [k, v] of alle) if (v.naar <= naa) { await this.ctx.storage.delete(k); await this.sendNa(v); }
    await this.neste();
  }
}
