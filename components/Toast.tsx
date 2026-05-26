"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastVariant = "success" | "error" | "info";
type Toast = { id: number; message: string; variant: ToastVariant };

const ToastContext = createContext<((msg: string, variant?: ToastVariant) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((message: string, variant: ToastVariant = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, variant }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onClose={() => setToasts((arr) => arr.filter((x) => x.id !== t.id))} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const styles = {
    success: { icon: CheckCircle2, bg: "bg-emerald-50 border-emerald-200 text-emerald-900", iconColor: "text-emerald-600" },
    error: { icon: AlertCircle, bg: "bg-red-50 border-red-200 text-red-900", iconColor: "text-red-600" },
    info: { icon: Info, bg: "bg-blue-50 border-blue-200 text-blue-900", iconColor: "text-blue-600" },
  };
  const { icon: Icon, bg, iconColor } = styles[toast.variant];
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border shadow-sm modal-pop ${bg}`}>
      <Icon size={18} className={`shrink-0 mt-0.5 ${iconColor}`} />
      <div className="flex-1 text-sm">{toast.message}</div>
      <button onClick={onClose} className="text-current opacity-50 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast precisa de ToastProvider");
  return ctx;
}
