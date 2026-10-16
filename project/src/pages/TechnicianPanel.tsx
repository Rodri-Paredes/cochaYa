import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Camera, Check, CheckCircle2, ChevronRight, Circle, Clock3, ClipboardCheck, History, Loader2, MapPin, Play, RefreshCw, Search, UsersRound, Wrench, X } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { api } from '../lib/api';
import SafeImage from '../components/common/SafeImage';
import OperationDialog from '../components/common/OperationDialog';

type User = { name: string; email: string; role: string };
type Entry = { status: string; note?: string; evidence?: string[]; changedAt: string; changedBy?: User };
type Incident = { _id: string; title: string; description: string; category: string; categoryName?: string; assignedTeam?: {name: string}; status: string; priority: string; latitude: number; longitude: number; image?: string; images?: string[]; history?: Entry[]; createdAt: string; assignedTo?: User; __v: number };
type Draft = {note: string; evidence: string[]};
const blank: Draft = {note: '', evidence: []};
const categoryLabels: Record<string,string> = {potholes:'Baches',street_lights:'Luminarias',green_areas:'Áreas verdes',garbage:'Basura',water:'Agua',infrastructure:'Infraestructura'};
const statusLabels: Record<string,string> = {pending:'Pendiente',in_progress:'En curso',resolved:'Resuelto',closed:'Cerrado'};
const priorityLabels: Record<string,string> = {low:'Baja',medium:'Media',high:'Alta',critical:'Crítica'};
const categoryName = (i: Incident) => i.categoryName || categoryLabels[i.category] || i.category;
const date = (value: string) => new Date(value).toLocaleDateString('es-BO', {day:'numeric',month:'short',timeZone:'America/La_Paz'});
const readFile = (file: File) => new Promise<string>((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('No se pudo leer la fotografía. Intenta adjuntarla de nuevo.')); reader.readAsDataURL(file); });
function State({value}: {value: string}) { return <span className={`tech-state ${value}`}>{value === 'pending' ? <Clock3 size={12}/> : value === 'in_progress' ? <Wrench size={12}/> : <Check size={12}/>}{statusLabels[value] || value}</span>; }

export default function TechnicianPanel() {
  const [items,setItems] = useState<Incident[]>([]);
  const [selected,setSelected] = useState<Incident>();
  const [drafts,setDrafts] = useState<Record<string,Draft>>({});
  const [loading,setLoading] = useState(true);
  const [detailLoading,setDetailLoading] = useState(false);
  const [saving,setSaving] = useState(false);
  const [savingTitle,setSavingTitle] = useState('Guardando avance');
  const [reading,setReading] = useState(false);
  const [error,setError] = useState('');
  const [message,setMessage] = useState('');
  const [filter,setFilter] = useState('all');
  const [search,setSearch] = useState('');
  const selectedId = useRef<string>();
  const request = useRef(0);
  const listRequest = useRef(0);
  const busy = useRef(false);
  const detailElement = useRef<HTMLElement>(null);
  const choose = useCallback(async (id: string, scroll = false) => {
    if (busy.current) return;
    const sequence = ++request.current;
    selectedId.current = id; setDetailLoading(true); setSelected(undefined); setError(''); setMessage('');
    if (scroll && window.innerWidth < 761) detailElement.current?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block:'start'});
    try { const item = await api<Incident>('/incidents/'+id); if (sequence === request.current) setSelected(item); }
    catch(e) { if (sequence === request.current) setError(e instanceof Error ? e.message : 'No se pudo abrir la tarea.'); }
    finally { if (sequence === request.current) setDetailLoading(false); }
  }, []);
  const load = useCallback(async () => {
    if (busy.current) return;
    const sequence = ++listRequest.current;
    setLoading(true); setError('');
    try {
      const data = await api<Incident[]>('/incidents?view=summary');
      if (sequence !== listRequest.current) return;
      setItems(data);
      const id = selectedId.current || new URLSearchParams(location.search).get('incident') || data.find(i=>i.status==='in_progress')?._id || data.find(i=>i.status==='pending')?._id || data[0]?._id;
      if (id) await choose(id);
    } catch(e) { if (sequence === listRequest.current) setError(e instanceof Error ? e.message : 'No se pudieron cargar tus tareas.'); }
    finally { if (sequence === listRequest.current) setLoading(false); }
  }, [choose]);
  useEffect(() => { const detailCounter = request, listCounter = listRequest; void load(); return () => { detailCounter.current++; listCounter.current++; }; }, [load]);
  const draft = selected ? drafts[selected._id] || blank : blank;
  const editDraft = (patch: Partial<Draft>) => { if (selected) setDrafts(all=>({...all,[selected._id]:{...(all[selected._id] || blank),...patch}})); };
  const changeStatus = async (next: string) => {
    if (!selected || busy.current) return;
    busy.current = true; setSaving(true); setSavingTitle(next === 'in_progress' ? 'Iniciando atención' : next === 'resolved' ? 'Resolviendo tarea' : 'Guardando avance'); setError(''); setMessage('');
    try {
      const updated = await api<Incident>(`/incidents/${selected._id}`, {method:'PUT',body:JSON.stringify({status:next || undefined,note:draft.note,evidence:draft.evidence,version:selected.__v})});
      setItems(all=>all.map(i=>i._id===updated._id ? updated : i)); setSelected(updated);
      setDrafts(all=>({...all,[updated._id]:blank}));
      setMessage(next === 'in_progress' ? 'Atención iniciada. Ya puedes registrar tu trabajo.' : next === 'resolved' ? 'Tarea resuelta. Administración revisará el cierre.' : 'Avance guardado correctamente.');
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo guardar el trabajo. Tu borrador se conserva.'); }
    finally { busy.current = false; setSaving(false); }
  };
  const addEvidence = async (files: FileList | null) => {
    if (!selected || !files?.length || busy.current) return;
    const id = selected._id, current = drafts[id] || blank;
    busy.current = true; setReading(true); setError('');
    try {
      if (files.length + current.evidence.length > 3) throw new Error('Puedes adjuntar hasta 3 fotografías. Quita una para elegir otra.');
      const values = await Promise.all(Array.from(files).map(file=>{ if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 5*1024*1024) throw new Error('Elige fotografías PNG, JPEG o WebP de hasta 5 MB cada una.'); return readFile(file); }));
      setDrafts(all=>({...all,[id]:{...(all[id] || blank),evidence:[...current.evidence,...values]}}));
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo adjuntar la fotografía.'); }
    finally { busy.current = false; setReading(false); }
  };
  const filtered = items.filter(i=>(filter==='all' || (filter==='done' ? ['resolved','closed'].includes(i.status) : i.status===filter)) && `${i.title} ${categoryName(i)}`.toLowerCase().includes(search.toLowerCase().trim()));
  const steps = [{key:'pending',name:'Pendientes',Icon:Clock3},{key:'in_progress',name:'En curso',Icon:Wrench},{key:'done',name:'Terminadas',Icon:ClipboardCheck}];
  const disabled = saving || reading;
  return <AppShell>
    <OperationDialog open={saving || reading} title={reading ? 'Preparando fotografías' : savingTitle} description={reading ? 'Estamos preparando los archivos seleccionados.' : 'Estamos registrando el avance de la tarea.'} />
    <header className="tech-heading"><div><h1>Mis tareas</h1><p>Revisa tu bandeja y registra el trabajo realizado.</p></div><div className="tech-heading-actions"><span className="tech-open-count">{loading ? 'Cargando tareas' : `${items.filter(i=>['pending','in_progress'].includes(i.status)).length} por atender`}</span><button className="tech-button" aria-label="Actualizar tareas" onClick={() => void load()} disabled={loading || disabled}><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/>Actualizar</button></div></header>
    {error && <div role="alert" className="tech-notice error"><Circle size={17}/><span>{error}</span><button disabled={disabled} onClick={()=>void load()}>Reintentar</button></div>}
    {message && <div role="status" className="tech-notice"><CheckCircle2 size={18}/><span>{message}</span></div>}
    <div className="tech-filters" aria-label="Filtrar tareas por estado">{steps.map(({key,name,Icon})=><button key={key} className="tech-filter" aria-pressed={filter===key} onClick={()=>setFilter(filter===key ? 'all' : key)}><span className="tech-filter-icon"><Icon size={20}/></span><span><strong>{loading ? '—' : items.filter(i=>key==='done' ? ['resolved','closed'].includes(i.status) : i.status===key).length}</strong><small>{name}</small></span></button>)}</div>
    <div className="tech-columns">
      <section aria-label="Tareas asignadas"><div className="tech-queue-title"><h2>Tu bandeja <span className="text-slate-400 font-normal text-sm">({filtered.length})</span></h2><button className="tech-all" onClick={()=>{setFilter('all');setSearch('');}}>Ver todas</button></div><div className="tech-search"><Search size={17}/><input aria-label="Buscar tareas" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por tarea o categoría"/></div>
        {loading ? <div role="status" className="tech-empty"><Loader2 className="animate-spin"/>Cargando tus tareas…</div> : filtered.length ? <div className="tech-task-list">{filtered.map(i=><button className="tech-task" key={i._id} aria-pressed={selectedId.current===i._id} disabled={disabled} onClick={()=>void choose(i._id,true)}><div className="tech-task-top"><span>#{i._id.slice(-6).toUpperCase()}</span><span>{date(i.createdAt)}</span></div><h3>{i.title}</h3><p className="tech-task-category">{categoryName(i)}</p><div className="tech-task-bottom"><State value={i.status}/><span className={`tech-priority ${i.priority}`}><ArrowUp size={12}/>{priorityLabels[i.priority] || i.priority}</span><ChevronRight size={15} className="text-slate-400"/></div></button>)}</div> : <div className="tech-empty"><ClipboardCheck size={32}/><strong>{items.length ? 'No hay coincidencias' : error ? 'No se pudieron cargar las tareas' : 'Tu bandeja está al día'}</strong>{items.length ? 'Prueba otra búsqueda o pulsa Ver todas.' : error ? 'Pulsa Reintentar para consultar tus asignaciones.' : 'Cuando recibas una asignación, aparecerá aquí.'}</div>}
      </section>
      <section ref={detailElement} aria-label="Detalle de tarea" className="tech-detail">
        {detailLoading ? <div role="status" className="tech-empty"><Loader2 className="animate-spin"/>Abriendo tarea…</div> : !selected ? <div className="tech-empty"><Wrench size={34}/><strong>Tu próxima intervención</strong>Selecciona una tarea para consultar el lugar y registrar tu trabajo.</div> : <>
          <div className="tech-detail-head"><div className="tech-detail-meta"><State value={selected.status}/><span>#{selected._id.slice(-6).toUpperCase()}</span><span className={`tech-priority ${selected.priority}`}><ArrowUp size={12}/>Prioridad {priorityLabels[selected.priority]}</span></div><h2>{selected.title}</h2></div>
          <div className="tech-detail-body"><div className="tech-location-strip"><MapPin size={17}/><div><span>Ubicación de atención</span><strong>{selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</strong></div><a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=17/${selected.latitude}/${selected.longitude}`}>Abrir mapa<ArrowUpRight size={13}/></a></div>
            <details className="tech-collapsible"><summary>Descripción, equipo y fotos del reporte</summary><div className="tech-support-details"><p>{selected.description}</p><p><UsersRound size={15}/><span>Cuadrilla: <strong>{selected.assignedTeam?.name || 'Asignación individual'}</strong> · {categoryName(selected)}</span></p>{(selected.images?.length || selected.image) ? <div className="tech-photos">{(selected.images?.length ? selected.images : [selected.image!]).map((src,n)=><SafeImage key={src} src={src} alt={`Foto del reporte ${n+1}`}/>)}</div> : <span className="tech-hint">El reporte no incluye fotografías.</span>}</div></details>
            {['pending','in_progress'].includes(selected.status) ? <section aria-label="Registrar atención"><h3 className="tech-section-label"><Wrench size={16}/>Tu intervención</h3><fieldset disabled={disabled} className="tech-editor"><label htmlFor="work-note">{selected.status==='pending' ? 'Observación inicial (opcional)' : '¿Qué trabajo realizaste?'}<textarea id="work-note" value={draft.note} onChange={e=>editDraft({note:e.target.value})} placeholder="Describe la inspección, el avance o la solución…"/></label><label className="tech-upload"><Camera size={24}/><span>{reading ? 'Preparando fotografías…' : 'Añadir fotografías'}<small>Hasta 3 imágenes · PNG, JPEG o WebP · 5 MB cada una</small></span><input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" disabled={disabled || draft.evidence.length>=3} onChange={e=>{void addEvidence(e.target.files);e.target.value='';}}/></label>{draft.evidence.length>0 && <div className="tech-evidence">{draft.evidence.map((src,n)=><div key={n}><img src={src} alt={`Evidencia ${n+1}`}/><button type="button" className="tech-remove" aria-label={`Quitar fotografía ${n+1}`} onClick={()=>editDraft({evidence:draft.evidence.filter((_,index)=>index!==n)})}><X size={14}/></button></div>)}</div>}<div className="tech-actions">{selected.status==='pending' ? <button className="tech-button primary" onClick={()=>void changeStatus('in_progress')}>{saving ? <Loader2 className="animate-spin" size={16}/> : <Play size={16}/>}Iniciar atención</button> : <><button className="tech-button" disabled={disabled || !draft.note.trim()} onClick={()=>void changeStatus('')}>Guardar avance</button><button className="tech-button success" disabled={disabled || !draft.note.trim() || draft.evidence.length===0} onClick={()=>void changeStatus('resolved')}>{saving ? <Loader2 className="animate-spin" size={16}/> : <CheckCircle2 size={16}/>}Resolver tarea</button></>}</div><p className="tech-hint">{selected.status==='pending' ? 'Inicia la atención cuando comiences a trabajar en el lugar.' : 'Para resolver, describe el trabajo y añade al menos una fotografía. Administración validará el cierre.'}</p></fieldset></section> : <div className="tech-complete"><CheckCircle2 size={22} className="shrink-0"/><div><strong>{selected.status==='resolved' ? 'Trabajo registrado' : 'Atención finalizada'}</strong><p>{selected.status==='resolved' ? 'La tarea está resuelta y espera la validación de administración.' : 'Puedes consultar los detalles y el historial de esta intervención.'}</p></div></div>}
            <details className="tech-collapsible tech-history"><summary><History size={16}/>Historial de intervención</summary>{selected.history?.length ? <ol className="tech-timeline">{[...selected.history].reverse().map((h,n)=><li key={`${h.changedAt}-${n}`}><strong>{statusLabels[h.status] || h.status}</strong><p>{h.note || 'Sin observación'}</p><small>{h.changedBy?.name || 'Usuario'} · {new Date(h.changedAt).toLocaleString('es-BO',{timeZone:'America/La_Paz'})}</small>{!!h.evidence?.length && <div className="tech-history-photos">{h.evidence.map((src,j)=><SafeImage key={src} src={src} alt={`Evidencia de intervención ${j+1}`}/>)}</div>}</li>)}</ol> : <p className="tech-hint">Los avances de esta tarea aparecerán aquí.</p>}</details>
          </div>
        </>}
      </section>
    </div>
  </AppShell>;
}
