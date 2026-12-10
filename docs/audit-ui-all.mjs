// Auditoría visual de solo lectura sobre la demo local; no modifica incidencias.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const profile=await mkdtemp(join(tmpdir(),'cochaya-ui-audit-'));
const browser=spawn('firefox',['--headless','--no-remote','--profile',profile,'--remote-debugging-port','9256'],{stdio:'ignore'});
const output=process.env.COCHAYA_EVIDENCE_DIR || 'docs/evidencias/2026-12-02-cp156';
const web='http://127.0.0.1:5178';
const api='http://127.0.0.1:5004/api';
await mkdir(output,{recursive:true});
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let ws;
try {
  for(let attempt=0;attempt<100;attempt++){
    try { ws=new WebSocket('ws://127.0.0.1:9256/session');await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});break; }
    catch {await pause(100);}
  }
  if(ws?.readyState!==1)throw Error('Firefox no inició');
  let sequence=0;
  const pending=new Map(),errors=[];
  ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.id&&pending.has(message.id)){pending.get(message.id)(message);pending.delete(message.id);}if(message.method==='log.entryAdded'&&message.params.type==='javascript'&&message.params.level==='error')errors.push(message.params.text);};
  const bidi=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;const timer=setTimeout(()=>reject(Error(`${method} agotó el tiempo`)),20000);pending.set(id,message=>{clearTimeout(timer);message.type==='error'?reject(Error(message.message)):resolve(message.result);});ws.send(JSON.stringify({id,method,params}));});
  await bidi('session.new',{capabilities:{}});
  const {context}=await bidi('browsingContext.create',{type:'tab'});
  await bidi('session.subscribe',{events:['log.entryAdded']});
  const decode=value=>value.type==='object'?Object.fromEntries(value.value.map(([key,item])=>[key,decode(item)])):value.type==='array'?value.value.map(decode):value.value;
  const evaluate=async expression=>{const result=await bidi('script.evaluate',{expression,target:{context},awaitPromise:true});if(result.type==='exception')throw Error(result.exceptionDetails.text);return decode(result.result);};
  const navigate=route=>bidi('browsingContext.navigate',{context,url:web+route,wait:'complete'});
  const session=async email=>{const response=await fetch(api+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:'password123'})});if(!response.ok)throw Error(`Acceso de demostración: ${response.status}`);const user=await response.json();await navigate('/login');await pause(500);await evaluate(`localStorage.setItem('cochacity_user',${JSON.stringify(JSON.stringify(user))});localStorage.setItem('cochacity_token',${JSON.stringify(user.token)});`);};
  const routes=[
    {group:'publico',pages:['/','/mapa','/login','/register']},
    {group:'ciudadano',email:'maria.garcia@email.com',pages:['/dashboard','/report','/my-reports','/notifications','/profile']},
    {group:'tecnico',email:'carlos.mendoza@cochacity.gov',pages:['/technician','/notifications','/profile']},
    {group:'admin',email:'admin@cochacity.bo',pages:['/admin','/catalogs/users','/catalogs/categories','/catalogs/teams','/analytics','/activity-report','/notifications','/profile']},
  ];
  const results=[];
  for(const width of process.env.COCHAYA_AUDIT_WIDTH?[Number(process.env.COCHAYA_AUDIT_WIDTH)]:[1366,390]){
    await bidi('browsingContext.setViewport',{context,viewport:{width,height:width===390?844:900},devicePixelRatio:1});
    for(const group of routes.filter(item=>!process.env.COCHAYA_AUDIT_GROUP||item.group===process.env.COCHAYA_AUDIT_GROUP)){
      if(group.email)await session(group.email);
      else {await navigate('/login');await pause(500);await evaluate(`localStorage.clear()`);}
      for(const route of group.pages){
        const before=errors.length;
        await navigate(route);
        for(let attempt=0;attempt<80;attempt++){
          if(await evaluate(`!!document.querySelector('h1')?.textContent?.trim()`))break;
          await pause(100);
        }
        await pause(route==='/mapa'||route==='/report'||route==='/analytics'?1400:650);
        const info=await evaluate(`(()=>{const body=document.body,root=document.documentElement;const bad=[...document.querySelectorAll('body *')].filter(el=>{const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.width>1&&r.left<-2&&s.position!=='absolute'&&s.position!=='fixed'&&s.overflowX!=='hidden'}).slice(0,5).map(el=>el.tagName.toLowerCase()+'.'+String(el.className).slice(0,60));return {url:location.pathname,title:document.title,h1:document.querySelector('h1')?.textContent||'',text:body.innerText.slice(0,180),viewport:innerWidth,scrollWidth:root.scrollWidth,bodyWidth:body.scrollWidth,leftOverflow:bad,buttons:[...document.querySelectorAll('button')].filter(el=>!el.textContent.trim()&&!el.getAttribute('aria-label')&&!el.getAttribute('title')).slice(0,8).map(el=>el.outerHTML.slice(0,140))}})()`);
        const slug=route==='/'?'inicio':route.replace(/^\//,'').replaceAll('/','-');
        const shot=await bidi('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});
        await writeFile(join(output,`${width}-${group.group}-${slug}.png`),Buffer.from(shot.data,'base64'));
        assert.ok(info.scrollWidth<=width+1,`${route} desborda a ${width} px (${info.scrollWidth})`);
        assert.equal(info.url,route,`${route} cambió de ruta inesperadamente`);
        if(group.group==='admin'&&route==='/admin'&&width===390){
          assert.ok(await evaluate(`(()=>{const backup=document.querySelector('details:has(#backup-status-title)');const list=[...document.querySelectorAll('h2')].find(el=>el.textContent==='Incidencias');return backup&&!backup.open&&list&&list.getBoundingClientRect().top<900})()`),'La lista administrativa debe aparecer en la primera pantalla móvil');
          await evaluate(`document.querySelector('#backup-status-title').click()`);
          assert.ok(await evaluate(`document.querySelector('details:has(#backup-status-title)').open`),'El estado de respaldo debe poder abrirse');
          await evaluate(`document.querySelector('#backup-status-title').click()`);
          await evaluate(`document.querySelector('[aria-label="Resultados de incidencias"] button').click()`);
          let selectedView;
          for(let attempt=0;attempt<50;attempt++){
            selectedView=await evaluate(`(()=>{const caseColumn=document.querySelector('.admin-case-column'),r=caseColumn?.getBoundingClientRect();return {top:r?.top,scrollY,heading:caseColumn?.querySelector('h2')?.textContent,loading:!!caseColumn?.querySelector('[role=status]')}})()`);
            if(selectedView.top>=50&&selectedView.top<180&&selectedView.heading)break;
            await pause(100);
          }
          assert.ok(selectedView.top>=50&&selectedView.top<180&&!!selectedView.heading,`Al elegir una incidencia se debe mostrar su gestión en móvil: ${JSON.stringify(selectedView)}`);
          const caseShot=await bidi('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});
          await writeFile(join(output,'390-admin-caso-seleccionado.png'),Buffer.from(caseShot.data,'base64'));
        }
        if(group.group==='tecnico'&&route==='/technician'&&width===390){
          const actionLayout=await evaluate(`[...document.querySelectorAll('.tech-heading-actions .tech-button')].map(button=>({text:button.textContent.trim(),fontSize:getComputedStyle(button).fontSize,width:button.getBoundingClientRect().width}))`);
          assert.ok(actionLayout.length===2&&actionLayout.every(button=>parseFloat(button.fontSize)>=12&&button.width>120),`Las acciones técnicas móviles deben conservar texto visible: ${JSON.stringify(actionLayout)}`);
          assert.equal(await evaluate(`document.querySelectorAll('.tech-filter strong').length`),0,'Los filtros técnicos sin seleccionar no deben aparentar métricas vacías');
        }
        if(group.group==='ciudadano'&&route==='/report'){
          assert.ok(await evaluate(`document.querySelector('h1')?.textContent==='Registrar incidencia' && !document.body.innerText.includes('Mantenimiento de áreas públicas')`),'El formulario debe usar vocabulario y pistas de categoría específicas');
        }
        results.push({width,group:group.group,route,...info,errors:errors.slice(before)});
        console.log(width,group.group,route,info.scrollWidth>width?'OVERFLOW '+info.scrollWidth:'OK',info.h1.slice(0,38),errors.length>before?'JS ERROR':'');
      }
      if(width===390&&group.email){
        await navigate(group.pages[0]);await pause(400);
        await evaluate(`document.querySelector('.app-mobile-header button').click()`);
        assert.ok(await evaluate(`(()=>{const side=document.querySelector('.app-sidebar');const active=side.querySelector('nav a[aria-current=page]');side.scrollTop=side.scrollHeight;return side.classList.contains('is-open')&&active&&document.querySelector('.app-mobile-header button').getAttribute('aria-expanded')==='true'&&side.getBoundingClientRect().bottom<=innerHeight})()`),`El menú móvil de ${group.group} no abre o no señala la ruta activa`);
        const menu=await bidi('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/png'}});
        await writeFile(join(output,`390-${group.group}-menu.png`),Buffer.from(menu.data,'base64'));
        await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`);
        assert.ok(await evaluate(`!document.querySelector('.app-sidebar').classList.contains('is-open')`),`Escape no cierra el menú de ${group.group}`);
      }
    }
  }
  await writeFile(join(output,'auditoria.json'),JSON.stringify({at:new Date().toISOString(),environment:'Firefox real, web/API/Mongo de demostración locales, navegación de solo lectura',results,consoleErrors:errors},null,2));
  await bidi('session.end');
} finally {ws?.close();browser.kill('SIGTERM');await rm(profile,{recursive:true,force:true});}
