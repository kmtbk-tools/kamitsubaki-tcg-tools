// 対戦（オフライン版）: 電波がなくても開けるように、全部のファイルを端末に置く（このフォルダだけが対象）
const V = 'f3a7df164b', CACHE = 'ktd-' + V, CORE = ['./', './app-' + V + '.bin', './manifest.json', './peerjs.min.js', './icon-180.png', './icon-192.png', './icon-512.png'];
const fill = async () => {
  const c = await caches.open(CACHE);
  await Promise.all(CORE.map(async u => {
    if (await c.match(u)) return;
    const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw Error(u);
    if (u === './' && !(await r.clone().text()).includes('app-' + V + '.bin')) throw Error('反映待ち'); // 古いページが返ってきたら、次に開いた時にやり直す
    await c.put(u, r);
  }));
};
self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ktd-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// ページから「そろっているか」を聞かれたら、足りない分を取り直して答える
self.addEventListener('message', e => { if (e.data === 'ready?') e.waitUntil(fill().then(() => 'ok', () => 'ng').then(a => e.ports[0].postMessage(a))); });
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(q.mode === 'navigate' ? './' : q, { ignoreSearch: true })).then(m => m || fetch(q)));
});
