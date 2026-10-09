import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, X } from 'lucide-react';
import { mockIncidents } from '../../data/mockData';
import { Incident } from '../../types';
import { Badge } from '../ui/badge';
import SafeImage from '../common/SafeImage';

interface CityInteractiveMapProps {
  onSelectIncident?: (incident: Incident) => void;
}

export default function CityInteractiveMap({ onSelectIncident }: CityInteractiveMapProps) {
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [activeIncident, setActiveIncident] = useState<Incident | null>(mockIncidents[0]);

  const zones = [
    { id: 'all', name: 'Toda Cochabamba', count: mockIncidents.length },
    { id: 'Zona Central', name: 'Zona Central', count: mockIncidents.filter(i => i.location.zone === 'Zona Central').length },
    { id: 'Zona Norte', name: 'Zona Norte', count: mockIncidents.filter(i => i.location.zone === 'Zona Norte').length },
    { id: 'Zona Sud', name: 'Zona Sud', count: mockIncidents.filter(i => i.location.zone === 'Zona Sud').length },
    { id: 'Zona Este', name: 'Zona Este', count: mockIncidents.filter(i => i.location.zone === 'Zona Este').length },
  ];

  const filtered = mockIncidents.filter(i => selectedZone === 'all' || i.location.zone === selectedZone);

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500 text-white ring-amber-300',
    in_progress: 'bg-blue-600 text-white ring-blue-300',
    resolved: 'bg-emerald-600 text-white ring-emerald-300',
    closed: 'bg-slate-500 text-white ring-slate-300',
  };

  const handlePinClick = (inc: Incident) => {
    setActiveIncident(inc);
    if (onSelectIncident) onSelectIncident(inc);
  };

  // Map pin positions mapped visually across Cochabamba map grid
  const pinCoordinates: Record<string, { top: string; left: string }> = {
    INC001: { top: '42%', left: '48%' }, // Central
    INC002: { top: '48%', left: '52%' }, // Central
    INC003: { top: '35%', left: '68%' }, // Este
    INC004: { top: '65%', left: '40%' }, // Sud
    INC005: { top: '22%', left: '42%' }, // Norte
    INC006: { top: '38%', left: '50%' }, // Central
  };

  return (
    <div className="relative w-full h-[520px] bg-slate-100 rounded-3xl border border-slate-200 shadow-inner overflow-hidden flex flex-col">
      {/* Top Controls Overlay */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        {/* Zone Selector Chips */}
        <div className="flex flex-wrap gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/90 shadow-sm">
          {zones.map((zone) => (
            <button
              key={zone.id}
              onClick={() => setSelectedZone(zone.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedZone === zone.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {zone.name} ({zone.count})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-200 shadow-sm text-xs font-semibold text-slate-700">
          <Navigation className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span>Cochabamba, Bolivia</span>
        </div>
      </div>

      {/* Vector Map Canvas Grid */}
      <div className="relative flex-1 w-full h-full bg-gradient-to-br from-emerald-50/40 via-teal-50/30 to-sky-50/50 overflow-hidden">
        {/* Decorative Grid Lines */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #059669 1px, transparent 1px),
              linear-gradient(to bottom, #059669 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
          }}
        />

        {/* City Zones Labels */}
        <div className="absolute top-12 left-10 text-emerald-900/40 text-xs font-bold uppercase tracking-widest pointer-events-none">
          Zona Norte (Querqueru / Cala Cala)
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-teal-900/30 text-sm font-extrabold uppercase tracking-widest pointer-events-none">
          Distrito Central (Prado / Plaza 14 Sep)
        </div>
        <div className="absolute bottom-12 right-12 text-slate-700/40 text-xs font-bold uppercase tracking-widest pointer-events-none">
          Zona Sud / Alalay
        </div>
        <div className="absolute top-24 right-16 text-emerald-900/40 text-xs font-bold uppercase tracking-widest pointer-events-none">
          Zona Este / San Pedro
        </div>

        {/* Primary Avenues Graphic Paths */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-emerald-600/20" strokeWidth="6" fill="none">
          {/* Av. Blanco Galindo / Heroínas */}
          <path d="M 0 260 Q 400 250 1000 270" strokeWidth="8" strokeDasharray="6 4" />
          {/* Av. América */}
          <path d="M 100 120 Q 500 110 900 130" strokeWidth="6" />
          {/* Av. Ayacucho / Panamericana */}
          <path d="M 480 0 Q 490 300 450 600" strokeWidth="7" />
        </svg>

        {/* Interactive Incident Map Pins */}
        {filtered.map((incident) => {
          const pos = pinCoordinates[incident.id] || { top: '50%', left: '50%' };
          const isSelected = activeIncident?.id === incident.id;
          const statusClass = statusColors[incident.status] || statusColors.pending;

          return (
            <motion.div
              key={incident.id}
              style={{ top: pos.top, left: pos.left }}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
              whileHover={{ scale: 1.25 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handlePinClick(incident)}
            >
              {/* Pulse effect */}
              <div
                className={`absolute -inset-2 rounded-full opacity-40 animate-ping ${
                  incident.priority === 'critical' ? 'bg-red-500' : 'bg-emerald-500'
                }`}
              />

              {/* Pin icon */}
              <div
                className={`relative flex items-center justify-center w-9 h-9 rounded-full shadow-lg ring-4 ${statusClass} transition-all duration-200 ${
                  isSelected ? 'scale-125 ring-emerald-500 z-20 shadow-emerald-500/30' : ''
                }`}
              >
                <MapPin className="w-5 h-5 text-white" />
              </div>

              {/* Tooltip on hover */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block whitespace-nowrap bg-slate-900 text-white text-xs font-semibold px-2.5 py-1 rounded-lg shadow-xl z-30 pointer-events-none">
                {incident.title}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Selected Incident Detail Card Drawer */}
      <AnimatePresence>
        {activeIncident && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="absolute bottom-4 left-4 right-4 z-30 bg-white/95 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <div className="w-full sm:w-24 h-20 sm:h-24 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
              <SafeImage
                src={activeIncident.images?.[0]}
                alt={activeIncident.title}
                category={activeIncident.category}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-xs font-semibold">
                  {activeIncident.location.zone}
                </Badge>
                <button
                  onClick={() => setActiveIncident(null)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h4 className="font-bold text-slate-900 text-sm sm:text-base truncate mt-1">
                {activeIncident.title}
              </h4>
              <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                {activeIncident.description}
              </p>
              <p className="text-xs text-emerald-700 font-medium mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {activeIncident.location.address}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 z-20 hidden lg:flex items-center gap-3 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm text-[11px] font-semibold text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span>Pendiente</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
          <span>En Progreso</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          <span>Resuelto</span>
        </div>
      </div>
    </div>
  );
}
