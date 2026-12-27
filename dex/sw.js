// Dex web page: every file on the server is scrambled (AES-256-GCM). This unscrambles them on the phone, once the code has been typed.
const FILES = 'dex-files', BASE = new URL('./', location.href), APP = BASE.pathname + 'app/';
const db = () => new Promise((ok, no) => { const q = indexedDB.open('dex-lock', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const kv = async (k, v) => { const d = await db(); try { return await new Promise((ok, no) => { const w = v !== undefined, t = d.transaction('k', w ? 'readwrite' : 'readonly'), r = w ? t.objectStore('k').put(v, k) : t.objectStore('k').get(k); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
let KEY = null, MAP = null, checked = 0;
const key = async () => KEY || (KEY = await kv('key'));
const open = async (buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, await key(), new Uint8Array(buf, 12));
async function raw(h) {
  const u = new URL('e/' + h, BASE).href, c = await caches.open(FILES), hit = await c.match(u); if (hit) return hit.arrayBuffer();
  const r = await fetch(u); if (!r.ok) throw Error('get ' + r.status); const b = await r.clone().arrayBuffer(); try { await c.put(u, r); } catch (e) {} return b;
}
const load = async (h) => JSON.parse(new TextDecoder().decode(await open(await raw(h))));
const latest = async () => { const r = await fetch(new URL('v.json', BASE), { cache: 'no-store' }); if (!r.ok) throw Error('v ' + r.status); return (await r.json()).i; };
async function map() { if (MAP) return MAP; let i = await kv('cur'); if (!i) { i = await latest(); await load(i); await kv('cur', i); } return MAP = await load(i); }
// a new version is fetched whole before it is used; the profile lives elsewhere and is never touched
async function update() {
  if (Date.now() - checked < 60000) return; checked = Date.now();
  const i = await latest(), cur = await kv('cur'); if (i === cur || i === await kv('next')) return;
  const M = await load(i), old = await load(cur), c = await caches.open(FILES), have = new Set((await c.keys()).map((r) => r.url));
  const had = new Set(Object.entries(old).filter(([, f]) => have.has(new URL('e/' + f.h, BASE).href)).map(([p]) => p));
  for (const [p, f] of Object.entries(M)) if ((f.c || had.has(p)) && !have.has(new URL('e/' + f.h, BASE).href)) await raw(f.h);
  await kv('next', i); for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage('new-version');
}
async function promote() { // only when Dex is opened afresh, so one page never mixes two versions
  const n = await kv('next'); if (!n || (await self.clients.matchAll({ type: 'window' })).filter((w) => new URL(w.url).pathname.startsWith(APP)).length > 1) return;
  await kv('cur', n); await kv('next', ''); MAP = null; const M = await map(), keep = new Set([n, ...Object.values(M).map((f) => f.h)].map((h) => new URL('e/' + h, BASE).href)), c = await caches.open(FILES);
  for (const r of await c.keys()) if (r.url.includes('/e/') && !keep.has(r.url)) await c.delete(r);
}
async function serve(e, path) {
  if (!await key()) return Response.redirect(BASE.href, 302);
  if (path === '__list') return Response.json([[await kv('cur'), 60000], ...Object.values(await map()).map((f) => [f.h, f.n])]);
  if (!path) path = 'index.html';
  if (e.request.mode === 'navigate') { await promote().catch(() => {}); e.waitUntil(update().catch(() => {})); }
  const f = (await map())[path]; if (!f) return new Response('', { status: 404 });
  const b = await open(await raw(f.h)), H = { 'content-type': f.t, 'accept-ranges': 'bytes' }, g = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || '');
  if (g) { const a = +g[1], z = Math.min(g[2] ? +g[2] : b.byteLength - 1, b.byteLength - 1); return new Response(b.slice(a, z + 1), { status: 206, headers: { ...H, 'content-range': `bytes ${a}-${z}/${b.byteLength}` } }); }
  return new Response(b, { headers: H });
}
const SHELL = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open('dex-shell').then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (e.data === 'forget') KEY = MAP = null; if (e.data === 'check') e.waitUntil(update().catch(() => {})); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith(BASE.pathname) || e.request.method !== 'GET') return;
  if (u.pathname.startsWith(APP)) { e.respondWith(serve(e, decodeURIComponent(u.pathname.slice(APP.length))).catch((x) => new Response(e.request.mode === 'navigate' ? '<meta name=viewport content="width=device-width"><p style="font:18px system-ui;padding:60px 24px">Dex needs the internet to finish setting up. Connect and <a href="">try again</a>.</p>' : String(x), { status: 503, headers: { 'content-type': 'text/html;charset=utf-8' } }))); return; }
  const s = u.pathname.slice(BASE.pathname.length); if (['', 'index.html', ...SHELL.slice(1)].includes(s)) e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open('dex-shell').then((k) => k.put(new URL(s === 'index.html' ? './' : s || './', BASE), c))); } return r; }).catch(async () => await caches.match(new URL(s === 'index.html' ? './' : s || './', BASE)) || Response.error()));
});
