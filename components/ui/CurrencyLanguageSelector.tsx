"use client";

import { Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function CurrencyLanguageSelector() {
  const { lang, setLang } = useApp();

  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-border-soft bg-surface-secondary p-1 text-xs font-semibold">
      <button
        type="button"
        onClick={() => setLang(lang === "FR" ? "EN" : "FR")}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-navy hover:bg-white transition cursor-pointer"
        title={lang === "FR" ? "Passer en Anglais" : "Switch to French"}
      >
        <Globe className="h-3.5 w-3.5 text-electric" />
        <span>{lang}</span>
      </button>

      <span className="h-3.5 w-px bg-border-soft" />

      <span
        className="rounded-lg px-2 py-1 text-xs font-bold text-navy select-none"
        title={lang === "FR" ? "Paiements en Euro (EUR)" : "Payments in Euro (EUR)"}
      >
        EUR €
      </span>
    </div>
  );
}

