const Incident=require('../models/Incident');
const csvCell=value=>'"'+String(value??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';
async function analytics(filter){
 const [result]=await Incident.aggregate([{$match:filter},{$facet:{
  states:[{$group:{_id:'$status',count:{$sum:1}}}],
  categories:[{$group:{_id:'$category',name:{$first:'$categoryName'},count:{$sum:1}}}],
  closure:[{$match:{status:'closed',closedAt:{$type:'date'}}},{$group:{_id:null,days:{$avg:{$divide:[{$subtract:['$closedAt','$createdAt']},86400000]}},count:{$sum:1}}}],
  spatial:[{$group:{_id:{lat:{$floor:{$divide:['$latitude',0.002]}},lng:{$floor:{$divide:['$longitude',0.002]}}},count:{$sum:1}}},{$sort:{count:-1}}],
  daily:[{$group:{_id:{$dateToString:{date:'$createdAt',format:'%Y-%m-%d',timezone:'America/La_Paz'}},count:{$sum:1}}},{$sort:{_id:1}}]
 }}]);
 const state=s=>result.states.find(x=>x._id===s)?.count||0;
 return {total:result.states.reduce((s,x)=>s+x.count,0),pending:state('pending'),inProgress:state('in_progress'),resolved:state('resolved'),closed:state('closed'),rejected:state('rejected'),duplicate:state('duplicate'),byCategory:result.categories,averageClosureDays:result.closure[0]?.days??null,closureSample:result.closure[0]?.count||0,spatial:result.spatial.map(x=>({latitude:(x._id.lat+0.5)*0.002,longitude:(x._id.lng+0.5)*0.002,count:x.count})),daily:result.daily};
}
module.exports={analytics,csvCell};
