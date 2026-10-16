const {EJSON}=require('bson');
const fs=require('node:fs/promises');
const {randomUUID}=require('node:crypto');
function assertLocal(uri){const match=/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+\/(cochacity_(?:demo|test)[A-Za-z0-9_]*)$/.exec(uri||'');if(!match)throw Error('Solo se permiten bases locales cochacity_demo o cochacity_test');return match[2];}
function validateBackup(data,targetDatabase){
 if(!data||typeof data!=='object'||Array.isArray(data)||Number(data.version)!==1||typeof data.database!=='string'||!data.database.trim()||!Array.isArray(data.collections)||!data.createdAt||!Number.isFinite(new Date(data.createdAt).getTime()))throw Error('Respaldo no válido');
 if(targetDatabase===data.database)throw Error('Usa una base diferente para la restauración');
 const collectionNames=new Set();
 for(const collection of data.collections){
  if(!collection||typeof collection!=='object'||Array.isArray(collection)||typeof collection.name!=='string'||!collection.name.trim()||collection.name.startsWith('system.')||collectionNames.has(collection.name)||!Array.isArray(collection.documents)||!Array.isArray(collection.indexes))throw Error('Colección inválida');
  collectionNames.add(collection.name);
  for(const document of collection.documents)if(!document||typeof document!=='object'||Array.isArray(document))throw Error('Documento inválido');
  const indexNames=new Set();
  for(const index of collection.indexes){
   if(!index||typeof index!=='object'||Array.isArray(index)||typeof index.name!=='string'||!index.name.trim()||indexNames.has(index.name)||!index.key||typeof index.key!=='object'||Array.isArray(index.key)||!Object.keys(index.key).length)throw Error('Índice inválido');
   indexNames.add(index.name);
  }
 }
 return data;
}
async function backup(db,path){
 const collections=[];
 for(const c of await db.listCollections({type:'collection'}).toArray()){
  if(c.name.startsWith('system.'))continue;
  const collection=db.collection(c.name);collections.push({name:c.name,documents:await collection.find().toArray(),indexes:await collection.indexes()});
 }
 const manifest={version:1,database:db.databaseName,createdAt:new Date(),collections};
 validateBackup(EJSON.parse(EJSON.stringify(manifest,{relaxed:false}),{relaxed:false}),`${db.databaseName}__validation`);
 const payload=EJSON.stringify(manifest,{relaxed:false});
 const temporaryPath=`${path}.tmp-${process.pid}-${randomUUID()}`;
 try {
  await fs.writeFile(temporaryPath,payload,{mode:0o600,flag:'wx'});
  await fs.link(temporaryPath,path);
 }
 finally {await fs.rm(temporaryPath,{force:true}).catch(()=>{});}
 return{collections:collections.length,documents:collections.reduce((n,c)=>n+c.documents.length,0)};
}
async function restore(db,path){
 if((await db.listCollections().toArray()).length)throw Error('La base destino debe estar vacía; no se sobrescribe información');
 const data=EJSON.parse(await fs.readFile(path,'utf8'),{relaxed:false});
 validateBackup(data,db.databaseName);
 const createdCollections=[];
 try {
  for(const c of data.collections){
   const collection=await db.createCollection(c.name);
   createdCollections.push(collection);
   if(c.documents.length)await collection.insertMany(c.documents);
   for(const index of c.indexes){if(index.name==='_id_')continue;const {key,name,unique,sparse,expireAfterSeconds,partialFilterExpression}=index;const options={name,...unique!==undefined&&{unique},...sparse!==undefined&&{sparse},...expireAfterSeconds!==undefined&&{expireAfterSeconds},...partialFilterExpression&&{partialFilterExpression}};await collection.createIndex(key,options);}
  }
 } catch(error) {
  const cleanupFailures=[];
  for(const collection of createdCollections.reverse()) {
   try {await collection.drop();}
   catch(cleanupError) {cleanupFailures.push({name:collection.collectionName,message:cleanupError.message});}
  }
  if(cleanupFailures.length) {
   const names=cleanupFailures.map(item=>item.name||'desconocida').join(', ');
   throw new Error(`Falló la restauración y no se pudieron limpiar estas colecciones: ${names}. El destino requiere revisión manual antes de reintentar.`,{cause:error});
  }
  throw error;
 }
 return{backupCreatedAt:data.createdAt,collections:data.collections.length,documents:data.collections.reduce((n,c)=>n+c.documents.length,0)};
}
module.exports={assertLocal,backup,restore,validateBackup};
