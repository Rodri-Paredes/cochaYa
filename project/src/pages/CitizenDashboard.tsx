import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, ClipboardList, Clock3, MapPin, Plus, RotateCw } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api, getSession } from '../lib/api';
import { labels, localDate, type RealIncident } from '../lib/incidentPresentation';
import '../styles/citizen-dashboard.css';

export default function CitizenDashboard() {
  const [items, setItems] = useState<RealIncident[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const firstName = getSession()?.name?.trim().split(/\s+/)[0] || 'vecino';

  const load = () => {
    setError('');
    setLoading(true);
    api<RealIncident[]>('/incidents?view=summary')
      .then(setItems)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'No se pudieron cargar tus reportes'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const inProgress = items.filter((item) => item.status === 'pending' || item.status === 'in_progress').length;
  const completed = items.filter((item) => item.status === 'resolved' || item.status === 'closed').length;
  const recent = [...items].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 4);

  return (
    <DashboardLayout title={`Hola, ${firstName}`} subtitle="Aquí puedes consultar tus reportes y sus avances.">
      <div className="citizen-dashboard">
        <section className="citizen-hero" aria-labelledby="citizen-hero-title">
          <div className="citizen-hero-copy">
            <span className="citizen-eyebrow">Cochabamba · espacio ciudadano</span>
            <h2 id="citizen-hero-title">Reporta un problema urbano</h2>
            <p>Describe el problema, añade una foto y señala su ubicación para enviar tu reporte.</p>
          </div>
          <div className="citizen-hero-actions">
            <Link to="/report" className="citizen-primary-action"><Plus size={18} aria-hidden="true" />Registrar incidencia</Link>
            <Link to="/my-reports" className="citizen-secondary-action">Ver mis reportes<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        {error && <div className="citizen-error" role="alert"><span>{error}. Conservamos tus datos anteriores.</span><button type="button" onClick={load}>Reintentar</button></div>}

        <section className="citizen-metrics" aria-label="Resumen de reportes">
          <article className="citizen-metric">
            <span className="citizen-metric-icon is-blue"><ClipboardList size={19} aria-hidden="true" /></span>
            <div><strong>{loading ? '—' : items.length}</strong><span>Mis reportes</span></div>
          </article>
          <article className="citizen-metric">
            <span className="citizen-metric-icon is-amber"><Clock3 size={19} aria-hidden="true" /></span>
            <div><strong>{loading ? '—' : inProgress}</strong><span>Recibidos y en proceso</span></div>
          </article>
          <article className="citizen-metric">
            <span className="citizen-metric-icon is-green"><Check size={19} aria-hidden="true" /></span>
            <div><strong>{loading ? '—' : completed}</strong><span>Finalizados</span></div>
          </article>
        </section>

        <div className="citizen-dashboard-grid">
          <section className="citizen-section citizen-recent" aria-labelledby="citizen-recent-title">
            <div className="citizen-section-heading">
              <div><span className="citizen-eyebrow citizen-eyebrow-light">Seguimiento</span><h2 id="citizen-recent-title">Reportes recientes</h2></div>
              <button type="button" className="citizen-refresh" onClick={load} disabled={loading} aria-label="Actualizar reportes"><RotateCw size={17} aria-hidden="true" /></button>
            </div>
            {loading ? <p className="citizen-empty">Cargando tus reportes…</p> : recent.length ? <div className="citizen-report-list">
              {recent.map((incident) => <Link to={`/my-reports?incident=${encodeURIComponent(incident._id)}`} className="citizen-report-row" key={incident._id}>
                <span className="citizen-report-pin"><MapPin size={17} aria-hidden="true" /></span>
                <span className="citizen-report-info"><strong>{incident.title}</strong><small>{labels[incident.status] || incident.status} · {localDate(incident.createdAt)}</small></span>
                <ChevronRight size={18} className="citizen-report-chevron" aria-hidden="true" />
              </Link>)}
            </div> : <div className="citizen-empty"><span>Aún no tienes reportes.</span><Link to="/report">Registra el primero<ArrowRight size={15} aria-hidden="true" /></Link></div>}
            {!loading && items.length > 4 && <Link to="/my-reports" className="citizen-view-all">Ver todos mis reportes<ChevronRight size={16} aria-hidden="true" /></Link>}
          </section>

          <Link to="/map" className="citizen-map-card">
            <span className="citizen-map-icon"><MapPin size={21} aria-hidden="true" /></span>
            <span className="citizen-map-title">Mapa de Cochabamba</span>
            <span className="citizen-map-copy">Explora las incidencias del área de cobertura.</span>
            <span className="citizen-map-link">Abrir mapa<ArrowRight size={15} aria-hidden="true" /></span>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
