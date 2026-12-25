const root = self.registration.scope
const cacheName = 'kotonoha-v1-' + root
const app = new URL('index.html', root).href
const assets = ['manifest.webmanifest','icon-192.png','icon-512.png'].map(path=>new URL(path,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll([app,...assets].map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search=''
 const target=url.href===root?app:url.href
 if(target!==app&&!assets.includes(target))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(target,{cache:'no-cache'})
   if(response.ok&&!response.redirected){
    try{await cache.put(target,response.clone())}catch{}
    return response
   }
   return await cache.match(target)||response
  }catch{
   return await cache.match(target)||Response.error()
  }
 })())
})
