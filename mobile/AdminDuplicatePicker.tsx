import {useRef, useState} from 'react';
import {ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View} from 'react-native';
import {ArrowLeft, ArrowRight, Search} from 'lucide-react-native';
import {request} from './api';
import {Action, C, Surface} from './ui';

type Candidate = {_id: string; title: string; status: string; categoryName?: string; category?: string};
type Props = {incidentId: string; category: string; selectedId: string; onSelect: (id: string) => void};

export default function AdminDuplicatePicker({incidentId, category, selectedId, onSelect}: Props) {
  const [status, setStatus] = useState<'pending' | 'in_progress'>('pending');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<Candidate[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const latestRequest = useRef(0);

  async function find(nextStatus = status, nextPage = 1, clearSelection = true) {
    const requestId = ++latestRequest.current;
    setLoading(true); setError(''); setItems([]); setTotal(0); if (clearSelection) onSelect('');
    try {
      const query = new URLSearchParams({view: 'summary', category, status: nextStatus, search: search.trim(), excludeId: incidentId, page: String(nextPage), limit: '10'});
      const result = await request<{items: Candidate[]; total: number}>(`/incidents?${query}`);
      if (requestId !== latestRequest.current) return;
      setStatus(nextStatus); setPage(nextPage); setItems(result.items.filter(item => item._id !== incidentId)); setTotal(result.total);
    } catch (e) {
      if (requestId === latestRequest.current) setError(e instanceof Error ? e.message : 'No se pudieron buscar casos similares.');
    } finally {if (requestId === latestRequest.current) setLoading(false);}
  }

  return <Surface style={s.card}>
    <Text style={s.title}>Buscar caso principal</Text>
    <Text style={s.copy}>Solo se muestran casos activos de la misma categoría; este reporte queda excluido.</Text>
    <View style={s.filters}>{(['pending', 'in_progress'] as const).map(value => <Pressable key={value} accessibilityRole="button" accessibilityState={{selected: status === value}} onPress={() => {setStatus(value); void find(value, 1);}} style={[s.filter, status === value && s.filterActive]}><Text style={[s.filterText, status === value && s.filterTextActive]}>{value === 'pending' ? 'Recibidos' : 'En proceso'}</Text></Pressable>)}</View>
    <View style={s.search}><Search size={17} color={C.muted}/><TextInput accessibilityLabel="Buscar caso principal" value={search} onChangeText={setSearch} onSubmitEditing={() => find(status, 1)} placeholder="Título o descripción" placeholderTextColor="#8794A7" style={s.searchInput} returnKeyType="search"/><Pressable accessibilityRole="button" accessibilityLabel="Buscar casos similares" onPress={() => find(status, 1)}><Search size={18} color={C.action}/></Pressable></View>
    <Action label="Buscar casos" icon={Search} variant="outline" compact disabled={loading} onPress={() => find(status, 1)}/>
    {loading && <View style={s.state}><ActivityIndicator color={C.action}/><Text style={s.copy}>Buscando casos…</Text></View>}
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {!loading && items.map(item => <Pressable key={item._id} accessibilityRole="button" accessibilityState={{selected: selectedId === item._id}} onPress={() => onSelect(item._id)} style={[s.candidate, selectedId === item._id && s.candidateSelected]}><Text style={s.candidateTitle}>{item.title}</Text><Text style={s.copy}>{item.categoryName || item.category} · {item.status === 'pending' ? 'Recibido' : 'En proceso'}</Text></Pressable>)}
    {!loading && !error && !items.length && <Text style={s.copy}>{total ? 'No hay otros casos en esta página.' : 'Busca para ver candidatos disponibles.'}</Text>}
    {!loading && total > 0 && <View style={s.pagination}><Text style={s.copy}>Página {page} · {total} casos</Text><View style={s.filters}><Action label="Casos anteriores" icon={ArrowLeft} compact variant="outline" disabled={page <= 1} onPress={() => void find(status, page - 1, false)}/><Action label="Más casos" icon={ArrowRight} compact variant="outline" disabled={page * 10 >= total} onPress={() => void find(status, page + 1, false)}/></View></View>}
  </Surface>;
}

const s = StyleSheet.create({card: {padding: 16}, title: {fontSize: 16, fontWeight: '800', color: C.ink}, copy: {fontSize: 12, lineHeight: 18, color: C.muted}, filters: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8}, filter: {minHeight: 39, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 11, borderWidth: 1, borderColor: C.line, backgroundColor: C.white}, filterActive: {borderColor: C.action, backgroundColor: C.action}, filterText: {fontSize: 12, color: C.ink, fontWeight: '700'}, filterTextActive: {color: C.white}, search: {minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: C.line, borderRadius: 12, backgroundColor: '#F8FAFD'}, searchInput: {flex: 1, minWidth: 0, height: 44, fontSize: 13, color: C.ink}, state: {flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8}, error: {fontSize: 12, lineHeight: 18, color: C.danger}, candidate: {gap: 4, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.line, backgroundColor: C.white}, candidateSelected: {borderColor: C.action, backgroundColor: '#EAF2FF'}, candidateTitle: {fontSize: 13, lineHeight: 18, fontWeight: '800', color: C.ink}, pagination: {gap: 8},});
