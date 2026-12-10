import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../../lib/api';
import {labels} from '../../lib/incidentPresentation';
import {Button} from '../ui/button';

type Incident={_id:string;title:string;category:string;status:string;createdAt:string;assignedTo?:{name:string}};
export default function DailyIncidentBreakdown({date,category,status,onClose}:{date:string;category:string;status:string;onClose:()=>void}){
 const [page,setPage]=useState(1),[data,setData]=useState<{items:Incident[];total:number}>({items:[],total:0}),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>setPage(1),[date,category,status]);
 useEffect(()=>{let active=true;const query=new URLSearchParams({view:'summary',page:String(page),limit:'20',from:`${date}T00:00:00-04:00`,to:`${date}T23:59:59.999-04:00`,...(category?{category}:{}),...(status?{status}:{})});setLoading(true);api<{items:Incident[];total:number}>(`/incidents?${query}`).then(value=>{if(active){setData(value);setError('');}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[date,category,status,page]);
 return <section className="rounded-2xl border bg-white p-5" aria-label={`Reportes registrados el ${date}`}><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Reportes del {date}</h2><p className="text-sm text-slate-600">{data.total} registros con los filtros actuales</p></div><Button variant="outline" onClick={onClose}>Cerrar detalle</Button></div>
  {error&&<p role="alert" className="mt-3 text-red-700">{error}</p>}{loading?<p role="status" className="mt-3">Cargando reportes…</p>:<div className="mt-3 space-y-2">{data.items.map(item=><Link key={item._id} to={`/admin?incident=${encodeURIComponent(item._id)}`} className="block rounded-xl border p-3 hover:bg-slate-50"><strong>{item.title}</strong><p className="text-sm text-slate-600">{labels[item.status]||item.status} · {item.assignedTo?.name||'Sin responsable'} · {new Date(item.createdAt).toLocaleTimeString('es-BO',{timeZone:'America/La_Paz'})}</p></Link>)}{!data.items.length&&<p>No hay reportes para esta fecha.</p>}</div>}
  {data.total>20&&<nav className="mt-3 flex items-center justify-between" aria-label="Páginas del día"><Button variant="outline" disabled={page<=1||loading} onClick={()=>setPage(page-1)}>Anterior</Button><span>{page} de {Math.ceil(data.total/20)}</span><Button variant="outline" disabled={page>=Math.ceil(data.total/20)||loading} onClick={()=>setPage(page+1)}>Siguiente</Button></nav>}
 </section>;
}
