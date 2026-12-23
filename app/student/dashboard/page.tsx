"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Flame,
  Heart,
  PlayCircle,
  Radio,
  Sparkles,
  Target,
  Video,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { CourseCard } from "@/components/courses/CourseCard";
import { CertificateModal } from "@/components/student/CertificateModal";
import { InvoiceModal } from "@/components/billing/InvoiceModal";
import { KpiSkeletonGrid } from "@/components/ui/Skeleton";
import { useApp } from "@/context/AppContext";
import { formatLiveDate } from "@/lib/format";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  getStudentLevelInfo,
} from "@/lib/calendar-invoice";
import { Course, Transaction } from "@/types";

function StudentDashboardContent() {
  const {
    isHydrated,
    currentUser,
    usersByRole,
    courses,
    enrollments,
    wishlistSlugs,
    coachingBookings,
    transactions,
    studentXp,
    streakDays,
    weeklyGoalLessons,
    setWeeklyGoalLessons,
    liveSessions,
    getCourseProgress,
    lang,
  } = useApp();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<
    "courses" | "wishlist" | "certificates" | "invoices"
  >("courses");
  const [certificateCourse, setCertificateCourse] = useState<Course | null>(
    null
  );
  const [selectedInvoice, setSelectedInvoice] = useState<Transaction | null>(
    null
  );

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (
      tab === "wishlist" ||
      tab === "certificates" ||
      tab === "courses" ||
      tab === "invoices"
    ) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const studentUser = currentUser || usersByRole.student;
  const levelInfo = getStudentLevelInfo(studentXp, lang);

  const enrolledCourses = enrollments
    .map((enr) => {
      const course = courses.find((c) => c.slug === enr.courseSlug);
      if (!course) return null;
      const progress = getCourseProgress(course.slug);
      return { course, enrollment: enr, progress };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const wishlistedCourses = courses.filter((c) =>
    wishlistSlugs.includes(c.slug)
  );
  const certifiedItems = enrolledCourses.filter(
    (item) => item.progress.percent === 100
  );
  const myInvoices = transactions.filter(
    (t) =>
      t.studentEmail === studentUser.email ||
      t.studentName === studentUser.name
  );

  const totalCompletedLessons = enrolledCourses.reduce(
    (sum, item) => sum + item.progress.completed,
    0
  );
  const weeklyDone = Math.min(weeklyGoalLessons, totalCompletedLessons);
  const weeklyPercent = Math.min(
    100,
    Math.round((weeklyDone / Math.max(1, weeklyGoalLessons)) * 100)
  );

  const averageProgress =
    enrolledCourses.length > 0
      ? Math.round(
          enrolledCourses.reduce(
            (sum, item) => sum + item.progress.percent,
            0
          ) / enrolledCourses.length
        )
      : 0;

  return (
    <DashboardShell
      space="student"
      title={
        lang === "FR"
          ? `Bonjour, ${studentUser.name.split(" ")[0]} 👋`
          : `Welcome back, ${studentUser.name.split(" ")[0]} 👋`
      }
      subtitle={
        lang === "FR"
          ? `Fuseau horaire actif : ${studentUser.timezone} · Niveau ${levelInfo.level} (${levelInfo.title})`
          : `Active timezone: ${studentUser.timezone} · Level ${levelInfo.level} (${levelInfo.title})`
      }
      actions={
        <Link
          href="/paths"
          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-electric-hover transition"
        >
          <Sparkles className="h-4 w-4" />
          <span>{lang === "FR" ? "Parcours Métiers" : "Career Paths"}</span>
        </Link>
      }
    >
      <div className="space-y-8">
        {/* GAMIFICATION & WEEKLY GOAL BAR (Skool / Coursera inspired) */}
        <div className="rounded-2xl bg-gradient-to-r from-navy via-[#0E2663] to-electric p-5 sm:p-6 text-white grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm">
          <div className="lg:col-span-5 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber text-navy shadow-md">
              <Flame className="h-7 w-7 fill-navy" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-extrabold">
                  {streakDays}{" "}
                  {lang === "FR" ? "jours de série 🔥" : "Day Streak 🔥"}
                </span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                {lang === "FR"
                  ? `Niveau ${levelInfo.level} · ${levelInfo.title} (${studentXp} / ${levelInfo.nextLevelXp} XP)`
                  : `Level ${levelInfo.level} · ${levelInfo.title} (${studentXp} / ${levelInfo.nextLevelXp} XP)`}
              </p>
              <div className="mt-2 h-1.5 w-48 rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-amber rounded-full transition-all"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber">
                <Target className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? `Objectif hebdomadaire : ${weeklyDone} / ${weeklyGoalLessons} leçons`
                    : `Weekly Goal: ${weeklyDone} / ${weeklyGoalLessons} lessons`}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all"
                  style={{ width: `${weeklyPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-white/75 mr-1">
                {lang === "FR" ? "Cible :" : "Goal:"}
              </span>
              {[3, 5, 10].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setWeeklyGoalLessons(g)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    weeklyGoalLessons === g
                      ? "bg-white text-navy"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {g}/sem
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* KPI Strip */}
        {!isHydrated ? (
          <KpiSkeletonGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-secondary">
                  {lang === "FR" ? "Cours inscrits" : "Enrolled Courses"}
                </span>
                <BookOpen className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy">
                {enrolledCourses.length}
              </p>
            </div>

            <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-secondary">
                  {lang === "FR" ? "Progression moyenne" : "Average Progress"}
                </span>
                <PlayCircle className="h-4 w-4 text-electric" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-electric">
                {averageProgress}%
              </p>
            </div>

            <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-secondary">
                  {lang === "FR" ? "Coachings 1-to-1" : "1-on-1 Sessions"}
                </span>
                <Video className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy">
                {coachingBookings.length}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("certificates")}
              className="text-left rounded-xl border border-border-soft bg-white p-5 shadow-2xs hover:border-amber transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-secondary">
                  {lang === "FR" ? "Attestations" : "Certificates"}
                </span>
                <Award className="h-4 w-4 text-amber" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy">
                {certifiedItems.length}
              </p>
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border-soft pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("courses")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "courses"
                ? "bg-navy text-white shadow-2xs"
                : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>
              {lang === "FR" ? "Mes cours" : "My Courses"} (
              {enrolledCourses.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("wishlist")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "wishlist"
                ? "bg-navy text-white shadow-2xs"
                : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
            }`}
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>
              {lang === "FR" ? "Mes favoris" : "Wishlist"} (
              {wishlistedCourses.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("certificates")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "certificates"
                ? "bg-navy text-white shadow-2xs"
                : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
            }`}
          >
            <Award className="h-4 w-4 text-amber" />
            <span>
              {lang === "FR" ? "Mes attestations" : "Certificates"} (
              {certifiedItems.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("invoices")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
              activeTab === "invoices"
                ? "bg-navy text-white shadow-2xs"
                : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
            }`}
          >
            <FileText className="h-4 w-4 text-electric" />
            <span>
              {lang === "FR" ? "Factures TVA" : "Invoices"} ({myInvoices.length}
              )
            </span>
          </button>
        </div>

        {/* TAB 1: MES COURS + LIVES & COACHING 1-TO-1 */}
        {activeTab === "courses" && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            <div className="xl:col-span-7 space-y-5">
              {enrolledCourses.length === 0 && (
                <div className="space-y-6">
                  <div className="rounded-2xl border border-border-soft bg-white p-8 text-center shadow-2xs space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-soft text-electric">
                      <BookOpen className="h-7 w-7" />
                    </div>
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h3 className="text-lg font-extrabold text-navy">
                        {lang === "FR"
                          ? "Commencez votre première formation"
                          : "Start your first course"}
                      </h3>
                      <p className="text-sm text-slate-secondary leading-relaxed">
                        {lang === "FR"
                          ? "Vous n'êtes encore inscrit à aucun cours. Explorez notre catalogue international pour débloquer vos vidéos HD, supports PDF et sessions Live."
                          : "You haven't enrolled in any course yet. Browse our international catalog to unlock HD videos, PDF guides, and Live workshops."}
                      </p>
                    </div>
                    <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                      <Link
                        href="/courses"
                        className="inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition"
                      >
                        <span>
                          {lang === "FR"
                            ? "Explorer le catalogue"
                            : "Browse catalog"}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link
                        href="/courses?price=free"
                        className="inline-flex items-center gap-2 rounded-xl border border-border-soft bg-surface-secondary px-5 py-2.5 text-sm font-bold text-navy hover:border-electric hover:text-electric transition"
                      >
                        <Sparkles className="h-4 w-4 text-amber" />
                        <span>
                          {lang === "FR" ? "Voir les cours gratuits" : "Free courses"}
                        </span>
                      </Link>
                    </div>
                  </div>

                  {courses.filter((c) => c.status === "published").length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-extrabold uppercase tracking-wider text-navy">
                          {lang === "FR"
                            ? "Recommandés pour démarrer"
                            : "Recommended to get started"}
                        </h4>
                        <Link
                          href="/courses"
                          className="text-xs font-bold text-electric hover:underline"
                        >
                          {lang === "FR" ? "Tout voir" : "View all"}
                        </Link>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {courses
                          .filter((c) => c.status === "published")
                          .slice(0, 2)
                          .map((course) => (
                            <CourseCard key={course.id} course={course} />
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {enrolledCourses.map(({ course, progress }) => (
                <div
                  key={course.id}
                  className="rounded-xl border border-border-soft bg-white overflow-hidden shadow-2xs hover:shadow-sm transition flex flex-col sm:flex-row"
                >
                  <div className="sm:w-52 shrink-0">
                    <CourseThumbnail
                      course={course}
                      lang={lang}
                      className="h-40 sm:h-full min-h-[156px]"
                    />
                  </div>

                  <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-electric">
                          {course.category}
                        </span>
                        {progress.percent === 100 && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {lang === "FR" ? "Terminé" : "Completed"}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-base font-bold text-navy leading-snug">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-secondary">
                        {course.instructor.name} · {course.totalDuration}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-secondary">
                          {progress.completed} / {progress.total}{" "}
                          {lang === "FR" ? "leçons terminées" : "lessons done"}
                        </span>
                        <span className="font-extrabold text-electric">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-surface-secondary overflow-hidden border border-border-soft/60">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            progress.percent === 100
                              ? "bg-emerald-600"
                              : "bg-electric"
                          }`}
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {progress.percent === 100 ? (
                        <button
                          type="button"
                          onClick={() => setCertificateCourse(course)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-soft border border-amber/35 px-3 py-1.5 text-xs font-bold text-amber-hover hover:bg-amber hover:text-navy transition cursor-pointer"
                        >
                          <Award className="h-3.5 w-3.5" />
                          <span>
                            {lang === "FR"
                              ? "Certificat & LinkedIn"
                              : "Certificate & LinkedIn"}
                          </span>
                        </button>
                      ) : (
                        <Link
                          href={`/courses/${course.slug}`}
                          className="text-xs font-semibold text-slate-secondary hover:text-navy"
                        >
                          {lang === "FR"
                            ? "Détails du programme"
                            : "View syllabus"}
                        </Link>
                      )}

                      <Link
                        href={`/student/courses/${course.slug}/learn`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-4 py-2 text-xs font-bold text-white hover:bg-electric-hover transition"
                      >
                        <span>
                          {progress.percent === 100
                            ? lang === "FR"
                              ? "Revoir le cours"
                              : "Review Course"
                            : lang === "FR"
                            ? "Continuer"
                            : "Continue"}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* RIGHT COLUMN: 1-ON-1 COACHING + GROUP LIVE SESSIONS WITH CALENDAR SYNC */}
            <div className="xl:col-span-5 space-y-6">
              {/* 1-on-1 Coaching Bookings */}
              {coachingBookings.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-base sm:text-lg font-bold text-navy flex items-center gap-2">
                    <Video className="h-5 w-5 text-electric" />
                    <span>
                      {lang === "FR"
                        ? "Vos sessions Coaching 1-to-1"
                        : "Your 1-on-1 Coaching Sessions"}
                    </span>
                  </h2>
                  {coachingBookings.map((cb) => (
                    <div
                      key={cb.id}
                      className="rounded-xl border-2 border-electric/25 bg-white p-4 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="rounded-full bg-electric-soft px-2.5 py-0.5 font-bold text-electric">
                          1-to-1 · {cb.durationMinutes} min
                        </span>
                        <span className="font-semibold text-slate-secondary">
                          {cb.dateLabel} · {cb.timeSlot}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-navy">
                        {cb.teacherName}
                      </p>
                      <p className="text-xs text-slate-secondary">{cb.topic}</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={cb.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-electric px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <span>Google Meet</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: `Coaching 1-to-1 · ${cb.teacherName}`,
                              description: cb.topic,
                              startIso: cb.ScheduledIso,
                              durationMinutes: cb.durationMinutes,
                              locationUrl: cb.meetingUrl,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-border-soft px-3 py-1.5 text-xs font-bold text-navy cursor-pointer"
                        >
                          <Download className="h-3 w-3 text-electric" />
                          <span>.ics</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Group Live Sessions */}
              <div className="space-y-3.5">
                <h2 className="text-lg font-bold text-navy flex items-center gap-2">
                  <Radio className="h-5 w-5 text-amber animate-pulse" />
                  <span>
                    {lang === "FR"
                      ? "Prochaines sessions Live de groupe"
                      : "Upcoming Group Live Sessions"}
                  </span>
                </h2>

                {liveSessions.map((session) => (
                  <div
                    key={session.id}
                    className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft border border-amber/30 px-2.5 py-0.5 text-xs font-bold text-amber-hover">
                        <Radio className="h-3 w-3 text-amber" />
                        {session.platform}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-secondary">
                        <Clock className="h-3.5 w-3.5" />
                        {session.durationMinutes} min
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-electric line-clamp-1">
                        {session.courseTitle}
                      </p>
                      <h3 className="mt-0.5 text-sm font-bold text-navy leading-snug">
                        {session.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-secondary">
                        <strong className="text-navy">
                          {session.instructorName}
                        </strong>
                      </p>
                    </div>

                    <div className="rounded-lg bg-surface-secondary border border-border-soft px-3 py-2 text-xs space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-navy">
                        <Calendar className="h-3.5 w-3.5 text-electric" />
                        <span>{formatLiveDate(session.scheduledAt, lang)}</span>
                      </div>
                      <p className="text-[11px] text-slate-secondary pl-5">
                        {session.timezone}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <a
                        href={session.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-light transition"
                      >
                        <span>
                          {lang === "FR"
                            ? `Rejoindre sur ${session.platform}`
                            : `Join on ${session.platform}`}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-amber" />
                      </a>

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={buildGoogleCalendarUrl({
                            title: session.title,
                            description: session.courseTitle,
                            startIso: session.scheduledAt,
                            durationMinutes: session.durationMinutes,
                            locationUrl: session.meetingUrl,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-soft bg-surface-secondary py-1.5 text-[11px] font-bold text-navy hover:border-electric transition"
                        >
                          <CalendarPlus className="h-3 w-3 text-electric" />
                          <span>Google Cal</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: session.title,
                              description: session.courseTitle,
                              startIso: session.scheduledAt,
                              durationMinutes: session.durationMinutes,
                              locationUrl: session.meetingUrl,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-lg border border-border-soft bg-surface-secondary py-1.5 text-[11px] font-bold text-navy hover:border-electric transition cursor-pointer"
                        >
                          <Download className="h-3 w-3 text-electric" />
                          <span>.ics Apple</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WISHLIST */}
        {activeTab === "wishlist" && (
          <div>
            {wishlistedCourses.length === 0 ? (
              <div className="rounded-2xl border border-border-soft bg-white p-12 text-center space-y-4">
                <Heart className="h-10 w-10 text-slate-300 mx-auto" />
                <h3 className="text-lg font-bold text-navy">
                  {lang === "FR"
                    ? "Votre liste de favoris est vide"
                    : "Your wishlist is empty"}
                </h3>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-3 text-sm font-bold text-white"
                >
                  {lang === "FR" ? "Découvrir les cours" : "Explore Courses"}
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistedCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: CERTIFICATES */}
        {activeTab === "certificates" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certifiedItems.map(({ course }) => (
              <div
                key={course.id}
                className="rounded-2xl border border-amber/40 bg-white p-6 shadow-2xs flex flex-col justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-soft text-amber-hover border border-amber/30">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      {lang === "FR"
                        ? "100 % Validé · Certificat Vérifiable"
                        : "100% Completed · Verifiable"}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-navy">
                      {course.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-secondary">
                      {course.instructor.name} · {course.totalDuration}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCertificateCourse(course)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy py-3 text-xs sm:text-sm font-bold text-white hover:bg-navy-light transition cursor-pointer"
                >
                  <Award className="h-4 w-4 text-amber" />
                  <span>
                    {lang === "FR"
                      ? "Ouvrir, Vérifier & Partager sur LinkedIn"
                      : "Open, Verify & Share on LinkedIn"}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: VAT INVOICES */}
        {activeTab === "invoices" && (
          <div className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
            <div className="divide-y divide-border-soft">
              {myInvoices.map((txn) => (
                <div
                  key={txn.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-electric">
                      INV-{txn.reference}
                    </span>
                    <p className="text-sm font-bold text-navy mt-0.5">
                      {txn.courseTitle}
                    </p>
                    <p className="text-xs text-slate-secondary">
                      {txn.createdAt} · {txn.paymentMethod.replace("_", " ")}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(txn)}
                    className="inline-flex items-center gap-2 rounded-xl border border-border-soft bg-surface-secondary px-4 py-2.5 text-xs font-bold text-navy hover:border-electric hover:text-electric transition cursor-pointer self-start sm:self-center"
                  >
                    <FileText className="h-4 w-4 text-electric" />
                    <span>
                      {lang === "FR"
                        ? "Ouvrir Facture TVA (PDF)"
                        : "Open Tax Invoice (PDF)"}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {certificateCourse && (
        <CertificateModal
          open={Boolean(certificateCourse)}
          course={certificateCourse}
          onClose={() => setCertificateCourse(null)}
        />
      )}

      {selectedInvoice && (
        <InvoiceModal
          open={Boolean(selectedInvoice)}
          transaction={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </DashboardShell>
  );
}

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-6xl mx-auto">
          <KpiSkeletonGrid count={4} />
        </div>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}
