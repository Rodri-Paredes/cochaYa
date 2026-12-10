const {chromium}=await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {mkdir,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp161';await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});const results=[],errors=[];
try{
 for(const width of [1366,390]){
  const context=await browser.newContext({viewport:{width,height:width===390?844:950}}),page=await context.newPage();let fail=true,count=0;page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/**',async route=>{const request=route.request(),url=new URL(request.url());
   if(url.pathname==='/api/auth/register') {count++;await new Promise(r=>setTimeout(r,200));return route.fulfill(fail?{status:409,json:{message:'El correo ya está registrado'}}:{status:201,json:{_id:'fixture-user',name:'Cuenta de prueba',email:'cuenta@example.test',role:'citizen',token:'test-token',refreshToken:'a'.repeat(64)}});}
   return route.fulfill({json:url.pathname.includes('incidents')?{items:[],total:0}:[]});
  });
  await page.goto('http://127.0.0.1:5178/register');await page.getByLabel('Nombre',{exact:true}).fill('Cuenta de prueba');await page.getByLabel('Correo electrónico',{exact:true}).fill('cuenta@example.test');await page.getByLabel('Contraseña',{exact:true}).fill('Prueba123');
  await page.getByRole('button',{name:'Crear cuenta',exact:true}).evaluate(el=>{el.click();el.click();});await page.getByRole('alert').waitFor();assert.equal(count,1);assert.equal(await page.getByLabel('Contraseña',{exact:true}).inputValue(),'Prueba123');assert.equal(await page.getByLabel('Correo electrónico',{exact:true}).inputValue(),'cuenta@example.test');
  fail=false;await page.getByRole('button',{name:'Crear cuenta',exact:true}).click();await page.waitForURL('**/dashboard');assert.equal(count,2);results.push({width,registrationError:true,valuesPreserved:true,oneSubmission:true,registrationSuccess:true});await context.close();
 }
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const [label,route] of [['Ciudadano','/dashboard'],['Técnico','/technician'],['Administración','/admin']]){
  await page.goto('http://127.0.0.1:5178/login');await page.evaluate(()=>localStorage.clear());await page.reload();await page.getByRole('button',{name:'Probar una demostración',exact:true}).click();await page.locator('.app-demo-role').filter({hasText:label}).click();await page.locator('.app-auth-submit').click();await page.waitForURL('**'+route);await page.locator('h1').waitFor();results.push({realDemoRole:label,path:new URL(page.url()).pathname});
 }
 assert.deepEqual(errors,[]);await writeFile(`${output}/acceso.json`,JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors},null,2));
}finally{await browser.close();}
