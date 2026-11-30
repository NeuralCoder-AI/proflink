"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/context/AppContext";
import { formatCoursePrice, getLevelLabel } from "@/lib/format";

export default function LearningPathsPage() {
  const { learningPaths, courses, getCourseProgress, currency, lang } =
    useApp();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1 pb-24">
        {/* Hero */}
        <section className="border-b border-border-soft bg-gradient-to-b from-surface-secondary to-white py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-soft border border-electric/20 px-3.5 py-1 text-xs font-bold text-electric">
                <Compass className="h-3.5 w-3.5" />
                {lang === "FR"
                  ? "Feuilles de route guidées · Compétences Métiers"
                  : "Guided Roadmaps · Career Specializations"}
              </span>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
                {lang === "FR"
                  ? "Parcours Métiers Certifiants"
                  : "Career Learning Paths"}
              </h1>

              <p className="text-base sm:text-lg text-slate-secondary leading-relaxed">
                {lang === "FR"
                  ? "Ne choisissez plus vos formations au hasard : suivez un enchaînement progressif de cours vidéo, supports écrits et sessions Live conçu pour atteindre un métier cible à haute valeur ajoutée."
                  : "Follow a curated sequence of video masterclasses, written guides, and live cohorts engineered to take you from fundamentals to senior career outcomes."}
              </p>
            </div>
          </div>
        </section>

        {/* Learning Paths List */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
          {learningPaths.map((path) => {
            const pathCourses = path.courseSlugs
              .map((slug) => courses.find((c) => c.slug === slug))
              .filter((c): c is NonNullable<typeof c> => Boolean(c));

            const progresses = pathCourses.map(
              (c) => getCourseProgress(c.slug).percent
            );
            const overallPathPercent =
              progresses.length > 0
                ? Math.round(
                    progresses.reduce((a, b) => a + b, 0) / progresses.length
                  )
                : 0;

            return (
              <div
                key={path.id}
                className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-sm"
              >
                {/* Path Header */}
                <div
                  className={`bg-gradient-to-r ${path.badgeColor} text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6`}
                >
                  <div className="space-y-2.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber px-3 py-0.5 font-extrabold text-navy">
                        <Sparkles className="h-3 w-3" />
                        {pathCourses.length}{" "}
                        {lang === "FR" ? "cours ordonnés" : "step-by-step courses"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-0.5 font-semibold">
                        <Clock className="h-3 w-3" />~{path.estimatedWeeks}{" "}
                        {lang === "FR" ? "semaines" : "weeks"}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold">
                      {lang === "FR" ? path.titleFr : path.titleEn}
                    </h2>
                    <p className="text-sm text-white/85 leading-relaxed">
                      {lang === "FR" ? path.subtitleFr : path.subtitleEn}
                    </p>
                  </div>

                  <div className="rounded-xl bg-white/12 backdrop-blur-md border border-white/20 p-4 sm:p-5 min-w-64 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-white/85">
                      <Briefcase className="h-4 w-4 text-amber shrink-0" />
                      <span className="font-bold">
                        {lang === "FR" ? path.targetRoleFr : path.targetRoleEn}
                      </span>
                    </div>
                    <p className="text-xs text-amber font-bold">
                      {lang === "FR" ? "Rémunération marché :" : "Market compensation:"}{" "}
                      {path.averageSalaryText}
                    </p>
                    <div className="pt-1">
                      <div className="flex justify-between text-[11px] font-bold mb-1">
                        <span>
                          {lang === "FR"
                            ? "Votre avancement parcours"
                            : "Your path progress"}
                        </span>
                        <span>{overallPathPercent}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                        <div
                          className="h-full bg-amber rounded-full transition-all"
                          style={{ width: `${overallPathPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ordered Milestones */}
                <div className="p-6 sm:p-8 space-y-4">
                  {pathCourses.map((course, stepIdx) => {
                    const prog = getCourseProgress(course.slug);
                    return (
                      <div
                        key={course.id}
                        className="rounded-xl border border-border-soft bg-surface-secondary/60 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-electric transition"
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-sm ${
                              prog.percent === 100
                                ? "bg-emerald-600 text-white"
                                : "bg-navy text-white"
                            }`}
                          >
                            {prog.percent === 100 ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              `0${stepIdx + 1}`
                            )}
                          </div>

                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-electric">
                                {lang === "FR"
                                  ? `Étape ${stepIdx + 1}`
                                  : `Step ${stepIdx + 1}`}
                              </span>
                              <span>·</span>
                              <span className="text-slate-secondary">
                                {getLevelLabel(course.level, lang)}
                              </span>
                              <span>·</span>
                              <span className="text-slate-secondary">
                                {course.totalDuration}
                              </span>
                              {prog.percent > 0 && (
                                <span className="rounded-full bg-electric-soft px-2 py-0.5 text-[11px] font-bold text-electric">
                                  {prog.percent}%
                                </span>
                              )}
                            </div>

                            <h3 className="text-base font-bold text-navy">
                              {course.title}
                            </h3>
                            <p className="text-xs text-slate-secondary">
                              {course.instructor.name} ·{" "}
                              {formatCoursePrice(
                                course.priceEur,
                                course.priceUsd,
                                currency,
                                lang
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          <Link
                            href={`/courses/${course.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-border-soft px-4 py-2.5 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
                          >
                            <span>
                              {prog.percent > 0
                                ? lang === "FR"
                                  ? "Reprendre l'étape"
                                  : "Resume Step"
                                : lang === "FR"
                                ? "Voir l'étape"
                                : "View Step"}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-secondary">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
                      <Award className="h-4 w-4 text-amber" />
                      {lang === "FR"
                        ? "Chaque étape validée à 100 % débloque son certificat officiel vérifiable sur LinkedIn."
                        : "Each 100% completed step unlocks its official LinkedIn-verifiable certificate."}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      <Footer />
    </div>
  );
}

