import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Bell,Check,RefreshCw} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import {api,getSession} from '../lib/api';
import {localDate,labels} from './MyReportsPage';
type Notice={_id:string;incident:string;title:string;body:string;status:string;createdAt:string;readAt:string|null};
type Feed={items:Notice[];total:number;unread:number;page:number;limit:number};
export default function NotificationsPage(){
 const [feed,setFeed]=useState<Feed>({items:[],total:0,unread:0,page:1,limit:30}),[page,setPage]=useState(1),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const load=async()=>{try{setFeed(await api<Feed>('/notifications?page='+page));setError('');}catch(e){setError((e as Error).message);}finally{setLoading(false);}};
 useEffect(()=>{load();const timer=setInterval(()=>{if(!document.hidden)load();},30000);return()=>clearInterval(timer);},[page]);
 async function read(id:string){try{await api('/notifications/'+id+'/read',{method:'PUT'});await load();}catch(e){setError((e as Error).message);}}
 const route=getSession()?.role==='citizen'?'/my-reports':getSession()?.role==='technician'?'/technician':'/admin';
 return <DashboardLayout title="Avisos de seguimiento" subtitle="Actualizaciones de tus incidencias · sincronización cada 30 segundos"><div className="max-w-4xl space-y-4"><div className="flex justify-between items-center"><p className="flex items-center gap-2"><Bell size={20}/> {feed.unread} sin leer</p><button onClick={load} className="border bg-white p-3 rounded-lg flex gap-2"><RefreshCw size={18}/>Actualizar avisos</button></div>{error&&<p role="alert" className="text-red-700">{error}</p>}{loading?<p>Cargando…</p>:feed.items.map(n=><article key={n._id} className={`p-5 border rounded-xl ${n.readAt?'bg-white':'bg-emerald-50 border-emerald-200'}`}><h2 className="font-bold">{n.title}</h2><p className="text-sm text-emerald-800">{labels[n.status]}</p><p className="my-2">{n.body}</p><time className="text-xs text-slate-500">{localDate(n.createdAt)}</time><div className="flex gap-5 mt-3"><Link to={route+'?incident='+n.incident} className="text-emerald-800 underline">Ver incidencia</Link>{!n.readAt&&<button onClick={()=>read(n._id)} className="flex gap-1 text-sm"><Check size={18}/>Marcar como leído</button>}</div></article>)}{!loading&&!feed.items.length&&<p className="bg-white border p-8 rounded-xl">No hay avisos para mostrar.</p>}<div className="flex justify-between"><button disabled={page===1} onClick={()=>setPage(p=>p-1)}>Anterior</button><p>Página {page}</p><button disabled={page*feed.limit>=feed.total} onClick={()=>setPage(p=>p+1)}>Siguiente</button></div></div></DashboardLayout>;
}
