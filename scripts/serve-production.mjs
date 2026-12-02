import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
createServer(async (req,res) => {
  try {
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path.startsWith('/projeto-teste/')) path=path.slice('/projeto-teste'.length);
    if(path==='/vizinho.txt') { res.writeHead(200,{'Content-Type':'text/plain'}); res.end('outro projeto'); return; }
    if(path.endsWith('/')) path+='index.html';
    const target=resolve(root,'.'+path);
    if(!target.startsWith(root+sep) || !(await stat(target)).isFile()) throw new Error();
    const ext=target.slice(target.lastIndexOf('.'));
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(await readFile(target));
  } catch { res.writeHead(404); res.end('Não encontrado'); }
}).listen(4173,'127.0.0.1',()=>console.log('Produção: http://127.0.0.1:4173 — projeto: /projeto-teste/'));
