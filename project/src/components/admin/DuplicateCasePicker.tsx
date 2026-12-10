import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

type Candidate = { _id: string; title: string };
export default function DuplicateCasePicker({ incidentId, category, disabled, onChoose }: {
  incidentId: string; category: string; disabled: boolean; onChoose: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Candidate[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => { const timer = setTimeout(() => { setTerm(search.trim()); setPage(1); }, 300); return () => clearTimeout(timer); }, [search]);
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setItems([]);
    const query = new URLSearchParams({ view: 'summary', category, status, search: term, page: String(page), limit: '10' });
    api<{ items: Candidate[]; total: number }>('/incidents?' + query).then(data => {
      if (active) { setItems(data.items.filter(i => i._id !== incidentId)); setTotal(data.total); }
    }).catch(e => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [incidentId, category, status, term, page, retry]);
  return <div className="space-y-2 rounded-xl border p-3">
    <p className="text-sm font-semibold">Buscar caso principal para duplicado</p>
    <p className="text-xs text-slate-500">Casos activos de la misma categoría, en todas las páginas.</p>
    <Input aria-label="Buscar caso principal" value={search} onChange={e => setSearch(e.target.value)} placeholder="Título o descripción del caso principal" />
    <select aria-label="Estado del caso principal" className="border rounded p-2 w-full text-sm" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
      <option value="pending">Pendientes</option><option value="in_progress">En progreso</option>
    </select>
    {error ? <div role="alert" className="text-sm text-red-700">{error} <Button variant="outline" onClick={() => setRetry(n => n + 1)}>Reintentar búsqueda</Button></div> : loading ? <p role="status" className="text-sm">Buscando casos…</p> : <>
      <select aria-label="Marcar como duplicado de" value="" disabled={disabled || items.length === 0} className="border rounded p-2 w-full text-sm" onChange={e => { if (e.target.value) onChoose(e.target.value); }}>
        <option value="">{items.length ? 'Seleccionar caso principal' : 'Sin candidatos en esta página'}</option>
        {items.map(i => <option key={i._id} value={i._id}>{i.title}</option>)}
      </select>
      <div className="flex items-center justify-between gap-2 text-xs">
        <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Casos anteriores</Button>
        <span>Página {page} de {Math.max(1, Math.ceil(total / 10))}</span>
        <Button variant="outline" disabled={page * 10 >= total} onClick={() => setPage(p => p + 1)}>Más casos</Button>
      </div>
    </>}
  </div>;
}
