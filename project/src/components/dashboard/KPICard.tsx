import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'cyan';
  delay?: number;
}

const colorVariants = {
  blue: {
    iconBg: 'bg-blue-100 text-blue-700',
    badge: 'text-blue-700 bg-blue-50',
  },
  green: {
    iconBg: 'bg-emerald-100 text-emerald-700',
    badge: 'text-emerald-700 bg-emerald-50',
  },
  amber: {
    iconBg: 'bg-amber-100 text-amber-700',
    badge: 'text-amber-700 bg-amber-50',
  },
  red: {
    iconBg: 'bg-red-100 text-red-700',
    badge: 'text-red-700 bg-red-50',
  },
  purple: {
    iconBg: 'bg-purple-100 text-purple-700',
    badge: 'text-purple-700 bg-purple-50',
  },
  cyan: {
    iconBg: 'bg-teal-100 text-teal-700',
    badge: 'text-teal-700 bg-teal-50',
  },
};

export default function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  color = 'blue',
  delay = 0,
}: KPICardProps) {
  const variant = colorVariants[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4, ease: 'easeOut' }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md transition-all text-slate-800"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
          <motion.p
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.2, duration: 0.3 }}
            className="text-3xl font-extrabold text-slate-900"
          >
            {value}
          </motion.p>
          {subtitle && <p className="text-slate-500 text-xs mt-1 font-medium">{subtitle}</p>}
        </div>

        <div className={cn('p-3 rounded-xl', variant.iconBg)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {trend && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: delay + 0.3, duration: 0.3 }}
          className="flex items-center gap-1.5 mt-3 pt-3 border-t border-slate-100"
        >
          {trend.value > 0 ? (
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          ) : (
            <TrendingDown className="w-4 h-4 text-emerald-600" />
          )}
          <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-md', variant.badge)}>
            {Math.abs(trend.value)}% {trend.label}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
