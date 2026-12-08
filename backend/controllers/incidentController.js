const mongoose = require('mongoose');
const Incident = require('../models/Incident');
const User = require('../models/User');
const Category = require('../models/Category');
const Team = require('../models/Team');
const {SOUTH, NORTH, WEST, EAST, isInCochabamba} = require('../lib/cochabambaBounds');
const {storePhotos,hydrate,discard}=require('../lib/photos');
const {assertSafeImages,ImageModerationError}=require('../lib/imageModeration');
const transitions = { pending: ['in_progress', 'rejected', 'duplicate'], in_progress: ['resolved'], resolved: ['closed'], closed: [], rejected: [], duplicate: [] };
const populateIncident = q => q.populate('reportedBy', 'name email role').populate('assignedTo', 'name email role').populate('assignedTeam', 'name members active').populate('history.team', 'name').populate('history.previousTeam','name').populate('history.changedBy', 'name role');
const fail = (res, message, status = 400) => res.status(status).json({ message });
const validPhotos = values => Array.isArray(values) && values.length > 0 && values.length <= 3 && values.every(v => typeof v === 'string' && v.length <= 7 * 1024 * 1024 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(v) && (() => { const data = Buffer.from(v.split(',')[1], 'base64'); return data.length <= 5 * 1024 * 1024 && (data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) || (data[0] === 255 && data[1] === 216 && data[2] === 255) || (data.toString('ascii',0,4) === 'RIFF' && data.toString('ascii',8,12) === 'WEBP')); })());
const coordinatesValid = isInCochabamba;
const getPublicMap = async (req, res, next) => {
  try {
    const items = await Incident.find({demoPublic:true,latitude:{$gte:SOUTH,$lte:NORTH},longitude:{$gte:WEST,$lte:EAST}}).sort({createdAt:-1}).limit(100)
      .select('title category categoryName status latitude longitude').lean();
    res.json({items:items.map(i=>({id:String(i._id),title:i.title,category:i.category,categoryName:i.categoryName||i.category,status:i.status,latitude:i.latitude,longitude:i.longitude})),label:'Incidencias de demostración'});
  } catch (error) { next(error); }
};
const getIncidents = async (req, res) => {
  try {
    const filter = require('../lib/filters')(req.query);
    if (req.query.excludeId !== undefined) {
      if (req.user.role !== 'admin') return fail(res, 'Solo administración puede excluir casos de una búsqueda', 403);
      if (typeof req.query.excludeId !== 'string' || !mongoose.isValidObjectId(req.query.excludeId)) return fail(res, 'Identificador de exclusión inválido');
      filter._id = { $ne: req.query.excludeId };
    }
    if (req.user.role === 'citizen') filter.reportedBy = req.user._id;
    if (req.user.role === 'technician') { const teams = await Team.find({members:req.user._id}).select('_id'); const scope = {$or:[{assignedTo:req.user._id},{assignedTeam:{$in:teams.map(t=>t._id)}}]}; filter.$and=[scope]; }
    if (req.query.status) filter.status = req.query.status === 'done' && req.user.role === 'technician' ? {$in:['resolved','closed']} : String(req.query.status);
    if (req.query.category) filter.category = String(req.query.category);
    const summary=req.query.view==='summary';
    let query=populateIncident(Incident.find(filter).sort({createdAt:-1,_id:-1}));
    if(summary)query=query.select('-images -image -history');
    if(req.query.page!==undefined){const page=Number(req.query.page),limit=Number(req.query.limit||30);if(!Number.isInteger(page)||page<1||!Number.isInteger(limit)||limit<1||limit>100)return fail(res,'Paginación inválida');const [items,total]=await Promise.all([query.skip((page-1)*limit).limit(limit),Incident.countDocuments(filter)]);return res.json({items:summary?items:await hydrate(items),page,limit,total});}
    res.json(summary?await query:await hydrate(query));
  } catch { fail(res, 'Filtros de consulta inválidos', 400); }
};
const getIncidentById = async (req, res) => {
  try {
    const i = await populateIncident(Incident.findById(req.params.id));
    if (!i) return fail(res, 'Incidencia no encontrada', 404);
    if (req.user.role !== 'admin' && !(req.user.role === 'citizen' && i.reportedBy?._id.equals(req.user._id)) && !(req.user.role === 'technician' && (i.assignedTo?._id.equals(req.user._id) || i.assignedTeam?.members.some(id=>id.equals(req.user._id))))) return fail(res, 'No tienes acceso a esta incidencia', 403);
    res.json(await hydrate(i));
  } catch { fail(res, 'Identificador inválido'); }
};
const getSubmissionStatus = async (req, res) => {
  if (req.user.role !== 'citizen') return fail(res, 'Solo el ciudadano reportante puede comprobar el resultado de un envío', 403);
  const operationKey = req.query.key;
  if (typeof operationKey !== 'string' || operationKey.length < 8 || operationKey.length > 128) return fail(res, 'Clave de operación inválida');
  try {
    const incident = await Incident.findOne({reportedBy: req.user._id, operationKey})
      .select('_id title status createdAt')
      .lean();
    if (!incident) return fail(res, 'Todavía no encontramos un reporte confirmado para este envío. Puedes comprobarlo otra vez o reintentar con el mismo formulario.', 404);
    res.json({_id: String(incident._id), title: incident.title, status: incident.status, createdAt: incident.createdAt});
  } catch { fail(res, 'No se pudo comprobar el resultado del envío', 500); }
};
const createIncident = async (req, res) => {
  const createdFiles=[];let saved=false;
  if (req.user.role !== 'citizen') return fail(res, 'Solo el ciudadano registra reportes', 403);
  try {
    const { title, description, category, latitude, longitude, images, operationKey } = req.body;
    if (!coordinatesValid(latitude, longitude)) return fail(res, 'La ubicación debe estar dentro del área de cobertura de Cochabamba');
    if (typeof title !== 'string' || title.trim().length < 10 || title.trim().length > 120 || typeof description !== 'string' || description.trim().length < 10 || description.length > 1000 || !category || !validPhotos(images)) return fail(res, 'Completa título de 10 a 120 caracteres, descripción de 10 a 1000 caracteres, categoría y de 1 a 3 fotografías PNG/JPEG/WebP (máximo 5 MB cada una)');
    const catalogCategory=typeof category==='string' ? await Category.findOne({code:category,active:true}) : null;
    if (!catalogCategory) return fail(res, 'Categoría inactiva o inexistente');
    const reportTitle=title.trim();
    if (operationKey !== undefined && (typeof operationKey !== 'string' || operationKey.length < 8 || operationKey.length > 128)) return fail(res, 'Clave de operación inválida');
    if (operationKey) { const prior = await populateIncident(Incident.findOne({ reportedBy: req.user._id, operationKey })); if (prior) return res.json(await hydrate(prior)); }
    await assertSafeImages(images, req.get('x-test-image-moderation'));
    const imageRefs=await storePhotos(images,createdFiles);
    const i = await Incident.create({ title:reportTitle, description: description.trim(), category, categoryName:catalogCategory.name, latitude, longitude, location: { type: 'Point', coordinates: [longitude, latitude] }, images:imageRefs, image: imageRefs[0], operationKey, reportedBy: req.user._id, history: [{ event: 'created', status: 'pending', note: 'Incidencia registrada', changedBy: req.user._id }] });
    saved=true;
    await require('../lib/notifications').syncIncident(i._id).catch(()=>{});
    res.status(201).json(await hydrate(populateIncident(Incident.findById(i._id))));
  } catch (e) { if(!saved)await discard(createdFiles); if (e instanceof ImageModerationError) return fail(res,e.message,e.status); if (e.code === 11000) return res.json(await hydrate(populateIncident(Incident.findOne({ reportedBy: req.user._id, operationKey: req.body.operationKey })))); fail(res, 'No se pudo registrar: comprueba la categoría y los campos'); }
};
const updateIncident = async (req, res) => {
  const createdFiles=[];let saved=false;
  try {
    const i = await Incident.findById(req.params.id);
    if (!i) return fail(res, 'Incidencia no encontrada', 404);
    const currentTeam=i.assignedTeam ? await Team.findById(i.assignedTeam) : null;
    const canAttend=i.assignedTeam ? currentTeam?.active && currentTeam.members.some(id=>id.equals(req.user._id)) : i.assignedTo?.equals(req.user._id);
    if (req.user.role === 'citizen' || (req.user.role === 'technician' && !canAttend)) return fail(res, 'No tienes permisos sobre esta incidencia', 403);
    const { status, evidence = [], assignedTo, assignedTeam, priority, version, duplicateOf } = req.body;
    const note = typeof req.body.note === 'string' ? req.body.note.trim() : '';
    if (version !== undefined && version !== i.__v) return fail(res, 'El caso cambió; actualiza antes de guardar', 409);
    if (['closed','rejected','duplicate'].includes(i.status)) return fail(res, 'El caso ya está finalizado', 409);
    if (evidence.length && !validPhotos(evidence)) return fail(res, 'Evidencia fotográfica inválida');
    if (evidence.length) await assertSafeImages(evidence, req.get('x-test-image-moderation'));
    if (status) {
      if (status === 'closed' && req.user.role !== 'admin') return fail(res, 'Solo administración puede validar el cierre final', 403);
      if (['rejected','duplicate'].includes(status) && req.user.role !== 'admin') return fail(res, 'Solo administración revisa reportes', 403);
      if (!transitions[i.status].includes(status)) return fail(res, 'Transición no permitida', 409);
      if (status === 'in_progress' && !await User.exists({ _id: assignedTo || i.assignedTo, role: 'technician', active: true })) return fail(res, 'Asigna un técnico antes de iniciar');
      if (status === 'resolved' && (!note || !validPhotos(evidence))) return fail(res, 'Finalizar requiere observación y evidencia');
      if (['closed','rejected','duplicate'].includes(status) && !note) return fail(res, 'Registra el motivo de la decisión');
      if (status === 'duplicate') { if (!mongoose.isValidObjectId(duplicateOf) || duplicateOf === String(i._id) || !await Incident.exists({ _id: duplicateOf, status: { $in: ['pending','in_progress'] }, category: i.category })) return fail(res, 'Selecciona un caso principal activo de la misma categoría'); i.duplicateOf = duplicateOf; }
    }
    if (assignedTo !== undefined || assignedTeam !== undefined || priority !== undefined) {
      if (req.user.role !== 'admin') return fail(res, 'Solo administración asigna y prioriza', 403);
      if (!note) return fail(res, 'Registra el motivo de asignación o prioridad');
      if (i.status === 'resolved') return fail(res, 'Un caso finalizado técnicamente no se reasigna', 409);
      if (assignedTo !== undefined || assignedTeam !== undefined) {
        if (assignedTo === undefined) return fail(res,'Selecciona el técnico responsable de la cuadrilla');
        if (!mongoose.isValidObjectId(assignedTo) || !await User.exists({ _id: assignedTo, role: 'technician', active: true })) return fail(res, 'El responsable debe ser un técnico activo');
        let team=null; if(assignedTeam !== undefined && assignedTeam !== null){if(!mongoose.isValidObjectId(assignedTeam))return fail(res,'Cuadrilla inválida');team=await Team.findOne({_id:assignedTeam,active:true,members:assignedTo});if(!team)return fail(res,'La cuadrilla debe estar activa e incluir al técnico responsable');}
        i.history.push({ event: 'assignment', team:team?._id, previousTeam:i.assignedTeam, teamMembers:team?.members || [], previousAssignee: i.assignedTo, assignee: assignedTo, status: i.status, note, changedBy: req.user._id }); i.assignedTo = assignedTo; i.assignedTeam=team?._id;
      }
      if (priority !== undefined) { if (!['low','medium','high'].includes(priority)) return fail(res, 'Prioridad inválida'); i.priority = priority; i.history.push({ event: 'priority', status: i.status, note: `Prioridad ${priority}: ${note}`, changedBy: req.user._id }); }
    }
    if (status || (note && assignedTo === undefined && assignedTeam === undefined && priority === undefined)) {
      if (!status && i.status !== 'in_progress') return fail(res, 'Los avances requieren una tarea en proceso', 409);
      const evidenceRefs=evidence.length ? await storePhotos(evidence,createdFiles) : [];
      i.history.push({ event: status ? 'transition' : 'progress', previousStatus: i.status, status: status || i.status, note, evidence:evidenceRefs, changedBy: req.user._id });
      if (status) i.status = status;
      if (status === 'closed') i.closedAt = new Date();
    }
    if (!status && !note && assignedTo === undefined && assignedTeam === undefined && priority === undefined) return fail(res, 'No hay cambios para guardar');
    i.notificationsPending=true; await i.save(); saved=true; await require('../lib/notifications').syncIncident(i._id).catch(()=>{}); res.json(await hydrate(populateIncident(Incident.findById(i._id))));
  } catch (e) { if(!saved)await discard(createdFiles); if(e instanceof ImageModerationError)return fail(res,e.message,e.status); fail(res, e.name === 'VersionError' ? 'Conflicto concurrente; actualiza el caso' : 'No se pudo guardar el cambio', e.name === 'VersionError' ? 409 : 400); }
};
const getNearby = async (req, res) => {
  try {
    const lat = Number(req.query.latitude), lng = Number(req.query.longitude), radius = Number(req.query.radius || 30);
    if (req.query.latitude === undefined || req.query.longitude === undefined || !coordinatesValid(lat,lng) || !Number.isFinite(radius) || radius <= 0 || radius > 1000 || typeof req.query.category !== 'string') return fail(res, 'Indica coordenadas dentro de Cochabamba, categoría y radio de 1 a 1000 metros');
    const items = await Incident.find({ category: req.query.category, status: { $in: ['pending','in_progress'] }, location: { $near: { $geometry: { type: 'Point', coordinates: [lng,lat] }, $maxDistance: radius } } }).select('title category status latitude longitude createdAt');
    res.json(items);
  } catch { fail(res, 'No se pudieron consultar las coincidencias'); }
};
const deleteIncident = (req,res) => fail(res, 'Las incidencias se conservan en el historial; usa rechazo motivado', 405);
module.exports = { getIncidents, getIncidentById, getSubmissionStatus, createIncident, updateIncident, getNearby, getPublicMap, deleteIncident };
