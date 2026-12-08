import {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {CircleMarker, MapContainer, Popup, TileLayer, useMap} from 'react-leaflet';
import {AlertCircle, Check, ChevronRight, LocateFixed, MapPin, RefreshCw, Search, SlidersHorizontal} from 'lucide-react';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER} from '../lib/cochabambaBounds';
import {filterPublicIncidents, publicCategoryName, type PublicIncident} from '../lib/publicExplorer';
import {getSession} from '../lib/api';
import {usePublicIncidents} from '../hooks/usePublicIncidents';
import 'leaflet/dist/leaflet.css';
import '../styles/public-explorer.css';

const statusLabels: Record<string, string> = {
  pending: 'Recibido',
  in_progress: 'En proceso',
  resolved: 'Finalizado por técnico',
  closed: 'Cierre validado',
  rejected: 'Rechazado',
  duplicate: 'Duplicado',
};

const statusColors: Record<string, string> = {
  pending: '#d99a20',
  in_progress: '#2865d8',
  resolved: '#13836e',
  closed: '#0e766e',
  rejected: '#b44950',
  duplicate: '#78869a',
};

const statusClass = (status: string) => status.replace(/[^a-z_]/g, '');
const readableStatus = (status: string) => statusLabels[status] || status.replace(/_/g, ' ');

function MapSelection({items, selectedId, onSelect}: {
  items: PublicIncident[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const map = useMap();
  const selected = items.find((item) => item.id === selectedId);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => map.invalidateSize());
    return () => window.cancelAnimationFrame(frame);
  }, [map]);

  useEffect(() => {
    if (selected) map.flyTo([selected.latitude, selected.longitude], Math.max(map.getZoom(), 16), {duration: 0.5});
  }, [map, selected]);

  return <>
    {items.map((item) => {
      const active = item.id === selectedId;
      return <CircleMarker
        key={item.id}
        center={[item.latitude, item.longitude]}
        radius={active ? 11 : 8}
        pathOptions={{color: '#fff', weight: active ? 4 : 2.5, fillColor: statusColors[item.status] || '#2865d8', fillOpacity: 1}}
        eventHandlers={{click: () => onSelect(item.id)}}
      >
        <Popup>
          <div className="explorer-popup">
            <strong>{item.title}</strong>
            <span>{publicCategoryName(item)}</span>
            <span className={`explorer-status explorer-status-${statusClass(item.status)}`}>
              <i />{readableStatus(item.status)}
            </span>
          </div>
        </Popup>
      </CircleMarker>;
    })}
  </>;
}

function RecenterMap() {
  const map = useMap();
  return <button className="explorer-recenter" type="button" onClick={() => map.flyTo(COCHABAMBA_CENTER, 14, {duration: 0.45})} aria-label="Volver a centrar el mapa">
    <LocateFixed size={17} strokeWidth={1.9} />
  </button>;
}

export default function PublicExplorerPage() {
  const {items, loading, error, retry} = usePublicIncidents();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const session = getSession();

  const categories = useMemo(() => [...new Set(items.map(publicCategoryName))].sort((a, b) => a.localeCompare(b, 'es')), [items]);
  const statuses = useMemo(() => [...new Set(items.map((item) => item.status))], [items]);
  const visibleItems = useMemo(() => filterPublicIncidents(items, {query, category, status}), [items, query, category, status]);
  const filtersActive = Boolean(query.trim() || category || status);

  useEffect(() => {
    if (selectedId && !visibleItems.some((item) => item.id === selectedId)) setSelectedId(null);
  }, [selectedId, visibleItems]);

  const reportPath = session?.role === 'citizen' ? '/report' : session?.role === 'admin' ? '/admin' : session?.role === 'technician' ? '/technician' : '/login';
  const reportLabel = session?.role === 'citizen' ? 'Nuevo reporte' : session ? 'Abrir mi panel' : 'Reportar un problema';
  const accountPath = session ? '/profile' : '/login';
  const accountLabel = session ? 'Mi cuenta' : 'Ingresar';

  const clearFilters = () => {
    setQuery('');
    setCategory('');
    setStatus('');
    setSelectedId(null);
  };

  return <div className="public-explorer">
    <header className="explorer-header">
      <Link className="explorer-brand" to="/" aria-label="cochaYa!, inicio">
        <span className="explorer-brand-mark"><MapPin size={19} strokeWidth={2.2} /></span>
        <span>cochaYa<span>!</span></span>
      </Link>
      <div className="explorer-location"><MapPin size={15} /><span>Cochabamba, Bolivia</span></div>
      <div className="explorer-header-actions">
        <Link className="explorer-account-link" to={accountPath}>{accountLabel}</Link>
        <Link className="explorer-report-link" to={reportPath}>{reportLabel}<ChevronRight size={16} /></Link>
      </div>
    </header>

    <main className="explorer-main">
      <section className="explorer-toolbar" aria-labelledby="explorer-title">
        <div className="explorer-heading-row">
          <div>
            <h1 id="explorer-title">Reportes de la ciudad</h1>
            <p>Explora incidencias registradas en el área de cobertura.</p>
          </div>
          <span className="explorer-demo-tag">Demostración académica</span>
        </div>

        <div className="explorer-controls">
          <label className="explorer-search">
            <Search size={17} aria-hidden="true" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título o categoría" aria-label="Buscar por título o categoría" />
          </label>
          <label className="explorer-select-wrap">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <select aria-label="Filtrar por categoría" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">Todas las categorías</option>
              {categories.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <label className="explorer-select-wrap explorer-status-select">
            <select aria-label="Filtrar por estado" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">Todos los estados</option>
              {statuses.map((value) => <option key={value} value={value}>{readableStatus(value)}</option>)}
            </select>
          </label>
          {filtersActive && <button className="explorer-clear" type="button" onClick={clearFilters}>Limpiar</button>}
        </div>
      </section>

      <section className="explorer-workspace" aria-label="Mapa y lista de reportes">
        <div className="explorer-map-panel">
          <div className="explorer-map-canvas" role="region" aria-label="Mapa de reportes públicos de Cochabamba">
            <MapContainer
              center={COCHABAMBA_CENTER}
              zoom={14}
              minZoom={14}
              maxZoom={18}
              maxBounds={COCHABAMBA_BOUNDS}
              maxBoundsViscosity={1}
              scrollWheelZoom
              className="explorer-leaflet"
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
              <MapSelection items={visibleItems} selectedId={selectedId} onSelect={setSelectedId} />
              <RecenterMap />
            </MapContainer>
            <div className="explorer-map-note"><MapPin size={14} /><span>Área urbana de demostración; no representa un límite municipal oficial.</span></div>
            <div className="explorer-map-credit">Datos sintéticos</div>
          </div>
          <div className="explorer-map-legend" aria-label="Leyenda de estados">
            <span><i className="explorer-legend-dot is-pending" />Recibido</span>
            <span><i className="explorer-legend-dot is-progress" />En proceso</span>
            <span><i className="explorer-legend-dot is-finished" />Finalizado</span>
          </div>
        </div>

        <aside className="explorer-results" aria-label="Resultados del mapa">
          <div className="explorer-results-heading">
            <div><h2>Reportes</h2><p>{loading ? 'Consultando datos disponibles' : error ? 'No se pudo actualizar la lista' : `${visibleItems.length} ${visibleItems.length === 1 ? 'resultado' : 'resultados'}`}</p></div>
            {!loading && !error && <span className="explorer-result-count" aria-label={`${visibleItems.length} ${visibleItems.length === 1 ? 'resultado' : 'resultados'}`}>{visibleItems.length}</span>}
          </div>

          {loading && <div className="explorer-message" role="status"><span className="explorer-spinner" />Cargando reportes públicos…</div>}
          {!loading && error && <div className="explorer-message explorer-error" role="alert"><AlertCircle size={18} /><p>{error}</p><button type="button" onClick={retry}><RefreshCw size={14} />Reintentar</button></div>}
          {!loading && !error && visibleItems.length === 0 && <div className="explorer-message explorer-empty"><Search size={19} /><strong>{items.length ? 'No hay resultados con estos filtros' : 'Aún no hay reportes públicos'}</strong><p>{items.length ? 'Prueba otra búsqueda o limpia los filtros.' : 'Los datos de demostración aparecerán aquí cuando estén disponibles.'}</p>{filtersActive && <button type="button" onClick={clearFilters}>Limpiar filtros</button>}</div>}

          {!loading && !error && visibleItems.length > 0 && <ul className="explorer-result-list">
            {visibleItems.map((item) => {
              const active = item.id === selectedId;
              return <li key={item.id}>
                <button className={`explorer-result${active ? ' is-selected' : ''}`} type="button" onClick={() => setSelectedId(item.id)} aria-pressed={active}>
                  <span className={`explorer-result-marker explorer-status-${statusClass(item.status)}`}><i /></span>
                  <span className="explorer-result-copy"><strong>{item.title}</strong><span>{publicCategoryName(item)}</span></span>
                  <span className={`explorer-status-label explorer-status-${statusClass(item.status)}`}><i />{readableStatus(item.status)}</span>
                  {active && <Check className="explorer-selected-check" size={15} aria-label="Seleccionado" />}
                </button>
              </li>;
            })}
          </ul>}
          <p className="explorer-privacy-note">La vista pública usa datos sintéticos y no muestra información personal.</p>
        </aside>
      </section>

      <p className="explorer-academic-note">cochaYa! es un proyecto académico y no representa un canal oficial del Gobierno Municipal.</p>
    </main>
  </div>;
}
