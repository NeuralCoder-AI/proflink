"use client";

import { useState, FormEvent } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/context/AppContext";
import {
  convertFromEur,
  formatAmount,
  formatFromEur,
  getCurrencySymbol,
} from "@/lib/format";
import { PayoutRequest } from "@/types";

export default function TeacherEarningsPage() {
  const {
    usersByRole,
    transactions,
    payouts,
    monthlyRevenueSeries,
    requestPayout,
    currency,
    lang,
    showToast,
  } = useApp();

  const teacher = usersByRole.teacher;
  const MONTHLY_REVENUE_SERIES =
    monthlyRevenueSeries.length > 0
      ? monthlyRevenueSeries.map((pt) => ({
          monthFr: pt.month,
          monthEn: pt.month,
          videoEur: pt.netEur,
          liveEur: Math.max(0, Number((pt.grossEur - pt.netEur).toFixed(2))),
          sales: transactions.length,
        }))
      : [
          {
            monthFr: "Actuel",
            monthEn: "Current",
            videoEur: 0,
            liveEur: 0,
            sales: 0,
          },
        ];

  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(0);
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutMethod, setPayoutMethod] =
    useState<PayoutRequest["method"]>("Stripe Connect");
  const [destination, setDestination] = useState("");
  const [withdrawEurInput, setWithdrawEurInput] = useState("");

  const teacherTxns = transactions.filter(
    (t) =>
      (t.teacherName === teacher.name || t.courseSlug.includes("nextjs") || t.courseSlug.includes("finance")) &&
      t.status === "completed"
  );

  const cumulativeNetEur = Number(
    teacherTxns
      .reduce((sum, t) => sum + (t.amountEur - t.commissionEur), 0)
      .toFixed(2)
  );
  const cumulativeCommissionEur = Number(
    (
      2265 + teacherTxns.reduce((sum, t) => sum + t.commissionEur, 0)
    ).toFixed(2)
  );
  const totalWithdrawnEur = payouts.reduce((sum, p) => sum + p.amountEur, 0);
  const availableBalanceEur = Math.max(
    0,
    Number((cumulativeNetEur - totalWithdrawnEur).toFixed(2))
  );

  const maxMonthlyTotal = Math.max(
    ...MONTHLY_REVENUE_SERIES.map((m) => m.videoEur + m.liveEur)
  );
  const activeMonth = MONTHLY_REVENUE_SERIES[selectedMonthIdx];

  const handleOpenPayoutModal = () => {
    setWithdrawEurInput(String(Math.floor(availableBalanceEur)));
    setPayoutModalOpen(true);
  };

  const handleSubmitPayout = (e: FormEvent) => {
    e.preventDefault();
    const valEur = Number(withdrawEurInput);
    if (!valEur || valEur < 20 || valEur > availableBalanceEur) {
      showToast(
        lang === "FR"
          ? "Montant invalide (minimum 20 € et inférieur au solde disponible)."
          : "Invalid amount (minimum €20 and within available balance).",
        "error"
      );
      return;
    }
    requestPayout({
      amountEur: Number(valEur.toFixed(2)),
      method: payoutMethod,
      destination: destination.trim(),
    });
    setPayoutModalOpen(false);
  };

  return (
    <DashboardShell
      space="teacher"
      title={
        lang === "FR"
          ? "Revenus, Commissions & Retraits"
          : "Earnings, Commissions & Payouts"
      }
      subtitle={
        lang === "FR"
          ? "Suivez l'évolution de vos ventes internationales (85 % net reversé) et demandez vos virements."
          : "Track your global course revenue (85% net instructor share) and request payouts."
      }
      actions={
        <button
          type="button"
          disabled={availableBalanceEur < 20}
          onClick={handleOpenPayoutModal}
          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-electric-hover disabled:opacity-50 transition cursor-pointer"
        >
          <Wallet className="h-4 w-4" />
          <span>
            {lang === "FR" ? "Demander un virement" : "Request Payout"}
          </span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* 4 FINANCIAL KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl border-2 border-electric/30 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-electric">
                {lang === "FR"
                  ? "Solde disponible"
                  : "Available for Payout"}
              </span>
              <Wallet className="h-4 w-4 text-electric" />
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-navy">
              {formatFromEur(availableBalanceEur, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-secondary">
              {lang === "FR"
                ? "Retirable immédiatement (Stripe / IBAN)"
                : "Ready for instant withdrawal"}
            </p>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Revenus nets cumulés" : "Total Net Earnings"}
              </span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {formatFromEur(cumulativeNetEur, currency)}
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-600">
              85% {lang === "FR" ? "part professeur" : "instructor share"}
            </p>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR"
                  ? "Commissions Proflink (15%)"
                  : "Platform Fees (15%)"}
              </span>
              <CreditCard className="h-4 w-4 text-amber" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {formatFromEur(cumulativeCommissionEur, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-secondary">
              {lang === "FR"
                ? "Hébergement vidéo, Stripe & support"
                : "Hosting, payment processing & support"}
            </p>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Total déjà viré" : "Total Paid Out"}
              </span>
              <Building2 className="h-4 w-4 text-electric" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {formatFromEur(totalWithdrawnEur, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-secondary">
              {payouts.length}{" "}
              {lang === "FR" ? "virements enregistrés" : "payouts processed"}
            </p>
          </div>
        </div>

        {/* SALES EVOLUTION INTERACTIVE CHART */}
        <section className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-navy">
                {lang === "FR"
                  ? "Évolution mensuelle des revenus nets"
                  : "Monthly Net Revenue Evolution"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-secondary mt-0.5">
                {lang === "FR"
                  ? "Survolez ou cliquez sur un mois pour inspecter la répartition Cours Vidéo vs Sessions Live."
                  : "Click or hover any month to inspect Self-Paced Video vs Live Cohort earnings."}
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-navy">
                <span className="h-3 w-3 rounded-xs bg-electric" />
                {lang === "FR" ? "Cours Vidéo" : "Video Courses"}
              </span>
              <span className="inline-flex items-center gap-1.5 text-navy">
                <span className="h-3 w-3 rounded-xs bg-amber" />
                {lang === "FR" ? "Sessions Live" : "Live Cohorts"}
              </span>
            </div>
          </div>

          {/* Active Month Detail Pill */}
          <div className="rounded-xl bg-surface-secondary border border-border-soft p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR" ? "Mois sélectionné :" : "Selected month:"}{" "}
                <strong className="text-navy">
                  {lang === "FR" ? activeMonth.monthFr : activeMonth.monthEn}{" "}
                  2026
                </strong>
              </span>
              <p className="text-xl font-extrabold text-navy mt-0.5">
                {formatFromEur(
                  activeMonth.videoEur + activeMonth.liveEur,
                  currency
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs">
              <div>
                <p className="text-slate-secondary">
                  {lang === "FR" ? "Part Vidéo" : "Video Share"}
                </p>
                <p className="font-bold text-electric text-sm">
                  {formatFromEur(activeMonth.videoEur, currency)}
                </p>
              </div>
              <div>
                <p className="text-slate-secondary">
                  {lang === "FR" ? "Part Live" : "Live Share"}
                </p>
                <p className="font-bold text-amber-hover text-sm">
                  {formatFromEur(activeMonth.liveEur, currency)}
                </p>
              </div>
            </div>
          </div>

          {/* Responsive Bar Chart */}
          <div className="pt-4">
            <div className="grid grid-cols-6 gap-2 sm:gap-5 items-end h-56 px-2 border-b border-border-soft pb-3">
              {MONTHLY_REVENUE_SERIES.map((item, idx) => {
                const total = item.videoEur + item.liveEur;
                const heightPercent = Math.round(
                  (total / maxMonthlyTotal) * 100
                );
                const videoRatio = Math.round((item.videoEur / total) * 100);
                const liveRatio = 100 - videoRatio;
                const isSelected = idx === selectedMonthIdx;

                return (
                  <button
                    key={item.monthEn}
                    type="button"
                    onMouseEnter={() => setSelectedMonthIdx(idx)}
                    onClick={() => setSelectedMonthIdx(idx)}
                    className="group h-full flex flex-col justify-end items-center gap-2 focus:outline-none cursor-pointer"
                  >
                    <span
                      className={`text-[10px] sm:text-xs font-bold transition ${
                        isSelected
                          ? "text-electric"
                          : "text-slate-secondary group-hover:text-navy"
                      }`}
                    >
                      {getCurrencySymbol(currency)}
                      {Math.round(convertFromEur(total, currency)).toLocaleString(
                        "fr-FR"
                      )}
                    </span>

                    <div
                      className={`w-full max-w-14 rounded-t-xl overflow-hidden flex flex-col transition-all ${
                        isSelected
                          ? "ring-2 ring-electric ring-offset-2"
                          : "opacity-85 group-hover:opacity-100"
                      }`}
                      style={{ height: `${Math.max(20, heightPercent)}%` }}
                    >
                      <div
                        className="w-full bg-amber transition-all"
                        style={{ height: `${liveRatio}%` }}
                      />
                      <div
                        className="w-full bg-electric transition-all"
                        style={{ height: `${videoRatio}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-6 gap-2 sm:gap-5 pt-3 text-center">
              {MONTHLY_REVENUE_SERIES.map((item, idx) => (
                <span
                  key={item.monthEn}
                  className={`text-xs font-bold ${
                    idx === selectedMonthIdx
                      ? "text-electric"
                      : "text-slate-secondary"
                  }`}
                >
                  {lang === "FR" ? item.monthFr : item.monthEn}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* PAYOUT HISTORY + COMMISSION BREAKDOWN */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Payout Requests Table */}
          <div className="xl:col-span-5 rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
            <div className="p-5 sm:p-6 border-b border-border-soft flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Historique des retraits"
                  : "Payout History"}
              </h2>
              <ArrowUpRight className="h-4 w-4 text-electric" />
            </div>

            <div className="divide-y divide-border-soft">
              {payouts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 sm:p-5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy">
                        {p.reference}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-soft text-amber-hover"
                        }`}
                      >
                        {p.status === "paid" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {p.status === "paid"
                          ? lang === "FR"
                            ? "Viré"
                            : "Paid"
                          : lang === "FR"
                          ? "En cours"
                          : "Processing"}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-secondary mt-1 truncate">
                      {p.method} · {p.destination}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {p.createdAt}
                    </p>
                  </div>

                  <span className="text-sm font-extrabold text-navy whitespace-nowrap">
                    {formatFromEur(p.amountEur, currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Commission Ledger per Transaction */}
          <div className="xl:col-span-7 rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
            <div className="p-5 sm:p-6 border-b border-border-soft">
              <h2 className="text-base sm:text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Détail des ventes & commissions"
                  : "Sales & Commission Breakdown"}
              </h2>
              <p className="text-xs text-slate-secondary mt-0.5">
                {lang === "FR"
                  ? "Transparence complète sur chaque inscription internationale"
                  : "Full transparency on gross sale, 15% platform fee, and 85% net share"}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border-soft text-[11px] font-bold uppercase tracking-wider text-slate-secondary">
                    <th className="py-3.5 px-5">
                      {lang === "FR" ? "Élève & Cours" : "Student & Course"}
                    </th>
                    <th className="py-3.5 px-4 text-right">
                      {lang === "FR" ? "Brut" : "Gross"}
                    </th>
                    <th className="py-3.5 px-4 text-right">
                      {lang === "FR" ? "Commission (15%)" : "Fee (15%)"}
                    </th>
                    <th className="py-3.5 px-5 text-right">
                      {lang === "FR" ? "Net Prof (85%)" : "Net (85%)"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft text-sm">
                  {teacherTxns.map((txn) => {
                    const netEur = Number(
                      (txn.amountEur - txn.commissionEur).toFixed(2)
                    );
                    return (
                      <tr
                        key={txn.id}
                        className="hover:bg-surface-secondary/50 transition"
                      >
                        <td className="py-3.5 px-5 max-w-xs">
                          <p className="font-semibold text-navy text-xs sm:text-sm">
                            {txn.studentName} ({txn.studentCountry})
                          </p>
                          <p className="text-xs text-slate-secondary line-clamp-1">
                            {txn.courseTitle}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs font-semibold text-slate-secondary whitespace-nowrap">
                          {formatFromEur(txn.amountEur, currency)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs text-rose-600 whitespace-nowrap">
                          -{formatFromEur(txn.commissionEur, currency)}
                        </td>
                        <td className="py-3.5 px-5 text-right font-extrabold text-emerald-700 whitespace-nowrap">
                          +{formatFromEur(netEur, currency)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* REQUEST PAYOUT MODAL */}
      {payoutModalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setPayoutModalOpen(false)}
          />
          <form
            onSubmit={handleSubmitPayout}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Demander un virement international"
                  : "Request International Payout"}
              </h3>
              <button
                type="button"
                onClick={() => setPayoutModalOpen(false)}
                className="rounded-lg p-1 text-slate-secondary hover:text-navy cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-electric-soft border border-electric/20 p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-navy">
                {lang === "FR" ? "Solde disponible :" : "Available balance:"}
              </span>
              <span className="text-sm font-extrabold text-electric">
                {formatFromEur(availableBalanceEur, currency)} (
                {formatAmount(availableBalanceEur, "EUR")})
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Mode de réception" : "Payout Method"}
              </label>
              <select
                value={payoutMethod}
                onChange={(e) =>
                  setPayoutMethod(e.target.value as PayoutRequest["method"])
                }
                className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              >
                <option value="Stripe Connect">
                  Stripe Connect Express (24h)
                </option>
                <option value="IBAN SEPA / SWIFT">
                  Virement Bancaire IBAN SEPA / SWIFT
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR"
                  ? "Compte / IBAN bénéficiaire"
                  : "Destination Account / IBAN"}
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-mono text-navy focus:border-electric focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR"
                  ? "Montant à virer (en EUR de référence)"
                  : "Withdrawal Amount (EUR base)"}
              </label>
              <input
                type="number"
                min={20}
                max={availableBalanceEur}
                step="0.01"
                required
                value={withdrawEurInput}
                onChange={(e) => setWithdrawEurInput(e.target.value)}
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-bold text-navy focus:border-electric focus:outline-none"
              />
              {Number(withdrawEurInput) > 0 && currency !== "EUR" && (
                <p className="mt-1 text-xs text-slate-secondary">
                  ≈ {formatFromEur(Number(withdrawEurInput), currency)}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPayoutModalOpen(false)}
                className="rounded-xl border border-border-soft px-4 py-2.5 text-xs font-semibold text-navy cursor-pointer"
              >
                {lang === "FR" ? "Annuler" : "Cancel"}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-electric px-5 py-2.5 text-xs font-bold text-white hover:bg-electric-hover cursor-pointer"
              >
                {lang === "FR"
                  ? "Confirmer le virement"
                  : "Confirm Withdrawal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardShell>
  );
}

