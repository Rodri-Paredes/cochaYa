// API completamente interceptada con datos de prueba; no escribe en la base local.
const {chromium}=await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp159';await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});
const users=Array.from({length:27},(_,i)=>({_id:String(i+1).padStart(24,'0'),name:i===0?'Ana Administración':`Persona ${String(i).padStart(2,'0')}`,email:`persona${i}@ejemplo.test`,role:i===0?'admin':i<5?'technician':'citizen',active:i!==4,__v:2}));
let categories=[{_id:'cat1',name:'Agua',code:'water',active:true,__v:3}];
let teams=[{_id:'team1',name:'Equipo centro',active:true,members:users.slice(1,3),leader:users[1],__v:4}];
let writes=[],failNext=false;const results=[],errors=[];
const session={...users[0],token:'catalog-ui-test',refreshToken:'a'.repeat(64)};
try{
 for(const width of [1366,390]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:950}});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(user=>{localStorage.setItem('cochacity_user',JSON.stringify(user));localStorage.setItem('cochacity_token',user.token);},session);
  await page.route('**/api/**',async route=>{
   const request=route.request(), url=new URL(request.url()), method=request.method();let payload;
   if(method!=='GET'){
    payload=request.postDataJSON();writes.push({path:url.pathname,method,payload});await new Promise(r=>setTimeout(r,200));
    if(failNext){failNext=false;return route.fulfill({status:409,json:{message:'El registro cambió; actualiza antes de guardar'}});}
   }
   if(url.pathname==='/api/admin/users') {const q=(url.searchParams.get('search')||'').toLowerCase();const list=users.filter(u=>(u.name+' '+u.email).toLowerCase().includes(q));const p=Number(url.searchParams.get('page')||1);return route.fulfill({json:{items:list.slice((p-1)*20,p*20),total:list.length}});}
   if(url.pathname==='/api/admin/technicians')return route.fulfill({json:users.filter(u=>u.role==='technician')});
   if(url.pathname.startsWith('/api/catalogs/users'))return route.fulfill({status:method==='POST'?201:200,json:{...payload,_id:'new-user'}});
   if(url.pathname==='/api/catalogs/teams') {if(method==='POST'){const row={...payload,_id:'team-new-'+width,active:true,__v:0,members:users.filter(u=>payload.members.includes(u._id)),leader:users.find(u=>u._id===payload.leader)};teams=[...teams,row];return route.fulfill({status:201,json:row});}return route.fulfill({json:teams});}
   if(url.pathname.startsWith('/api/catalogs/teams/')) {return route.fulfill({json:{...payload}});}
   if(url.pathname==='/api/catalogs/categories') {if(method==='POST'){categories=[...categories,{...payload,_id:'new-cat-'+width,active:true,__v:0}];return route.fulfill({status:201,json:categories.at(-1)});}return route.fulfill({json:categories});}
   if(url.pathname.startsWith('/api/catalogs/categories/'))return route.fulfill({json:payload||{deleted:true}});
   if(method!=='GET')throw Error('Mutación fuera del catálogo interceptada: '+url.pathname);
   return route.fulfill({json:{items:[],total:0,unread:0}});
  });
  const go=async section=>{await page.goto('http://127.0.0.1:5178/catalogs/'+section);await page.locator('.catalog-directory-heading>button:not(:disabled)').waitFor();};
  const close=async()=>{await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.locator('.catalog-editor').waitFor({state:'hidden'});};
  await go('users');assert.equal(await page.locator('.catalog-directory-heading>button').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(49, 95, 134)');await page.locator('.catalog-directory-heading>button').hover();await page.waitForTimeout(200);assert.equal(await page.locator('.catalog-directory-heading>button').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(37, 75, 107)');assert.equal(await page.locator('tbody tr').count(),20);await page.getByRole('button',{name:'Página siguiente',exact:true}).click();await page.waitForFunction(()=>document.querySelectorAll('tbody tr').length===7);await page.getByRole('textbox',{name:'Buscar usuarios'}).fill('Persona 03');await page.waitForFunction(()=>document.querySelectorAll('tbody tr').length===1);assert.match(await page.locator('tbody').innerText(),/Persona 03/);
  await page.getByRole('button',{name:'Editar Persona 03',exact:true}).click();await page.getByLabel('Nombre completo',{exact:true}).fill('Nombre conservado');failNext=true;
  await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();await page.locator('.catalog-editor [role=alert]').waitFor();assert.equal(await page.getByLabel('Nombre completo',{exact:true}).inputValue(),'Nombre conservado');await page.screenshot({path:`${output}/error-conserva-datos-${width}.png`});await close();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Editar Persona 03');
  await page.getByRole('button',{name:'Nuevo usuario',exact:true}).click();await page.getByLabel('Nombre completo',{exact:true}).fill('Cuenta de prueba');await page.getByLabel('Correo electrónico',{exact:true}).fill('cuenta@ejemplo.test');await page.getByRole('button',{name:'Generar contraseña',exact:true}).click();assert.equal((await page.getByLabel('Contraseña inicial',{exact:true}).inputValue()).length,18);await close();
  await go('teams');await page.getByRole('button',{name:'Nueva cuadrilla',exact:true}).click();assert.ok(await page.getByRole('button',{name:'Crear cuadrilla',exact:true}).isDisabled());await page.getByLabel('Nombre de cuadrilla',{exact:true}).fill('Cuadrilla de prueba '+width);
  const boxes=page.locator('.catalog-member-picker input[type=checkbox]');assert.ok(await boxes.nth(3).isDisabled());await boxes.nth(0).check();await boxes.nth(1).check();await page.getByLabel('Jefe de cuadrilla',{exact:true}).selectOption(users[1]._id);await boxes.nth(0).uncheck();assert.equal(await page.getByLabel('Jefe de cuadrilla',{exact:true}).inputValue(),'');await boxes.nth(0).check();await page.getByLabel('Jefe de cuadrilla',{exact:true}).selectOption(users[2]._id);
  await page.getByRole('textbox',{name:'Buscar técnicos'}).fill('Persona 02');assert.equal(await page.locator('.catalog-member-picker input').count(),1);await page.getByRole('textbox',{name:'Buscar técnicos'}).fill('');await page.screenshot({path:`${output}/cuadrilla-configurada-${width}.png`});
  const before=writes.length;await page.getByRole('button',{name:'Crear cuadrilla',exact:true}).evaluate(el=>{el.click();el.click();});await page.locator('.catalog-editor').waitFor({state:'hidden'});assert.equal(writes.length,before+1,'Doble clic no debe duplicar el envío');assert.equal(writes.at(-1).payload.leader,users[2]._id);assert.equal(writes.at(-1).payload.members.length,2);await page.getByRole('heading',{name:'Cuadrilla de prueba '+width,exact:true}).waitFor();
  await page.getByRole('button',{name:'Editar Equipo centro',exact:true}).click();await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();await page.locator('.catalog-editor').waitFor({state:'hidden'});assert.equal(writes.at(-1).payload.version,4);
  await go('categories');await page.getByRole('button',{name:'Editar Agua',exact:true}).click();assert.ok(await page.getByLabel('Código de categoría',{exact:true}).isDisabled());await close();await page.getByRole('button',{name:'Nueva categoría',exact:true}).click();await page.getByLabel('Nombre de categoría',{exact:true}).fill('Señalización vial');assert.equal(await page.getByLabel('Código de categoría',{exact:true}).inputValue(),'senalizacion_vial');await page.getByLabel('Código de categoría',{exact:true}).fill('vial_custom');await page.getByLabel('Nombre de categoría',{exact:true}).fill('Señales urbanas');assert.equal(await page.getByLabel('Código de categoría',{exact:true}).inputValue(),'vial_custom');await close();
  await page.getByRole('button',{name:'Eliminar Agua',exact:true}).click();await page.getByRole('heading',{name:'Eliminar categoría',exact:true}).waitFor();const beforeDelete=writes.length;await page.getByRole('button',{name:'Cancelar',exact:true}).click();assert.equal(writes.length,beforeDelete);
  const size=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(size.scroll<=size.width+1);results.push({width,pagination:true,search:true,errorPreservesDraft:true,focusReturns:true,password:true,memberSearch:true,inactiveBlocked:true,leaderRemoved:true,oneSubmission:true,version:true,categoryCode:true,deleteCancel:true});await context.close();
 }
 assert.deepEqual(errors,[]);await writeFile(`${output}/flujos-controlados.json`,JSON.stringify({fixture:true,results,errors,writes:writes.map(({path,method,payload})=>({path,method,payload:{...payload,password:payload?.password?'[redactado]':undefined}}))},null,2));console.log(JSON.stringify({checks:results.length*12,fixture:true,results,errors},null,2));
}finally{await browser.close();}
