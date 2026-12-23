"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";

export default function ResetPasswordConfirmPage() {
  const params = useParams<{ uid: string; token: string }>();
  const router = useRouter();
  const { lang, showToast } = useApp();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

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
    if (password !== confirmPassword) {
      setErrorMsg(
        lang === "FR"
          ? "Les mots de passe ne correspondent pas."
          : "Passwords do not match."
      );
      return;
    }

    setLoading(true);
    try {
      await apiService.confirmPasswordReset({
        uid: params.uid,
        token: params.token,
        newPassword: password,
      });
      setDone(true);
      showToast(
        lang === "FR"
          ? "Mot de passe réinitialisé avec succès !"
          : "Password successfully reset!"
      );
      setTimeout(() => router.push("/login"), 1800);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : lang === "FR"
          ? "Lien invalide ou expiré."
          : "Invalid or expired link."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-navy">
          {lang === "FR"
            ? "Choisir un nouveau mot de passe"
            : "Choose a new password"}
        </h1>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-5">
          {done ? (
            <div className="text-center space-y-3">
              <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-navy">
                {lang === "FR"
                  ? "Votre mot de passe a été mis à jour."
                  : "Your password has been updated."}
              </p>
              <Link
                href="/login"
                className="inline-block rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white"
              >
                {lang === "FR" ? "Se connecter" : "Sign in"}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Nouveau mot de passe" : "New password"}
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
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "Confirmer le mot de passe"
                    : "Confirm password"}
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

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-electric py-3 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? lang === "FR"
                    ? "Validation..."
                    : "Updating..."
                  : lang === "FR"
                  ? "Enregistrer le mot de passe"
                  : "Save new password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
