"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";

export default function NotFound() {
  const { lang } = useApp();

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col items-center justify-center p-6 text-center">
      <BrandLogo size="lg" />
      <span className="mt-8 rounded-full bg-electric-soft px-3.5 py-1 text-xs font-bold text-electric">
        {lang === "FR" ? "Erreur 404" : "Error 404"}
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-navy">
        {lang === "FR" ? "Cette page est introuvable" : "Page not found"}
      </h1>
      <p className="mt-2 text-sm text-slate-secondary max-w-md">
        {lang === "FR"
          ? "Le lien que vous avez suivi a peut-être changé ou n'existe plus sur Proflink."
          : "The link you followed may have changed or no longer exists on Proflink."}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-electric px-5 py-3 text-sm font-bold text-white hover:bg-electric-hover transition"
        >
          {lang === "FR" ? "Retour à l'accueil" : "Back to Home"}
        </Link>
        <Link
          href="/courses"
          className="rounded-xl border border-border-soft bg-white px-5 py-3 text-sm font-bold text-navy hover:border-electric transition"
        >
          {lang === "FR" ? "Explorer les cours" : "Explore Courses"}
        </Link>
      </div>
    </div>
  );
}
