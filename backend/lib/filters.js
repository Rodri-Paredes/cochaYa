module.exports = query => {
 const filter={};
 for(const field of ['status','category','priority'])if(query[field])filter[field]=String(query[field]);
 if(query.search){const pattern=String(query.search).slice(0,120).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');filter.$or=[{title:{$regex:pattern,$options:'i'}},{description:{$regex:pattern,$options:'i'}}];}
 if(query.from||query.to){filter.createdAt={};for(const [field,op]of [['from','$gte'],['to','$lte']])if(query[field]){const value=new Date(String(query[field]));if(!Number.isFinite(value.getTime()))throw new Error('Fecha inválida');filter.createdAt[op]=value;}}
 if(filter.createdAt?.$gte && filter.createdAt?.$lte && filter.createdAt.$gte>filter.createdAt.$lte)throw new Error('Período invertido');
 return filter;
};
