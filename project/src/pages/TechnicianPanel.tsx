import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Camera, Check, CheckCircle2, ChevronRight, Circle, Clock3, ClipboardCheck, History, Loader2, MapPin, Play, RefreshCw, Search, UsersRound, Wrench, X } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { api } from '../lib/api';
import SafeImage from '../components/common/SafeImage';
import OperationDialog from '../components/common/OperationDialog';
import { preparePhotoForApi } from '../lib/preparePhoto';
import IncidentMapDialog from '../components/common/IncidentMapDialog';
import {CategoryBadge} from '../components/common/IncidentMapVisuals';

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
  const [syncError,setSyncError] = useState(false);
  const [message,setMessage] = useState('');
  const [filter,setFilter] = useState('all');
  const [search,setSearch] = useState('');
  const [term,setTerm] = useState('');
  const [category,setCategory] = useState('');
  const [categories,setCategories] = useState<{code:string;name:string}[]>([]);
  const [page,setPage] = useState(1);
  const [total,setTotal] = useState(0);
  const [mapOpen,setMapOpen] = useState(false);
  const [mapIncident,setMapIncident] = useState<Incident>();
  const selectedId = useRef<string>();
  const request = useRef(0);
  const listRequest = useRef(0);
  const manualListLoading = useRef(false);
  const busy = useRef(false);
  const detailElement = useRef<HTMLElement>(null);
  const listQuery = new URLSearchParams({view:'summary',page:String(page),limit:'20',...(filter!=='all'?{status:filter}:{}),...(category?{category}:{}),...(term?{search:term}:{})}).toString();
  useEffect(() => { const timer = window.setTimeout(() => setTerm(search.trim()), 300); return () => window.clearTimeout(timer); }, [search]);
  useEffect(() => { setPage(1); }, [term,filter,category]);
  useEffect(() => { api<{code:string;name:string}[]>('/catalogs/categories').then(setCategories).catch(() => {}); }, []);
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
    manualListLoading.current = true;
    const sequence = ++listRequest.current;
    setLoading(true); setError('');
    try {
      const data = await api<{items:Incident[];total:number}>(`/incidents?${listQuery}`);
      if (sequence !== listRequest.current) return;
      const lastPage=Math.max(1,Math.ceil(data.total/20));if(page>lastPage){setPage(lastPage);return;}
      setItems(data.items); setTotal(data.total); setSyncError(false);
      const id = selectedId.current || new URLSearchParams(location.search).get('incident') || data.items.find(i=>i.status==='in_progress')?._id || data.items.find(i=>i.status==='pending')?._id || data.items[0]?._id;
      if (id) await choose(id);
    } catch(e) { if (sequence === listRequest.current) setError(e instanceof Error ? e.message : 'No se pudieron cargar tus tareas.'); }
    finally { manualListLoading.current = false; if (sequence === listRequest.current) setLoading(false); }
  }, [choose,listQuery,page]);
  useEffect(() => { const detailCounter = request, listCounter = listRequest; void load(); return () => { detailCounter.current++; listCounter.current++; }; }, [load]);
  useEffect(() => {
    let active = true;
    let inFlight = false;
    const refresh = async () => {
      if (document.hidden || busy.current || inFlight || manualListLoading.current) return;
      inFlight = true;
      const sequence = ++listRequest.current;
      try {
        const data = await api<{items:Incident[];total:number}>(`/incidents?${listQuery}`);
        if (active && sequence === listRequest.current && !busy.current) { setItems(data.items); setTotal(data.total); setSyncError(false); }
      } catch { if (active && sequence === listRequest.current) setSyncError(true); }
      finally { inFlight = false; }
    };
    const timer = window.setInterval(() => void refresh(), 10000);
    const onVisibility = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [listQuery]);
  const draft = selected ? drafts[selected._id] || blank : blank;
  const editDraft = (patch: Partial<Draft>) => { if (selected) setDrafts(all=>({...all,[selected._id]:{...(all[selected._id] || blank),...patch}})); };
  const changeStatus = async (next: string) => {
    if (!selected || busy.current) return;
    listRequest.current++;
    busy.current = true; setSaving(true); setSavingTitle(next === 'in_progress' ? 'Iniciando atención' : next === 'resolved' ? 'Resolviendo tarea' : 'Guardando avance'); setError(''); setMessage('');
    try {
      const updated = await api<Incident>(`/incidents/${selected._id}`, {method:'PUT',body:JSON.stringify({status:next || undefined,note:draft.note,evidence:draft.evidence,version:selected.__v})});
      setItems(all=>all.map(i=>i._id===updated._id ? updated : i)); setSelected(updated);
      setDrafts(all=>({...all,[updated._id]:blank}));
      setMessage(next === 'in_progress' ? 'Atención iniciada. Ya puedes registrar tu trabajo.' : next === 'resolved' ? 'Tarea resuelta. Administración revisará el cierre.' : 'Avance guardado. Sus fotos están en el historial. Para resolver, escribe el resultado y adjunta una foto de cierre.');
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo guardar el trabajo. Tu borrador se conserva.'); }
    finally { busy.current = false; setSaving(false); }
  };
  const addEvidence = async (files: FileList | null) => {
    if (!selected || !files?.length || busy.current) return;
    const id = selected._id, current = drafts[id] || blank;
    busy.current = true; setReading(true); setError('');
    try {
      if (files.length + current.evidence.length > 3) throw new Error('Puedes adjuntar hasta 3 fotografías. Quita una para elegir otra.');
      const values: string[] = [];
      for (const file of Array.from(files)) values.push(await preparePhotoForApi(file));
      setDrafts(all=>({...all,[id]:{...(all[id] || blank),evidence:[...current.evidence,...values]}}));
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo adjuntar la fotografía.'); }
    finally { busy.current = false; setReading(false); }
  };
  const filtered = items;
  const steps = [{key:'pending',name:'Pendientes',Icon:Clock3},{key:'in_progress',name:'En curso',Icon:Wrench},{key:'done',name:'Terminadas',Icon:ClipboardCheck}];
  const disabled = saving || reading || loading;
  return <AppShell>
    <IncidentMapDialog open={mapOpen} onOpenChange={setMapOpen} items={items} onSelect={id => void choose(id,true)} title={mapIncident ? 'Ubicación de la tarea' : 'Mapa de mis tareas'} focusIncident={mapIncident} />
    <OperationDialog open={saving || reading} title={reading ? 'Preparando fotografías' : savingTitle} description={reading ? 'Estamos preparando los archivos seleccionados.' : 'Estamos registrando el avance de la tarea.'} />
    <header className="tech-heading"><div><h1>Mis tareas</h1><p>Revisa tu bandeja y registra el trabajo realizado.</p></div><div className="tech-heading-actions"><span className="tech-open-count">{loading ? 'Cargando tareas' : `${total} en esta consulta`}</span><button className="tech-button" onClick={() => { setMapIncident(undefined); setMapOpen(true); }}><MapPin size={16}/>Ver mapa</button><button className="tech-button" aria-label="Actualizar tareas" onClick={() => void load()} disabled={loading || disabled}><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/>Actualizar</button></div></header>
    {error && <div role="alert" className="tech-notice error"><Circle size={17}/><span>{error}</span><button disabled={disabled} onClick={()=>void load()}>Reintentar</button></div>}
    {syncError && <div role="status" className="tech-notice error"><Circle size={17}/><span>No se pudieron actualizar las tareas. Conservamos la última información; volveremos a intentar.</span><button disabled={disabled} onClick={()=>void load()}>Actualizar</button></div>}
    {message && <div role="status" className="tech-notice"><CheckCircle2 size={18}/><span>{message}</span></div>}
    <div className="tech-filters" aria-label="Filtrar tareas por estado">{steps.map(({key,name,Icon})=><button key={key} className="tech-filter" aria-pressed={filter===key} onClick={()=>setFilter(filter===key ? 'all' : key)}><span className="tech-filter-icon"><Icon size={20}/></span><span>{filter===key&&<strong>{total}</strong>}<small>{name}</small></span></button>)}</div>
    <div className="tech-columns">
      <section aria-label="Tareas asignadas"><div className="tech-queue-title"><h2>Tu bandeja <span className="text-slate-400 font-normal text-sm">({total})</span></h2><button className="tech-all" onClick={()=>{setFilter('all');setSearch('');setCategory('');}}>Ver todas</button></div><div className="tech-search"><Search size={17}/><input aria-label="Buscar tareas" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar por tarea o categoría"/></div><label className="block mt-2 text-sm">Categoría<select className="block w-full rounded border p-2" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas</option>{categories.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label>
        {loading ? <div role="status" className="tech-empty"><Loader2 className="animate-spin"/>Cargando tus tareas…</div> : filtered.length ? <div className="tech-task-list">{filtered.map(i=><button className="tech-task" key={i._id} aria-pressed={selectedId.current===i._id} disabled={disabled} onClick={()=>void choose(i._id,true)}><div className="tech-task-top"><span>#{i._id.slice(-6).toUpperCase()}</span><span>{date(i.createdAt)}</span></div><h3>{i.title}</h3><div className="tech-task-category"><CategoryBadge category={i.category} name={categoryName(i)}/></div><div className="tech-task-bottom"><State value={i.status}/><span className={`tech-priority ${i.priority}`}><ArrowUp size={12}/>{priorityLabels[i.priority] || i.priority}</span><ChevronRight size={15} className="text-slate-400"/></div></button>)}</div> : <div className="tech-empty"><ClipboardCheck size={32}/><strong>{error ? 'No se pudieron cargar las tareas' : 'No hay tareas en esta consulta'}</strong>{error ? 'Pulsa Reintentar para consultar tus asignaciones.' : 'Prueba otra búsqueda o pulsa Ver todas.'}</div>}
        {total>20&&<nav className="mt-3 flex items-center justify-between gap-2" aria-label="Páginas de tareas"><button className="tech-button" disabled={page<=1||loading} onClick={()=>setPage(page-1)}>Anterior</button><span className="text-sm">{page} de {Math.ceil(total/20)}</span><button className="tech-button" disabled={page>=Math.ceil(total/20)||loading} onClick={()=>setPage(page+1)}>Siguiente</button></nav>}
      </section>
      <section ref={detailElement} aria-label="Detalle de tarea" className="tech-detail">
        {detailLoading ? <div role="status" className="tech-empty"><Loader2 className="animate-spin"/>Abriendo tarea…</div> : !selected ? <div className="tech-empty"><Wrench size={34}/><strong>Tu próxima intervención</strong>Selecciona una tarea para consultar el lugar y registrar tu trabajo.</div> : <>
          <div className="tech-detail-head"><div className="tech-detail-meta"><State value={selected.status}/><span>#{selected._id.slice(-6).toUpperCase()}</span><span className={`tech-priority ${selected.priority}`}><ArrowUp size={12}/>Prioridad {priorityLabels[selected.priority]}</span></div><h2>{selected.title}</h2></div>
          <div className="tech-detail-body"><div className="tech-location-strip"><MapPin size={17}/><div><span>Ubicación de atención</span><strong>{selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</strong></div><button type="button" onClick={()=>{setMapIncident(selected);setMapOpen(true);}}>Ver mapa</button></div>
            <details className="tech-collapsible"><summary>Descripción, equipo y fotos del reporte</summary><div className="tech-support-details"><p>{selected.description}</p><p><UsersRound size={15}/><span>Cuadrilla: <strong>{selected.assignedTeam?.name || 'Asignación individual'}</strong> · {categoryName(selected)}</span></p>{(selected.images?.length || selected.image) ? <div className="tech-photos">{(selected.images?.length ? selected.images : [selected.image!]).map((src,n)=><SafeImage key={src} src={src} alt={`Foto del reporte ${n+1}`}/>)}</div> : <span className="tech-hint">El reporte no incluye fotografías.</span>}</div></details>
            {['pending','in_progress'].includes(selected.status) ? <section aria-label="Registrar atención"><h3 className="tech-section-label"><Wrench size={16}/>Tu intervención</h3><fieldset disabled={disabled} className="tech-editor"><label htmlFor="work-note">{selected.status==='pending' ? 'Observación inicial (opcional)' : '¿Qué trabajo realizaste?'}<textarea id="work-note" value={draft.note} onChange={e=>editDraft({note:e.target.value})} placeholder="Describe la inspección, el avance o la solución…"/></label><label className="tech-upload"><Camera size={24}/><span>{reading ? 'Preparando fotografías…' : 'Añadir fotografías'}<small>Hasta 3 imágenes · PNG, JPEG o WebP · se ajustan automáticamente</small></span><input type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" disabled={disabled || draft.evidence.length>=3} onChange={e=>{void addEvidence(e.target.files);e.target.value='';}}/></label>{draft.evidence.length>0 && <div className="tech-evidence">{draft.evidence.map((src,n)=><div key={n}><img src={src} alt={`Evidencia ${n+1}`}/><button type="button" className="tech-remove" aria-label={`Quitar fotografía ${n+1}`} onClick={()=>editDraft({evidence:draft.evidence.filter((_,index)=>index!==n)})}><X size={14}/></button></div>)}</div>}<div className="tech-actions">{selected.status==='pending' ? <button className="tech-button primary" onClick={()=>void changeStatus('in_progress')}>{saving ? <Loader2 className="animate-spin" size={16}/> : <Play size={16}/>}Iniciar atención</button> : <><button className="tech-button" disabled={disabled || !draft.note.trim()} onClick={()=>void changeStatus('')}>Guardar avance</button><button className="tech-button success" disabled={disabled || !draft.note.trim() || draft.evidence.length===0} onClick={()=>void changeStatus('resolved')}>{saving ? <Loader2 className="animate-spin" size={16}/> : <CheckCircle2 size={16}/>}Resolver tarea</button></>}</div><p className="tech-hint">{selected.status==='pending' ? 'Inicia la atención cuando comiences a trabajar en el lugar.' : 'Para guardar un avance, describe el trabajo. Para resolver, describe el resultado y adjunta una foto de cierre; las fotos de avances están en el historial.'}</p></fieldset></section> : <div className="tech-complete"><CheckCircle2 size={22} className="shrink-0"/><div><strong>{selected.status==='resolved' ? 'Trabajo registrado' : 'Atención finalizada'}</strong><p>{selected.status==='resolved' ? 'La tarea está resuelta y espera la validación de administración.' : 'Puedes consultar los detalles y el historial de esta intervención.'}</p></div></div>}
            <details className="tech-collapsible tech-history"><summary><History size={16}/>Historial de intervención</summary>{selected.history?.length ? <ol className="tech-timeline">{[...selected.history].reverse().map((h,n)=><li key={`${h.changedAt}-${n}`}><strong>{statusLabels[h.status] || h.status}</strong><p>{h.note || 'Sin observación'}</p><small>{h.changedBy?.name || 'Usuario'} · {new Date(h.changedAt).toLocaleString('es-BO',{timeZone:'America/La_Paz'})}</small>{!!h.evidence?.length && <div className="tech-history-photos">{h.evidence.map((src,j)=><SafeImage key={src} src={src} alt={`Evidencia de intervención ${j+1}`}/>)}</div>}</li>)}</ol> : <p className="tech-hint">Los avances de esta tarea aparecerán aquí.</p>}</details>
          </div>
        </>}
      </section>
    </div>
  </AppShell>;
}
