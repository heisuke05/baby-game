const CACHE_NAME = 'meia-trilingual-v6';

const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/data/curriculum.js',
  '/data/encyclopedia.js',
  '/manifest.webmanifest',
  '/assets/images/icon.png',
  '/assets/images/apple.png',
  '/assets/images/bear.png',
  '/assets/images/cat.png',
  '/assets/images/dog.png',
  '/assets/images/elephant.png',
  '/assets/images/fish.png',
  '/assets/images/rabbit.png',
  '/assets/images/sun.png',
  '/assets/images/car.png',
  '/assets/images/banana.png',
  '/assets/images/star.png',
  '/assets/images/panda.png',
  '/assets/images/lion.png',
  '/assets/images/tiger.png',
  '/assets/images/giraffe.png',
  '/assets/images/monkey.png',
  '/assets/images/dolphin.png',
  '/assets/images/whale.png',
  '/assets/images/penguin.png',
  '/assets/images/train.png',
  '/assets/images/airplane.png',
  '/assets/images/bus.png',
  '/assets/images/strawberry.png',
  '/assets/images/milk.png',
  '/assets/images/bread.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match('/index.html'));
    })
  );
});

self.addEventListener('message', async (event) => {
  if (event.data && event.data.type === 'PRECACHE_ALL') {
    const cache = await caches.open(CACHE_NAME);
    const concepts = [
      'apple','ant','airplane','bear','banana','bus','bird_red','bird_yellow','bird_blue',
      'cat','car','dog','dolphin','elephant','fish','lion','panda','penguin','rabbit',
      'star','sun','tiger','turtle','whale','unicorn'
    ];
    const audioUrls = [];
    for (const c of concepts) {
      audioUrls.push(`/assets/audio/en/${c}.mp3`, `/assets/audio/ja/${c}.mp3`, `/assets/audio/zh/${c}.mp3`);
    }
    for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
      audioUrls.push(`/assets/audio/en/letter_${ch}.mp3`);
    }
    const jaKeys = ['a','i','u','e','o','ka','ki','ku','ke','ko','sa','shi','su','se','so','ta','chi','tsu','te','to','na','ni','nu','ne','no','ri','ba','pa','ho','zo','hi','ra','pe'];
    for (const k of jaKeys) audioUrls.push(`/assets/audio/ja/char_${k}.mp3`);
    const zhKeys = ['b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s','yi','wu','yu','a','o','e'];
    for (const k of zhKeys) audioUrls.push(`/assets/audio/zh/char_${k}.mp3`);

    await Promise.allSettled([...CORE_ASSETS, ...audioUrls].map((u) => cache.add(u)));
    const clients = await self.clients.matchAll();
    clients.forEach((client) => client.postMessage({ type: 'CACHE_READY' }));
  }
});
