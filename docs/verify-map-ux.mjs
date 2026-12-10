const {chromium} = await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp158';await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage();const errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
const goto=async path=>{await page.goto('http://127.0.0.1:5178'+path);};
const shot=async name=>{await page.waitForTimeout(450);return page.screenshot({path:`${output}/${name}.png`,fullPage:false});};
const viewport=async label=>{const r=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,markers:document.querySelectorAll('.incident-map-marker').length}));assert.ok(r.scroll<=r.width+1,label+' desborda');results.push({label,...r});};
const session=async email=>{const response=await page.request.post('http://127.0.0.1:5004/api/auth/login',{data:{email,password:'password123'}});assert.equal(response.status(),200);const user=await response.json();await goto('/login');await page.evaluate(user=>{localStorage.setItem('cochacity_user',JSON.stringify(user));localStorage.setItem('cochacity_token',user.token);},user);};
try{
 for(const width of [1366,390]){
  await page.setViewportSize({width,height:width===390?844:950});await goto('/');await page.locator('.landing-map').scrollIntoViewIfNeeded();await page.locator('.incident-map-marker').first().waitFor();await viewport(`portada-${width}`);await shot(`portada-${width}`);await goto('/mapa');await page.locator('.explorer-result').first().waitFor();await page.locator('.incident-map-marker').first().waitFor();
  const count=await page.locator('.explorer-result').count();assert.equal(await page.locator('.incident-map-marker').count(),count);
  assert.ok(!(await page.locator('.incident-map-legend').innerText()).match(/green_areas|street_lights|potholes|Water/),'La leyenda debe usar nombres en español');
  assert.ok(await page.locator('.incident-map-marker').evaluateAll(elements=>elements.every(el=>el.tabIndex===0 && el.getAttribute('aria-label')?.includes('.') && el.querySelectorAll('svg').length===2)));
  await page.waitForTimeout(1600);await viewport(`publico-${width}`);await shot(`publico-${width}`);
  await page.locator('.explorer-result').first().click();await page.locator('.explorer-selected-detail').waitFor();assert.equal(await page.locator('.incident-map-marker.is-selected').count(),1);await page.waitForTimeout(900);await shot(`seleccion-${width}`);if(width>680)assert.ok(await page.locator('.explorer-map-panel .incident-map-legend').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('.explorer-workspace').getBoundingClientRect().bottom+1),'La leyenda queda cortada al seleccionar un reporte');
  // Markers also support keyboard activation.
  await page.locator('.incident-map-marker').last().focus();await page.keyboard.press('Enter');await page.locator('.leaflet-popup').waitFor();await page.locator('.leaflet-popup-close-button').click();
  const category=page.getByRole('combobox',{name:'Filtrar por categoría'});await category.selectOption({index:1});await page.waitForTimeout(100);
  const name=await category.inputValue();assert.ok(await page.locator('.explorer-result').count()<count);assert.ok(await page.locator('.explorer-result-copy>span:first-of-type').evaluateAll((els,name)=>els.every(el=>el.textContent===name),name));
  const status=page.getByRole('combobox',{name:'Filtrar por estado'});const states=await status.locator('option').evaluateAll(els=>els.map(el=>el.value).filter(Boolean));
  for(const value of states){await status.selectOption(value);await page.waitForTimeout(80);assert.equal(await page.locator('.explorer-result').count(),await page.locator('.incident-map-marker').count());}
  await page.locator('.explorer-clear').click();await page.waitForFunction(count=>document.querySelectorAll('.explorer-result').length===count,count);
  await page.getByRole('textbox',{name:'Buscar por título o categoría'}).fill('zzzzsincoincidencias');await page.locator('.explorer-empty').waitFor();assert.equal(await page.locator('.incident-map-marker').count(),0);
  await page.locator('.explorer-clear').click();await page.waitForFunction(count=>document.querySelectorAll('.explorer-result').length===count,count);await viewport(`publico-restaurado-${width}`);
  await session('maria.garcia@email.com');await goto('/my-reports');await page.locator('.reports-list-item').first().waitFor();await page.getByRole('button',{name:'Ver mapa',exact:true}).click();await page.locator('[role=dialog] .incident-map-marker').first().waitFor();await viewport(`ciudadano-${width}`);await shot(`ciudadano-${width}`);
  await page.waitForTimeout(1500);await shot(`ciudadano-${width}`);
  const dialog=await page.locator('[role=dialog]').evaluate(el=>({height:el.getBoundingClientRect().height,top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom,viewport:innerHeight}));assert.ok(dialog.top>=0&&dialog.bottom<=dialog.viewport+1,`Dialog recortado: ${JSON.stringify(dialog)}`);
  await page.keyboard.press('Escape');
  await session('carlos.mendoza@cochacity.gov');await goto('/technician');await page.locator('.tech-location-strip button').waitFor();await page.locator('.tech-location-strip button').click();await page.locator('[role=dialog] .incident-map-marker').waitFor();assert.equal(await page.locator('[role=dialog] .incident-map-marker').count(),1);await viewport(`tecnico-${width}`);await shot(`tecnico-${width}`);await page.keyboard.press('Escape');
  await session('admin@cochacity.bo');await goto('/admin');await page.waitForFunction(()=>[...document.querySelectorAll('details')].some(el=>el.querySelector('.leaflet-container')));
  await page.evaluate(()=>{const el=[...document.querySelectorAll('details')].find(el=>el.querySelector('.leaflet-container'));el.open=true;});await page.locator('.incident-map-marker').first().waitFor();await page.locator('.leaflet-container').scrollIntoViewIfNeeded();await viewport(`admin-${width}`);await shot(`admin-${width}`);
  await goto('/login');await page.evaluate(()=>localStorage.clear());
 }
 assert.deepEqual(errors,[]);await writeFile(`${output}/resultados.json`,JSON.stringify({results,errors},null,2));console.log(JSON.stringify({checks:results.length,results,errors,output},null,2));
}finally{await browser.close();}
