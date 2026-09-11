self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
// Never cache customer records, authentication responses, forms or API traffic.
self.addEventListener('fetch',event=>{if(event.request.mode==='navigate')event.respondWith(fetch(event.request).catch(()=>new Response('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>NG Financial Services — Offline</title><body style="font-family:system-ui;padding:40px;color:#102c50"><h1>You are offline.</h1><p>Reconnect to view services or manage enquiries. No customer records are stored offline.</p><a href="tel:+919773172110">Call 9773172110</a></body></html>',{headers:{'Content-Type':'text/html;charset=utf-8'}})))});
