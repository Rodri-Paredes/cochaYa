const router=require('express').Router();
const User=require('../models/User'),Incident=require('../models/Incident');
const {protect,authorize}=require('../middleware/auth');
const filters=require('../lib/filters');
const {summarizeBackupStatus}=require('../lib/backupStatus.cjs');
router.use(protect,authorize('admin'));
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
router.get('/users',wrap(async(req,res)=>{
 if(req.query.page===undefined)return res.json(await User.find().sort({name:1}));
 const page=Number(req.query.page),limit=Number(req.query.limit||20);
 if(!Number.isInteger(page)||page<1||!Number.isInteger(limit)||limit<1||limit>100)return res.status(400).json({message:'Paginación inválida'});
 const filter=req.query.search?{$or:[{name:{$regex:String(req.query.search).slice(0,100).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'}},{email:{$regex:String(req.query.search).slice(0,100).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),$options:'i'}}]}:{};
 const [items,total]=await Promise.all([User.find(filter).sort({name:1,_id:1}).skip((page-1)*limit).limit(limit),User.countDocuments(filter)]);
 res.json({items,total,page,limit});
}));
router.get('/technicians',wrap(async(req,res)=>res.json(await User.find({role:'technician',active:true}).select('name email role active'))));
router.get('/dashboard',wrap(async(req,res)=>{
 let filter;try{filter=filters(req.query);}catch{return res.status(400).json({message:'Período inválido'});}
 const stats=await require('../lib/analytics').analytics(filter);
 res.json({...stats,technicians:await User.countDocuments({role:'technician',active:true}),period:{from:req.query.from||null,to:req.query.to||null}});
}));
router.get('/activity',wrap(async(req,res)=>{
 const from=new Date(String(req.query.from||new Date(Date.now()-30*86400000).toISOString()));
 const to=new Date(String(req.query.to||new Date().toISOString()));
 const page=Number(req.query.page||1);
 if(!Number.isFinite(from.getTime())||!Number.isFinite(to.getTime())||from>to||to-from>366*86400000||!Number.isInteger(page)||page<1)return res.status(400).json({message:'Período o página inválidos'});
 const technicianIds=await User.find({role:'technician'}).distinct('_id');
 const match={$match:{'history.changedAt':{$gte:from,$lte:to},'history.changedBy':{$in:technicianIds},'history.event':{$ne:'created'}}};
 const pipeline=[{$unwind:'$history'},match,{$project:{title:1,category:1,status:1,assignedTo:1,assignedTeam:1,actor:'$history.changedBy',event:'$history.event',note:'$history.note',changedAt:'$history.changedAt'}},{$sort:{changedAt:-1,_id:-1}}];
 const [rows,count,assignments]=await Promise.all([
  Incident.aggregate([...pipeline,{$skip:(page-1)*50},{$limit:50}]),
  Incident.aggregate([...pipeline,{$count:'total'}]),
  Incident.aggregate([{$match:{status:{$in:['pending','in_progress']},assignedTo:{$ne:null}}},{$group:{_id:'$assignedTo',count:{$sum:1}}}])
 ]);
 const ids=[...new Set([...rows.flatMap(row=>[String(row.actor),String(row.assignedTo)]),...assignments.map(item=>String(item._id))].filter(id=>id&&id!=='undefined'))];
 const [people,teams]=await Promise.all([User.find({_id:{$in:ids}}).select('name role').lean(),require('../models/Team').find().select('name leader members active').populate('leader members','name role active').lean()]);
 const names=Object.fromEntries(people.map(user=>[String(user._id),user.name]));
 res.json({items:rows.map(row=>({...row,actorName:names[String(row.actor)]||'Usuario',responsibleName:names[String(row.assignedTo)]||'Sin responsable'})),total:count[0]?.total||0,page,limit:50,assignments:assignments.map(item=>({technicianId:String(item._id),name:names[String(item._id)]||'Técnico',count:item.count})),teams});
}));
router.get('/backups/status',wrap(async(req,res)=>{
 const state=typeof req.app.locals.backupStatus==='function'?req.app.locals.backupStatus():{enabled:false,retentionDays:null,running:false,lastAttemptAt:null,lastSuccessAt:null,lastRunStatus:'disabled',nextRunAt:null};
 res.json(summarizeBackupStatus(state));
}));
router.get('/export',wrap(async(req,res)=>{
 let filter;try{filter=filters(req.query);}catch{return res.status(400).json({message:'Período inválido'});}
 const {csvCell}=require('../lib/analytics');
 res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="cochaYa!-incidencias.csv"');
 res.write('\uFEFF'+['Código','Título','Categoría','Estado','Prioridad','Fecha de registro UTC','Fecha cierre UTC','Latitud','Longitud'].map(csvCell).join(',')+'\r\n');
 for await(const i of Incident.find(filter).select('title category status priority createdAt closedAt latitude longitude').sort({createdAt:-1}).lean().cursor()){
  if(res.destroyed)break;
  res.write([i._id,i.title,i.category,i.status,i.priority,i.createdAt?.toISOString(),i.closedAt?.toISOString(),i.latitude,i.longitude].map(csvCell).join(',')+'\r\n');
 }
 res.end();
}));
module.exports=router;
