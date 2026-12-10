import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import {CategoryBadge, IncidentMapLegend, IncidentMarker, IncidentProgress, StatusBadge} from '../components/common/IncidentMapVisuals';
import {statusVisuals} from '../lib/incidentMapVisuals';
import { AlertTriangle, CheckCircle2, ChevronDown, Clock3, HardDrive, History, Loader2, MapPin, RefreshCw, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import DuplicateCasePicker from '../components/admin/DuplicateCasePicker';
import SafeImage from '../components/common/SafeImage';
import OperationDialog from '../components/common/OperationDialog';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../lib/cochabambaBounds';

type User = { _id: string; name: string; email: string; role: string };
type Team = { _id:string; name:string; active:boolean; members: (User & {active:boolean})[] };
type Category = {code:string;name:string;active:boolean};
type HistoryEntry = { status: string; note?: string; evidence?: string[]; changedAt: string; changedBy?: User; team?: {name:string}; previousTeam?: {name:string} };
type Incident = { _id: string; title: string; description: string; category: string; status: string; priority: string; latitude: number; longitude: number; image?: string; images?: string[]; reportedBy: User; assignedTo?: User; assignedTeam?: Team; history?: HistoryEntry[]; createdAt: string; __v: number };
type Metrics = { total: number; pending: number; inProgress: number; resolved: number; closed: number; technicians: number; byCategory: { _id: string; count: number }[]; averageClosureDays: number | null };
type BackupStatus = {enabled:boolean;health:'disabled'|'running'|'failed'|'stale'|'recent';running:boolean;lastAttemptAt:string|null;lastSuccessAt:string|null;lastRunStatus:string;nextRunAt:string|null;retentionDays:number|null};
const categoryLabels: Record<string,string> = {potholes:'Baches',street_lights:'Luminarias',green_areas:'Áreas verdes',garbage:'Basura',water:'Agua',infrastructure:'Infraestructura'};
const labels: Record<string, string> = {...Object.fromEntries(Object.entries(statusVisuals).map(([key, value]) => [key, value.label])), low: 'Baja', medium: 'Media', high: 'Alta', critical: 'Crítica'};
function FocusMap({ incident }: { incident?: Incident }) { const map = useMap(); useEffect(() => { if (incident && isInCochabamba(incident.latitude, incident.longitude)) map.flyTo([incident.latitude, incident.longitude], 16); }, [incident, map]); return null; }

export default function AdminDashboard() {
  const [incidents, setIncidents] = useState<Incident[]>([]); const [technicians, setTechnicians] = useState<User[]>([]); const [metrics, setMetrics] = useState<Metrics | null>(null); const [selected, setSelected] = useState<Incident>();
  const [teams,setTeams]=useState<Team[]>([]); const [catalogCategories,setCatalogCategories]=useState<Category[]>([]); const [teamChoice,setTeamChoice]=useState(''); const [assigneeChoice,setAssigneeChoice]=useState('');
  const [category,setCategory] = useState(''); const [from,setFrom] = useState(''); const [to,setTo] = useState('');
  const [reason,setReason] = useState('');
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('all'); const [priority, setPriority] = useState('all'); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const [term, setTerm] = useState('');
  const [pagination, setPagination] = useState({ query: '', page: 1 });
  const [total, setTotal] = useState(0);
  const [revision, setRevision] = useState(0);
  const [listError, setListError] = useState('');
  const [syncError, setSyncError] = useState(false);
  const [backupStatus, setBackupStatus] = useState<BackupStatus|null>(null);
  const [backupStatusError, setBackupStatusError] = useState('');
  const [backupStatusLoading, setBackupStatusLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingTitle, setSavingTitle] = useState('Guardando cambios de la incidencia');
  const savingRef = useRef(false);
  const detailRequest = useRef(0);
  const selectedId = useRef<string>();
  const caseColumnRef = useRef<HTMLElement>(null);
  const initialSelection = useRef(false);
  const filterQuery = new URLSearchParams({ ...(term ? {search: term} : {}), ...(status !== 'all' ? {status} : {}), ...(priority !== 'all' ? {priority} : {}), ...(category ? {category} : {}), ...(from ? {from:from+'T00:00:00-04:00'} : {}), ...(to ? {to:to+'T23:59:59.999-04:00'} : {}) }).toString();
  const page = pagination.query === filterQuery ? pagination.page : 1;
  const pageCount = Math.max(1, Math.ceil(total / 20));
  useEffect(() => { setPagination(current => current.query === filterQuery ? current : { query: filterQuery, page: 1 }); }, [filterQuery]);
  useEffect(() => { const timer = setTimeout(() => setTerm(search.trim()), 300); return () => clearTimeout(timer); }, [search]);
  const selectIncident = useCallback(async (id: string, reveal = false) => {
    const request = ++detailRequest.current;
    selectedId.current = id;
    setDetailLoading(true); setSelected(undefined); setReason(''); setError('');
    try {
      const detail = await api<Incident>('/incidents/' + id);
      if (request === detailRequest.current) { setSelected(detail); setTeamChoice(detail.assignedTeam?._id || ''); setAssigneeChoice(detail.assignedTo?._id || ''); if(reveal && window.innerWidth < 1280) requestAnimationFrame(() => caseColumnRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})); }
    } catch (e) { if (request === detailRequest.current) setError(e instanceof Error ? e.message : 'No se pudo cargar el detalle'); }
    finally { if (request === detailRequest.current) setDetailLoading(false); }
  }, []);
  useEffect(() => () => { detailRequest.current++; }, []);
  useEffect(() => {
    let active=true;
    setBackupStatusLoading(true);setBackupStatusError('');
    api<BackupStatus>('/admin/backups/status').then(value=>{if(active)setBackupStatus(value);}).catch(error=>{if(active){setBackupStatus(null);setBackupStatusError(error instanceof Error?error.message:'No se pudo consultar el estado del respaldo.');}}).finally(()=>{if(active)setBackupStatusLoading(false);});
    return()=>{active=false;};
  },[revision]);
  useEffect(() => {
    let active = true;
    Promise.all([api<User[]>('/admin/technicians'), api<Team[]>('/catalogs/teams'), api<Category[]>('/catalogs/categories')])
      .then(([people, groups, categories]) => { if (active) { setTechnicians(people); setTeams(groups); setCatalogCategories(categories); } })
      .catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [revision]);
  useEffect(() => {
    let active = true;
    setLoading(true); setListError(''); setIncidents([]); setMetrics(null); setTotal(0);
    if (from && to && from > to) { setListError('La fecha Desde debe ser anterior o igual a Hasta.'); setLoading(false); return; }
    Promise.all([
      api<{items: Incident[]; total: number}>(`/incidents?view=summary&page=${page}&limit=20&${filterQuery}`),
      api<Metrics>('/admin/dashboard?' + filterQuery),
    ]).then(([result, stats]) => {
      if (!active) return;
      const lastPage = Math.max(1, Math.ceil(result.total / 20));
      if (page > lastPage) { setPagination({ query: filterQuery, page: lastPage }); return; }
      setIncidents(result.items); setTotal(result.total); setMetrics(stats); setSyncError(false);
      if (!initialSelection.current) {
        initialSelection.current = true;
        const id = new URLSearchParams(location.search).get('incident') || result.items[0]?._id;
        if (id) void selectIncident(id);
      }
    }).catch(e => { if (active) setListError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filterQuery, page, revision, selectIncident, from, to]);
  useEffect(() => {
    if (loading || saving || (from && to && from > to)) return;
    let active = true;
    let inFlight = false;
    const refresh = async () => {
      if (document.hidden || savingRef.current || inFlight) return;
      inFlight = true;
      try {
        const [result, stats] = await Promise.all([
          api<{items: Incident[]; total: number}>(`/incidents?view=summary&page=${page}&limit=20&${filterQuery}`),
          api<Metrics>('/admin/dashboard?' + filterQuery),
        ]);
        if (!active || savingRef.current) return;
        const lastPage = Math.max(1, Math.ceil(result.total / 20));
        if (page > lastPage) { setPagination({query: filterQuery, page: lastPage}); return; }
        setIncidents(result.items); setTotal(result.total); setMetrics(stats); setSyncError(false); setListError('');
      } catch { if (active && !savingRef.current) setSyncError(true); }
      finally { inFlight = false; }
    };
    const timer = window.setInterval(() => void refresh(), 10000);
    const onVisibility = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); };
  }, [filterQuery, page, from, to, loading, saving]);
  const load = () => { setError(''); setRevision(n => n + 1); if (selectedId.current) void selectIncident(selectedId.current); };
  const update = async (id: string, body: Record<string, unknown>) => {
    if (savingRef.current) return;
    savingRef.current = true; setSaving(true); setSavingTitle(body.status === 'rejected' ? 'Registrando rechazo' : body.status === 'duplicate' ? 'Marcando como duplicada' : body.status === 'closed' ? 'Cerrando incidencia' : 'Guardando cambios de la incidencia'); setMessage(''); setError('');
    try {
      const automaticNote = body.assignedTo !== undefined ? 'Asignación de responsable' : body.priority !== undefined ? 'Cambio de prioridad' : undefined;
      const updated = await api<Incident>(`/incidents/${id}`, { method: 'PUT', body: JSON.stringify({ ...body, note: automaticNote || reason.trim() || body.note, version: selected?.__v }) });
      setSelected(updated); setTeamChoice(updated.assignedTeam?._id || ''); setAssigneeChoice(updated.assignedTo?._id || ''); setReason('');
      setMessage('Cambios guardados correctamente.'); setRevision(n => n + 1);
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo guardar el cambio'); }
    finally { savingRef.current = false; setSaving(false); }
  };
  const categoryName=(code:string)=>catalogCategories.find(c=>c.code===code)?.name || categoryLabels[code] || code;
  const statusClass = (value: string) => value === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200' : value === 'in_progress' ? 'bg-blue-50 text-blue-700 border-blue-200' : value === 'resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200';
  const backupHealthLabel:Record<BackupStatus['health'],string>={disabled:'Desactivado',running:'En curso',failed:'Último intento fallido',stale:'Atrasado',recent:'Copia reciente'};
  const backupHealthClass=backupStatus?.health==='recent'?'border-emerald-200 bg-emerald-50 text-emerald-700':backupStatus?.health==='running'?'border-blue-200 bg-blue-50 text-blue-700':backupStatus?.health==='disabled'?'border-slate-200 bg-slate-100 text-slate-600':'border-amber-200 bg-amber-50 text-amber-800';
  const formatBackupTime=(value:string|null,emptyLabel='Sin registro')=>value?new Intl.DateTimeFormat('es-BO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/La_Paz'}).format(new Date(value)):emptyLabel;
  const cards: { name: string; value: string | number; Icon: LucideIcon }[] = [{ name: 'Total', value: metrics?.total ?? '—', Icon: AlertTriangle }, { name: 'Pendientes', value: metrics?.pending ?? '—', Icon: Clock3 }, { name: 'En progreso', value: metrics?.inProgress ?? '—', Icon: Loader2 }, { name: 'Resueltos', value: metrics?.resolved ?? '—', Icon: CheckCircle2 }, { name: 'Técnicos', value: metrics?.technicians ?? '—', Icon: Users }];
  return <DashboardLayout title="Panel administrativo" subtitle="Revisión, asignación y seguimiento de incidencias">
    <div className="space-y-6">
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}{message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</div>}
      {syncError && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">No se pudieron actualizar las incidencias. Conservamos la última información y volveremos a intentar.</div>}
      <div className="admin-overview"><div className="admin-counts" aria-label="Resumen de incidencias">{cards.map(({ name, value, Icon }) => <div key={name} className="admin-count"><Icon size={16} /><span>{name}</span><strong>{value}</strong></div>)}</div><Button aria-label="Actualizar panel administrativo" variant="outline" onClick={load} disabled={loading || saving || detailLoading} className="gap-2"><RefreshCw className={loading ? 'animate-spin' : ''} size={16} /><span>Actualizar</span></Button></div>
      <details className="admin-backup-disclosure rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <summary id="backup-status-title" className="flex cursor-pointer flex-wrap items-center justify-between gap-3 font-bold text-slate-900"><span className="inline-flex items-center gap-2"><HardDrive size={18} className="text-blue-700" /> Estado del respaldo local</span><span className="inline-flex items-center gap-2">{backupStatus&&<Badge variant="outline" className={backupHealthClass}>{backupHealthLabel[backupStatus.health]}</Badge>}<ChevronDown className="admin-backup-chevron" size={18} aria-hidden="true" /></span></summary>
        <p className="mt-3 text-sm text-slate-600">Consulta de solo lectura del programador diario de la API.</p>
        {backupStatusLoading?<p role="status" className="mt-4 text-sm text-slate-500">Consultando estado…</p>:backupStatusError?<p role="alert" className="mt-4 text-sm text-red-700">{backupStatusError}</p>:backupStatus&&<>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4"><div className="rounded-xl bg-slate-50 p-3"><span className="text-slate-500">Última copia exitosa</span><p className="mt-1 font-semibold text-slate-900">{formatBackupTime(backupStatus.lastSuccessAt,'Sin copia registrada')}</p></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-slate-500">Último intento en esta sesión</span><p className="mt-1 font-semibold text-slate-900">{formatBackupTime(backupStatus.lastAttemptAt,'Sin intentos registrados')}</p></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-slate-500">Próxima ejecución</span><p className="mt-1 font-semibold text-slate-900">{formatBackupTime(backupStatus.nextRunAt,'No programada')}</p></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-slate-500">Retención configurada</span><p className="mt-1 font-semibold text-slate-900">{backupStatus.retentionDays?`${backupStatus.retentionDays} días`:'No configurada'}</p></div></div>
          <p className="mt-3 text-xs leading-5 text-slate-500">{backupStatus.health==='disabled'?'La programación está desactivada en este entorno.':backupStatus.health==='failed'?'El último intento falló; la API volverá a intentarlo según su programación.':backupStatus.health==='stale'?'No se registra una copia exitosa durante las últimas 24 horas.':backupStatus.health==='running'?'La API está creando una copia en este momento.':'La última copia exitosa está dentro de las últimas 24 horas.'} Este indicador no confirma una restauración ni sustituye la supervisión externa.</p>
        </>}
      </details>
      <details className="admin-advanced"><summary>Indicadores y filtros por período</summary><div className="admin-advanced-content"><p>Período horario: America/La_Paz</p><div className="admin-date-filters"><label>Desde<input aria-label="Fecha desde" type="date" value={from} onChange={e=>setFrom(e.target.value)} /></label><label>Hasta<input aria-label="Fecha hasta" type="date" value={to} onChange={e=>setTo(e.target.value)} /></label><label>Categoría<select aria-label="Categoría" value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas</option>{catalogCategories.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}</select></label></div><p>Tiempo medio hasta validación: <strong>{metrics?.averageClosureDays == null ? 'Sin casos cerrados en este período' : metrics.averageClosureDays.toFixed(2)+' días'}</strong></p>{!!metrics?.byCategory.length&&<p>Por categoría: {metrics.byCategory.map(c=>`${categoryName(c._id)}: ${c.count}`).join(' · ')}</p>}</div></details>
      <div className="admin-workspace grid xl:grid-cols-[1.2fr_.8fr] gap-6">
        <section className="admin-list-column rounded-2xl border bg-white shadow-sm overflow-hidden"><div className="border-b p-4"><h2 className="font-bold text-slate-900">Incidencias</h2><div className="mt-3 grid sm:grid-cols-3 gap-2"><Input aria-label="Buscar incidencias" placeholder="Buscar título o descripción" value={search} onChange={(e) => setSearch(e.target.value)} /><select aria-label="Filtrar por estado" className="h-10 rounded-md border px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">Todos los estados</option>{['pending','in_progress','resolved','closed','rejected','duplicate'].map(k=>[k,labels[k]]).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select><select aria-label="Filtrar por prioridad" className="h-10 rounded-md border px-3 text-sm" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="all">Todas las prioridades</option>{['low','medium','high'].map(k=>[k,labels[k]]).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div></div>
          {listError ? <div role="alert" className="p-6 text-red-700">{listError}<Button variant="outline" className="ml-3" onClick={load}>Reintentar consulta</Button></div> : loading ? <div role="status" aria-label="Cargando incidencias" className="p-8 text-center text-slate-500"><Loader2 className="mx-auto animate-spin" /></div> : incidents.length === 0 ? <div className="p-8 text-center text-slate-500">No hay incidencias para estos filtros.</div> : <div aria-label="Resultados de incidencias" className="divide-y max-h-[32rem] overflow-y-auto">{incidents.map((i) => <button key={i._id} disabled={saving} onClick={() => void selectIncident(i._id,true)} className={`w-full p-4 text-left hover:bg-slate-50 ${selected?._id === i._id ? 'bg-blue-50/70' : ''}`}><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-slate-900">{i.title}</p><p className="mt-1 text-xs text-slate-500">{categoryName(i.category)} · {i.reportedBy?.name || 'Ciudadano'} · {new Date(i.createdAt).toLocaleString('es-BO', {timeZone:'America/La_Paz'})}</p></div><Badge className={statusClass(i.status)}>{labels[i.status] || i.status}</Badge></div><div className="mt-2 flex gap-2"><Badge variant="outline">Prioridad {labels[i.priority]}</Badge><span className="text-xs text-slate-500">{i.assignedTo ? `Asignado a ${i.assignedTo.name}` : 'Sin asignar'}</span></div></button>)}</div>}
          <nav aria-label="Paginación de incidencias" className="border-t p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p aria-live="polite">{loading ? 'Consultando…' : listError ? 'Consulta no disponible' : total ? `${(page - 1) * 20 + 1}–${Math.min(page * 20, total)} de ${total} incidencias` : '0 incidencias'}</p>
            <div className="flex items-center gap-3"><Button variant="outline" disabled={loading || !!listError || page <= 1} onClick={() => setPagination({query: filterQuery, page: page - 1})}>Anterior</Button>
            <span>Página {page} de {pageCount}</span><Button variant="outline" disabled={loading || !!listError || page >= pageCount} onClick={() => setPagination({query: filterQuery, page: page + 1})}>Siguiente</Button></div>
          </nav>
        </section>
        <section ref={caseColumnRef} className="admin-case-column"><details className="admin-map-disclosure"><summary>Ver mapa de las incidencias</summary><p>El mapa muestra la página actual; el caso seleccionado se conserva al cambiarla.</p><div className="h-[340px] overflow-hidden rounded-2xl border bg-white"><MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} className="h-full w-full"><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><FocusMap incident={selected} />{incidents.filter(i => isInCochabamba(i.latitude, i.longitude)).map((i) => <IncidentMarker key={i._id} item={i} selected={i._id === selected?._id} onSelect={() => { if (!savingRef.current) void selectIncident(i._id,true); }}><Popup><div className="incident-popup"><CategoryBadge category={i.category} name={categoryName(i.category)}/><strong>{i.title}</strong><StatusBadge status={i.status}/></div></Popup></IncidentMarker>)}</MapContainer></div><IncidentMapLegend items={incidents.filter(i => isInCochabamba(i.latitude, i.longitude)).map(i=>({...i,categoryName:categoryName(i.category)}))}/></details>
          {detailLoading ? <div role="status" className="rounded-2xl border bg-white p-8">Cargando detalle…</div> : selected ? <div className="rounded-2xl border bg-white p-5 shadow-sm space-y-4"><div className="flex justify-between gap-3"><div><p className="text-xs text-slate-500">Caso seleccionado</p><h2 className="text-xl font-bold text-slate-900">{selected.title}</h2></div><Badge className={statusClass(selected.status)}>{labels[selected.status]}</Badge></div><CategoryBadge category={selected.category} name={categoryName(selected.category)}/><IncidentProgress status={selected.status}/><details className="admin-report-details"><summary>Descripción, ubicación y fotos</summary><div className="admin-report-extra"><p>{selected.description}</p><p className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} className="text-blue-600" /> {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</p>{selected.images?.[0] || selected.image ? <SafeImage src={selected.images?.[0] || selected.image} alt="Evidencia del reporte" className="h-32 w-full rounded-xl object-contain bg-slate-100" /> : <p className="text-xs text-slate-500">Sin fotografías adjuntas.</p>}</div></details>{['pending','in_progress','resolved'].includes(selected.status) && <fieldset disabled={saving} className="admin-case-actions"><legend>Gestión del caso{saving ? ' · Guardando…' : ''}</legend>{selected.status !== 'resolved' && <details key={selected._id} className="admin-assignment" open><summary>Asignación y prioridad <span>Cuadrilla: {selected.assignedTeam?.name || 'individual'} · Técnico: {selected.assignedTo?.name || 'sin asignar'} · Prioridad: {labels[selected.priority]}</span></summary><label className="block">Cuadrilla para la asignación<select aria-label="Cuadrilla para la asignación" className="border p-2 w-full rounded" value={teamChoice} onChange={e=>{setTeamChoice(e.target.value);setAssigneeChoice('');}}><option value="">Asignación individual</option>{teams.filter(t=>t.active).map(t=><option key={t._id} value={t._id}>{t.name}</option>)}</select></label><p className="text-xs">Elige un técnico y confirma la asignación.</p><div className="grid sm:grid-cols-2 gap-2"><label className="text-xs font-semibold text-slate-600">Asignar técnico<select aria-label="Asignar técnico" className="mt-1 w-full rounded-md border p-2 text-sm" value={assigneeChoice} onChange={(e) => setAssigneeChoice(e.target.value)}><option value="" disabled>Selecciona un técnico</option>{technicians.filter(t=>!teamChoice || teams.find(g=>g._id===teamChoice)?.members.some(m=>m._id===t._id)).map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}</select></label><label className="text-xs font-semibold text-slate-600">Prioridad<select className="mt-1 w-full rounded-md border p-2 text-sm" disabled={!['pending','in_progress'].includes(selected.status)} value={selected.priority} onChange={(e) => update(selected._id, { priority: e.target.value })}>{['low', 'medium', 'high'].map((p) => <option key={p} value={p}>{labels[p]}</option>)}</select></label></div><Button type="button" className="mx-3 mt-3" disabled={!assigneeChoice || (assigneeChoice === (selected.assignedTo?._id || '') && teamChoice === (selected.assignedTeam?._id || ''))} onClick={() => void update(selected._id, {assignedTo: assigneeChoice, assignedTeam: teamChoice || null})}>Confirmar asignación</Button></details>}<label className="block">{selected.status === 'resolved' ? 'Motivo del cierre' : 'Motivo para rechazar o marcar duplicado'}<Input value={reason} onChange={e=>setReason(e.target.value)} placeholder={selected.status === 'resolved' ? 'Explica la validación del cierre' : 'Explica el rechazo o la duplicidad'} /></label>{selected.status === 'pending' && <details className="admin-duplicate"><summary>Buscar caso principal para duplicado</summary><DuplicateCasePicker key={selected._id} incidentId={selected._id} category={selected.category} disabled={!reason.trim() || saving} onChoose={id => void update(selected._id, {status: 'duplicate', duplicateOf: id})} /></details>}{selected.status === 'pending' && <Button disabled={!reason.trim()} onClick={()=>update(selected._id,{status:'rejected'})}>Rechazar con motivo</Button>}{selected.status === 'resolved' && <Button disabled={!reason.trim()} className="w-full bg-slate-800" onClick={() => update(selected._id, { status: 'closed', note: 'Cierre administrativo validado' })}><CheckCircle2 size={16} /> Cerrar incidencia</Button>}</fieldset>}<details className="admin-history"><summary><History size={16} />Historial del caso</summary>{selected.history?.length ? <ol className="mt-2 space-y-2">{selected.history.map((h, index) => <li key={`${h.changedAt}-${index}`} className="rounded-lg bg-slate-50 p-2 text-xs"><b>{labels[h.status] || h.status}</b> · {h.note || 'Sin observación'} {h.team ? '· Cuadrilla: '+h.team.name : ''}<br /><span className="text-slate-500">{h.changedBy?.name || 'Usuario'} · {new Date(h.changedAt).toLocaleString('es-BO', {timeZone:'America/La_Paz'})}</span><div className="flex gap-2 mt-2">{h.evidence?.map((src,n)=><img key={n} src={src} alt="Evidencia sintética o de intervención" className="h-24 w-32 object-contain rounded" />)}</div></li>)}</ol> : <p className="mt-2 text-xs text-slate-500">Sin historial.</p>}</details></div> : <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">Selecciona una incidencia para ver el detalle.</div>}
        </section>
      </div>
    </div>
    <OperationDialog open={saving} title={savingTitle} description="Estamos guardando los cambios de administración." />
  </DashboardLayout>;
}
