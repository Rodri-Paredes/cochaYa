import { useState, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import { MapPin, Navigation, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { useLanguage } from '../../context/LanguageContext';
import {COCHABAMBA_BOUNDS, isInCochabamba} from '../../lib/cochabambaBounds';

const pickerIcon = L.divIcon({
  className: 'custom-picker-marker',
  html: `
    <div style="
      background-color: #059669;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 3px solid white;
      box-shadow: 0 6px 16px rgba(0,0,0,0.3);
      cursor: pointer;
    ">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
    </div>
  `,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

interface LocationPickerMapProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialAddress?: string;
}

function MapClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function MapCenterController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 16, { duration: 0.8 });
  }, [center, map]);
  return null;
}

export default function LocationPickerMap({
  onLocationSelect,
  initialAddress,
}: LocationPickerMapProps) {
  const { language } = useLanguage();
  // Default to Cochabamba center (Av. Heroínas / Plaza 14)
  const defaultPos: [number, number] = [-17.3895, -66.1568];
  const [position, setPosition] = useState<[number, number]>(defaultPos);
  const [currentAddress, setCurrentAddress] = useState<string>(
    initialAddress || 'Av. Heroínas, Zona Central, Cochabamba'
  );

  const getApproximateAddress = (lat: number, lng: number) => {
    // Generate clear address text based on coordinates
    let zone = 'Zona Central';
    if (lat > -17.3800) zone = 'Zona Norte (Queru Queru / Cala Cala)';
    else if (lat < -17.4000) zone = 'Zona Sud (Jaihuayco / La Coronilla)';
    else if (lng > -66.1450) zone = 'Zona Este (San Pedro / Muyurina)';
    else if (lng < -66.1700) zone = 'Zona Oeste (Sarco / Chimba)';

    return `Ubicación Seleccionada (${lat.toFixed(4)}, ${lng.toFixed(4)}), ${zone}`;
  };

  const handlePickLocation = (lat: number, lng: number) => {
    if (!isInCochabamba(lat, lng)) {setGpsError('Selecciona un punto dentro del área de cobertura de Cochabamba.'); return;}
    setGpsError('');
    setPosition([lat, lng]);
    const addr = getApproximateAddress(lat, lng);
    setCurrentAddress(addr);

  };

  const [gpsError,setGpsError] = useState('');
  const handleUseGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          handlePickLocation(pos.coords.latitude, pos.coords.longitude);
        },
        () => {
          // Fallback to Cochabamba central landmark if GPS denied/unavailable
          setGpsError('No se pudo obtener GPS. Selecciona y confirma un punto en el mapa.');
        }
      );
    } else {
      setGpsError('No se pudo obtener GPS. Selecciona y confirma un punto en el mapa.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-emerald-600" />
          {language === 'es' ? 'Haz clic en el mapa para marcar el lugar exacto' : 'Click map to pin exact incident spot'}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseGPS}
          className="rounded-xl text-xs gap-1.5 border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100 font-bold"
        >
          <Navigation className="w-3.5 h-3.5 text-emerald-600" />
          {language === 'es' ? 'Usar mi Ubicación' : 'Use My GPS Location'}
        </Button>
      </div>

      {gpsError && <p role="alert">{gpsError}</p>}
      {/* Leaflet Picker Map */}
      <div className="h-64 w-full rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-sm relative z-0">
        <MapContainer
          center={position}
          zoom={15}
          minZoom={14}
          maxBounds={COCHABAMBA_BOUNDS}
          maxBoundsViscosity={1}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <MapCenterController center={position} />
          <MapClickHandler onPick={handlePickLocation} />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker
            position={position}
            icon={pickerIcon}
            draggable={true}
            eventHandlers={{
              dragend: (e) => {
                const marker = e.target;
                const pos = marker.getLatLng();
                handlePickLocation(pos.lat, pos.lng);
              },
            }}
          />
        </MapContainer>
      </div>

<Button type="button" onClick={() => onLocationSelect(position[0],position[1],currentAddress)}>Confirmar ubicación</Button>
      {/* Address Confirmation Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2 text-xs font-semibold text-emerald-900">
        <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span className="truncate">{currentAddress}</span>
      </div>
    </div>
  );
}
