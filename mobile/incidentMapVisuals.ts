/** Category identity stays stable when a report changes state. No user text is HTML. */
export const categoryVisuals = {
  water: {name: 'Agua', color: '#087ca3', icon: 'water'},
  street_lights: {name: 'Alumbrado público', color: '#a66608', icon: 'light'},
  green_areas: {name: 'Áreas verdes', color: '#357448', icon: 'tree'},
  garbage: {name: 'Basura y limpieza', color: '#7957a1', icon: 'trash'},
  potholes: {name: 'Baches y calzadas', color: '#b64d2d', icon: 'road'},
  infrastructure: {name: 'Infraestructura', color: '#52657a', icon: 'building'},
} as const;
export const statusVisuals = {
  pending: {label: 'Recibido', icon: 'clock', color: '#755313', description: 'El reporte está registrado y espera atención.'},
  in_progress: {label: 'En proceso', icon: 'tool', color: '#245ca8', description: 'El equipo técnico está atendiendo el reporte.'},
  resolved: {label: 'Finalizado por técnico', icon: 'check', color: '#246c50', description: 'El trabajo técnico terminó. Falta la validación del cierre.'},
  closed: {label: 'Cierre validado', icon: 'shield', color: '#205e54', description: 'Administración validó el cierre del reporte.'},
  rejected: {label: 'Rechazado', icon: 'cross', color: '#a3343e', description: 'El reporte fue rechazado. Consulta el motivo en su historial.'},
  duplicate: {label: 'Duplicado', icon: 'copy', color: '#5e6079', description: 'La atención se sigue en el caso principal vinculado.'},
} as const;
export const iconPaths: Record<string, string> = {
  water: '<path d="M12 3c-2 4-7 8-7 12a7 7 0 0 0 14 0c0-4-5-8-7-12Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
  light: '<path d="M9 18h6M10 22h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2Z"/>',
  tree: '<path d="m12 2-6 7h3l-5 7h6v6h4v-6h6l-5-7h3Z"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',
  road: '<path d="m6 3-3 18M18 3l3 18M12 3v4M12 11v3M12 18v3"/>',
  building: '<path d="M4 21V5h10v16M14 11h6v10M2 21h20M8 9h2M8 13h2M8 17h2M17 15h1M17 18h1"/>',
  sign: '<path d="M12 3v19M4 4h13l4 4-4 4H4Z"/>',
  bus: '<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 11h16M8 19v3M16 19v3M8 15h.01M16 15h.01M12 3v8"/>',
  bench: '<path d="M4 4h16v7H4zM2 15h20M5 11v11M19 11v11M3 15v-4M21 15v-4"/>',
  drain: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 7v10M12 7v10M17 7v10"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tool: '<path d="m14 6 4-4a6 6 0 0 1-7 8L4 18a2 2 0 0 0 3 3l8-8a6 6 0 0 0 7-7l-4 4Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  shield: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6Z"/><path d="m8 12 3 3 5-6"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
};
const fallbackColors = ['#5f6598', '#8b5d73', '#567867', '#716341'];
export const categoryIconOptions = [
  {id:'water',name:'Agua'}, {id:'light',name:'Alumbrado'}, {id:'tree',name:'Áreas verdes'}, {id:'trash',name:'Limpieza'},
  {id:'road',name:'Vías'}, {id:'building',name:'Infraestructura'}, {id:'pin',name:'Ubicación'}, {id:'tool',name:'Mantenimiento'},
  {id:'sign',name:'Señalización'}, {id:'bus',name:'Transporte'}, {id:'bench',name:'Mobiliario'}, {id:'drain',name:'Drenaje'},
] as const;
export const categoryColorOptions = [
  {value:'#087ca3',name:'Azul agua'}, {value:'#a66608',name:'Ámbar'}, {value:'#357448',name:'Verde'},
  {value:'#7957a1',name:'Violeta'}, {value:'#b64d2d',name:'Terracota'}, {value:'#52657a',name:'Pizarra'},
  {value:'#5f6598',name:'Índigo'}, {value:'#8b5d73',name:'Malva'}, {value:'#567867',name:'Eucalipto'}, {value:'#716341',name:'Tierra'},
] as const;
export type CategoryVisualSettings = {icon?: string; color?: string};
export type CategoryCatalogVisual = CategoryVisualSettings & {code: string; name: string; active?: boolean};
const catalogVisuals = new Map<string, CategoryCatalogVisual>();
const visualListeners = new Set<()=>void>();
let visualVersion = 0;
export const subscribeCategoryVisuals = (listener:()=>void) => {visualListeners.add(listener);return ()=>{visualListeners.delete(listener);};};
export const getCategoryVisualVersion = () => visualVersion;
export const readCategoryCatalog = () => [...catalogVisuals.values()];
const validIcon = (value:unknown): value is string => typeof value==='string' && categoryIconOptions.some(option=>option.id===value);
const validColor = (value:unknown): value is string => typeof value==='string' && categoryColorOptions.some(option=>option.value===value);
export function configureCategoryVisuals(payload: unknown) {
  if (!Array.isArray(payload)) return false;
  const next = new Map<string,CategoryCatalogVisual>();
  for (const value of payload) {
    if (!value || typeof value!=='object' || typeof value.code!=='string' || !/^[a-z][a-z0-9_]{1,39}$/.test(value.code) || typeof value.name!=='string' || !value.name.trim() || value.name.length>80) continue;
    next.set(value.code,{code:value.code,name:value.name,active:value.active!==false,...(validIcon(value.icon)?{icon:value.icon}:{}),...(validColor(value.color)?{color:value.color}:{})});
  }
  if(JSON.stringify([...catalogVisuals])===JSON.stringify([...next])) return true;
  catalogVisuals.clear();for(const [key,value] of next)catalogVisuals.set(key,value);
  visualVersion++;visualListeners.forEach(listener=>listener());return true;
}
export function getCategoryVisual(code = '', name?: string, override?: CategoryVisualSettings) {
  const known = Object.prototype.hasOwnProperty.call(categoryVisuals, code) ? categoryVisuals[code as keyof typeof categoryVisuals] : undefined;
  const hash = Array.from(code).reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0);
  const saved=catalogVisuals.get(code);
  const base=known || {name: code.replace(/_/g,' ') || 'Otra categoría',color:fallbackColors[hash % fallbackColors.length],icon:'pin'};
  return {name: name && name.toLowerCase()!==code.toLowerCase() ? name : (saved?.name && saved.name.toLowerCase()!==code.toLowerCase() ? saved.name : base.name),
    color:validColor(override?.color)?override.color:validColor(saved?.color)?saved.color:base.color,
    icon:validIcon(override?.icon)?override.icon:validIcon(saved?.icon)?saved.icon:base.icon};
}
export function getStatusVisual(status: string) {
  return (Object.prototype.hasOwnProperty.call(statusVisuals, status) ? statusVisuals[status as keyof typeof statusVisuals] : undefined) || {label: 'Estado sin identificar', icon: 'clock', color: '#52657a', description: 'Consulta el detalle para conocer la situación del reporte.'};
}
export function iconSvg(icon: string) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[icon] || iconPaths.pin}</svg>`;
}
export function markerHtml(category: string, status: string, override?: CategoryVisualSettings) {
  const c = getCategoryVisual(category,undefined,override), s = getStatusVisual(status);
  return `<span class="incident-pin" style="--category-color:${c.color}">${iconSvg(c.icon)}<span class="incident-pin-state" style="color:${s.color}">${iconSvg(s.icon)}</span></span>`;
}
