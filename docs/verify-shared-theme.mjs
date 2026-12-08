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
   const rows=[['Reparación de bache en avenida América','potholes','pending','high'],['Luminaria sin servicio en Cala Cala','street_lights','in_progress','medium'],['Limpieza de residuos en la acera','garbage','pending','medium'],['Mantenimiento del parque vecinal','green_areas','resolved','low']].map(([title,category,status,priority],n)=>({_id:String(n+1),title,description:'Reporte sintético de mantenimiento urbano. Inspeccionar el punto indicado y registrar el trabajo realizado con evidencia fotográfica.',category,status,priority,assignedTeam:{name:'Cuadrilla Norte'},latitude:-17.3895,longitude:-66.1568,createdAt:'2026-10-12T12:00:00Z',images:[],__v:0,history:[{status:'pending',note:'Reporte recibido y asignado a la cuadrilla.',changedAt:'2026-10-12T12:00:00Z',changedBy:{name:'Administración'},evidence:[]}]}));

const calls=[];let failQuery=false,failNoticeQuery=false,malformedNoticeQuery=false,failNoticeRead=false,failSave=false,failDetail=false,failNoticeDetailStatus=0,failLogout=false,activeRole="citizen",noticeRead=false,noticeFeedMode='single',noticeAllRequestCount=0,releaseRead,holdRead=false,releaseReadAll,holdReadAll=false,releaseStaleNotice,signalStaleNoticeRequest,signalNoticeAllRequest,invalidLoginAttempt=0,currentCheck='inicio';
const fixtureApi=createServer(async(req,res)=>{
 res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,OPTIONS');res.setHeader('Content-Type','application/json');
 if(req.method==='OPTIONS'){res.end();return;}
 const u=new URL(req.url,'http://127.0.0.1:5185');
     calls.push(u.pathname+u.search);
     const p=u.pathname.slice(4),q=u.searchParams;
     const respond=data=>res.end(JSON.stringify(data));
     if(p==='/catalogs/categories')return respond([{code:'potholes',name:'Baches',active:true}]);
     if(p==='/auth/login'&&req.method==='POST'){
       invalidLoginAttempt++;
       const common={name:'Usuario de prueba',email:'demo@example.test',role:'citizen',token:'synthetic-invalid-session'};
       if(invalidLoginAttempt===1)return respond({_id:'synthetic-user',...common});
       if(invalidLoginAttempt===2)return respond({...common,refreshToken:'a'.repeat(64)});
       return respond({_id:'synthetic-user',...common,role:'superuser',refreshToken:'a'.repeat(64)});
     }
     if(p==='/auth/logout'&&req.method==='POST'){if(failLogout){res.statusCode=503;return respond({message:'Revocación remota no disponible'});}return respond({ok:true});}
     if(p==='/auth/register'&&req.method==='POST')return respond({_id:'new-user',name:'Cuenta de prueba',email:'new@example.test',role:'citizen',token:'synthetic-token'});
     if(p==='/catalogs/teams'||p==='/admin/technicians')return respond([]);
     if(p==='/notifications/read-all'&&req.method==='POST'){if(holdReadAll)await new Promise(resolve=>releaseReadAll=resolve);noticeRead=true;return respond({updated:1,unread:0});}
     if(p.endsWith('/read')){if(failNoticeRead){res.statusCode=503;return respond({message:'Fallo de lectura sintético'});}if(holdRead)await new Promise(resolve=>releaseRead=resolve);noticeRead=true;return respond({ok:true});}
     if(p==='/notifications'){
       if(failNoticeQuery){res.statusCode=503;return respond({message:'Fallo de sincronización sintético'});}
       const onlyUnread=q.get('unread')==='true',requestedPage=Number(q.get('page')||1);
       const notice=(id,title,readAt=null)=>({_id:id,incident:'1',title,body:'Actualización sintética del caso para validar avisos.',status:'pending',createdAt:'2026-10-12T12:00:00Z',readAt});
       if(malformedNoticeQuery)return respond({items:[],total:0,page:requestedPage,limit:30});
       if(noticeFeedMode==='race'){
         if(onlyUnread){await new Promise(resolve=>{releaseStaleNotice=resolve;signalStaleNoticeRequest?.();});return respond({items:[notice('old-notice','Respuesta atrasada de no leídos')],total:1,unread:1,page:requestedPage,limit:30});}
         noticeAllRequestCount++;signalNoticeAllRequest?.();const title=noticeAllRequestCount===1?'Aviso inicial de todos':'Aviso actual de todos';return respond({items:[notice('current-notice',title)],total:1,unread:1,page:requestedPage,limit:30});
       }
       if(noticeFeedMode==='paged'){
         const total=onlyUnread&&noticeRead?0:31,page=Math.min(requestedPage,Math.max(1,Math.ceil(total/30)));
         const all=Array.from({length:total},(_,index)=>notice('notice-'+(index+1),'Aviso '+(index+1),noticeRead?'2026-10-12T13:00:00Z':null));
         const items=all.slice((page-1)*30,page*30);return respond({items,total,unread:noticeRead?0:31,page,limit:30});
       }
       const items=onlyUnread&&noticeRead?[]:[notice('notice1','Nueva asignación en avenida América',noticeRead?'2026-10-12T13:00:00Z':null)];return respond({items,total:items.length,unread:noticeRead?0:1,page:requestedPage,limit:30});
     }
     if(p==='/auth/me'){let body='';for await(const chunk of req)body+=chunk;return respond({_id:'demo-user',name:body?JSON.parse(body).name:'Usuario de demostración',email:'demo@example.test',role:activeRole});}
     if(p==='/admin/users')return respond([{_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:'technician',active:true,__v:0}]);
     if(p==='/incidents/public-map')return respond({items:rows.map(i=>({...i,id:i._id,categoryName:({potholes:'Baches',street_lights:'Alumbrado público',garbage:'Basura',green_areas:'Áreas verdes'}[i.category]||i.category)})),label:'Incidencias de demostración'});
     if(p.startsWith('/incidents/')){
       const item=rows.find(i=>i._id===p.split('/').pop());
       if(req.method==='GET'&&p==='/incidents/1'&&failNoticeDetailStatus){res.statusCode=failNoticeDetailStatus;return respond({message:failNoticeDetailStatus===403?'Acceso al caso denegado de forma sintética':'Fallo sintético de detalle desde aviso'});}
       if(failDetail){res.statusCode=503;return respond({message:'Fallo sintético de detalle'});}
       if(req.method==='PUT'){let body='';for await(const chunk of req)body+=chunk;if(failSave){res.statusCode=503;return respond({message:'Fallo de guardado sintético'});}const data=JSON.parse(body);if(data.status)item.status=data.status;item.history.push({status:item.status,note:data.note,evidence:data.evidence,changedAt:new Date().toISOString(),changedBy:{name:'Carlos Mendoza'}});item.__v++;return respond(item);}
       if(item._id==='1')await new Promise(r=>setTimeout(r,600));
       return respond(item);
     }
     const filtered=rows.filter(i=>(!q.get('search')||(i.title+' '+i.description).toLowerCase().includes(q.get('search').toLowerCase()))&&(!q.get('status')||i.status===q.get('status'))&&(!q.get('priority')||i.priority===q.get('priority')));
     if(q.get('search')==='Caso 01')await new Promise(r=>setTimeout(r,900));
     if(failQuery){res.statusCode=503;return respond({message:'Fallo sintético de consulta'});}
     if(p==='/admin/dashboard')return respond({total:filtered.length,pending:filtered.filter(i=>i.status==='pending').length,inProgress:0,resolved:0,closed:0,technicians:0,byCategory:[],averageClosureDays:null,closureSample:0,spatial:[],daily:[]});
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
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}if(m.method==='log.entryAdded'&&m.params.type==='javascript'&&m.params.level==='error')errors.push(currentCheck+': '+m.params.text);};
 const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(Error(method+' timeout')),15000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?reject(Error(m.message)):resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
 const session=await bidi('session.new',{capabilities:{}});
 const {context}=await bidi('browsingContext.create',{type:'tab'});
 await bidi('session.subscribe',{events:['log.entryAdded']});
 const decode=r=>r.type==='object'?Object.fromEntries(r.value.map(([k,v])=>[k,decode(v)])):r.type==='array'?r.value.map(decode):r.value;
 const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(r.exceptionDetails.text);return decode(r.result);};
 const until=async expression=>{for(let n=0;n<100;n++){if(await evaluate(expression))return;await wait(100);}throw Error('No apareció: '+expression+' Estado: '+await evaluate('document.body.innerText')+' Consola: '+JSON.stringify(errors)+' Solicitudes: '+JSON.stringify(calls.slice(-15)));};
 const click=async label=>{assert.ok(await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true;})()`),label);};
 const fill=async (selector,value)=>evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(el.tagName==='SELECT'?HTMLSelectElement.prototype:el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
 const textHas=t=>`document.body.innerText.includes(${JSON.stringify(t)})`;
 const evidenceTimestamp=new Date().toISOString().replace(/[:.]/g,'');const output='docs/evidencias/'+evidenceTimestamp+'/tema';await mkdir(output,{recursive:true});const checks=[];
 const check=name=>{currentCheck=name;checks.push(name);console.log('PASS '+name);};
 const shot=async name=>{const image=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/'+name+'.png',Buffer.from(image.data,'base64'));};
 await bidi('browsingContext.navigate',{context,url:web+'/login',wait:'complete'});await until("!!document.querySelector('input[type=password]')");
 const screens=[['/','public'],['/mapa','public'],['/login','public'],['/register','public'],['/dashboard','citizen'],['/report','citizen'],['/my-reports','citizen'],['/map','citizen'],['/notifications','citizen'],['/profile','citizen'],['/technician','technician'],['/notifications','technician'],['/profile','technician'],['/admin','admin'],['/analytics','admin'],['/catalogs','admin'],['/notifications','admin'],['/profile','admin']];
 for(const [route,role]of screens){
  activeRole=role;
  await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:${JSON.stringify(role)},token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);
  await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:950},devicePixelRatio:1});
  await bidi('browsingContext.navigate',{context,url:web+route,wait:'complete'});
  await until(role==='public'?"!!document.querySelector('h1,h2')":"!!document.querySelector('.app-shell') && !!document.querySelector('.app-main h1')");await wait(800);
  assert.ok(!(await evaluate('document.body.innerText')).includes('No se pudo abrir esta pantalla'),route);
  if(route==='/')assert.ok(await evaluate(`getComputedStyle(document.querySelector('.landing-page')).getPropertyValue('--landing-blue').trim()===getComputedStyle(document.documentElement).getPropertyValue('--app-action').trim() && getComputedStyle(document.querySelector('.landing-page')).getPropertyValue('--landing-ink').trim()===getComputedStyle(document.documentElement).getPropertyValue('--app-navy').trim()`),'Landing usa los tokens globales');
  if(route==='/login'){
   assert.equal(await evaluate(`getComputedStyle(document.querySelector('.app-auth')).backgroundColor`),'rgb(244, 247, 252)');
   assert.ok(await evaluate(`document.querySelector('.app-auth-panel')&&document.querySelectorAll('.app-demo-role').length===3&&document.querySelector('.app-auth-form input[type=email]')`));
   await evaluate(`document.querySelector('.app-demo-role[aria-pressed=false]').click()`);
   assert.equal(await evaluate(`document.querySelectorAll('.app-demo-role[aria-pressed=true]').length`),1);
   await evaluate(`document.querySelector('.app-password-toggle').click()`);
   assert.equal(await evaluate(`document.querySelector('#password').type`),'text');
   check('Acceso conserva perfiles demo accesibles y control de contraseña');
  }
  if(route==='/register'){
   assert.equal(await evaluate(`getComputedStyle(document.querySelector('.app-auth')).backgroundColor`),'rgb(244, 247, 252)');
   assert.ok(await evaluate(`document.querySelectorAll('.app-auth-form input').length===3&&document.querySelector('.app-auth-form input[minlength="8"]')`));
   check('Registro conserva campos requeridos y validación de contraseña');
  }
  if(role!=='public'){
   assert.equal(await evaluate(`getComputedStyle(document.querySelector('.app-sidebar')).backgroundColor`),'rgb(255, 255, 255)',route);
   assert.equal(await evaluate(`document.querySelector('.app-nav-link.is-active')?.getAttribute('href')`),route);
  }
  if(route==='/map')assert.ok(await evaluate(`document.querySelector('.leaflet-container')?.getBoundingClientRect().height>200`),'Mapa visible con altura útil');
  if(route==='/mapa'){
   assert.equal(await evaluate(`!!document.querySelector('.public-map-page')&&!document.querySelector('.app-shell')`),true,'El mapa público abre sin sesión');
   await until(`document.querySelectorAll('.public-map-panel .leaflet-overlay-pane path.leaflet-interactive').length===4`);
   assert.ok(await evaluate(`document.querySelector('h1')?.textContent.includes('Explora los reportes')`));
   await evaluate("document.querySelector('.leaflet-overlay-pane path.leaflet-interactive')?.dispatchEvent(new MouseEvent('click',{bubbles:true,view:window}))");await until("document.querySelector('.leaflet-popup')?.innerText.includes('Reparación de bache en avenida América')");
   assert.ok(await evaluate("document.querySelector('.leaflet-popup').innerText.includes('Baches')&&document.querySelector('.leaflet-popup').innerText.includes('Recibido')"));
   check('El mapa público muestra cuatro puntos sintéticos y sus popups con categoría y estado');
  }
  const name=role+'-'+(route==='/'?'landing':route.slice(1));await shot(name+'-1366');
  await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(150);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'),name+' desborda a 390 px');await shot(name+'-390');
  check(name+': tema y vista 1366/390');
  if(route==='/'){
   await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:950},devicePixelRatio:1});
   await evaluate("localStorage.removeItem('cochacity_user');localStorage.removeItem('cochacity_token');document.querySelector('.landing-secondary').click()");
   await until("location.pathname==='/mapa'&&!!document.querySelector('.public-map-page .public-map-panel .leaflet-container')");
   assert.equal(await evaluate("!!document.querySelector('.app-shell')"),false,'Explorar el mapa no exige iniciar sesión');
   check('Explorar el mapa abre la vista amplia pública en /mapa');
   await evaluate("document.querySelector('.public-map-back').click()");await until("location.pathname==='/'&&!!document.querySelector('.landing-secondary')");
   await evaluate("document.querySelector('.landing-nav a[href=\\\"/mapa\\\"]').click()");
   await until("location.pathname==='/mapa'&&!!document.querySelector('.public-map-page')");
   check('El enlace Mapa de la navegación abre la misma vista pública');
   await evaluate("document.querySelector('.public-map-back').click()");await until("location.pathname==='/'&&!!document.querySelector('.landing-secondary')");
  }
  if(route==='/map'){
   await evaluate("document.querySelector('.leaflet-overlay-pane path.leaflet-interactive')?.dispatchEvent(new MouseEvent('click',{bubbles:true,view:window}))");await until("!!document.querySelector('.city-map-popup-action')");
   assert.ok(await evaluate("document.querySelector('.leaflet-popup').innerText.includes('Recibido')&&document.querySelector('.leaflet-popup').innerText.includes('Baches')"));assert.equal(await evaluate("getComputedStyle(document.querySelector('.city-map-popup-action')).color"),'rgb(255, 255, 255)','La acción del reporte conserva contraste sobre el botón');assert.ok(await evaluate("document.querySelector('.city-map-popup-action').innerText.includes('Ver reporte completo')"),'La acción de destino muestra una etiqueta visible');await wait(350);await shot('citizen-city-map-popup-390');check('El marcador abre un resumen legible con estado, categoría y acción visible');
   await evaluate("document.querySelector('.city-map-popup-action').click()");await until("location.pathname==='/my-reports'&&location.search.includes('incident=1')");await until("document.querySelector('[aria-label=\\\"Detalle del reporte\\\"] h2')?.textContent==='Reparación de bache en avenida América'");check('La acción del marcador abre el reporte autorizado en Mis reportes');
   await bidi('browsingContext.navigate',{context,url:web+'/map',wait:'complete'});await until("!!document.querySelector('.city-map-card .leaflet-container')");
  }
 }
 activeRole='technician';await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:'technician',token:'synthetic',refreshToken:'a'.repeat(64)}));`);
 await bidi('browsingContext.navigate',{context,url:web+'/notifications',wait:'complete'});await until(textHas('Marcar como leído'));malformedNoticeQuery=true;await click('Actualizar avisos');await until(textHas('El servidor devolvió avisos incompletos'));assert.ok(await evaluate(textHas('Nueva asignación en avenida América')));assert.ok(await evaluate(textHas('1 sin leer')));check('Una respuesta 2xx incompleta conserva bandeja y contador');malformedNoticeQuery=false;await click('Actualizar avisos');await until("!document.querySelector('[role=alert]')");assert.ok(await evaluate(textHas('Nueva asignación en avenida América')));check('La bandeja se recupera al recibir una respuesta completa');await click('No leídos');await wait(300);assert.ok(calls.includes('/api/notifications?page=1&unread=true'));assert.ok(await evaluate(textHas('1 sin leer')));check('Filtro de no leídos conserva el contador global');await click('Todos');await wait(300);assert.ok(calls.includes('/api/notifications?page=1'));check('Filtro Todos vuelve a consultar la bandeja');
 holdReadAll=true;await click('Marcar todos como leídos');await until(textHas('Actualizando tus avisos'));assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Actualizando tus avisos'))"),true);await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Actualizando tus avisos'))"),true);check('Lectura masiva muestra su propio modal bloqueante');releaseReadAll();holdReadAll=false;await until(textHas('0 sin leer'));check('Lectura masiva actualiza lista y contador');
 noticeRead=false;await bidi('browsingContext.navigate',{context,url:web+'/notifications',wait:'complete'});await until(textHas('Marcar como leído'));holdRead=true;await click('Marcar como leído');await until(textHas('Marcando aviso como leído'));assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Marcando aviso como leído'))"),true);await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Marcando aviso como leído'))"),true);check('Lectura individual muestra el modal correcto y bloquea Escape');releaseRead();holdRead=false;await until(textHas('0 sin leer'));check('Leer aviso conserva función y cierra el modal al responder');
 noticeRead=false;await bidi('browsingContext.navigate',{context,url:web+'/profile',wait:'complete'});await until("!!document.querySelector('input[autocomplete=name]')");await evaluate(`window.__nativeSetInterval=window.setInterval;window.__nativeClearInterval=window.clearInterval;window.__noticePolls=[];window.setInterval=(callback,delay,...args)=>{if(delay===30000){window.__noticePolls.push(callback);return 'notice-poll-'+window.__noticePolls.length;}return window.__nativeSetInterval(callback,delay,...args)};window.clearInterval=id=>typeof id==='string'&&id.startsWith('notice-poll-')?undefined:window.__nativeClearInterval(id);Object.defineProperty(document,'hidden',{configurable:true,value:false});`);await evaluate(`document.querySelector('.app-nav-link[href="/notifications"]').click()`);await until(textHas('Marcar como leído'));await until('window.__noticePolls.length>0');failNoticeQuery=true;await evaluate('window.__noticePolls.at(-1)()');await until(textHas('Fallo de sincronización sintético'));assert.ok(await evaluate(textHas('1 sin leer')));assert.ok(await evaluate(textHas('Marcar como leído')));check('Fallo del sondeo automático conserva la bandeja y el contador');failNoticeQuery=false;await evaluate('window.__noticePolls.at(-1)()');await until("!document.querySelector('[role=alert]')");assert.ok(await evaluate(textHas('Nueva asignación en avenida América')));check('El sondeo automático recupera la bandeja y limpia el error');
 noticeFeedMode='race';noticeRead=false;noticeAllRequestCount=0;signalNoticeAllRequest=undefined;await bidi('browsingContext.navigate',{context,url:web+'/notifications',wait:'complete'});await until(textHas('Aviso actual de todos'));const staleRequestStarted=new Promise(resolve=>{signalStaleNoticeRequest=resolve;});await click('No leídos');await Promise.race([staleRequestStarted,wait(5000).then(()=>{throw Error('No comenzó la consulta atrasada de no leídos');})]);const newerAllRequest=new Promise(resolve=>{signalNoticeAllRequest=resolve;});await click('Todos');await Promise.race([newerAllRequest,wait(5000).then(()=>{throw Error('No comenzó la consulta más reciente de todos');})]);await until(textHas('Aviso actual de todos'));releaseStaleNotice();await wait(350);assert.ok(await evaluate(textHas('Aviso actual de todos')));assert.ok(!(await evaluate(textHas('Respuesta atrasada de no leídos'))));check('Una respuesta antigua de avisos no reemplaza el filtro solicitado más recientemente');noticeFeedMode='single';signalStaleNoticeRequest=undefined;signalNoticeAllRequest=undefined;
 noticeFeedMode='paged';noticeRead=false;await bidi('browsingContext.navigate',{context,url:web+'/notifications',wait:'complete'});await until(textHas('Aviso 1'));await click('No leídos');await until(textHas('Página 1 de 2'));await until("!([...document.querySelectorAll('button')].find(b=>b.textContent.includes('Marcar todos como leídos'))?.disabled)");await click('Siguiente');await until(textHas('Aviso 31'));await until(textHas('Página 2 de 2'));await until("!([...document.querySelectorAll('button')].find(b=>b.textContent.includes('Marcar todos como leídos'))?.disabled)");await click('Marcar todos como leídos');await until(textHas('No tienes avisos nuevos'));await until(textHas('Página 1 de 1'));assert.equal(await evaluate("document.querySelectorAll('.app-notice').length"),0);check('Leer todos en la última página vuelve a página 1 vacía');noticeFeedMode='single';noticeRead=false;
 noticeRead=false;await bidi('browsingContext.navigate',{context,url:web+'/notifications',wait:'complete'});await until(textHas('Ver incidencia'));const readCallsBeforeOpen=calls.filter(call=>call==='/api/notifications/notice1/read').length;failNoticeDetailStatus=403;await evaluate("document.querySelector('.app-notice-actions a').click()");await until(textHas('Acceso al caso denegado'));assert.equal(await evaluate("location.pathname==='/notifications'"),true);assert.equal(noticeRead,false);assert.equal(calls.filter(call=>call==='/api/notifications/notice1/read').length,readCallsBeforeOpen);check('Un detalle no autorizado conserva el aviso sin leer');failNoticeDetailStatus=503;await evaluate("document.querySelector('.app-notice-actions a').click()");await until(textHas('Fallo sintético de detalle desde aviso'));assert.equal(await evaluate("location.pathname==='/notifications'"),true);assert.equal(noticeRead,false);assert.equal(calls.filter(call=>call==='/api/notifications/notice1/read').length,readCallsBeforeOpen);check('Un fallo del detalle conserva el aviso y deja reintentar');failNoticeDetailStatus=0;failNoticeRead=true;await evaluate("document.querySelector('.app-notice-actions a').click()");await until(textHas('Fallo de lectura sintético'));assert.equal(await evaluate("location.pathname==='/notifications'"),true);assert.equal(noticeRead,false);assert.equal(calls.filter(call=>call==='/api/notifications/notice1/read').length,readCallsBeforeOpen+1);check('Un fallo al marcar leído mantiene la bandeja y permite reintentar');failNoticeRead=false;holdRead=true;await evaluate("document.querySelector('.app-notice-actions a').click()");await until(textHas('Abriendo la incidencia'));assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Abriendo la incidencia'))"),true);await evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))");assert.equal(await evaluate("!![...document.querySelectorAll('[role=dialog]')].find(el=>el.innerText.includes('Abriendo la incidencia'))"),true);check('Apertura de incidencia muestra su propio modal bloqueante');releaseRead();holdRead=false;await until("location.pathname==='/technician'&&location.search.includes('incident=1')");await until("document.querySelector('h1')?.textContent==='Mis tareas'");assert.equal(noticeRead,true);check('Abrir incidencia autorizada la carga antes de leer el aviso');
 await bidi('browsingContext.navigate',{context,url:web+'/profile',wait:'complete'});await until("!!document.querySelector('input[autocomplete=name]')");await fill('input[autocomplete=name]','Nombre de prueba actualizado');await click('Guardar cambios');await until(textHas('Perfil actualizado'));check('Guardar perfil conserva función');
 activeRole='citizen';await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:'citizen',token:'synthetic',refreshToken:'a'.repeat(64)}));`);
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:1000},devicePixelRatio:1});await bidi('browsingContext.navigate',{context,url:web+'/my-reports',wait:'complete'});await until("!!document.querySelector('button[aria-label^=\\\"Abrir reporte: \\\"]')");
 await evaluate("document.querySelector('[aria-label=\\\"Abrir reporte: Reparación de bache en avenida América, Recibido\\\"]').click()");await evaluate("document.querySelector('[aria-label=\\\"Abrir reporte: Luminaria sin servicio en Cala Cala, En proceso\\\"]').click()");
 await until("document.querySelector('[aria-label=\\\"Detalle del reporte\\\"] h2')?.textContent==='Luminaria sin servicio en Cala Cala'");await wait(700);assert.equal(await evaluate("document.querySelector('[aria-label=\\\"Detalle del reporte\\\"] h2')?.textContent"),'Luminaria sin servicio en Cala Cala');check('En Mis reportes la respuesta atrasada no sustituye el último detalle seleccionado');
 assert.equal(await evaluate("(()=>{const w=document.querySelector('.reports-workspace'),l=document.querySelector('.reports-list-panel').getBoundingClientRect(),d=document.querySelector('.reports-detail-panel').getBoundingClientRect();return getComputedStyle(w).display==='grid'&&d.left>l.right&&Math.abs(d.top-l.top)<8})()"),true,'En escritorio el detalle debe ocupar la columna junto a la lista');
 assert.equal(await evaluate("[...document.querySelectorAll('.reports-list-item')].some(card=>card.innerText.includes('Código'))"),false,'La lista no debe repetir identificadores internos');await shot('citizen-my-reports-detail-1366');check('La vista de escritorio mantiene lista y detalle juntos y compacta cada reporte');
 await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await wait(200);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.reports-list-panel')).display==='none'&&getComputedStyle(document.querySelector('.reports-detail-panel')).display!=='none'"),true,'En móvil el detalle debe ocupar la vista');
 assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true,'El detalle móvil no debe desbordarse horizontalmente');
 await shot('citizen-my-reports-detail-390');
 await evaluate("document.querySelector('.reports-back').click()");await wait(100);
 assert.equal(await evaluate("getComputedStyle(document.querySelector('.reports-list-panel')).display!=='none'&&getComputedStyle(document.querySelector('.reports-detail-panel')).display==='none'"),true,'Volver debe restaurar la lista en móvil');
 assert.equal(await evaluate("document.documentElement.scrollWidth<=innerWidth"),true,'La lista móvil no debe desbordarse horizontalmente');check('En móvil el detalle es una vista enfocada y Volver restaura la lista sin overflow');
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:1000},devicePixelRatio:1});
 await bidi('browsingContext.navigate',{context,url:web+'/my-reports?incident=fuera-de-lista',wait:'complete'});await until("!!document.querySelector('button[aria-label^=\\\"Abrir reporte: \\\"]')");assert.equal(calls.includes('/incidents/fuera-de-lista'),false);check('Enlace directo no consulta detalles fuera de la lista autorizada');
 failDetail=true;await evaluate("document.querySelector('[aria-label=\\\"Abrir reporte: Reparación de bache en avenida América, Recibido\\\"]').click()");await until(textHas('Fallo sintético de detalle'));assert.ok(await evaluate(textHas('Reparación de bache en avenida América')));assert.equal(await evaluate("!!document.querySelector('[aria-label=\\\"Detalle del reporte\\\"] h2')"),false);check('Un fallo al abrir el detalle conserva la lista sin mostrar otro detalle como actual');failDetail=false;await evaluate("document.querySelector('[aria-label=\\\"Abrir reporte: Reparación de bache en avenida América, Recibido\\\"]').click()");await until("document.querySelector('[aria-label=\\\"Detalle del reporte\\\"] h2')?.textContent==='Reparación de bache en avenida América'");check('Mis reportes reintenta correctamente un detalle fallido');
 failQuery=true;await click('Actualizar');await until(textHas('Fallo sintético de consulta'));assert.ok(await evaluate(textHas('Reparación de bache en avenida América')));check('Un error de actualización conserva la última lista cargada');failQuery=false;await click('Actualizar');await until("!document.querySelector('[role=alert]')");check('Mis reportes permite reintentar tras recuperar la consulta');
 await evaluate('localStorage.clear()');await bidi('browsingContext.navigate',{context,url:web+'/login',wait:'complete'});await until("!!document.querySelector('#email')&&!!document.querySelector('#password')");await click('Ingresar');await until(textHas('El servidor no devolvió una sesión válida'));assert.ok(await evaluate("!localStorage.getItem('cochacity_token')"));assert.ok(await evaluate("!localStorage.getItem('cochacity_user')"));check('Login rechaza y no persiste token de renovación faltante');
 await click('Ingresar');await wait(200);await until(textHas('El servidor no devolvió una sesión válida'));assert.ok(await evaluate("!localStorage.getItem('cochacity_token')"));check('Login rechaza sesión sin identificador');
 await click('Ingresar');await wait(200);await until(textHas('El servidor no devolvió una sesión válida'));assert.ok(await evaluate("!localStorage.getItem('cochacity_token')"));check('Login rechaza rol fuera de la lista permitida');
 await bidi('browsingContext.navigate',{context,url:web+'/register',wait:'complete'});await until("!!document.querySelector('#register-name')");await fill('#register-name','Cuenta de prueba');await fill('#register-email','new@example.test');await fill('#register-password','password123');await click('Crear cuenta');await until(textHas('El servidor no devolvió una sesión válida'));assert.ok(await evaluate("!localStorage.getItem('cochacity_token')&&!localStorage.getItem('cochacity_user')"));check('Registro rechaza sesión incompleta sin persistir credenciales');
 activeRole='citizen';failLogout=true;await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:'citizen',token:'synthetic',refreshToken:'a'.repeat(64)}));localStorage.setItem('cochacity_token','synthetic');`);await bidi('browsingContext.navigate',{context,url:web+'/dashboard',wait:'complete'});await until("!!document.querySelector('.app-shell')");await click('Cerrar sesión');await until("location.pathname==='/login'&&document.querySelector('h2')?.textContent==='Iniciar sesión'");assert.ok(await evaluate("!localStorage.getItem('cochacity_token')&&!localStorage.getItem('cochacity_user')"));check('Cerrar sesión limpia credenciales locales aunque falle la revocación remota');failLogout=false;
 await evaluate(`localStorage.setItem('cochacity_user',JSON.stringify({_id:'demo-user',name:'Usuario de demostración',email:'demo@example.test',role:'admin',token:'synthetic'}));localStorage.setItem('cochacity_token','synthetic');`);await bidi('browsingContext.navigate',{context,url:web+'/admin',wait:'complete'});await until("location.pathname==='/login'&&!!document.querySelector('#email')");assert.ok(await evaluate("!localStorage.getItem('cochacity_token')&&!localStorage.getItem('cochacity_user')"));check('La web descarta sesión guardada incompleta antes de abrir rutas protegidas');
 assert.deepEqual(errors,[]);check('Sin excepciones JavaScript');
 await writeFile(output+'/resultado.json',JSON.stringify({at:new Date().toISOString(),environment:'Firefox con API simulada; revisión de todas las rutas web y roles a 1366/390 px',checks,errors},null,2));
 console.log('Evidencia: '+output+'/resultado.json');
 await bidi('session.end');
} finally {ws?.close();fixtureApi.close();vite.kill();firefox.kill();await wait(500);await rm(profile,{recursive:true,force:true});}
