"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Globe,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CurrencyLanguageSelector } from "@/components/ui/CurrencyLanguageSelector";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { InvoiceModal } from "@/components/billing/InvoiceModal";
import { useApp } from "@/context/AppContext";
import { apiService, verifyCouponCode } from "@/services/api";
import {
  convertFromEur,
  formatAmount,
  getCoursePriceInCurrency,
} from "@/lib/format";
import { PaymentMethod, Transaction } from "@/types";

const ORDER_BUMP_EUR = 29;

export default function CheckoutPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    courses,
    coupons,
    currentUser,
    currency,
    lang,
    completeCheckout,
    showToast,
  } = useApp();

  const course = courses.find((c) => c.slug === params.slug);

  const [paymentGateway, setPaymentGateway] = useState<"stripe" | "paypal">(
    "stripe"
  );
  const [stripeSubMethod, setStripeSubMethod] = useState<
    "stripe_card" | "apple_pay" | "google_pay"
  >("stripe_card");

  const [cardHolder, setCardHolder] = useState("Camille Laurent");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("09/29");
  const [cardCvc, setCardCvc] = useState("842");
  const [billingCountry, setBillingCountry] = useState("France");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Order Bump & B2B VAT Invoice state
  const [hasOrderBump, setHasOrderBump] = useState(false);
  const [needCompanyInvoice, setNeedCompanyInvoice] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | undefined>(
    undefined
  );
  const [promoFeedback, setPromoFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [completedTxn, setCompletedTxn] = useState<Transaction | null>(null);

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary p-6 text-center">
        <BrandLogo size="md" />
        <h1 className="mt-6 text-xl font-bold text-navy">
          {lang === "FR" ? "Cours introuvable" : "Course not found"}
        </h1>
        <Link
          href="/courses"
          className="mt-4 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white"
        >
          {lang === "FR" ? "Retour au catalogue" : "Back to catalog"}
        </Link>
      </div>
    );
  }

  const baseAmount = getCoursePriceInCurrency(
    course.priceEur,
    course.priceUsd,
    currency
  );
  const bumpDisplay = hasOrderBump
    ? convertFromEur(ORDER_BUMP_EUR, currency)
    : 0;

  const couponEval = appliedPromoCode
    ? verifyCouponCode(coupons, appliedPromoCode, baseAmount)
    : {
        valid: false,
        discountAmount: 0,
        finalAmount: baseAmount,
      };

  const finalPayableAmount = Number(
    (couponEval.finalAmount + bumpDisplay).toFixed(2)
  );

  const handleApplyPromo = async (codeOverride?: string) => {
    const codeToTest = codeOverride ?? promoInput;
    if (codeOverride) setPromoInput(codeOverride);

    try {
      const res = await apiService.validateCoupon(
        codeToTest,
        course.slug,
        baseAmount
      );
      if (res.valid) {
        setAppliedPromoCode(codeToTest.trim().toUpperCase());
        setPromoFeedback({
          valid: true,
          message: lang === "FR" ? res.messageFr : res.messageEn,
        });
        showToast(lang === "FR" ? res.messageFr : res.messageEn, "success");
      } else {
        setAppliedPromoCode(undefined);
        setPromoFeedback({
          valid: false,
          message: lang === "FR" ? res.messageFr : res.messageEn,
        });
        showToast(lang === "FR" ? res.messageFr : res.messageEn, "error");
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === "FR"
          ? "Code promotionnel invalide."
          : "Invalid promo code.";
      setAppliedPromoCode(undefined);
      setPromoFeedback({ valid: false, message: msg });
      showToast(msg, "error");
    }
  };

  const validateCardFields = (): boolean => {
    const errors: Record<string, string> = {};
    if (cardHolder.trim().length < 3) {
      errors.cardHolder =
        lang === "FR"
          ? "Veuillez saisir le nom complet du titulaire."
          : "Please enter full cardholder name.";
    }
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) {
      errors.cardNumber =
        lang === "FR"
          ? "Numéro de carte invalide (13 à 19 chiffres requis)."
          : "Invalid card number (13–19 digits required).";
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
      errors.cardExpiry =
        lang === "FR"
          ? "Format attendu : MM/AA (ex: 09/29)."
          : "Expected format: MM/YY (e.g. 09/29).";
    }
    if (!/^\d{3,4}$/.test(cardCvc.trim())) {
      errors.cardCvc =
        lang === "FR" ? "CVC à 3 ou 4 chiffres requis." : "3 or 4 digit CVC.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      showToast(
        lang === "FR"
          ? "Veuillez corriger les informations bancaires signalées."
          : "Please fix the highlighted card details.",
        "error"
      );
      return false;
    }
    return true;
  };

  const handleConfirmPayment = async (
    e: FormEvent,
    overrideMethod?: PaymentMethod
  ) => {
    e.preventDefault();
    if (!currentUser) {
      showToast(
        lang === "FR"
          ? "Veuillez vous connecter pour finaliser votre inscription."
          : "Please sign in to complete your enrollment.",
        "info"
      );
      router.push(`/login?next=${encodeURIComponent(`/checkout/${course.slug}`)}`);
      return;
    }

    const selectedMethod: PaymentMethod =
      overrideMethod ||
      (paymentGateway === "paypal" ? "paypal" : stripeSubMethod);

    if (finalPayableAmount > 0 && selectedMethod === "stripe_card") {
      if (!validateCardFields()) return;
    }

    setIsProcessing(true);

    const eurEval = appliedPromoCode
      ? verifyCouponCode(coupons, appliedPromoCode, course.priceEur)
      : { finalAmount: course.priceEur };
    const usdEval = appliedPromoCode
      ? verifyCouponCode(coupons, appliedPromoCode, course.priceUsd)
      : { finalAmount: course.priceUsd };

    const totalEur = Number(
      (eurEval.finalAmount + (hasOrderBump ? ORDER_BUMP_EUR : 0)).toFixed(2)
    );
    const totalUsd = Number(
      (usdEval.finalAmount + (hasOrderBump ? 32 : 0)).toFixed(2)
    );

    const txn = await completeCheckout({
      course,
      amountEur: totalEur,
      amountUsd: totalUsd,
      paymentMethod: selectedMethod,
      couponCode: appliedPromoCode,
      companyName: needCompanyInvoice ? companyName.trim() : undefined,
      vatNumber: needCompanyInvoice ? vatNumber.trim() : undefined,
      hasOrderBump,
    });
    if (txn) {
      setCompletedTxn(txn);
    }
    setIsProcessing(false);
  };

  if (completedTxn) {
    const paidDisplay = convertFromEur(completedTxn.amountEur, currency);

    return (
      <div className="min-h-screen bg-surface-secondary py-12 px-4 sm:px-6">
        <div className="mx-auto max-w-xl">
          <div className="mb-8 flex justify-center print:hidden">
            <BrandLogo size="md" />
          </div>

          <div className="rounded-2xl border border-border-soft bg-white p-8 sm:p-10 shadow-lg text-center space-y-6 print:hidden">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {lang === "FR"
                  ? "Paiement international confirmé"
                  : "International Payment Confirmed"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
                {lang === "FR"
                  ? "Félicitations, votre inscription est validée !"
                  : "You're enrolled! Welcome aboard."}
              </h1>
              <p className="text-sm text-slate-secondary">
                {lang === "FR"
                  ? "Votre inscription et votre facture officielle sont enregistrées dans votre Espace Élève."
                  : "Your enrollment and official tax invoice are saved in your Student Dashboard."}
              </p>
            </div>

            <div className="rounded-xl bg-surface-secondary border border-border-soft p-5 text-left space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-secondary">
                  {lang === "FR" ? "Référence reçu" : "Receipt ID"}
                </span>
                <span className="font-mono font-bold text-navy">
                  {completedTxn.reference}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-secondary">
                  {lang === "FR" ? "Formation" : "Course"}
                </span>
                <span className="font-semibold text-navy text-right line-clamp-1 max-w-[65%]">
                  {course.title}
                </span>
              </div>
              {completedTxn.hasOrderBump && (
                <div className="flex justify-between gap-2 text-xs font-bold text-amber-hover">
                  <span>+ Session Coaching 1-to-1 (30 min)</span>
                  <span>Incluse ✓</span>
                </div>
              )}
              <div className="flex justify-between gap-2 pt-2 border-t border-border-soft">
                <span className="font-bold text-navy">
                  {lang === "FR" ? "Total réglé" : "Total Paid"}
                </span>
                <span className="font-extrabold text-electric">
                  {formatAmount(paidDisplay, currency)}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-3">
              <Link
                href={`/student/courses/${course.slug}/learn`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-6 py-4 text-base font-bold text-white shadow-md shadow-electric/20 hover:bg-electric-hover transition"
              >
                <span>
                  {lang === "FR"
                    ? "Accéder immédiatement au cours"
                    : "Start Learning Now"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setInvoiceModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-soft bg-white py-3 text-xs sm:text-sm font-bold text-navy hover:border-electric transition cursor-pointer"
                >
                  <FileText className="h-4 w-4 text-electric" />
                  <span>
                    {lang === "FR"
                      ? "Télécharger la Facture TVA"
                      : "Download Tax Invoice"}
                  </span>
                </button>

                <Link
                  href="/student/dashboard"
                  className="inline-flex items-center justify-center rounded-xl border border-border-soft py-3 text-xs sm:text-sm font-semibold text-navy hover:bg-surface-secondary transition"
                >
                  {lang === "FR" ? "Mon Dashboard" : "My Dashboard"}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <InvoiceModal
          open={invoiceModalOpen}
          transaction={completedTxn}
          onClose={() => setInvoiceModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-secondary pb-24">
      <header className="border-b border-border-soft bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-secondary hover:text-navy"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                {lang === "FR" ? "Retour au cours" : "Back to course"}
              </span>
            </Link>
            <span className="h-5 w-px bg-border-soft" />
            <BrandLogo size="sm" />
          </div>

          <div className="flex items-center gap-2.5">
            <CurrencyLanguageSelector />
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <Lock className="h-3.5 w-3.5" />
              <span>SSL 256-bit</span>
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 7 COLUMNS */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy">
                {lang === "FR"
                  ? "Finaliser votre inscription"
                  : "Complete Your Enrollment"}
              </h1>
              <p className="text-sm text-slate-secondary mt-1">
                {lang === "FR"
                  ? "Paiement international sécurisé opéré par Stripe et PayPal (EUR, USD, GBP)."
                  : "Secure international checkout powered by Stripe and PayPal (EUR, USD, GBP)."}
              </p>
            </div>

            {/* 1-CLICK VIP ORDER BUMP (Teachable / Udemy Conversion Booster) */}
            <div
              onClick={() => setHasOrderBump((prev) => !prev)}
              className={`rounded-2xl border-2 p-5 transition cursor-pointer ${
                hasOrderBump
                  ? "border-amber bg-amber-soft/60 shadow-sm"
                  : "border-dashed border-amber/60 bg-white hover:bg-amber-soft/25"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <input
                  type="checkbox"
                  checked={hasOrderBump}
                  onChange={(e) => setHasOrderBump(e.target.checked)}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-1 h-4.5 w-4.5 accent-electric rounded shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-0.5 text-[11px] font-extrabold text-navy">
                      <Sparkles className="h-3 w-3" />
                      {lang === "FR"
                        ? "OFFRE VIP ÉLÈVE (-35%)"
                        : "VIP LEARNER BUMP (-35%)"}
                    </span>
                    <span className="text-sm font-extrabold text-navy">
                      +{formatAmount(convertFromEur(ORDER_BUMP_EUR, currency), currency)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-navy pt-0.5">
                    {lang === "FR"
                      ? `Ajouter 1 session privée de Coaching 1-to-1 (30 min) avec ${course.instructor.name}`
                      : `Add a 30-min Private 1-on-1 Coaching Session with ${course.instructor.name}`}
                  </p>
                  <p className="text-xs text-slate-secondary leading-relaxed">
                    {lang === "FR"
                      ? "Idéal pour faire relire votre projet personnel, poser vos questions d'architecture ou préparer un entretien."
                      : "Get personalized feedback on your own project, code review, or career guidance."}
                  </p>
                </div>
              </div>
            </div>

            {/* OPTIONAL B2B / COMPANY VAT INVOICE */}
            <div className="rounded-2xl border border-border-soft bg-white p-5 space-y-4">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-navy">
                  <Building2 className="h-4 w-4 text-electric" />
                  {lang === "FR"
                    ? "J'ai besoin d'une facture Entreprise / TVA (remboursement employeur)"
                    : "I need a Company / VAT Invoice (employer reimbursement)"}
                </span>
                <input
                  type="checkbox"
                  checked={needCompanyInvoice}
                  onChange={(e) => setNeedCompanyInvoice(e.target.checked)}
                  className="h-4 w-4 accent-electric rounded"
                />
              </label>

              {needCompanyInvoice && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border-soft">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {lang === "FR" ? "Raison sociale" : "Company Name"}
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Ex: Acme Technologies SAS"
                      className="w-full rounded-xl border border-border-soft px-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1">
                      {lang === "FR"
                        ? "N° TVA Intracommunautaire / SIRET"
                        : "VAT / Tax ID"}
                    </label>
                    <input
                      type="text"
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      placeholder="Ex: FR42 889102931"
                      className="w-full rounded-xl border border-border-soft px-3 py-2 text-xs sm:text-sm font-mono text-navy focus:border-electric focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {finalPayableAmount === 0 ? (
              <form
                onSubmit={(e) => handleConfirmPayment(e, "stripe_card")}
                className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 space-y-5 shadow-2xs"
              >
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 font-medium">
                  {lang === "FR"
                    ? "Ce cours est 100 % gratuit ! Aucun prélèvement bancaire ne sera effectué."
                    : "This course is 100% free! No payment information required."}
                </div>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full rounded-xl bg-electric py-4 text-base font-bold text-white hover:bg-electric-hover transition cursor-pointer"
                >
                  {isProcessing
                    ? "Activation en cours..."
                    : lang === "FR"
                    ? "Valider mon inscription gratuite"
                    : "Confirm Free Enrollment"}
                </button>
              </form>
            ) : (
              <div className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 space-y-6 shadow-2xs">
                <h2 className="text-base font-bold text-navy">
                  {lang === "FR"
                    ? "Choisissez votre moyen de paiement international"
                    : "Select International Payment Method"}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => setPaymentGateway("stripe")}
                    className={`flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
                      paymentGateway === "stripe"
                        ? "border-electric bg-electric-soft/40"
                        : "border-border-soft hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-navy">
                        <CreditCard className="h-4 w-4 text-electric" />
                        Carte / Apple & Google Pay
                      </span>
                      <span className="text-[11px] font-bold text-electric bg-white border border-electric/20 px-2 py-0.5 rounded">
                        Stripe
                      </span>
                    </div>
                    <p className="text-xs text-slate-secondary">
                      Visa, Mastercard, Amex, Apple Pay, Google Pay
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentGateway("paypal")}
                    className={`flex flex-col items-start gap-2 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
                      paymentGateway === "paypal"
                        ? "border-electric bg-electric-soft/40"
                        : "border-border-soft hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-navy">
                        <Globe className="h-4 w-4 text-electric" />
                        PayPal International
                      </span>
                      <span className="text-[11px] font-bold text-[#003087] bg-white border border-border-soft px-2 py-0.5 rounded">
                        PayPal
                      </span>
                    </div>
                    <p className="text-xs text-slate-secondary">
                      {lang === "FR"
                        ? "Compte PayPal ou paiement en 4x éligible"
                        : "PayPal balance or international buyer protection"}
                    </p>
                  </button>
                </div>

                {paymentGateway === "stripe" ? (
                  <form
                    onSubmit={handleConfirmPayment}
                    noValidate
                    className="space-y-5"
                  >
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-secondary">
                        {lang === "FR"
                          ? "Paiement Express en 1 clic (Stripe)"
                          : "Express 1-Click Checkout (Stripe)"}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            setStripeSubMethod("apple_pay");
                            handleConfirmPayment(e, "apple_pay");
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl bg-navy py-3 text-sm font-bold text-white hover:opacity-95 transition cursor-pointer"
                        >
                          <Smartphone className="h-4 w-4" />
                          <span>Apple Pay</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            setStripeSubMethod("google_pay");
                            handleConfirmPayment(e, "google_pay");
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-secondary py-3 text-sm font-bold text-navy hover:bg-slate-100 transition cursor-pointer"
                        >
                          <Smartphone className="h-4 w-4 text-electric" />
                          <span>Google Pay</span>
                        </button>
                      </div>
                    </div>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-border-soft" />
                      <span className="mx-3 shrink text-xs text-slate-secondary">
                        {lang === "FR"
                          ? "ou par carte bancaire internationale"
                          : "or pay with international card"}
                      </span>
                      <div className="flex-grow border-t border-border-soft" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {lang === "FR"
                            ? "Nom du titulaire de la carte"
                            : "Cardholder Name"}
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-navy focus:outline-none ${
                            fieldErrors.cardHolder
                              ? "border-rose-400 bg-rose-50/40"
                              : "border-border-soft focus:border-electric"
                          }`}
                        />
                        {fieldErrors.cardHolder && (
                          <p className="mt-1 text-xs font-semibold text-rose-600">
                            {fieldErrors.cardHolder}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {lang === "FR"
                            ? "Numéro de carte (Stripe)"
                            : "Card Number (Stripe)"}
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-navy focus:outline-none ${
                            fieldErrors.cardNumber
                              ? "border-rose-400 bg-rose-50/40"
                              : "border-border-soft focus:border-electric"
                          }`}
                        />
                        {fieldErrors.cardNumber && (
                          <p className="mt-1 text-xs font-semibold text-rose-600">
                            {fieldErrors.cardNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {lang === "FR" ? "Date d'expiration" : "Expiry Date"}
                        </label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/AA"
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-navy focus:outline-none ${
                            fieldErrors.cardExpiry
                              ? "border-rose-400 bg-rose-50/40"
                              : "border-border-soft focus:border-electric"
                          }`}
                        />
                        {fieldErrors.cardExpiry && (
                          <p className="mt-1 text-xs font-semibold text-rose-600">
                            {fieldErrors.cardExpiry}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          CVC / CVV
                        </label>
                        <input
                          type="text"
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value)}
                          placeholder="842"
                          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono text-navy focus:outline-none ${
                            fieldErrors.cardCvc
                              ? "border-rose-400 bg-rose-50/40"
                              : "border-border-soft focus:border-electric"
                          }`}
                        />
                        {fieldErrors.cardCvc && (
                          <p className="mt-1 text-xs font-semibold text-rose-600">
                            {fieldErrors.cardCvc}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-navy mb-1.5">
                          {lang === "FR"
                            ? "Pays de facturation"
                            : "Billing Country"}
                        </label>
                        <select
                          value={billingCountry}
                          onChange={(e) => setBillingCountry(e.target.value)}
                          className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                        >
                          <option>France</option>
                          <option>Canada</option>
                          <option>Suisse</option>
                          <option>Belgique</option>
                          <option>United States</option>
                          <option>United Kingdom</option>
                          <option>Maroc</option>
                          <option>Sénégal</option>
                          <option>Japan</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing}
                      onClick={() => setStripeSubMethod("stripe_card")}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-electric py-4 text-base font-bold text-white shadow-md shadow-electric/20 hover:bg-electric-hover disabled:opacity-60 transition cursor-pointer"
                    >
                      <Lock className="h-4 w-4" />
                      <span>
                        {isProcessing
                          ? lang === "FR"
                            ? "Traitement sécurisé Stripe..."
                            : "Processing via Stripe..."
                          : lang === "FR"
                          ? `Payer ${formatAmount(finalPayableAmount, currency)}`
                          : `Pay ${formatAmount(finalPayableAmount, currency)}`}
                      </span>
                    </button>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => handleConfirmPayment(e, "paypal")}
                    className="space-y-5"
                  >
                    <div className="rounded-xl border border-border-soft bg-surface-secondary p-5 space-y-2">
                      <p className="text-sm font-bold text-navy">
                        {lang === "FR"
                          ? "Connexion sécurisée à PayPal International"
                          : "Secure PayPal International Checkout"}
                      </p>
                      <p className="text-xs text-slate-secondary leading-relaxed">
                        {lang === "FR"
                          ? "Confirmez votre paiement en EUR, USD ou GBP via PayPal avec Protection des Achats incluse."
                          : "Confirm your payment in EUR, USD, or GBP via PayPal with Buyer Protection."}
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0070BA] py-4 text-base font-bold text-white hover:bg-[#005EA6] transition cursor-pointer"
                    >
                      <span>
                        {isProcessing
                          ? "Validation PayPal..."
                          : `PayPal · ${formatAmount(
                              finalPayableAmount,
                              currency
                            )}`}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* RIGHT 5 COLUMNS — ORDER SUMMARY */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-8">
            <div className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
              <CourseThumbnail course={course} lang={lang} className="h-40" />

              <div className="p-6 space-y-5">
                <div>
                  <span className="text-xs font-bold text-electric">
                    {course.category}
                  </span>
                  <h2 className="text-base font-bold text-navy mt-1 leading-snug">
                    {course.title}
                  </h2>
                  <p className="text-xs text-slate-secondary mt-1">
                    {lang === "FR" ? "Professeur :" : "Instructor:"}{" "}
                    {course.instructor.name}
                  </p>
                </div>

                {baseAmount > 0 && (
                  <div className="pt-4 border-t border-border-soft space-y-2.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                      {lang === "FR" ? "Code promotionnel" : "Promo Code"}
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Ex: WELCOME20"
                          className="w-full rounded-xl border border-border-soft pl-9 pr-3 py-2 text-sm font-semibold uppercase text-navy focus:border-electric focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="rounded-xl border border-navy bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-navy-light transition cursor-pointer"
                      >
                        {lang === "FR" ? "Appliquer" : "Apply"}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-secondary">
                        {lang === "FR" ? "Codes actifs :" : "Active codes:"}
                      </span>
                      {coupons
                        .filter((c) => c.active)
                        .slice(0, 4)
                        .map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleApplyPromo(c.code)}
                            className="rounded-md bg-surface-secondary border border-border-soft px-2 py-0.5 font-mono font-semibold text-electric hover:border-electric cursor-pointer"
                          >
                            {c.code}
                          </button>
                        ))}
                    </div>

                    {promoFeedback && (
                      <p
                        className={`text-xs font-semibold ${
                          promoFeedback.valid
                            ? "text-emerald-600"
                            : "text-rose-600"
                        }`}
                      >
                        {promoFeedback.message}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-border-soft space-y-2.5 text-sm">
                  <div className="flex justify-between text-slate-secondary">
                    <span>
                      {lang === "FR" ? "Prix du cours" : "Course Price"}
                    </span>
                    <span className="font-semibold text-navy">
                      {formatAmount(baseAmount, currency)}
                    </span>
                  </div>

                  {couponEval.valid && couponEval.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>
                        {lang === "FR" ? "Réduction" : "Discount"} (
                        {appliedPromoCode})
                      </span>
                      <span>
                        -{formatAmount(couponEval.discountAmount, currency)}
                      </span>
                    </div>
                  )}

                  {hasOrderBump && (
                    <div className="flex justify-between text-navy font-semibold">
                      <span>Coaching 1-to-1 (30 min)</span>
                      <span>+{formatAmount(bumpDisplay, currency)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-3 border-t border-border-soft">
                    <span className="text-base font-bold text-navy">
                      {lang === "FR" ? "Total TTC" : "Total Due"}
                    </span>
                    <span className="text-2xl font-extrabold text-electric">
                      {formatAmount(finalPayableAmount, currency)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-surface-secondary p-3.5 flex items-start gap-2.5 text-xs text-slate-secondary">
                  <ShieldCheck className="h-4 w-4 text-electric shrink-0 mt-0.5" />
                  <span>
                    {lang === "FR"
                      ? "Facture TVA conforme générée instantanément après validation."
                      : "Compliant VAT/Tax invoice generated immediately upon payment."}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
