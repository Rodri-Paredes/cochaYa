const Incident=require('../models/Incident'),Notice=require('../models/Notification'),Device=require('../models/PushDevice'),Delivery=require('../models/PushDelivery'),User=require('../models/User');
const labels={pending:'Recibido',in_progress:'En proceso',resolved:'Finalizado por técnico',closed:'Cierre validado',rejected:'Rechazado',duplicate:'Duplicado'};
const RECEIPT_MAX_AGE_MS=23*60*60*1000;
const RECEIPT_RETRY_INTERVAL_MS=15*60*1000;
function receiptRetryDelayMs(attempt){const retry=Math.max(1,Math.floor(Number(attempt)||1));return Math.min(3600000,30000*2**Math.min(retry-1,7));}
function receiptExpired(job,now=Date.now()){const created=job.ticketAt||job.createdAt;const timestamp=created instanceof Date?created.getTime():Date.parse(created);return Number.isFinite(timestamp)&&now-timestamp>=RECEIPT_MAX_AGE_MS;}
function failExpiredReceipt(job,now=Date.now()){job.state='failed';job.receiptError='Recibo no disponible';job.nextAttempt=new Date(now+RECEIPT_RETRY_INTERVAL_MS);return job;}
function scheduleReceiptRetry(job,error,now=Date.now()){
 const previous=Number.isInteger(job.receiptAttempts)&&job.receiptAttempts>0?job.receiptAttempts:0;
 job.receiptAttempts=previous+1;job.receiptError=String(error?.message||error||'No se pudo consultar el recibo').slice(0,120);
 job.nextAttempt=new Date(now+receiptRetryDelayMs(job.receiptAttempts));return job;
}
// The incident history is the durable outbox. A crash before clearing this flag is safe to replay.
async function syncIncident(id){
 const i=await Incident.findById(id).select('title reportedBy history __v');if(!i)return;
 for(const h of i.history){
  const recipients=new Set([String(i.reportedBy)]);
  if(h.event==='assignment'){if(h.assignee)recipients.add(String(h.assignee));for(const m of h.teamMembers||[])recipients.add(String(m));}
  for(const user of recipients){
   const n=await Notice.findOneAndUpdate({user,event:h._id},{$setOnInsert:{incident:i._id,title:i.title,body:h.note||labels[h.status],status:h.status,createdAt:h.changedAt}},{upsert:true,new:true});
   // Devices registered later do not receive a backlog of old push messages.
   const devices=await Device.find({user,active:true,createdAt:{$lte:h.changedAt}});
   for(const d of devices)await Delivery.updateOne({notification:n._id,device:d._id},{$setOnInsert:{state:'pending',nextAttempt:new Date()}},{upsert:true});
  }
 }
 await Incident.updateOne({_id:i._id,__v:i.__v},{$set:{notificationsPending:false}});
}
async function reconcile(){for(const i of await Incident.find({notificationsPending:true}).select('_id').limit(100))await syncIncident(i._id);}
async function transport(path,body){
 const r=await fetch('https://exp.host/--/api/v2/push/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(process.env.EXPO_ACCESS_TOKEN?{Authorization:'Bearer '+process.env.EXPO_ACCESS_TOKEN}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('HTTP '+r.status);return r.json();
}
async function deliver(send=transport){
 const job=await Delivery.findOneAndUpdate({state:{$in:['pending','retry','sending']},nextAttempt:{$lte:new Date()}},{$set:{state:'sending',nextAttempt:new Date(Date.now()+120000)},$inc:{attempts:1}},{new:true,sort:{nextAttempt:1}});if(!job)return false;
 const [device,notice]=await Promise.all([Device.findById(job.device),Notice.findById(job.notification)]);
 if(!device?.active||!notice||!await User.exists({_id:device.user,active:true})||String(device.user)!==String(notice.user)){job.state='cancelled';await job.save();return true;}
 try{
  const result=await send('send',{to:device.token,title:'cochaYa!',body:'Tienes una actualización de tu incidencia',data:{notificationId:String(notice._id),incidentId:String(notice.incident)},sound:'default',channelId:'incidencias'});
  const ticket=Array.isArray(result.data)?result.data[0]:result.data;
  if(ticket?.status==='ok'&&ticket.id){job.state='ticket';job.ticket=ticket.id;job.ticketAt=new Date();job.nextAttempt=new Date(Date.now()+15*60000);job.error=undefined;}
  else {const code=ticket?.details?.error||'Respuesta inválida';if(code==='DeviceNotRegistered'){device.active=false;await device.save();job.state='failed';job.error=code;}else throw Error(code);}
 }catch(e){job.error=String(e.message).slice(0,120);job.state=job.attempts>=5?'failed':'retry';job.nextAttempt=new Date(Date.now()+Math.min(3600000,30000*2**job.attempts));}
 await job.save();return true;
}
async function receipts(send=transport){
 const jobs=await Delivery.find({state:'ticket',nextAttempt:{$lte:new Date()}}).limit(100);if(!jobs.length)return;
 const now=Date.now(),active=[];
 for(const job of jobs){if(receiptExpired(job,now)){failExpiredReceipt(job,now);await job.save();}else active.push(job);}
 if(!active.length)return;
 let result;
 try{
  result=await send('getReceipts',{ids:active.map(job=>job.ticket)});
  if(!result||!result.data||typeof result.data!=='object'||Array.isArray(result.data))throw Error('Respuesta de recibos inválida');
 }catch(error){
  const failedAt=Date.now();
  for(const job of active){if(receiptExpired(job,failedAt))failExpiredReceipt(job,failedAt);else scheduleReceiptRetry(job,error,failedAt);await job.save();}
  return;
 }
 const checkedAt=Date.now();
 for(const job of active){
  const receipt=result.data[job.ticket];
  if(receipt?.status==='ok'){job.state='provider_accepted';job.receiptAttempts=0;job.receiptError=undefined;job.nextAttempt=new Date(checkedAt+RECEIPT_RETRY_INTERVAL_MS);}
  else if(receipt?.status==='error'){
   job.state='failed';job.receiptError=String(receipt.details?.error||'Error del proveedor').slice(0,120);job.nextAttempt=new Date(checkedAt+RECEIPT_RETRY_INTERVAL_MS);
   if(job.receiptError==='DeviceNotRegistered')await Device.updateOne({_id:job.device},{$set:{active:false}});
  }else if(receiptExpired(job,checkedAt))failExpiredReceipt(job,checkedAt);
  else{job.receiptAttempts=0;job.receiptError=undefined;job.nextAttempt=new Date(checkedAt+RECEIPT_RETRY_INTERVAL_MS);}
  await job.save();
 }
}
function startWorker(){
 let busy=false,paused=false,stopped=false,currentTick,timer;
 const tick=async()=>{
  if(busy||paused||stopped)return;
  busy=true;
  const current=(async()=>{try{await reconcile();if(process.env.PUSH_ENABLED==='true'){for(let n=0;n<20&&await deliver();n++);await receipts();}}catch{console.error('Avisos: operación pendiente, se reintentará');}})();
  currentTick=current;
  try{await current;}finally{busy=false;if(currentTick===current)currentTick=undefined;}
 };
 timer=setInterval(tick,15000);timer.unref();tick();
 return {
  async pause(){paused=true;if(currentTick)await currentTick;},
  resume(){if(stopped)return;paused=false;tick();},
  async stop(){stopped=true;paused=true;clearInterval(timer);if(currentTick)await currentTick;},
 };
}
module.exports={syncIncident,reconcile,deliver,receipts,startWorker,receiptRetryDelayMs,receiptExpired,failExpiredReceipt,scheduleReceiptRetry};
