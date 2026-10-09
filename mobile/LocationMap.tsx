import {useMemo} from 'react';
import {WebView} from 'react-native-webview';
import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from './cochabambaBounds';

export default function LocationMap({latitude, longitude, onSelect}: {
  latitude: number; longitude: number; onSelect?: (lat: number, lng: number) => void;
}) {
  const html = useMemo(() => {
    const point = isInCochabamba(latitude, longitude) ? [latitude, longitude] : COCHABAMBA_CENTER;
    return `<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>html,body,#map{height:100%;margin:0}</style></head><body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
      const bounds=${JSON.stringify(COCHABAMBA_BOUNDS)};
      const point=${JSON.stringify(point)};
      const map=L.map('map',{minZoom:14,maxBounds:bounds,maxBoundsViscosity:1}).setView(point,15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap contributors'}).addTo(map);
      const marker=L.circleMarker(point,{radius:10,color:'#047857'}).addTo(map);
      ${onSelect ? "map.on('click',e=>{if(!L.latLngBounds(bounds).contains(e.latlng))return;marker.setLatLng(e.latlng);window.ReactNativeWebView.postMessage(JSON.stringify(e.latlng));});" : ''}
    </script></body></html>`;
  }, [latitude, longitude, Boolean(onSelect)]);
  return <WebView style={{height: 280}} source={{html, baseUrl:'https://unpkg.com'}} originWhitelist={['*']}
    onMessage={e => {try {const p=JSON.parse(e.nativeEvent.data); if (isInCochabamba(p.lat,p.lng)) onSelect?.(p.lat,p.lng);} catch {/* Ignorar mensajes inválidos. */}}}/>;
}
