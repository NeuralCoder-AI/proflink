import { CourseFormat, CourseLevel, Currency, UILanguage } from "@/types";

export const CURRENCY_RATES_FROM_EUR: Record<Currency, number> = {
  EUR: 1,
  USD: 1.1,
  GBP: 0.85,
};

export function convertFromEur(amountEur: number, currency: Currency): number {
  if (amountEur === 0) return 0;
  const converted = amountEur * CURRENCY_RATES_FROM_EUR[currency];
  return Number(converted.toFixed(converted % 1 === 0 ? 0 : 2));
}

export function getCoursePriceInCurrency(
  priceEur: number,
  priceUsd: number | undefined,
  currency: Currency
): number {
  if (priceEur === 0) return 0;
  if (currency === "EUR") return priceEur;
  if (currency === "USD" && priceUsd !== undefined && priceUsd > 0) {
    return priceUsd;
  }
  return Math.round(priceEur * CURRENCY_RATES_FROM_EUR[currency]);
}

export function formatCoursePrice(
  priceEur: number,
  priceUsd: number,
  currency: Currency,
  lang: UILanguage = "FR"
): string {
  if (priceEur === 0 && priceUsd === 0) {
    return lang === "FR" ? "Gratuit" : "Free";
  }
  const value = getCoursePriceInCurrency(priceEur, priceUsd, currency);
  return formatAmount(value, currency);
}

export function formatAmount(amount: number, currency: Currency): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  if (currency === "EUR") {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  if (currency === "GBP") {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatFromEur(amountEur: number, currency: Currency): string {
  return formatAmount(convertFromEur(amountEur, currency), currency);
}

export function getCurrencySymbol(currency: Currency): string {
  if (currency === "EUR") return "€";
  if (currency === "GBP") return "£";
  return "$";
}

export function getFormatLabel(format: CourseFormat, lang: UILanguage): string {
  const labels: Record<CourseFormat, { FR: string; EN: string }> = {
    video: { FR: "Préenregistré", EN: "Self-paced Video" },
    live: { FR: "En Direct (Live)", EN: "Live Cohort" },
    hybrid: { FR: "Hybride (Vidéo + Live)", EN: "Hybrid (Video + Live)" },
  };
  return labels[format][lang];
}

export function getLevelLabel(level: CourseLevel, lang: UILanguage): string {
  if (lang === "FR") return level;
  const map: Record<CourseLevel, string> = {
    Débutant: "Beginner",
    Intermédiaire: "Intermediate",
    Avancé: "Advanced",
  };
  return map[level];
}

export function formatLiveDate(isoString: string, lang: UILanguage): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(lang === "FR" ? "fr-FR" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
