self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(clients.claim())});
/* nettverk først, fall tilbake til cache — data og haker skal alltid være ferske */
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;if(e.request.url.indexOf('ntfy.sh')>=0||e.request.url.indexOf('workers.dev')>=0)return; /* v1.33: varsel-tjenesten skal aldri caches */e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open('ft-v11031').then(function(ca){ca.put(e.request,c)});return r}).catch(function(){return caches.match(e.request)}))});

/* v1.103.0 (Thor 18.12.2026): varsler fra Familieteamets egen varseltjeneste. Meldingen er deklarativ ({web_push:8030, notification:{…}}):
   iOS 18.4+ viser den selv; da kommer push-hendelsen også hit med samme innhold og tag (erstatter, ikke dobbelt). Safari krever at HVER push
   gir et synlig varsel. Et trykk henter fram Familieteamet (ikke Livskraft) eller åpner tavla på personens lenke. */
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{}}catch(x){d={notification:{title:'Familieteamet',body:e.data?e.data.text():''}}}
  var n=d.notification||d||{};
  e.waitUntil(self.registration.showNotification(n.title||'Familieteamet',{body:n.body||'',tag:n.tag||'ft',lang:'nb',icon:'icon-192.png',badge:'icon-192.png',data:{url:n.navigate||'./'}}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){var u=l[i].url;if(u.indexOf('/familieteamet/')>=0&&u.indexOf('/livskraft/')<0&&u.indexOf('/kompasset/')<0&&'focus' in l[i])return l[i].focus()}
    return self.clients.openWindow(url)}))});
