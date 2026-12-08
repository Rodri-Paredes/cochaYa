import {CircleMarker, MapContainer, Popup, TileLayer} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../../lib/cochabambaBounds';
import type {PublicIncident} from '../../lib/publicExplorer';
import {usePublicIncidents} from '../../hooks/usePublicIncidents';

const status: Record<string,string> = {pending:'Recibido',in_progress:'En proceso',resolved:'Finalizado',closed:'Validado',rejected:'Rechazado',duplicate:'Duplicado'};
const color: Record<string,string> = {pending:'#E6A211',in_progress:'#2563EB',resolved:'#059669',closed:'#0D9488',rejected:'#B4233C',duplicate:'#64748B'};

type PublicDemoMapProps = {
  scrollWheelZoom?: boolean;
  items?: PublicIncident[];
  loading?: boolean;
  error?: string;
};

export default function PublicDemoMap({scrollWheelZoom = false, items: providedItems, loading: providedLoading, error: providedError}: PublicDemoMapProps) {
  const internal = usePublicIncidents(providedItems === undefined);
  const items = providedItems ?? internal.items;
  const loading = providedItems === undefined ? internal.loading : Boolean(providedLoading);
  const errorMessage = providedItems === undefined ? internal.error : providedError || '';
  const visibleItems = items.filter(item => isInCochabamba(item.latitude,item.longitude));
  return <div id="mapa" className="landing-map" role="region" aria-label="Mapa público de demostración de Cochabamba">
    <div className="landing-map-view">
      <MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom={scrollWheelZoom} className="h-full w-full">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>
        {visibleItems.map(item => <CircleMarker key={item.id} center={[item.latitude,item.longitude]} radius={10} pathOptions={{color:'#fff',weight:3,fillColor:color[item.status] || '#2563EB',fillOpacity:1}}><Popup><strong>{item.title}</strong><br/>{item.categoryName} · {status[item.status] || item.status}</Popup></CircleMarker>)}
      </MapContainer>
      <div className="landing-map-note" role={errorMessage || loading ? 'status' : undefined}>
        <p>{errorMessage ? 'Mapa no disponible temporalmente' : loading ? 'Cargando reportes' : 'Mapa de demostración'}</p>
        <p>{errorMessage || (loading ? 'Consultando los puntos públicos.' : visibleItems.length ? 'Selecciona un punto para consultar el reporte' : 'No hay puntos de demostración disponibles.')}</p>
      </div>
    </div>
    <div className="landing-map-legend" aria-label="Estados de las incidencias">
      <span><i className="landing-map-dot is-pending" /> Recibido</span>
      <span><i className="landing-map-dot is-progress" /> En proceso</span>
      <span><i className="landing-map-dot is-finished" /> Finalizado</span>
    </div>
  </div>;
}
