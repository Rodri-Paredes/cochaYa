const mongoose=require('mongoose');
const schema=new mongoose.Schema({notification:{type:mongoose.Schema.Types.ObjectId,ref:'Notification'},device:{type:mongoose.Schema.Types.ObjectId,ref:'PushDevice'},state:{type:String,default:'pending'},attempts:{type:Number,default:0},receiptAttempts:{type:Number,default:0},nextAttempt:{type:Date,default:Date.now},ticket:String,ticketAt:Date,error:String,receiptError:String},{timestamps:true});
schema.index({notification:1,device:1},{unique:true});schema.index({state:1,nextAttempt:1});
module.exports=mongoose.model('PushDelivery',schema);
