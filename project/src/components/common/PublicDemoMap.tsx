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
  const visibleItems = items.filter(item => isInCochabamba(item.latitude,item.longitude));
  useEffect(() => {
    const controller = new AbortController();
    fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/incidents/public-map', {signal:controller.signal})
      .then(r => {if (!r.ok) throw Error('No se pudo consultar el mapa'); return r.json();})
      .then(data => setItems(data.items || []))
      .catch(e => {if (e.name !== 'AbortError') setError('El mapa de demostración no está disponible.');});
    return () => controller.abort();
  }, []);
  return <div id="mapa" className="landing-map" role="region" aria-label="Mapa público de demostración de Cochabamba">
    <div className="landing-map-view">
      <MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>
        {visibleItems.map(item => <CircleMarker key={item.id} center={[item.latitude,item.longitude]} radius={10} pathOptions={{color:'#fff',weight:3,fillColor:color[item.status] || '#2563EB',fillOpacity:1}}><Popup><strong>{item.title}</strong><br/>{item.categoryName} · {status[item.status] || item.status}</Popup></CircleMarker>)}
      </MapContainer>
      <div className="landing-map-note" role={error ? 'status' : undefined}>
        <p>{error ? 'Mapa temporalmente no disponible' : `${visibleItems.length} incidencias de demostración`}</p>
        <p>{error || 'Selecciona un punto para ver sus datos'}</p>
      </div>
    </div>
    <div className="landing-map-legend" aria-label="Estados de las incidencias">
      <span><i className="landing-map-dot is-pending" /> Recibido</span>
      <span><i className="landing-map-dot is-progress" /> En proceso</span>
      <span><i className="landing-map-dot is-finished" /> Finalizado</span>
    </div>
  </div>;
}
