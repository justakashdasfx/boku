var CACHE='boku-v1';
var LOCAL=['./','./index.html','./manifest.json','./icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(LOCAL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin){
    /* web fonts: cache-first, best effort */
    if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
      e.respondWith(caches.open(CACHE).then(function(c){return c.match(req).then(function(hit){
        var net=fetch(req).then(function(res){if(res&&(res.ok||res.type==='opaque'))c.put(req,res.clone());return res}).catch(function(){return hit});
        return hit||net;
      })}));
    }
    return;
  }
  if(req.mode==='navigate'){
    /* network-first for the shell so updates land, cached shell offline */
    e.respondWith(fetch(req).then(function(res){
      var copy=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',copy)});
      return res;
    }).catch(function(){return caches.match('./index.html')}));
    return;
  }
  /* static assets: stale-while-revalidate */
  e.respondWith(caches.open(CACHE).then(function(c){return c.match(req).then(function(hit){
    var net=fetch(req).then(function(res){if(res&&res.ok)c.put(req,res.clone());return res}).catch(function(){return hit});
    return hit||net;
  })}));
});
