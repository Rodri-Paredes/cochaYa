import {useMemo, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {WebView} from 'react-native-webview';
import {C} from './ui';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from './cochabambaBounds';

export type MapIncident = {
  id: string; title: string; categoryName?: string; status: string;
  latitude: number; longitude: number;
};

export default function IncidentMap({items, height = 290, onSelect}: {
  items: MapIncident[]; height?: number; onSelect?: (id: string) => void;
}) {
  const [failed, setFailed] = useState(false);
  const html = useMemo(() => {
    const safe = items.filter(i => isInCochabamba(i.latitude, i.longitude))
      .map(i => ({id: i.id, title: i.title, categoryName: i.categoryName || 'Incidencia', status: i.status, latitude: i.latitude, longitude: i.longitude}));
    const data = JSON.stringify(safe).replace(/</g, '\\u003c');
    return `<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>html,body,#map{height:100%;margin:0;background:#e6eee9}.leaflet-control-attribution{font-size:9px!important}.leaflet-popup-content{margin:10px 12px;font:13px system-ui;line-height:1.4}.leaflet-popup-content strong{display:block;color:#152238;margin-bottom:3px}.leaflet-popup-content small{color:#64748b}</style></head><body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
    const data=${data};
    const labels={pending:'Recibido',in_progress:'En proceso',resolved:'Finalizado',closed:'Validado',rejected:'Rechazado',duplicate:'Duplicado'};
    const colors={pending:'#E6A211',in_progress:'#2563EB',resolved:'#059669',closed:'#0D9488',rejected:'#B4233C',duplicate:'#64748B'};
    const cityBounds=${JSON.stringify(COCHABAMBA_BOUNDS)};
    const map=L.map('map',{zoomControl:true,scrollWheelZoom:false,minZoom:14,maxBounds:cityBounds,maxBoundsViscosity:1}).setView(${JSON.stringify(COCHABAMBA_CENTER)},14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
    const bounds=[];
    data.forEach(item=>{
      const point=[item.latitude,item.longitude];bounds.push(point);
      const marker=L.circleMarker(point,{radius:9,color:'#fff',weight:3,fillColor:colors[item.status]||'#2563EB',fillOpacity:1}).addTo(map);
      const box=document.createElement('div');const title=document.createElement('strong');title.textContent=item.title;
      const subtitle=document.createElement('small');subtitle.textContent=item.categoryName+' · '+(labels[item.status]||item.status);
      box.append(title,subtitle);marker.bindPopup(box);
      marker.on('click',()=>window.ReactNativeWebView?.postMessage(JSON.stringify({id:item.id})));
    });
    if(bounds.length===1)map.setView(bounds[0],15);else if(bounds.length>1)map.fitBounds(bounds,{padding:[35,35],maxZoom:15});
    </script></body></html>`;
  }, [items]);
  if (failed) return <View style={[styles.fallback, {height}]}><Text style={styles.fallbackTitle}>No se pudo cargar el mapa</Text><Text style={styles.fallbackText}>Comprueba la conexión a Internet. Tus reportes siguen disponibles en la lista.</Text></View>;
  return <View style={[styles.frame, {height}]}>
    <WebView source={{html, baseUrl: 'https://unpkg.com'}} style={styles.webview}
      originWhitelist={['*']} scrollEnabled={false} onError={() => setFailed(true)}
      onMessage={event => {try {const value = JSON.parse(event.nativeEvent.data); if (typeof value.id === 'string') onSelect?.(value.id);} catch { /* Ignorar mensajes inválidos. */ }}}/>
  </View>;
}

const styles = StyleSheet.create({
  frame: {overflow: 'hidden', borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: '#E6EEE9'},
  webview: {flex: 1, backgroundColor: '#E6EEE9'},
  fallback: {borderRadius: 19, borderWidth: 1, borderColor: C.line, backgroundColor: '#EFF5F1', justifyContent: 'center', padding: 18, gap: 5},
  fallbackTitle: {fontSize: 15, fontWeight: '800', color: C.ink},
  fallbackText: {fontSize: 12, lineHeight: 18, color: C.muted},
});
