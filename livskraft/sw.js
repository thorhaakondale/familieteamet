/* Livskraft — appskallet caches så siden åpner uten dekning på gymmet; data/program.json hentes nettverk først */
var C='lk-v84';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','img/birddog.webp','img/sideplanke.webp','img/deadhang.webp','img/suitcase.webp','img/goblet.webp','img/hoftehev.webp','img/rdlmanual.webp'].map(function(u){return new Request(u,{cache:'reload'})}))}).then(function(){self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('lk-')===0}) /* rydder BARE egne cacher — Familieteamet (ft-*) bor på samme origin */.map(function(k){return caches.delete(k)}))}).then(function(){return clients.claim()}))});
/* v1.51.0 (Thor 18.12.2026): appen åpner fra lageret med en gang; ny versjon hentes i bakgrunnen og lastes inn av seg selv.
   Programmet (data/) hentes fortsatt fra nettet først, så endringer i øktene alltid er ferske. Firebase-biblioteket har fast versjon og hentes fra lageret. */
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  if(u.href.indexOf('gstatic.com/firebasejs/')>=0){e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(res){var c=res.clone();caches.open(C).then(function(ca){ca.put(r,c)});return res})}));return}
  if(u.origin!==location.origin)return; if(/\/sw\.js$/.test(u.pathname))return; /* versjonssjekken leser sw.js rett fra nettet */
  if(u.pathname.indexOf('/data/')>=0){e.respondWith(fetch(r).then(function(res){var c=res.clone();caches.open(C).then(function(ca){ca.put(r,c)});return res}).catch(function(){return caches.match(r,{ignoreSearch:true})}));return}
  var side=r.mode==='navigate',nk=side?new Request(u.origin+u.pathname):r;
  e.respondWith(caches.match(nk,{ignoreSearch:!side}).then(function(h){
    var nett=fetch(r,{cache:'no-cache'}).then(function(res){
      if(side&&h&&res.ok){res.clone().text().then(function(ny){h.clone().text().then(function(gml){if(ny!==gml)self.clients.matchAll().then(function(cs){cs.forEach(function(c){c.postMessage({type:'ny-versjon'})})})})})}
      if(res.ok&&res.type==='basic'){var c=res.clone();caches.open(C).then(function(ca){ca.put(nk,c)})}return res});
    if(h){e.waitUntil(nett.catch(function(){}));return h}
    return nett.catch(function(){return caches.match(nk,{ignoreSearch:true}).then(function(m){return m||(side?caches.match('index.html'):Response.error())})});
  }))});
/* v1.40 (Thor 21.11.2026): Livskraft-varsler. Meldingen kommer i deklarativt format ({web_push:8030, notification:{…}}).
   iOS 18.4+ viser den selv; da kommer push-hendelsen hit med samme innhold, og vi viser den på nytt med samme tag
   (erstatter, ikke dobbelt). Eldre iOS: bare denne veien. Safari krever at HVER push gir et synlig varsel. */
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{}}catch(x){d={notification:{title:'Livskraft',body:e.data?e.data.text():''}}}
  var n=d.notification||d||{};
  e.waitUntil(self.registration.showNotification(n.title||'Livskraft',{body:n.body||'',tag:n.tag||'livskraft',lang:'nb',icon:'icon-192.png',badge:'icon-192.png',data:{url:n.navigate||'./'}}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){if(l[i].url.indexOf('/livskraft/')>=0&&'focus' in l[i])return l[i].focus()} /* appen lever i bakgrunnen: hent den fram som den var — økta og timeren står der */
    return self.clients.openWindow(url)}))});
