// Each study owns only its own scope and offline cache.
const base=new URL(self.registration.scope);
const variant=base.pathname.split('/').filter(Boolean).pop();
const prefix='ozon-picker-'+variant+'-';
const revisions={'cards-c':'field-303-1962','cards-d':'compact-20261221','cards-e':'carousel-20261221-5'};
const revision=revisions[variant];
const cacheName=prefix+(revision||'20261221-3');
const files=[
 '../peek/assets/mover.svg','../peek/assets/dots.svg',
 ...['savings.png','daily.png','digital-assets.png'].map(file=>revision?file:'../peek/assets/'+file),
 'index.html','manifest.json','../cards-ui/app.js','../cards-ui/styles.css',
 '../peek/styles.css','../peek/components.css','../peek/model.js','../peek/data.js',
 ...['install-share.svg','intro-sequence-v1.js','onest.woff2','qr-encoder-v1.js','qr-share-v2.js',
    'v09-00-safecc1.png','v09-17-beak.svg','v09-18-icscrossfilled.svg'].map(file=>'../assets/'+file),
 ...['deposit.png','stocks.png','income-fund.png','info.svg','back.svg','currency-bonds.png','stats.svg','corporate-bonds.png'].map(file=>'../peek/assets/'+file)
].map(path=>new URL(path,base).href);
self.addEventListener('install',event=>event.waitUntil(
 caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
 caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith(prefix)&&key!==cacheName)
  .map(key=>caches.delete(key)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==base.origin)return;
 url.search='';
 const key=url.href===base.href?new URL('index.html',base).href:url.href;
 if(!files.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const response=await fetch(request);
   if(response.ok){await cache.put(key,response.clone());return response;}
   return await cache.match(key)||response;
  }catch{return await cache.match(key)||Response.error();}
 })());
});
