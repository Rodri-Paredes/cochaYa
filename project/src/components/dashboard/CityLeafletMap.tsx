import { useState, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { mockIncidents } from '../../data/mockData';
import { Incident } from '../../types';
import SafeImage from '../common/SafeImage';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { MapPin, Navigation, Layers, ThumbsUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';
import {COCHABAMBA_BOUNDS, isInCochabamba} from '../../lib/cochabambaBounds';

// Custom DivIcon marker generator to avoid asset path resolution issues in Vite
const createCustomMarkerIcon = (status: string, isSelected: boolean) => {
  const bgColor =
    status === 'resolved'
      ? '#059669' // emerald-600
      : status === 'in_progress'
      ? '#2563eb' // blue-600
      : '#d97706'; // amber-600

  const size = isSelected ? 44 : 36;

  return L.divIcon({
    className: 'custom-leaflet-marker-wrapper',
    html: `
      <div style="
        background-color: ${bgColor};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
        cursor: pointer;
        transform: ${isSelected ? 'scale(1.15)' : 'scale(1)'};
        transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      ">
        <svg aria-hidden="true" width="${isSelected ? 22 : 18}" height="${isSelected ? 22 : 18}" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2) - 6],
  });
};

interface CityLeafletMapProps {
  onSelectIncident?: (incident: Incident) => void;
}

// Controller component to smoothly center map when selected incident changes
function MapViewController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (!isInCochabamba(center[0], center[1])) return;
    map.flyTo(center, Math.max(14, zoom), {
      duration: 1.2,
      easeLinearity: 0.25,
    });
  }, [center, zoom, map]);
  return null;
}

export default function CityLeafletMap({
  onSelectIncident,
}: CityLeafletMapProps) {
  const { t } = useLanguage();
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(mockIncidents[0]);
  const [activeZone, setActiveZone] = useState<string>('all');
  const [mapTileStyle, setMapTileStyle] = useState<'carto' | 'osm'>('osm');

  // Cochabamba central coordinates
  const defaultCenter: [number, number] = [-17.3895, -66.1568];
  const [mapCenter, setMapCenter] = useState<[number, number]>(defaultCenter);
  const [mapZoom, setMapZoom] = useState<number>(14);

  const zones = [
    { id: 'all', label: 'Toda Cochabamba', center: [-17.3895, -66.1568] as [number, number], zoom: 14 },
    { id: 'Zona Central', label: 'Zona Central', center: [-17.3875, -66.1610] as [number, number], zoom: 15 },
    { id: 'Zona Norte', label: 'Zona Norte', center: [-17.3760, -66.1580] as [number, number], zoom: 15 },
    { id: 'Zona Sud', label: 'Zona Sud', center: [-17.4050, -66.1630] as [number, number], zoom: 15 },
    { id: 'Zona Este', label: 'Zona Este', center: [-17.3780, -66.1420] as [number, number], zoom: 15 },
  ];

  const filteredIncidents = mockIncidents.filter((incident) => {
    if (activeZone !== 'all' && incident.location.zone !== activeZone) return false;
    return true;
  });

  const handleSelectIncident = (incident: Incident) => {
    setSelectedIncident(incident);
    setMapCenter([incident.location.lat, incident.location.lng]);
    setMapZoom(16);
    if (onSelectIncident) {
      onSelectIncident(incident);
    }
  };

  const statusConfig: Record<string, { label: string; badge: string }> = {
    pending: { label: t('status.pending'), badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    in_progress: { label: t('status.in_progress'), badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    resolved: { label: t('status.resolved'), badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    closed: { label: t('status.closed'), badge: 'bg-slate-100 text-slate-600 border-slate-200' },
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden border border-slate-200 shadow-md bg-white">
      {/* Map Header Toolbar */}
      <div className="p-4 bg-white/95 backdrop-blur-md border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 z-10 relative">
        {/* Zone Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {zones.map((z) => (
            <button
              key={z.id}
              onClick={() => {
                setActiveZone(z.id);
                setMapCenter(z.center);
                setMapZoom(z.zoom);
              }}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all border',
                activeZone === z.id
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              )}
            >
              {z.label}
            </button>
          ))}
        </div>

        {/* Tile Layer Toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setMapTileStyle(mapTileStyle === 'carto' ? 'osm' : 'carto')}
            className="rounded-xl text-xs border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100 gap-1.5 font-semibold"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600" />
            <span>{mapTileStyle === 'carto' ? 'Carto Light' : 'OpenStreetMap'}</span>
          </Button>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
            <MapPin className="inline-block w-3.5 h-3.5 mr-1" aria-hidden="true" />Cochabamba, Bolivia
          </span>
        </div>
      </div>

      {/* Leaflet React Map Container */}
      <div className="h-[520px] w-full relative z-0">
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          minZoom={14}
          maxBounds={COCHABAMBA_BOUNDS}
          maxBoundsViscosity={1}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', borderRadius: '0 0 1.5rem 1.5rem' }}
        >
          <MapViewController center={mapCenter} zoom={mapZoom} />

          {/* Dynamic Tile Layer (CartoDB Voyager or OpenStreetMap) */}
          {mapTileStyle === 'carto' ? (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              maxZoom={19}
            />
          ) : (
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
          )}

          {/* Render Markers for Filtered Incidents */}
          {filteredIncidents.filter(incident => isInCochabamba(incident.location.lat, incident.location.lng)).map((incident) => {
            const isSelected = selectedIncident?.id === incident.id;
            const status = statusConfig[incident.status] || statusConfig.pending;

            return (
              <Marker
                key={incident.id}
                position={[incident.location.lat, incident.location.lng]}
                icon={createCustomMarkerIcon(incident.status, isSelected)}
                eventHandlers={{
                  click: () => handleSelectIncident(incident),
                }}
              >
                <Popup className="cocha-leaflet-popup">
                  <div className="p-1 max-w-[260px]">
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 mb-2">
                      <SafeImage
                        src={incident.images?.[0]}
                        alt={incident.title}
                        category={incident.category}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <Badge className={cn('text-[10px] px-2 py-0.5 border font-bold', status.badge)}>
                          {status.label}
                        </Badge>
                        <span className="text-[10px] font-mono text-emerald-600 font-bold">
                          {incident.id}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug">
                        {incident.title}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium line-clamp-2">
                        {incident.description}
                      </p>
                      <div className="flex items-center gap-1 text-[11px] text-slate-600 font-semibold pt-1">
                        <MapPin className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                        <span className="truncate">{incident.location.address}</span>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Selected Incident Floating Detail Card at Bottom */}
        {selectedIncident && (
          <div className="absolute bottom-4 left-4 right-4 z-[1000] max-w-lg mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-slate-200 shadow-xl text-slate-900">
            <div className="flex items-start gap-3">
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 flex-shrink-0">
                <SafeImage
                  src={selectedIncident.images?.[0]}
                  alt={selectedIncident.title}
                  category={selectedIncident.category}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      {selectedIncident.location.zone}
                    </span>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">
                      {selectedIncident.title}
                    </h3>
                  </div>
                  <Badge className={cn('text-[10px] px-2 py-0.5 border font-bold', statusConfig[selectedIncident.status]?.badge)}>
                    {statusConfig[selectedIncident.status]?.label}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 mt-1 line-clamp-1 font-medium">
                  {selectedIncident.description}
                </p>
                <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1 text-xs text-slate-500 font-medium truncate">
                    <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="truncate">{selectedIncident.location.address}</span>
                  </div>
                  <span className="text-xs font-bold text-emerald-700">
                    <span className="inline-flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />{selectedIncident.votes} votos</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
