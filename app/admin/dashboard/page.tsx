"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookCheck,
  CreditCard,
  ShieldAlert,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/context/AppContext";
import { formatFromEur } from "@/lib/format";

export default function AdminDashboardPage() {
  const { courses, pendingTeachers, transactions, coupons, currency, lang } =
    useApp();

  const pendingTeachersList = pendingTeachers.filter(
    (t) => t.teacherStatus === "pending"
  );
  const pendingCoursesList = courses.filter((c) => c.status === "pending");

  const completedTxns = transactions.filter((t) => t.status === "completed");
  const totalGmvEur =
    148200 + completedTxns.reduce((sum, t) => sum + t.amountEur, 0);
  const totalCommissionsEur = Number((totalGmvEur * 0.15).toFixed(0));

  const stripeCount = completedTxns.filter(
    (t) => t.paymentMethod !== "paypal"
  ).length;
  const paypalCount = completedTxns.filter(
    (t) => t.paymentMethod === "paypal"
  ).length;

  return (
    <DashboardShell
      space="admin"
      title={
        lang === "FR"
          ? "Console d'Administration Globale"
          : "Global Platform Administration"
      }
      subtitle={
        lang === "FR"
          ? "Supervision des ventes internationales, commissions, modération pédagogique et codes promotionnels."
          : "Monitor global GMV, platform commissions, moderation queues, and promotional campaigns."
      }
      actions={
        <Link
          href="/admin/moderation"
          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-electric-hover transition"
        >
          <ShieldAlert className="h-4 w-4" />
          <span>
            {lang === "FR" ? "File de modération" : "Moderation Queue"} (
            {pendingTeachersList.length + pendingCoursesList.length})
          </span>
        </Link>
      }
    >
      <div className="space-y-8">
        {/* 4 GLOBAL ADMIN KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR"
                  ? "Volume de ventes (GMV)"
                  : "Gross Sales Volume"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-electric-soft text-electric flex items-center justify-center">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {formatFromEur(totalGmvEur, currency)}
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-600">
              +22.4% vs N-1
            </p>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR"
                  ? "Commissions générées (15%)"
                  : "Platform Commissions (15%)"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-electric">
              {formatFromEur(totalCommissionsEur, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-secondary">
              {coupons.filter((c) => c.active).length}{" "}
              {lang === "FR" ? "codes promo actifs" : "active coupons"}
            </p>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR"
                  ? "Professeurs à valider"
                  : "Pending Teachers"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-amber-soft text-amber-hover flex items-center justify-center">
                <UserCheck className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {pendingTeachersList.length}
            </p>
            <Link
              href="/admin/moderation?tab=teachers"
              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
            >
              <span>
                {lang === "FR" ? "Examiner les profils" : "Review profiles"}
              </span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-secondary">
                {lang === "FR" ? "Cours à modérer" : "Courses to Moderate"}
              </span>
              <div className="h-8 w-8 rounded-lg bg-amber-soft text-amber-hover flex items-center justify-center">
                <BookCheck className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">
              {pendingCoursesList.length}
            </p>
            <Link
              href="/admin/moderation?tab=courses"
              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
            >
              <span>
                {lang === "FR" ? "Modérer les cours" : "Moderate courses"}
              </span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* MODERATION SNAPSHOT + PAYMENT GATEWAYS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 rounded-2xl border border-border-soft bg-white p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Actions prioritaires en attente"
                  : "Priority Moderation Items"}
              </h2>
              <Link
                href="/admin/moderation"
                className="text-xs font-bold text-electric hover:underline"
              >
                {lang === "FR" ? "Tout ouvrir" : "View all"}
              </Link>
            </div>

            <div className="space-y-3">
              {pendingTeachersList.slice(0, 2).map((teacher) => (
                <div
                  key={teacher.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-soft bg-surface-secondary/60 p-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {teacher.initials}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-hover bg-amber-soft px-2 py-0.5 rounded">
                        {lang === "FR" ? "Candidature Prof" : "Teacher App"}
                      </span>
                      <p className="text-sm font-bold text-navy truncate mt-0.5">
                        {teacher.name} · {teacher.country}
                      </p>
                      <p className="text-xs text-slate-secondary truncate">
                        {teacher.title}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/admin/moderation?tab=teachers"
                    className="shrink-0 rounded-xl bg-white border border-border-soft px-3.5 py-2 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
                  >
                    {lang === "FR" ? "Vérifier" : "Review"}
                  </Link>
                </div>
              ))}

              {pendingCoursesList.slice(0, 2).map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-soft bg-surface-secondary/60 p-4"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-electric bg-electric-soft px-2 py-0.5 rounded">
                      {lang === "FR" ? "Cours soumis" : "Submitted Course"}
                    </span>
                    <p className="text-sm font-bold text-navy truncate mt-1">
                      {course.title}
                    </p>
                    <p className="text-xs text-slate-secondary">
                      {course.instructor.name} · {course.category}
                    </p>
                  </div>
                  <Link
                    href="/admin/moderation?tab=courses"
                    className="shrink-0 rounded-xl bg-white border border-border-soft px-3.5 py-2 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
                  >
                    {lang === "FR" ? "Modérer" : "Moderate"}
                  </Link>
                </div>
              ))}

              {pendingTeachersList.length === 0 &&
                pendingCoursesList.length === 0 && (
                  <p className="text-sm text-emerald-700 bg-emerald-50 rounded-xl p-4 font-semibold">
                    {lang === "FR"
                      ? "Toutes les demandes de modération ont été traitées !"
                      : "All moderation requests are up to date!"}
                  </p>
                )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-border-soft bg-white p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-navy">
                {lang === "FR"
                  ? "Flux Financiers Internationaux"
                  : "International Payment Mix"}
              </h2>
              <Link
                href="/admin/finance"
                className="text-xs font-bold text-electric hover:underline"
              >
                {lang === "FR" ? "Détails Finance" : "Finance Console"}
              </Link>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-border-soft bg-surface-secondary p-4">
                <div className="flex items-center justify-between text-sm font-bold text-navy">
                  <span>Stripe (CB, Apple Pay, Google Pay)</span>
                  <span className="text-electric">
                    {Math.round(
                      (stripeCount / Math.max(1, completedTxns.length)) * 100
                    )}
                    %
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-white overflow-hidden border border-border-soft">
                  <div
                    className="h-full bg-electric rounded-full"
                    style={{
                      width: `${Math.round(
                        (stripeCount / Math.max(1, completedTxns.length)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-secondary">
                  {stripeCount}{" "}
                  {lang === "FR"
                    ? "transactions internationales récentes"
                    : "recent international transactions"}
                </p>
              </div>

              <div className="rounded-xl border border-border-soft bg-surface-secondary p-4">
                <div className="flex items-center justify-between text-sm font-bold text-navy">
                  <span>PayPal International</span>
                  <span className="text-navy">
                    {Math.round(
                      (paypalCount / Math.max(1, completedTxns.length)) * 100
                    )}
                    %
                  </span>
                </div>
                <div className="mt-2 h-2 w-full rounded-full bg-white overflow-hidden border border-border-soft">
                  <div
                    className="h-full bg-amber rounded-full"
                    style={{
                      width: `${Math.round(
                        (paypalCount / Math.max(1, completedTxns.length)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-secondary">
                  {paypalCount}{" "}
                  {lang === "FR"
                    ? "transactions internationales récentes"
                    : "recent international transactions"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
