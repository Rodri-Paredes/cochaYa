import { MapContainer, Popup, TileLayer } from 'react-leaflet';
import { useEffect, useState } from 'react';
import {CategoryBadge, FitIncidentBounds, IncidentMapLegend, IncidentMarker, IncidentProgress} from './IncidentMapVisuals';
import 'leaflet/dist/leaflet.css';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { COCHABAMBA_BOUNDS, COCHABAMBA_CENTER, isInCochabamba } from '../../lib/cochabambaBounds';

type MapIncident = { _id: string; title: string; latitude: number; longitude: number; status: string; category: string; categoryName?: string };

export default function IncidentMapDialog({open, onOpenChange, items, onSelect, title = 'Mapa de reportes', focusIncident}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: MapIncident[];
  onSelect: (id: string) => void;
  title?: string;
  focusIncident?: MapIncident;
}) {
  const points = (focusIncident ? [focusIncident] : items).filter(item => isInCochabamba(item.latitude, item.longitude));
  const [tileError, setTileError] = useState(false);
  useEffect(() => { if (open) setTileError(false); }, [open]);
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="w-[min(94vw,850px)] max-w-none max-h-[92dvh] overflow-y-auto p-4 sm:p-6">
      <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{focusIncident ? `Ubicación del reporte: ${focusIncident.title}.` : 'Se muestran los reportes de la página actual dentro de la cobertura urbana de demostración.'}</DialogDescription></DialogHeader>
      <div className="h-[min(42vh,420px)] min-h-[220px] overflow-hidden rounded-xl border" aria-label={focusIncident ? `Mapa del reporte ${focusIncident.title}` : 'Mapa de reportes de esta página'}>
        {open && <MapContainer key={focusIncident?._id || 'page'} center={points.length === 1 ? [points[0].latitude, points[0].longitude] : COCHABAMBA_CENTER} zoom={focusIncident ? 17 : 14} minZoom={13} maxBounds={COCHABAMBA_BOUNDS} maxBoundsViscosity={1} className="h-full w-full">
          <FitIncidentBounds items={points} detail={Boolean(focusIncident)}/>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" eventHandlers={{tileerror: () => setTileError(true)}} />
          {points.map(item => <IncidentMarker key={item._id} item={item} selected={Boolean(focusIncident)}><Popup><div className="incident-popup"><CategoryBadge category={item.category} name={item.categoryName}/><strong>{item.title}</strong><IncidentProgress status={item.status}/><button type="button" className="min-h-11 text-blue-700 underline" onClick={() => {onSelect(item._id);onOpenChange(false);}}>Ver reporte</button></div></Popup></IncidentMarker>)}
        </MapContainer>}
      </div>
      <IncidentMapLegend items={points}/>
      {tileError && <p role="status" className="text-sm text-amber-800">El fondo del mapa no está disponible por ahora. {focusIncident ? 'El punto del reporte sigue visible.' : 'Los puntos de esta página siguen visibles.'}</p>}
      {!points.length && <p className="text-sm text-slate-600">{focusIncident ? 'La ubicación del reporte está fuera de la cobertura de demostración.' : 'No hay puntos en esta página.'}</p>}
      {focusIncident && points.length > 0 && <button type="button" className="min-h-11 self-start rounded-lg bg-primary px-4 font-medium text-white hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600" onClick={() => { onSelect(focusIncident._id); onOpenChange(false); }}>Ver detalle del reporte</button>}
    </DialogContent>
  </Dialog>;
}
