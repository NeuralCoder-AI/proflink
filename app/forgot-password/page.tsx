"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, Send } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";

export default function ForgotPasswordPage() {
  const { lang, showToast } = useApp();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.requestPasswordReset(email.trim());
      setSent(true);
      showToast(
        lang === "FR"
          ? "Instructions de réinitialisation envoyées."
          : "Password reset instructions sent.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : lang === "FR"
          ? "Impossible d'envoyer la demande."
          : "Unable to send reset request.",
        "error"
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
            ? "Réinitialiser votre mot de passe"
            : "Reset your password"}
        </h1>
        <p className="mt-2 text-sm text-slate-secondary">
          {lang === "FR"
            ? "Saisissez votre adresse e-mail pour recevoir un lien sécurisé."
            : "Enter your email address to receive a secure reset link."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-6">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold text-navy">
                {lang === "FR" ? "Vérifiez votre boîte mail" : "Check your inbox"}
              </h2>
              <p className="text-sm text-slate-secondary">
                {lang === "FR"
                  ? `Si un compte existe pour ${email}, un lien de réinitialisation vient d'être envoyé.`
                  : `If an account exists for ${email}, a reset link has been sent.`}
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-bold text-electric hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {lang === "FR" ? "Retour à la connexion" : "Back to sign in"}
              </Link>
            </div>
          ) : (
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vous@exemple.com"
                    className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                <span>
                  {loading
                    ? lang === "FR"
                      ? "Envoi..."
                      : "Sending..."
                    : lang === "FR"
                    ? "Envoyer le lien"
                    : "Send reset link"}
                </span>
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-secondary hover:text-navy"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {lang === "FR" ? "Retour à la connexion" : "Back to login"}
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
