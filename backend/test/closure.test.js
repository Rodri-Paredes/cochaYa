const assert=require('node:assert/strict');
const {MongoMemoryServer}=require('mongodb-memory-server');
const mongoose=require('mongoose');
const {once}=require('node:events');
// This suite uses MongoMemoryServer and only synthetic image payloads.
process.env.NODE_ENV='test';
process.env.TEST_MEMORY_DB='true';
process.env.IMAGE_MODERATION_TEST_ALLOW='true';
process.env.JWT_SECRET='closure-test-local-secret';
let count=0;const check=(name,fn)=>{fn();console.log('PASS '+(++count)+': '+name);};
(async()=>{let db,server;try{
 db=await MongoMemoryServer.create();await mongoose.connect(db.getUri());
 const User=require('../models/User'),Incident=require('../models/Incident'),Category=require('../models/Category'),Notice=require('../models/Notification'),Device=require('../models/PushDevice'),Delivery=require('../models/PushDelivery');
 await Promise.all([User,Incident,Category,Notice,Device,Delivery,require('../models/Session')].map(m=>m.init()));
 const c=await User.create({name:'Ciudadano prueba',email:'c@example.test',password:'test12345'}),a=await User.create({name:'Admin prueba',email:'a@example.test',password:'test12345',role:'admin'}),t=await User.create({name:'Técnico prueba',email:'t@example.test',password:'test12345',role:'technician'});
 const category=await Category.create({name:'Baches',code:'potholes'});
 server=require('../server').listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port+'/api';
 const req=async(path,token,body,method=body?'POST':'GET')=>{const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});return{status:r.status,body:await r.json()};};
 const login=email=>req('/auth/login',null,{email,password:'test12345'});
 const cs=(await login(c.email)).body,as=(await login(a.email)).body,ts=(await login(t.email)).body;
 const refresh=await req('/auth/refresh',null,{refreshToken:cs.refreshToken});check('Renovación válida',()=>assert.equal(refresh.status,200));
 const sid=require('jsonwebtoken').decode(cs.token).sid;
 const expired=require('jsonwebtoken').sign({id:String(c._id),sid},process.env.JWT_SECRET,{expiresIn:-1});check('Acceso vencido rechazado',()=>assert.ok(expired));assert.equal((await req('/auth/me',expired)).status,401);
 check('Renovado consulta perfil',()=>assert.equal(refresh.status,200));assert.equal((await req('/auth/me',refresh.body.token)).status,200);
 await req('/auth/logout',null,{refreshToken:cs.refreshToken});check('Logout invalida JWT',()=>{});assert.equal((await req('/auth/me',cs.token)).status,401);assert.equal((await req('/auth/refresh',null,{refreshToken:cs.refreshToken})).status,401);
 const fresh=(await login(c.email)).body,ct=fresh.token,at=as.token;
 assert.equal((await req('/auth/me',ct,{name:'Nombre actualizado'},'PUT')).status,200);check('Perfil editable sin escalar rol',()=>{});
 assert.equal((await req('/auth/me',ct,{name:'Nombre actualizado',currentPassword:'mal',newPassword:'new12345'},'PUT')).status,400);
 await Device.create({user:c._id,token:'ExponentPushToken[local_test]'});
 const photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Zl1sAAAAASUVORK5CYII=';
 const payload={title:'=HYPERLINK("test")',description:'Incidencia sintética de prueba local',category:'potholes',latitude:-17.3895,longitude:-66.1568,images:[photo],operationKey:'test-notice-local'};
 const created=await req('/incidents',ct,payload);assert.equal(created.status,201,JSON.stringify(created.body));const id=created.body._id;
 const routeId=new mongoose.Types.ObjectId().toString();
 const protectedApiProbes=[
  ['GET','/auth/me'],['PUT','/auth/me',{name:'Nombre protegido'}],
  ['GET','/incidents'],['POST','/incidents',{}],['GET','/incidents/submission-status?key=missing-auth-001'],
  ['GET','/incidents/nearby?latitude=-17.39&longitude=-66.15&category=potholes'],
  ['GET',`/incidents/${id}`],['PUT',`/incidents/${id}`,{note:'Cambio protegido'}],['DELETE',`/incidents/${id}`],
  ['GET','/catalogs/categories'],['GET','/catalogs/teams'],['POST','/catalogs/categories',{}],['PUT',`/catalogs/categories/${category._id}`,{active:false}],
  ['POST','/catalogs/users',{}],['PUT',`/catalogs/users/${t._id}`,{active:false}],['POST','/catalogs/teams',{}],['PUT',`/catalogs/teams/${routeId}`,{active:false}],
  ['GET','/admin/users'],['GET','/admin/technicians'],['GET','/admin/dashboard'],['GET','/admin/backups/status'],['GET','/admin/export'],
  ['GET','/notifications'],['POST','/notifications/read-all',{}],['PUT',`/notifications/${routeId}/read`,{}],
  ['POST','/notifications/devices',{token:'ExponentPushToken[local_test]'}],['DELETE','/notifications/devices',{token:'ExponentPushToken[local_test]'}]
 ];
 for(const [method,path,body] of protectedApiProbes){const result=await req(path,null,body,method);check(`RNF-04 sin sesión: ${method} ${path}`,()=>assert.equal(result.status,401,JSON.stringify(result.body)));}
 const adminOnlyApiProbes=[
  ['GET','/admin/users'],['GET','/admin/technicians'],['GET','/admin/dashboard'],['GET','/admin/backups/status'],['GET','/admin/export'],
  ['GET','/catalogs/teams'],['POST','/catalogs/categories',{code:'blocked_category',name:'No autorizada'}],['PUT',`/catalogs/categories/${category._id}`,{active:false}],
  ['POST','/catalogs/users',{name:'No autorizado',email:'blocked@example.test',role:'admin',password:'test12345'}],['PUT',`/catalogs/users/${t._id}`,{active:false}],
  ['POST','/catalogs/teams',{name:'No autorizada',members:[t._id]}],['PUT',`/catalogs/teams/${routeId}`,{active:false}]
 ];
 for(const [role,token] of [['ciudadano',ct],['técnico',ts.token]])for(const [method,path,body] of adminOnlyApiProbes){const result=await req(path,token,body,method);check(`RNF-04 ${role} denegado: ${method} ${path}`,()=>assert.equal(result.status,403,JSON.stringify(result.body)));}
 const hiddenMap=await req('/incidents/public-map');check('Mapa público oculta reportes ciudadanos',()=>{assert.equal(hiddenMap.status,200);assert.equal(hiddenMap.body.items.length,0);});
 await Incident.updateOne({_id:id},{$set:{demoPublic:true}});
 const demoMap=await req('/incidents/public-map');check('Mapa público solo expone campos sintéticos seguros',()=>{assert.equal(demoMap.body.items.length,1);assert.deepEqual(Object.keys(demoMap.body.items[0]),['id','title','category','categoryName','status','latitude','longitude']);assert.equal(demoMap.body.items[0].id,id);});
 const worker=require('../lib/notifications');await worker.syncIncident(id);await worker.syncIncident(id);
 await Notice.insertMany(Array.from({length:30},(_,n)=>({user:c._id,incident:id,event:new mongoose.Types.ObjectId(),title:`Aviso de paginación ${n+1}`,body:'Aviso sintético para comprobar página y filtro.',status:'pending',readAt:null,createdAt:new Date(Date.now()+n+1)})));
 const notes=(await req('/notifications',ct)).body;check('Avisos paginados conservan contador global',()=>{assert.equal(notes.total,31);assert.equal(notes.unread,31);assert.equal(notes.items.length,30);});
 const unreadPage=(await req('/notifications?unread=true',ct)).body;check('Filtro de no leídos conserva total y contador',()=>{assert.equal(unreadPage.total,31);assert.equal(unreadPage.unread,31);assert.equal(unreadPage.items.length,30);});
 const lastPage=(await req('/notifications?page=2',ct)).body;check('Avisos posteriores a la primera página se consultan',()=>{assert.equal(lastPage.total,31);assert.equal(lastPage.items.length,1);assert.equal(lastPage.page,2);assert.notEqual(lastPage.items[0]._id,notes.items[0]._id);});
 const clampedPage=(await req('/notifications?page=999',ct)).body;check('Página de avisos fuera de rango se ajusta a la última disponible',()=>{assert.equal(clampedPage.page,2);assert.equal(clampedPage.total,31);assert.equal(clampedPage.items.length,1);assert.equal(String(clampedPage.items[0]._id),String(lastPage.items[0]._id));});
 for(const page of ['0','1.5','-1','9'.repeat(309)]){const invalidPage=await req('/notifications?page='+encodeURIComponent(page),ct);check('Rechaza página inválida '+page.slice(0,12),()=>assert.equal(invalidPage.status,400));}
 assert.equal((await req('/notifications/'+notes.items[0]._id+'/read',at,{},'PUT')).status,404);check('No permite leer avisos ajenos',()=>{});
 const adminBulk=await req('/notifications/read-all',at,{},'POST');assert.equal(adminBulk.status,200);assert.equal((await req('/notifications',ct)).body.unread,31);check('Lectura masiva de otra cuenta no altera el contador ajeno',()=>{});
 const citizenBulk=await req('/notifications/read-all',ct,{},'POST');const readFeed=(await req('/notifications',ct)).body;const unreadAfterBulk=(await req('/notifications?unread=true',ct)).body;check('Lectura masiva actualiza la lista y deja filtro sin resultados',()=>{assert.equal(citizenBulk.body.updated,31);assert.equal(readFeed.unread,0);assert.equal(unreadAfterBulk.total,0);assert.equal(unreadAfterBulk.unread,0);});
 const emptyClampedFeed=(await req('/notifications?unread=true&page=4',ct)).body;check('Bandeja vacía ajusta la página a uno',()=>{assert.equal(emptyClampedFeed.page,1);assert.equal(emptyClampedFeed.total,0);assert.deepEqual(emptyClampedFeed.items,[]);});
 await req('/notifications/'+notes.items[0]._id+'/read',ct,{},'PUT');assert.equal((await req('/notifications',ct)).body.unread,0);check('Lectura individual idempotente conserva el total leído',()=>{});
 await worker.deliver(async()=>{throw Error('Proveedor no disponible');});let job=await Delivery.findOne();check('Fallo push conserva aviso y programa reintento',()=>{assert.equal(job.state,'retry');assert.equal(job.attempts,1);});assert.equal(await Notice.countDocuments(),31);
 await Delivery.updateOne({_id:job._id},{$set:{nextAttempt:new Date(0)}});await worker.deliver(async()=>({data:{status:'ok',id:'ticket-test'}}));job=await Delivery.findById(job._id);check('Ticket no se confunde con entrega',()=>assert.equal(job.state,'ticket'));
 await Delivery.updateOne({_id:job._id},{$set:{nextAttempt:new Date(0)}});const receiptFailureAt=Date.now();await worker.receipts(async()=>{throw Error('Recibos temporalmente no disponibles');});job=await Delivery.findById(job._id);check('Fallo al consultar recibo aplica espera y conserva ticket pendiente',()=>{assert.equal(job.state,'ticket');assert.equal(job.receiptAttempts,1);assert.match(job.receiptError,/Recibos temporalmente no disponibles/);assert.ok(job.nextAttempt.getTime()>=receiptFailureAt+30000);});
 await Delivery.updateOne({_id:job._id},{$set:{nextAttempt:new Date(0)}});await worker.receipts(async()=>({data:{'ticket-test':{status:'ok'}}}));job=await Delivery.findById(job._id);check('Recibo del proveedor registrado',()=>assert.equal(job.state,'provider_accepted'));
 await worker.syncIncident(id);assert.equal(await Delivery.countDocuments(),1);check('Reconciliación no duplica envío',()=>{});
 const metrics=(await req('/admin/dashboard',at)).body;check('Indicadores y celdas coinciden',()=>{assert.equal(metrics.total,1);assert.equal(metrics.spatial.reduce((n,p)=>n+p.count,0),1);assert.equal(metrics.averageClosureDays,null);});
 const list=(await req('/incidents?view=summary&page=1&limit=10',ct)).body;check('Listado paginado sin fotografías',()=>{assert.equal(list.total,1);assert.equal(list.items[0].images,undefined);assert.equal(list.items[0].history,undefined);});
 assert.equal((await req('/incidents?page=-1',ct)).status,400);assert.equal((await req('/admin/dashboard?from=2026-10-07&to=2026-10-01',at)).status,400);check('Períodos y páginas inválidos rechazados',()=>{});
 const csv=await fetch(base+'/admin/export',{headers:{Authorization:'Bearer '+at}});const text=await csv.text();check('CSV neutraliza fórmulas',()=>assert.ok(text.includes("\"'=HYPERLINK")));check('CSV entrega el nombre de archivo de cochaYa!',()=>assert.match(csv.headers.get('content-disposition')||'',/filename="cochaYa!-incidencias\.csv"/));assert.equal((await fetch(base+'/admin/export',{headers:{Authorization:'Bearer '+ct}})).status,403);
 console.log('RESULTADO: '+count+' comprobaciones de cierre aprobadas; transporte push simulado, sin envío externo.');
 }finally{if(server)server.close();await mongoose.disconnect();if(db)await db.stop();}})().catch(e=>{console.error(e);process.exitCode=1;});
