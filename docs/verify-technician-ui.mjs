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
   const rows=[['Reparación de bache en avenida América','potholes','pending','high'],['Luminaria sin servicio en Cala Cala','street_lights','in_progress','medium'],['Limpieza de residuos en la acera','garbage','pending','medium'],['Mantenimiento del parque vecinal','green_areas','resolved','low']].map(([title,category,status,priority],n)=>({_id:String(n+1),title,description:'Reporte sintético de mantenimiento urbano. Inspeccionar el punto indicado y registrar el trabajo realizado con evidencia fotográfica.',category,status,priority,assignedTeam:{name:'Cuadrilla Norte'},latitude:-17.3895,longitude:-66.1568,createdAt:'2026-10-12T12:00:00Z',__v:0,history:[{status:'pending',note:'Reporte recibido y asignado a la cuadrilla.',changedAt:'2026-10-12T12:00:00Z',changedBy:{name:'Administración'}}]}));

const calls=[];let failQuery=false,failSave=false;
const fixtureApi=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');res.setHeader('Content-Type','application/json');
 if(req.method==='OPTIONS'){res.end();return;}
 const u=new URL(req.url,'http://127.0.0.1:5185');
     calls.push(u.pathname+u.search);
     const p=u.pathname.slice(4),q=u.searchParams;
     const respond=data=>res.end(JSON.stringify(data));
     if(p==='/catalogs/categories')return respond([{code:'potholes',name:'Baches',active:true}]);
     if(p==='/catalogs/teams'||p==='/admin/technicians')return respond([]);
     if(p.startsWith('/notifications'))return respond({items:[],unreadCount:0});
     if(p.startsWith('/incidents/')){
       const item=rows.find(i=>i._id===p.split('/').pop());
       if(req.method==='PUT'){let body='';for await(const chunk of req)body+=chunk;if(failSave){res.statusCode=503;return respond({message:'Fallo de guardado sintético'});}const data=JSON.parse(body);if(data.status)item.status=data.status;item.history.push({status:item.status,note:data.note,evidence:data.evidence,changedAt:new Date().toISOString(),changedBy:{name:'Carlos Mendoza'}});item.__v++;return respond(item);}
       if(item._id==='1')await new Promise(r=>setTimeout(r,600));
       return respond(item);
     }
     const filtered=rows.filter(i=>(!q.get('search')||(i.title+' '+i.description).toLowerCase().includes(q.get('search').toLowerCase()))&&(!q.get('status')||i.status===q.get('status'))&&(!q.get('priority')||i.priority===q.get('priority')));
     if(q.get('search')==='Caso 01')await new Promise(r=>setTimeout(r,900));
     if(failQuery){res.statusCode=503;return respond({message:'Fallo sintético de consulta'});}
     if(p==='/admin/dashboard')return respond({total:filtered.length,pending:filtered.filter(i=>i.status==='pending').length,inProgress:0,resolved:0,closed:0,technicians:0,byCategory:[],averageClosureDays:null});
     if(p==='/incidents'&&!q.get('page'))return respond(rows);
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
 const fill=async (selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el.tagName==='SELECT'?HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
 const textHas=t=>`document.body.innerText.includes(${JSON.stringify(t)})`;
 const output=process.env.COCHAYA_TECH_EVIDENCE_DIR||'docs/evidencias/2026-10-16/technician';await mkdir(output,{recursive:true});const checks=[];
 const check=name=>{checks.push(name);console.log('PASS '+name);};
 const shot=async name=>{const image=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/'+name+'.png',Buffer.from(image.data,'base64'));};
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:1000},devicePixelRatio:1});
 await bidi('browsingContext.navigate',{context,url:web+'/login',wait:'complete'});await until("!!document.querySelector('input[type=password]')");
 await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'tech',name:'Carlos Mendoza',email:'carlos@example.test',role:'technician',token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);
 await bidi('browsingContext.navigate',{context,url:web+'/technician?incident=1',wait:'complete'});
 await until(`document.querySelector('.tech-detail h2')?.textContent==='Reparación de bache en avenida América'`);assert.equal(await evaluate(`document.querySelector('.tech-collapsible').open`),false);assert.ok(await evaluate(`!!document.querySelector('.tech-location-strip a')`));check('Ficha de tarea prioriza ubicación y deja detalles secundarios plegados');await evaluate(`document.querySelector('.tech-collapsible summary').click()`);assert.equal(await evaluate(`document.querySelector('.tech-collapsible').open`),true);await evaluate(`document.querySelector('.tech-collapsible summary').click()`);check('Descripción, cuadrilla y fotos se despliegan a demanda');
 await shot('CP-43-tecnico-escritorio');
 await evaluate(`[...document.querySelectorAll('.tech-filter')].find(b=>b.textContent.includes('Pendientes')).click()`);await until(`document.querySelectorAll('.tech-task').length===2`);check('Filtro de pendientes');
 await click('Ver todas');await fill('[aria-label="Buscar tareas"]','Luminaria');await until(`document.querySelectorAll('.tech-task').length===1`);check('Búsqueda por tarea');
 await fill('[aria-label="Buscar tareas"]','inexistente');await until(textHas('No hay coincidencias'));check('Búsqueda vacía explicada');await click('Ver todas');
 await fill('#work-note','Inspección inicial de la calzada');
 if(process.env.COCHAYA_TEST_AUTO_SYNC==='1'){
  rows.push({...rows[0],_id:'nueva',title:'Asignación sintética nueva'});
  await until(textHas('Asignación sintética nueva'));
  assert.equal(await evaluate("document.querySelector('#work-note').value"),'Inspección inicial de la calzada');
  assert.equal(await evaluate("document.querySelector('.tech-detail h2').textContent"),'Reparación de bache en avenida América');
  check('La nueva asignación aparece automáticamente y conserva detalle y borrador');
  rows.pop();await click('Actualizar');await until(`document.querySelectorAll('.tech-task').length===4 && document.querySelector('#work-note')?.value==='Inspección inicial de la calzada'`);
 }
 await evaluate(`document.querySelectorAll('.tech-task')[1].click()`);await until(`document.querySelector('.tech-detail h2')?.textContent==='Luminaria sin servicio en Cala Cala'`);
 await evaluate(`document.querySelectorAll('.tech-task')[0].click()`);await until(`document.querySelector('#work-note')?.value==='Inspección inicial de la calzada'`);check('Borrador conservado al cambiar de tarea');
 await click('Iniciar atención');await until(textHas('Atención iniciada.'));await until(`!![...document.querySelectorAll('button')].find(b=>b.textContent==='Guardar avance')`);check('Inicio de atención');
 assert.ok(await evaluate(`document.querySelector('#work-note').value===''`));check('Borrador limpio tras guardar');
 assert.ok(await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Resolver tarea')).disabled`));check('Resolución deshabilitada sin nota ni foto');
 await fill('#work-note','Trabajo sintético de reparación documentado');
 await evaluate(`(()=>{const c=document.createElement('canvas');${process.env.COCHAYA_TEST_LARGE_PHOTO==='1' ? "c.width=1600;c.height=1200;const x=c.getContext('2d'),img=x.createImageData(c.width,c.height);let seed=1234567;for(let i=0;i<img.data.length;i+=4){for(let k=0;k<3;k++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;img.data[i+k]=seed&255;}img.data[i+3]=255;}x.putImageData(img,0,0);" : "c.width=360;c.height=220;const x=c.getContext('2d');x.fillStyle='#dbe4ed';x.fillRect(0,0,360,220);x.fillStyle='#55667a';x.fillRect(0,70,360,140);x.fillStyle='#e4bc5a';x.fillRect(0,130,360,7);x.fillStyle='#22334a';x.beginPath();x.ellipse(180,145,45,20,0,0,7);x.fill();"}window.testPhoto=c.toDataURL('image/png');})()`);
 const attach=()=>evaluate(`(()=>{const bytes=Uint8Array.from(atob(window.testPhoto.split(',')[1]),c=>c.charCodeAt(0));const dt=new DataTransfer();dt.items.add(new File([bytes],'evidencia.png',{type:'image/png'}));const input=document.querySelector('input[type=file]');input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 await attach();await until(`!!document.querySelector('[aria-label="Quitar fotografía 1"]')`);await evaluate(`document.querySelector('[aria-label="Quitar fotografía 1"]').click()`);await until(`!document.querySelector('[aria-label="Quitar fotografía 1"]')`);check('Adjuntar y quitar evidencia');
 await attach();await until(`!!document.querySelector('[aria-label="Quitar fotografía 1"]')`);
 failSave=true;await click('Guardar avance');await until(textHas('Fallo de guardado sintético'));assert.equal(await evaluate(`document.querySelector('#work-note').value`),'Trabajo sintético de reparación documentado');assert.ok(await evaluate(`!!document.querySelector('[aria-label="Quitar fotografía 1"]')`));check('Fallo de guardado conserva nota y fotografía');failSave=false;await click('Reintentar');await until(`document.querySelector('#work-note')?.value==='Trabajo sintético de reparación documentado' && !document.querySelector('[role=alert]') && !document.querySelector('[aria-label="Actualizar tareas"]').disabled`);check('Reintento conserva borrador y recupera detalle');
 await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(250);assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));await shot('CP-43-tecnico-movil');check('Vista de 390 px sin desbordamiento');
 await evaluate(`document.querySelector('[aria-label="Abrir menú"]').click()`);assert.ok(await evaluate(`document.querySelector('.app-sidebar').classList.contains('is-open')`));await evaluate(`document.querySelector('[aria-label="Cerrar menú"]').click()`);check('Navegación móvil abre y cierra');
 if(process.env.COCHAYA_TEST_PROGRESS_HINT==='1'){
  await click('Guardar avance');await until(textHas('Sus fotos están en el historial'));
  assert.equal(await evaluate(`document.querySelector('#work-note').value`),'');
  assert.ok(await evaluate(`document.body.innerText.includes('foto de cierre')`));
  assert.equal(await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Resolver tarea')).disabled`),true);
  check('Después de guardar explica dónde quedó la foto y qué falta para resolver');
  await fill('#work-note','Trabajo sintético de reparación documentado');await attach();await until(`!!document.querySelector('[aria-label="Quitar fotografía 1"]')`);
 }
 await click('Resolver tarea');await until(textHas('Tarea resuelta.'));await until(textHas('Trabajo registrado'));assert.ok(await evaluate(`!document.querySelector('#work-note')`));check('Resolución con evidencia y formulario oculto al terminar');
 if(process.env.COCHAYA_TEST_LARGE_PHOTO==='1'){
  assert.ok((await evaluate(`window.testPhoto.length`)) * 3 / 4 > 5*1024*1024);
  const evidence=rows[0].history.at(-1).evidence[0];
  assert.ok(evidence.startsWith('data:image/jpeg;base64,'));
  assert.ok(Buffer.from(evidence.split(',')[1],'base64').length<=5*1024*1024);
  check('Evidencia técnica comprime una foto sintética de más de 5 MB');
 }
 assert.ok(await evaluate(`document.querySelector('.tech-history').textContent.includes('Trabajo sintético de reparación documentado')`));check('Historial conserva observación');
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:1000},devicePixelRatio:1});await shot('CP-43-tecnico-resuelto');
 if(process.env.COCHAYA_TEST_AUTO_SYNC==='1'){
  failQuery=true;await until(textHas('No se pudieron actualizar las tareas. Conservamos'));
  assert.ok(await evaluate(`document.querySelectorAll('.tech-task').length===4`));
  check('Si falla la actualización se conserva la lista y se informa al usuario');
  failQuery=false;await until(`!document.body.innerText.includes('No se pudieron actualizar las tareas. Conservamos')`);
  check('La sincronización se recupera automáticamente');
 }
 assert.deepEqual(errors,[]);check('Sin excepciones JavaScript');
 await writeFile(output+'/technician-ui.json',JSON.stringify({at:new Date().toISOString(),environment:'Firefox y API simulada con tareas sintéticas. No valida dispositivo nativo.',browser:session.capabilities.browserVersion,checks,errors},null,2));
 await bidi('session.end');
} finally {ws?.close();fixtureApi.close();vite.kill();firefox.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
