"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  DollarSign,
  ExternalLink,
  PlusCircle,
  Radio,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/context/AppContext";
import { formatFromEur, formatLiveDate } from "@/lib/format";

export default function TeacherDashboardPage() {
  const {
    usersByRole,
    courses,
    transactions,
    liveSessions,
    currency,
    lang,
  } = useApp();

  const teacher = usersByRole.teacher;

  const teacherCourses = courses.filter(
    (c) => c.instructor.id === teacher.id
  );
  const publishedCount = teacherCourses.filter(
    (c) => c.status === "published"
  ).length;
  const totalStudents = teacherCourses.reduce(
    (sum, c) => sum + c.studentsCount,
    0
  );

  const teacherTxns = transactions.filter(
    (t) => t.teacherName === teacher.name && t.status === "completed"
  );
  const dynamicNetEur =
    24680 +
    teacherTxns.reduce((sum, t) => sum + (t.amountEur - t.commissionEur), 0);

  const teacherLives = liveSessions.filter(
    (s) => s.instructorName === teacher.name
  );
  const nextLive = teacherLives[0] || liveSessions[0];

  return (
    <DashboardShell
      space="teacher"
      title={
        lang === "FR"
          ? "Tableau de bord Professeur"
          : "Instructor Studio Overview"
      }
      subtitle={`${teacher.name} · ${teacher.title || ""}`}
      actions={
        <Link
          href="/teacher/courses/new"
          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-electric-hover transition"
        >
          <PlusCircle className="h-4 w-4" />
          <span>{lang === "FR" ? "Créer un cours" : "New Course"}</span>
        </Link>
      }
    >
      <div className="space-y-8">
        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Élèves inscrits" : "Total Students"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-electric-soft text-electric flex items-center justify-center">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {totalStudents.toLocaleString("fr-FR")}
            </p>
            <Link
              href={`/teachers/${teacher.id}`}
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-electric hover:underline"
            >
              <span>
                {lang === "FR" ? "Voir mon profil public" : "Public profile"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Revenus totaux (nets)" : "Net Total Revenue"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {formatFromEur(dynamicNetEur, currency)}
            </p>
            <Link
              href="/teacher/earnings"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <span>
                {lang === "FR"
                  ? "Graphique & Virements"
                  : "Earnings & Payouts"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Cours publiés" : "Published Courses"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-electric-soft text-electric flex items-center justify-center">
                <BookOpen className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {publishedCount}{" "}
              <span className="text-sm font-medium text-slate-secondary">
                / {teacherCourses.length} total
              </span>
            </p>
            <Link
              href="/teacher/courses"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-electric hover:underline"
            >
              <span>
                {lang === "FR" ? "Gérer mes cours" : "Manage courses"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-xl border border-amber/35 bg-amber-soft/45 p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-hover">
                {lang === "FR" ? "Prochain Live" : "Next Live Session"}
              </span>
              <Radio className="h-4 w-4 text-amber animate-pulse" />
            </div>
            {nextLive ? (
              <>
                <p className="mt-2 text-sm font-extrabold text-navy line-clamp-1">
                  {nextLive.title}
                </p>
                <p className="mt-1 text-xs text-slate-secondary">
                  {formatLiveDate(nextLive.scheduledAt, lang)}
                </p>
                <a
                  href={nextLive.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-navy hover:text-electric"
                >
                  <span>
                    {lang === "FR"
                      ? `Ouvrir ${nextLive.platform}`
                      : `Open ${nextLive.platform}`}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </>
            ) : (
              <p className="mt-3 text-sm text-slate-secondary">Aucun Live</p>
            )}
          </div>
        </div>

        {/* RECENT ENROLLMENTS TABLE + LIVE SCHEDULE */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-8 rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
            <div className="p-5 sm:p-6 border-b border-border-soft flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-navy">
                  {lang === "FR"
                    ? "Derniers élèves inscrits"
                    : "Recent Student Enrollments"}
                </h2>
                <p className="text-xs text-slate-secondary mt-0.5">
                  {lang === "FR"
                    ? "Inscriptions internationales en temps réel sur l'ensemble des cours"
                    : "Real-time international enrollments across courses"}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border-soft text-[11px] font-bold uppercase tracking-wider text-slate-secondary">
                    <th className="py-3.5 px-5">
                      {lang === "FR" ? "Élève" : "Student"}
                    </th>
                    <th className="py-3.5 px-4">
                      {lang === "FR" ? "Cours" : "Course"}
                    </th>
                    <th className="py-3.5 px-4">
                      {lang === "FR" ? "Date" : "Date"}
                    </th>
                    <th className="py-3.5 px-5 text-right">
                      {lang === "FR" ? "Montant" : "Amount"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-soft text-sm">
                  {transactions.slice(0, 6).map((txn) => (
                    <tr
                      key={txn.id}
                      className="hover:bg-surface-secondary/50 transition"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-navy">
                          {txn.studentName}
                        </p>
                        <p className="text-xs text-slate-secondary">
                          {txn.studentCountry}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="text-xs font-medium text-navy line-clamp-1">
                          {txn.courseTitle}
                        </p>
                        <span className="text-[11px] text-slate-secondary uppercase">
                          {txn.paymentMethod.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-secondary whitespace-nowrap">
                        {txn.createdAt}
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold text-navy whitespace-nowrap">
                        {formatFromEur(txn.amountEur, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-2xl border border-border-soft bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy">
                {lang === "FR"
                  ? "Vos sessions Live programmées"
                  : "Your Scheduled Lives"}
              </h2>
              <Calendar className="h-4 w-4 text-electric" />
            </div>

            <div className="space-y-3">
              {teacherLives.map((session) => (
                <div
                  key={session.id}
                  className="rounded-xl border border-border-soft bg-surface-secondary p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-md bg-amber-soft px-2 py-0.5 font-bold text-amber-hover">
                      {session.platform}
                    </span>
                    <span className="text-slate-secondary">
                      {session.attendeesCount}{" "}
                      {lang === "FR" ? "inscrits" : "attendees"}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-navy leading-snug">
                    {session.title}
                  </p>
                  <p className="text-xs text-slate-secondary">
                    {formatLiveDate(session.scheduledAt, lang)} ·{" "}
                    {session.timezone}
                  </p>
                  <a
                    href={session.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-electric hover:underline"
                  >
                    <span>
                      {lang === "FR"
                        ? "Lancer la visioconférence"
                        : "Launch meeting"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <Link
              href="/teacher/courses/new"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border-soft py-2.5 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
            >
              <PlusCircle className="h-4 w-4" />
              <span>
                {lang === "FR"
                  ? "Programmer un nouveau cours / Live"
                  : "Schedule a new Course / Live"}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
