import {MapContainer, Popup, TileLayer} from 'react-leaflet';
import {CategoryBadge, FitIncidentBounds, IncidentMapLegend, IncidentMarker, IncidentProgress} from './IncidentMapVisuals';
import 'leaflet/dist/leaflet.css';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../../lib/cochabambaBounds';
import type {PublicIncident} from '../../lib/publicExplorer';
import {usePublicIncidents} from '../../hooks/usePublicIncidents';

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
      <MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={13} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} scrollWheelZoom={scrollWheelZoom} className="h-full w-full">
        <FitIncidentBounds items={visibleItems}/>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'/>
        {visibleItems.map(item => <IncidentMarker key={item.id} item={item}><Popup><div className="incident-popup"><CategoryBadge category={item.category} name={item.categoryName}/><strong>{item.title}</strong><IncidentProgress status={item.status}/></div></Popup></IncidentMarker>)}
      </MapContainer>
      <div className="landing-map-note" role={errorMessage || loading ? 'status' : undefined}>
        <p>{errorMessage ? 'Mapa no disponible temporalmente' : loading ? 'Cargando reportes' : 'Mapa de demostración'}</p>
        <p>{errorMessage || (loading ? 'Consultando los puntos públicos.' : visibleItems.length ? 'Selecciona un punto para consultar el reporte' : 'No hay puntos de demostración disponibles.')}</p>
      </div>
    </div>
    <IncidentMapLegend items={visibleItems}/>
  </div>;
}
