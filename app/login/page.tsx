"use client";

import { Suspense, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, AlertCircle, Lock, Mail } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";

function LoginFormContent() {
  const { loginWithBackend, lang, showToast } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    const result = await loginWithBackend(email.trim(), password);
    setIsSubmitting(false);

    if (!result.ok || !result.role) {
      setErrorMsg(
        result.error ||
          (lang === "FR"
            ? "Adresse e-mail ou mot de passe incorrect."
            : "Invalid email address or password.")
      );
      return;
    }

    showToast(
      lang === "FR" ? "Connexion réussie !" : "Successfully signed in!"
    );

    const nextPath = searchParams.get("next");
    if (nextPath && nextPath.startsWith("/")) {
      router.push(nextPath);
      return;
    }

    router.push(
      result.role === "admin"
        ? "/admin/dashboard"
        : result.role === "teacher"
        ? "/teacher/dashboard"
        : "/student/dashboard"
    );
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold text-navy">
          {lang === "FR"
            ? "Connexion à votre espace Proflink"
            : "Sign in to your Proflink account"}
        </h1>
        <p className="mt-2 text-sm text-slate-secondary">
          {lang === "FR"
            ? "Accédez à vos cours internationaux, sessions Live et attestations."
            : "Access your international courses, live sessions, and certificates."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-border-soft bg-white py-8 px-6 sm:px-10 shadow-sm space-y-6">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Adresse e-mail" : "Email address"}
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="vous@exemple.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                  {lang === "FR" ? "Mot de passe" : "Password"}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-electric hover:underline"
                >
                  {lang === "FR" ? "Mot de passe oublié ?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {isSubmitting
                  ? lang === "FR"
                    ? "Connexion en cours..."
                    : "Signing in..."
                  : lang === "FR"
                  ? "Se connecter"
                  : "Sign in"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-secondary pt-2 border-t border-border-soft">
            {lang === "FR" ? "Pas encore de compte ?" : "Don't have an account?"}{" "}
            <Link
              href="/register"
              className="font-bold text-electric hover:underline"
            >
              {lang === "FR" ? "Créer un compte" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-secondary text-sm text-slate-secondary">
          Chargement...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
