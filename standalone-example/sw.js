// Service Worker for Spatial Gallery PWA
const CACHE_NAME = 'spatial-gallery-v1.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/main.js',
  '/manifest.json',
  '/modules/SpatialGalleryManager.js',
  '/modules/QRCodeTracker.js',
  '/modules/ArtObjectManager.js',
  // PlayCanvas engine from CDN
  'https://cdn.jsdelivr.net/npm/playcanvas@2.2.2/+esm'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('SW: Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('SW: Caching files');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('SW: Cache failed:', error);
      })
  );
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  console.log('SW: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('SW: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event - serve from cache or network
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Skip requests for other origins
  if (!event.request.url.startsWith(self.location.origin) &&
      !event.request.url.includes('cdn.jsdelivr.net')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          console.log('SW: Serving from cache:', event.request.url);
          return response;
        }

        console.log('SW: Fetching from network:', event.request.url);
        return fetch(event.request).then((response) => {
          // Don't cache non-successful responses
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response for caching
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
      .catch((error) => {
        console.error('SW: Fetch failed:', error);

        // Return offline fallback for navigation requests
        if (event.request.destination === 'document') {
          return caches.match('/index.html');
        }
      })
  );
});

// Handle background sync for offline art placement
self.addEventListener('sync', (event) => {
  if (event.tag === 'art-sync') {
    console.log('SW: Background sync for art placement');
    event.waitUntil(syncArtObjects());
  }
});

async function syncArtObjects() {
  // Handle offline art object placement synchronization
  try {
    const artQueue = await getStoredArtQueue();

    for (const artData of artQueue) {
      // Attempt to sync with server when back online
      await syncArtObject(artData);
    }

    await clearArtQueue();
  } catch (error) {
    console.error('SW: Art sync failed:', error);
  }
}

async function getStoredArtQueue() {
  // Get queued art objects from IndexedDB
  return [];
}

async function syncArtObject(artData) {
  // Sync individual art object
  console.log('SW: Syncing art object:', artData);
}

async function clearArtQueue() {
  // Clear the sync queue
  console.log('SW: Art queue cleared');
}