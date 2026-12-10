// API interceptada: no crea categorías en la base persistente.
const {chromium}=await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {mkdir,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp160';await mkdir(output,{recursive:true});const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});
let categories=[{_id:'cat-water',code:'water',name:'Agua',active:true,icon:'water',color:'#087ca3',__v:0}];const writes=[],results=[],errors=[];
try{for(const width of [1366,390]){
 const beforeRequired=writes.length;const context=await browser.newContext({viewport:{width,height:width===390?844:950}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const user={_id:'admin-fixture',name:'Administrador de prueba',email:'demo@example.test',role:'admin',token:'fixture-token',refreshToken:'a'.repeat(64)};
 await page.addInitScript(user=>{localStorage.setItem('cochacity_user',JSON.stringify(user));localStorage.setItem('cochacity_token',user.token);},user);
 await page.route('**/api/**',async route=>{
  const req=route.request(),url=new URL(req.url()),method=req.method();
  if(url.pathname==='/api/catalogs/visuals')return route.fulfill({json:categories.map(({code,name,icon,color,active})=>({code,name,icon,color,active}))});
  if(url.pathname==='/api/catalogs/categories'&&method==='GET')return route.fulfill({json:categories});
  if(url.pathname.startsWith('/api/catalogs/categories')&&method!=='GET'){
   const data=req.postDataJSON();writes.push({method,path:url.pathname,data});
   if(data.name==='Conflicto')return route.fulfill({status:409,json:{message:'El registro cambió; actualiza antes de guardar'}});
   const row={...data,_id:'cat-new-'+width,active:true,__v:0};categories=[...categories.filter(c=>c.code!==row.code),row];return route.fulfill({status:201,json:row});
  }
  if(url.pathname==='/api/incidents/public-map')return route.fulfill({json:{items:[{id:'public-fixture',title:'[DEMO] Señal vial dañada',category:'senales_'+width,categoryName:'Señales '+width,status:'pending',latitude:-17.3895,longitude:-66.1568}]}});
  if(method!=='GET')throw Error('No se permite una mutación fuera del catálogo de prueba');return route.fulfill({json:{items:[],total:0}});
 });
 await page.goto('http://127.0.0.1:5178/catalogs/categories');await page.getByRole('button',{name:'Nueva categoría',exact:true}).click();await page.getByLabel('Nombre de categoría',{exact:true}).fill('Señales '+width);await page.getByLabel('Código de categoría',{exact:true}).fill('senales_'+width);
 await page.getByRole('button',{name:'Crear categoría',exact:true}).click();await page.locator('.catalog-editor [role=alert]').waitFor();assert.match(await page.locator('.catalog-editor [role=alert]').innerText(),/Selecciona un icono/);assert.equal(writes.length,beforeRequired);
 await page.getByRole('button',{name:'Icono: Señalización',exact:true}).click();await page.getByRole('button',{name:'Color: Violeta',exact:true}).click();assert.ok(await page.locator('.catalog-marker-preview').evaluate(el=>el.innerHTML.includes('M12 3v19')&&el.innerHTML.includes('#7957a1')));
 await page.locator('.catalog-category-preview').scrollIntoViewIfNeeded();await page.screenshot({path:`${output}/categoria-identidad-${width}.png`});
 await page.getByRole('button',{name:'Crear categoría',exact:true}).click();await page.locator('.catalog-editor').waitFor({state:'hidden'});assert.equal(writes.at(-1).data.icon,'sign');assert.equal(writes.at(-1).data.color,'#7957a1');
 await page.reload();await page.getByRole('button',{name:'Editar Señales '+width,exact:true}).click();assert.equal(await page.getByRole('button',{name:'Icono: Señalización',exact:true}).getAttribute('aria-pressed'),'true');assert.equal(await page.getByRole('button',{name:'Color: Violeta',exact:true}).getAttribute('aria-pressed'),'true');
 await page.getByLabel('Nombre de categoría',{exact:true}).fill('Conflicto');await page.getByRole('button',{name:'Guardar cambios',exact:true}).click();await page.locator('.catalog-editor [role=alert]').waitFor();assert.equal(await page.getByRole('button',{name:'Icono: Señalización',exact:true}).getAttribute('aria-pressed'),'true');await page.getByRole('button',{name:'Cancelar',exact:true}).click();
 await page.goto('http://127.0.0.1:5178/mapa');await page.locator('.incident-map-marker').waitFor();assert.ok(await page.locator('.incident-map-marker').evaluate(el=>el.innerHTML.includes('M12 3v19')&&el.innerHTML.includes('#7957a1')));await page.screenshot({path:`${output}/categoria-mapa-${width}.png`});
 await page.evaluate(()=>{const user=JSON.parse(localStorage.getItem('cochacity_user'));user.role='citizen';localStorage.setItem('cochacity_user',JSON.stringify(user));});await page.goto('http://127.0.0.1:5178/report');const choice=page.locator('[aria-label="Categorías disponibles"] button').filter({hasText:'Señales '+width});await choice.waitFor();assert.ok(await choice.evaluate(el=>el.innerHTML.includes('M12 3v19')&&el.innerHTML.includes('#7957a1')));
 const size=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(size.scroll<=size.width+1);results.push({width,required:true,preview:true,savedFields:true,reload:true,conflictPreservesIdentity:true,mapIdentity:true,reportFormIdentity:true,overflow:false});await context.close();
 }}finally{await browser.close();}
assert.deepEqual(errors,[]);await writeFile(`${output}/categoria-flujo.json`,JSON.stringify({fixture:true,results,errors},null,2));console.log(JSON.stringify({results,errors},null,2));
