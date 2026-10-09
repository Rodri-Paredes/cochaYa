import { motion } from 'framer-motion';
import {
  MessageCircle,
  ThumbsUp,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Loader2,
  XCircle,
} from 'lucide-react';
import { Incident } from '../../types';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/badge';
import SafeImage from '../common/SafeImage';

interface IncidentCardProps {
  incident: Incident;
  onClick?: () => void;
  delay?: number;
  compact?: boolean;
}

const statusConfig = {
  pending: {
    icon: Clock,
    color: 'bg-amber-50 text-amber-700 border-amber-200/80',
    label: 'Pendiente',
  },
  in_progress: {
    icon: Loader2,
    color: 'bg-blue-50 text-blue-700 border-blue-200/80',
    label: 'En Progreso',
  },
  resolved: {
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    label: 'Resuelto',
  },
  closed: {
    icon: XCircle,
    color: 'bg-slate-100 text-slate-600 border-slate-200',
    label: 'Cerrado',
  },
};

const priorityConfig = {
  low: { color: 'bg-slate-100 text-slate-700 border-slate-200', label: 'Baja' },
  medium: { color: 'bg-teal-50 text-teal-700 border-teal-200', label: 'Media' },
  high: { color: 'bg-orange-50 text-orange-700 border-orange-200', label: 'Alta' },
  critical: { color: 'bg-red-50 text-red-700 border-red-200', label: 'Crítica' },
};

const categoryLabels: Record<string, string> = {
  potholes: 'Baches y Pavimento',
  street_lights: 'Alumbrado Público',
  green_areas: 'Áreas Verdes',
  garbage: 'Limpieza y Basura',
  water: 'Fugas de Agua',
  infrastructure: 'Infraestructura',
};

export default function IncidentCard({ incident, onClick, delay = 0, compact = false }: IncidentCardProps) {
  const status = statusConfig[incident.status] || statusConfig.pending;
  const priority = priorityConfig[incident.priority] || priorityConfig.medium;
  const categoryLabel = categoryLabels[incident.category] || incident.category;
  const StatusIcon = status.icon;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-BO', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      whileHover={{ y: -2, scale: 1.005 }}
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden cursor-pointer',
        'hover:shadow-md hover:border-emerald-300 transition-all duration-200 text-slate-800',
        compact ? 'p-4' : 'p-5'
      )}
    >
      <div className="flex gap-4">
        {/* Image */}
        {!compact && (
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 border border-slate-200">
            <SafeImage
              src={incident.images?.[0]}
              alt={incident.title}
              category={incident.category}
              className="w-full h-full object-cover"
            />
            {incident.priority === 'critical' && (
              <div className="absolute top-2 left-2 z-10">
                <AlertCircle className="w-5 h-5 text-red-500 fill-red-100 animate-pulse" />
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h3 className="font-bold text-slate-900 mb-1 text-base sm:text-lg line-clamp-1">
                {incident.title}
              </h3>
              {!compact && (
                <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 mb-3">
                  {incident.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className={cn('text-xs font-medium px-2.5 py-0.5 rounded-lg border', status.color)}>
              <StatusIcon className={cn('w-3.5 h-3.5 mr-1', incident.status === 'in_progress' && 'animate-spin')} />
              {status.label}
            </Badge>
            <Badge variant="outline" className={cn('text-xs font-medium px-2.5 py-0.5 rounded-lg border', priority.color)}>
              {priority.label}
            </Badge>
            {!compact && (
              <Badge variant="outline" className="text-xs bg-slate-50 text-slate-600 border-slate-200 rounded-lg">
                {categoryLabel}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span className="truncate max-w-[150px] font-medium">{incident.location.zone}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{formatDate(incident.createdAt)}</span>
            </div>
          </div>

          {!compact && (
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-1 text-xs text-slate-600">
                <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-medium">{incident.votes}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-600">
                <MessageCircle className="w-3.5 h-3.5 text-blue-600" />
                <span className="font-medium">{incident.comments}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
