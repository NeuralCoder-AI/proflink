"use client";

import { Suspense, useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  Presentation,
  User as UserIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";

function RegisterFormContent() {
  const { registerWithBackend, lang, showToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<"student" | "teacher">(
    searchParams.get("role") === "teacher" ? "teacher" : "student"
  );
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("France");
  const [specialty, setSpecialty] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (searchParams.get("role") === "teacher") {
      setSelectedRole("teacher");
    }
  }, [searchParams]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg(
        lang === "FR"
          ? "Le mot de passe doit contenir au moins 8 caractères."
          : "Password must be at least 8 characters."
      );
      return;
    }
    setIsSubmitting(true);
    const result = await registerWithBackend({
      name: fullName.trim(),
      email: email.trim(),
      password,
      role: selectedRole,
      country,
      specialty: specialty.trim(),
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.error ||
          (lang === "FR"
            ? "Impossible de créer le compte. Vérifiez les champs."
            : "Could not create account. Please verify your inputs.")
      );
      return;
    }

    showToast(
      selectedRole === "teacher"
        ? lang === "FR"
          ? "Compte Professeur créé ! Votre profil est soumis à validation."
          : "Teacher account created! Your profile is pending review."
        : lang === "FR"
        ? "Compte Élève créé avec succès !"
        : "Student account created!"
    );
    router.push(
      selectedRole === "teacher" ? "/teacher/dashboard" : "/student/dashboard"
    );
  };

  return (
    <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
      <div className="rounded-2xl border border-border-soft bg-white py-8 px-6 sm:px-10 shadow-sm space-y-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-2.5">
            {lang === "FR" ? "Choisissez votre profil" : "Choose your role"}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSelectedRole("student")}
              className={`relative flex flex-col items-start gap-1.5 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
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
                  ? "Suivre des cours vidéo & sessions Live"
                  : "Take video & live courses"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole("teacher")}
              className={`relative flex flex-col items-start gap-1.5 rounded-xl border-2 p-4 text-left transition cursor-pointer ${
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
                  ? "Publier des cours & animer des Lives"
                  : "Publish courses & host Lives"}
              </span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {lang === "FR" ? "Nom complet" : "Full Name"}
            </label>
            <div className="relative">
              <UserIcon className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={
                  selectedRole === "teacher"
                    ? "Dr. Claire Fontaine"
                    : "Alexandre Martin"
                }
                className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {lang === "FR" ? "Adresse e-mail" : "Email Address"}
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
                className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Pays" : "Country"}
              </label>
              <div className="relative">
                <Globe className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-border-soft bg-white pl-10 pr-3 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                >
                  <option>France</option>
                  <option>Canada</option>
                  <option>Suisse</option>
                  <option>Belgique</option>
                  <option>United Kingdom</option>
                  <option>United States</option>
                  <option>Maroc</option>
                  <option>Sénégal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Mot de passe" : "Password"}
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={lang === "FR" ? "6+ caractères" : "6+ chars"}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-3 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          {selectedRole === "teacher" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR"
                  ? "Domaine d'enseignement principal"
                  : "Primary Teaching Domain"}
              </label>
              <input
                type="text"
                required
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder={
                  lang === "FR"
                    ? "Ex: Intelligence Artificielle, Finance, Anglais..."
                    : "e.g. Artificial Intelligence, Corporate Finance..."
                }
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer"
          >
            <span>
              {selectedRole === "teacher"
                ? lang === "FR"
                  ? "Créer mon compte Professeur"
                  : "Create Teacher Account"
                : lang === "FR"
                ? "Créer mon compte Élève"
                : "Create Student Account"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-secondary">
          {lang === "FR"
            ? "Vous avez déjà un compte ? "
            : "Already registered? "}
          <Link
            href="/login"
            className="font-bold text-electric hover:underline"
          >
            {lang === "FR" ? "Se connecter" : "Sign in"}
          </Link>
        </p>
      </div>
    </div>
  );
}

function RegisterHeader() {
  const { lang } = useApp();
  return (
    <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
      <div className="flex justify-center">
        <BrandLogo size="lg" />
      </div>
      <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold text-navy">
        {lang === "FR"
          ? "Rejoignez la communauté Proflink"
          : "Join the Proflink Community"}
      </h1>
      <p className="mt-2 text-sm text-slate-secondary">
        {lang === "FR"
          ? "Créez votre compte gratuit pour apprendre ou enseigner dans le monde entier."
          : "Create your free account to learn or teach across the globe."}
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <RegisterHeader />
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-slate-secondary">
            Loading...
          </div>
        }
      >
        <RegisterFormContent />
      </Suspense>
    </div>
  );
}
