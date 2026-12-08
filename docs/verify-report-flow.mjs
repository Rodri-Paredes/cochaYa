import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createServer as createTcpServer} from 'node:net';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const reservePort=()=>new Promise(resolve=>{const server=createTcpServer();server.listen(0,'127.0.0.1',()=>{const port=server.address().port;server.close(()=>resolve(port));});});
const [fixturePort,webPort,debugPort]=await Promise.all([reservePort(),reservePort(),reservePort()]);
const profile=await mkdtemp(join(tmpdir(),'cochaya-report-flow-'));
const web=`http://127.0.0.1:${webPort}`;
const categories=[['potholes','Baches'],['street_lights','Alumbrado público'],['garbage','Residuos'],['green_areas','Áreas verdes'],['sidewalks','Acera'],['drainage','Drenaje']].map(([code,name])=>({code,name,active:true}));
let holdCategories=true,releaseCategories,holdSubmit=false,releaseSubmit,holdNextNearby=false,releaseHeldNearby,malformedNearbyNext=false,submitMode='ok',statusMode='not-found';
const submissions=[];
const statusChecks=[];
const nearbyQueries=[];
const fixtureApi=createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');
  res.setHeader('Content-Type','application/json');
  if(req.method==='OPTIONS'){res.end();return;}
  const path=new URL(req.url,'http://127.0.0.1:5187').pathname.replace(/^\/api/,'');
  const respond=(body,status=200)=>{res.statusCode=status;res.end(JSON.stringify(body));};
  if(path==='/catalogs/categories'){
    if(holdCategories)await new Promise(resolve=>releaseCategories=resolve);
    return respond(categories);
  }
  if(path==='/incidents/submission-status'&&req.method==='GET'){
    const key=new URL(req.url,'http://127.0.0.1:5187').searchParams.get('key');statusChecks.push(key);
    const existing=submissions.find(item=>item.operationKey===key);
    if(statusMode==='found'&&existing)return respond({_id:'private-synthetic-id',title:existing.title,status:'pending',createdAt:'2026-10-16T12:00:00.000Z'});
    return respond({message:'Todavía no encontramos un reporte confirmado para este envío. Puedes comprobarlo otra vez o reintentar con el mismo formulario.'},404);
  }
  if(path==='/notifications')return respond({items:[],total:0,unread:0,page:1,limit:30});
  if(path==='/incidents/nearby'){
    const query=new URL(req.url,'http://127.0.0.1:5187').searchParams,category=query.get('category');
    const latitude=query.get('latitude'),longitude=query.get('longitude');nearbyQueries.push({category,latitude,longitude});
    if(holdNextNearby){holdNextNearby=false;await new Promise(resolve=>releaseHeldNearby=resolve);}
    if(malformedNearbyNext){malformedNearbyNext=false;return respond({items:[]});}
    return respond([{_id:`nearby-${category}-${latitude}-${longitude}`,title:`Coincidencia ${category} (${latitude}, ${longitude})`}]);
  }
  if(path==='/incidents'&&req.method==='POST'){
    let body='';for await(const chunk of req)body+=chunk;
    const record=JSON.parse(body);submissions.push(record);
    if(holdSubmit)await new Promise(resolve=>releaseSubmit=resolve);
    if(submitMode==='reject')return respond({message:'La fotografía no se puede adjuntar. Elige otra imagen adecuada para el reporte.'},422);
    if(submitMode==='missing-id')return respond({message:'Confirmación sintética incompleta'},201);
    return respond({_id:'private-synthetic-id',title:record.title},201);
  }
  if(path==='/incidents')return respond([]);
  return respond({message:'Ruta sintética no configurada',path},404);
});
await new Promise(resolve=>fixtureApi.listen(fixturePort,'127.0.0.1',resolve));
let ws,vite,firefox;
try{
  const build=spawn('npm',['run','build'],{cwd:'project',stdio:'inherit',env:{...process.env,VITE_API_URL:`http://127.0.0.1:${fixturePort}/api`}});
  const buildCode=await new Promise((resolve,reject)=>{build.once('error',reject);build.once('exit',resolve);});
  assert.equal(buildCode,0,'No se pudo compilar la web con la API sintética');
  vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(webPort),'--strictPort'],{cwd:'project',stdio:'inherit'});
  firefox=spawn('firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port',String(debugPort)],{stdio:'ignore'});
  for(let n=0;n<150;n++){try{if((await fetch(web)).ok)break;}catch{}await wait(100);}
  for(let n=0;n<150;n++){try{ws=new WebSocket(`ws://127.0.0.1:${debugPort}/session`);await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});break;}catch{await wait(100);}}
  assert.equal(ws?.readyState,1,'Firefox BiDi no inició');
  let seq=0;const pending=new Map(),errors=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}if(m.method==='log.entryAdded'&&m.params.type==='javascript'&&m.params.level==='error')errors.push(m.params.text);};
  const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?reject(Error(m.message)):resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
  const session=await bidi('session.new',{capabilities:{}}),{context}=await bidi('browsingContext.create',{type:'tab'});
  await bidi('session.subscribe',{events:['log.entryAdded']});
  const decode=r=>r.type==='object'?Object.fromEntries(r.value.map(([k,v])=>[k,decode(v)])):r.type==='array'?r.value.map(decode):r.value;
  const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text);return decode(r.result);};
  const until=async expression=>{for(let n=0;n<150;n++){if(await evaluate(expression))return;await wait(100);}throw Error('No apareció: '+expression+' Estado: '+await evaluate('document.body.innerText')+' Consola: '+JSON.stringify(errors));};
  const click=label=>evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true;})()`);
  const fill=(selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const has=value=>`document.body.innerText.includes(${JSON.stringify(value)})`;
  const checks=[];const check=name=>{checks.push(name);console.log('PASS '+name);};
  await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:1000},devicePixelRatio:1});
  await bidi('browsingContext.navigate',{context,url:web+'/login',wait:'complete'});
  await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'synthetic-citizen',name:'Ciudadana de prueba',email:'demo@example.test',role:'citizen',token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);
  await bidi('browsingContext.navigate',{context,url:web+'/report',wait:'complete'});
  await until(has('Cargando categorías'));
  assert.equal(await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Actualizar categorías'))?.disabled`),true,'El botón de actualización debe quedar bloqueado durante la carga');
  check('Carga de categorías muestra modal de espera');
  releaseCategories();holdCategories=false;
  await until(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button')?.textContent.includes('Baches')`);
  await evaluate(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button').click()`);
  await click('Confirmar ubicación');
  holdNextNearby=true;await click('Consultar coincidencias a 30 m');await until(has('Buscando reportes para la categoría y ubicación actuales.'));
  for(let n=0;n<50&&!releaseHeldNearby;n++)await wait(20);
  assert.equal(typeof releaseHeldNearby,'function','La API sintética debe retener la búsqueda anterior');
  await evaluate(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button:nth-child(2)').click()`);
  assert.equal(await evaluate(`document.body.innerText.includes('Coincidencia potholes')`),false,'Cambiar categoría debe borrar inmediatamente resultados anteriores');
  await click('Consultar coincidencias a 30 m');await until(has('Coincidencia street_lights'));
  releaseHeldNearby();await wait(250);
  assert.equal(await evaluate(`document.body.innerText.includes('Coincidencia potholes')`),false,'Una respuesta vieja no debe reemplazar los resultados actuales');
  check('Cambiar categoría limpia coincidencias y descarta una respuesta anterior tardía');
  await evaluate(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button').click()`);
  assert.equal(await evaluate(`document.body.innerText.includes('Coincidencia street_lights')`),false,'Cambiar otra vez categoría debe limpiar la lista visible');
  check('Cambiar categoría también limpia resultados ya consultados');
  holdNextNearby=true;await click('Consultar coincidencias a 30 m');
  for(let n=0;n<50&&!releaseHeldNearby;n++)await wait(20);
  const oldLocationQuery=nearbyQueries.at(-1);assert.equal(typeof releaseHeldNearby,'function','La consulta anterior a mover el punto debe quedar retenida');
  await evaluate(`(()=>{const map=document.querySelector('.leaflet-container'),r=map.getBoundingClientRect();map.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:r.left+r.width*.72,clientY:r.top+r.height*.42,view:window}));})()`);
  await click('Confirmar ubicación');
  await click('Consultar coincidencias a 30 m');
  await until(`document.body.innerText.includes('Coincidencia potholes (')`);
  const currentLocationQuery=nearbyQueries.at(-1);
  assert.notEqual(currentLocationQuery.latitude,oldLocationQuery.latitude,'La selección nueva debe usar otra latitud');
  assert.notEqual(currentLocationQuery.longitude,oldLocationQuery.longitude,'La selección nueva debe usar otra longitud');
  const currentLocationTitle=`Coincidencia potholes (${currentLocationQuery.latitude}, ${currentLocationQuery.longitude})`;
  const oldLocationTitle=`Coincidencia potholes (${oldLocationQuery.latitude}, ${oldLocationQuery.longitude})`;
  releaseHeldNearby();await wait(250);
  assert.equal(await evaluate(`document.body.innerText.includes(${JSON.stringify(currentLocationTitle)})`),true,'La respuesta con el punto actual debe seguir visible');
  assert.equal(await evaluate(`document.body.innerText.includes(${JSON.stringify(oldLocationTitle)})`),false,'La respuesta del punto anterior debe descartarse');
  check('Cambiar punto limpia coincidencias y descarta la respuesta de coordenadas anteriores');
  malformedNearbyNext=true;await click('Consultar coincidencias a 30 m');await until(has('La respuesta de reportes cercanos no es válida. Vuelve a consultar.'));
  assert.equal(await evaluate(`document.body.innerText.includes(${JSON.stringify(currentLocationTitle)})`),false,'Una respuesta 2xx malformada no debe conservar como actual la lista anterior');
  await click('Consultar coincidencias a 30 m');await until(has('Coincidencia potholes ('));
  assert.equal(await evaluate(`document.body.innerText.includes('La respuesta de reportes cercanos no es válida.')`),false,'La nueva consulta válida debe recuperar la pantalla sin el error anterior');
  check('Una respuesta 2xx malformada falla de forma recuperable y una nueva consulta funciona');
  await click('Enviar Reporte');
  await until(has('al menos 10 caracteres'));
  assert.equal(submissions.length,0);check('Validación detiene el envío si faltan título, descripción o foto');
  await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(200);
  assert.ok(await evaluate(`document.documentElement.scrollWidth<=innerWidth`),'El formulario desborda a 390 px');
  const carousel=await evaluate(`(()=>{const g=document.querySelector('[role="group"][aria-label="Categorías disponibles"]');return {scrollWidth:g.scrollWidth,clientWidth:g.clientWidth,count:g.children.length,overflow:getComputedStyle(g).overflowX,wrap:getComputedStyle(g).flexWrap,viewport:innerWidth}})()`);
  assert.ok(carousel.scrollWidth>carousel.clientWidth,'Carrusel sin desbordamiento interno: '+JSON.stringify(carousel));
  check('Carrusel de categorías funciona a 390 px sin overflow de pantalla');
  await fill('#title','Bache en avenida América');
  await fill('#description','Bache profundo frente al mercado central');
  await evaluate(`(()=>{const c=document.createElement('canvas');${process.env.COCHAYA_TEST_LARGE_PHOTO==='1' ? "c.width=1600;c.height=1200;const x=c.getContext('2d'),img=x.createImageData(c.width,c.height);let seed=1234567;for(let i=0;i<img.data.length;i+=4){for(let k=0;k<3;k++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;img.data[i+k]=seed&255;}img.data[i+3]=255;}x.putImageData(img,0,0);" : "c.width=160;c.height=100;const x=c.getContext('2d');x.fillStyle='#63758b';x.fillRect(0,0,160,100);"}window.syntheticPhoto=c.toDataURL('image/png');const b=Uint8Array.from(atob(window.syntheticPhoto.split(',')[1]),c=>c.charCodeAt(0));window.syntheticPhotoBytes=b.length;const dt=new DataTransfer();dt.items.add(new File([b],'foto-sintetica.png',{type:'image/png'}));const input=document.querySelector('input[aria-label="Adjuntar fotografías"]');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(`!!document.querySelector('img[alt="Foto de reporte"]')`);
  assert.equal(await click('Confirmar ubicación'),true);
  holdSubmit=true;await click('Enviar Reporte');await until(has('Guardando tu reporte'));
  assert.equal(await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Enviando Reporte'))?.disabled`),true);
  assert.equal(submissions.length,1);check('Envío muestra modal y bloquea doble envío');
  releaseSubmit();holdSubmit=false;
  await until(has('Reporte recibido'));
  assert.equal(await evaluate(`document.body.innerText.includes('private-synthetic-id')`),false);
  assert.deepEqual(submissions[0].images.length,1);assert.equal(submissions[0].category,'potholes');
  if(process.env.COCHAYA_TEST_LARGE_PHOTO==='1'){
    assert.ok(await evaluate('window.syntheticPhotoBytes')>5*1024*1024,'La foto sintética debe superar 5 MB');
    const image=submissions[0].images[0];
    assert.ok(image.startsWith('data:image/jpeg;base64,'));
    assert.ok(Buffer.from(image.split(',')[1],'base64').length<=5*1024*1024);
    check('Reporte comprime una foto sintética de más de 5 MB antes de enviarla');
  }
  check('Confirmación oculta el ID y la API recibe categoría y foto');
  await click('Crear otro reporte');await until(`!!document.querySelector('#title')`);
  await fill('#title','Luminaria sin servicio');await fill('#description','Luminaria apagada en la esquina');
  await evaluate(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button:nth-child(2)').click()`);
  await click('Confirmar ubicación');
  await evaluate(`(()=>{const b=Uint8Array.from(atob(window.syntheticPhoto.split(',')[1]),c=>c.charCodeAt(0));const d=new DataTransfer();d.items.add(new File([b],'foto-sintetica.png',{type:'image/png'}));const i=document.querySelector('input[aria-label="Adjuntar fotografías"]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(`!!document.querySelector('img[alt="Foto de reporte"]')`);
  submitMode='missing-id';await click('Enviar Reporte');await until(has('No pudimos confirmar el registro'));
  assert.equal(await evaluate(`document.querySelector('#title').value`),'Luminaria sin servicio');
  assert.equal(await evaluate(`document.querySelector('#description').value`),'Luminaria apagada en la esquina');
  assert.equal(await evaluate(`document.querySelectorAll('img[alt="Foto de reporte"]').length`),1);
  assert.equal(await evaluate(`document.body.innerText.includes('Reporte recibido')`),false);
  const retryKey=submissions.at(-1).operationKey;check('Respuesta 2xx sin código no confirma y conserva formulario, foto y clave');
  assert.ok(await evaluate(`document.body.innerText.includes('Comprobar si quedó registrado')`),'Debe ofrecer comprobación por clave tras respuesta ambigua');
  await click('Comprobar si quedó registrado');await until(has('Todavía no encontramos un reporte confirmado'));
  assert.equal(await evaluate(`document.querySelector('#title').value`),'Luminaria sin servicio');
  assert.equal(await evaluate(`document.querySelector('#description').value`),'Luminaria apagada en la esquina');
  assert.equal(await evaluate(`document.querySelectorAll('img[alt="Foto de reporte"]').length`),1);
  assert.equal(statusChecks.at(-1),retryKey);check('Sin coincidencia conserva formulario y consulta la misma clave');
  statusMode='found';await click('Comprobar si quedó registrado');await until(has('Reporte recibido'));
  assert.equal(statusChecks.at(-1),retryKey);assert.equal(await evaluate(`document.body.innerText.includes('private-synthetic-id')`),false);
  check('Coincidencia por clave confirma el guardado sin mostrar ID interno');
  await click('Crear otro reporte');await until(`!!document.querySelector('#title')`);
  await fill('#title','Luminaria sin servicio');await fill('#description','Luminaria apagada en la esquina');
  await evaluate(`document.querySelector('[role="group"][aria-label="Categorías disponibles"] button:nth-child(2)').click()`);
  await click('Confirmar ubicación');
  await evaluate(`(()=>{const b=Uint8Array.from(atob(window.syntheticPhoto.split(',')[1]),c=>c.charCodeAt(0));const d=new DataTransfer();d.items.add(new File([b],'foto-sintetica.png',{type:'image/png'}));const i=document.querySelector('input[aria-label="Adjuntar fotografías"]');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  await until(`!!document.querySelector('img[alt="Foto de reporte"]')`);
  submitMode='reject';await click('Enviar Reporte');await until(has('no se puede adjuntar'));const retryAfterRejectionKey=submissions.at(-1).operationKey;
  assert.equal(await evaluate(`document.querySelector('#title').value`),'Luminaria sin servicio');
  assert.equal(await evaluate(`document.querySelector('#description').value`),'Luminaria apagada en la esquina');
  assert.equal(await evaluate(`document.querySelectorAll('img[alt="Foto de reporte"]').length`),1);
  assert.equal(submissions.at(-1).operationKey,retryAfterRejectionKey);
  check('Rechazo cierra la carga y conserva texto/foto para reintentar');
  submitMode='ok';await click('Enviar Reporte');await until(has('Reporte recibido'));assert.equal(submissions.at(-1).operationKey,retryAfterRejectionKey);
  assert.deepEqual(errors,[]);check('Reintento exitoso sin excepciones JavaScript');
  const out=process.env.COCHAYA_REPORT_EVIDENCE_DIR||'docs/evidencias/2026-10-16/nearby-contract';await mkdir(out,{recursive:true});
  await writeFile(out+'/resultado.json',JSON.stringify({at:new Date().toISOString(),environment:'Build web de producción servido por Vite Preview con API sintética; no prueba teléfono ni clasificador real.',browser:session.capabilities.browserVersion,checks,submissions:submissions.length,statusChecks:statusChecks.length,errors},null,2));
  await bidi('session.end');
}finally{ws?.close();fixtureApi.close();vite?.kill();firefox?.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
