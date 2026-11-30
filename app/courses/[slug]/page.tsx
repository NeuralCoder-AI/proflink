"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Globe,
  Heart,
  Lock,
  Play,
  PlayCircle,
  Radio,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { RichLessonArticle } from "@/components/courses/RichLessonArticle";
import { useApp } from "@/context/AppContext";
import {
  formatCoursePrice,
  formatLiveDate,
  getFormatLabel,
  getLevelLabel,
} from "@/lib/format";
import { Lesson } from "@/types";

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const {
    courses,
    currency,
    lang,
    isEnrolled,
    isWishlisted,
    toggleWishlist,
    addCourseReview,
  } = useApp();

  const course = courses.find((c) => c.slug === params.slug);

  const freeLessons: Lesson[] = course
    ? course.chapters
        .flatMap((ch) => ch.lessons)
        .filter((l) => l.isFreePreview)
    : [];

  const firstFallbackLesson = course?.chapters[0]?.lessons[0];
  const [previewLesson, setPreviewLesson] = useState<Lesson | undefined>(
    freeLessons[0] || firstFallbackLesson
  );
  const [openChapterIds, setOpenChapterIds] = useState<string[]>(
    course ? course.chapters.map((c) => c.id) : []
  );

  // Review form state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState("");

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-navy">
            {lang === "FR" ? "Cours introuvable" : "Course not found"}
          </h1>
          <p className="mt-2 text-sm text-slate-secondary">
            {lang === "FR"
              ? "Ce cours n'existe pas ou a été déplacé."
              : "This course does not exist or was moved."}
          </p>
          <Link
            href="/courses"
            className="mt-6 rounded-xl bg-electric px-5 py-3 text-sm font-bold text-white"
          >
            {lang === "FR" ? "Retour au catalogue" : "Back to catalog"}
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const enrolled = isEnrolled(course.slug);
  const wishlisted = isWishlisted(course.slug);
  const reviews = course.reviews || [];

  const totalLessons = course.chapters.reduce(
    (acc, ch) => acc + ch.lessons.length,
    0
  );
  const totalAttachments = course.chapters.reduce(
    (acc, ch) =>
      acc + ch.lessons.reduce((sum, l) => sum + l.attachments.length, 0),
    0
  );

  const toggleChapter = (id: string) => {
    setOpenChapterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 10) {
      setReviewError(
        lang === "FR"
          ? "Votre avis doit contenir au moins 10 caractères."
          : "Your review must contain at least 10 characters."
      );
      return;
    }
    setReviewError("");
    addCourseReview(course.slug, reviewRating, reviewComment.trim());
    setReviewComment("");
    setReviewRating(5);
  };

  const activePreview =
    previewLesson || freeLessons[0] || course.chapters[0]?.lessons[0];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1 pb-24">
        {/* Course Header */}
        <section className="bg-surface-secondary border-b border-border-soft py-10 lg:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="lg:max-w-3xl space-y-5">
              {/* Breadcrumb & Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Link
                  href="/courses"
                  className="font-semibold text-slate-secondary hover:text-electric"
                >
                  {lang === "FR" ? "Catalogue" : "Catalog"}
                </Link>
                <span className="text-slate-300">/</span>
                <Link
                  href={`/courses?category=${encodeURIComponent(
                    course.category
                  )}`}
                  className="font-semibold text-electric hover:underline"
                >
                  {course.category}
                </Link>
                <span
                  className={`ml-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                    course.format === "video"
                      ? "bg-electric-soft text-electric"
                      : "bg-amber-soft text-amber-hover border border-amber/30"
                  }`}
                >
                  {(course.format === "live" || course.format === "hybrid") && (
                    <Radio className="h-3 w-3 text-amber" />
                  )}
                  {getFormatLabel(course.format, lang)}
                </span>
                {course.status !== "published" && (
                  <span className="rounded-full bg-amber px-2.5 py-0.5 font-bold text-navy">
                    Statut : {course.status}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-navy leading-tight">
                {course.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-secondary leading-relaxed">
                {course.subtitle}
              </p>

              {/* Meta stats */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm pt-1">
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 font-bold text-navy hover:text-electric"
                >
                  <Star className="h-4 w-4 fill-amber text-amber" />
                  {course.rating > 0
                    ? course.rating.toFixed(1)
                    : lang === "FR"
                    ? "Nouveau"
                    : "New"}
                  <span className="font-normal text-slate-secondary">
                    ({course.reviewsCount}{" "}
                    {lang === "FR" ? "avis vérifiés" : "verified reviews"})
                  </span>
                </a>
                <span className="inline-flex items-center gap-1.5 text-slate-secondary">
                  <Users className="h-4 w-4 text-electric" />
                  {course.studentsCount.toLocaleString("fr-FR")}{" "}
                  {lang === "FR" ? "élèves inscrits" : "students"}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-secondary">
                  <Globe className="h-4 w-4 text-electric" />
                  {course.language} · {getLevelLabel(course.level, lang)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-secondary">
                  <Clock className="h-4 w-4 text-electric" />
                  {course.totalDuration}
                </span>
              </div>

              {/* Instructor mini bar linking to public profile */}
              <div className="flex items-center gap-3 pt-2">
                <Link href={`/teachers/${course.instructor.id}`}>
                  {course.instructor.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.instructor.avatar}
                      alt={course.instructor.name}
                      className="h-10 w-10 rounded-full object-cover border border-border-soft"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-white text-xs font-bold">
                      {course.instructor.initials}
                    </div>
                  )}
                </Link>
                <div className="text-sm">
                  <span className="text-slate-secondary">
                    {lang === "FR" ? "Dispensé par " : "Taught by "}
                  </span>
                  <Link
                    href={`/teachers/${course.instructor.id}`}
                    className="font-bold text-navy hover:text-electric underline underline-offset-4"
                  >
                    {course.instructor.name}
                  </Link>
                  <span className="text-slate-secondary">
                    {" "}
                    · {course.instructor.country}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content + Sticky Purchase Sidebar */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* LEFT 8 COLUMNS */}
            <div className="lg:col-span-8 space-y-10">
              {/* FREE PREVIEW VIDEO PLAYER */}
              <div
                id="free-preview"
                className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-navy text-white">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber px-2 py-0.5 text-[11px] font-bold text-navy shrink-0">
                      <Play className="h-3 w-3 fill-navy" />
                      {lang === "FR" ? "APERÇU GRATUIT" : "FREE PREVIEW"}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {activePreview?.title}
                    </span>
                  </div>
                  <span className="text-xs text-slate-300">
                    {activePreview?.duration}
                  </span>
                </div>

                <div className="aspect-video bg-navy relative">
                  {activePreview?.videoUrl ? (
                    <video
                      key={activePreview.id}
                      controls
                      preload="metadata"
                      className="h-full w-full object-cover"
                    >
                      <source src={activePreview.videoUrl} type="video/mp4" />
                    </video>
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-white p-6 text-center">
                      <PlayCircle className="h-12 w-12 text-amber mb-2" />
                      <p className="font-semibold">{activePreview?.title}</p>
                    </div>
                  )}
                </div>

                {freeLessons.length > 1 && (
                  <div className="px-5 py-3 bg-surface-secondary border-t border-border-soft flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-secondary mr-1">
                      {lang === "FR"
                        ? "Leçons débloquées :"
                        : "Unlocked previews:"}
                    </span>
                    {freeLessons.map((fl, idx) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => setPreviewLesson(fl)}
                        className={`rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                          activePreview?.id === fl.id
                            ? "bg-electric text-white"
                            : "bg-white border border-border-soft text-navy hover:border-electric"
                        }`}
                      >
                        #{idx + 1} · {fl.duration}
                      </button>
                    ))}
                  </div>
                )}

                {activePreview?.writtenContent && (
                  <div className="p-5 sm:p-6 border-t border-border-soft bg-white">
                    <RichLessonArticle
                      content={activePreview.writtenContent}
                      lang={lang}
                    />
                  </div>
                )}
              </div>

              {/* Learning Objectives */}
              <div className="rounded-xl border border-border-soft bg-white p-6 sm:p-7">
                <h2 className="text-xl font-bold text-navy mb-4">
                  {lang === "FR"
                    ? "Ce que vous allez apprendre"
                    : "What you will master"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {course.learningObjectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-5 w-5 text-electric shrink-0 mt-0.5" />
                      <span className="text-sm text-navy leading-relaxed">
                        {obj}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-6 pt-5 border-t border-border-soft text-sm text-slate-secondary leading-relaxed">
                  {course.description}
                </p>
              </div>

              {/* FULL CURRICULUM ACCORDION */}
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-navy">
                    {lang === "FR"
                      ? "Programme complet du cours"
                      : "Course Curriculum"}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-secondary mt-0.5">
                    {course.chapters.length}{" "}
                    {lang === "FR" ? "chapitres" : "chapters"} · {totalLessons}{" "}
                    {lang === "FR" ? "leçons" : "lessons"} ·{" "}
                    {course.totalDuration}{" "}
                    {totalAttachments > 0 &&
                      `· ${totalAttachments} supports PDF`}
                  </p>
                </div>

                <div className="space-y-3">
                  {course.chapters.map((chapter) => {
                    const isOpen = openChapterIds.includes(chapter.id);
                    return (
                      <div
                        key={chapter.id}
                        className="rounded-xl border border-border-soft bg-white overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => toggleChapter(chapter.id)}
                          className="w-full flex items-center justify-between gap-4 px-5 py-4 bg-surface-secondary/70 hover:bg-surface-secondary text-left transition cursor-pointer"
                        >
                          <div>
                            <h3 className="text-sm sm:text-base font-bold text-navy">
                              {chapter.title}
                            </h3>
                            <p className="text-xs text-slate-secondary mt-0.5">
                              {chapter.lessons.length}{" "}
                              {lang === "FR" ? "leçons" : "lessons"}
                            </p>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-5 w-5 text-slate-secondary shrink-0" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-slate-secondary shrink-0" />
                          )}
                        </button>

                        {isOpen && (
                          <ul className="divide-y divide-border-soft">
                            {chapter.lessons.map((lesson) => {
                              const LessonIcon =
                                lesson.type === "live"
                                  ? Radio
                                  : lesson.type === "pdf"
                                  ? FileText
                                  : PlayCircle;
                              const iconColor =
                                lesson.type === "live"
                                  ? "text-amber"
                                  : "text-electric";

                              return (
                                <li
                                  key={lesson.id}
                                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-secondary/40 transition"
                                >
                                  <div className="flex items-start gap-3 min-w-0">
                                    <LessonIcon
                                      className={`h-4 w-4 mt-1 shrink-0 ${iconColor}`}
                                    />
                                    <div className="min-w-0">
                                      <p className="text-sm font-medium text-navy leading-snug">
                                        {lesson.title}
                                      </p>
                                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-secondary">
                                        <span>{lesson.duration}</span>
                                        {lesson.writtenContent && (
                                          <span className="inline-flex items-center gap-1 rounded bg-electric-soft px-1.5 py-0.5 text-[11px] font-semibold text-electric">
                                            <BookOpen className="h-3 w-3" />
                                            {lang === "FR"
                                              ? "Cours écrit"
                                              : "Written guide"}
                                          </span>
                                        )}
                                        {lesson.attachments.length > 0 && (
                                          <span className="inline-flex items-center gap-1 rounded bg-surface-secondary px-1.5 py-0.5 text-[11px] font-medium text-navy">
                                            <FileText className="h-3 w-3 text-electric" />
                                            PDF inclus
                                          </span>
                                        )}
                                        {lesson.type === "live" && (
                                          <span className="inline-flex items-center gap-1 rounded bg-amber-soft px-1.5 py-0.5 text-[11px] font-semibold text-amber-hover">
                                            Session Live
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="shrink-0">
                                    {lesson.isFreePreview ? (
                                      <a
                                        href="#free-preview"
                                        onClick={() => setPreviewLesson(lesson)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-electric-soft px-2.5 py-1 text-xs font-bold text-electric hover:bg-electric hover:text-white transition"
                                      >
                                        <Play className="h-3 w-3" />
                                        {lang === "FR" ? "Aperçu" : "Preview"}
                                      </a>
                                    ) : (
                                      <Lock className="h-4 w-4 text-slate-400" />
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* UPCOMING LIVE SESSIONS */}
              {course.liveSessions.length > 0 && (
                <div className="rounded-xl border border-amber/35 bg-amber-soft/50 p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Radio className="h-5 w-5 text-amber animate-pulse" />
                    <h2 className="text-lg font-bold text-navy">
                      {lang === "FR"
                        ? "Sessions interactives en direct incluses"
                        : "Included Live Interactive Sessions"}
                    </h2>
                  </div>
                  <div className="space-y-3">
                    {course.liveSessions.map((session) => (
                      <div
                        key={session.id}
                        className="rounded-xl border border-border-soft bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-bold text-navy">
                            {session.title}
                          </p>
                          <p className="text-xs text-slate-secondary mt-1 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-electric" />
                              {formatLiveDate(session.scheduledAt, lang)}
                            </span>
                            <span>· {session.timezone}</span>
                            <span>· {session.durationMinutes} min</span>
                          </p>
                        </div>
                        <span className="inline-flex items-center self-start sm:self-center rounded-lg bg-surface-secondary border border-border-soft px-3 py-1.5 text-xs font-bold text-navy">
                          {session.platform}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INSTRUCTOR PRESENTATION WITH PUBLIC PROFILE LINK */}
              <div
                id="instructor"
                className="rounded-xl border border-border-soft bg-white p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <h2 className="text-xl font-bold text-navy">
                    {lang === "FR" ? "Votre professeur" : "Your Instructor"}
                  </h2>
                  <Link
                    href={`/teachers/${course.instructor.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline"
                  >
                    <span>
                      {lang === "FR"
                        ? "Voir le profil complet & ses cours"
                        : "View full profile & courses"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-5">
                  <Link
                    href={`/teachers/${course.instructor.id}`}
                    className="shrink-0"
                  >
                    {course.instructor.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={course.instructor.avatar}
                        alt={course.instructor.name}
                        className="h-16 w-16 rounded-2xl object-cover border border-border-soft"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy text-white text-xl font-extrabold hover:bg-electric transition-colors">
                        {course.instructor.initials}
                      </div>
                    )}
                  </Link>
                  <div className="space-y-2.5 flex-1">
                    <div>
                      <Link
                        href={`/teachers/${course.instructor.id}`}
                        className="text-lg font-bold text-navy hover:text-electric transition-colors"
                      >
                        {course.instructor.name}
                      </Link>
                      <p className="text-sm font-medium text-electric">
                        {course.instructor.title}
                      </p>
                      <p className="text-xs text-slate-secondary mt-0.5">
                        {course.instructor.country} ·{" "}
                        {course.instructor.timezone}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs font-semibold text-navy py-1">
                      {course.instructor.rating && (
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-4 w-4 fill-amber text-amber" />
                          {course.instructor.rating}{" "}
                          {lang === "FR" ? "note prof" : "rating"}
                        </span>
                      )}
                      {course.instructor.studentsCount && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-4 w-4 text-electric" />
                          {course.instructor.studentsCount.toLocaleString(
                            "fr-FR"
                          )}{" "}
                          {lang === "FR" ? "élèves" : "students"}
                        </span>
                      )}
                      {course.instructor.coursesCount && (
                        <span className="inline-flex items-center gap-1">
                          <Award className="h-4 w-4 text-electric" />
                          {course.instructor.coursesCount}{" "}
                          {lang === "FR" ? "cours publiés" : "courses"}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-secondary leading-relaxed">
                      {course.instructor.bio}
                    </p>
                  </div>
                </div>
              </div>

              {/* STUDENT REVIEWS & STAR RATING SYSTEM */}
              <div
                id="reviews"
                className="rounded-xl border border-border-soft bg-white p-6 sm:p-7 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-soft pb-5">
                  <div>
                    <h2 className="text-xl font-bold text-navy">
                      {lang === "FR"
                        ? "Avis et évaluations des élèves"
                        : "Student Ratings & Reviews"}
                    </h2>
                    <p className="text-xs text-slate-secondary mt-0.5">
                      {course.reviewsCount}{" "}
                      {lang === "FR"
                        ? "évaluations vérifiées"
                        : "verified ratings"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl bg-surface-secondary border border-border-soft px-4 py-2.5">
                    <span className="text-3xl font-extrabold text-navy">
                      {course.rating > 0 ? course.rating.toFixed(1) : "5.0"}
                    </span>
                    <div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-4 w-4 fill-amber text-amber"
                          />
                        ))}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-secondary">
                        {lang === "FR" ? "Note globale" : "Course Rating"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Review Submission Form (unlocked for enrolled students) */}
                {enrolled ? (
                  <form
                    onSubmit={handleReviewSubmit}
                    className="rounded-xl border border-electric/25 bg-electric-soft/35 p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-navy">
                        {lang === "FR"
                          ? "Vous suivez ce cours — Donnez votre note :"
                          : "You're enrolled — Rate this course:"}
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5 transition-transform hover:scale-110 cursor-pointer"
                            aria-label={`${star} étoiles`}
                          >
                            <Star
                              className={`h-6 w-6 ${
                                star <= reviewRating
                                  ? "fill-amber text-amber"
                                  : "text-slate-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder={
                        lang === "FR"
                          ? "Partagez votre retour d'expérience sur la pédagogie, les projets et les sessions Live..."
                          : "Share your experience with the lessons, resources, and live sessions..."
                      }
                      className="w-full rounded-xl border border-border-soft bg-white p-3.5 text-sm text-navy focus:border-electric focus:outline-none"
                    />
                    {reviewError && (
                      <p className="text-xs font-semibold text-rose-600">
                        {reviewError}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2 text-xs font-bold text-white hover:bg-electric-hover transition cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>
                          {lang === "FR"
                            ? "Publier mon avis vérifié"
                            : "Publish Verified Review"}
                        </span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rounded-xl bg-surface-secondary border border-border-soft p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
                    <span className="text-slate-secondary">
                      {lang === "FR"
                        ? "Seuls les élèves inscrits peuvent laisser une note vérifiée sur ce cours."
                        : "Only enrolled students can submit a verified review."}
                    </span>
                    <Link
                      href={`/checkout/${course.slug}`}
                      className="font-bold text-electric hover:underline"
                    >
                      {lang === "FR"
                        ? "S'inscrire maintenant →"
                        : "Enroll now →"}
                    </Link>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-slate-secondary py-2">
                      {lang === "FR"
                        ? "Aucun avis détaillé publié pour l'instant."
                        : "No written reviews yet."}
                    </p>
                  ) : (
                    reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-border-soft bg-surface-secondary/50 p-4 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="h-9 w-9 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">
                              {rev.authorInitials}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-navy">
                                  {rev.authorName}
                                </span>
                                {rev.verified && (
                                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                    {lang === "FR"
                                      ? "Achat vérifié"
                                      : "Verified"}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-secondary">
                                {rev.authorCountry} · {rev.createdAt}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <Star
                                key={idx}
                                className={`h-3.5 w-3.5 ${
                                  idx < rev.rating
                                    ? "fill-amber text-amber"
                                    : "text-slate-300"
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-sm text-navy leading-relaxed">
                          {rev.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT 4 COLUMNS — STICKY PURCHASE CARD */}
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <div className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-lg shadow-navy/6">
                <a href="#free-preview" className="block group">
                  <CourseThumbnail
                    course={course}
                    lang={lang}
                    showPlayOverlay
                    className="h-48"
                  />
                </a>

                <div className="p-6 space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-3xl font-extrabold ${
                          course.priceEur === 0
                            ? "text-emerald-600"
                            : "text-navy"
                        }`}
                      >
                        {formatCoursePrice(
                          course.priceEur,
                          course.priceUsd,
                          currency,
                          lang
                        )}
                      </span>
                      {course.originalPriceEur &&
                        course.originalPriceUsd &&
                        course.priceEur > 0 && (
                          <span className="text-sm text-slate-400 line-through">
                            {formatCoursePrice(
                              course.originalPriceEur,
                              course.originalPriceUsd,
                              currency,
                              lang
                            )}
                          </span>
                        )}
                    </div>

                    {course.isPopular && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-2.5 py-1 text-xs font-bold text-amber-hover">
                        <Sparkles className="h-3 w-3 text-amber" />
                        {lang === "FR" ? "Populaire" : "Bestseller"}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {enrolled ? (
                      <Link
                        href={`/student/courses/${course.slug}/learn`}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-4 text-base font-bold text-white shadow-sm hover:bg-emerald-700 transition"
                      >
                        <PlayCircle className="h-5 w-5" />
                        <span>
                          {lang === "FR"
                            ? "Continuer le cours"
                            : "Continue Learning"}
                        </span>
                      </Link>
                    ) : (
                      <Link
                        href={`/checkout/${course.slug}`}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-5 py-4 text-base font-bold text-white shadow-md shadow-electric/20 hover:bg-electric-hover transition"
                      >
                        <span>
                          {lang === "FR"
                            ? "S'inscrire au cours"
                            : "Enroll in Course"}
                        </span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(course.slug)}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition cursor-pointer ${
                        wishlisted
                          ? "border-rose-200 bg-rose-50 text-rose-700"
                          : "border-border-soft bg-white text-navy hover:border-electric"
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          wishlisted
                            ? "fill-rose-600 text-rose-600"
                            : "text-slate-secondary"
                        }`}
                      />
                      <span>
                        {wishlisted
                          ? lang === "FR"
                            ? "Dans vos favoris"
                            : "Saved in Wishlist"
                          : lang === "FR"
                          ? "Ajouter aux favoris"
                          : "Add to Wishlist"}
                      </span>
                    </button>
                  </div>

                  <p className="text-center text-xs text-slate-secondary">
                    {lang === "FR"
                      ? "Garantie satisfait ou remboursé 14 jours · Accès immédiat"
                      : "14-day money-back guarantee · Instant access"}
                  </p>

                  <div className="pt-4 border-t border-border-soft space-y-3 text-xs sm:text-sm text-navy">
                    <p className="font-bold text-xs uppercase tracking-wider text-slate-secondary">
                      {lang === "FR"
                        ? "Ce cours comprend :"
                        : "This course includes:"}
                    </p>
                    <div className="flex items-center gap-2.5">
                      <PlayCircle className="h-4 w-4 text-electric shrink-0" />
                      <span>
                        {course.totalDuration}{" "}
                        {lang === "FR"
                          ? "de contenu pédagogique HD"
                          : "of on-demand HD video"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-electric shrink-0" />
                      <span>
                        {Math.max(1, totalAttachments)}{" "}
                        {lang === "FR"
                          ? "supports PDF téléchargeables"
                          : "downloadable PDF resources"}
                      </span>
                    </div>
                    {(course.format === "live" ||
                      course.format === "hybrid") && (
                      <div className="flex items-center gap-2.5">
                        <Radio className="h-4 w-4 text-amber shrink-0" />
                        <span>
                          {lang === "FR"
                            ? "Accès direct aux sessions Live (Zoom / Meet)"
                            : "Live interactive sessions (Zoom / Meet)"}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2.5">
                      <Award className="h-4 w-4 text-electric shrink-0" />
                      <span>
                        {lang === "FR"
                          ? "Attestation officielle de fin de cours"
                          : "Official certificate of completion"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-electric shrink-0" />
                      <span>Stripe (CB, Apple Pay, Google Pay) & PayPal</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
