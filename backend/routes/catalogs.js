const router = require('express').Router();
const mongoose = require('mongoose');
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User'), Category = require('../models/Category'), Team = require('../models/Team'), Incident = require('../models/Incident');
const invalid = message => Object.assign(new Error(message), { status: 400 });
const wrap = fn => async (req, res) => { try { await fn(req,res); } catch(e) { res.status(e.code === 11000 ? 409 : e.name === 'VersionError' ? 409 : e.status || 400).json({ message: e.code === 11000 ? 'El correo o código ya está registrado' : e.name === 'VersionError' ? 'El registro cambió; actualiza antes de guardar' : e.name === 'ValidationError' ? 'Revisa los campos del formulario' : e.message }); } };
const text = (value,min,max,label) => { if(typeof value!=='string' || value.trim().length<min || value.trim().length>max) throw invalid(`${label}: introduce entre ${min} y ${max} caracteres`); return value.trim(); };
const activeField = value => { if(typeof value!=='boolean') throw invalid('El estado activo debe ser verdadero o falso'); return value; };
const editable = (doc,body) => { if(body.version !== undefined && body.version !== doc.__v) throw Object.assign(new Error('El registro cambió; actualiza antes de guardar'),{status:409}); };
const find = async(Model,id) => { if(!mongoose.isValidObjectId(id))throw invalid('Identificador inválido'); const doc=await Model.findById(id); if(!doc)throw Object.assign(new Error('Registro no encontrado'),{status:404});return doc; };
const validMembers = async values => { if(!Array.isArray(values)||!values.length||values.length>50||values.some(id=>typeof id!=='string'||!mongoose.isValidObjectId(id))||new Set(values).size!==values.length)throw invalid('Selecciona entre 1 y 50 técnicos diferentes'); if(await User.countDocuments({_id:{$in:values},role:'technician',active:true})!==values.length)throw invalid('Todos los integrantes deben ser técnicos activos'); return values; };
const assertTechnicianCanBeDeactivated = async id => {
 const [activeTeam,openIncident]=await Promise.all([
  Team.exists({members:id,active:true}),
  Incident.exists({assignedTo:id,status:{$in:['pending','in_progress']}})
 ]);
 if(activeTeam||openIncident)throw Object.assign(new Error('Retira al técnico de las cuadrillas activas y reasigna sus incidencias abiertas antes de desactivarlo'),{status:409});
};
const {visualFields,publicVisual}=require('../lib/categoryVisuals.cjs');
router.get('/visuals',wrap(async(req,res)=>{const categories=await Category.find().select('code name icon color active -_id').sort({name:1}).lean();res.json(categories.map(publicVisual));}));
router.use(protect);
router.get('/categories',wrap(async(req,res)=>res.json(await Category.find().sort({name:1}))));
router.use(authorize('admin'));
router.get('/teams',wrap(async(req,res)=>res.json(await Team.find().populate('members leader','name email role active').sort({name:1}))));
router.post('/categories',wrap(async(req,res)=>{
 const code=text(req.body.code,2,40,'Código'); if(!/^[a-z][a-z0-9_]{1,39}$/.test(code))throw invalid('Código: usa minúsculas, números o guion bajo, comenzando con letra');
 res.status(201).json(await Category.create({code,name:text(req.body.name,2,80,'Nombre'),...visualFields(req.body),updatedBy:req.user._id}));
}));
router.put('/categories/:id',wrap(async(req,res)=>{const doc=await find(Category,req.params.id);editable(doc,req.body);if(req.body.code!==undefined&&req.body.code!==doc.code)throw invalid('El código se conserva para mantener los reportes históricos');if(req.body.name!==undefined)doc.name=text(req.body.name,2,80,'Nombre');Object.assign(doc,visualFields(req.body));if(req.body.active!==undefined)doc.active=activeField(req.body.active);doc.updatedBy=req.user._id;await doc.save();res.json(doc);}));
router.delete('/categories/:id',wrap(async(req,res)=>{const doc=await find(Category,req.params.id);if(await Incident.exists({category:doc.code}))throw Object.assign(new Error('Esta categoría tiene reportes; desactívala para conservar el historial'),{status:409});await doc.deleteOne();res.json({deleted:true,code:doc.code});}));
router.post('/users',wrap(async(req,res)=>{
 const name=text(req.body.name,2,100,'Nombre'),email=text(req.body.email,3,254,'Correo').toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw invalid('Correo inválido');
 if(!['admin','technician','citizen'].includes(req.body.role))throw invalid('Rol inválido');
 const password=req.body.password;if(typeof password!=='string'||password.length<8||password.length>72)throw invalid('Contraseña: usa entre 8 y 72 caracteres');
 const user=await User.create({name,email,password,role:req.body.role});const safe=user.toObject();delete safe.password;res.status(201).json(safe);
}));
router.put('/users/:id',wrap(async(req,res)=>{
 const doc=await find(User,req.params.id);editable(doc,req.body);
 if(String(doc._id)===String(req.user._id)&&((req.body.active===false)||(req.body.role!==undefined&&req.body.role!=='admin')))throw invalid('No puedes desactivar tu cuenta ni retirar tu propio rol administrativo');
 if(req.body.name!==undefined)doc.name=text(req.body.name,2,100,'Nombre');
 if(req.body.email!==undefined){const email=text(req.body.email,3,254,'Correo').toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw invalid('Correo inválido');doc.email=email;}
 if(req.body.role!==undefined){if(!['admin','technician','citizen'].includes(req.body.role))throw invalid('Rol inválido');if(doc.role==='technician'&&req.body.role!=='technician'&&(await Team.exists({members:doc._id,active:true})||await Incident.exists({assignedTo:doc._id,status:{$in:['pending','in_progress']}})))throw Object.assign(new Error('Retira al técnico de cuadrillas activas y reasigna sus tareas antes de cambiar el rol'),{status:409});doc.role=req.body.role;}
 if(req.body.active!==undefined){const active=activeField(req.body.active);if(doc.role==='technician'&&doc.active&&!active)await assertTechnicianCanBeDeactivated(doc._id);doc.active=active;}
 await doc.save();res.json(doc);
}));
router.post('/teams',wrap(async(req,res)=>{const members=await validMembers(req.body.members);if(req.body.leader && !members.includes(req.body.leader))throw invalid('El jefe debe integrar la cuadrilla');const doc=await Team.create({name:text(req.body.name,2,100,'Nombre'),members,leader:req.body.leader||undefined,updatedBy:req.user._id});res.status(201).json(await doc.populate('members leader','name email role active'));}));
router.put('/teams/:id',wrap(async(req,res)=>{
 const doc=await find(Team,req.params.id);editable(doc,req.body);
 if(req.body.name!==undefined)doc.name=text(req.body.name,2,100,'Nombre');
 if(req.body.members!==undefined){const members=await validMembers(req.body.members);if(await Incident.exists({assignedTeam:doc._id,status:{$in:['pending','in_progress']},assignedTo:{$nin:members}}))throw Object.assign(new Error('Reasigna las tareas activas antes de retirar a su responsable'),{status:409});doc.members=members;}
 if(req.body.leader!==undefined)doc.leader=req.body.leader||undefined;
 if(doc.leader && !doc.members.some(id=>String(id)===String(doc.leader)))throw invalid('El jefe debe integrar la cuadrilla');
 if(req.body.active!==undefined){const active=activeField(req.body.active);if(!active&&await Incident.exists({assignedTeam:doc._id,status:{$in:['pending','in_progress']}}))throw Object.assign(new Error('Reasigna las tareas activas antes de desactivar la cuadrilla'),{status:409});if(active)await validMembers(doc.members.map(String));doc.active=active;}
 doc.updatedBy=req.user._id;await doc.save();res.json(await doc.populate('members leader','name email role active'));
}));
module.exports={router,Category};
