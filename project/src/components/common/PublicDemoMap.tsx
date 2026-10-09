import {useEffect, useState} from 'react';
import {CircleMarker, MapContainer, Popup, TileLayer} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../../lib/cochabambaBounds';

type Marker = {id: string; title: string; categoryName: string; status: string; latitude: number; longitude: number};
const status: Record<string,string> = {pending:'Recibido',in_progress:'En proceso',resolved:'Finalizado',closed:'Validado',rejected:'Rechazado',duplicate:'Duplicado'};
const color: Record<string,string> = {pending:'#E6A211',in_progress:'#2563EB',resolved:'#059669',closed:'#0D9488',rejected:'#B4233C',duplicate:'#64748B'};

export default function PublicDemoMap() {
  const [items,setItems] = useState<Marker[]>([]);
  const [error,setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/incidents/public-map', {signal:controller.signal})
      .then(r => {if (!r.ok) throw Error('No se pudo consultar el mapa'); return r.json();})
      .then(data => setItems(data.items || []))
      .catch(e => {if (e.name !== 'AbortError') setError('El mapa de demostración no está disponible.');});
    return () => controller.abort();
  }, []);
  return <div id="mapa" className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-2xl">
    <div className="relative h-[340px] md:h-[440px]">
      <MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>
        {items.filter(item => isInCochabamba(item.latitude,item.longitude)).map(item => <CircleMarker key={item.id} center={[item.latitude,item.longitude]} radius={10} pathOptions={{color:'#fff',weight:3,fillColor:color[item.status] || '#2563EB',fillOpacity:1}}><Popup><strong>{item.title}</strong><br/>{item.categoryName} · {status[item.status] || item.status}</Popup></CircleMarker>)}
      </MapContainer>
      <div className="pointer-events-none absolute right-3 top-3 z-[500] max-w-[70%] rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-md">
        <p className="text-xs font-bold text-slate-900">Cochabamba · área urbana de demostración</p>
        <p className="text-[11px] text-slate-600">{error || `${items.length} incidencias sintéticas · toca un marcador`}</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-1 bg-white px-4 py-3 text-xs text-slate-600"><span><b className="text-amber-600">●</b> Recibido</span><span><b className="text-blue-600">●</b> En proceso</span><span><b className="text-emerald-600">●</b> Finalizado</span></div>
  </div>;
}
