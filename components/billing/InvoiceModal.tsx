"use client";

import Image from "next/image";
import { FileText, Printer, X } from "lucide-react";
import { Transaction } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatAmount, convertFromEur } from "@/lib/format";

interface InvoiceModalProps {
  open: boolean;
  transaction: Transaction;
  onClose: () => void;
}

export function InvoiceModal({
  open,
  transaction,
  onClose,
}: InvoiceModalProps) {
  const { currency, lang } = useApp();

  if (!open) return null;

  const totalDisplay = convertFromEur(transaction.amountEur, currency);
  const netHt = Number((totalDisplay / 1.2).toFixed(2));
  const vatAmount = Number((totalDisplay - netHt).toFixed(2));

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-navy/60 backdrop-blur-xs print:hidden"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-5 py-3.5 bg-navy text-white print:hidden">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <FileText className="h-4 w-4 text-amber" />
            <span>
              {lang === "FR"
                ? `Facture acquittée · INV-${transaction.reference}`
                : `Paid Tax Invoice · INV-${transaction.reference}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric-hover cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>
                {lang === "FR" ? "Imprimer / PDF" : "Print / Save PDF"}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-8 text-sm text-navy">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border-soft">
            <div>
              <Image
                src="/logo.png"
                alt="Proflink"
                width={150}
                height={75}
                className="h-10 w-auto object-contain mix-blend-multiply"
              />
              <p className="text-xs text-slate-secondary mt-2">
                Proflink Global Education SAS
                <br />
                24 Rue de la Paix, 75002 Paris · TVA FR89 912048192
              </p>
            </div>

            <div className="sm:text-right">
              <span className="inline-block rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 uppercase">
                {lang === "FR" ? "Facture Acquittée" : "Paid in Full"}
              </span>
              <p className="font-mono font-bold text-base mt-2">
                INV-{transaction.reference}
              </p>
              <p className="text-xs text-slate-secondary">
                Date : {transaction.createdAt}
              </p>
            </div>
          </div>

          {/* Client / B2B Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-surface-secondary border border-border-soft p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR" ? "Facturé à" : "Billed To"}
              </p>
              {transaction.companyName && (
                <p className="font-extrabold text-navy">
                  {transaction.companyName}
                </p>
              )}
              <p className="font-semibold text-navy">
                {transaction.studentName}
              </p>
              <p className="text-xs text-slate-secondary">
                {transaction.studentEmail} · {transaction.studentCountry}
              </p>
              {transaction.vatNumber && (
                <p className="text-xs font-mono font-semibold text-electric pt-1">
                  TVA / VAT : {transaction.vatNumber}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-surface-secondary border border-border-soft p-4 space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR" ? "Règlement" : "Payment Details"}
              </p>
              <p className="font-bold text-navy uppercase">
                {transaction.paymentMethod.replace("_", " ")}
              </p>
              <p className="text-xs text-slate-secondary">
                {lang === "FR" ? "Professeur :" : "Instructor:"}{" "}
                {transaction.teacherName}
              </p>
              {transaction.couponCode && (
                <p className="text-xs text-emerald-700 font-semibold">
                  Code promo appliqué : {transaction.couponCode}
                </p>
              )}
            </div>
          </div>

          {/* Line items */}
          <div className="border border-border-soft rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-secondary border-b border-border-soft text-xs font-bold text-slate-secondary">
                  <th className="py-3 px-4">
                    {lang === "FR" ? "Désignation" : "Description"}
                  </th>
                  <th className="py-3 px-4 text-right">
                    {lang === "FR" ? "Montant" : "Amount"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-soft text-xs sm:text-sm">
                <tr>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-navy">
                      {transaction.courseTitle}
                    </p>
                    <p className="text-xs text-slate-secondary">
                      {lang === "FR"
                        ? "Accès complet formation en ligne + attestation certifiante"
                        : "Full online course license & verifiable certificate"}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold whitespace-nowrap">
                    {formatAmount(
                      transaction.hasOrderBump
                        ? Math.max(
                            0,
                            totalDisplay - convertFromEur(29, currency)
                          )
                        : totalDisplay,
                      currency
                    )}
                  </td>
                </tr>

                {transaction.hasOrderBump && (
                  <tr>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-navy">
                        Session Coaching Privé 1-to-1 (30 min) —{" "}
                        {transaction.teacherName}
                      </p>
                      <p className="text-xs text-slate-secondary">
                        Option VIP Order Bump incluse
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold whitespace-nowrap">
                      {formatAmount(convertFromEur(29, currency), currency)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown */}
          <div className="flex justify-end">
            <div className="w-full sm:w-72 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-secondary">
                <span>Total HT</span>
                <span>{formatAmount(netHt, currency)}</span>
              </div>
              <div className="flex justify-between text-slate-secondary">
                <span>TVA / VAT (20%)</span>
                <span>{formatAmount(vatAmount, currency)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border-soft text-base font-extrabold text-navy">
                <span>Total TTC</span>
                <span className="text-electric">
                  {formatAmount(totalDisplay, currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

