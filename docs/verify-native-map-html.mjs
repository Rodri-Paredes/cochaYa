const {chromium} = await import(process.env.COCHAYA_PLAYWRIGHT_MODULE || 'playwright');
import {buildIncidentMapHtml} from '../mobile/incidentMapHtml.ts';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../',import.meta.url));
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-10-cp158';await mkdir(output,{recursive:true});
const cats=['water','street_lights','green_areas','garbage','potholes','infrastructure'];
const states=['pending','in_progress','resolved','closed','rejected','duplicate'];
const items=cats.map((category,i)=>({id:'fixture-'+i,title:i===0?'<img src=x onerror="window.injected=true">':'Prueba de categoría '+i,category,status:states[i],latitude:-17.38-i*.003,longitude:-66.16+i*.002}));
const html=buildIncidentMapHtml(items);const errors=[];
const browser=await chromium.launch({executablePath:process.env.COCHAYA_CHROME_PATH || '/opt/google/chrome/chrome',headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',route=>route.fulfill({contentType:'application/javascript',path:root+'/project/node_modules/leaflet/dist/leaflet.js'}));
 await page.route('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',route=>route.fulfill({contentType:'text/css',path:root+'/project/node_modules/leaflet/dist/leaflet.css'}));
 for(const width of [390,1366]){
  await page.setViewportSize({width,height:400});await page.setContent(html);await page.locator('.incident-map-marker').first().waitFor();
  await page.evaluate(()=>{window.messages=[];window.ReactNativeWebView={postMessage:value=>window.messages.push(JSON.parse(value))};});
  assert.equal(await page.locator('.incident-map-marker').count(),6);
  assert.ok(await page.locator('.incident-map-marker').evaluateAll(els=>els.every(el=>el.getAttribute('aria-label')&&el.querySelectorAll('svg').length===2)));
  await page.locator('.incident-map-marker').first().click();await page.locator('.leaflet-popup').waitFor();
  assert.equal(await page.locator('.leaflet-popup img').count(),0);assert.match(await page.locator('.leaflet-popup').innerText(),/Recibido/);
  assert.deepEqual(await page.evaluate(()=>window.messages),[{id:'fixture-0'}]);assert.ok(!await page.evaluate(()=>window.injected));
  await page.screenshot({path:`${output}/native-html-${width}.png`});
 }
 assert.deepEqual(errors,[]);await writeFile(`${output}/native-html.json`,JSON.stringify({fixture:true,widths:[390,1366],categories:6,states:6,bridge:true,textSafe:true,errors},null,2));console.log('PASS HTML WebView: 6 categorías/estados, 390/1366 px, selección, etiquetas y texto seguro. No es prueba física de Expo.');
}finally{await browser.close();}
