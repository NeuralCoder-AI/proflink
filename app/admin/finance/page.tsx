"use client";

import { useState, FormEvent } from "react";
import {
  CreditCard,
  FileText,
  PlusCircle,
  Search,
  Tag,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { InvoiceModal } from "@/components/billing/InvoiceModal";
import { useApp } from "@/context/AppContext";
import { formatFromEur } from "@/lib/format";
import { Transaction } from "@/types";

export default function AdminFinancePage() {
  const {
    transactions,
    coupons,
    createCoupon,
    toggleCouponActive,
    currency,
    lang,
    showToast,
  } = useApp();

  const [gatewayFilter, setGatewayFilter] = useState<
    "ALL" | "stripe" | "paypal"
  >("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<Transaction | null>(
    null
  );

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("15");
  const [maxUsage, setMaxUsage] = useState("250");
  const [expiresAt, setExpiresAt] = useState("2027-06-30");
  const [description, setDescription] = useState("");

  const filteredTxns = transactions.filter((txn) => {
    const matchesGateway =
      gatewayFilter === "ALL"
        ? true
        : gatewayFilter === "paypal"
        ? txn.paymentMethod === "paypal"
        : txn.paymentMethod !== "paypal";

    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      txn.reference.toLowerCase().includes(q) ||
      txn.studentName.toLowerCase().includes(q) ||
      txn.courseTitle.toLowerCase().includes(q) ||
      txn.teacherName.toLowerCase().includes(q);

    return matchesGateway && matchesQuery;
  });

  const handleCreatePromo = (e: FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode.length < 3) {
      showToast(
        lang === "FR"
          ? "Le code promo doit contenir au moins 3 caractères."
          : "Promo code must be at least 3 characters.",
        "error"
      );
      return;
    }
    if (coupons.some((c) => c.code.toUpperCase() === cleanCode)) {
      showToast(
        lang === "FR"
          ? "Ce code promotionnel existe déjà."
          : "This promo code already exists.",
        "error"
      );
      return;
    }
    createCoupon({
      code: cleanCode,
      discountType,
      discountValue: Math.max(1, Number(discountValue) || 10),
      active: true,
      maxUsage: Math.max(1, Number(maxUsage) || 100),
      expiresAt,
      description:
        description.trim() ||
        `Offre promotionnelle (${discountValue}${
          discountType === "percentage" ? "%" : " €/$"
        })`,
    });
    setCode("");
    setDescription("");
  };

  const formatMethodBadge = (method: string) => {
    switch (method) {
      case "stripe_card":
        return lang === "FR" ? "Stripe · Carte" : "Stripe · Card";
      case "apple_pay":
        return "Stripe · Apple Pay";
      case "google_pay":
        return "Stripe · Google Pay";
      case "paypal":
        return "PayPal";
      default:
        return method;
    }
  };

  return (
    <DashboardShell
      space="admin"
      title={
        lang === "FR"
          ? "Transactions Internationales & Codes Promo"
          : "International Transactions & Promo Codes"
      }
      subtitle={
        lang === "FR"
          ? "Suivez les paiements Stripe / Apple Pay / Google Pay / PayPal et gérez les campagnes promotionnelles."
          : "Audit Stripe & PayPal international payments and manage active promotional codes."
      }
    >
      <div className="space-y-10">
        {/* INTERNATIONAL PAYMENT HISTORY */}
        <section className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
          <div className="p-6 border-b border-border-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-electric" />
                <span>
                  {lang === "FR"
                    ? "Historique des paiements internationaux"
                    : "International Payment Ledger"}
                </span>
              </h2>
              <p className="text-xs text-slate-secondary mt-0.5">
                {filteredTxns.length}{" "}
                {lang === "FR"
                  ? "transactions affichées"
                  : "transactions shown"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={
                    lang === "FR"
                      ? "Réf, élève, cours..."
                      : "Ref, student, course..."
                  }
                  className="rounded-xl border border-border-soft pl-9 pr-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div className="inline-flex rounded-xl border border-border-soft bg-surface-secondary p-1 text-xs font-semibold">
                {[
                  {
                    id: "ALL" as const,
                    label: lang === "FR" ? "Tous" : "All",
                  },
                  { id: "stripe" as const, label: "Stripe / Wallets" },
                  { id: "paypal" as const, label: "PayPal" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGatewayFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                      gatewayFilter === tab.id
                        ? "bg-white text-electric shadow-2xs font-bold"
                        : "text-slate-secondary hover:text-navy"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-secondary border-b border-border-soft text-[11px] font-bold uppercase tracking-wider text-slate-secondary">
                  <th className="py-3.5 px-5">
                    {lang === "FR" ? "Référence" : "Reference"}
                  </th>
                  <th className="py-3.5 px-4">
                    {lang === "FR" ? "Élève & Pays" : "Student & Country"}
                  </th>
                  <th className="py-3.5 px-4">
                    {lang === "FR"
                      ? "Cours & Professeur"
                      : "Course & Instructor"}
                  </th>
                  <th className="py-3.5 px-4">
                    {lang === "FR" ? "Passerelle" : "Gateway"}
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    {lang === "FR" ? "Montant Brut" : "Gross Amount"}
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    {lang === "FR" ? "Commission (15%)" : "Fee (15%)"}
                  </th>
                  <th className="py-3.5 px-5 text-right">
                    {lang === "FR" ? "Statut" : "Status"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft text-sm">
                {filteredTxns.map((txn) => (
                  <tr
                    key={txn.id}
                    className="hover:bg-surface-secondary/50 transition"
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(txn)}
                        className="inline-flex items-center gap-1 font-mono text-xs font-bold text-electric hover:underline cursor-pointer"
                        title="Ouvrir la facture TVA"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {txn.reference}
                      </button>
                      <p className="text-[11px] text-slate-secondary">
                        {txn.createdAt}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-semibold text-navy text-xs sm:text-sm">
                        {txn.studentName}
                      </p>
                      <p className="text-xs text-slate-secondary">
                        {txn.studentCountry}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-xs font-bold text-navy line-clamp-1">
                        {txn.courseTitle}
                      </p>
                      <p className="text-xs text-slate-secondary">
                        {txn.teacherName}
                        {txn.couponCode && (
                          <span className="ml-2 rounded bg-electric-soft px-1.5 py-0.5 text-[10px] font-mono font-bold text-electric">
                            {txn.couponCode}
                          </span>
                        )}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold ${
                          txn.paymentMethod === "paypal"
                            ? "bg-amber-soft text-amber-hover"
                            : "bg-electric-soft text-electric"
                        }`}
                      >
                        {formatMethodBadge(txn.paymentMethod)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-bold text-navy whitespace-nowrap">
                      {formatFromEur(txn.amountEur, currency)}
                    </td>

                    <td className="py-3.5 px-4 text-right font-semibold text-emerald-700 whitespace-nowrap">
                      {formatFromEur(txn.commissionEur, currency)}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          txn.status === "completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {txn.status === "completed"
                          ? lang === "FR"
                            ? "Complété"
                            : "Completed"
                          : lang === "FR"
                          ? "Remboursé"
                          : "Refunded"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* PROMO CODES MANAGEMENT */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-border-soft bg-white p-6 shadow-2xs space-y-5">
            <div>
              <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-electric" />
                <span>
                  {lang === "FR"
                    ? "Créer un code promotionnel"
                    : "Create Promo Code"}
                </span>
              </h2>
              <p className="text-xs text-slate-secondary mt-1">
                {lang === "FR"
                  ? "Le code créé sera immédiatement utilisable dans le tunnel de paiement."
                  : "Created codes become immediately valid in checkout."}
              </p>
            </div>

            <form onSubmit={handleCreatePromo} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  Code *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Ex: AUTUMN25"
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-mono font-bold uppercase text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    Type
                  </label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(
                        e.target.value as "percentage" | "fixed"
                      )
                    }
                    className="w-full rounded-xl border border-border-soft bg-white px-3 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  >
                    <option value="percentage">
                      {lang === "FR" ? "Pourcentage (%)" : "Percentage (%)"}
                    </option>
                    <option value="fixed">
                      {lang === "FR"
                        ? "Montant fixe (€ / $ / £)"
                        : "Fixed (€ / $ / £)"}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Valeur" : "Value"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={discountType === "percentage" ? 100 : 500}
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-bold text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Quota max" : "Max Uses"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={maxUsage}
                    onChange={(e) => setMaxUsage(e.target.value)}
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Expiration" : "Expires On"}
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Description" : "Description"}
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Offre lancement rentrée internationale"
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer"
              >
                <Tag className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? "Créer & Activer le code promo"
                    : "Create & Activate Coupon"}
                </span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-border-soft bg-white p-6 shadow-2xs space-y-4">
            <h2 className="text-lg font-bold text-navy flex items-center gap-2">
              <Tag className="h-5 w-5 text-amber" />
              <span>
                {lang === "FR"
                  ? "Codes promotionnels configurés"
                  : "Configured Promo Codes"}
              </span>
            </h2>

            <div className="space-y-3">
              {coupons.map((cpn) => (
                <div
                  key={cpn.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border-soft bg-surface-secondary/60 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-navy px-3 py-1 font-mono text-xs font-extrabold text-white">
                        {cpn.code}
                      </span>
                      <span className="rounded-md bg-electric-soft px-2.5 py-0.5 text-xs font-bold text-electric">
                        {cpn.discountType === "percentage"
                          ? `-${cpn.discountValue}%`
                          : `-${cpn.discountValue} € / $ / £`}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          cpn.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {cpn.active
                          ? lang === "FR"
                            ? "Actif"
                            : "Active"
                          : lang === "FR"
                          ? "Désactivé"
                          : "Disabled"}
                      </span>
                    </div>
                    <p className="text-xs text-navy font-medium">
                      {cpn.description}
                    </p>
                    <p className="text-[11px] text-slate-secondary">
                      {lang === "FR" ? "Utilisations :" : "Uses:"}{" "}
                      {cpn.usageCount} / {cpn.maxUsage} ·{" "}
                      {lang === "FR" ? "Expire le" : "Expires"} {cpn.expiresAt}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCouponActive(cpn.id)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer shrink-0 ${
                      cpn.active
                        ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                        : "border-border-soft bg-white text-slate-secondary hover:text-navy"
                    }`}
                  >
                    {cpn.active ? (
                      <>
                        <ToggleRight className="h-5 w-5 text-emerald-600" />
                        <span>
                          {lang === "FR" ? "Désactiver" : "Disable"}
                        </span>
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-5 w-5 text-slate-400" />
                        <span>{lang === "FR" ? "Activer" : "Enable"}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {selectedInvoice && (
        <InvoiceModal
          open={Boolean(selectedInvoice)}
          transaction={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </DashboardShell>
  );
}
