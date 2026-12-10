// Recorrido visual/funcional de la portada con Firefox y un mapa sintético.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const profile=await mkdtemp(join(tmpdir(),'cochaya-landing-'));
const web='http://127.0.0.1:5184';
const markers=[
  {id:'demo-1',title:'[DEMO] Bache en avenida',categoryName:'Baches',status:'pending',latitude:-17.3833,longitude:-66.1667},
  {id:'demo-2',title:'[DEMO] Luminaria apagada',categoryName:'Luminarias',status:'in_progress',latitude:-17.3912,longitude:-66.1578},
  {id:'demo-3',title:'[DEMO] Área verde',categoryName:'Áreas verdes',status:'resolved',latitude:-17.3745,longitude:-66.1456},
  {id:'demo-4',title:'[DEMO] Fuga de agua',categoryName:'Agua',status:'pending',latitude:-17.3789,longitude:-66.1621},
];
let failMap=false;
const fixture=createServer((req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Content-Type','application/json');
  if(req.method==='OPTIONS'){res.end();return;}
  if(new URL(req.url,'http://localhost').pathname==='/api/incidents/public-map'){
    if(failMap){res.statusCode=503;res.end(JSON.stringify({message:'Fallo sintético'}));return;}
    res.end(JSON.stringify({items:markers}));return;
  }
  res.statusCode=404;res.end('{}');
});
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5184','--strictPort'],{cwd:'project',stdio:'inherit',env:{...process.env,VITE_API_URL:'http://127.0.0.1:5185/api'}});
const firefox=spawn('firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','9235'],{stdio:'ignore'});
await new Promise(resolve=>fixture.listen(5185,'127.0.0.1',resolve));
let ws;
try {
  for(let i=0;i<100;i++){try{ws=new WebSocket('ws://127.0.0.1:9235/session');await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});break;}catch{await wait(100);}}
  assert.equal(ws.readyState,1);
  let seq=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}if(m.method==='log.entryAdded'&&m.params.type==='javascript'&&m.params.level==='error')errors.push(m.params.text);};
  const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?reject(Error(m.message)):resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
  const session=await bidi('session.new',{capabilities:{}}),{context}=await bidi('browsingContext.create',{type:'tab'});
  await bidi('session.subscribe',{events:['log.entryAdded']});
  const decode=r=>r.type==='object'?Object.fromEntries(r.value.map(([k,v])=>[k,decode(v)])):r.type==='array'?r.value.map(decode):r.value;
  const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text);return decode(r.result);};
  const until=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await wait(100);}throw Error('No apareció: '+expression+' Estado: '+await evaluate('document.body.innerText')+' errores: '+JSON.stringify(errors));};
  const output='docs/evidencias/2026-10-16/landing';await mkdir(output,{recursive:true});const checks=[];
  const check=name=>{checks.push(name);console.log('PASS '+name);};
  const capture=async name=>{const shot=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/'+name+'.png',Buffer.from(shot.data,'base64'));};
  await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:900},devicePixelRatio:1});
  await bidi('browsingContext.navigate',{context,url:web+'/',wait:'complete'});
  await until(`document.querySelector('#landing-title')?.textContent==='Cuidemos lo que compartimos.'`);
  await until(`document.querySelectorAll('.leaflet-overlay-pane .leaflet-interactive').length===4`);
  assert.equal(await evaluate(`document.querySelectorAll('.landing-nav a').length`),6);
  assert.ok(await evaluate(`document.querySelector('a.landing-primary')?.getAttribute('href')==='/login' && document.querySelector('a.landing-secondary')?.getAttribute('href')==='#mapa'`));check('Navegación, acciones y mapa público están presentes');
  assert.ok(await evaluate(`(()=>{const skip=document.querySelector('.landing-skip');skip.focus();return document.activeElement===skip&&skip.getBoundingClientRect().top>=0&&skip.getBoundingClientRect().top<30;})()`));
  await evaluate(`document.activeElement.blur()`);check('Enlace para saltar al contenido aparece al recibir foco');
  assert.ok(await evaluate(`!document.body.innerText.includes('312') && !document.body.innerText.includes('187') && !document.body.innerText.includes('Integración institucional')`));
  assert.equal(await evaluate(`document.querySelectorAll('.landing-category-list li').length`),6);
  assert.equal(await evaluate(`document.querySelectorAll('.landing-process-list li').length`),3);check('Categorías actuales y recorrido real sustituyen contadores/promesas de relleno');
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  assert.ok(await evaluate(`document.querySelector('.landing-map').getBoundingClientRect().width>450`));
  await wait(1800); // Allow OSM tiles to finish before saving the visual evidence.
  await capture('CP-54-landing-escritorio');check('Escritorio 1366 px sin desbordamiento; mapa ocupa su columna');
  await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(250);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
  assert.ok(await evaluate(`document.querySelector('.landing-primary').getBoundingClientRect().width<=innerWidth-30`));
  assert.ok(await evaluate(`document.querySelector('.landing-nav-cta').getBoundingClientRect().right<=innerWidth`));
  await capture('CP-54-landing-movil');check('Móvil 390 px prioriza titular/acciones y no desborda');
  assert.ok(await evaluate(`!/[\\p{Emoji_Presentation}]/u.test(document.body.innerText)`));check('Texto visible sin emojis');
  failMap=true;await bidi('browsingContext.navigate',{context,url:web+'/',wait:'complete'});await until(`document.querySelector('.landing-map-note')?.textContent.includes('Mapa temporalmente no disponible')`);assert.ok(await evaluate(`!!document.querySelector('.landing-primary')`));check('Fallo del mapa da una explicación y conserva la acción principal');
  assert.deepEqual(errors,[]);check('Sin excepciones JavaScript');
  await writeFile(output+'/landing.json',JSON.stringify({at:new Date().toISOString(),environment:'Firefox headless; Vite; API pública simulada con cuatro marcadores sintéticos',browser:session.capabilities.browserVersion,checks,errors},null,2));
  await bidi('session.end');
} finally {ws?.close();fixture.close();vite.kill();firefox.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
