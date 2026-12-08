import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock3, FileText, LoaderCircle, MapPin, Plus, RefreshCw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { api } from '../lib/api';
import { formatIncidentDate, incidentStatusLabels, type RealIncident } from '../lib/incidentPresentation';
import IncidentMapDialog from '../components/common/IncidentMapDialog';

const categoryLabels: Record<string, string> = {
  potholes: 'Baches',
  street_lights: 'Alumbrado público',
  green_areas: 'Áreas verdes',
  garbage: 'Basura',
  water: 'Agua',
  infrastructure: 'Infraestructura',
};

const statusLabel = (status: string) => incidentStatusLabels[status] || status;
const categoryLabel = (category: string) => categoryLabels[category] || category.replace(/_/g, ' ');
const statusDescription: Record<string, string> = {
  pending: 'Recibimos tu reporte. Podrás seguir aquí los cambios de atención.',
  in_progress: 'El equipo técnico está atendiendo esta incidencia.',
  resolved: 'El equipo técnico terminó su trabajo. Administración revisará el cierre.',
  closed: 'La atención y el cierre de este reporte fueron validados.',
  rejected: 'Este reporte fue rechazado. Consulta el motivo en el historial.',
  duplicate: 'Este reporte se identificó como duplicado. Consulta el historial.',
};

export default function MyReportsPage() {
  const [items, setItems] = useState<RealIncident[]>([]);
  const [selected, setSelected] = useState<RealIncident>();
  const [selectedId, setSelectedId] = useState('');
  const [listError, setListError] = useState('');
  const [detailError, setDetailError] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<{code:string;name:string}[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [term, setTerm] = useState('');
  const [mapOpen, setMapOpen] = useState(new URLSearchParams(window.location.search).get('map') === '1');
  const [mapFocus, setMapFocus] = useState<RealIncident>();
  const selectionRef = useRef('');
  const listRequest = useRef(0);
  const detailRequest = useRef(0);
  const mounted = useRef(false);
  const initialIncidentId = useRef(new URLSearchParams(window.location.search).get('incident') || '');

  useEffect(() => { api<{code:string;name:string}[]>('/catalogs/categories').then(setCategories).catch(() => {}); }, []);

  useEffect(() => { const timer = window.setTimeout(() => setTerm(search.trim()), 300); return () => window.clearTimeout(timer); }, [search]);
  useEffect(() => { setPage(1); }, [term, status, category]);

  const loadDetail = useCallback(async (id: string) => {
    const requestId = ++detailRequest.current;
    setDetailLoading(true);
    setDetailError('');
    try {
      const incident = await api<RealIncident>(`/incidents/${id}`);
      if (mounted.current && requestId === detailRequest.current && selectionRef.current === id) {
        setSelected(incident);
      }
    } catch (cause) {
      if (mounted.current && requestId === detailRequest.current && selectionRef.current === id) {
        setDetailError((cause as Error).message);
      }
    } finally {
      if (mounted.current && requestId === detailRequest.current) setDetailLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    const requestId = ++listRequest.current;
    setLoading(true);
    setListError('');
    try {
      const query = new URLSearchParams({view:'summary',page:String(page),limit:'20',...(term?{search:term}:{}),...(status?{status}:{}),...(category?{category}:{})});
      const data = await api<{items:RealIncident[];total:number}>(`/incidents?${query}`);
      if (!mounted.current || requestId !== listRequest.current) return;
      const lastPage = Math.max(1, Math.ceil(data.total / 20));
      if (page > lastPage) { setPage(lastPage); return; }
      setItems(data.items);
      setTotal(data.total);

      if (!selectionRef.current) selectionRef.current = initialIncidentId.current;
      const id = selectionRef.current;
      if (id && (data.items.some((incident) => incident._id === id) || id === initialIncidentId.current)) {
        setSelectedId(id);
        await loadDetail(id);
      }
    } catch (cause) {
      if (mounted.current && requestId === listRequest.current) setListError((cause as Error).message);
    } finally {
      if (mounted.current && requestId === listRequest.current) setLoading(false);
    }
  }, [loadDetail, page, term, status, category]);

  useEffect(() => {
    mounted.current = true;
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 30000);
    return () => {
      mounted.current = false;
      listRequest.current += 1;
      detailRequest.current += 1;
      window.clearInterval(timer);
    };
  }, [load]);

  const openDetail = (id: string) => {
    selectionRef.current = id;
    setSelectedId(id);
    setSelected(undefined);
    setDetailError('');
    void loadDetail(id);
  };

  const backToList = () => {
    selectionRef.current = '';
    initialIncidentId.current = '';
    detailRequest.current += 1;
    setSelectedId('');
    setSelected(undefined);
    setDetailError('');
    setDetailLoading(false);
    const url = new URL(window.location.href);
    url.searchParams.delete('incident');
    window.history.replaceState(window.history.state, '', url);
  };

  const filteredItems = items;
  const history = selected ? [...selected.history].sort((a, b) => Date.parse(b.changedAt) - Date.parse(a.changedAt)) : [];
  const latestChange = history[0];

  return (
    <DashboardLayout title="Mis reportes" subtitle="Consulta el estado y los avances de tus incidencias.">
      <div className={`reports-page${selectedId ? ' has-selection' : ''}`}>
        <IncidentMapDialog open={mapOpen} onOpenChange={setMapOpen} items={items} onSelect={openDetail} title={mapFocus ? 'Ubicación del reporte' : 'Mapa de mis reportes'} focusIncident={mapFocus} />
        <div className="reports-toolbar" aria-label="Buscar y filtrar reportes">
          <label className="reports-search">
            <Search aria-hidden="true" size={18} />
            <Input
              aria-label="Buscar reportes por título"
              placeholder="Buscar por título"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <div className="reports-filter-row">
            <label className="reports-status-filter"><span>Categoría</span><select aria-label="Filtrar categoría" value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas</option>{categories.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}</select></label>
            <label className="reports-status-filter">
              <span>Estado</span>
              <select aria-label="Filtrar estado" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">Todos</option>
                {Object.entries(incidentStatusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="reports-tool-actions">
            <Button variant="outline" onClick={() => { setMapFocus(undefined); setMapOpen(true); }}><MapPin size={16}/>Ver mapa</Button>
            <Button className="reports-refresh" variant="outline" onClick={() => void load()} disabled={loading}>
              <RefreshCw size={16} className={loading && items.length > 0 ? 'reports-spinning' : ''} />
              <span>Actualizar</span>
            </Button>
          </div>
          <Button asChild className="reports-new-report">
            <Link to="/report"><Plus size={17} /><span>Nuevo reporte</span></Link>
          </Button>
        </div>

        {listError && (
          <div role="alert" className="reports-alert">
            <span>{listError}. Conservamos la última consulta.</span>
            <Button variant="outline" onClick={() => void load()} disabled={loading}>Reintentar</Button>
          </div>
        )}

        <div className={`reports-workspace${selectedId ? ' has-selection' : ''}`} data-mobile-detail-open={Boolean(selectedId)}>
          <section className="reports-list-panel" aria-label="Lista de reportes">
            <div className="reports-list-heading">
              <div>
                <h2>Reportes</h2>
                <p>{loading && items.length === 0 ? 'Cargando tus reportes' : `${total} ${total === 1 ? 'resultado' : 'resultados'}`}</p>
              </div>
              <FileText size={19} aria-hidden="true" />
            </div>

            {loading && items.length === 0 ? (
              <div className="reports-state" role="status"><LoaderCircle className="reports-spinning" size={22} /><span>Cargando reportes…</span></div>
            ) : total === 0 && !search && !status && !category ? (
              <div className="reports-state reports-empty">
                <FileText size={25} aria-hidden="true" />
                <strong>Aún no tienes reportes</strong>
                <span>Cuando registres una incidencia, podrás consultar aquí sus avances.</span>
                <Button asChild variant="outline"><Link to="/report"><Plus size={16} />Registrar un reporte</Link></Button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="reports-state reports-empty">
                <Search size={24} aria-hidden="true" />
                <strong>No encontramos resultados</strong>
                <span>Prueba con otro título, estado o categoría.</span>
                <Button variant="ghost" onClick={() => { setSearch(''); setStatus(''); setCategory(''); }}>Limpiar filtros</Button>
              </div>
            ) : (
              <div className="reports-list" aria-label="Resultados de búsqueda">
                {filteredItems.map((incident) => (
                  <button
                    key={incident._id}
                    type="button"
                    aria-label={`Abrir reporte: ${incident.title}, ${statusLabel(incident.status)}`}
                    aria-pressed={selectedId === incident._id}
                    onClick={() => openDetail(incident._id)}
                    className="reports-list-item"
                  >
                    <span className={`reports-status-pill ${incident.status}`}>
                      <span aria-hidden="true" />{statusLabel(incident.status)}
                    </span>
                    <strong>{incident.title}</strong>
                    <span className="reports-item-meta">
                      <span>{categoryLabel(incident.category)}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={incident.createdAt}>{formatIncidentDate(incident.createdAt)}</time>
                    </span>
                  </button>
                ))}
              </div>
            )}
            {total > 20 && <nav className="flex items-center justify-between gap-2 border-t p-3" aria-label="Páginas de reportes"><Button variant="outline" disabled={page<=1||loading} onClick={() => setPage(page-1)}>Anterior</Button><span className="text-sm">Página {page} de {Math.ceil(total/20)}</span><Button variant="outline" disabled={page>=Math.ceil(total/20)||loading} onClick={() => setPage(page+1)}>Siguiente</Button></nav>}
          </section>

          <section className="reports-detail-panel" aria-label="Detalle del reporte" aria-live="polite">
            {selectedId && (
              <Button variant="ghost" className="reports-back" onClick={backToList}>
                <ArrowLeft size={17} />Volver a mis reportes
              </Button>
            )}
            {detailLoading ? (
              <div role="status" className="reports-state reports-detail-state"><LoaderCircle className="reports-spinning" size={24} /><strong>Abriendo reporte</strong><span>Estamos cargando el detalle y sus avances.</span></div>
            ) : detailError ? (
              <div className="reports-state reports-detail-state reports-empty">
                <FileText size={25} aria-hidden="true" />
                <strong>No pudimos abrir este reporte</strong>
                <span>{detailError}</span>
                <Button onClick={() => void loadDetail(selectedId)}>Reintentar</Button>
              </div>
            ) : selected ? (
              <article className="reports-detail">
                <header className="reports-detail-header">
                  <p className="reports-detail-category">{categoryLabel(selected.category)}<span aria-hidden="true"> · </span>Registrado el {formatIncidentDate(selected.createdAt)}</p>
                  <h2>{selected.title}</h2>
                  <div className="reports-current-state">
                    <span className={`reports-status-pill ${selected.status}`}><span aria-hidden="true" />{statusLabel(selected.status)}</span>
                    <p>{statusDescription[selected.status] || 'Consulta el historial para conocer los cambios del reporte.'}</p>
                    {latestChange && <time dateTime={latestChange.changedAt}>Última actualización: {formatIncidentDate(latestChange.changedAt)}</time>}
                  </div>
                  <p className="reports-description">{selected.description || 'Este reporte no tiene una descripción adicional.'}</p>
                </header>

                <section className="reports-location" aria-label="Ubicación del reporte">
                  <div><MapPin size={18} aria-hidden="true" /><span><strong>Ubicación registrada</strong><small>{selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</small></span></div>
                  <Button variant="outline" onClick={() => { setMapFocus(selected); setMapOpen(true); }}>Ver ubicación</Button>
                </section>

                {!!selected.images.length && (
                  <section className="reports-detail-section">
                    <h3>Fotografías</h3>
                    <div className="reports-photo-grid">
                      {selected.images.map((src, index) => <a key={`${src}-${index}`} href={src} target="_blank" rel="noreferrer" aria-label={`Abrir fotografía ${index + 1} en tamaño completo`}><img src={src} alt={`Fotografía ${index + 1} del reporte`} loading="lazy" /></a>)}
                    </div>
                  </section>
                )}

                <section className="reports-detail-section reports-history-section">
                  <h3><Clock3 size={17} />Historial</h3>
                  {history.length ? (
                    <ol className="reports-timeline">
                      {history.map((entry, index) => (
                        <li key={`${entry.changedAt}-${index}`}>
                          <span className="reports-timeline-dot" aria-hidden="true" />
                          <div className="reports-timeline-entry">
                            <strong>{statusLabel(entry.status)}</strong>
                            <p>{entry.note || 'Se actualizó el estado del reporte.'}</p>
                            <time dateTime={entry.changedAt}>{entry.changedBy?.name ? `${entry.changedBy.name} · ` : ''}{formatIncidentDate(entry.changedAt)}</time>
                            {!!entry.evidence.length && <div className="reports-photo-grid reports-evidence-grid">{entry.evidence.map((src, evidenceIndex) => <a key={`${src}-${evidenceIndex}`} href={src} target="_blank" rel="noreferrer" aria-label={`Abrir evidencia ${evidenceIndex + 1} en tamaño completo`}><img src={src} alt={`Evidencia ${evidenceIndex + 1} del avance`} loading="lazy" /></a>)}</div>}
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : <p className="reports-history-empty">Los avances del reporte aparecerán aquí.</p>}
                </section>

                <details className="reports-reference">
                  <summary>Datos del reporte</summary>
                  <div><p>Referencia: {selected._id}</p><p><MapPin size={15} /> Ubicación registrada: {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}</p></div>
                </details>
              </article>
            ) : (
              <div className="reports-detail-placeholder">
                <span><FileText size={22} aria-hidden="true" /></span>
                <h2>Consulta un reporte</h2>
                <p>Selecciona uno de la lista para ver su descripción, fotografías y avances.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
