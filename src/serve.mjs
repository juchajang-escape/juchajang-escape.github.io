// 확인용 로컬 서버: node serve.mjs
import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),ok={'/':'index.html','/sim.js':'src/sim.js'};
createServer(async(q,s)=>{const f=ok[q.url.split(/[?#]/)[0]];if(!f){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':(f.endsWith('.js')?'text/javascript':'text/html')+';charset=utf-8','cache-control':'no-store'});s.end(await readFile(new URL(f,root)))}).listen(8765,'127.0.0.1',()=>console.log('http://localhost:8765'));
