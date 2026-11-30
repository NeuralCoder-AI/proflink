"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  Globe,
  UserCheck,
  XCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useApp } from "@/context/AppContext";
import { formatCoursePrice, getFormatLabel } from "@/lib/format";

function ModerationContent() {
  const {
    pendingTeachers,
    courses,
    moderateTeacher,
    moderateCourse,
    currency,
    lang,
  } = useApp();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<"teachers" | "courses">(
    searchParams.get("tab") === "courses" ? "courses" : "teachers"
  );
  const [rejectModalTarget, setRejectModalTarget] = useState<{
    kind: "teacher" | "course";
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "courses" || tab === "teachers") {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const waitingTeachers = pendingTeachers.filter(
    (t) => t.teacherStatus === "pending"
  );
  const processedTeachers = pendingTeachers.filter(
    (t) => t.teacherStatus !== "pending"
  );

  const waitingCourses = courses.filter((c) => c.status === "pending");
  const recentlyModeratedCourses = courses.filter(
    (c) => c.status === "rejected" || Boolean(c.rejectionReason)
  );

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-border-soft bg-white p-1.5 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab("teachers")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "teachers"
              ? "bg-electric text-white shadow-xs"
              : "text-slate-secondary hover:text-navy"
          }`}
        >
          <UserCheck className="h-4 w-4" />
          <span>
            {lang === "FR"
              ? "Professeurs en attente"
              : "Pending Instructors"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
              activeTab === "teachers"
                ? "bg-white text-electric"
                : "bg-amber-soft text-amber-hover"
            }`}
          >
            {waitingTeachers.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("courses")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === "courses"
              ? "bg-electric text-white shadow-xs"
              : "text-slate-secondary hover:text-navy"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>
            {lang === "FR" ? "Cours à valider" : "Courses to Review"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
              activeTab === "courses"
                ? "bg-white text-electric"
                : "bg-amber-soft text-amber-hover"
            }`}
          >
            {waitingCourses.length}
          </span>
        </button>
      </div>

      {/* TAB 1: PENDING TEACHERS */}
      {activeTab === "teachers" && (
        <div className="space-y-6">
          {waitingTeachers.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
              <p className="text-base font-bold text-navy">
                {lang === "FR"
                  ? "Aucun professeur en attente de validation !"
                  : "All teacher applications have been reviewed!"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {waitingTeachers.map((teacher) => (
                <div
                  key={teacher.id}
                  className="rounded-2xl border border-border-soft bg-white p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-navy text-white text-base font-extrabold">
                      {teacher.initials}
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-navy">
                            {teacher.name}
                          </h3>
                          <span className="inline-flex items-center gap-1 rounded-md bg-surface-secondary border border-border-soft px-2 py-0.5 text-xs font-semibold text-navy">
                            <Globe className="h-3 w-3 text-electric" />
                            {teacher.country}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-electric">
                          {teacher.title}
                        </p>
                        <p className="text-xs text-slate-secondary">
                          {teacher.email} · {teacher.joinedAt}
                        </p>
                      </div>

                      <p className="text-sm text-slate-secondary max-w-2xl leading-relaxed">
                        {teacher.bio}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {teacher.specialties?.map((sp) => (
                          <span
                            key={sp}
                            className="rounded-lg bg-surface-secondary border border-border-soft px-2.5 py-1 text-xs font-medium text-navy"
                          >
                            {sp}
                          </span>
                        ))}
                        {teacher.portfolioUrl && (
                          <a
                            href={teacher.portfolioUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline ml-1"
                          >
                            <span>Portfolio / LinkedIn</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-row lg:flex-col xl:flex-row items-stretch gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moderateTeacher(teacher.id, "approved")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{lang === "FR" ? "Approuver" : "Approve"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setRejectModalTarget({
                          kind: "teacher",
                          id: teacher.id,
                          title: teacher.name,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-xs sm:text-sm font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>{lang === "FR" ? "Refuser" : "Reject"}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {processedTeachers.length > 0 && (
            <div className="pt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR"
                  ? "Décisions récentes sur les professeurs"
                  : "Recently Reviewed Applications"}
              </h3>
              {processedTeachers.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-white px-5 py-3.5 text-sm"
                >
                  <div>
                    <span className="font-bold text-navy">{t.name}</span>
                    <span className="text-slate-secondary"> · {t.title}</span>
                    {t.rejectionReason && (
                      <p className="text-xs text-rose-600 mt-0.5">
                        Motif : {t.rejectionReason}
                      </p>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      t.teacherStatus === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {t.teacherStatus === "approved"
                      ? lang === "FR"
                        ? "Approuvé"
                        : "Approved"
                      : lang === "FR"
                      ? "Refusé"
                      : "Rejected"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PENDING COURSES */}
      {activeTab === "courses" && (
        <div className="space-y-6">
          {waitingCourses.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto" />
              <p className="text-base font-bold text-navy">
                {lang === "FR"
                  ? "Tous les cours soumis ont été modérés !"
                  : "All submitted courses have been moderated!"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {waitingCourses.map((course) => {
                const lessonsCount = course.chapters.reduce(
                  (acc, ch) => acc + ch.lessons.length,
                  0
                );

                return (
                  <div
                    key={course.id}
                    className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs flex flex-col md:flex-row"
                  >
                    <div className="md:w-64 shrink-0">
                      <CourseThumbnail
                        course={course}
                        lang={lang}
                        className="h-44 md:h-full min-h-[170px]"
                      />
                    </div>

                    <div className="flex-1 p-6 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-electric">
                            {course.category}
                          </span>
                          <span>·</span>
                          <span className="text-slate-secondary">
                            {getFormatLabel(course.format, lang)}
                          </span>
                          <span>·</span>
                          <span className="text-slate-secondary">
                            {course.language}
                          </span>
                          <span>·</span>
                          <span className="font-bold text-navy">
                            {formatCoursePrice(
                              course.priceEur,
                              course.priceUsd,
                              currency,
                              lang
                            )}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-lg font-bold text-navy">
                          {course.title}
                        </h3>
                        <p className="mt-1 text-xs sm:text-sm text-slate-secondary">
                          {course.subtitle}
                        </p>
                        <p className="mt-2 text-xs text-slate-secondary">
                          {lang === "FR" ? "Soumis par" : "Submitted by"}{" "}
                          <strong className="text-navy">
                            {course.instructor.name}
                          </strong>{" "}
                          · {course.chapters.length}{" "}
                          {lang === "FR" ? "chapitres" : "chapters"} ·{" "}
                          {lessonsCount}{" "}
                          {lang === "FR" ? "leçons" : "lessons"}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-border-soft flex flex-wrap items-center justify-between gap-3">
                        <Link
                          href={`/courses/${course.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-electric hover:underline"
                        >
                          <Eye className="h-4 w-4" />
                          <span>
                            {lang === "FR"
                              ? "Inspecter le cours complet"
                              : "Inspect Full Course"}
                          </span>
                        </Link>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              moderateCourse(course.id, "published")
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>
                              {lang === "FR"
                                ? "Approuver & Publier"
                                : "Approve & Publish"}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setRejectModalTarget({
                                kind: "course",
                                id: course.id,
                                title: course.title,
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>{lang === "FR" ? "Refuser" : "Reject"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {recentlyModeratedCourses.length > 0 && (
            <div className="pt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR"
                  ? "Cours refusés / en révision"
                  : "Rejected Courses"}
              </h3>
              {recentlyModeratedCourses.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-soft bg-white px-5 py-3.5 text-sm"
                >
                  <div>
                    <span className="font-bold text-navy">{c.title}</span>
                    {c.rejectionReason && (
                      <p className="text-xs text-rose-600 mt-0.5">
                        Motif : {c.rejectionReason}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                    {lang === "FR" ? "Refusé" : "Rejected"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={Boolean(rejectModalTarget)}
        title={
          lang === "FR"
            ? `Confirmer le refus : ${rejectModalTarget?.title || ""}`
            : `Confirm Rejection: ${rejectModalTarget?.title || ""}`
        }
        description={
          lang === "FR"
            ? "Veuillez indiquer le motif précis du refus afin d'aider le professeur à corriger sa soumission."
            : "Please provide the specific reason so the instructor can address the feedback."
        }
        confirmLabel={
          lang === "FR" ? "Confirmer le refus" : "Confirm Rejection"
        }
        cancelLabel={lang === "FR" ? "Annuler" : "Cancel"}
        requireReason
        reasonLabel={
          lang === "FR"
            ? "Motif pédagogique / conformité"
            : "Moderation feedback"
        }
        reasonPlaceholder={
          lang === "FR"
            ? "Ex: Merci d'ajouter une leçon d'aperçu gratuit avec un son plus net..."
            : "e.g. Please provide a clearer audio sample on lesson 1..."
        }
        onConfirm={(reason) => {
          if (!rejectModalTarget) return;
          if (rejectModalTarget.kind === "teacher") {
            moderateTeacher(rejectModalTarget.id, "rejected", reason);
          } else {
            moderateCourse(rejectModalTarget.id, "rejected", reason);
          }
          setRejectModalTarget(null);
        }}
        onClose={() => setRejectModalTarget(null)}
      />
    </div>
  );
}

export default function AdminModerationPage() {
  const { lang } = useApp();

  return (
    <DashboardShell
      space="admin"
      title={
        lang === "FR"
          ? "Validation & Modération Qualité"
          : "Instructor & Course Moderation"
      }
      subtitle={
        lang === "FR"
          ? "Vérifiez les candidatures des professeurs et validez la conformité pédagogique des cours soumis."
          : "Approve or reject pending instructor applications and submitted courses."
      }
    >
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-slate-secondary">
            Loading moderation queue...
          </div>
        }
      >
        <ModerationContent />
      </Suspense>
    </DashboardShell>
  );
}
