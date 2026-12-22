// Cryemic Progressive Web App & Push Notification Service Worker
// Version: v2.0.0 (Growth Build PWA with Safe Fetch Strategy)

const STATIC_CACHE_NAME = "cryemic-static-v2";
const OFFLINE_URL = "/offline.html";
const PRECACHE_ASSETS = [
  OFFLINE_URL,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/badge-72.png",
  "/icons/icon-maskable.png",
  "/favicon.ico",
];

// 1. Install Event: Cache essential offline shell assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE_NAME).then((cache) => {
      return Promise.allSettled(PRECACHE_ASSETS.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

// 2. Activate Event: Clean up outdated caches and claim clients immediately
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== STATIC_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Message Listener: Support skipWaiting for prompt updates
self.addEventListener("message", (event) => {
  if (event.data && event.data.action === "skipWaiting") {
    self.skipWaiting();
  }
});

// 4. Fetch Event: Safe Caching Strategy
// - Never cache POST, PUT, DELETE, or mutation methods.
// - Never cache Next.js Server Actions (Next-Action header) or dynamic RSC payloads (_rsc).
// - Never cache API routes (/api/*), Supabase backend, or Razorpay endpoints.
// - For HTML navigation: Network-first with fallback to /offline.html.
// - For static immutable assets (_next/static, icons, fonts): Stale-While-Revalidate.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // A. Only intercept GET requests
  if (request.method !== "GET") {
    return;
  }

  // B. Bypass Server Actions, RSC requests, and API endpoints
  if (
    request.headers.get("Next-Action") ||
    request.headers.get("RSC") ||
    url.searchParams.has("_rsc") ||
    url.pathname.startsWith("/api/") ||
    url.hostname.includes("supabase.co") ||
    url.hostname.includes("razorpay.com")
  ) {
    return;
  }

  // C. Navigation Requests (HTML pages) -> Network First with Offline Fallback
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(STATIC_CACHE_NAME);
        const cachedOffline = await cache.match(OFFLINE_URL);
        return (
          cachedOffline ||
          new Response("Offline - Internet connection required", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
          })
        );
      })
    );
    return;
  }

  // D. Static Assets -> Stale-While-Revalidate
  const isStaticAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".ico") ||
    url.pathname.endsWith(".woff2");

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(STATIC_CACHE_NAME).then((cache) => {
                cache.put(request, responseToCache);
              });
            }
            return networkResponse;
          })
          .catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }
});

// 5. Push Notification Display
self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = {
      title: "New Notification",
      body: event.data.text(),
    };
  }

  const title = payload.title || "Notification from Cafe";
  const options = {
    body: payload.body || "",
    icon: payload.icon || "/icons/icon-192.png",
    badge: payload.badge || "/icons/badge-72.png",
    image: payload.image || undefined,
    data: {
      url: payload.url || "/explore",
      campaignId: payload.campaignId || undefined,
      timestamp: Date.now(),
    },
    vibrate: [100, 50, 100],
    requireInteraction: false,
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// 6. Notification Click Navigation
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = event.notification.data?.url || "/explore";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // If an open window matches origin, focus and navigate
        for (const client of clientList) {
          if ("focus" in client) {
            client.navigate(targetUrl);
            return client.focus();
          }
        }
        // Otherwise open a new window
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
      })
  );
});
