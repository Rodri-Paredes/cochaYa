const mongoose=require('mongoose');
module.exports=mongoose.model('PushDevice',new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},token:{type:String,unique:true,required:true},active:{type:Boolean,default:true}},{timestamps:true}));
