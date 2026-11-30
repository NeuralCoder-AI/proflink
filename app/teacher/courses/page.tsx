"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Edit3,
  Eye,
  FileText,
  Layers,
  PlusCircle,
  Radio,
  Trash2,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useApp } from "@/context/AppContext";
import { formatCoursePrice, getFormatLabel } from "@/lib/format";
import { Course, CourseStatus } from "@/types";

export default function TeacherCoursesPage() {
  const { usersByRole, courses, deleteCourse, currency, lang } = useApp();
  const [statusFilter, setStatusFilter] = useState<"ALL" | CourseStatus>("ALL");
  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const myCourses = courses.filter(
    (c) => c.instructor.id === usersByRole.teacher.id
  );

  const filtered =
    statusFilter === "ALL"
      ? myCourses
      : myCourses.filter((c) => c.status === statusFilter);

  const renderStatusBadge = (status: CourseStatus) => {
    switch (status) {
      case "published":
        return (
          <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            {lang === "FR" ? "Publié" : "Published"}
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center rounded-full bg-amber-soft border border-amber/35 px-3 py-1 text-xs font-bold text-amber-hover">
            {lang === "FR" ? "En attente de validation" : "Pending Review"}
          </span>
        );
      case "draft":
        return (
          <span className="inline-flex items-center rounded-full bg-slate-100 border border-border-soft px-3 py-1 text-xs font-bold text-slate-secondary">
            {lang === "FR" ? "Brouillon" : "Draft"}
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-bold text-rose-700">
            {lang === "FR" ? "Refusé" : "Rejected"}
          </span>
        );
    }
  };

  return (
    <DashboardShell
      space="teacher"
      title={lang === "FR" ? "Gestion de mes cours" : "Manage My Courses"}
      subtitle={
        lang === "FR"
          ? "Créez, éditez et suivez le statut de validation de vos formations vidéo et sessions Live."
          : "Create, edit, and track moderation status for your video courses and live cohorts."
      }
      actions={
        <Link
          href="/teacher/courses/new"
          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-electric-hover transition"
        >
          <PlusCircle className="h-4 w-4" />
          <span>{lang === "FR" ? "Nouveau cours" : "Create Course"}</span>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Status Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: "ALL" as const,
              fr: `Tous (${myCourses.length})`,
              en: `All (${myCourses.length})`,
            },
            {
              id: "published" as const,
              fr: `Publiés (${
                myCourses.filter((c) => c.status === "published").length
              })`,
              en: `Published (${
                myCourses.filter((c) => c.status === "published").length
              })`,
            },
            {
              id: "pending" as const,
              fr: `En attente de validation (${
                myCourses.filter((c) => c.status === "pending").length
              })`,
              en: `Pending Review (${
                myCourses.filter((c) => c.status === "pending").length
              })`,
            },
            {
              id: "draft" as const,
              fr: `Brouillons (${
                myCourses.filter((c) => c.status === "draft").length
              })`,
              en: `Drafts (${
                myCourses.filter((c) => c.status === "draft").length
              })`,
            },
            {
              id: "rejected" as const,
              fr: `Refusés (${
                myCourses.filter((c) => c.status === "rejected").length
              })`,
              en: `Rejected (${
                myCourses.filter((c) => c.status === "rejected").length
              })`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-navy text-white shadow-2xs"
                  : "bg-white border border-border-soft text-slate-secondary hover:text-navy"
              }`}
            >
              {lang === "FR" ? tab.fr : tab.en}
            </button>
          ))}
        </div>

        {/* Courses List */}
        <div className="space-y-4">
          {filtered.map((course) => {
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
                    className="h-44 md:h-full min-h-[168px]"
                  />
                </div>

                <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-bold text-electric">
                          {course.category}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-secondary">
                          {getFormatLabel(course.format, lang)}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-secondary">
                          {course.language}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-navy">
                        {course.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-secondary line-clamp-2">
                        {course.subtitle}
                      </p>

                      {course.status === "rejected" && course.rejectionReason && (
                        <div className="mt-2 inline-flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800">
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                          <span>
                            <strong>Motif Admin :</strong>{" "}
                            {course.rejectionReason}
                          </span>
                        </div>
                      )}
                    </div>

                    {renderStatusBadge(course.status)}
                  </div>

                  <div className="pt-3 border-t border-border-soft flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-secondary">
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-electric" />
                        {course.chapters.length}{" "}
                        {lang === "FR" ? "chapitres" : "chapters"} ·{" "}
                        {lessonsCount} {lang === "FR" ? "leçons" : "lessons"}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-electric" />
                        {course.studentsCount.toLocaleString("fr-FR")}{" "}
                        {lang === "FR" ? "élèves" : "students"}
                      </span>
                      {course.liveSessions.length > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-amber-hover font-semibold">
                          <Radio className="h-4 w-4 text-amber" />
                          {course.liveSessions.length} Live
                        </span>
                      )}
                      <span className="font-extrabold text-sm text-navy">
                        {formatCoursePrice(
                          course.priceEur,
                          course.priceUsd,
                          currency,
                          lang
                        )}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft px-3.5 py-2 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>{lang === "FR" ? "Aperçu" : "Preview"}</span>
                      </Link>
                      <Link
                        href={`/teacher/courses/new?edit=${course.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-3.5 py-2 text-xs font-bold text-white hover:bg-electric-hover transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{lang === "FR" ? "Éditer" : "Edit"}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setCourseToDelete(course)}
                        className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                        title={
                          lang === "FR" ? "Supprimer ce cours" : "Delete course"
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-border-soft bg-white p-12 text-center space-y-3">
              <FileText className="h-8 w-8 text-slate-400 mx-auto" />
              <p className="text-base font-bold text-navy">
                {lang === "FR"
                  ? "Aucun cours dans cet onglet"
                  : "No courses in this tab"}
              </p>
              <Link
                href="/teacher/courses/new"
                className="inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-xs font-bold text-white"
              >
                <PlusCircle className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? "Créer un nouveau cours"
                    : "Create New Course"}
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(courseToDelete)}
        title={
          lang === "FR"
            ? "Supprimer définitivement ce cours ?"
            : "Delete this course permanently?"
        }
        description={
          lang === "FR"
            ? `Vous êtes sur le point de supprimer « ${
                courseToDelete?.title || ""
              } » ainsi que tous ses chapitres et leçons.`
            : `You are about to delete "${
                courseToDelete?.title || ""
              }" and all of its chapters and lessons.`
        }
        confirmLabel={lang === "FR" ? "Supprimer le cours" : "Delete course"}
        cancelLabel={lang === "FR" ? "Annuler" : "Cancel"}
        onConfirm={() => {
          if (courseToDelete) deleteCourse(courseToDelete.id);
          setCourseToDelete(null);
        }}
        onClose={() => setCourseToDelete(null)}
      />
    </DashboardShell>
  );
}
