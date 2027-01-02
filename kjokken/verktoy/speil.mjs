/* Speiler Ukesmenyen (claude.ai-dashbordet) til Kjøkken-appen. Ukesmenyen er alltid originalen; appen er bare en visning.

   Bruk:  KJOKKEN_BASE="<firebase>/fam/<kode>" node speil.mjs <mappe> [--skriv]
   Mappa inneholder råfilene fra Ukesmenyen:
     ukesmeny.html          siden selv (regnereglene for handlelista hentes herfra, så tallene alltid er like)
     *.txt                  db-samlingene menyuker, uker, menyvarer og fotobank (én JSON-linje per dokument),
                            med samlingens navn først i filnavnet: menyuker.txt, uker.txt, menyvarer.txt, fotobank*.txt
     kortbank.txt           valgfri: retter med fast:true og rec.ute blir oversikten «Fristet til å kjøpe ute?» (kjokken/fast).
                            Mangler fila, står den forrige oversikten urørt.
   Uten --skriv vises bare hva som ville blitt endret. Mangler det bilder, skrives «MANGLER BILDER: …» —
   hent dem fra fotobank/<nøkkel>, legg dem i fotobank-ekstra.txt og kjør på nytt.
   Familiekoden står aldri i repoet: den kommer inn med KJOKKEN_BASE. Skriver bare til kjokken/meny, kjokken/bilder,
   kjokken/tallerken (dagens porsjon til Thor og Anniken, som Livskraft viser) og kjokken/status — aldri til kjokken/haker og kjokken/skap, som er familiens egne kryss (de ryddes bare når perioden er over). */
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
const menyuker = samling('menyuker'), uker = samling('uker'), menyvarer = samling('menyvarer'), foto = samling('fotobank'), vurdering = samling('vurdering'), kortbank = samling('kortbank');
if (!Object.keys(menyuker).length) { console.error('Fant ingen menyuker — stopper uten å skrive'); process.exit(2); }
if (!foto._kart) { console.error('Fant ikke fotobank/_kart — stopper uten å skrive'); process.exit(2); }

/* ---- regnereglene fra siden ---- */
const html = fs.readFileSync(path.join(mappe, 'ukesmeny.html'), 'utf8');
const fra = html.indexOf('/* ============ DATA'), til = html.indexOf('/* ============ BOOT');
if (fra < 0 || til < fra) { console.error('Ukesmenyen er bygget om — finner ikke regnereglene. Stopper uten å skrive'); process.exit(2); }
const iDag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date());
process.env.TZ = 'Europe/Oslo';
function beregn(ukerX) {
  const ctx = vm.createContext({ console, Intl, document: {} });
  vm.runInContext(html.slice(fra, til), ctx, { timeout: 5000 });
  ctx.inn = JSON.stringify({ menyuker, uker: ukerX, menyvarer, vurdering });
  return JSON.parse(vm.runInContext(`(function(){
  var I=JSON.parse(inn);
  Object.keys(I.menyuker).forEach(function(id){ var w=normUke(id,I.menyuker[id]); if(w) settInnUke(w); });
  var pr=(I.menyvarer.basis||{}).priser||{}; BASIS.forEach(function(b){ if(typeof pr[b[0]]==='number') b[2]=pr[b[0]]; });
  FERIER=((I.menyvarer.ferie||{}).perioder||[]).filter(function(x){return x&&x.fra&&x.til;});
  UKER.forEach(function(u){ fromDoc(u,I.uker[u.id]||null); });
  VURD=I.vurdering||{};
  var BR=null; try{ var bo={hidden:true,innerHTML:''}; document.getElementById=function(){return bo;}; brukesFoer(); if(!bo.hidden&&bo.innerHTML) BR={u:(ukeFor(isoToday())||{}).id,h:bo.innerHTML}; }catch(e){}
  return JSON.stringify({brukes:BR,menyer:UKER.filter(function(u){ return I.menyuker[u.id]; }).map(function(u){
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
    /* skapsjekken tas i appen (Thor 20.12.2026): alle varelinjer med det Ukesmenyen mener dere har. Jule- og ferielistene får den også (Thor 22.12.2026), uten basisvarene når de ikke kjøpes (basisAv). */
    var sett={}, gn={}; grupperFor(u).forEach(function(g){ gn[g.k]=g.navn; });
    var subn={}; [PERSUB,UKESUB,HUSSUB].forEach(function(l){ l.forEach(function(x){ subn[x.k+'|'+(l===PERSUB?'per':l===UKESUB?'uke':'hus')]=x.n.replace(/&shy;/g,''); }); });
    var skap=items(u).filter(function(it){ return BASIS[0]&&it.sone&&it.navn&&!(u.basisAv&&['uke','per','hus','til'].indexOf(it.grp)>=0)&&(it.grp!=='uke'&&it.grp!=='per'&&it.grp!=='hus'&&it.grp!=='til'||GRUPPER.some(function(g){return g.k===it.grp;})); }).map(function(it){
      var L=delLinje(it.navn), a=antFor(u,it), k=it.grp+'_'+L.navn.toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60), k0=k;
      for(var i=2;sett[k];i++) k=k0+'-'+i; sett[k]=1;
      var o=it.o, ut={k:k,id:it.id,g:it.grp,z:it.sone,t:it.tur||T[0].k,nv:L.navn,bn:basNavn(it.navn),mg:(L.mg||'')+(!it.fast&&L.ford?(L.mg?' ('+L.ford+')':L.ford):''),har:vstate(u,it)==='har'};
      if(st(u).varer[it.id]==='kurv') ut.kj=1; ut.p=it.pris||0; if(/skapet/.test(L.kilde||'')) ut.sk=1; if(L.kilde) ut.ki=L.kilde; if(L.notat) ut.no=L.notat; if(it.merk) ut.me=it.merk;
      if(it.sub&&subn[it.sub+'|'+it.grp]) ut.s=subn[it.sub+'|'+it.grp];
      var dg=DAGKODER.filter(function(x){return String(it.dag||'').split('+').indexOf(x)>=0;}).map(function(x){return DAGKORT[x];}).join(', '); if(it.fast&&dg) ut.d=dg;
      if((it.grp==='per'||it.grp==='hus')&&it.iv){ var ps=perStatus(it,u); if(ps&&ps.k==='tom') ut.tom=1; }
      if(o){ ut.n0=o.n; ut.e=o.mid?(o.rest||''):(String(o.txt).replace(/^[\\d.,]+\\s*/,'')||'stk'); ut.oe=o.e; if(a&&a.endret) ut.n=a.n; }
      return ut; });
    var tt=tidType(u);
    return {id:u.id,start:u.start,slutt:slutt(u),tittel:tt?tt.ik+' '+spenn(u):'Uke '+u.uke,type:tt?tt.k:'',tips:(u.handel&&u.handel.tips)||'',liste:liste,
      skap:skap.length?skap:null,egne:egneFor(u),steg:{bestilt:(st(u).steg&&st(u).steg.bestilt)||null,meny:menyFor(u)},tak:u.basisAv?0:3400,gn:gn,soner:ZONEORD.map(function(z){return [z,ZONER[z]];}),
      dessert:u.dessert?{navn:u.dessert.navn||'',iMiddag:!!u.dessert.iMiddag}:null,
      dager:u.dager.map(function(d){ var r=d.rec, lages=!!(r&&r.tid&&r.tid!=='—'); return {d:d.d,dt:d.dt,navn:kortNavn(d),rett:d.rett,tid:lages?(r.tid_alene||fmtTid(r.tid)):'',start:lages?(d.start||'Middag kl. 16:30'):'',ikon:(r&&r.ikon)||'🍽️',hytte:(d.tags||[]).indexOf('hytte')>=0,lag:d.lag||'',vk:slug(d),vu:(VURD[slug(d)]&&VURD[slug(d)].av)||null,
        rec:lages?r:null}; })};
  })});
})()`, ctx, { timeout: 10000 }));
}
let { menyer, brukes } = beregn(uker);


/* ---- det familien har gjort i appen → tilbake til Ukesmenyen (Thor 22.12.2026: appen erstatter PC-dashbordet) ----
   Skapsjekk (kjokken/skap), egne varer (kjokken/egne), «bestilt» og Meny-sum (kjokken/steg) og vurderinger (kjokken/vurd).
   Endringene regnes inn med en gang (menyen regnes på nytt med dem), og legges i <mappe>/tilbake.json. Den som kjører,
   skriver hver av dem med db_write (op merge, path og data som i fila) — ellers mister Ukesmenyen læringen. */
const hent = async sti => (await (await fetch(BASE + '/kjokken/' + sti + '.json')).json()) || {};
const [skapApp, egneApp, stegApp, vurdApp] = await Promise.all(['skap', 'egne', 'steg', 'vurd'].map(hent));
const tilbake = [];
for (const u of menyer) {
  const naa = uker[u.id] || {}, data = {};
  const inn = skapApp[u.id];
  if (inn && u.skap) {
    const varer = {}, ant = {};
    for (const x of u.skap) { const s = inn[x.k]; if (!s) continue;
      const gml = (naa.varer || {})[x.id];
      if (typeof s.h === 'boolean') { if (s.h && gml !== 'har') varer[x.id] = 'har'; if (!s.h && gml !== 'trenger' && gml !== 'kurv') varer[x.id] = 'trenger'; }
      if (typeof s.n === 'number' && x.n0) { const g = ((naa.ant || {})[x.id] || {}).n; if (s.n === x.n0 ? g != null : g !== s.n) ant[x.id] = s.n === x.n0 ? null : { n: s.n, e: x.oe }; }
    }
    if (Object.keys(varer).length) data.varer = varer; if (Object.keys(ant).length) data.ant = ant;
  }
  const eg = egneApp[u.id];
  if (eg) { const ut = {}; for (const [id, e] of Object.entries(eg)) { if (!e || !e.t) continue; const g = (naa.egne || {})[id] || {};
      if (g.t !== e.t || (g.k || 'trenger') !== (e.k || 'trenger') || !!g.off !== !!e.off || (g.tur || '') !== (e.tur || '')) ut[id] = { t: String(e.t).slice(0, 80), tur: e.tur || '', k: e.k === 'kurv' ? 'kurv' : 'trenger', off: !!e.off }; }
    if (Object.keys(ut).length) data.egne = ut; }
  const sg = stegApp[u.id];
  if (sg) { const gb = ((naa.steg || {}).bestilt) || null;
    if (sg.bestilt && sg.bestilt.ts && !(gb && gb.ts)) data.steg = { bestilt: { ts: sg.bestilt.ts, av: sg.bestilt.av || 'app' } };
    if (sg.bestilt === false && gb && gb.ts) data.steg = { bestilt: { off: true, ts: 0 } };
    if (typeof sg.meny === 'number' && sg.meny >= 0 && naa.meny !== sg.meny) data.meny = sg.meny; }
  if (Object.keys(data).length) tilbake.push({ path: 'uker/' + u.id, data });
}
for (const [k, v] of Object.entries(vurdApp)) { if (!v || !v.av) continue; const g = vurdering[k] || {}, av = { ...(g.av || {}) }; let ny = false;
  for (const [h, sc] of Object.entries(v.av)) if ([1, 2, 3].includes(sc) && av[h] !== sc) { av[h] = sc; ny = true; }
  if (!ny) continue;
  tilbake.push({ path: 'vurdering/' + k, data: { av, score: Math.min(...Object.values(av)), navn: v.navn || g.navn || '', ikon: v.ikon || g.ikon || '🍽️', uke: v.uke || g.uke || 0, ts: v.ts || Date.now() } }); }
if (tilbake.length) { /* regn menyen på nytt med det familien har gjort i appen, så anslag og «trolig tomt» stemmer */
  const ny = JSON.parse(JSON.stringify(uker)), dyp = (m, d) => { for (const [k, v] of Object.entries(d)) { if (v && typeof v === 'object' && !Array.isArray(v)) { m[k] = m[k] && typeof m[k] === 'object' ? m[k] : {}; dyp(m[k], v); } else if (v === null) delete m[k]; else m[k] = v; } };
  for (const t of tilbake) { const [samling, id] = t.path.split('/'); if (samling === 'uker') { ny[id] = ny[id] || {}; dyp(ny[id], t.data); } else vurdering[id] = { ...(vurdering[id] || {}), ...t.data }; }
  for (const id of Object.keys(ny)) { const b = (ny[id].steg || {}).bestilt; if (b && b.off) delete ny[id].steg.bestilt; }
  ({ menyer, brukes } = beregn(ny));
}
fs.writeFileSync(path.join(mappe, 'tilbake.json'), JSON.stringify(tilbake, null, 1));
console.log('Fra appen tilbake til Ukesmenyen: ' + (tilbake.map(t => t.path + ' (' + Object.keys(t.data).join(', ') + ')').join(' · ') || 'ingenting nytt') + (tilbake.length ? ' — SKRIV tilbake.json MED db_write (merge)!' : ''));

/* ---- ta med det appen trenger, ikke mer ---- */
const REC = ['mal', 'temp', 'utstyr', 'deler', 'flyt', 'frem', 'husk', 'fordeling', 'utenDelnr', 'porsj', 'tid_to', 'ute'];
const fraDato = new Date(Date.parse(iDag) - 7 * 864e5).toISOString().slice(0, 10);
const med = menyer.filter(u => u.slutt >= fraDato);
for (const u of med) { if (!u.skap) { delete u.skap; delete u.gn; delete u.soner; } if (brukes && brukes.u === u.id) u.brukes = brukes.h; }
/* Thor 23.12.2026: «På tallerkenen» — porsjonen til Thor og Anniken fra dagens vekt-felt. Appene viser den som to kolonner. */
const tallerken = {};
for (const u of med) for (const d of u.dager) {
  const x = ((menyuker[u.id] || {}).dager || []).find(q => q.dt === d.dt) || {}, v = x.vekt || {};
  const ok = s => { s = String(s || '').trim(); return s && !/^—/.test(s) ? s : ''; }, tp = {};
  if (ok(v.thor)) { tp.t = ok(v.thor); if ((x.thor || [])[0]) tp.tg = x.thor[0]; }
  if (ok(v.ann)) { tp.a = ok(v.ann); if ((x.ann || [])[0]) tp.ag = x.ann[0]; }
  const f = ok(v.fritt).replace(/\s*\([^)]*\)/g, '').trim();
  if ((tp.t || tp.a) && f && !/regnet med|ingenting/i.test(f)) tp.f = f;
  if (tp.t || tp.a) d.tp = tp;
  tallerken[d.dt] = { n: d.navn, i: d.ikon, ...tp }; /* kcal bare til Livskraft, ikke til iPaden på kjøkkenet */
  if (tp.t && (x.thor || [])[1]) tallerken[d.dt].tk = x.thor[1];
  if (tp.a && (x.ann || [])[1]) tallerken[d.dt].ak = x.ann[1];
}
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
/* Thor 2.1.2027: hurtigmat hjemme, til når de er fristet til å kjøpe ute */
const gmlFast = await hent('fast');
let fast = null;
const gjenbruk = n => { const g = finnes.find(x => x.startsWith(n + '~')); if (g) brukt.add(g); return g; };
if (Object.keys(kortbank).length) {
  fast = Object.values(kortbank).filter(k => k.fast && k.rec && k.rec.ute && (k.rec.deler || []).length).map(k => {
    const r = {}; for (const x of REC) if (k.rec[x] != null && k.rec[x] !== '' && !(Array.isArray(k.rec[x]) && !k.rec[x].length)) r[x] = k.rec[x];
    const v = k.vekt || {}, d = { slug: k.slug, navn: k.rec.kort || k.rett, ikon: k.rec.ikon || '🍽️', tid: k.rec.tid_alene || k.tid || '', til: k.til || 5, type: k.type || 'varm', kjop: k.kjop || [], rec: r };
    if (v.thor && v.ann) d.tp = { t: v.thor, a: v.ann, tg: (k.thor || [])[0], ag: (k.ann || [])[0] };
    const n = k.foto;
    if (n && foto[n] && /^data:image\//.test(foto[n].d || '')) { const id = n.replace(/[.$#[\]/]/g, '-') + '~' + createHash('md5').update(foto[n].d).digest('hex').slice(0, 8); d.bilde = id; bilder[id] = foto[n].d; brukt.add(id); }
    else if (n) { const g = gjenbruk(n); if (g) d.bilde = g; else mangler.add(n); }
    return d; }).sort((a, b) => a.slug < b.slug ? -1 : 1);
} else { try { for (const d of JSON.parse(gmlFast.j || '[]')) if (d.bilde) brukt.add(d.bilde); } catch { /* ingen oversikt ennå */ } }
if (mangler.size) console.log('MANGLER BILDER: ' + [...mangler].join(', '));
if (!med.some(u => u.start <= iDag && u.slutt >= iDag)) console.log('OBS: ingen meny dekker dagen i dag (' + iDag + ')');

/* ---- sammenlign og skriv ---- */
const gml = await (await fetch(BASE + '/kjokken/meny.json')).json() || {};
const meny = {}; let endret = [];
for (const u of med) { const j = JSON.stringify(u); meny[u.id] = { start: u.start, j }; if (!gml[u.id] || gml[u.id].j !== j) endret.push(u.id); }
const bort = Object.keys(gml).filter(k => !meny[k]), nyeB = Object.keys(bilder).filter(k => !finnes.includes(k)), bortB = finnes.filter(k => !brukt.has(k));
console.log(`Perioder: ${med.map(u => u.id).join(' ')} · endret: ${endret.join(' ') || 'ingen'} · ut: ${bort.join(' ') || 'ingen'} · nye bilder: ${nyeB.length} · bilder ut: ${bortB.length}`);
const fastJ = fast && JSON.stringify(fast), fastNy = fast && fast.length && fastJ !== gmlFast.j;
if (fast) console.log('Hurtigmat: ' + (fast.map(d => d.slug).join(', ') || 'ingen') + (fastNy ? ' · endret' : ' · lik'));
const valgt = await hent('valgt'), gamle = Object.keys(valgt).filter(k => (valgt[k] || {}).dt < fraDato);
const nye = Object.values(valgt).filter(v => v && v.dt >= iDag).map(v => `${v.dt} ${v.m}: ${v.slug}`);
if (nye.length) console.log('Valgt av familien i appen (går foran menyen): ' + nye.join(' · '));
if (!SKRIV) { console.log('Tørrkjøring — ingenting skrevet'); process.exit(0); }
const send = async (sti, metode, body) => { const r = await fetch(BASE + '/kjokken/' + sti + '.json?print=silent', { method: metode, body: JSON.stringify(body) }); if (!r.ok) throw new Error(sti + ' → ' + r.status); };
for (const k of nyeB) await send('bilder/' + encodeURIComponent(k), 'PUT', bilder[k]);
const p = {}; endret.forEach(k => { p[k] = meny[k]; }); bort.forEach(k => { p[k] = null; });
if (Object.keys(p).length) await send('meny', 'PATCH', p);
if (bort.length) for (const g of ['haker', 'skap', 'egne', 'steg']) await send(g, 'PATCH', Object.fromEntries(bort.map(k => [k, null])));
if (gamle.length) await send('valgt', 'PATCH', Object.fromEntries(gamle.map(k => [k, null])));
if (fastNy) await send('fast', 'PUT', { ts: new Date().toISOString(), j: fastJ });
for (const k of bortB) await send('bilder/' + encodeURIComponent(k), 'DELETE');
await send('tallerken', 'PUT', tallerken);
await send('status', 'PUT', { ts: new Date().toISOString() });
const les = await (await fetch(BASE + '/kjokken/meny.json')).json() || {};
const feil = med.filter(u => !les[u.id] || les[u.id].j !== meny[u.id].j).map(u => u.id);
if (feil.length) { console.error('FEIL: lest tilbake ulikt for ' + feil.join(' ')); process.exit(1); }
console.log('Skrevet og lest tilbake: alt likt');
