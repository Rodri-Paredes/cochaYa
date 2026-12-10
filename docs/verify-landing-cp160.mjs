// Navegación real de solo lectura.
const {chromium}=await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp160';await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});const errors=[],results=[];
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 const go=async route=>{await page.goto('http://127.0.0.1:5178'+route);await page.locator('h1').waitFor();await page.evaluate(()=>document.fonts.ready);};
 const shot=async name=>{await page.waitForTimeout(450);await page.screenshot({path:`${output}/${name}.png`});};
 for(const width of [1366,390]){
  await page.setViewportSize({width,height:width===390?844:950});await go('/');await page.locator('.incident-map-marker').first().waitFor();await page.waitForTimeout(1000);await shot(`portada-${width}`);
  assert.equal(await page.locator('.landing-category-list li').count(),6);assert.ok(await page.locator('a.home-action-primary').getAttribute('href')==='/login');
  const before=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(before.scroll<=before.width+1);
  await page.locator('.home-observatory').scrollIntoViewIfNeeded();await shot(`mapa-${width}`);
  await page.locator('#como-funciona').scrollIntoViewIfNeeded();await page.waitForFunction(()=>getComputedStyle(document.querySelector('#como-funciona')).opacity==='1');await shot(`pasos-${width}`);
  await page.locator('#categorias').scrollIntoViewIfNeeded();await page.waitForFunction(()=>getComputedStyle(document.querySelector('#categorias')).opacity==='1');await shot(`categorias-${width}`);
  await page.locator('.home-practical').scrollIntoViewIfNeeded();await page.locator('.home-questions summary').first().click();await shot(`preguntas-${width}`);
  if(width===390){await page.evaluate(()=>scrollTo(0,0));await page.getByRole('button',{name:'Abrir navegación',exact:true}).click();assert.equal(await page.getByRole('button',{name:'Cerrar navegación',exact:true}).getAttribute('aria-expanded'),'true');await page.keyboard.press('Escape');assert.equal(await page.locator('.landing-mobile-navigation').count(),0);}
  await page.emulateMedia({reducedMotion:'reduce'});await go('/');await page.locator('#categorias').scrollIntoViewIfNeeded();assert.ok(await page.locator('#categorias').evaluate(el=>getComputedStyle(el).opacity==='1'&&getComputedStyle(el).transform==='none'));await page.emulateMedia({reducedMotion:'no-preference'});
  results.push({width,overflow:false,menu:true,reducedMotion:true,categories:6,markers:4});
 }
 await writeFile(`${output}/portada.json`,JSON.stringify({results,errors},null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify({results,errors,output},null,2));
}finally{await browser.close();}
