"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  GraduationCap,
  Lock,
  Mail,
  Presentation,
  ShieldCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";
import { AccountRole } from "@/types";

export default function LoginPage() {
  const { setRole, lang, showToast } = useApp();
  const router = useRouter();

  const [email, setEmail] = useState("camille.laurent@proflink.io");
  const [password, setPassword] = useState("••••••••••••");
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const loginAs = (targetRole: AccountRole) => {
    setRole(targetRole);
    showToast(
      lang === "FR"
        ? `Connexion réussie en tant que ${
            targetRole === "student"
              ? "Élève"
              : targetRole === "teacher"
              ? "Professeur"
              : "Administrateur"
          }`
        : `Signed in as ${targetRole}`
    );
    router.push(
      targetRole === "student"
        ? "/student/dashboard"
        : targetRole === "teacher"
        ? "/teacher/dashboard"
        : "/admin/dashboard"
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email.includes("admin")) {
      loginAs("admin");
    } else if (email.includes("mercier") || email.includes("prof")) {
      loginAs("teacher");
    } else {
      loginAs("student");
    }
  };

  const handlePasswordReset = (e: FormEvent) => {
    e.preventDefault();
    if (!resetEmail.includes("@")) return;
    setResetModalOpen(false);
    showToast(
      lang === "FR"
        ? `Lien de réinitialisation envoyé à ${resetEmail}`
        : `Password reset link sent to ${resetEmail}`,
      "info"
    );
    setResetEmail("");
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold text-navy">
          {lang === "FR"
            ? "Bon retour sur Proflink"
            : "Welcome back to Proflink"}
        </h1>
        <p className="mt-2 text-sm text-slate-secondary">
          {lang === "FR"
            ? "Accédez à vos cours internationaux et vos sessions Live."
            : "Access your international courses and live sessions."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-2xl border border-border-soft bg-white py-8 px-6 sm:px-10 shadow-sm space-y-6">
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
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                  {lang === "FR" ? "Mot de passe" : "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetModalOpen(true);
                  }}
                  className="text-xs font-semibold text-electric hover:underline cursor-pointer"
                >
                  {lang === "FR" ? "Mot de passe oublié ?" : "Forgot password?"}
                </button>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer"
            >
              <span>{lang === "FR" ? "Se connecter" : "Sign in"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Access */}
          <div className="pt-5 border-t border-border-soft space-y-3">
            <p className="text-xs font-semibold text-center text-slate-secondary">
              {lang === "FR"
                ? "Connexion rapide Démo en 1 clic :"
                : "1-Click Demo Sign In:"}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => loginAs("student")}
                className="flex flex-col items-center gap-1 rounded-xl border border-border-soft bg-surface-secondary p-2.5 text-xs font-semibold text-navy hover:border-electric hover:text-electric transition cursor-pointer"
              >
                <GraduationCap className="h-4 w-4 text-electric" />
                <span>{lang === "FR" ? "Élève" : "Student"}</span>
              </button>
              <button
                type="button"
                onClick={() => loginAs("teacher")}
                className="flex flex-col items-center gap-1 rounded-xl border border-border-soft bg-surface-secondary p-2.5 text-xs font-semibold text-navy hover:border-electric hover:text-electric transition cursor-pointer"
              >
                <Presentation className="h-4 w-4 text-electric" />
                <span>{lang === "FR" ? "Professeur" : "Teacher"}</span>
              </button>
              <button
                type="button"
                onClick={() => loginAs("admin")}
                className="flex flex-col items-center gap-1 rounded-xl border border-border-soft bg-surface-secondary p-2.5 text-xs font-semibold text-navy hover:border-electric hover:text-electric transition cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4 text-amber" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-slate-secondary pt-2">
            {lang === "FR"
              ? "Pas encore de compte Proflink ? "
              : "New to Proflink? "}
            <Link
              href="/register"
              className="font-bold text-electric hover:underline"
            >
              {lang === "FR" ? "Créer un compte" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>

      {/* Password Reset Modal */}
      {resetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setResetModalOpen(false)}
          />
          <form
            onSubmit={handlePasswordReset}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Réinitialiser votre mot de passe"
                  : "Reset your password"}
              </h2>
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg p-1 text-slate-secondary hover:text-navy cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-secondary">
              {lang === "FR"
                ? "Saisissez votre adresse e-mail pour recevoir un lien sécurisé de réinitialisation."
                : "Enter your email address to receive a secure password reset link."}
            </p>
            <input
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="vous@exemple.com"
              className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="rounded-xl border border-border-soft px-4 py-2 text-xs font-semibold text-navy cursor-pointer"
              >
                {lang === "FR" ? "Annuler" : "Cancel"}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-electric px-5 py-2 text-xs font-bold text-white hover:bg-electric-hover cursor-pointer"
              >
                {lang === "FR" ? "Envoyer le lien" : "Send reset link"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
