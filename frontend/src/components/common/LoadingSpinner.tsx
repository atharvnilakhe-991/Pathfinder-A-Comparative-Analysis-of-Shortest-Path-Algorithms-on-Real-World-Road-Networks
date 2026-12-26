import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Calculating route...',
  size = 'md',
}) => {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
      <Loader2 className={`${sizeMap[size]} text-indigo-600 animate-spin mb-2`} />
      <span className="text-sm font-medium text-slate-600">{message}</span>
      <span className="text-xs text-slate-400 mt-1">Executing graph search traversal</span>
    </div>
  );
};
