import {useEffect,useState} from 'react';
import {MapContainer,TileLayer,CircleMarker,Popup} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import DashboardLayout from '../components/layout/DashboardLayout';
import {api} from '../lib/api';
import {labels,type RealIncident} from '../lib/incidentPresentation';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../lib/cochabambaBounds';
export default function CityMapPage(){const [items,setItems]=useState<RealIncident[]>([]),[error,setError]=useState('');useEffect(()=>{api<RealIncident[]>('/incidents?view=summary').then(setItems).catch(e=>setError(e.message));},[]);return <DashboardLayout title="Mapa de incidencias" subtitle="Reportes autorizados dentro del área de cobertura de Cochabamba">{error&&<p role="alert" className="mb-4">{error}</p>}<div className="h-[65vh] overflow-hidden rounded-2xl border bg-white"><MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} className="h-full"><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>{items.filter(i=>isInCochabamba(i.latitude,i.longitude)).map(i=><CircleMarker key={i._id} center={[i.latitude,i.longitude]}><Popup>{i.title}<br/>{labels[i.status]}</Popup></CircleMarker>)}</MapContainer></div></DashboardLayout>;}
