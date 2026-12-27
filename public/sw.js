const CACHE_NAME = 'video-cache-v2';

self.addEventListener('install', (event) => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName.startsWith('video-cache-') && cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    const { request } = event;
    if (request.method !== 'GET' || request.headers.has('range') || url.pathname.startsWith('/api/proxy')) return;

    const manifest = url.pathname.endsWith('.m3u8');
    if (!manifest && !url.pathname.endsWith('.ts')) return;
    event.respondWith(loadMedia(event, manifest));
});

async function loadMedia(event, manifest) {
    const { request } = event;
    const cache = await caches.open(CACHE_NAME).catch(() => null);
    // Query parameters can identify the episode, segment, or access token.
    const cached = () => cache?.match(request).catch(() => undefined);
    if (!manifest) {
        const segment = await cached();
        if (segment) return segment;
    }

    // Live manifests change at the same URL. Only fall back to a saved copy offline.
    let response;
    try {
        response = await fetch(request);
    } catch {
        const fallback = manifest && await cached();
        return fallback || new Response('Network error', { status: 503 });
    }

    if (cache && response.status === 200 && !response.headers.get('cache-control')?.includes('no-store')) {
        // Storage pressure must never interrupt playback.
        event.waitUntil(cache.put(request, response.clone()).catch(() => {}));
    }
    return response;
}
