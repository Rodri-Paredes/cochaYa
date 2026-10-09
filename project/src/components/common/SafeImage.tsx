import React, { useState } from 'react';
import { MapPin } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackText?: string;
  category?: string;
}

export default function SafeImage({
  src,
  alt = 'Imagen',
  className = '',
  fallbackText = 'cochaYa! Mantenimiento',
  category,
  ...props
}: SafeImageProps) {
  const [error, setError] = useState(false);

  // Decorative gradients for fallback
  const categoryGradients: Record<string, string> = {
    potholes: 'from-amber-600 to-slate-800',
    street_lights: 'from-yellow-500 to-amber-700',
    green_areas: 'from-emerald-600 to-teal-800',
    garbage: 'from-orange-600 to-red-800',
    water: 'from-cyan-600 to-blue-800',
    infrastructure: 'from-purple-600 to-indigo-800',
  };

  const gradient = (category && categoryGradients[category]) || 'from-teal-600 to-emerald-700';

  if (error || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br ${gradient} text-white overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative z-10 flex flex-col items-center justify-center text-center p-3">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-2 shadow-inner">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <span className="text-xs font-semibold tracking-wide text-white/90 drop-shadow-sm truncate max-w-[90%]">
            {alt || fallbackText}
          </span>
          <span className="text-[10px] text-white/75 mt-0.5 font-medium">cochaYa! Urbano</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setError(true)}
      {...props}
    />
  );
}
