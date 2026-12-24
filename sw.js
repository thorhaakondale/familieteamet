self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(clients.claim())});
/* v1.108.0 (Thor 18.12.2026): appen hang ved åpning fordi hver åpning ventet på nettet (index og Firebase-biblioteket) før noe ble vist.
   Nå vises lagret versjon med en gang; ny versjon hentes i bakgrunnen, og appen får beskjed når den er klar. Firebase-biblioteket har fast
   versjonsnummer i adressen og hentes fra lageret. Varseltjenesten og databasen caches aldri. */
var LAGER='ft-v11240';
function tilLager(req,res){ if(res&&res.ok&&res.type==='basic'){ var c=res.clone(); return caches.open(LAGER).then(function(ca){return ca.put(req,c)}) } return Promise.resolve(); }
self.addEventListener('fetch',function(e){ var r=e.request; if(r.method!=='GET') return; var u=r.url;
  if(u.indexOf('ntfy.sh')>=0||u.indexOf('workers.dev')>=0||u.indexOf('firebasedatabase.app')>=0||u.indexOf('firebaseio.com')>=0) return;
  if(u.indexOf('gstatic.com/firebasejs/')>=0){ e.respondWith(caches.match(r).then(function(h){ return h||fetch(r).then(function(res){var c=res.clone();caches.open(LAGER).then(function(ca){ca.put(r,c)});return res}) })); return; }
  if(u.indexOf(self.location.origin)!==0) return; if(/\/sw\.js$/.test(u.split('?')[0]))return; /* versjonssjekken leser sw.js rett fra nettet */
  var side=r.mode==='navigate', nokkel=side?new Request(u.split('?')[0]):r;
  e.respondWith(caches.match(nokkel).then(function(h){
    var nett=fetch(r,{cache:'no-cache'}).then(function(res){
      if(side&&h&&res.ok){ res.clone().text().then(function(ny){ h.clone().text().then(function(gml){ if(ny!==gml) self.clients.matchAll().then(function(cs){cs.forEach(function(c){c.postMessage({type:'ny-versjon'})})}) }) }) }
      tilLager(nokkel,res.clone()); return res; });
    if(h){ e.waitUntil(nett.catch(function(){})); return h; }
    return nett.catch(function(){ return caches.match(nokkel) });
  }));
});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==LAGER&&n.indexOf('ft-')===0}).map(function(n){return caches.delete(n)}))}))});

/* v1.103.0 (Thor 18.12.2026): varsler fra Familieteamets egen varseltjeneste. Meldingen er deklarativ ({web_push:8030, notification:{…}}):
   iOS 18.4+ viser den selv; da kommer push-hendelsen også hit med samme innhold og tag (erstatter, ikke dobbelt). Safari krever at HVER push
   gir et synlig varsel. Et trykk henter fram Familieteamet (ikke Livskraft) eller åpner tavla på personens lenke. */
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{}}catch(x){d={notification:{title:'Familieteamet',body:e.data?e.data.text():''}}}
  var n=d.notification||d||{};
  e.waitUntil(self.registration.showNotification(n.title||'Familieteamet',{body:n.body||'',tag:n.tag||'ft',lang:'nb',icon:'icon-192.png',badge:'icon-192.png',data:{url:n.navigate||'./'}}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){var u=l[i].url;if(u.indexOf('/familieteamet/')>=0&&u.indexOf('/livskraft/')<0&&u.indexOf('/kompasset/')<0&&'focus' in l[i]){try{l[i].postMessage({type:'aapne',url:url})}catch(x){}return l[i].focus()}}
    return self.clients.openWindow(url)}))});
