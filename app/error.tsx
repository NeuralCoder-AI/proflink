"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Proflink runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md w-full rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-5">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>
        <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-rose-600">
            Erreur 500
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-navy">
            Une erreur inattendue est survenue
          </h1>
          <p className="mt-2 text-sm text-slate-secondary">
            Nos services ont rencontré un incident temporaire. Vous pouvez
            réessayer ou revenir à l&apos;accueil.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Réessayer
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-border-soft px-5 py-2.5 text-sm font-bold text-navy hover:border-electric transition"
          >
            Accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
