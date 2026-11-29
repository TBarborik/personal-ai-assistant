const CACHE_PREFFIX = "ai-assistant-offline-";
const CACHE_NAME = `${CACHE_PREFFIX}v1`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = [OFFLINE_URL, "/icons/icon-192.png"]

self.addEventListener("install", (ev) => {
    ev.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        await cache.addAll(PRECACHE_URLS);
        await self.skipWaiting();
    })());
})

self.addEventListener("activate", (ev) => {
    ev.waitUntil((
        async () => {
            const keys = await caches.keys();
            (await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFFIX) && key !== CACHE_NAME))).map(key => caches.delete(key));
            await self.clients.claim();
        }
    )());
})

self.addEventListener("fetch", (ev) => {
    const request = ev.request;
    const url = new URL(request.url);

    if (request.method !== "GET") return;
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith("/api/")) return

    if (PRECACHE_URLS.includes(url.pathname)) {
        ev.respondWith((async () => {
            const cache = await caches.open(CACHE_NAME);
            const cached = await cache.match(url.pathname);

            return cached ?? fetch(request);
        })());

        return;
    }

    if (request.mode !== "navigate") return;

    ev.respondWith((async() => {
        try {
            return await fetch(request);
        } catch {
            const cache = await caches.open(CACHE_NAME);
            const fallback = await cache.match(OFFLINE_URL);
            return fallback ?? Response.error();
        }
    })());
})