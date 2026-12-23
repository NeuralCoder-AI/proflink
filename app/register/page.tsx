"use client";

import { Suspense, useState, useEffect, useRef, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Globe,
  GraduationCap,
  Link2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Presentation,
  RefreshCw,
  ShieldCheck,
  Target,
  User as UserIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";
import { Currency, UILanguage } from "@/types";

const COUNTRIES = [
  "France",
  "Niger",
  "Sénégal",
  "Côte d'Ivoire",
  "Cameroun",
  "Maroc",
  "Tunisie",
  "Algérie",
  "Bénin",
  "Burkina Faso",
  "Mali",
  "Togo",
  "Belgique",
  "Suisse",
  "Canada",
  "United Kingdom",
  "United States",
  "Autre",
];

const LEARNING_GOALS_FR = [
  "Monter en compétences professionnelles",
  "Reconversion métier (Tech / IA / Design)",
  "Préparer une certification internationale",
  "Lancer ou développer mon entreprise",
  "Études supérieures & recherche",
];

const LEARNING_GOALS_EN = [
  "Advance my professional career",
  "Career transition (Tech / AI / Design)",
  "Prepare for an international certification",
  "Launch or grow my business",
  "Higher education & research",
];

function RegisterFormContent() {
  const {
    registerWithBackend,
    verifyEmailOtpBackend,
    loginWithGoogleBackend,
    lang,
    showToast,
  } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<"student" | "teacher">(
    searchParams.get("role") === "teacher" ? "teacher" : "student"
  );

  // Identity & contact
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState("France");
  const [city, setCity] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<UILanguage>("FR");
  const [preferredCurrency, setPreferredCurrency] = useState<Currency>("EUR");

  // Role-specific
  const [learningGoal, setLearningGoal] = useState(LEARNING_GOALS_FR[0]);
  const [specialty, setSpecialty] = useState("");
  const [yearsExperience, setYearsExperience] = useState("3");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [bio, setBio] = useState("");

  // Security
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);

  // OTP Verification Step
  const [otpStep, setOtpStep] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (searchParams.get("role") === "teacher") {
      setSelectedRole("teacher");
    }
  }, [searchParams]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const passwordStrength =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleGoogleCredential = async (credential: string) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    const res = await loginWithGoogleBackend(credential, selectedRole);
    setIsSubmitting(false);

    if (!res.ok || !res.role) {
      setErrorMsg(
        res.error ||
          (lang === "FR"
            ? "Échec de l'inscription via Google."
            : "Google sign-up failed.")
      );
      return;
    }

    showToast(
      lang === "FR"
        ? "Compte Google connecté avec succès !"
        : "Connected with Google!"
    );

    if (res.needsProfileCompletion) {
      router.push("/complete-profile");
      return;
    }
    router.push(
      res.role === "teacher"
        ? "/teacher/dashboard"
        : res.role === "admin"
        ? "/admin/dashboard"
        : "/student/dashboard"
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setErrorMsg(
        lang === "FR"
          ? "Veuillez saisir votre prénom et votre nom complet."
          : "Please enter both your first and last name."
      );
      return;
    }
    if (phoneNumber.trim().length < 6) {
      setErrorMsg(
        lang === "FR"
          ? "Veuillez indiquer un numéro de téléphone valide avec indicatif (ex. +33, +227, +221)."
          : "Please enter a valid international phone number."
      );
      return;
    }
    if (selectedRole === "teacher" && specialty.trim().length < 3) {
      setErrorMsg(
        lang === "FR"
          ? "Veuillez indiquer votre spécialité d'enseignement."
          : "Please specify your teaching specialty."
      );
      return;
    }
    if (password.length < 8) {
      setErrorMsg(
        lang === "FR"
          ? "Le mot de passe doit contenir au moins 8 caractères."
          : "Password must be at least 8 characters."
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(
        lang === "FR"
          ? "Les deux mots de passe ne correspondent pas."
          : "Passwords do not match."
      );
      return;
    }
    if (!acceptTerms) {
      setErrorMsg(
        lang === "FR"
          ? "Veuillez accepter les CGV et la Politique de confidentialité."
          : "Please accept the Terms of Service and Privacy Policy."
      );
      return;
    }

    setIsSubmitting(true);
    const result = await registerWithBackend({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      password,
      role: selectedRole,
      country,
      city: city.trim(),
      phoneNumber: phoneNumber.trim(),
      preferredLanguage,
      preferredCurrency,
      learningGoal: selectedRole === "student" ? learningGoal : "",
      specialty: selectedRole === "teacher" ? specialty.trim() : "",
      yearsExperience:
        selectedRole === "teacher" ? Number(yearsExperience) || 0 : 0,
      portfolioUrl: selectedRole === "teacher" ? portfolioUrl.trim() : "",
      bio: selectedRole === "teacher" ? bio.trim() : "",
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ||
          (lang === "FR"
            ? "Impossible de créer le compte. Vérifiez les informations."
            : "Could not create account. Please check your inputs.")
      );
      return;
    }

    setPendingEmail(result.email || email.trim());
    setDevOtpHint(result.devOtpPreview || null);
    setOtpStep(true);
    setResendCooldown(60);
    showToast(
      lang === "FR"
        ? `Code à 6 chiffres envoyé à ${result.email || email.trim()} !`
        : `6-digit verification code sent to ${result.email || email.trim()}!`,
      "info"
    );
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((d, i) => {
        next[i] = d;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, pasted.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const code = otpDigits.join("");
    if (code.length !== 6) {
      setErrorMsg(
        lang === "FR"
          ? "Veuillez saisir les 6 chiffres du code reçu par e-mail."
          : "Please enter all 6 digits of your verification code."
      );
      return;
    }

    setIsSubmitting(true);
    const res = await verifyEmailOtpBackend(pendingEmail, code);
    setIsSubmitting(false);

    if (!res.ok || !res.role) {
      setErrorMsg(
        res.error ||
          (lang === "FR" ? "Code invalide ou expiré." : "Invalid or expired code.")
      );
      return;
    }

    showToast(
      lang === "FR"
        ? "Adresse e-mail vérifiée ! Bienvenue sur Proflink."
        : "Email verified! Welcome to Proflink."
    );
    router.push(
      res.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard"
    );
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setErrorMsg(null);
    try {
      const res = await apiService.resendEmailOtp(pendingEmail);
      setDevOtpHint(res.devOtpPreview || null);
      setResendCooldown(60);
      showToast(
        lang === "FR"
          ? "Nouveau code à 6 chiffres envoyé !"
          : "New 6-digit code sent!",
        "info"
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Impossible de renvoyer le code."
      );
    }
  };

  if (otpStep) {
    return (
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-soft text-electric">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-navy">
              {lang === "FR"
                ? "Vérifiez votre adresse e-mail"
                : "Verify your email address"}
            </h2>
            <p className="text-xs text-slate-secondary leading-relaxed">
              {lang === "FR"
                ? `Nous avons envoyé un code de sécurité à 6 chiffres à `
                : `We sent a 6-digit security code to `}
              <span className="font-bold text-navy">{pendingEmail}</span>.
            </p>
          </div>

          {devOtpHint && (
            <div className="rounded-xl border border-amber/30 bg-amber-soft/60 px-3 py-2 text-xs text-navy">
              Mode DEV local — Code généré :{" "}
              <strong className="font-mono tracking-widest">{devOtpHint}</strong>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-left text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="flex items-center justify-center gap-2">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace" && !digit && idx > 0) {
                      otpRefs.current[idx - 1]?.focus();
                    }
                  }}
                  className="h-13 w-11 sm:w-12 rounded-xl border-2 border-border-soft text-center text-xl font-extrabold text-navy focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {isSubmitting
                  ? lang === "FR"
                    ? "Vérification..."
                    : "Verifying..."
                  : lang === "FR"
                  ? "Valider mon compte"
                  : "Verify my account"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-border-soft text-xs">
            <button
              type="button"
              onClick={() => setOtpStep(false)}
              className="font-semibold text-slate-secondary hover:text-navy cursor-pointer"
            >
              {lang === "FR" ? "Modifier l'e-mail" : "Change email"}
            </button>
            <button
              type="button"
              disabled={resendCooldown > 0}
              onClick={handleResendOtp}
              className="inline-flex items-center gap-1 font-bold text-electric hover:underline disabled:text-slate-400 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>
                {resendCooldown > 0
                  ? `${lang === "FR" ? "Renvoyer dans" : "Resend in"} ${resendCooldown}s`
                  : lang === "FR"
                  ? "Renvoyer le code"
                  : "Resend code"}
              </span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
      <div className="rounded-2xl border border-border-soft bg-white py-8 px-6 sm:px-10 shadow-sm space-y-6">
        {/* Role selector */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-2.5">
            {lang === "FR" ? "1. Choisissez votre profil" : "1. Choose your role"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole("student")}
              className={`relative flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
                selectedRole === "student"
                  ? "border-electric bg-electric-soft/50"
                  : "border-border-soft hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <GraduationCap
                  className={`h-5 w-5 ${
                    selectedRole === "student"
                      ? "text-electric"
                      : "text-slate-secondary"
                  }`}
                />
                {selectedRole === "student" && (
                  <CheckCircle2 className="h-4 w-4 text-electric" />
                )}
              </div>
              <span className="text-sm font-bold text-navy">
                {lang === "FR" ? "Je suis Élève" : "I am a Student"}
              </span>
              <span className="text-xs text-slate-secondary">
                {lang === "FR"
                  ? "Suivre des cours vidéo, PDF, Live & certificats"
                  : "Take HD video, PDF & live courses"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("teacher")}
              className={`relative flex flex-col items-start gap-1 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
                selectedRole === "teacher"
                  ? "border-electric bg-electric-soft/50"
                  : "border-border-soft hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Presentation
                  className={`h-5 w-5 ${
                    selectedRole === "teacher"
                      ? "text-electric"
                      : "text-slate-secondary"
                  }`}
                />
                {selectedRole === "teacher" && (
                  <CheckCircle2 className="h-4 w-4 text-electric" />
                )}
              </div>
              <span className="text-sm font-bold text-navy">
                {lang === "FR" ? "Je suis Professeur" : "I am a Teacher"}
              </span>
              <span className="text-xs text-slate-secondary">
                {lang === "FR"
                  ? "Publier des formations & percevoir vos revenus"
                  : "Publish courses & earn global payouts"}
              </span>
            </button>
          </div>
        </div>

        {/* Fast Google Sign-Up */}
        <div className="space-y-2.5">
          <GoogleSignInButton
            onCredential={handleGoogleCredential}
            text="signup_with"
            lang={lang}
          />
          <p className="text-[11px] text-center text-slate-secondary">
            {lang === "FR"
              ? "Inscription rapide avec Google : nous récupérons le nécessaire et vous pourrez compléter le reste ensuite."
              : "Quick Google sign-up: we import essentials now and you can complete the rest later."}
          </p>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border-soft" />
          <span className="mx-3 shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {lang === "FR"
              ? "ou inscription manuelle (code e-mail 6 chiffres)"
              : "or manual sign-up (6-digit email code)"}
          </span>
          <div className="flex-grow border-t border-border-soft" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* First name + Last name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Prénom *" : "First Name *"}
              </label>
              <div className="relative">
                <UserIcon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Aminata"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Nom *" : "Last Name *"}
              </label>
              <div className="relative">
                <UserIcon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  minLength={2}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Diallo"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Email + Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Adresse e-mail *" : "Email Address *"}
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@gmail.com"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Téléphone (avec indicatif) *" : "Phone Number *"}
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+227 90 00 00 00 / +33 6..."
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Country + City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Pays *" : "Country *"}
              </label>
              <div className="relative">
                <Globe className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy bg-white focus:border-electric focus:outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Ville *" : "City *"}
              </label>
              <div className="relative">
                <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Niamey, Paris, Dakar..."
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Langue préférée" : "Preferred Language"}
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) =>
                  setPreferredLanguage(e.target.value as UILanguage)
                }
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy bg-white focus:border-electric focus:outline-none"
              >
                <option value="FR">Français (FR)</option>
                <option value="EN">English (EN)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Devise d'affichage" : "Preferred Currency"}
              </label>
              <select
                value={preferredCurrency}
                onChange={(e) =>
                  setPreferredCurrency(e.target.value as Currency)
                }
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy bg-white focus:border-electric focus:outline-none"
              >
                <option value="EUR">Euro (EUR €)</option>
                <option value="USD">US Dollar (USD $)</option>
                <option value="GBP">British Pound (GBP £)</option>
              </select>
            </div>
          </div>

          {/* Role-specific section */}
          {selectedRole === "student" ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR"
                  ? "Votre objectif principal *"
                  : "Your main learning goal *"}
              </label>
              <div className="relative">
                <Target className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy bg-white focus:border-electric focus:outline-none"
                >
                  {(lang === "FR" ? LEARNING_GOALS_FR : LEARNING_GOALS_EN).map(
                    (g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-electric/20 bg-electric-soft/25 p-4 space-y-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-electric">
                {lang === "FR"
                  ? "Informations professionnelles du Professeur"
                  : "Instructor Professional Details"}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Spécialité / Titre *" : "Specialty / Title *"}
                  </label>
                  <div className="relative">
                    <Briefcase className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="Ex: Architecte Full-Stack Python / IA"
                      className="w-full rounded-xl border border-border-soft bg-white pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Expérience (ans)" : "Experience (yrs)"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "LinkedIn ou Portfolio (optionnel)"
                    : "LinkedIn or Portfolio URL (optional)"}
                </label>
                <div className="relative">
                  <Link2 className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/votre-profil"
                    className="w-full rounded-xl border border-border-soft bg-white pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Présentation courte" : "Short Bio"}
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={
                    lang === "FR"
                      ? "Présentez votre parcours et ce que vous enseignez..."
                      : "Share your background and teaching focus..."
                  }
                  className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Password + Confirm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Mot de passe *" : "Password *"}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8 caractères minimum"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
              {password.length > 0 && (
                <div className="mt-1.5 flex items-center gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1 flex-1 rounded-full ${
                        passwordStrength >= lvl
                          ? passwordStrength >= 3
                            ? "bg-emerald-500"
                            : "bg-amber"
                          : "bg-slate-200"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Confirmer le mot de passe *" : "Confirm Password *"}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Legal checkbox */}
          <label className="flex items-start gap-2.5 text-xs text-slate-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-border-soft text-electric focus:ring-electric"
            />
            <span>
              {lang === "FR" ? "J'accepte les " : "I agree to the "}
              <Link href="/terms" className="font-bold text-electric hover:underline">
                {lang === "FR" ? "Conditions Générales (CGV)" : "Terms of Service"}
              </Link>{" "}
              {lang === "FR" ? "et la " : "and "}
              <Link href="/privacy" className="font-bold text-electric hover:underline">
                {lang === "FR" ? "Politique de confidentialité (RGPD)" : "Privacy Policy"}
              </Link>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? lang === "FR"
                  ? "Création & envoi du code..."
                  : "Creating & sending code..."
                : lang === "FR"
                ? "Créer mon compte et recevoir le code à 6 chiffres"
                : "Create account & receive 6-digit code"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-secondary pt-2 border-t border-border-soft">
          {lang === "FR" ? "Déjà inscrit ?" : "Already have an account?"}{" "}
          <Link href="/login" className="font-bold text-electric hover:underline">
            {lang === "FR" ? "Se connecter" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const { lang } = useApp();
  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold text-navy">
          {lang === "FR"
            ? "Rejoignez la plateforme internationale Proflink"
            : "Join the Proflink international platform"}
        </h1>
        <p className="mt-2 text-sm text-slate-secondary">
          {lang === "FR"
            ? "Inscrivez-vous en 1 clic avec Google ou créez votre compte vérifié par e-mail."
            : "Sign up in 1 click with Google or create your email-verified account."}
        </p>
      </div>
      <Suspense
        fallback={
          <div className="mt-8 text-center text-sm text-slate-secondary">
            Chargement...
          </div>
        }
      >
        <RegisterFormContent />
      </Suspense>
    </div>
  );
}
