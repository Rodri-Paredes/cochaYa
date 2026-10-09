import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface LoadingSkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export default function LoadingSkeleton({
  className,
  variant = 'rectangular',
  width,
  height,
}: LoadingSkeletonProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'animate-pulse bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200',
        'rounded-lg',
        variant === 'circular' && 'rounded-full',
        variant === 'text' && 'h-4 rounded',
        className
      )}
      style={{ width, height }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-200/50 p-5 space-y-4">
      <div className="flex gap-4">
        <LoadingSkeleton variant="rectangular" width={128} height={128} className="rounded-xl" />
        <div className="flex-1 space-y-3">
          <LoadingSkeleton variant="text" className="w-3/4" height={20} />
          <LoadingSkeleton variant="text" className="w-full" height={14} />
          <LoadingSkeleton variant="text" className="w-2/3" height={14} />
          <div className="flex gap-2">
            <LoadingSkeleton variant="rectangular" width={80} height={24} className="rounded-full" />
            <LoadingSkeleton variant="rectangular" width={60} height={24} className="rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="space-y-3">
      <LoadingSkeleton variant="rectangular" className="w-full h-10" />
      <LoadingSkeleton variant="rectangular" className="w-full h-16" />
      <LoadingSkeleton variant="rectangular" className="w-full h-16" />
      <LoadingSkeleton variant="rectangular" className="w-full h-16" />
      <LoadingSkeleton variant="rectangular" className="w-full h-16" />
    </div>
  );
}
