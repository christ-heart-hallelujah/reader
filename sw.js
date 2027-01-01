/* 電波がなくてもリーダーを開けるようにする。本や音声には触れない。
   つながるときは必ず新しい版を取りに行き、つながらないときだけ端末に残したものを使う */
const CACHE="reader-pages-v1",PAGES=["./","index.html","epub_reader_editor.html","guide.html","EPUB_Studio.html"];
const at=p=>new URL(p,self.registration.scope).href,key=u=>{const x=new URL(u);x.search="";x.hash="";return x.href};
async function keep(c,url){const r=await fetch(url,{cache:"no-cache"});if(r.ok&&!r.redirected)await c.put(url,r.clone());return r}
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await Promise.all(PAGES.map(p=>keep(c,at(p)).catch(()=>{})));await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith("reader-pages-")&&n!==CACHE)await caches.delete(n);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET"||q.mode!=="navigate"||!PAGES.map(at).includes(key(q.url)))return;
  e.respondWith((async()=>{const c=await caches.open(CACHE),k=key(q.url),old=await c.match(k),net=keep(c,k);
    if(!old)return net;e.waitUntil(net.catch(()=>{}));
    const r=await Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,4000,null))]);return r&&r.ok&&!r.redirected?r:old})())});
