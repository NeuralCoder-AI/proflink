"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Database,
  Globe2,
  Megaphone,
  Palette,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/courses/CourseCard";
import { useApp } from "@/context/AppContext";

const ICON_MAP = {
  Code2,
  Palette,
  TrendingUp,
  Globe2,
  Database,
  Megaphone,
} as const;

const CATEGORY_BG_MAP: Record<string, string> = {
  "dev-ia": "/images/courses/dev-fullstack.jpg",
  "design-ui-ux": "/images/courses/design-systems.jpg",
  "data-cloud": "/images/courses/ai-rag.jpg",
  "langues-comm": "/images/courses/business-english.jpg",
  "business-finance": "/images/courses/finance-saas.jpg",
  "marketing-digital": "/images/courses/business-english.jpg",
};

export default function HomePage() {
  const { courses, categories: CATEGORIES, lang } = useApp();
  const [featuredTab, setFeaturedTab] = useState<
    "all" | "live" | "video" | "free"
  >("all");
  const [howTab, setHowTab] = useState<"student" | "teacher">("student");

  const publishedCourses = courses.filter((c) => c.status === "published");

  const displayedCourses = publishedCourses
    .filter((c) => {
      if (featuredTab === "live")
        return c.format === "live" || c.format === "hybrid";
      if (featuredTab === "video") return c.format === "video";
      if (featuredTab === "free") return c.priceEur === 0;
      return true;
    })
    .slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-border-soft bg-gradient-to-b from-surface-secondary via-white to-white pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-electric/8 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 left-10 h-64 w-64 rounded-full bg-amber/10 blur-3xl" />

          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-7 space-y-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-electric/20 bg-electric-soft px-4 py-1.5 text-xs sm:text-sm font-semibold text-electric">
                  <Globe2 className="h-4 w-4" />
                  <span>
                    {lang === "FR"
                      ? "Plateforme internationale · Vidéo HD & Sessions Live"
                      : "Global Learning Platform · Self-Paced Video & Live Cohorts"}
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-navy leading-[1.12] tracking-tight">
                  {lang === "FR" ? (
                    <>
                      Apprenez auprès des meilleurs professeurs,{" "}
                      <span className="text-electric">sans frontières.</span>
                    </>
                  ) : (
                    <>
                      Learn directly from world-class instructors,{" "}
                      <span className="text-electric">without borders.</span>
                    </>
                  )}
                </h1>

                <p className="text-base sm:text-lg text-slate-secondary max-w-2xl leading-relaxed">
                  {lang === "FR"
                    ? "Proflink réunit professeurs passionnés et élèves du monde entier autour de cours préenregistrés structurés et de classes interactives en direct (Zoom & Google Meet)."
                    : "Proflink connects expert educators and ambitious students worldwide through structured video courses, downloadable resources, and interactive live sessions."}
                </p>

                {/* 2 Primary CTAs */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                  <Link
                    href="/courses"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-7 py-4 text-base font-bold text-white shadow-md shadow-electric/20 hover:bg-electric-hover transition"
                  >
                    <span>
                      {lang === "FR" ? "Explorer les cours" : "Explore Courses"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/register?role=teacher"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-navy/15 bg-white px-7 py-4 text-base font-bold text-navy hover:border-navy hover:bg-surface-secondary transition"
                  >
                    <span>
                      {lang === "FR"
                        ? "Enseigner sur Proflink"
                        : "Teach on Proflink"}
                    </span>
                  </Link>
                </div>

                {/* Trust Highlights */}
                <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-border-soft">
                  <div>
                    <p className="text-2xl font-extrabold text-navy">18 500+</p>
                    <p className="text-xs text-slate-secondary">
                      {lang === "FR" ? "Élèves dans 64 pays" : "Students in 64 countries"}
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-navy">320+</p>
                    <p className="text-xs text-slate-secondary">
                      {lang === "FR" ? "Professeurs vérifiés" : "Verified Instructors"}
                    </p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-navy flex items-center gap-1">
                      4.9
                      <Star className="h-4 w-4 fill-amber text-amber" />
                    </p>
                    <p className="text-xs text-slate-secondary">
                      {lang === "FR" ? "Note moyenne" : "Average Rating"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Interactive Visual Showcase */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl border border-border-soft bg-white p-5 sm:p-6 shadow-xl shadow-navy/8">
                  {/* Live Badge Header */}
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-border-soft">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft border border-amber/30 px-3 py-1 text-xs font-bold text-amber-hover">
                      <Radio className="h-3.5 w-3.5 text-amber animate-pulse" />
                      {lang === "FR"
                        ? "Session Live Internationale"
                        : "Global Live Session"}
                    </span>
                    <span className="text-xs font-semibold text-slate-secondary">
                      Zoom · 18:00 CET (UTC+1)
                    </span>
                  </div>

                  {/* Editorial Photo Video Preview Card */}
                  <div className="mt-4 rounded-xl bg-navy text-white relative overflow-hidden min-h-[215px] flex flex-col justify-between p-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/hero-learning.jpg"
                      alt="Session Live Internationale Proflink"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/60 to-navy/30" />

                    <div className="relative flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-amber font-bold">
                          Full-Stack & Architecture
                        </p>
                        <h3 className="mt-1 text-lg font-bold leading-snug drop-shadow-xs">
                          Next.js App Router & Django REST en Production
                        </h3>
                      </div>
                      <Link
                        href="/courses/architecture-fullstack-nextjs-django-production"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber text-navy shadow-lg ring-4 ring-white/20 hover:scale-105 transition"
                        aria-label="Voir l'aperçu du cours"
                      >
                        <Play className="h-5 w-5 fill-navy ml-0.5" />
                      </Link>
                    </div>

                    <div className="relative mt-6 flex items-center justify-between pt-4 border-t border-white/20">
                      <div className="flex items-center gap-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/images/teachers/marc-mercier.jpg"
                          alt="Marc Mercier"
                          className="h-9 w-9 rounded-full object-cover ring-2 ring-white/40"
                        />
                        <div>
                          <p className="text-xs font-bold">Marc Mercier</p>
                          <p className="text-[11px] text-white/80">
                            Paris, France · 4.9 ★
                          </p>
                        </div>
                      </div>
                      <span className="rounded-lg bg-navy/70 backdrop-blur-md border border-white/20 px-2.5 py-1 text-xs font-semibold">
                        64 {lang === "FR" ? "connectés" : "live"}
                      </span>
                    </div>
                  </div>

                  {/* Connected Global Learners */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-surface-secondary border border-border-soft p-3.5 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-electric-soft text-electric flex items-center justify-center shrink-0">
                        <Video className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-navy">
                          {lang === "FR" ? "Vidéo + PDF" : "Video + PDFs"}
                        </p>
                        <p className="text-[11px] text-slate-secondary">
                          {lang === "FR" ? "Accès 24h/24 à vie" : "24/7 lifetime access"}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl bg-surface-secondary border border-border-soft p-3.5 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-amber-soft text-amber-hover flex items-center justify-center shrink-0">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-navy">
                          {lang === "FR" ? "Paiement en EUR €" : "Payments in EUR €"}
                        </p>
                        <p className="text-[11px] text-slate-secondary">
                          Stripe, Apple Pay, PayPal
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* POPULAR CATEGORIES */}
        <section className="py-16 lg:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-electric">
                  {lang === "FR" ? "Domaines d'expertise" : "Top Disciplines"}
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-navy">
                  {lang === "FR"
                    ? "Catégories populaires"
                    : "Popular Categories"}
                </h2>
              </div>
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:underline"
              >
                <span>
                  {lang === "FR"
                    ? "Parcourir toutes les spécialités"
                    : "Browse all categories"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {CATEGORIES.map((cat) => {
                const Icon =
                  ICON_MAP[cat.iconName as keyof typeof ICON_MAP] || Code2;
                const bgImg =
                  CATEGORY_BG_MAP[cat.id] || "/images/courses/dev-fullstack.jpg";
                return (
                  <Link
                    key={cat.id}
                    href={`/courses?category=${encodeURIComponent(cat.id)}`}
                    className="group relative flex items-end overflow-hidden rounded-2xl border border-border-soft bg-navy min-h-[156px] p-5 text-white shadow-sm hover:shadow-lg hover:border-electric transition"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={bgImg}
                      alt={lang === "FR" ? cat.nameFr : cat.nameEn}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/95 via-navy/65 to-navy/35" />

                    <div className="relative flex items-start gap-3.5 w-full">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-amber group-hover:bg-electric group-hover:text-white group-hover:border-electric transition">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-white group-hover:text-amber transition">
                            {lang === "FR" ? cat.nameFr : cat.nameEn}
                          </h3>
                          <span className="rounded-full bg-white/15 backdrop-blur-md px-2.5 py-0.5 text-xs font-bold text-white">
                            {cat.coursesCount}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-200 leading-relaxed line-clamp-2">
                          {lang === "FR" ? cat.descriptionFr : cat.descriptionEn}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* FEATURED COURSES */}
        <section className="py-16 lg:py-20 bg-surface-secondary border-y border-border-soft">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-electric">
                  <Sparkles className="h-3.5 w-3.5 text-amber" />
                  {lang === "FR"
                    ? "Sélection Internationale"
                    : "Featured Selection"}
                </span>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-navy">
                  {lang === "FR"
                    ? "Cours à la une cette semaine"
                    : "Featured Courses This Week"}
                </h2>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  {
                    id: "all" as const,
                    fr: "Tous les formats",
                    en: "All Formats",
                  },
                  {
                    id: "live" as const,
                    fr: "Sessions Live & Hybrides",
                    en: "Live & Hybrid",
                  },
                  {
                    id: "video" as const,
                    fr: "Préenregistrés",
                    en: "Self-Paced Video",
                  },
                  { id: "free" as const, fr: "Gratuits", en: "Free" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeaturedTab(tab.id)}
                    className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      featuredTab === tab.id
                        ? "bg-navy text-white shadow-xs"
                        : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
                    }`}
                  >
                    {lang === "FR" ? tab.fr : tab.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-xl border border-border-soft bg-white px-6 py-3.5 text-sm font-bold text-navy shadow-2xs hover:border-electric hover:text-electric transition"
              >
                <span>
                  {lang === "FR"
                    ? "Voir l'intégralité du catalogue"
                    : "Explore Full Course Catalog"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-16 lg:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-electric">
                {lang === "FR" ? "Simple, fluide & mondial" : "Simple & Global"}
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
                {lang === "FR"
                  ? "Comment fonctionne Proflink ?"
                  : "How does Proflink work?"}
              </h2>
              <div className="mt-6 inline-flex rounded-xl border border-border-soft bg-surface-secondary p-1">
                <button
                  type="button"
                  onClick={() => setHowTab("student")}
                  className={`rounded-lg px-5 py-2 text-sm font-semibold transition cursor-pointer ${
                    howTab === "student"
                      ? "bg-electric text-white shadow-xs"
                      : "text-slate-secondary hover:text-navy"
                  }`}
                >
                  {lang === "FR" ? "Pour les Élèves" : "For Students"}
                </button>
                <button
                  type="button"
                  onClick={() => setHowTab("teacher")}
                  className={`rounded-lg px-5 py-2 text-sm font-semibold transition cursor-pointer ${
                    howTab === "teacher"
                      ? "bg-electric text-white shadow-xs"
                      : "text-slate-secondary hover:text-navy"
                  }`}
                >
                  {lang === "FR" ? "Pour les Professeurs" : "For Teachers"}
                </button>
              </div>
            </div>

            {howTab === "student" ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  {
                    step: "01",
                    icon: Globe2,
                    titleFr: "Choisissez votre cours idéal",
                    titleEn: "Pick your ideal course",
                    descFr:
                      "Filtrez par langue (FR/EN), niveau ou format (vidéo à votre rythme ou cohorte Live) et testez gratuitement la 1ère leçon.",
                    descEn:
                      "Filter by language, skill level, or format (video or live) and watch the unlocked first lesson for free.",
                  },
                  {
                    step: "02",
                    icon: ShieldCheck,
                    titleFr: "Inscription instantanée & sécurisée",
                    titleEn: "Instant international checkout",
                    descFr:
                      "Réglez en Euro (€) par Carte, Apple Pay, Google Pay (Stripe) ou PayPal avec accès immédiat à votre espace d'apprentissage.",
                    descEn:
                      "Pay seamlessly in Euro (€) via Stripe, Apple Pay, Google Pay, or PayPal and unlock immediate access.",
                  },
                  {
                    step: "03",
                    icon: Award,
                    titleFr: "Progressez en vidéo & en direct",
                    titleEn: "Learn on-demand & live",
                    descFr:
                      "Validez chaque chapitre, téléchargez les supports PDF, posez vos questions au professeur et rejoignez les Lives Zoom/Meet.",
                    descEn:
                      "Track progress lesson by lesson, download PDF workbooks, ask questions, and join scheduled Zoom/Meet sessions.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="rounded-xl border border-border-soft bg-surface-secondary/60 p-7 relative"
                    >
                      <span className="text-xs font-extrabold text-electric bg-electric-soft px-2.5 py-1 rounded-md">
                        {lang === "FR" ? `Étape ${item.step}` : `Step ${item.step}`}
                      </span>
                      <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-border-soft text-navy shadow-2xs">
                        <Icon className="h-6 w-6 text-electric" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-navy">
                        {lang === "FR" ? item.titleFr : item.titleEn}
                      </h3>
                      <p className="mt-2 text-sm text-slate-secondary leading-relaxed">
                        {lang === "FR" ? item.descFr : item.descEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  {
                    step: "01",
                    icon: Users,
                    titleFr: "Créez votre profil Professeur",
                    titleEn: "Create your Instructor profile",
                    descFr:
                      "Inscrivez-vous en 2 minutes. Notre équipe valide votre profil expert pour garantir l'excellence pédagogique de la plateforme.",
                    descEn:
                      "Sign up in 2 minutes. Our academic team verifies your profile to uphold platform quality.",
                  },
                  {
                    step: "02",
                    icon: Video,
                    titleFr: "Structurez vos chapitres & Lives",
                    titleEn: "Build curriculum & schedule Lives",
                    descFr:
                      "Ajoutez vos vidéos, supports PDF téléchargeables, leçons d'aperçu gratuit et liens Zoom ou Google Meet depuis votre Studio.",
                    descEn:
                      "Upload lesson videos, PDF workbooks, free previews, and Zoom/Google Meet live sessions.",
                  },
                  {
                    step: "03",
                    icon: TrendingUp,
                    titleFr: "Rayonnez à l'international",
                    titleEn: "Earn globally in EUR (€)",
                    descFr:
                      "Touchez des élèves dans plus de 60 pays et suivez vos inscriptions et revenus internationaux en temps réel.",
                    descEn:
                      "Reach learners in 60+ countries and track enrollments and payouts in real time.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="rounded-xl border border-border-soft bg-surface-secondary/60 p-7"
                    >
                      <span className="text-xs font-extrabold text-amber-hover bg-amber-soft px-2.5 py-1 rounded-md">
                        {lang === "FR" ? `Étape ${item.step}` : `Step ${item.step}`}
                      </span>
                      <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-border-soft text-navy shadow-2xs">
                        <Icon className="h-6 w-6 text-electric" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold text-navy">
                        {lang === "FR" ? item.titleFr : item.titleEn}
                      </h3>
                      <p className="mt-2 text-sm text-slate-secondary leading-relaxed">
                        {lang === "FR" ? item.descFr : item.descEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* BECOME A TEACHER BANNER */}
        <section className="pb-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-navy px-6 py-12 sm:px-12 sm:py-14 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/courses/business-english.jpg"
                alt="Professeurs internationaux Proflink"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/85 to-navy/65" />
              <div className="space-y-4 max-w-2xl relative">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy">
                  <Sparkles className="h-3.5 w-3.5" />
                  {lang === "FR"
                    ? "Rejoignez le corps professoral Proflink"
                    : "Join Proflink Faculty"}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  {lang === "FR"
                    ? "Partagez votre expertise avec des élèves du monde entier"
                    : "Share your knowledge with learners across the globe"}
                </h2>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300 pt-1">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber" />
                    {lang === "FR"
                      ? "Outil de création de programme intuitif"
                      : "Intuitive curriculum builder"}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber" />
                    {lang === "FR"
                      ? "Intégration Zoom & Google Meet"
                      : "Zoom & Google Meet integration"}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-amber" />
                    {lang === "FR"
                      ? "Paiements internationaux automatisés"
                      : "Automated global payouts"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0 relative">
                <Link
                  href="/register?role=teacher"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-6 py-3.5 text-sm font-bold text-white hover:bg-electric-hover transition shadow-lg"
                >
                  <span>
                    {lang === "FR"
                      ? "Devenir Professeur"
                      : "Start Teaching Today"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/teacher/dashboard"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 border border-white/20 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  {lang === "FR"
                    ? "Aperçu Studio Prof"
                    : "Preview Teacher Studio"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

