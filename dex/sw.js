// Dex web page: every file on the server is scrambled (AES-256-GCM). This unscrambles them on the phone, once the code has been typed.
const FILES = 'dex-files', BASE = new URL('./', location.href), APP = BASE.pathname + 'app/';
const db = () => new Promise((ok, no) => { const q = indexedDB.open('dex-lock', 1); q.onupgradeneeded = () => q.result.createObjectStore('k'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const kv = async (k, v) => { const d = await db(); try { return await new Promise((ok, no) => { const w = v !== undefined, t = d.transaction('k', w ? 'readwrite' : 'readonly'), r = w ? t.objectStore('k').put(v, k) : t.objectStore('k').get(k); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
let KEY = null, MAP = null, checked = 0;
// iPhones can lose a saved CryptoKey inside a service worker, so the key is kept as plain bytes and made ready here
const ready = (b) => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['decrypt']);
const key = async () => { if (!KEY) { const b = await kv('raw'); KEY = b ? await ready(b) : await kv('key'); } return KEY; };
const open = async (buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, await key(), new Uint8Array(buf, 12));
// one download per file, however often it is asked for; it carries on if the page gives up waiting, and the page hears how far it is
const busy = new Map(), url = (h) => new URL('e/' + h, BASE).href;
function get(h, path) {
  if (!busy.has(h)) busy.set(h, (async () => { let last; for (let n = 0; n < 4; n++) { const c = new AbortController(); let t = setTimeout(() => c.abort(), 45000); try {
    const r = await fetch(url(h), { signal: c.signal }); if (!r.ok) throw Error('get ' + r.status); const rd = r.body.getReader(), L = []; let got = 0, told = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; clearTimeout(t); t = setTimeout(() => c.abort(), 45000); L.push(value); got += value.length; if (path && Date.now() - told > 400) { told = Date.now(); self.clients.matchAll({ type: 'window' }).then((w) => w.forEach((x) => x.postMessage({ p: path, n: got, of: +r.headers.get('content-length') || 0 }))); } }
    const b = await new Blob(L).arrayBuffer(); try { await (await caches.open(FILES)).put(url(h), new Response(b)); } catch (e) {} return b;
  } catch (e) { last = e; await new Promise((ok) => setTimeout(ok, 1000 * (n + 1))); } finally { clearTimeout(t); } } throw last; })().finally(() => busy.delete(h)));
  return busy.get(h);
}
async function raw(h, path) { const hit = await (await caches.open(FILES)).match(url(h)); return hit ? hit.arrayBuffer() : get(h, path); }
// the four files Dex can't open without come first; pictures and the rest wait their turn, so a slow signal isn't shared out
const FIRST = ['db/meta.gz', 'db/names.gz', 'db/animals.gz', 'db/cols.gz'], SOON = /^(index\.html|vendor\/(fonts|leaflet).*|px\/(index|wide)\.json|db\/px2\.gz|[^/]+\.js)$/;
let warm = null;
const first = () => warm || (warm = (async () => { const M = await map(), c = await caches.open(FILES); await Promise.all(FIRST.map(async (p) => { if (!await c.match(url(M[p].h))) await get(M[p].h, p); })); })().catch(() => { warm = null; }));
const load = async (h) => JSON.parse(new TextDecoder().decode(await open(await raw(h))));
const latest = async () => { const r = await fetch(new URL('v.json', BASE), { cache: 'no-store' }); if (!r.ok) throw Error('v ' + r.status); return (await r.json()).i; };
async function map() { if (MAP) return MAP; let i = await kv('cur'); if (!i) { i = await latest(); await load(i); await kv('cur', i); } return MAP = await load(i); }
// a new version is fetched whole before it is used; the profile lives elsewhere and is never touched
// big files that changed (the recogniser) don't hold a new version up: Dex saves them again by itself afterwards
// a check that failed (no signal) doesn't count, so the next one can go straight away
let busyUp = null, opened = Date.now(); const knows = new Set(); // knows: pages that show the new version themselves
const update = () => busyUp || (busyUp = look().catch((e) => { checked = 0; throw e; }).finally(() => { busyUp = null; }));
// a page that was only just opened goes straight to the new version. Pages that know how to do it themselves decide on their own
async function tell() { const n = await kv('next'); if (!n || n === await kv('cur')) return; for (const w of await self.clients.matchAll({ type: 'window' })) { if (!new URL(w.url).pathname.startsWith(APP)) continue; w.postMessage('new-version'); if (!knows.has(w.id) && Date.now() - opened < 40000 && w.navigate) w.navigate(w.url).catch(() => {}); } }
async function look() {
  if (Date.now() - checked < 20000) return; checked = Date.now();
  const cur = await kv('cur'); if (!cur) return; await first(); const i = await latest(); if (i === cur || i === await kv('next')) return;
  const M = await load(i), old = await load(cur), c = await caches.open(FILES), have = new Set((await c.keys()).map((r) => r.url));
  const had = new Set(Object.entries(old).filter(([, f]) => have.has(new URL('e/' + f.h, BASE).href)).map(([p]) => p));
  for (const [p, f] of Object.entries(M)) if ((f.c || had.has(p) && f.n < 2e6) && !have.has(new URL('e/' + f.h, BASE).href)) await raw(f.h);
  await kv('next', i); await tell();
}
async function promote() { // only when Dex is opened afresh, so one page never mixes two versions
  const cur = await kv('cur'); let n = await kv('next');
  if (cur && !n) { const M = await map(), c = await caches.open(FILES); for (const p of FIRST) if (!await c.match(url(M[p].h))) { n = await latest(); if (n === cur) return; await load(n); break; } } // never got going: start on the newest
  if (!n || (await self.clients.matchAll({ type: 'window' })).filter((w) => new URL(w.url).pathname.startsWith(APP)).length > 1) return;
  await kv('cur', n); await kv('next', ''); MAP = warm = null; const M = await map(), keep = new Set([n, ...Object.values(M).map((f) => f.h)].map((h) => new URL('e/' + h, BASE).href)), c = await caches.open(FILES);
  for (const r of await c.keys()) if (r.url.includes('/e/') && !keep.has(r.url)) await c.delete(r);
}
// the small pictures go before the big sheets and the data nobody is looking at yet, so the screen fills quickly
const BIG = /^(s\d+\.jpg|db\/(more|places|credits|facts|names2|museums)\.gz|gal\/|px\/\d+\.webp)/, small = new Set();
const afterSmall = async () => { const end = Date.now() + 15000; await new Promise((ok) => setTimeout(ok, 120)); while (small.size && Date.now() < end) await Promise.race([Promise.allSettled([...small]), new Promise((ok) => setTimeout(ok, 1000))]); };
async function serve(e, path) {
  if (!await key()) return Response.redirect(BASE.href + '?again', 302);
  if (path === '__list') return Response.json([[await kv('cur'), 60000], ...Object.entries(await map()).map(([p, f]) => [f.h, f.n, p])]);
  if (path === '__busy') return Response.json({ n: busy.size, up: !!busyUp }); // what is being fetched for the screen or an update
  if (!path) path = 'index.html';
  if (e.request.mode === 'navigate') { opened = Date.now(); await promote().catch(() => {}); e.waitUntil(update().catch(() => {})); }
  const f = (await map())[path]; if (!f) return new Response('', { status: 404 });
  if (path === 'index.html') e.waitUntil(first()); else if (!FIRST.includes(path) && !SOON.test(path)) await first();
  const here = BIG.test(path) && !await (await caches.open(FILES)).match(url(f.h)); if (here) await afterSmall();
  const job = raw(f.h, path); if (path.startsWith('sm/')) { small.add(job); job.catch(() => {}).finally(() => small.delete(job)); }
  const b = await open(await job), H = { 'content-type': f.t, 'accept-ranges': 'bytes' }, g = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || '');
  if (g) { const a = +g[1], z = Math.min(g[2] ? +g[2] : b.byteLength - 1, b.byteLength - 1); return new Response(b.slice(a, z + 1), { status: 206, headers: { ...H, 'content-range': `bytes ${a}-${z}/${b.byteLength}` } }); }
  return new Response(b, { headers: H });
}
const SHELL = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open('dex-shell').then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim().then(() => update()).then(tell).catch(() => {})));
self.addEventListener('message', (e) => { if (e.data && e.data.raw) { e.waitUntil((async () => { KEY = await ready(e.data.raw); await kv('raw', e.data.raw); e.ports[0].postMessage('ok'); })().catch((x) => e.ports[0].postMessage(String(x)))); return; } if (e.data === 'forget') KEY = MAP = null; if (e.data === 'knows') { if (e.source) knows.add(e.source.id); kv('next').then(async (n) => { if (n && n !== await kv('cur') && e.source) e.source.postMessage('new-version'); }).catch(() => {}); } if (e.data === 'check') e.waitUntil(update().catch(() => {})); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (u.origin !== location.origin || !u.pathname.startsWith(BASE.pathname) || e.request.method !== 'GET') return;
  if (u.pathname.startsWith(APP)) { e.respondWith(serve(e, decodeURIComponent(u.pathname.slice(APP.length))).catch((x) => new Response(e.request.mode === 'navigate' ? '<meta name=viewport content="width=device-width"><p style="font:18px system-ui;padding:60px 24px">Dex needs the internet to finish setting up. Connect and <a href="">try again</a>.</p>' : String(x), { status: 503, headers: { 'content-type': 'text/html;charset=utf-8' } }))); return; }
  const s = u.pathname.slice(BASE.pathname.length); if (['', 'index.html', ...SHELL.slice(1)].includes(s)) e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open('dex-shell').then((k) => k.put(new URL(s === 'index.html' ? './' : s || './', BASE), c))); } return r; }).catch(async () => await caches.match(new URL(s === 'index.html' ? './' : s || './', BASE)) || Response.error()));
});
