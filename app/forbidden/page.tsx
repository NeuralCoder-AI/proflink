import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col items-center justify-center px-4 text-center">
      <div className="max-w-md w-full rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-5">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>
        <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-soft text-amber-hover flex items-center justify-center">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-amber-hover">
            Erreur 403
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-navy">
            Accès refusé
          </h1>
          <p className="mt-2 text-sm text-slate-secondary">
            Votre rôle actuel ne vous autorise pas à accéder à cet espace
            sécurisé de Proflink.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white hover:bg-electric-hover transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl border border-border-soft px-5 py-2.5 text-sm font-bold text-navy hover:border-electric transition"
          >
            Changer de compte
          </Link>
        </div>
      </div>
    </div>
  );
}
