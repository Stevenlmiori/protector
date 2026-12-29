// Keeps the game's files in the browser so the next visit starts from the player's own disk. Only files named after their contents
// (/f/ and /assets/) are kept, so what is kept can never be out of date. The page itself always comes from the network when there is one.
const KEPT='hold-the-doors-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==KEPT)await caches.delete(k);await self.clients.claim()})()));
const good=r=>r&&r.status===200&&r.type==='basic',O={ignoreVary:true};
const put=(c,k,r)=>c.put(k,r).catch(()=>{}); // a full disk must never stop the game
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  if(/^\/(f|assets)\//.test(u.pathname))e.respondWith((async()=>{const c=await caches.open(KEPT).catch(()=>null),h=c&&await c.match(u.pathname,O).catch(()=>null);if(h)return h;const r=await fetch(q);if(c&&good(r))e.waitUntil(put(c,u.pathname,r.clone()));return r})());
  else if(q.mode==='navigate'&&u.pathname==='/')e.respondWith((async()=>{const c=await caches.open(KEPT).catch(()=>null);try{const r=await fetch(q);if(good(r)){if(c)e.waitUntil(put(c,'/',r.clone()));return r}return c&&await c.match('/',O)||r}catch(x){const h=c&&await c.match('/',O);if(h)return h;throw x}})())});
self.addEventListener('message',e=>{const L=e.data&&e.data.keep;if(!Array.isArray(L)||!L.every(p=>typeof p==='string'&&/^\/(f|assets)\/[\w.-]+$/.test(p)))return;
  e.waitUntil((async()=>{const c=await caches.open(KEPT),want=new Set(L),have=new Set((await c.keys()).map(r=>new URL(r.url).pathname));
    for(const p of have)if(p!=='/'&&!want.has(p))await c.delete(p,O);
    const todo=L.filter(p=>!have.has(p)),go=async()=>{for(let p;p=todo.pop();)try{const r=await fetch(p,{cache:'force-cache'});if(good(r))await put(c,p,r)}catch{}};await Promise.all([go(),go(),go(),go()])})())});
