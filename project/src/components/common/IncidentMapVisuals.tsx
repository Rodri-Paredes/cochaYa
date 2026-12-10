import {useEffect, useMemo, useRef, type CSSProperties, type ReactNode} from 'react';
import L from 'leaflet';
import {Marker, useMap} from 'react-leaflet';
import {getCategoryVisual, getStatusVisual, iconPaths, markerHtml} from '../../lib/incidentMapVisuals';
import {useCategoryVisualVersion} from '../../hooks/useCategoryVisuals';
import type {CategoryVisualSettings} from '../../lib/incidentMapVisuals';
import '../../styles/incident-map.css';

type CategoryItem = {category: string; categoryName?: string; status: string};
export function MapSymbol({icon}: {icon: string}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{__html: iconPaths[icon] || iconPaths.pin}} />;
}
export function CategoryBadge({category, name, iconOnly = false, visual}: {category: string; name?: string; iconOnly?: boolean; visual?: CategoryVisualSettings}) {
  useCategoryVisualVersion();
  const style = getCategoryVisual(category, name, visual);
  return <span className={`incident-category${iconOnly ? ' is-icon' : ''}`} style={{'--category-color': style.color} as CSSProperties} title={style.name}>
    <MapSymbol icon={style.icon}/>{!iconOnly && <span>{style.name}</span>}
  </span>;
}
export function StatusBadge({status}: {status: string}) {
  const visual = getStatusVisual(status);
  return <span className="incident-state" style={{color: visual.color}} title={visual.description}><MapSymbol icon={visual.icon}/><span>{visual.label}</span></span>;
}
export function IncidentMarker({item, selected = false, onSelect, children}: {
  item: CategoryItem & {title: string; latitude: number; longitude: number};
  selected?: boolean; onSelect?: () => void; children?: ReactNode;
}) {
  useCategoryVisualVersion();
  const {icon:categoryIcon,color:categoryColor}=getCategoryVisual(item.category);
  const ref = useRef<L.Marker>(null);
  const label = `${item.title}. ${getCategoryVisual(item.category, item.categoryName).name}. ${getStatusVisual(item.status).label}`;
  const icon = useMemo(() => L.divIcon({
    className: `incident-map-marker${selected ? ' is-selected' : ''}`,
    html: markerHtml(item.category, item.status,{icon:categoryIcon,color:categoryColor}), iconSize: [40, 44], iconAnchor: [20, 24], popupAnchor: [0, -27],
  }), [item.category, item.status, selected, categoryIcon, categoryColor]);
  const setLabel = () => {const element = ref.current?.getElement(); if (element) {element.setAttribute('aria-label', label); element.setAttribute('aria-pressed', String(selected));}};
  useEffect(setLabel, [label, selected, icon]);
  return <Marker ref={ref} position={[item.latitude, item.longitude]} icon={icon} title={label} keyboard riseOnHover zIndexOffset={selected ? 1000 : 0} eventHandlers={{add: setLabel, click: onSelect}}>{children}</Marker>;
}
export function IncidentMapLegend({items}: {items: CategoryItem[]}) {
  const categories = [...new Map(items.map(item => [item.category, item])).values()];
  const statuses = [...new Set(items.map(item => item.status))];
  if (!items.length) return null;
  return <div className="incident-map-legend" aria-label="Leyenda de categorías y estados">
    <div><strong>Color e icono · Categoría</strong><div className="incident-legend-items">{categories.map(item => <CategoryBadge key={item.category} category={item.category} name={item.categoryName}/>)}</div></div>
    <div><strong>Insignia · Estado</strong><div className="incident-legend-items">{statuses.map(status => <StatusBadge key={status} status={status}/>)}</div></div>
  </div>;
}
export function IncidentProgress({status}: {status: string}) {
  const steps = ['pending', 'in_progress', 'resolved', 'closed'];
  const index = steps.indexOf(status);
  const visual = getStatusVisual(status);
  return <div className="incident-progress">
    {index >= 0 && <ol aria-label="Proceso de atención">{steps.map((step, i) => <li key={step} className={i < index ? 'is-done' : i === index ? 'is-current' : ''} aria-current={i === index ? 'step' : undefined}><span>{i < index ? <MapSymbol icon="check"/> : i + 1}</span><small>{['Recibido', 'En proceso', 'Finalizado', 'Validado'][i]}</small></li>)}</ol>}
    <p><StatusBadge status={status}/><span>{visual.description}</span></p>
  </div>;
}

export function FitIncidentBounds({items, detail = false}: {items: {latitude: number; longitude: number}[]; detail?: boolean}) {
  const map = useMap();
  useEffect(() => {
    if (items.length === 1) map.setView([items[0].latitude, items[0].longitude], detail ? 17 : 15, {animate: false});
    else if (items.length > 1) map.fitBounds(items.map(item => [item.latitude, item.longitude] as [number, number]), {padding: [42, 42], maxZoom: 15, animate: false});
    map.invalidateSize();
  }, [map, items, detail]);
  return null;
}
