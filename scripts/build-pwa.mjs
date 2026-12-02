import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
// Explicit public asset allowlist generated from the production build only.
async function list(dir) {
  const result=[];
  for(const entry of await readdir(dir,{withFileTypes:true})) {
    const path=dir+'/'+entry.name;
    if(entry.isDirectory()) result.push(...await list(path));
    else if(/\.(html|css|js|png|svg|webmanifest|woff2)$/.test(path) && entry.name!=='sw.js') result.push(path.replace(/^dist\//,''));
  }
  return result;
}
const files=(await list('dist')).sort();
const hash=createHash('sha256');
for(const path of files) hash.update(path).update(await readFile('dist/'+path));
const version=hash.digest('hex').slice(0,16);
const sw=`const ASSETS = ${JSON.stringify(files)};
const BASE = new URL('./', self.location.href);
const PREFIX = 'cruz-de-odus:' + BASE.pathname + ':';
const CACHE = PREFIX + '${version}';
const allowed = new Set(ASSETS.map(path => new URL(path, BASE).href));
const entry = new URL('index.html', BASE).href;
allowed.add(BASE.href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, BASE), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  // No query strings, non-GET requests, unrelated apps or arbitrary runtime caching.
  if (request.method !== 'GET' || !allowed.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = request.url === BASE.href ? entry : request.url;
    const cached = await cache.match(key);
    if (cached) return cached;
    return fetch(request); // Never write a runtime response to storage.
  })());
});
`;
await writeFile('dist/sw.js',sw);
await writeFile('dist/.nojekyll','');
console.log('PWA: '+files.length+' recursos públicos; cache '+version);
