import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {MapContainer,Popup,TileLayer,ZoomControl,useMap,useMapEvents} from 'react-leaflet';
import {ArrowDown,ArrowUpRight,LocateFixed,MapPin,Move,Pause,Play,RefreshCw,Search,X} from 'lucide-react';
import {COCHABAMBA_BOUNDS,COCHABAMBA_CENTER} from '../../lib/cochabambaBounds';
import {normalizePublicSearch,type PublicIncident} from '../../lib/publicExplorer';
import {getCategoryVisual,type CategoryCatalogVisual} from '../../lib/incidentMapVisuals';
import {CategoryBadge,IncidentMarker,StatusBadge} from '../common/IncidentMapVisuals';
import 'leaflet/dist/leaflet.css';

function Camera({items,selected,recenter,onInteract,interactive}: {items:PublicIncident[];selected?:PublicIncident;recenter:number;onInteract:()=>void;interactive:boolean}) {
  const map=useMap();
  useMapEvents({dragstart:onInteract});
  useEffect(()=>{const resize=new ResizeObserver(()=>map.invalidateSize());resize.observe(map.getContainer());return()=>resize.disconnect();},[map]);
  useEffect(()=>{if(interactive) {map.dragging.enable();map.touchZoom.enable();}else {map.dragging.disable();map.touchZoom.disable();}},[map,interactive]);
  useEffect(()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const left=map.getSize().x>900?440:32;
    if(selected && !recenter) {
      const zoom=15, center=map.unproject(map.project([selected.latitude,selected.longitude],zoom).subtract([map.getSize().x>900?190:0,0]),zoom);
      map.flyTo(center,zoom,{duration:reduced?0:1.1});
    } else if(items.length)map.fitBounds(items.map(item=>[item.latitude,item.longitude] as [number,number]),{paddingTopLeft:[left,80],paddingBottomRight:[65,125],maxZoom:15,animate:!reduced,duration:.9});
    else map.setView(COCHABAMBA_CENTER,14,{animate:false});
  },[items,selected,recenter,map]);
  return null;
}
export default function UrbanMapHero({items,loading,error,retry,categories,categoryCode,onCategoryChange,reportPath,reportLabel,onSelectedChange}: {
  items:PublicIncident[];loading:boolean;error:string;retry:()=>void;categories:CategoryCatalogVisual[];categoryCode:string;onCategoryChange:(code:string)=>void;reportPath:string;reportLabel:string;onSelectedChange:(item:PublicIncident|undefined)=>void;
}) {
  const [query,setQuery]=useState(''),[selectedId,setSelectedId]=useState(''),[touring,setTouring]=useState(false),[recenter,setRecenter]=useState(1),[interactive,setInteractive]=useState(()=>!window.matchMedia('(pointer: coarse)').matches),[tileError,setTileError]=useState(false);
  const visible=useMemo(()=>items.filter(item=>(!categoryCode||item.category===categoryCode)&&(!query.trim()||normalizePublicSearch(`${item.title} ${getCategoryVisual(item.category,item.categoryName).name}`).includes(normalizePublicSearch(query)))),[items,categoryCode,query]);
  const selected=visible.find(item=>item.id===selectedId)||visible[0];
  useEffect(()=>onSelectedChange(selected),[selected,onSelectedChange]);
  useEffect(()=>{if(!touring||visible.length<2)return;const timer=window.setInterval(()=>{if(document.hidden)return;setRecenter(0);setSelectedId(current=>visible[(visible.findIndex(item=>item.id===current)+1)%visible.length].id);},4500);return()=>window.clearInterval(timer);},[touring,visible]);
  useEffect(()=>{const stop=()=>{if(document.hidden)setTouring(false);};document.addEventListener('visibilitychange',stop);return()=>document.removeEventListener('visibilitychange',stop);},[]);
  const select=(id:string)=>{setTouring(false);setRecenter(0);setSelectedId(id);};
  const clear=()=>{setQuery('');onCategoryChange('');setSelectedId('');setRecenter(value=>value+1);setTouring(false);};
  return <section className="urban-hero" id="ciudad" aria-labelledby="landing-title">
    <div className="urban-map" role="region" aria-label="Mapa interactivo de Cochabamba en vista nocturna">
      <MapContainer center={COCHABAMBA_CENTER} zoom={14} minZoom={13} maxZoom={18} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} zoomControl={false} attributionControl={false} scrollWheelZoom={false} doubleClickZoom={false} touchZoom={interactive} dragging={interactive} className="urban-leaflet">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' eventHandlers={{tileerror:()=>setTileError(true),tileload:()=>setTileError(false)}}/>
        <Camera items={visible} selected={selected} recenter={recenter} onInteract={()=>setTouring(false)} interactive={interactive}/>
        <ZoomControl position="topright"/>
        {visible.map(item=><IncidentMarker item={item} key={item.id} selected={item.id===selected?.id} onSelect={()=>select(item.id)}><Popup><div className="incident-popup"><CategoryBadge category={item.category} name={item.categoryName}/><strong>{item.title}</strong><StatusBadge status={item.status}/><Link to="/mapa">Abrir en el explorador</Link></div></Popup></IncidentMarker>)}
      </MapContainer>
    </div>
    <div className="urban-map-shade"/><div className="urban-attribution"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></div>
    <div className="urban-hero-copy"><p className="urban-eyebrow"><span/>COCHABAMBA / BOLIVIA</p><h1 id="landing-title">La ciudad<br/>no se queda<br/><em>quieta.</em></h1><p>Lo que pasa en tu barrio merece atención.<br/>Ubícalo, repórtalo y sigue su avance.</p><div className="urban-hero-actions"><Link className="urban-primary" to={reportPath}>{reportLabel}<ArrowUpRight size={19}/></Link><Link className="urban-text-link" to="/mapa">Explorar la ciudad<ArrowUpRight size={17}/></Link></div><span className="urban-academic">Proyecto académico · Casos de demostración.<br/>No representa un canal municipal oficial.</span><a className="urban-scroll" href="#recorrido"><ArrowDown size={15}/>DESCUBRE COCHAYA!</a></div>
    <div className="urban-map-tools"><label className="urban-search"><Search size={17}/><input aria-label="Buscar en el mapa de portada" placeholder="Buscar un reporte o categoría" value={query} onChange={event=>{setQuery(event.target.value);setTouring(false);setRecenter(value=>value+1);}}/>{query&&<button type="button" aria-label="Limpiar búsqueda del mapa" onClick={()=>setQuery('')}><X size={15}/></button>}</label><button className="urban-map-tool" type="button" aria-label="Centrar todos los reportes" onClick={()=>{setRecenter(value=>value+1);setTouring(false);}}><LocateFixed size={19}/></button><button className="urban-map-tool urban-touch-toggle" type="button" aria-pressed={interactive} aria-label={interactive?'Dejar de mover el mapa':'Mover el mapa'} onClick={()=>setInteractive(value=>!value)}><Move size={19}/></button></div>
    <div className="urban-location-label"><MapPin size={14}/><span>VISTA URBANA<span>17.3895° S · 66.1568° O</span></span></div>
    <div className="urban-map-bottom"><div className="urban-map-caption"><span>MAPA DE DEMOSTRACIÓN</span><strong>{loading?'Cargando reportes…':error?'No se pudo cargar la información':`${visible.length} ${visible.length===1?'punto visible':'puntos visibles'}`}</strong></div><button className="urban-tour" type="button" aria-pressed={touring} disabled={visible.length<2||loading||!!error} onClick={()=>{setSelectedId(selected?.id||'');setRecenter(0);setTouring(value=>!value);}}>{touring?<Pause size={15}/>:<Play size={15}/>}<span>{touring?'Pausar recorrido':'Recorrer ejemplos'}</span></button></div>
    {!loading&&!error&&selected&&<div className="urban-selected" key={selected.id}><div className="urban-selected-top"><CategoryBadge category={selected.category} name={selected.categoryName}/><StatusBadge status={selected.status}/></div><strong>{selected.title}</strong><Link to="/mapa">Ver el reporte en el mapa<ArrowUpRight size={14}/></Link></div>}
    {(!loading&&!error&&!visible.length)&&<div className="urban-map-message" role="status"><Search size={23}/><strong>No hay ejemplos con esta búsqueda.</strong><button type="button" onClick={clear}>Mostrar todos los puntos</button></div>}
    {error&&<div className="urban-map-message" role="alert"><strong>No se pudieron cargar los ejemplos.</strong><button type="button" onClick={retry}><RefreshCw size={15}/>Reintentar</button></div>}
    {tileError&&<p className="urban-tile-error" role="status">El fondo del mapa está temporalmente fuera de servicio. Los reportes siguen disponibles.</p>}
    <div className="urban-category-dock" aria-label="Filtrar categorías en portada"><button type="button" aria-pressed={!categoryCode} onClick={()=>{onCategoryChange('');setRecenter(value=>value+1);setTouring(false);}}>Todas<span>{items.length}</span></button>{categories.map(category=><button key={category.code} type="button" aria-pressed={categoryCode===category.code} onClick={()=>{onCategoryChange(category.code);setRecenter(value=>value+1);setTouring(false);}}><CategoryBadge category={category.code} name={category.name}/></button>)}</div>
  </section>;
}
