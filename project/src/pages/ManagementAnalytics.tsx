import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {MapContainer, TileLayer} from 'react-leaflet';
import {ArrowUpRight, Download} from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import DashboardLayout from '../components/layout/DashboardLayout';
import DensityLayer, {type DensityPoint} from '../components/common/DensityLayer';
import DailyIncidentBreakdown from '../components/dashboard/DailyIncidentBreakdown';
import {api, getToken} from '../lib/api';
import {labels} from '../lib/incidentPresentation';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from '../lib/cochabambaBounds';
import '../styles/analytics.css';

type Stats = {
  total: number; pending: number; inProgress: number; resolved: number;
  closed: number; rejected: number; duplicate: number;
  averageClosureDays: number | null; closureSample: number;
  byCategory: {_id: string; name?: string; count: number}[];
  spatial: DensityPoint[]; daily: {_id: string; count: number}[];
};

function closureDuration(days: number | null) {
  if (days === null) return '—';
  if (days < 1 / 24) return '<1 h';
  if (days < 1) return `${(days * 24).toFixed(1)} h`;
  return `${days.toFixed(1)} d`;
}

export default function ManagementAnalytics() {
  const [stats, setStats] = useState<Stats>();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<{code: string; name: string}[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('');
  const query = new URLSearchParams({
    ...from && {from: `${from}T00:00:00-04:00`},
    ...to && {to: `${to}T23:59:59.999-04:00`},
    ...status && {status}, ...category && {category},
  }).toString();

  useEffect(() => {
    api<{code: string; name: string}[]>('/catalogs/categories')
      .then(setCategories).catch((cause) => setError(cause.message));
  }, []);
  useEffect(() => {
    let active = true;
    setLoading(true);
    api<Stats>(`/admin/dashboard?${query}`)
      .then((result) => { if (active) { setStats(result); setError(''); } })
      .catch((cause) => { if (active) { setError(cause.message); setStats(undefined); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query]);

  async function download() {
    try {
      await api('/auth/me');
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/admin/export?${query}`, {
        headers: {Authorization: `Bearer ${getToken()}`},
      });
      if (!response.ok) throw Error('No se pudo exportar');
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'cochaYa!-incidencias.csv';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      window.setTimeout(() => { URL.revokeObjectURL(url); anchor.remove(); }, 1000);
    } catch (cause) { setError((cause as Error).message); }
  }

  const metrics = stats ? [
    {label: 'Reportes', value: String(stats.total), detail: 'En el período consultado'},
    {label: 'En proceso', value: String(stats.inProgress), detail: 'Atención en curso'},
    {label: 'Cierre validado', value: String(stats.closed), detail: 'Casos concluidos'},
    {label: 'Tiempo medio de cierre', value: closureDuration(stats.averageClosureDays), detail: stats.averageClosureDays === null ? 'Sin cierres para calcular' : `${stats.closureSample} casos cerrados`},
  ] : [];

  return <DashboardLayout title="Indicadores de mantenimiento" subtitle="Distribución de reportes y tiempos de atención">
    <div className="analytics-page">
      {error && <p role="alert">{error}</p>}
      <section className="analytics-filters" aria-label="Filtros de indicadores">
        <div className="analytics-filter-grid">
          <label>Desde<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label>Hasta<input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
          <label>Estado<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">Todos</option>{Object.entries(labels).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
          <label>Categoría<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas</option>{categories.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></label>
        </div>
        <div className="analytics-filter-footer"><p>Fechas de registro en Cochabamba · {from || 'Inicio de registros'} a {to || 'Hoy'}</p><button type="button" onClick={download} disabled={loading || !stats}><Download size={16} aria-hidden="true" />Exportar CSV</button></div>
      </section>

      {loading ? <p className="analytics-loading" role="status">Cargando indicadores…</p> : stats && <>
        <section className="analytics-metrics" aria-label="Resumen del período">
          {metrics.map((metric) => <article className="analytics-metric" key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.detail}</small></article>)}
        </section>

        <div className="analytics-analysis-grid">
          <section className="analytics-category" aria-labelledby="analytics-category-title">
            <header><div><h2 id="analytics-category-title">Reportes por categoría</h2><p>Participación en el conjunto consultado</p></div><span>{stats.byCategory.length} categorías</span></header>
            {stats.byCategory.length ? <div className="analytics-bars">{stats.byCategory.map((item) => <div className="analytics-bar-row" key={item._id}>
              <div><span>{categories.find((candidate) => candidate.code === item._id)?.name || item.name || item._id}</span><strong>{item.count}</strong></div>
              <div className="analytics-bar-track"><span style={{width: `${stats.total ? item.count / stats.total * 100 : 0}%`}} /></div>
            </div>)}</div> : <p className="analytics-empty">No hay reportes en este período.</p>}
          </section>
          <section className="analytics-density" aria-labelledby="analytics-density-title">
            <header><div><h2 id="analytics-density-title">Concentración geográfica</h2><p>Áreas con más reportes en el conjunto filtrado</p></div><span>{stats.spatial.length} zonas</span></header>
            <div className="analytics-map"><MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={14} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} className="h-full w-full"><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' /><DensityLayer points={stats.spatial.filter((point) => isInCochabamba(point.latitude, point.longitude))} /></MapContainer></div>
            <p className="analytics-map-note">La intensidad agrupa registros en celdas aproximadas de 200 m; no representa gravedad.</p>
          </section>
        </div>

        <section className="analytics-daily" aria-labelledby="analytics-daily-title">
          <header><div><h2 id="analytics-daily-title">Registros por día</h2><p>Selecciona una fecha para consultar sus reportes.</p></div><span>{stats.daily.length} días con registros</span></header>
          {stats.daily.length ? <div className="analytics-table-wrap"><table><thead><tr><th scope="col">Fecha local</th><th scope="col">Reportes</th></tr></thead><tbody>{stats.daily.map((day) => <tr key={day._id}><td><button type="button" onClick={() => setSelectedDay(day._id)}>{day._id}<ArrowUpRight size={14} aria-hidden="true" /></button></td><td>{day.count}</td></tr>)}</tbody></table></div> : <p className="analytics-empty">No hay registros diarios para estos filtros.</p>}
        </section>
        {selectedDay && <DailyIncidentBreakdown date={selectedDay} category={category} status={status} onClose={() => setSelectedDay('')} />}
        <Link to="/activity-report" className="analytics-report-link">Informe de actividad técnica · PDF<ArrowUpRight size={17} aria-hidden="true" /></Link>
      </>}
    </div>
  </DashboardLayout>;
}
