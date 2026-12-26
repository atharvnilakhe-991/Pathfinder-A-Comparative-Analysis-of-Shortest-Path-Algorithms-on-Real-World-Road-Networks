import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`rounded-xl bg-rose-50 border border-rose-200 p-4 text-rose-800 ${className}`}
      role="alert"
    >
      <div className="flex items-start">
        <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 shrink-0" />
        <div className="ml-3 flex-1">
          <h4 className="text-sm font-semibold text-rose-900">Routing Request Failed</h4>
          <p className="text-xs text-rose-700 mt-1 leading-relaxed">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-rose-800 bg-white border border-rose-300 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition-colors shadow-2xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
