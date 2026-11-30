"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Radio,
  Users,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/context/AppContext";
import { formatLiveDate } from "@/lib/format";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
} from "@/lib/calendar-invoice";

export default function LightningLessonsPage() {
  const {
    lightningLessons,
    registeredLightningIds,
    registerLightningLesson,
    courses,
    lang,
  } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1 pb-24">
        {/* Hero Header */}
        <section className="border-b border-border-soft bg-gradient-to-b from-surface-secondary to-white py-12 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft border border-amber/35 px-3.5 py-1 text-xs font-extrabold text-amber-hover">
                <Zap className="h-3.5 w-3.5 fill-amber text-amber" />
                {lang === "FR"
                  ? "100 % Gratuit · En Direct · 30 Minutes"
                  : "100% Free · Live Interactive · 30 Minutes"}
              </span>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight leading-tight">
                {lang === "FR"
                  ? "Lightning Lessons : Mini-Ateliers Live Gratuits"
                  : "Lightning Lessons: Free 30-Min Expert Live Sessions"}
              </h1>

              <p className="text-base sm:text-lg text-slate-secondary leading-relaxed">
                {lang === "FR"
                  ? "Testez gratuitement la pédagogie de nos professeurs internationaux en direct sur Zoom ou Google Meet, posez vos questions au micro et repartez avec une compétence actionnable en 30 minutes."
                  : "Experience our instructors' live teaching style in punchy 30-minute interactive workshops, ask questions live, and sync directly to your calendar."}
              </p>
            </div>
          </div>
        </section>

        {/* Lightning Lessons Cards */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {lightningLessons.map((ll) => {
              const isRegistered = registeredLightningIds.includes(ll.id);
              const relatedCourse = courses.find(
                (c) => c.slug === ll.relatedCourseSlug
              );
              const title = lang === "FR" ? ll.titleFr : ll.titleEn;
              const subtitle = lang === "FR" ? ll.subtitleFr : ll.subtitleEn;
              const topics = lang === "FR" ? ll.keyTopicsFr : ll.keyTopicsEn;

              return (
                <div
                  key={ll.id}
                  className="flex flex-col justify-between rounded-2xl border border-border-soft bg-white p-6 shadow-sm hover:shadow-md transition space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-3 py-1 text-xs font-bold text-amber-hover">
                        <Radio className="h-3 w-3 text-amber animate-pulse" />
                        {ll.platform} · {ll.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        {lang === "FR" ? "Gratuit" : "Free"}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-electric">
                        {ll.category}
                      </span>
                      <h2 className="mt-1 text-lg font-extrabold text-navy leading-snug">
                        {title}
                      </h2>
                      <p className="mt-2 text-xs sm:text-sm text-slate-secondary leading-relaxed">
                        {subtitle}
                      </p>
                    </div>

                    {/* Instructor */}
                    <Link
                      href={`/teachers/${ll.instructor.id}`}
                      className="flex items-center gap-3 rounded-xl bg-surface-secondary border border-border-soft p-3 hover:border-electric transition"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy text-white text-xs font-bold">
                        {ll.instructor.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-navy truncate">
                          {ll.instructor.name}
                        </p>
                        <p className="text-[11px] text-slate-secondary truncate">
                          {ll.instructor.country} · {ll.instructor.title}
                        </p>
                      </div>
                    </Link>

                    {/* Agenda bullets */}
                    <ul className="space-y-1.5 text-xs text-navy">
                      {topics.map((topic, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-electric shrink-0 mt-0.5" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Schedule + CTA */}
                  <div className="space-y-3 pt-4 border-t border-border-soft">
                    <div className="flex items-center justify-between text-xs text-slate-secondary">
                      <span className="inline-flex items-center gap-1.5 font-bold text-navy">
                        <Calendar className="h-3.5 w-3.5 text-electric" />
                        {formatLiveDate(ll.scheduledAt, lang)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-electric" />
                        {ll.registeredCount}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-secondary flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {ll.timezone}
                    </p>

                    {!isRegistered ? (
                      <button
                        type="button"
                        onClick={() => registerLightningLesson(ll.id)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-electric-hover transition cursor-pointer"
                      >
                        <Zap className="h-4 w-4 fill-white" />
                        <span>
                          {lang === "FR"
                            ? "Réserver ma place gratuite en 1 clic"
                            : "Reserve My Free Spot (1-Click)"}
                        </span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            {lang === "FR" ? "Inscrit !" : "Registered!"}
                          </span>
                          <a
                            href={ll.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-electric hover:underline"
                          >
                            <span>{ll.platform}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={buildGoogleCalendarUrl({
                              title,
                              description: subtitle,
                              startIso: ll.scheduledAt,
                              durationMinutes: ll.durationMinutes,
                              locationUrl: ll.meetingUrl,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-soft bg-surface-secondary py-2 text-[11px] font-bold text-navy hover:border-electric transition"
                          >
                            <CalendarPlus className="h-3.5 w-3.5 text-electric" />
                            <span>Google Cal</span>
                          </a>

                          <button
                            type="button"
                            onClick={() =>
                              downloadIcsFile({
                                title,
                                description: subtitle,
                                startIso: ll.scheduledAt,
                                durationMinutes: ll.durationMinutes,
                                locationUrl: ll.meetingUrl,
                              })
                            }
                            className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-soft bg-surface-secondary py-2 text-[11px] font-bold text-navy hover:border-electric transition cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-electric" />
                            <span>.ics Apple</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {relatedCourse && (
                      <Link
                        href={`/courses/${relatedCourse.slug}`}
                        className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-electric hover:underline"
                      >
                        <span>
                          {lang === "FR"
                            ? "Découvrir le cursus complet associé"
                            : "Explore full associated course"}
                        </span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

