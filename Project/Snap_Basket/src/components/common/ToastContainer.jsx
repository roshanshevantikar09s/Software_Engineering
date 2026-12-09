import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ToastContainer() {
  const { toasts, removeToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg border backdrop-blur-md ${
              isError
                ? 'bg-rose-50/95 border-rose-200 text-rose-900'
                : isInfo
                ? 'bg-white/95 border-slate-200 text-slate-800'
                : 'bg-emerald-900/95 border-emerald-700 text-white'
            }`}
          >
            {isError ? (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            ) : isInfo ? (
              <Info className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-300 shrink-0" />
            )}
            <p className="text-sm font-medium flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-lg opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
