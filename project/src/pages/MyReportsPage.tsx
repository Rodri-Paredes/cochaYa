import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import { api } from '../lib/api';
import { formatIncidentDate, incidentStatusLabels, type RealIncident } from '../lib/incidentPresentation';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function MyReportsPage() {
  const [items, setItems] = useState<RealIncident[]>([]);
  const [selected, setSelected] = useState<RealIncident>();
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const selectionRef = useRef('');
  const listRequest = useRef(0);
  const detailRequest = useRef(0);
  const mounted = useRef(false);
  const initialIncidentId = useRef(new URLSearchParams(window.location.search).get('incident') || '');

  const loadDetail = useCallback(async (id: string) => {
    const requestId = ++detailRequest.current;
    setDetailLoading(true);
    setError('');
    try {
      const incident = await api<RealIncident>(`/incidents/${id}`);
      if (mounted.current && requestId === detailRequest.current && selectionRef.current === id) {
        setSelected(incident);
      }
    } catch (cause) {
      if (mounted.current && requestId === detailRequest.current && selectionRef.current === id) {
        setError((cause as Error).message);
      }
    } finally {
      if (mounted.current && requestId === detailRequest.current) setDetailLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    const requestId = ++listRequest.current;
    setLoading(true);
    setError('');
    try {
      const data = await api<RealIncident[]>('/incidents?view=summary');
      if (!mounted.current || requestId !== listRequest.current) return;
      setItems(data);

      if (!selectionRef.current) selectionRef.current = initialIncidentId.current;
      const id = selectionRef.current;
      if (id && data.some((incident) => incident._id === id)) {
        setSelectedId(id);
        await loadDetail(id);
      } else if (id) {
        selectionRef.current = '';
        setSelectedId('');
        setSelected(undefined);
        detailRequest.current += 1;
        setDetailLoading(false);
      }
    } catch (cause) {
      if (mounted.current && requestId === listRequest.current) setError((cause as Error).message);
    } finally {
      if (mounted.current && requestId === listRequest.current) setLoading(false);
    }
  }, [loadDetail]);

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
    void loadDetail(id);
  };

  return (
    <DashboardLayout title="Mis reportes" subtitle="Consulta el estado y los avances de tus incidencias.">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Input
            aria-label="Buscar reportes"
            placeholder="Buscar título"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="max-w-sm"
          />
          <select aria-label="Filtrar estado" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Todos los estados</option>
            {Object.entries(incidentStatusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <Button onClick={() => void load()} disabled={loading}>Actualizar</Button>
          <Link to="/report" className="p-2 text-blue-700">Nuevo reporte</Link>
        </div>

        {error && <p role="alert" className="bg-red-50 p-4 text-red-700">{error}. Conservamos la última consulta; pulsa Actualizar para reintentar.</p>}
        {loading && <p role="status">Cargando reportes…</p>}
        {!loading && items.length === 0 && !error && <p>Aún no tienes reportes.</p>}

        <div className="grid gap-4 md:grid-cols-2">
          {items
            .filter((incident) => (!status || incident.status === status)
              && incident.title.toLowerCase().includes(search.toLowerCase()))
            .map((incident) => (
              <button
                key={incident._id}
                type="button"
                aria-label={`Abrir reporte ${incident.title}`}
                aria-pressed={selectedId === incident._id}
                onClick={() => openDetail(incident._id)}
                className="rounded-xl border bg-white p-4 text-left"
              >
                <h2 className="font-bold">{incident.title}</h2>
                <p>{incidentStatusLabels[incident.status]} · {formatIncidentDate(incident.createdAt)}</p>
                <p className="text-xs">Código {incident._id}</p>
              </button>
            ))}
        </div>

        {detailLoading && <p role="status">Cargando detalle del reporte…</p>}
        {selected && (
          <section aria-label="Detalle del reporte" className="space-y-3 rounded-xl border bg-white p-5">
            <h2 className="text-xl font-bold">{selected.title}</h2>
            <p>{selected.description}</p>
            <p>Ubicación: {selected.latitude}, {selected.longitude}</p>
            <div className="flex flex-wrap gap-2">
              {selected.images.map((src, index) => <img key={index} src={src} alt="Fotografía del reporte" className="h-32 w-32 rounded object-contain" />)}
            </div>
            <h3 className="font-bold">Historial</h3>
            <ol className="space-y-3">
              {selected.history.map((entry, index) => (
                <li key={index} className="rounded bg-slate-50 p-3">
                  <b>{incidentStatusLabels[entry.status]}</b> · {entry.note}
                  <p>{entry.changedBy?.name} · {formatIncidentDate(entry.changedAt)}</p>
                  <div className="flex gap-2">
                    {entry.evidence.map((src, evidenceIndex) => <img key={evidenceIndex} src={src} alt="Evidencia de intervención" className="h-24 w-24 object-contain" />)}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
