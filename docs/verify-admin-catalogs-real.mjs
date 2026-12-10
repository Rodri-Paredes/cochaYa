// Solo lectura sobre la demo local: navegación y apertura/cancelación de formularios.
const {chromium}=await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp159';await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});
const page=await browser.newPage();const errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
const go=async route=>{await page.goto('http://127.0.0.1:5178'+route);await page.locator('h1').first().waitFor();await page.waitForTimeout(350);};
const login=async email=>{const response=await page.request.post('http://127.0.0.1:5004/api/auth/login',{data:{email,password:'password123'}});assert.equal(response.status(),200);const user=await response.json();await go('/login');await page.evaluate(user=>{localStorage.setItem('cochacity_user',JSON.stringify(user));localStorage.setItem('cochacity_token',user.token);},user);};
const check=async label=>{
 const r=await page.evaluate(()=>{
  const blue=value=>{const nums=value.match(/[\d.]+/g)?.map(Number)||[];return nums.length>=3&&(nums.length<4||nums[3]>.05)&&nums[2]-nums[1]>65&&nums[2]-nums[0]>80&&nums[2]>180;};
  const controls=[...document.querySelectorAll('button,a')].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
  return {width:innerWidth,scroll:document.documentElement.scrollWidth,blue:controls.filter(el=>blue(getComputedStyle(el).backgroundColor)).map(el=>({text:el.textContent.trim(),class:el.className,color:getComputedStyle(el).backgroundColor})),buttons:controls.length};
 });assert.ok(r.scroll<=r.width+1,label+' desborda');results.push({label,...r});return r;
};
try{
 const groups=[{name:'publico',pages:['/','/mapa','/login','/register']},{name:'ciudadano',email:'maria.garcia@email.com',pages:['/dashboard','/report','/my-reports','/notifications','/profile']},{name:'tecnico',email:'carlos.mendoza@cochacity.gov',pages:['/technician','/notifications','/profile']},{name:'admin',email:'admin@cochacity.bo',pages:['/admin','/catalogs/users','/catalogs/categories','/catalogs/teams','/analytics','/activity-report','/notifications','/profile']}];
 for(const width of [1366,390]){
  await page.setViewportSize({width,height:width===390?844:950});
  for(const group of groups){
   if(group.email)await login(group.email);else{await go('/login');await page.evaluate(()=>localStorage.clear());}
   for(const route of group.pages){
    await go(route);if(route.startsWith('/catalogs/'))await page.locator('.catalog-directory-heading>button:not(:disabled)').waitFor();
    const r=await check(`${group.name}-${route}-${width}`);if(r.blue.length)console.log('AZUL ANTERIOR',JSON.stringify({route,width,blue:r.blue}));
    if(route.startsWith('/catalogs/')){
     const slug=route.split('/').pop();await page.screenshot({path:`${output}/${slug}-${width}.png`});await page.locator('.catalog-directory-heading>button').click();await page.locator('.catalog-editor').waitFor();await page.waitForTimeout(200);
     await check(`${slug}-editor-${width}`);await page.screenshot({path:`${output}/${slug}-editor-${width}.png`});
     assert.ok(await page.locator('.catalog-editor-footer').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1),'Pie de formulario fuera de pantalla');
     await page.getByRole('button',{name:'Cancelar',exact:true}).click();await page.locator('.catalog-editor').waitFor({state:'hidden'});
    }
   }
  }
 }
 await writeFile(`${output}/auditoria.json`,JSON.stringify({results,errors},null,2));
 assert.deepEqual(results.flatMap(r=>r.blue),[],'Quedan botones con el azul brillante anterior');assert.deepEqual(errors,[],'Errores JavaScript');console.log(JSON.stringify({checks:results.length,errors,output},null,2));
}finally{await browser.close();}
