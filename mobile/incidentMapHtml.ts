import {COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba} from './cochabambaBounds';
import {getCategoryVisual, getStatusVisual, markerHtml} from './incidentMapVisuals';
export type MapIncident = {id: string; title: string; category: string; categoryName?: string; status: string; latitude: number; longitude: number};
export function buildIncidentMapHtml(items: MapIncident[]) {
  const data = JSON.stringify(items.filter(i=>isInCochabamba(i.latitude,i.longitude)).map(i=>({
    id:i.id,title:i.title,latitude:i.latitude,longitude:i.longitude,
    categoryName:getCategoryVisual(i.category,i.categoryName).name,
    status:getStatusVisual(i.status),marker:markerHtml(i.category,i.status),
  }))).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="es"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><style>
  html,body,#map{height:100%;margin:0;background:#e6eee9;font:13px system-ui}.leaflet-popup-content{margin:12px;line-height:1.5}.leaflet-popup-content strong{display:block;color:#152238;margin-bottom:6px}.leaflet-popup-content small{display:block;color:#526375}.leaflet-control-attribution{font-size:9px!important}
  .incident-map-marker{border:0;background:transparent}.incident-pin{position:relative;display:grid;width:36px;height:36px;margin:2px;place-items:center;border:2px solid white;border-radius:50% 50% 50% 8px;transform:rotate(-45deg);background:var(--category-color);color:white;box-shadow:0 1px 4px #15223855}.incident-pin>svg{width:21px;height:21px;transform:rotate(45deg)}.incident-pin-state{position:absolute;top:23px;right:-5px;display:grid;width:21px;height:21px;place-items:center;border:1px solid #d6dce2;border-radius:50%;background:white;transform:rotate(45deg)}.incident-pin-state svg{width:14px;height:14px;stroke-width:2.4}.incident-map-marker:focus-visible .incident-pin{outline:3px solid #162c40;outline-offset:3px}.map-error{position:absolute;bottom:20px;left:8px;right:8px;z-index:800;background:#fff8e7;color:#755313;padding:8px;border-radius:4px}
  </style></head><body><div id="map"></div><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
  if(typeof L==='undefined'){document.getElementById('map').textContent='No se pudo cargar el mapa. Consulta tus reportes en la lista.';}else{
  const data=${data};const map=L.map('map',{zoomControl:true,scrollWheelZoom:false,minZoom:13,maxBounds:${JSON.stringify(COCHABAMBA_BOUNDS)},maxBoundsViscosity:1}).setView(${JSON.stringify(COCHABAMBA_CENTER)},14);
  const notice=document.createElement('div');notice.className='map-error';notice.hidden=true;notice.textContent='El fondo del mapa no está disponible. Los reportes siguen visibles.';document.body.append(notice);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).on('tileerror',()=>notice.hidden=false).on('tileload',()=>notice.hidden=true).addTo(map);
  const bounds=[];data.forEach(item=>{const point=[item.latitude,item.longitude];bounds.push(point);const marker=L.marker(point,{icon:L.divIcon({className:'incident-map-marker',html:item.marker,iconSize:[40,44],iconAnchor:[20,24],popupAnchor:[0,-27]}),title:item.title+'. '+item.categoryName+'. '+item.status.label,keyboard:true}).addTo(map);
  marker.getElement().setAttribute('aria-label',item.title+'. '+item.categoryName+'. '+item.status.label);
  const box=document.createElement('div'),title=document.createElement('strong'),category=document.createElement('small'),state=document.createElement('strong'),description=document.createElement('small');title.textContent=item.title;category.textContent=item.categoryName;state.textContent=item.status.label;state.style.color=item.status.color;description.textContent=item.status.description;box.append(category,title,state,description);marker.bindPopup(box);marker.on('click',()=>window.ReactNativeWebView?.postMessage(JSON.stringify({id:item.id})));});
  if(bounds.length===1)map.setView(bounds[0],15);else if(bounds.length>1)map.fitBounds(bounds,{padding:[35,35],maxZoom:15});}
  </script></body></html>`;
}
