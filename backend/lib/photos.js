const mongoose = require('mongoose');
const { GridFSBucket, ObjectId } = mongoose.mongo;
const bucket = () => new GridFSBucket(mongoose.connection.db, { bucketName: 'evidence' });
const refPrefix = 'gridfs:';
async function storePhotos(values, created) {
 const refs=[];
 for(const value of values){
  const mime=value.substring(5,value.indexOf(';'));const bytes=Buffer.from(value.split(',')[1],'base64');
  const id=new ObjectId();created.push(id);
  await new Promise((resolve,reject)=>{const stream=bucket().openUploadStream('evidencia',{id,metadata:{mime,createdAt:new Date()}});stream.once('error',reject);stream.once('finish',resolve);stream.end(bytes);});
  refs.push(refPrefix+id.toHexString());
 }
 return refs;
}
async function readPhoto(ref){
 if(typeof ref!=='string'||!ref.startsWith(refPrefix))return ref;
 const id=new ObjectId(ref.slice(refPrefix.length));const file=await mongoose.connection.db.collection('evidence.files').findOne({_id:id});
 if(!file)throw new Error('Evidencia no disponible');
 const chunks=[];for await(const chunk of bucket().openDownloadStream(id))chunks.push(chunk);
 return `data:${file.metadata.mime};base64,${Buffer.concat(chunks).toString('base64')}`;
}
async function hydrate(query){
 const result=await query;
 async function one(doc){if(!doc)return doc;const obj=doc.toObject?doc.toObject():doc;
  // Se resuelve únicamente después de autorizar la incidencia. Nunca se publica una URL de archivo.
  obj.images=await Promise.all((obj.images||[]).map(readPhoto));obj.image=obj.images[0]||await readPhoto(obj.image);
  obj.history=await Promise.all((obj.history||[]).map(async h=>({...h,evidence:await Promise.all((h.evidence||[]).map(readPhoto))})));
  return obj;
 }
 return Array.isArray(result)?Promise.all(result.map(one)):one(result);
}
async function discard(ids){for(const id of ids){try{await bucket().delete(id);}catch{ /* Solo se eliminan archivos creados por la operación fallida. */ }}}
module.exports={storePhotos,hydrate,discard};
