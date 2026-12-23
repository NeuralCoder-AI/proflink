"use client";

import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { Camera, KeyRound, Save, Trash2, UserCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";
import { AccountRole } from "@/types";

interface ProfileSettingsViewProps {
  space: AccountRole;
}

export function ProfileSettingsView({ space }: ProfileSettingsViewProps) {
  const { usersByRole, updateUserProfile, lang, showToast } = useApp();
  const user = usersByRole[space];

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [title, setTitle] = useState(user.title || "");
  const [bio, setBio] = useState(user.bio || "");
  const [country, setCountry] = useState(user.country);
  const [timezone, setTimezone] = useState(user.timezone);
  const [avatar, setAvatar] = useState(user.avatar || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [specialtiesText, setSpecialtiesText] = useState(
    (user.specialties || []).join(", ")
  );
  const [portfolioUrl, setPortfolioUrl] = useState(user.portfolioUrl || "");

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
    setTitle(user.title || "");
    setBio(user.bio || "");
    setCountry(user.country);
    setTimezone(user.timezone);
    setAvatar(user.avatar || "");
    setSpecialtiesText((user.specialties || []).join(", "));
    setPortfolioUrl(user.portfolioUrl || "");
  }, [user]);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast(
        lang === "FR"
          ? "L'image ne doit pas dépasser 2 Mo."
          : "Image size must be under 2 MB.",
        "error"
      );
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      showToast(
        lang === "FR"
          ? "Le nom complet doit contenir au moins 2 caractères."
          : "Full name must contain at least 2 characters.",
        "error"
      );
      return;
    }

    if (avatarFile) {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("specialty", title.trim());
      formData.append("bio", bio.trim());
      formData.append("country", country);
      formData.append("timezone", timezone);
      formData.append("avatar", avatarFile);
      if (space === "teacher") {
        formData.append("portfolio_url", portfolioUrl.trim());
      }
      await updateUserProfile(space, formData);
      setAvatarFile(null);
      return;
    }

    await updateUserProfile(space, {
      name: name.trim(),
      title: title.trim(),
      bio: bio.trim(),
      country,
      timezone,
      ...(space === "teacher"
        ? {
            specialties: specialtiesText
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            portfolioUrl: portfolioUrl.trim(),
          }
        : {}),
    });
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPwdError(
        lang === "FR"
          ? "Le nouveau mot de passe doit contenir au moins 8 caractères."
          : "New password must be at least 8 characters."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError(
        lang === "FR"
          ? "La confirmation du mot de passe ne correspond pas."
          : "Password confirmation does not match."
      );
      return;
    }
    try {
      await apiService.changePassword(currentPassword, newPassword);
      setPwdError("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(
        lang === "FR"
          ? "Votre mot de passe a été mis à jour avec succès."
          : "Your password has been updated."
      );
    } catch (err) {
      setPwdError(
        err instanceof Error
          ? err.message
          : lang === "FR"
          ? "Impossible de mettre à jour le mot de passe."
          : "Could not update password."
      );
    }
  };

  return (
    <DashboardShell
      space={space}
      title={
        lang === "FR"
          ? "Profil & Paramètres du compte"
          : "Account Profile & Settings"
      }
      subtitle={
        lang === "FR"
          ? "Personnalisez votre identité publique, votre fuseau horaire et la sécurité de votre compte."
          : "Customize your public profile, timezone, and security settings."
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT 8 COLUMNS — PROFILE INFO */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-8 rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-2xs space-y-6"
        >
          <div className="flex items-center gap-2 border-b border-border-soft pb-4">
            <UserCheck className="h-5 w-5 text-electric" />
            <h2 className="text-lg font-bold text-navy">
              {lang === "FR"
                ? "Informations personnelles & biographie"
                : "Personal Information & Bio"}
            </h2>
          </div>

          {/* Avatar Upload Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-2">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt={name}
                className="h-20 w-20 rounded-2xl object-cover border-2 border-border-soft shrink-0"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-navy text-white text-2xl font-extrabold">
                {user.initials}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-2 rounded-xl border border-border-soft bg-surface-secondary px-4 py-2 text-xs font-bold text-navy hover:border-electric cursor-pointer transition">
                  <Camera className="h-4 w-4 text-electric" />
                  <span>
                    {lang === "FR"
                      ? "Changer la photo de profil"
                      : "Upload Profile Photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar("")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{lang === "FR" ? "Retirer" : "Remove"}</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-secondary">
                {lang === "FR"
                  ? "JPG, PNG ou WebP (max 2 Mo). Synchronisé partout dans l'application."
                  : "JPG, PNG, or WebP (max 2 MB). Synced across the platform."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Nom complet *" : "Full Name *"}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                E-mail *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Titre / Fonction" : "Professional Headline"}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Pays" : "Country"}
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              >
                <option>France</option>
                <option>Suisse</option>
                <option>Canada</option>
                <option>Belgique</option>
                <option>United Kingdom</option>
                <option>United States</option>
                <option>Maroc</option>
                <option>Sénégal</option>
                <option>Japan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Fuseau horaire" : "Timezone"}
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
              >
                <option>Europe/Paris (UTC+1)</option>
                <option>Europe/Zurich (UTC+1)</option>
                <option>Europe/London (UTC+0)</option>
                <option>America/Toronto (UTC-5)</option>
                <option>America/Los_Angeles (UTC-8)</option>
                <option>Africa/Dakar (UTC+0)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                {lang === "FR" ? "Biographie" : "Biography"}
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-border-soft p-3.5 text-sm text-navy focus:border-electric focus:outline-none"
              />
            </div>

            {space === "teacher" && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR"
                      ? "Spécialités (séparées par des virgules)"
                      : "Specialties (comma-separated)"}
                  </label>
                  <input
                    type="text"
                    value={specialtiesText}
                    onChange={(e) => setSpecialtiesText(e.target.value)}
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Site Web / Portfolio" : "Portfolio URL"}
                  </label>
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  />
                </div>
              </>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-electric px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-electric-hover transition cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>
                {lang === "FR"
                  ? "Enregistrer les modifications"
                  : "Save Changes"}
              </span>
            </button>
          </div>
        </form>

        {/* RIGHT 4 COLUMNS — PASSWORD & SECURITY */}
        <form
          onSubmit={handlePasswordSubmit}
          className="lg:col-span-4 rounded-2xl border border-border-soft bg-white p-6 shadow-2xs space-y-5"
        >
          <div className="flex items-center gap-2 border-b border-border-soft pb-4">
            <KeyRound className="h-5 w-5 text-amber" />
            <h2 className="text-base font-bold text-navy">
              {lang === "FR"
                ? "Modifier le mot de passe"
                : "Change Password"}
            </h2>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {lang === "FR" ? "Mot de passe actuel" : "Current Password"}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {lang === "FR"
                ? "Nouveau mot de passe (8+ car.)"
                : "New Password (8+ chars)"}
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
              {lang === "FR"
                ? "Confirmer le nouveau mot de passe"
                : "Confirm New Password"}
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
            />
          </div>

          {pwdError && (
            <p className="text-xs font-semibold text-rose-600">{pwdError}</p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-navy py-3 text-xs sm:text-sm font-bold text-white hover:bg-navy-light transition cursor-pointer"
          >
            {lang === "FR"
              ? "Mettre à jour le mot de passe"
              : "Update Password"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}

