/* Kjøkken — appskallet caches, så oppskriften åpner uten dekning. Rydder BARE egne cacher (kj-v*): Familieteamet (ft-*), Livskraft (lk-*)
   og Kompasset (kp-*) bor på samme origin. Bildene ligger i kj-bilder og ryddes av appen selv. Databasen caches aldri her. */
var C='kj-v160';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'].map(function(u){return new Request(u,{cache:'reload'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C&&k.indexOf('kj-v')===0}).map(function(k){return caches.delete(k)}))}).then(function(){return clients.claim()}))});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);
  if(u.href.indexOf('gstatic.com/firebasejs/')>=0){e.respondWith(caches.match(r).then(function(h){return h||fetch(r).then(function(res){var c=res.clone();caches.open(C).then(function(ca){ca.put(r,c)});return res})}));return}
  if(u.origin!==location.origin||u.pathname.indexOf('/kjokken/')<0)return; if(/\/sw\.js$/.test(u.pathname))return; /* versjonssjekken leser sw.js rett fra nettet */
  var side=r.mode==='navigate',nk=side?new Request(u.origin+u.pathname):r;
  e.respondWith(caches.open(C).then(function(ca){return ca.match(nk).then(function(h){
    var nett=fetch(r,{cache:'no-cache'}).then(function(res){
      if(side&&h&&res.ok){var a=res.clone(),b=h.clone();Promise.all([a.text(),b.text()]).then(function(t){if(t[0]!==t[1])self.clients.matchAll().then(function(cs){cs.forEach(function(c){c.postMessage({type:'ny-versjon'})})})})}
      if(res.ok&&res.type==='basic')ca.put(nk,res.clone());return res});
    if(h){e.waitUntil(nett.catch(function(){}));return h}
    return nett.catch(function(){return side?ca.match('index.html'):Response.error()})})}))});
