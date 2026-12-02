import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
test('upgrade remove somente caches antigos do próprio app',async()=>{
  const source=await readFile('dist/sw.js','utf8');
  const events:Record<string,(event:any)=>void>={};
  const removed:string[]=[]; const requested:string[]=[];
  let cacheName='';let claimed=false;
  const cache={addAll:async(requests:Request[])=>requested.push(...requests.map(r=>r.url))};
  const sandbox={
    URL, Request,
    self:{location:{href:'https://example.org/meu-app/sw.js'},addEventListener:(name:string,fn:(event:any)=>void)=>events[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{claimed=true;}}},
    caches:{open:async(name:string)=>{cacheName=name;return cache;},keys:async()=>[cacheName,'cruz-de-odus:/meu-app/:antigo','cruz-de-odus:/outro/:antigo','outra-aplicacao'],delete:async(name:string)=>removed.push(name)},
  };
  vm.runInNewContext(source,sandbox);
  let pending=Promise.resolve();events.install({waitUntil:(promise:Promise<void>)=>pending=promise});await pending;
  expect(requested.length).toBeGreaterThan(5);
  expect(requested.every(url=>url.startsWith('https://example.org/meu-app/')&&!url.includes('?'))).toBe(true);
  events.activate({waitUntil:(promise:Promise<void>)=>pending=promise});await pending;
  expect(removed).toEqual(['cruz-de-odus:/meu-app/:antigo']);expect(claimed).toBe(true);
  for(const url of ['https://example.org/','https://example.org/meu-app/private','https://example.org/meu-app/index.html?birth=1999']){
    let intercepted=false;events.fetch({request:new Request(url),respondWith:()=>{intercepted=true;}});expect(intercepted).toBe(false);
  }
});
