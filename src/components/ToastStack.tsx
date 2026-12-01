import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  title: string;
  detail: string;
  tone: 'success' | 'info';
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-[360px] w-[calc(100vw-40px)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-[#0e1319] border border-[#14f195]/60 px-4 py-3 shadow-2xl flex items-start gap-3"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#14f195] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#14f195] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-manrope text-[13px] font-medium text-white leading-tight">
              {toast.title}
            </p>
            <p className="font-mono-tabular text-[11px] text-slate-300 mt-1 break-words">
              {toast.detail}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
