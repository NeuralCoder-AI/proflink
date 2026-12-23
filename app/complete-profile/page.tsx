"use client";

import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Globe,
  GraduationCap,
  MapPin,
  Phone,
  Presentation,
  Target,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";

export default function CompleteProfilePage() {
  const { currentUser, isHydrated, refreshData, lang, showToast } = useApp();
  const router = useRouter();

  const [role, setRole] = useState<"student" | "teacher">("student");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState("France");
  const [city, setCity] = useState("");
  const [learningGoal, setLearningGoal] = useState(
    "Monter en compétences professionnelles"
  );
  const [specialty, setSpecialty] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    if (currentUser.role === "teacher") setRole("teacher");
    if (currentUser.country) setCountry(currentUser.country);
    if (currentUser.city) setCity(currentUser.city);
    if (currentUser.phoneNumber) setPhoneNumber(currentUser.phoneNumber);
  }, [isHydrated, currentUser, router]);

  const goDashboard = (targetRole: "student" | "teacher") => {
    router.push(
      targetRole === "teacher" ? "/teacher/dashboard" : "/student/dashboard"
    );
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiService.updateMe({
        role: role.toUpperCase(),
        phone_number: phoneNumber.trim(),
        country,
        city: city.trim(),
        learning_goal: role === "student" ? learningGoal : "",
        specialty: role === "teacher" ? specialty.trim() : "",
        profile_completed: true,
      });
      await refreshData();
      showToast(
        lang === "FR"
          ? "Profil complété avec succès !"
          : "Profile completed!"
      );
      goDashboard(role);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Erreur de sauvegarde.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <div className="flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-navy">
          {lang === "FR"
            ? `Bienvenue ${currentUser?.name || ""} !`
            : `Welcome ${currentUser?.name || ""}!`}
        </h1>
        <p className="mt-2 text-sm text-slate-secondary">
          {lang === "FR"
            ? "Complétez quelques informations pour personnaliser votre expérience (vous pouvez aussi le faire plus tard)."
            : "Add a few details to personalize your experience (or skip and finish later)."}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm space-y-5"
        >
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`flex flex-col items-start gap-1 rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                role === "student"
                  ? "border-electric bg-electric-soft/50"
                  : "border-border-soft"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <GraduationCap className="h-5 w-5 text-electric" />
                {role === "student" && (
                  <CheckCircle2 className="h-4 w-4 text-electric" />
                )}
              </div>
              <span className="text-sm font-bold text-navy">Élève</span>
            </button>

            <button
              type="button"
              onClick={() => setRole("teacher")}
              className={`flex flex-col items-start gap-1 rounded-xl border-2 p-3.5 text-left transition cursor-pointer ${
                role === "teacher"
                  ? "border-electric bg-electric-soft/50"
                  : "border-border-soft"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Presentation className="h-5 w-5 text-electric" />
                {role === "teacher" && (
                  <CheckCircle2 className="h-4 w-4 text-electric" />
                )}
              </div>
              <span className="text-sm font-bold text-navy">Professeur</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                Téléphone
              </label>
              <div className="relative">
                <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+227 90 00 00 00"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                Pays
              </label>
              <div className="relative">
                <Globe className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              Ville
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Niamey, Paris, Dakar..."
                className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>
          </div>

          {role === "student" ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                Objectif d&apos;apprentissage
              </label>
              <div className="relative">
                <Target className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={learningGoal}
                  onChange={(e) => setLearningGoal(e.target.value)}
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                Spécialité d&apos;enseignement
              </label>
              <div className="relative">
                <Briefcase className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Ex: Développement Full-Stack & IA"
                  className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer disabled:opacity-60"
            >
              <span>
                {saving
                  ? "Enregistrement..."
                  : lang === "FR"
                  ? "Enregistrer et continuer"
                  : "Save & Continue"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => goDashboard(role)}
              className="rounded-xl border border-border-soft px-5 py-3 text-sm font-semibold text-slate-secondary hover:text-navy transition cursor-pointer"
            >
              {lang === "FR" ? "Compléter plus tard" : "Skip for now"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
