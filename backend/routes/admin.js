const router=require('express').Router();
const User=require('../models/User'),Incident=require('../models/Incident');
const {protect,authorize}=require('../middleware/auth');
const filters=require('../lib/filters');
const {summarizeBackupStatus}=require('../lib/backupStatus.cjs');
router.use(protect,authorize('admin'));
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
router.get('/users',wrap(async(req,res)=>res.json(await User.find().sort({name:1}))));
router.get('/technicians',wrap(async(req,res)=>res.json(await User.find({role:'technician',active:true}).select('name email role'))));
router.get('/dashboard',wrap(async(req,res)=>{
 let filter;try{filter=filters(req.query);}catch{return res.status(400).json({message:'Período inválido'});}
 const stats=await require('../lib/analytics').analytics(filter);
 res.json({...stats,technicians:await User.countDocuments({role:'technician',active:true}),period:{from:req.query.from||null,to:req.query.to||null}});
}));
router.get('/backups/status',wrap(async(req,res)=>{
 const state=typeof req.app.locals.backupStatus==='function'?req.app.locals.backupStatus():{enabled:false,retentionDays:null,running:false,lastAttemptAt:null,lastSuccessAt:null,lastRunStatus:'disabled',nextRunAt:null};
 res.json(summarizeBackupStatus(state));
}));
router.get('/export',wrap(async(req,res)=>{
 let filter;try{filter=filters(req.query);}catch{return res.status(400).json({message:'Período inválido'});}
 const {csvCell}=require('../lib/analytics');
 res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="cochacity-incidencias.csv"');
 res.write('\uFEFF'+['Código','Título','Categoría','Estado','Prioridad','Fecha de registro UTC','Fecha cierre UTC','Latitud','Longitud'].map(csvCell).join(',')+'\r\n');
 for await(const i of Incident.find(filter).select('title category status priority createdAt closedAt latitude longitude').sort({createdAt:-1}).lean().cursor()){
  if(res.destroyed)break;
  res.write([i._id,i.title,i.category,i.status,i.priority,i.createdAt?.toISOString(),i.closedAt?.toISOString(),i.latitude,i.longitude].map(csvCell).join(',')+'\r\n');
 }
 res.end();
}));
module.exports=router;
