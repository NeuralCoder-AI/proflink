"use client";

import Link from "next/link";
import { ShieldCheck, CreditCard } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CurrencyLanguageSelector } from "@/components/ui/CurrencyLanguageSelector";
import { useApp } from "@/context/AppContext";

export function Footer() {
  const { lang, categories: CATEGORIES } = useApp();

  return (
    <footer className="border-t border-border-soft bg-surface-secondary text-navy print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-slate-secondary max-w-sm leading-relaxed">
              {lang === "FR"
                ? "Proflink connecte les meilleurs professeurs et experts internationaux avec des élèves ambitieux partout dans le monde, en vidéo à la demande et en sessions Live interactives."
                : "Proflink connects world-class instructors and experts with ambitious learners globally through self-paced courses and interactive live sessions."}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-white px-2.5 py-1 text-xs font-medium text-slate-secondary">
                <ShieldCheck className="h-3.5 w-3.5 text-electric" />
                Stripe Verified
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-white px-2.5 py-1 text-xs font-medium text-slate-secondary">
                <CreditCard className="h-3.5 w-3.5 text-electric" />
                Apple Pay · Google Pay
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-white px-2.5 py-1 text-xs font-medium text-slate-secondary">
                PayPal International
              </span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="text-sm font-bold text-navy mb-4">
              {lang === "FR" ? "Plateforme" : "Platform"}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-secondary">
              <li>
                <Link href="/courses" className="hover:text-electric transition">
                  {lang === "FR" ? "Catalogue complet" : "All Courses"}
                </Link>
              </li>
              <li>
                <Link href="/paths" className="hover:text-electric transition">
                  {lang === "FR" ? "Parcours Métiers" : "Career Paths"}
                </Link>
              </li>
              <li>
                <Link
                  href="/lightning-lessons"
                  className="hover:text-electric transition"
                >
                  {lang === "FR"
                    ? "Lightning Lessons (Gratuit)"
                    : "Free Lightning Lessons"}
                </Link>
              </li>
              <li>
                <Link
                  href="/courses?format=live"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Cours en Direct (Live)" : "Live Cohorts"}
                </Link>
              </li>
              <li>
                <Link
                  href="/courses?price=free"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Cours Gratuits" : "Free Courses"}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-electric transition">
                  {lang === "FR" ? "CGV & Conditions" : "Terms of Service"}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-electric transition">
                  {lang === "FR" ? "Confidentialité (RGPD)" : "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link
                  href="/refund-policy"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Remboursements" : "Refund Policy"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-sm font-bold text-navy mb-4">
              {lang === "FR" ? "Catégories" : "Categories"}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-secondary">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/courses?category=${encodeURIComponent(cat.id)}`}
                    className="hover:text-electric transition"
                  >
                    {lang === "FR" ? cat.nameFr : cat.nameEn}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Spaces & Account */}
          <div>
            <h4 className="text-sm font-bold text-navy mb-4">
              {lang === "FR" ? "Espaces & Accès" : "Portals & Access"}
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-secondary">
              <li>
                <Link
                  href="/register?role=teacher"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Devenir Professeur" : "Teach on Proflink"}
                </Link>
              </li>
              <li>
                <Link
                  href="/student/dashboard"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Espace Élève" : "Student Dashboard"}
                </Link>
              </li>
              <li>
                <Link
                  href="/teacher/dashboard"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Studio Professeur" : "Teacher Studio"}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/dashboard"
                  className="hover:text-electric transition"
                >
                  {lang === "FR" ? "Administration" : "Admin Console"}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-border-soft flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-secondary">
          <p>
            © {new Date().getFullYear()} Proflink Inc.{" "}
            {lang === "FR"
              ? "Tous droits réservés — Éducation numérique sans frontières."
              : "All rights reserved — Borderless digital education."}
          </p>

          <CurrencyLanguageSelector />
        </div>
      </div>
    </footer>
  );
}
