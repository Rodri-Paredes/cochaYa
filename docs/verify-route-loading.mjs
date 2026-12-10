// Smoke de compilación de producción y recuperación de un fragmento bloqueado.
// No valida operaciones de API ni requiere una base de datos.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,mkdir,writeFile,rm,readdir,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,extname} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const root=resolve('project/dist'),base='http://127.0.0.1:5186',requests=[];
let blockAnalytics=false,delayLogin=false;
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,base).pathname;requests.push(pathname);
 if(blockAnalytics && /\/assets\/ManagementAnalytics-.*\.js$/.test(pathname)){res.writeHead(503,{'Content-Type':'text/javascript'});res.end('');return;}
 if(delayLogin && /\/assets\/LoginPage-.*\.js$/.test(pathname))await wait(1200);
 const relative=pathname.startsWith('/assets/')?pathname.slice(1):'index.html';
 const file=resolve(root,relative);
 if(!file.startsWith(root+'/')){res.writeHead(403);res.end();return;}
 try{const bytes=await readFile(file);res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.svg':'image/svg+xml'}[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(5186,'127.0.0.1',r));
const profile=await mkdtemp(join(tmpdir(),'cochaya-loading-'));
const firefox=spawn('firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','9236'],{stdio:'ignore'});
let ws;
try {
 for(let n=0;n<100;n++){try{ws=new WebSocket('ws://127.0.0.1:9236/session');await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});break;}catch{await wait(100);}}
 assert.equal(ws.readyState,1);
 let seq=0;const pending=new Map();
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
 const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?reject(Error(m.message)):resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
 const session=await bidi('session.new',{capabilities:{}}),{context}=await bidi('browsingContext.create',{type:'tab'});
 const decode=r=>r.type==='object'?Object.fromEntries(r.value.map(([k,v])=>[k,decode(v)])):r.type==='array'?r.value.map(decode):r.value;
 const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text);return decode(r.result);};
 const until=async expression=>{for(let n=0;n<100;n++){if(await evaluate(expression))return;await wait(100);}throw Error('No apareció: '+expression+' Estado: '+await evaluate('document.body.innerText'));};
 const go=path=>bidi('browsingContext.navigate',{context,url:base+path,wait:'complete'});
 const checks=[];const check=name=>{checks.push(name);console.log('PASS '+name);};
 await go('/');await until("!!document.querySelector('h1') && document.body.innerText.includes('cochaYa!')");
 assert.ok(requests.some(p=>p.includes('/LandingPage-')));assert.ok(!requests.some(p=>p.includes('/AdminDashboard-')||p.includes('/TechnicianPanel-')||p.includes('/CatalogsPage-')));check('Landing de producción sin descargar paneles restringidos');
 delayLogin=true;await go('/login');await until("document.body.innerText.includes('Cargando cochaYa!')");await until("!!document.querySelector('input[type=password]')");delayLogin=false;check('Estado accesible de carga y acceso disponibles');
 await go('/admin');await until("location.pathname==='/login' && !!document.querySelector('input[type=password]')");assert.ok(!requests.some(p=>p.includes('/AdminDashboard-')));check('Ruta administrativa sin sesión redirige antes de descargar panel');
 await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'admin',name:'DEMO',email:'admin@example.test',role:'admin',token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);
 blockAnalytics=true;await go('/analytics');await until("document.body.innerText.includes('No se pudo abrir esta pantalla')");check('Fallo de fragmento presenta recuperación');
 const output='docs/evidencias/2026-10-16/route-loading';await mkdir(output,{recursive:true});
 const shot=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/CP-42-recuperacion-pantalla.png',Buffer.from(shot.data,'base64'));
 blockAnalytics=false;await evaluate(`document.querySelector('button').click()`);await until("[...document.querySelectorAll('h1')].some(h=>h.textContent==='Indicadores de mantenimiento')");check('Recargar recupera la pantalla tras restablecer el fragmento');
 const names=await readdir(join(root,'assets')),entry=names.find(n=>/^index-.*\.js$/.test(n));const entryBytes=(await stat(join(root,'assets',entry))).size;
 await writeFile(output+'/route-loading.json',JSON.stringify({at:new Date().toISOString(),environment:'Firefox sobre dist de producción; fallo HTTP 503 intencional de un fragmento; API no validada',browser:session.capabilities.browserVersion,checks,entryBytes,previousEntryApproxBytes:637380},null,2));
 await bidi('session.end');
}finally{ws?.close();server.close();firefox.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
