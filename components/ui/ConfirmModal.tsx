"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  onConfirm: (reason?: string) => void;
  onClose: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Annuler",
  variant = "danger",
  requireReason = false,
  reasonLabel = "Motif (transmis à l'utilisateur)",
  reasonPlaceholder = "Précisez la raison...",
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const [reason, setReason] = useState("");

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) return;
    onConfirm(reason.trim() || undefined);
    setReason("");
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                variant === "danger"
                  ? "bg-rose-50 text-rose-600"
                  : "bg-electric-soft text-electric"
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-navy leading-snug">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-secondary hover:bg-surface-secondary hover:text-navy cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-slate-secondary leading-relaxed">
          {description}
        </p>

        {requireReason && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {reasonLabel} *
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={reasonPlaceholder}
              className="w-full rounded-xl border border-border-soft p-3 text-sm text-navy focus:border-electric focus:outline-none"
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-soft px-4 py-2.5 text-xs sm:text-sm font-semibold text-navy hover:bg-surface-secondary transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={requireReason && !reason.trim()}
            onClick={handleConfirm}
            className={`rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition cursor-pointer disabled:opacity-50 ${
              variant === "danger"
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-electric hover:bg-electric-hover"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

