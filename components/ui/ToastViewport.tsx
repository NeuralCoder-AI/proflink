"use client";

import {
  CheckCircle2,
  Info,
  AlertTriangle,
  XCircle,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-[85] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none print:hidden"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "error"
            ? XCircle
            : toast.type === "warning"
            ? AlertTriangle
            : toast.type === "info"
            ? Info
            : CheckCircle2;

        const iconColor =
          toast.type === "error"
            ? "text-rose-600"
            : toast.type === "warning"
            ? "text-amber"
            : toast.type === "info"
            ? "text-electric"
            : "text-emerald-600";

        const borderClass =
          toast.type === "error"
            ? "border-rose-200 bg-white"
            : "border-border-soft bg-white";

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg shadow-navy/10 transition-all ${borderClass}`}
          >
            <Icon className={`h-5 w-5 shrink-0 mt-0.5 ${iconColor}`} />
            <p className="text-sm font-medium text-navy flex-1 leading-snug">
              {toast.title}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-secondary hover:text-navy rounded-md p-0.5 cursor-pointer"
              aria-label="Fermer la notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
