import {useState, useSyncExternalStore} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {SvgXml} from 'react-native-svg';
import {WebView} from 'react-native-webview';
import {C} from './ui';
import {buildIncidentMapHtml, type MapIncident} from './incidentMapHtml';
import {getCategoryVisual, getStatusVisual, iconSvg, subscribeCategoryVisuals, getCategoryVisualVersion} from './incidentMapVisuals';
import {isInCochabamba} from './cochabambaBounds';
export type {MapIncident} from './incidentMapHtml';

export default function IncidentMap({items, height = 290, onSelect}: {
  items: MapIncident[]; height?: number; onSelect?: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  useSyncExternalStore(subscribeCategoryVisuals,getCategoryVisualVersion,getCategoryVisualVersion);
  const html = buildIncidentMapHtml(items);
  const points=items.filter(i=>isInCochabamba(i.latitude,i.longitude));
  const categories=[...new Map(points.map(i=>[i.category,i])).values()];
  const statuses=[...new Set(points.map(i=>i.status))];
  return <View>
    {failed ? <View style={[styles.fallback,{height}]}><Text style={styles.fallbackTitle}>No se pudo cargar el mapa</Text><Text style={styles.fallbackText}>Comprueba la conexión a Internet. Tus reportes siguen disponibles en la lista.</Text></View> : <View style={[styles.frame,{height}]}>
      <WebView source={{html,baseUrl:'https://unpkg.com'}} style={styles.webview} originWhitelist={['*']} scrollEnabled={false} onError={()=>setFailed(true)}
        onMessage={event=>{try{const value=JSON.parse(event.nativeEvent.data);if(typeof value.id==='string' && points.some(i=>i.id===value.id))onSelect?.(value.id);}catch{/* Invalid messages do not select reports. */}}}/>
    </View>}
    {!!points.length && <View style={styles.legend}>
      <Text style={styles.legendLabel}>Color e icono · Categoría</Text><View style={styles.legendRow}>{categories.map(item=>{const v=getCategoryVisual(item.category,item.categoryName);return <View key={item.category} style={styles.legendItem}><SvgXml xml={iconSvg(v.icon)} width={18} height={18} color={v.color}/><Text style={[styles.legendText,{color:v.color}]}>{v.name}</Text></View>;})}</View>
      <Text style={styles.legendLabel}>Insignia · Estado</Text><View style={styles.legendRow}>{statuses.map(status=>{const v=getStatusVisual(status);return <View key={status} style={styles.legendItem}><SvgXml xml={iconSvg(v.icon)} width={16} height={16} color={v.color}/><Text style={[styles.legendText,{color:v.color}]}>{v.label}</Text></View>;})}</View>
    </View>}
  </View>;
}
const styles=StyleSheet.create({
 frame:{overflow:'hidden',borderRadius:10,borderWidth:1,borderColor:C.line,backgroundColor:'#E6EEE9'},webview:{flex:1,backgroundColor:'#E6EEE9'},
 fallback:{borderRadius:10,borderWidth:1,borderColor:C.line,backgroundColor:'#EFF5F1',justifyContent:'center',padding:18,gap:5},
 fallbackTitle:{fontSize:15,fontWeight:'700',color:C.ink},fallbackText:{fontSize:12,lineHeight:18,color:C.muted},
 legend:{gap:8,paddingVertical:12},legendLabel:{fontSize:11,color:C.muted},legendRow:{flexDirection:'row',flexWrap:'wrap',gap:12},legendItem:{flexDirection:'row',alignItems:'center',gap:5,maxWidth:'100%'},legendText:{fontSize:12,flexShrink:1},
});
