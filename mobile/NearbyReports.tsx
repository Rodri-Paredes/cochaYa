import {useEffect, useState} from 'react';
import {ActivityIndicator, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {ChevronDown, ChevronUp, ImageOff, MapPin} from 'lucide-react-native';
import {request} from './api';
import {C, StatusPill} from './ui';

export type NearbyItem = {_id: string; title: string; status?: string; createdAt?: string};
type Detail = {_id: string; description?: string; images?: string[]; image?: string};

export default function NearbyReports({items, ownIds}: {items: NearbyItem[]; ownIds: string[]}) {
  const [opened, setOpened] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isOwn = !!opened && ownIds.includes(opened);

  useEffect(() => {
    let active = true;
    setDetail(null); setError(''); setImageError(false);
    if (!opened || !isOwn) {setLoading(false); return () => {active = false;};}
    setLoading(true);
    request<Detail>(`/incidents/${encodeURIComponent(opened)}`).then(result => {
      if (!active) return;
      if (!result || result._id !== opened) throw new Error('No se pudo cargar el reporte.');
      setDetail(result);
    }).catch(() => {if (active) setError('No se pudo cargar la información. Inténtalo de nuevo.');})
      .finally(() => {if (active) setLoading(false);});
    return () => {active = false;};
  }, [opened, isOwn, attempt]);

  const image = detail?.images?.[0] || detail?.image;
  return <View style={styles.section}>
    <View style={styles.intro}><MapPin size={19} color={C.action}/><View style={styles.introText}>
      <Text style={styles.heading}>Reportes cerca de este punto</Text>
      <Text style={styles.caption}>A menos de 30 m, en esta categoría. Revisa si alguno describe lo mismo.</Text>
    </View></View>
    {items.map(item => {
      const expanded = opened === item._id;
      const date = item.createdAt ? new Date(item.createdAt).toLocaleDateString('es-BO', {day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/La_Paz'}) : '';
      return <View key={item._id} style={styles.card}>
        <Pressable accessibilityRole="button" accessibilityState={{expanded}} accessibilityLabel={`${expanded ? 'Ocultar' : 'Ver'} información de ${item.title}`} onPress={() => setOpened(expanded ? null : item._id)} style={styles.cardButton}>
          <View style={styles.cardBody}>
            <Text style={styles.title}>{item.title}</Text>
            <View style={styles.metadata}>
              {!!item.status && <StatusPill status={item.status}/>}
              {!!date && <Text style={styles.date}>{date}</Text>}
            </View>
            <Text style={styles.link}>{expanded ? 'Ocultar información' : 'Ver más información'}</Text>
          </View>
          {expanded ? <ChevronUp size={19} color={C.action}/> : <ChevronDown size={19} color={C.action}/>}
        </Pressable>
        {expanded && <View style={styles.details}>
          {!isOwn ? <Text style={styles.body}>Por privacidad, la descripción y las fotos solo están disponibles para la cuenta que registró este reporte.</Text> : loading ? <View style={styles.loading}><ActivityIndicator size="small" color={C.action}/><Text style={styles.body}>Cargando información…</Text></View> : error ? <><Text accessibilityRole="alert" style={styles.body}>{error}</Text><Pressable accessibilityRole="button" onPress={() => setAttempt(value => value + 1)}><Text style={styles.link}>Volver a intentar</Text></Pressable></> : detail ? <>
            <Text style={styles.detailLabel}>Descripción</Text><Text style={styles.body}>{detail.description || 'Sin descripción disponible.'}</Text>
            <Text style={styles.detailLabel}>Fotografía</Text>{image && !imageError ? <Image source={{uri: image}} style={styles.photo} resizeMode="cover" accessibilityLabel="Fotografía del reporte" onError={() => setImageError(true)}/> : <View style={styles.noPhoto}><ImageOff size={18} color={C.muted}/><Text style={styles.body}>Fotografía no disponible.</Text></View>}
          </> : null}
        </View>}
      </View>;
    })}
    <Text style={styles.footnote}>Si no es el mismo problema, puedes continuar con tu reporte.</Text>
  </View>;
}

const styles = StyleSheet.create({
  section: {gap: 10, paddingTop: 6}, intro: {flexDirection: 'row', alignItems: 'flex-start', gap: 9}, introText: {flex: 1, gap: 4},
  heading: {fontSize: 15, fontWeight: '800', color: C.ink}, caption: {fontSize: 12, lineHeight: 18, color: C.muted},
  card: {borderWidth: 1, borderColor: '#DDE6F2', borderRadius: 15, backgroundColor: '#F8FAFE', overflow: 'hidden'},
  cardButton: {flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, minHeight: 64}, cardBody: {flex: 1, gap: 8},
  title: {fontSize: 14, lineHeight: 20, fontWeight: '800', color: C.ink}, metadata: {flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8}, date: {fontSize: 12, color: C.muted}, link: {fontSize: 12, fontWeight: '700', color: C.action},
  details: {borderTopWidth: 1, borderTopColor: C.line, padding: 14, gap: 8, backgroundColor: C.white}, detailLabel: {fontSize: 12, fontWeight: '800', color: C.ink}, body: {fontSize: 13, lineHeight: 19, color: C.muted},
  loading: {flexDirection: 'row', alignItems: 'center', gap: 8}, photo: {width: '100%', height: 190, borderRadius: 10, backgroundColor: C.pale}, noPhoto: {flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 8}, footnote: {fontSize: 12, lineHeight: 18, color: C.muted},
});
