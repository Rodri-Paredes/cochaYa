import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const api=process.env.EVIDENCE_API_URL||'http://127.0.0.1:5004/api',web=process.env.EVIDENCE_WEB_URL||'http://127.0.0.1:5178',output=process.env.EVIDENCE_OUTPUT||'docs/evidencias/2026-10-08';
assert.ok(/^http:\/\/127\.0\.0\.1:\d+\/api$/.test(api)&&/^http:\/\/127\.0\.0\.1:\d+$/.test(web));await mkdir(output,{recursive:true});
const login=await fetch(api+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'admin@cochacity.bo',password:'password123'})});assert.equal(login.status,200);const user=await login.json();
const ws=new WebSocket('ws://127.0.0.1:9224/session');let seq=0;const pending=new Map();ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});
const bidi=(method,params={})=>new Promise((ok,fail)=>{const id=++seq;const timer=setTimeout(()=>fail(Error('Timeout '+method)),20000);pending.set(id,m=>{clearTimeout(timer);m.type==='error'?fail(Error(m.message)):ok(m.result);});ws.send(JSON.stringify({id,method,params}));});
try{
 await bidi('session.new',{capabilities:{}});const {context}=await bidi('browsingContext.create',{type:'tab'});
 const evaluate=async expression=>{const r=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(r.type==='exception')throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const navigate=url=>bidi('browsingContext.navigate',{context,url,wait:'complete'});
 await bidi('browsingContext.setViewport',{context,viewport:{width:1366,height:900},devicePixelRatio:1});await navigate(web+'/login');await evaluate(`localStorage.setItem('cochacity_token',${JSON.stringify(user.token)});localStorage.setItem('cochacity_user',${JSON.stringify(JSON.stringify(user))});`);await navigate(web+'/analytics');
 for(let n=0;n<60;n++){if(await evaluate("document.body.innerText.includes('Concentración geográfica') && document.querySelector('.leaflet-container')!==null"))break;await new Promise(r=>setTimeout(r,250));}
 const layout=await evaluate(`(()=>{const element=document.querySelector('.leaflet-container');const map=element.getBoundingClientRect();const card=element.parentElement.parentElement.getBoundingClientRect();const next=element.parentElement.parentElement.parentElement.nextElementSibling.getBoundingClientRect();return JSON.stringify({mapBottom:map.bottom,cardBottom:card.bottom,nextTop:next.top});})()`);const boxes=JSON.parse(layout);assert.ok(boxes.mapBottom<=boxes.cardBottom+1,JSON.stringify(boxes));assert.ok(boxes.nextTop>=boxes.cardBottom-1,JSON.stringify(boxes));
 let shot=await bidi('browsingContext.captureScreenshot',{context,origin:'document',format:{type:'image/png'}});await writeFile(output+'/CP-30-mapa-corregido-firefox.png',Buffer.from(shot.data,'base64'));
 await bidi('browsingContext.setViewport',{context,viewport:{width:390,height:844},devicePixelRatio:1});await navigate(web+'/');await new Promise(r=>setTimeout(r,700));const width=Number(await evaluate('document.documentElement.scrollWidth'));assert.ok(width<=390,'Desborde: '+width);shot=await bidi('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});await writeFile(output+'/UI-landing-responsive-corregida-firefox.png',Buffer.from(shot.data,'base64'));
 console.log('PASS Firefox: mapa contenido en la tarjeta, tabla debajo y landing móvil sin desborde.',boxes);
}finally{await bidi('session.end');ws.close();}
