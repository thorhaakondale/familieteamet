/* Speiler Ukesmenyen (claude.ai-dashbordet) til Kjøkken-appen. Ukesmenyen er alltid originalen; appen er bare en visning.

   Bruk:  KJOKKEN_BASE="<firebase>/fam/<kode>" node speil.mjs <mappe> [--skriv]
   Mappa inneholder råfilene fra Ukesmenyen:
     ukesmeny.html          siden selv (regnereglene for handlelista hentes herfra, så tallene alltid er like)
     *.txt                  db-samlingene menyuker, uker, menyvarer og fotobank (én JSON-linje per dokument),
                            med samlingens navn først i filnavnet: menyuker.txt, uker.txt, menyvarer.txt, fotobank*.txt
   Uten --skriv vises bare hva som ville blitt endret. Mangler det bilder, skrives «MANGLER BILDER: …» —
   hent dem fra fotobank/<nøkkel>, legg dem i fotobank-ekstra.txt og kjør på nytt.
   Familiekoden står aldri i repoet: den kommer inn med KJOKKEN_BASE. Skriver bare til kjokken/meny, kjokken/bilder
   og kjokken/status — aldri til kjokken/haker, som er familiens egne kryss. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

const [mappe, ...flagg] = process.argv.slice(2);
const SKRIV = flagg.includes('--skriv');
const BASE = (process.env.KJOKKEN_BASE || '').replace(/\/$/, '');
if (!mappe || !/\/fam\/[^/]{12,}$/.test(BASE)) { console.error('Mangler mappe eller KJOKKEN_BASE'); process.exit(2); }

/* ---- les samlingene ---- */
const samling = navn => {
  const ut = {};
  for (const f of fs.readdirSync(mappe).filter(f => new RegExp('^' + navn + '.*\\.txt$').test(f)).sort())
    for (const l of fs.readFileSync(path.join(mappe, f), 'utf8').split('\n')) {
      if (!l.startsWith('{')) continue;
      const o = JSON.parse(l);
      if (o.id && o.data) ut[o.id.split('/').pop()] = o.data;
    }
  return ut;
};
const menyuker = samling('menyuker'), uker = samling('uker'), menyvarer = samling('menyvarer'), foto = samling('fotobank');
if (!Object.keys(menyuker).length) { console.error('Fant ingen menyuker — stopper uten å skrive'); process.exit(2); }
if (!foto._kart) { console.error('Fant ikke fotobank/_kart — stopper uten å skrive'); process.exit(2); }

/* ---- regnereglene fra siden ---- */
const html = fs.readFileSync(path.join(mappe, 'ukesmeny.html'), 'utf8');
const fra = html.indexOf('/* ============ DATA'), til = html.indexOf('/* ============ BOOT');
if (fra < 0 || til < fra) { console.error('Ukesmenyen er bygget om — finner ikke regnereglene. Stopper uten å skrive'); process.exit(2); }
const iDag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date());
process.env.TZ = 'Europe/Oslo';
const ctx = vm.createContext({ console, Intl });
vm.runInContext(html.slice(fra, til), ctx, { timeout: 5000 });
ctx.inn = JSON.stringify({ menyuker, uker, menyvarer });
const menyer = JSON.parse(vm.runInContext(`(function(){
  var I=JSON.parse(inn);
  Object.keys(I.menyuker).forEach(function(id){ var w=normUke(id,I.menyuker[id]); if(w) settInnUke(w); });
  var pr=(I.menyvarer.basis||{}).priser||{}; BASIS.forEach(function(b){ if(typeof pr[b[0]]==='number') b[2]=pr[b[0]]; });
  FERIER=((I.menyvarer.ferie||{}).perioder||[]).filter(function(x){return x&&x.fra&&x.til;});
  UKER.forEach(function(u){ fromDoc(u,I.uker[u.id]||null); });
  return JSON.stringify(UKER.filter(function(u){ return I.menyuker[u.id]; }).map(function(u){
    cur=u; var T=turer(u);
    var need=items(u).filter(function(it){ return vstate(u,it)!=='har'; });
    var liste=T.map(function(t){
      var nt=need.filter(function(it){ return !t.k||it.tur===t.k; }), soner=[];
      ZONEORD.forEach(function(z){ var v=slaaSammen(nt.filter(function(it){return it.sone===z;})); if(!v.length) return;
        soner.push({navn:ZONER[z],varer:v.map(function(x){ return {navn:x.navn,mg:x.mg||'',skap:/skapet/.test(x.kilde||''),notat:x.notat||'',
          dager:DAGKODER.filter(function(k){return (x.dager||'').split('+').indexOf(k)>=0;}).map(function(k){return DAGKORT[k];}).join(', '),
          kjopt:x.ids.every(function(id){ return st(u).varer[id]==='kurv'; })}; })}); });
      var egne=egneFor(u).filter(function(e){ return T.length<2||(e.tur||T[0].k)===t.k; });
      if(egne.length) soner.unshift({navn:'✏️ Egne varer',varer:egne.map(function(e){ return {navn:e.t,mg:'',skap:false,notat:'',dager:'',kjopt:e.k==='kurv'}; })});
      return {k:t.k,navn:t.navn,soner:soner}; });
    var tt=tidType(u);
    return {id:u.id,start:u.start,slutt:slutt(u),tittel:tt?tt.ik+' '+spenn(u):'Uke '+u.uke,type:tt?tt.k:'',tips:(u.handel&&u.handel.tips)||'',liste:liste,
      dessert:u.dessert?{navn:u.dessert.navn||'',iMiddag:!!u.dessert.iMiddag}:null,
      dager:u.dager.map(function(d){ var r=d.rec, lages=!!(r&&r.tid&&r.tid!=='—'); return {d:d.d,dt:d.dt,navn:kortNavn(d),rett:d.rett,tid:lages?(r.tid_alene||fmtTid(r.tid)):'',start:lages?(d.start||'Middag kl. 16:30'):'',ikon:(r&&r.ikon)||'🍽️',hytte:(d.tags||[]).indexOf('hytte')>=0,
        rec:lages?r:null}; })};
  }));
})()`, ctx, { timeout: 10000 }));

/* ---- ta med det appen trenger, ikke mer ---- */
const REC = ['mal', 'temp', 'utstyr', 'deler', 'flyt', 'frem', 'husk', 'fordeling', 'utenDelnr', 'porsj', 'tid_to'];
const fraDato = new Date(Date.parse(iDag) - 7 * 864e5).toISOString().slice(0, 10);
const med = menyer.filter(u => u.slutt >= fraDato);
const kart = foto._kart.kart || {}, bilder = {}, mangler = new Set();
const stiBilder = await (await fetch(BASE + '/kjokken/bilder.json?shallow=true')).json() || {};
const finnes = Object.keys(stiBilder), brukt = new Set();
for (const u of med) for (const d of u.dager) {
  if (d.rec) {
    const r = {}; for (const k of REC) if (d.rec[k] != null && d.rec[k] !== '' && !(Array.isArray(d.rec[k]) && !d.rec[k].length)) r[k] = d.rec[k];
    if (!(d.rec.deler && d.rec.deler.length)) for (const k of ['ingr', 'steg', 'forb']) r[k] = d.rec[k] || [];
    d.rec = r;
  }
  const n = kart['rec-' + u.id + '-' + d.dt]; if (!n) continue;
  if (foto[n] && /^data:image\//.test(foto[n].d || '')) {
    const id = n.replace(/[.$#[\]/]/g, '-') + '~' + createHash('md5').update(foto[n].d).digest('hex').slice(0, 8);
    d.bilde = id; bilder[id] = foto[n].d; brukt.add(id);
  } else {
    const gml = finnes.find(x => x.startsWith(n + '~')); if (gml) { d.bilde = gml; brukt.add(gml); } else mangler.add(n);
  }
}
if (mangler.size) console.log('MANGLER BILDER: ' + [...mangler].join(', '));
if (!med.some(u => u.start <= iDag && u.slutt >= iDag)) console.log('OBS: ingen meny dekker dagen i dag (' + iDag + ')');

/* ---- sammenlign og skriv ---- */
const gml = await (await fetch(BASE + '/kjokken/meny.json')).json() || {};
const meny = {}; let endret = [];
for (const u of med) { const j = JSON.stringify(u); meny[u.id] = { start: u.start, j }; if (!gml[u.id] || gml[u.id].j !== j) endret.push(u.id); }
const bort = Object.keys(gml).filter(k => !meny[k]), nyeB = Object.keys(bilder).filter(k => !finnes.includes(k)), bortB = finnes.filter(k => !brukt.has(k));
console.log(`Perioder: ${med.map(u => u.id).join(' ')} · endret: ${endret.join(' ') || 'ingen'} · ut: ${bort.join(' ') || 'ingen'} · nye bilder: ${nyeB.length} · bilder ut: ${bortB.length}`);
if (!SKRIV) { console.log('Tørrkjøring — ingenting skrevet'); process.exit(0); }
const send = async (sti, metode, body) => { const r = await fetch(BASE + '/kjokken/' + sti + '.json?print=silent', { method: metode, body: JSON.stringify(body) }); if (!r.ok) throw new Error(sti + ' → ' + r.status); };
for (const k of nyeB) await send('bilder/' + encodeURIComponent(k), 'PUT', bilder[k]);
const p = {}; endret.forEach(k => { p[k] = meny[k]; }); bort.forEach(k => { p[k] = null; });
if (Object.keys(p).length) await send('meny', 'PATCH', p);
if (bort.length) await send('haker', 'PATCH', Object.fromEntries(bort.map(k => [k, null])));
for (const k of bortB) await send('bilder/' + encodeURIComponent(k), 'DELETE');
await send('status', 'PUT', { ts: new Date().toISOString() });
const les = await (await fetch(BASE + '/kjokken/meny.json')).json() || {};
const feil = med.filter(u => !les[u.id] || les[u.id].j !== meny[u.id].j).map(u => u.id);
if (feil.length) { console.error('FEIL: lest tilbake ulikt for ' + feil.join(' ')); process.exit(1); }
console.log('Skrevet og lest tilbake: alt likt');
