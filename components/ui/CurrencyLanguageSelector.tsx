"use client";

import { Globe } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Currency } from "@/types";

export function CurrencyLanguageSelector() {
  const { lang, setLang, currency, setCurrency } = useApp();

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

      <select
        value={currency}
        onChange={(e) => setCurrency(e.target.value as Currency)}
        aria-label={lang === "FR" ? "Sélecteur de devise" : "Currency selector"}
        className="rounded-lg bg-transparent px-1.5 py-1 text-xs font-bold text-navy hover:bg-white focus:outline-none cursor-pointer"
      >
        <option value="EUR">EUR €</option>
        <option value="USD">USD $</option>
        <option value="GBP">GBP £</option>
      </select>
    </div>
  );
}

