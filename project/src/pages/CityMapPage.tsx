import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, LoaderCircle, MapPin, RefreshCw } from 'lucide-react';
import { CircleMarker, MapContainer, Popup, ScaleControl, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import { formatIncidentDate, incidentStatusLabels, type RealIncident } from '../lib/incidentPresentation';
import { COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba } from '../lib/cochabambaBounds';

const categoryLabels: Record<string, string> = {
  potholes: 'Baches',
  street_lights: 'Alumbrado público',
  green_areas: 'Áreas verdes',
  garbage: 'Basura',
  water: 'Agua',
  infrastructure: 'Infraestructura',
};

const markerColors: Record<string, string> = {
  pending: '#c47a13',
  in_progress: '#2862d7',
  resolved: '#178260',
  closed: '#178260',
  rejected: '#b64d43',
  duplicate: '#7456a8',
};

const statusLabel = (status: string) => incidentStatusLabels[status] || status;
const categoryLabel = (category: string) => categoryLabels[category] || category.replace(/_/g, ' ');

function FocusSelectedIncident({ incident }: { incident?: RealIncident }) {
  const map = useMap();
  useEffect(() => {
    if (incident && isInCochabamba(incident.latitude, incident.longitude)) {
      map.flyTo([incident.latitude, incident.longitude], 16, { duration: 0.55, easeLinearity: 0.3 });
    }
  }, [incident, map]);
  return null;
}

export default function CityMapPage() {
  const [items, setItems] = useState<RealIncident[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const reports = await api<RealIncident[]>('/incidents?view=summary');
      setItems(reports);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo cargar el mapa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const visibleItems = useMemo(
    () => items.filter((incident) => isInCochabamba(incident.latitude, incident.longitude)),
    [items],
  );
  const selectedIncident = visibleItems.find((incident) => incident._id === selectedId);
  const statusCounts = useMemo(() => visibleItems.reduce<Record<string, number>>((counts, incident) => {
    counts[incident.status] = (counts[incident.status] || 0) + 1;
    return counts;
  }, {}), [visibleItems]);

  return (
    <DashboardLayout title="Mapa de incidencias" subtitle="Explora los reportes registrados dentro del área urbana de Cochabamba.">
      <div className="city-map-page">
        <section className="city-map-summary" aria-label="Resumen del mapa">
          <div className="city-map-summary-main">
            <div className="city-map-area-label"><MapPin size={16} aria-hidden="true" /><span>Cochabamba, Bolivia</span><span className="city-map-area-divider" aria-hidden="true" /><span>Área de cobertura</span></div>
            <div className="city-map-summary-title">
              <div><h2>Incidencias en el mapa</h2><p>Selecciona un marcador para consultar y abrir un reporte.</p></div>
              <Link className="city-map-all-reports" to="/my-reports"><FileText size={16} aria-hidden="true" /><span>Mis reportes</span><ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="city-map-summary-footer">
            <div className="city-map-count"><strong>{loading ? '—' : visibleItems.length}</strong><span>{visibleItems.length === 1 ? 'reporte en el área' : 'reportes en el área'}</span></div>
            <div className="city-map-legend" aria-label="Estados del mapa">
              {Object.entries(incidentStatusLabels).filter(([status]) => statusCounts[status]).map(([status, label]) => (
                <span key={status}><i style={{ backgroundColor: markerColors[status] || '#718096' }} />{label}</span>
              ))}
              {!loading && visibleItems.length === 0 && <span><i className="city-map-legend-neutral" />Sin incidencias</span>}
            </div>
          </div>
        </section>

        {error && <div role="alert" className="city-map-error"><span>{error}</span><button type="button" onClick={() => void load()} disabled={loading}><RefreshCw size={15} />Reintentar</button></div>}

        <section className="city-map-card" aria-label="Mapa de Cochabamba">
          <div className="city-map-card-header"><span><MapPin size={16} aria-hidden="true" /> Cobertura urbana de Cochabamba</span><span>Acerca el mapa para explorar los puntos</span></div>
          <div className="city-map-viewport">
            <MapContainer
              center={COCHABAMBA_CENTER}
              zoom={14}
              minZoom={14}
              maxZoom={18}
              maxBounds={COCHABAMBA_BOUNDS}
              maxBoundsViscosity={1}
              zoomControl={false}
              scrollWheelZoom
              className="city-map-canvas"
            >
              <FocusSelectedIncident incident={selectedIncident} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={19}
              />
              <ZoomControl position="bottomright" />
              <ScaleControl position="bottomleft" imperial={false} />
              {visibleItems.map((incident) => {
                const color = markerColors[incident.status] || '#718096';
                const isSelected = incident._id === selectedId;
                return (
                  <CircleMarker
                    key={incident._id}
                    center={[incident.latitude, incident.longitude]}
                    radius={isSelected ? 12 : 9}
                    pathOptions={{ color: '#ffffff', weight: 3, opacity: 1, fillColor: color, fillOpacity: 0.96 }}
                    eventHandlers={{ click: () => setSelectedId(incident._id) }}
                  >
                    <Popup className="city-map-popup" minWidth={240} maxWidth={280}>
                      <div className="city-map-popup-content">
                        <div className="city-map-popup-status"><i style={{ backgroundColor: color }} />{statusLabel(incident.status)}</div>
                        <h3>{incident.title}</h3>
                        <p className="city-map-popup-category">{categoryLabel(incident.category)}<span aria-hidden="true"> · </span>{formatIncidentDate(incident.createdAt)}</p>
                        <Link className="city-map-popup-action" to={`/my-reports?incident=${encodeURIComponent(incident._id)}`}>
                          Ver reporte completo<ArrowUpRight size={15} aria-hidden="true" />
                        </Link>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
            {loading && <div className="city-map-loading" role="status"><LoaderCircle className="city-map-spin" size={18} />Cargando incidencias</div>}
            {!loading && visibleItems.length === 0 && <div className="city-map-empty"><MapPin size={20} /><strong>Aún no hay reportes en esta zona</strong><span>Los nuevos reportes aparecerán aquí.</span></div>}
          </div>
          <footer className="city-map-card-footer"><span><i />Cada marcador corresponde a un reporte dentro del área de cobertura.</span><span>Mapa base: OpenStreetMap</span></footer>
        </section>
      </div>
    </DashboardLayout>
  );
}
