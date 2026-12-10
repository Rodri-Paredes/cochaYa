// Prueba de interfaz aislada: Firefox real, API simulada con 45 casos sintéticos.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const profile=await mkdtemp(join(tmpdir(),'cochaya-pagination-'));
const web='http://127.0.0.1:5184';
const vite=spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5184','--strictPort'],{cwd:'project',stdio:'inherit',env:{...process.env,VITE_API_URL:'http://127.0.0.1:5185/api'}});
const firefox=spawn('firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','9235'],{stdio:'ignore'});
   const rows=Array.from({length:45},(_,n)=>({_id:String(n+1),title:'[DEMO] Caso '+String(n+1).padStart(2,'0'),description:'Descripción sintética de prueba',category:'potholes',status:'pending',priority:n%2?'high':'medium',latitude:-17.3895,longitude:-66.1568,reportedBy:{name:'Ciudadano DEMO'},createdAt:'2026-10-12T12:00:00Z',__v:0,history:[]}));

const calls=[];const assignments=[];let failQuery=false;let failAssignment=false;let backupHealth='recent';
const sampleTechnicians=[{_id:'tech-1',name:'Técnico de prueba',email:'tech@example.test',role:'technician'}];
const fixtureApi=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');res.setHeader('Content-Type','application/json');
 if(req.method==='OPTIONS'){res.end();return;}
 const u=new URL(req.url,'http://127.0.0.1:5185');
     calls.push(u.pathname+u.search);
     const p=u.pathname.slice(4),q=u.searchParams;
     const respond=data=>res.end(JSON.stringify(data));
     if(p==='/admin/backups/status'){
       if(backupHealth==='unavailable'){res.statusCode=503;return respond({message:'Fallo sintético del estado de respaldos'});}
       const now=Date.now(),enabled=backupHealth!=='disabled',stale=['stale','disabled'].includes(backupHealth);
       const lastSuccessAt=new Date(now-(stale?26:2)*60*60*1000).toISOString();
       const lastAttemptAt=backupHealth==='disabled'?null:new Date(now-15*60*1000).toISOString();
       return respond({enabled,health:backupHealth,running:backupHealth==='running',lastAttemptAt,lastSuccessAt,lastRunStatus:backupHealth==='failed'?'failed':backupHealth==='running'?'running':backupHealth==='disabled'?'disabled':'succeeded',nextRunAt:enabled?new Date(now+12*60*60*1000).toISOString():null,retentionDays:enabled?30:null});
     }
     if(p==='/catalogs/categories')return respond([{code:'potholes',name:'Baches',active:true}]);
     if(p==='/catalogs/teams')return respond([]);
     if(p==='/admin/technicians')return respond(sampleTechnicians);
     if(p==='/auth/me')return respond({_id:'admin',name:'Administración DEMO',email:'admin@example.test',role:'admin'});
     if(p==='/admin/export'){
       res.setHeader('Content-Type','text/csv; charset=utf-8');
       res.setHeader('Content-Disposition','attachment; filename="cochaYa!-incidencias.csv"');
       return res.end('\uFEFFCódigo,Título\r\n1,"[DEMO] Caso sintético"\r\n');
     }
     if(p.startsWith('/notifications'))return respond({items:[],unreadCount:0});
     if(p.startsWith('/incidents/')){
       const item=rows.find(i=>i._id===p.split('/').pop());
       if(req.method==='PUT'){let body='';for await(const chunk of req)body+=chunk;const data=JSON.parse(body);if(data.assignedTo){assignments.push({...data});if(failAssignment){res.statusCode=503;return respond({message:'Fallo sintético de asignación'});}data.assignedTo=sampleTechnicians.find(t=>t._id===data.assignedTo);}Object.assign(item,data);item.__v++;return respond(item);}
       if(item._id==='1')await new Promise(r=>setTimeout(r,600));
       return respond(item);
     }
     const filtered=rows.filter(i=>(!q.get('search')||(i.title+' '+i.description).toLowerCase().includes(q.get('search').toLowerCase()))&&(!q.get('status')||i.status===q.get('status'))&&(!q.get('priority')||i.priority===q.get('priority')));
     if(q.get('search')==='Caso 01')await new Promise(r=>setTimeout(r,900));
     if(failQuery){res.statusCode=503;return respond({message:'Fallo sintético de consulta'});}
     if(p==='/admin/dashboard')return respond({total:filtered.length,pending:filtered.filter(i=>i.status==='pending').length,inProgress:0,resolved:0,closed:0,rejected:0,duplicate:0,technicians:0,byCategory:[],averageClosureDays:null,closureSample:0,spatial:[],daily:[]});
     if(p==='/incidents'){const page=Number(q.get('page')),limit=Number(q.get('limit'));return respond({items:filtered.slice((page-1)*limit,page*limit),total:filtered.length,page,limit});}
 res.statusCode=404;res.end('{}');
});
await new Promise(resolve=>fixtureApi.listen(5185,'127.0.0.1',resolve));
let ws;
try {
 for(let n=0;n<100;n++){try{await fetch(web);break;}catch{await wait(100);}}
 for(let n=0;n<100;n++){try{ws=new WebSocket('ws://127.0.0.1:9235/session');await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});break;}catch{await wait(100);}}
 assert.equal(ws.readyState,1);
 let seq=0;const pending=new Map(),errors=[];
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}if(m.method==='log.entryAdded'&&m.params.type==='javascript'&&m.params.level==='error')errors.push(m.params.text);};
 const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?reject(Error(m.message)):resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
 const session=await bidi('session.new',{capabilities:{}});
 const {context}=await bidi('browsingContext.create',{type:'tab'});
 await bidi('session.subscribe',{events:['log.entryAdded']});
 const decode=r=>r.type==='object'?Object.fromEntries(r.value.map(([k,v])=>[k,decode(v)])):r.type==='array'?r.value.map(decode):r.value;
 const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text);return decode(r.result);};
 const until=async expression=>{for(let n=0;n<180;n++){if(await evaluate(expression))return;await wait(100);}throw Error('No apareció: '+expression+' Estado: '+await evaluate('document.body.innerText')+' Consola: '+JSON.stringify(errors));};
 const click=async label=>{assert.ok(await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true;})()`),label);};
 const fill=async (selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
 const textHas=t=>`document.body.innerText.includes(${JSON.stringify(t)})`;
 const output=process.env.COCHAYA_ADMIN_EVIDENCE_DIR||'docs/evidencias/2026-10-16/admin';await mkdir(output,{recursive:true});const checks=[];
 const check=(name)=>{checks.push(name);console.log('PASS '+name);};
 const captureScreen=async name=>{const image=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/'+name+'.png',Buffer.from(image.data,'base64'));};
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:950},devicePixelRatio:1});
 await bidi('browsingContext.navigate',{context,url:web+'/login',wait:'complete'});
 await until("!!document.querySelector('input[type=password]')");
 await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'admin',name:'Administración DEMO',email:'admin@example.test',role:'admin',token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);
 await bidi('browsingContext.navigate',{context,url:web+'/analytics',wait:'complete'});await until(textHas('Concentración geográfica'));
 await evaluate(`window.__csvLifecycle=[];URL.createObjectURL=blob=>{window.__csvLifecycle.push({type:'created',size:blob.size,time:performance.now()});return 'blob:cochaya-csv-test';};URL.revokeObjectURL=url=>window.__csvLifecycle.push({type:'revoked',url,time:performance.now()});HTMLAnchorElement.prototype.click=function(){window.__csvLifecycle.push({type:'clicked',download:this.download,href:this.href,attached:document.body.contains(this),time:performance.now()});};`);
 await click('Exportar CSV');await until(`window.__csvLifecycle.some(event=>event.type==='clicked')`);
 const downloadEvent=await evaluate(`window.__csvLifecycle.find(event=>event.type==='clicked')`);assert.equal(downloadEvent.download,'cochaYa!-incidencias.csv');assert.equal(downloadEvent.href,'blob:cochaya-csv-test');assert.equal(downloadEvent.attached,true);assert.ok(calls.some(path=>path.startsWith('/api/admin/export')));check('Firefox inicia la descarga con el nombre visible de cochaYa!');
 await wait(1100);const revokeEvent=await evaluate(`window.__csvLifecycle.find(event=>event.type==='revoked')`);assert.equal(revokeEvent.url,'blob:cochaya-csv-test');assert.ok(revokeEvent.time-downloadEvent.time>=900,'La URL no debe revocarse antes de iniciar la descarga');check('Firefox limpia el enlace y la URL temporal después de iniciar la descarga');
 await bidi('browsingContext.navigate',{context,url:web+'/admin?incident=45',wait:'complete'});
 await until(textHas('1–20 de 45 incidencias'));await until(`document.querySelector('h2.text-xl')?.textContent==='[DEMO] Caso 45'`);await until(textHas('Copia reciente'));await until(textHas('Última copia exitosa'));await until(textHas('Próxima ejecución'));check('Panel de respaldo muestra copia reciente y próximas fechas');await captureScreen('CP-104-respaldo-escritorio');
 if(process.env.COCHAYA_TEST_ASSIGNMENT==='1'){
  assert.equal(await evaluate(`document.querySelector('.admin-assignment').open`),true);
  await fill('[aria-label="Asignar técnico"]','tech-1');
  assert.equal(assignments.length,0,'Seleccionar técnico no debe guardar automáticamente');
  assert.equal(await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Confirmar asignación').disabled`),false);
  failAssignment=true;await click('Confirmar asignación');await until(textHas('Fallo sintético de asignación'));
  assert.equal(await evaluate(`document.querySelector('[aria-label="Asignar técnico"]').value`),'tech-1');
  assert.equal(await evaluate(`document.querySelector('input[placeholder="Explica el rechazo o la duplicidad"]').value`),'');
  failAssignment=false;await click('Confirmar asignación');await until(textHas('Cambios guardados correctamente.'));
  assert.equal(assignments.at(-1).assignedTo,'tech-1');assert.equal(assignments.at(-1).note,'Asignación de responsable');
  await until(`![...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')==='Actualizar panel administrativo').disabled`);
  check('Asignación sin motivo manual conserva la selección al fallar y se guarda al confirmar');
 }
 if(process.env.COCHAYA_TEST_AUTO_SYNC==='1'){
  await fill('input[placeholder="Explica el rechazo o la duplicidad"]','Motivo de prueba sin guardar');
  rows.unshift({...rows[0],_id:'nueva',title:'Reporte sintético nuevo'});
  await until(textHas('Reporte sintético nuevo'));
  assert.ok(await evaluate(`document.body.innerText.includes('1–20 de 46 incidencias')`));
  assert.equal(await evaluate(`document.querySelector('h2.text-xl')?.textContent`),'[DEMO] Caso 45');
  assert.equal(await evaluate(`document.querySelector('input[placeholder="Explica el rechazo o la duplicidad"]').value`),'Motivo de prueba sin guardar');
  check('El reporte aparece automáticamente y conserva el caso y motivo');
  rows.shift();await click('Actualizar');await until(textHas('1–20 de 45 incidencias'));
 }
 for(const [nextHealth,label]of [['unavailable','Fallo sintético del estado de respaldos'],['stale','Atrasado'],['failed','Último intento fallido'],['running','En curso'],['disabled','Desactivado'],['recent','Copia reciente']]){backupHealth=nextHealth;await click('Actualizar');await until(textHas(label));check(`Panel de respaldo actualiza estado: ${label}`);if(nextHealth==='disabled'){assert.ok(await evaluate(`document.querySelector('[aria-labelledby="backup-status-title"]').innerText.includes('Sin intentos registrados')`));assert.ok(await evaluate(`!document.querySelector('[aria-labelledby="backup-status-title"]').innerText.includes('Sin copia registrada')`));check('Programación desactivada conserva la fecha de una copia previa');}}
 assert.equal(await evaluate(`document.querySelector('.admin-advanced').open`),false);assert.equal(await evaluate(`document.querySelector('.admin-map-disclosure').open`),false);assert.equal(await evaluate(`document.querySelector('.admin-history').open`),false);assert.equal(await evaluate(`document.querySelector('.admin-assignment').open`),true);assert.equal(await evaluate(`document.querySelector('.admin-duplicate').open`),false);check('La asignación está visible y la consulta avanzada y el historial están plegados');await captureScreen('CP-53-admin-inicio-escritorio');await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(200);assert.ok(await evaluate(`document.querySelector('.admin-case-column').getBoundingClientRect().top<document.querySelector('.admin-list-column').getBoundingClientRect().top`));assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));assert.ok(await evaluate(`document.querySelector('[aria-labelledby="backup-status-title"]').getBoundingClientRect().width<=innerWidth`));assert.ok(await evaluate(textHas('Copia reciente')));await captureScreen('CP-104-respaldo-movil');check('Panel de respaldo legible en 390 px sin desbordamiento');await captureScreen('CP-53-admin-inicio-movil');check('Orden móvil prioriza caso activo y no desborda con gestión avanzada plegada');await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:950},devicePixelRatio:1});await evaluate(`document.querySelector('.admin-advanced summary').click()`);assert.equal(await evaluate(`document.querySelector('.admin-advanced').open`),true);await evaluate(`document.querySelector('.admin-advanced summary').click()`);await evaluate(`document.querySelector('.admin-map-disclosure summary').click()`);await wait(250);assert.ok(await evaluate(`document.querySelector('.admin-map-disclosure .leaflet-container').getBoundingClientRect().width>200`));check('Indicadores avanzados y mapa se despliegan y conservan dimensiones');await evaluate(`document.querySelector('.admin-map-disclosure summary').click()`);assert.equal(await evaluate(`document.querySelector('.admin-map-disclosure').open`),false);check('El mapa vuelve a plegarse después de consultarlo');check('Enlace abre detalle fuera de primera página');
 await click('Siguiente');await until(textHas('21–40 de 45 incidencias'));assert.ok(await evaluate(`document.querySelector('h2.text-xl')?.textContent==='[DEMO] Caso 45'`));check('Página 2 conserva detalle');
 await click('Siguiente');await until(textHas('41–45 de 45 incidencias'));check('Última página parcial');
 await fill('[aria-label="Filtrar por prioridad"]','high');await until(textHas('1–20 de 22 incidencias'));check('Filtro de prioridad reinicia página y cuenta global');
 await fill('[aria-label="Filtrar por prioridad"]','all');await until(textHas('1–20 de 45 incidencias'));
 await fill('[aria-label="Buscar incidencias"]','Caso 01');await wait(400);await fill('[aria-label="Buscar incidencias"]','Caso 02');await until(textHas('1–1 de 1 incidencias'));await wait(1000);assert.ok(await evaluate(`document.querySelectorAll('section button.w-full').length===1 && document.querySelector('section button.w-full').textContent.includes('Caso 02')`));check('Respuesta atrasada no reemplaza búsqueda reciente');
 await fill('[aria-label="Buscar incidencias"]','sin coincidencia');await until(textHas('No hay incidencias para estos filtros.'));check('Estado vacío');
 await fill('[aria-label="Buscar incidencias"]','');await until(textHas('1–20 de 45 incidencias'));
 failQuery=true;await click('Actualizar');await until(textHas('Reintentar consulta'));failQuery=false;await click('Reintentar consulta');await until(textHas('1–20 de 45 incidencias'));check('Error y recuperación');

 // Selectores explícitos por orden para período invertido.
 await evaluate(`(()=>{const inputs=document.querySelectorAll('input[type=date]');for(const [n,v]of [[0,'2026-10-13'],[1,'2026-10-12']]){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(inputs[n],v);inputs[n].dispatchEvent(new Event('input',{bubbles:true}));}})()`);
 await until(textHas('La fecha Desde debe ser anterior o igual a Hasta.'));check('Período invertido explicado');
 await evaluate(`(()=>{for(const el of document.querySelectorAll('input[type=date]')){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'');el.dispatchEvent(new Event('input',{bubbles:true}));}})()`);await until(textHas('1–20 de 45 incidencias'));
 await evaluate(`document.querySelectorAll('section button.w-full')[0].click()`);await wait(80);await evaluate(`document.querySelectorAll('section button.w-full')[1].click()`);await until(`document.querySelector('h2.text-xl')?.textContent==='[DEMO] Caso 02'`);await wait(700);assert.equal(await evaluate(`document.querySelector('h2.text-xl')?.textContent`),'[DEMO] Caso 02');check('Detalle atrasado no reemplaza selección reciente');
 await evaluate(`document.querySelector('.admin-duplicate summary').click()`);assert.equal(await evaluate(`document.querySelector('.admin-duplicate').open`),true);await fill('[aria-label="Buscar caso principal"]','Caso 22');await until(`document.querySelector('[aria-label="Marcar como duplicado de"]')?.textContent.includes('Caso 22')`);check('Búsqueda de duplicado se despliega y encuentra casos fuera de la página visible');
 await fill('input[placeholder="Explica el rechazo o la duplicidad"]','Caso sintético duplicado');await fill('[aria-label="Marcar como duplicado de"]','22');await until(textHas('Cambios guardados correctamente.'));await until(`document.querySelector('h2.text-xl')?.parentElement.parentElement.textContent.includes('Duplicado')`);check('Decisión guardada y detalle actualizado');
 assert.ok(calls.filter(p=>p.startsWith('/api/incidents?')).every(p=>p.includes('page=')&&p.includes('limit=')&&p.includes('view=summary')));check('Todas las consultas de listado son resúmenes paginados');
 await until(textHas('1–20 de 45 incidencias'));await click('Siguiente');await until(textHas('21–40 de 45 incidencias'));await click('Siguiente');await until(textHas('41–45 de 45 incidencias'));
 rows.splice(40);await click('Actualizar');await until(textHas('21–40 de 40 incidencias'));check('Última página eliminada vuelve a la última disponible');
 const shot=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/CP-40-admin-paginado.png',Buffer.from(shot.data,'base64'));
 await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(300);
 assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'));assert.ok(await evaluate(`document.querySelector('.admin-case-column').getBoundingClientRect().top<document.querySelector('.admin-list-column').getBoundingClientRect().top`));check('Vista de 390 px prioriza el caso activo y no desborda');
 assert.ok(await evaluate(`(()=>{const list=document.querySelector('[aria-label="Resultados de incidencias"]');return list.clientHeight<=512 && list.scrollHeight>list.clientHeight;})()`));check('Lista desplazable con altura limitada');
 assert.ok(await evaluate(`!document.querySelector('fieldset')`));check('Caso finalizado muestra detalle sin acciones inhabilitadas');
 const mobileShot=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/CP-40-admin-390.png',Buffer.from(mobileShot.data,'base64'));
 await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'citizen',name:'Ciudadano DEMO',email:'citizen@example.test',role:'citizen',token:'synthetic-citizen',refreshToken:'b'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic-citizen');`);
 await bidi('browsingContext.navigate',{context,url:web+'/report',wait:'complete'});await until(`document.querySelector('h1')?.textContent==='Reportar Incidente'`);await until(textHas('Baches'));await until(`!document.querySelector('[role="dialog"]')`);await captureScreen('CP-106-reporte-vite-movil');check('La pantalla ciudadana de reporte carga sus importaciones ESM en Vite y termina la carga de categorías');
 assert.deepEqual(errors,[]);check('Sin excepciones JavaScript');
 await writeFile(output+'/admin-pagination.json',JSON.stringify({at:new Date().toISOString(),environment:'Firefox real; API simulada; 45 registros sintéticos; no toca base local',browser:session.capabilities.browserVersion,checks,errors},null,2));
 await bidi('session.end');
} finally {ws?.close();fixtureApi.close();vite.kill();firefox.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
