import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const api=process.env.EVIDENCE_API_URL||'http://127.0.0.1:5002/api';
const web=process.env.EVIDENCE_WEB_URL||'http://127.0.0.1:5176';
assert.ok(/^http:\/\/(127\.0\.0\.1|localhost):/.test(api),'Solo API local de prueba');
const request=async(path,token,body,method=body?'POST':'GET')=>{const r=await fetch(api+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});const data=await r.json();assert.ok(r.ok,`${path}: ${r.status} ${data.message}`);return data;};
const login=email=>request('/auth/login',null,{email,password:'password123'});
const citizen=await login('maria.garcia@email.com'),admin=await login('admin@cochacity.bo'),technician=await login('carlos.mendoza@cochacity.gov');
const targets=await(await fetch('http://127.0.0.1:9223/json/list')).json();const target=targets.find(i=>i.type==='page');assert.ok(target);
const ws=new WebSocket(target.webSocketDebuggerUrl);let seq=0;const pending=new Map(),consoleErrors=[];
ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}if(m.method==='Runtime.exceptionThrown')consoleErrors.push(m.params.exceptionDetails.text);};
await new Promise(r=>ws.addEventListener('open',r));
const cdp=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>reject(new Error(`Timeout ${method}`)),15000);pending.set(id,m=>{clearTimeout(timer);if(m.error)reject(new Error(m.error.message));else resolve(m.result);});ws.send(JSON.stringify({id,method,params}));});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const evaluate=async(expression)=>{const result=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(result.exceptionDetails)throw new Error(JSON.stringify(result.exceptionDetails));return result.result.value;};
await cdp('Runtime.enable');await cdp('Network.enable');const browserVersion=await cdp('Browser.getVersion');
const until=async(expression)=>{for(let n=0;n<100;n++){try{if(await evaluate(expression))return;}catch{}await wait(300);}throw new Error('No apareció: '+expression);};
const output=process.env.EVIDENCE_OUTPUT||'docs/evidencias';await mkdir(output,{recursive:true});const log=[];
const shot=async name=>{await wait(700);const text=await evaluate('document.body.innerText');const metrics=await cdp('Page.getLayoutMetrics');const height=Math.min(metrics.cssContentSize.height,6000);const result=await cdp('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:1366,height,scale:1}});await writeFile(`${output}/${name}.png`,Buffer.from(result.data,'base64'));log.push({name,text,at:new Date().toISOString()});console.log(`CAPTURA ${name}`);};
const go=async(route,user)=>{await cdp('Page.navigate',{url:web+'/login'});await until("Boolean(document.querySelector('#password'))");await evaluate(`localStorage.clear();${user?`localStorage.setItem('cochacity_token',${JSON.stringify(user.token)});localStorage.setItem('cochacity_user',${JSON.stringify(JSON.stringify(user))});`:''}location.href=${JSON.stringify(web+route)}`);await until(`location.pathname===${JSON.stringify(route)} && document.body.innerText.length>40`);await wait(1500);};
const click=async text=>{const found=await evaluate(`(()=>{const el=[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(text)}));if(!el||el.disabled)return false;el.click();return true;})()`);assert.ok(found,`Botón no disponible: ${text}`);await wait(600);};
const fill=async(selector,value)=>{await evaluate(`(()=>{const el=document.querySelector(${JSON.stringify(selector)});if(!el)throw Error('Campo ausente');const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}));})()`);await wait(200);};
await cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});
try{
 await go('/');assert.match(await evaluate('document.body.innerText'),/La ciudad que/);await shot('UI-landing-restaurada');
 await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp('Page.navigate',{url:web+'/'});await wait(1800);assert.ok(await evaluate('document.documentElement.scrollWidth<=window.innerWidth+1'),'Desborde móvil');const mobile=await cdp('Page.captureScreenshot',{format:'png'});await writeFile(output+'/UI-landing-responsive.png',Buffer.from(mobile.data,'base64'));await cdp('Emulation.setDeviceMetricsOverride',{width:1366,height:900,deviceScaleFactor:1,mobile:false});
 await go('/analytics',admin);await until("document.body.innerText.includes('Concentración geográfica')");await shot('CP-30-indicadores-mapa-calor');await fill('input[type=date]','2099-01-01');await until("document.body.innerText.includes('No hay reportes en este período')");await shot('CP-30-periodo-vacio');
 await go('/notifications',citizen);await until("document.body.innerText.includes('Marcar como leído')");await shot('CP-31-avisos-persistidos');await click('Marcar como leído');await shot('CP-31-aviso-leido');await go('/profile',citizen);await until("document.body.innerText.includes('Guardar cambios')");await shot('CP-32-perfil');
 await go('/admin',admin);await until("document.body.innerText.includes('Detalle seleccionado')");await fill('input[placeholder="Explica asignación, prioridad o cierre"]','Prueba visual de rechazo motivado');
 const pending=(await request('/incidents?view=summary',admin.token)).find(i=>i.status==='pending');if(pending){await click(pending.title);await wait(800);await fill('input[placeholder="Explica asignación, prioridad o cierre"]','Prueba visual: reporte sintético fuera de competencia');await click('Rechazar con motivo');await until("document.body.innerText.includes('Cambios guardados correctamente')");await shot('CP-20-rechazo-motivado');}
 assert.equal(consoleErrors.length,0,consoleErrors.join('\n'));await writeFile(output+'/cierre-visual.json',JSON.stringify({browserVersion,at:new Date().toISOString(),consoleErrors,screens:log},null,2));console.log('NUEVAS PANTALLAS VERIFICADAS');
}finally{ws.close();}
