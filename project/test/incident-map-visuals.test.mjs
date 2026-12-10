import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {categoryVisuals,statusVisuals,getCategoryVisual,getStatusVisual,markerHtml} from '../src/lib/incidentMapVisuals.ts';
const categories=Object.keys(categoryVisuals),statuses=Object.keys(statusVisuals);
assert.equal(new Set(categories.map(key=>getCategoryVisual(key).color)).size,6);
assert.equal(new Set(categories.map(key=>getCategoryVisual(key).icon)).size,6);
for(const category of categories){
 for(const status of statuses){
  const html=markerHtml(category,status);
  assert.ok(html.includes(`--category-color:${getCategoryVisual(category).color}`),'Cambiar de estado conserva el color de categoría');
  assert.equal((html.match(/<svg /g)||[]).length,2,'Categoría y estado tienen símbolos independientes');
 }
}
assert.equal(getCategoryVisual('water','Water').name,'Agua');
assert.equal(getCategoryVisual('water','Suministro de agua').name,'Suministro de agua');
assert.deepEqual(getCategoryVisual('alcantarillado'),getCategoryVisual('alcantarillado'));
for(const code of ['__proto__','constructor','toString','<img src=x onerror=alert(1)>']){
 assert.equal(typeof getCategoryVisual(code).color,'string');
 assert.equal(getStatusVisual(code).label,'Estado sin identificar');
 assert.ok(!markerHtml(code,code).includes(code),'El HTML del marcador no interpola valores del servidor');
}
assert.match(getStatusVisual('resolved').description,/Falta la validación/);
assert.notEqual(getStatusVisual('resolved').label,getStatusVisual('closed').label);
assert.notEqual(getStatusVisual('rejected').icon,getStatusVisual('closed').icon);
const root=new URL('../../',import.meta.url);
assert.equal(await readFile(new URL('project/src/lib/incidentMapVisuals.ts',root),'utf8'),await readFile(new URL('mobile/incidentMapVisuals.ts',root),'utf8'),'Web y Expo conservan las mismas identidades');
console.log('PASS: seis categorías, seis estados, nombres, categoría estable, fallback, HTML seguro y coherencia web/Expo.');
const {buildIncidentMapHtml}=await import('../../mobile/incidentMapHtml.ts');
const unsafe='</script><img src=x onerror=alert(1)>';
const html=buildIncidentMapHtml([{id:unsafe,title:unsafe,category:unsafe,categoryName:unsafe,status:unsafe,latitude:-17.39,longitude:-66.16},{id:'outside',title:'outside',category:'water',status:'pending',latitude:0,longitude:0}]);
assert.ok(!html.includes(unsafe),'El HTML del WebView escapa los cierres de script');
assert.ok(!html.includes('"id":"outside"'),'El mapa nativo respeta los límites de cobertura');
assert.ok(html.includes('title.textContent=item.title'),'Los títulos del WebView se insertan como texto');
console.log('PASS: WebView sin inyección de HTML y ubicaciones fuera de cobertura descartadas.');
const visuals=await import('../src/lib/incidentMapVisuals.ts');
const nativeVisuals=await import('../../mobile/incidentMapVisuals.ts');
const {createRequire}=await import('node:module');const require=createRequire(import.meta.url);
const serverVisuals=require('../../backend/lib/categoryVisuals.cjs');
assert.deepEqual(visuals.categoryIconOptions.map(o=>o.id),serverVisuals.ICONS,'Clientes y API aceptan la misma biblioteca');
assert.deepEqual(visuals.categoryColorOptions.map(o=>o.value),serverVisuals.COLORS,'Clientes y API aceptan la misma paleta');
const identity=[{code:'custom_sign',name:'Señalización',icon:'sign',color:'#7957a1',active:true}];
let notified=0;const unsubscribe=visuals.subscribeCategoryVisuals(()=>notified++);
visuals.configureCategoryVisuals(identity);nativeVisuals.configureCategoryVisuals(identity);
assert.equal(visuals.getCategoryVisual('custom_sign').icon,'sign');assert.equal(visuals.getCategoryVisual('custom_sign').color,'#7957a1');assert.equal(notified,1);
visuals.configureCategoryVisuals(identity);assert.equal(notified,1,'El mismo catálogo no fuerza nuevos renders');
assert.equal(visuals.markerHtml('custom_sign','pending'),nativeVisuals.markerHtml('custom_sign','pending'));
assert.match(buildIncidentMapHtml([{id:'sample',title:'Señal',category:'custom_sign',status:'pending',latitude:-17.39,longitude:-66.16}]),/7957a1/);
visuals.configureCategoryVisuals([{code:'custom_sign',name:'Señalización',icon:'<script>',color:'url(javascript:alert(1))'}]);
assert.equal(visuals.getCategoryVisual('custom_sign').icon,'pin');assert.ok(!visuals.markerHtml('custom_sign','pending').includes('javascript'));
unsubscribe();visuals.configureCategoryVisuals([]);nativeVisuals.configureCategoryVisuals([]);
console.log('PASS: selección persistida, notificación de cambios, biblioteca/paleta compartidas con API y mapa Expo.');
