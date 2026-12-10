import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const web='http://127.0.0.1:5178',out='docs/evidencias/2026-10-16/public-map';await mkdir(out,{recursive:true});
const ws=new WebSocket('ws://127.0.0.1:9224/session');let seq=0;const pending=new Map();
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});
const bidi=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;const timer=setTimeout(()=>fail(Error('Timeout '+method)),20000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?fail(Error(m.message)):ok(m.result);});ws.send(JSON.stringify({id,method,params}));});
try{
 await bidi('session.new',{capabilities:{}});const {context}=await bidi('browsingContext.create',{type:'tab'});
 const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const inspect=async()=>JSON.parse(await evaluate(`JSON.stringify({title:document.title,markers:document.querySelectorAll('#mapa .leaflet-overlay-pane .leaflet-interactive').length,map:!!document.querySelector('#mapa .leaflet-container'),brand:document.body.innerText.includes('cochaYa!'),forbiddenWord:document.body.innerText.toLowerCase().includes('trazabilidad'),zoomOutDisabled:!!document.querySelector('#mapa .leaflet-control-zoom-out.leaflet-disabled'),width:document.documentElement.scrollWidth})`));
 for(const width of [1366,390]){
  await bidi('browsingContext.setViewport',{context,viewport:{width,height:900},devicePixelRatio:1});
  await bidi('browsingContext.navigate',{context,url:web+'/',wait:'complete'});
  let state;for(let i=0;i<60;i++){state=await inspect();if(state.markers>=4)break;await new Promise(r=>setTimeout(r,250));}
  assert.ok(state.map&&state.markers>=4&&state.brand&&!state.forbiddenWord&&state.zoomOutDisabled,JSON.stringify(state));
  assert.ok(state.width<=width,JSON.stringify(state));
  const shot=await bidi('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});
  await writeFile(`${out}/UI-cochaYa-mapa-leaflet-${width}.png`,Buffer.from(shot.data,'base64'));
  console.log('PASS landing '+width+'px: '+JSON.stringify(state));
 }
}finally{await bidi('session.end');ws.close();}
