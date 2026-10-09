const assert=require('node:assert/strict');
const mongoose=require('mongoose');
const {MongoMemoryServer}=require('mongodb-memory-server');
const {storePhotos,hydrate,discard}=require('../lib/photos');
const Incident=require('../models/Incident');
(async()=>{let memory;try{
 memory=await MongoMemoryServer.create();await mongoose.connect(memory.getUri());
 const bytes=Buffer.alloc(4*1024*1024,120);const value='data:image/png;base64,'+bytes.toString('base64');const created=[];
 const refs=await storePhotos([value,value,value],created);
 assert.equal(refs.length,3);assert.ok(refs.every(r=>r.startsWith('gridfs:')));
 const id=new mongoose.Types.ObjectId();const doc=await Incident.create({title:'[DEMO] Almacenamiento separado',description:'Prueba de separación de evidencia y metadatos',category:'potholes',latitude:-17.3895,longitude:-66.1568,location:{type:'Point',coordinates:[-66.1568,-17.3895]},reportedBy:id,images:refs,image:refs[0],history:[{status:'pending',evidence:[refs[0]],changedBy:id}]});
 const raw=await mongoose.connection.db.collection('incidents').findOne({_id:doc._id});assert.ok(JSON.stringify(raw).length<3000);assert.equal(await mongoose.connection.db.collection('evidence.files').countDocuments(),3);
 const loaded=await hydrate(Incident.findById(doc._id));assert.equal(loaded.images[2],value);assert.equal(loaded.history[0].evidence[0],value);
 const legacy=await hydrate({images:[value],image:value,history:[]});assert.equal(legacy.images[0],value);
 const orphan=[];await storePhotos([value],orphan);await discard(orphan);assert.equal(await mongoose.connection.db.collection('evidence.files').countDocuments(),3);
 console.log('PASS GridFS: 12 MB binarios separados, incidencia <3 KB, contenido e historial recuperados, compatibilidad con datos anteriores y limpieza de archivos de operaciones fallidas.');
 console.log('La prueba verifica almacenamiento binario; no certifica que los bytes sintéticos sean una fotografía decodificable.');
 }finally{await mongoose.disconnect();if(memory)await memory.stop();}})().catch(e=>{console.error(e);process.exitCode=1;});
