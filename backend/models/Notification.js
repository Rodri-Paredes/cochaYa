const mongoose = require('mongoose');
const schema = new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},incident:{type:mongoose.Schema.Types.ObjectId,ref:'Incident',required:true},event:{type:mongoose.Schema.Types.ObjectId,required:true},title:String,body:String,status:String,readAt:{type:Date,default:null},createdAt:{type:Date,required:true}});
schema.index({user:1,event:1},{unique:true});schema.index({user:1,createdAt:-1});
module.exports=mongoose.model('Notification',schema);
