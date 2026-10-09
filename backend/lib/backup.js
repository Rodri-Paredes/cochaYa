const {EJSON}=require('bson');
const fs=require('node:fs/promises');
function assertLocal(uri){const match=/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/(cochacity_(?:demo|test)[A-Za-z0-9_]*)$/.exec(uri||'');if(!match)throw Error('Solo se permiten bases locales cochacity_demo o cochacity_test');return match[2];}
async function backup(db,path){
 const collections=[];
 for(const c of await db.listCollections({type:'collection'}).toArray()){
  if(c.name.startsWith('system.'))continue;
  const collection=db.collection(c.name);collections.push({name:c.name,documents:await collection.find().toArray(),indexes:await collection.indexes()});
 }
 const payload=EJSON.stringify({version:1,database:db.databaseName,createdAt:new Date(),collections},{relaxed:false});
 await fs.writeFile(path,payload,{mode:0o600,flag:'wx'});return{collections:collections.length,documents:collections.reduce((n,c)=>n+c.documents.length,0)};
}
async function restore(db,path){
 if((await db.listCollections().toArray()).length)throw Error('La base destino debe estar vacía; no se sobrescribe información');
 const data=EJSON.parse(await fs.readFile(path,'utf8'),{relaxed:false});
 if(Number(data.version)!==1||!Array.isArray(data.collections)||!data.createdAt)throw Error('Respaldo no válido');
 if(db.databaseName===data.database)throw Error('Usa una base diferente para la restauración');
 for(const c of data.collections){
  if(typeof c.name!=='string'||c.name.startsWith('system.')||!Array.isArray(c.documents)||!Array.isArray(c.indexes))throw Error('Colección inválida');
  const collection=await db.createCollection(c.name);
  if(c.documents.length)await collection.insertMany(c.documents);
  for(const index of c.indexes){if(index.name==='_id_')continue;const {key,name,unique,sparse,expireAfterSeconds,partialFilterExpression}=index;const options={name,...unique!==undefined&&{unique},...sparse!==undefined&&{sparse},...expireAfterSeconds!==undefined&&{expireAfterSeconds},...partialFilterExpression&&{partialFilterExpression}};await collection.createIndex(key,options);}
 }
 return{backupCreatedAt:data.createdAt,collections:data.collections.length,documents:data.collections.reduce((n,c)=>n+c.documents.length,0)};
}
module.exports={assertLocal,backup,restore};
