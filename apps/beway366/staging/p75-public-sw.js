const CACHE='beway366-mobile-v0330-p75-20261220';
const FILES=["./p69.mjs","./p70.mjs","./p71.mjs","./p72.mjs","./p75.mjs","./p61-community.mjs","./p62-books.mjs","./p48-daily.mjs", "./p49-dashboard.mjs", "./p50-journal.mjs", "./p51-exercises.mjs", "./p52-reader.mjs", "./p53-circles.mjs", "./p54-confirm.mjs", "./p55-shell.mjs", "./p55.css","./p18-shell.css", "./p18-shell.mjs", "./p21-month.mjs", "./p24-library.mjs", "./p30-personal.mjs", "./p36-academy.mjs", "./p40-branco.mjs", "./p43-account.mjs", "./p47-vault.mjs","./p10-verified-player.mjs", "./p11-assessment-check.mjs", "./p11-tools.mjs", "./p12-quiz-preview.mjs", "./p13-voluntary-share.mjs", "./p14-consent-guard.mjs", "./p15-billing-presentation.mjs", "./p16-admin-guard.mjs", "./p17-hub.css", "./p17-hub.mjs", "./p8-route-accessibility.mjs", "./p9-journey-calendar-check.mjs", "./p9-navigator.mjs", "./privacy-tools.mjs","./p7-sentiero.mjs","./p7-command.mjs","./p7-panels.css","./p6-onboarding.mjs","./p6-practices.mjs","./p6-panels.css","./p5-academy.mjs","./p5-branco.mjs","./p5-panels.css","./p4-laboratory.mjs","./p4-commercial.mjs","./p4-panels.css","./p3-catalog.mjs","./p3-catalog.css","./p2-native.mjs","./p2-native.css","./p1-ui.mjs","./p1-ui.css","./","./assets/BEWAY366-BIFROST-MOBIUS-INFINITY-v0.16.0.glb","./assets/botanical.svg","./assets/home.webp","./assets/icon-192.png","./assets/icon-512.png","./assets/sunrise.webp","./assets/tree.webp","./data/ARTIFACTS_MANIFEST_v2.mjs","./data/CALENDAR_366_SEED.mjs","./data/JOURNEY_366_PLAN_v3.mjs","./data/MEDIA_CATALOG_DRIVE_635_v1.mjs","./data/VOLUMES_70_CATALOG_v2.mjs","./data/VOLUMES_70_CATALOG_v3.mjs","./guide-core.mjs","./guide-ui.css","./guide-ui.mjs","./index.html","./manifest.webmanifest","./modules/api.js","./modules/app.js","./modules/assistant-visual.js","./modules/bifrost3d.js","./modules/compass.js","./modules/content-catalog.js","./modules/contracts.js","./modules/experience-pages.js","./modules/gemini-bridge.js","./modules/gemini-v071-client.js","./modules/guide-core.mjs","./modules/guide-ui.mjs","./modules/icons.js","./modules/journey-engine.js","./modules/journey-v2-client.js","./modules/journey-view.js","./modules/media-hub.js","./modules/mobius-geometry.js","./modules/mobius-software.js","./modules/mycelium.js","./modules/reader-tools.js","./modules/remote-tree.js","./modules/state.js","./modules/tree3d.js","./modules/v150-progress-rules.js","./styles.css","./vendor/three/LICENSE.txt","./vendor/three/three.core.js","./vendor/three/three.module.js"];
const ALLOWED=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('beway366-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==self.location.origin||request.headers.has('authorization')||request.headers.has('range'))return;
 if(u.pathname.includes('/api/')||u.pathname.includes('/media/'))return;
 if(request.mode==='navigate'){if(!u.href.startsWith(self.registration.scope))return;event.respondWith(fetch(request).catch(async()=>await (await caches.open(CACHE)).match('./index.html')||new Response('Offline: shell non disponibile',{status:503})));return;}
 if(u.pathname.endsWith('/modules/bifrost3d.js')){event.respondWith(fetch(request).catch(async()=>await caches.match(request)||new Response('Modulo offline non disponibile',{status:503})));return;}
 const publicFile=new URL(u.origin+u.pathname);
 if(!ALLOWED.has(publicFile.href))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const hit=await cache.match(publicFile.href);if(hit)return hit;
  const response=await fetch(request);
  if(response.ok)await cache.put(publicFile.href,response.clone());
  return response;
 }));
});
