const router=require('express').Router(),Notice=require('../models/Notification'),Device=require('../models/PushDevice');
const {protect}=require('../middleware/auth');const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
const {PAGE_SIZE,parseNoticePage,resolveNoticePage}=require('../lib/noticePagination');
router.use(protect);
router.get('/',wrap(async(req,res)=>{
 const parsed=parseNoticePage(req.query.page);
 if(!parsed.valid)return res.status(400).json({message:'Número de página inválido'});
 const filter={user:req.user._id,...(req.query.unread==='true'?{readAt:null}:{})};
 const [total,unread]=await Promise.all([Notice.countDocuments(filter),Notice.countDocuments({user:req.user._id,readAt:null})]);
 const pagination=resolveNoticePage(parsed.page,total,PAGE_SIZE);
 const items=await Notice.find(filter).sort({createdAt:-1,_id:-1}).skip(pagination.skip).limit(pagination.limit);
 res.json({items,total,unread,page:pagination.page,limit:pagination.limit});
}));
router.post('/read-all',wrap(async(req,res)=>{const result=await Notice.updateMany({user:req.user._id,readAt:null},{$set:{readAt:new Date()}});res.json({updated:result.modifiedCount,unread:0});}));
router.put('/:id/read',wrap(async(req,res)=>{if(!require('mongoose').isValidObjectId(req.params.id))return res.status(400).json({message:'Aviso inválido'});const n=await Notice.findOneAndUpdate({_id:req.params.id,user:req.user._id,readAt:null},{$set:{readAt:new Date()}},{new:true})||await Notice.findOne({_id:req.params.id,user:req.user._id});if(!n)return res.status(404).json({message:'Aviso no encontrado'});res.json(n);}));
router.post('/devices',wrap(async(req,res)=>{const token=req.body.token;if(typeof token!=='string'||! /^(ExponentPushToken|ExpoPushToken)\[[A-Za-z0-9_-]+\]$/.test(token)||token.length>250)return res.status(400).json({message:'Token de dispositivo inválido'});await Device.findOneAndUpdate({token},{$set:{user:req.user._id,active:true}},{upsert:true});res.json({message:'Notificaciones activadas'});}));
router.delete('/devices',wrap(async(req,res)=>{await Device.updateOne({user:req.user._id,token:String(req.body.token)},{$set:{active:false}});res.json({message:'Notificaciones desactivadas'});}));
module.exports=router;
