"use client";

import { useState, useRef, FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Flame,
  HelpCircle,
  ListVideo,
  Maximize2,
  MessageSquare,
  Minimize2,
  NotebookPen,
  PlayCircle,
  Radio,
  RotateCcw,
  RotateCw,
  Save,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { RichLessonArticle } from "@/components/courses/RichLessonArticle";
import { CertificateModal } from "@/components/student/CertificateModal";
import { AICoachPanel } from "@/components/student/AICoachPanel";
import { InteractiveQuizPlayer } from "@/components/student/InteractiveQuizPlayer";
import { useApp } from "@/context/AppContext";
import { formatLiveDate } from "@/lib/format";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
  formatVideoTimestamp,
} from "@/lib/calendar-invoice";
import { Lesson } from "@/types";

export default function CourseLearnPlayerPage() {
  const params = useParams<{ slug: string }>();
  const {
    courses,
    enrollments,
    lessonNotes,
    quizScores,
    studentXp,
    streakDays,
    liveSessions,
    getCourseProgress,
    toggleLessonComplete,
    submitQuizScore,
    addLessonComment,
    saveLessonNote,
    deleteLessonNote,
    lang,
  } = useApp();

  const videoRef = useRef<HTMLVideoElement | null>(null);

  const course = courses.find((c) => c.slug === params.slug);
  const allLessons: Lesson[] = course
    ? course.chapters.flatMap((ch) => ch.lessons)
    : [];

  const enrollment = enrollments.find((e) => e.courseSlug === params.slug);
  const initialLessonId =
    enrollment?.lastAccessedLessonId || allLessons[0]?.id || "";

  const [activeLessonId, setActiveLessonId] = useState<string>(initialLessonId);
  const [activeTab, setActiveTab] = useState<
    "article" | "ai" | "pdf" | "notes" | "live" | "comments"
  >("article");
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [capturedTimestamp, setCapturedTimestamp] = useState<
    number | undefined
  >(undefined);

  const [commentText, setCommentText] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);

  if (!course || allLessons.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface-secondary p-6 text-center">
        <BrandLogo size="md" />
        <h1 className="mt-6 text-xl font-bold text-navy">
          {lang === "FR"
            ? "Cours introuvable ou sans leçon"
            : "Course not found"}
        </h1>
        <Link
          href="/student/dashboard"
          className="mt-4 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white"
        >
          {lang === "FR" ? "Retour au tableau de bord" : "Back to Dashboard"}
        </Link>
      </div>
    );
  }

  const activeLesson =
    allLessons.find((l) => l.id === activeLessonId) || allLessons[0];
  const currentIndex = allLessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const progress = getCourseProgress(course.slug);
  const completedIds = enrollment?.completedLessonIds || [];
  const isCurrentCompleted = completedIds.includes(activeLesson.id);

  const courseAllAttachments = course.chapters.flatMap((ch) =>
    ch.lessons.flatMap((l) => l.attachments)
  );
  const displayedAttachments =
    activeLesson.attachments.length > 0
      ? activeLesson.attachments
      : courseAllAttachments;

  const courseNotes = lessonNotes.filter((n) => n.courseSlug === course.slug);

  const linkedLiveSession =
    liveSessions.find((s) => s.id === activeLesson.liveSessionId) ||
    course.liveSessions[0] ||
    liveSessions.find((s) => s.courseSlug === course.slug);

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleSkipSeconds = (delta: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(
        0,
        videoRef.current.currentTime + delta
      );
    }
  };

  const handleCaptureTimestampNote = () => {
    const sec = videoRef.current ? Math.floor(videoRef.current.currentTime) : 0;
    setCapturedTimestamp(sec);
    setActiveTab("notes");
  };

  const handleJumpToTimestamp = (lessonId: string, seconds?: number) => {
    setActiveLessonId(lessonId);
    if (seconds !== undefined) {
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = seconds;
          videoRef.current.play().catch(() => {});
        }
      }, 150);
    }
  };

  const handlePostComment = (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addLessonComment(course.slug, activeLesson.id, commentText.trim());
    setCommentText("");
  };

  const handleSaveNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteDraft.trim()) return;
    const sec =
      capturedTimestamp !== undefined
        ? capturedTimestamp
        : videoRef.current && videoRef.current.currentTime > 0
        ? Math.floor(videoRef.current.currentTime)
        : undefined;

    saveLessonNote(
      course.slug,
      activeLesson.id,
      activeLesson.title,
      noteDraft.trim(),
      sec
    );
    setNoteDraft("");
    setCapturedTimestamp(undefined);
  };

  const CurriculumList = ({ onSelect }: { onSelect?: () => void }) => (
    <div className="divide-y divide-border-soft">
      {course.chapters.map((chapter) => (
        <div key={chapter.id}>
          <div className="px-4 py-3 bg-surface-secondary/40 text-xs font-bold uppercase tracking-wide text-navy">
            {chapter.title}
          </div>
          <ul className="divide-y divide-border-soft/60">
            {chapter.lessons.map((lesson) => {
              const isDone = completedIds.includes(lesson.id);
              const isCurrent = lesson.id === activeLesson.id;
              const TypeIcon =
                lesson.type === "quiz"
                  ? HelpCircle
                  : lesson.type === "live"
                  ? Radio
                  : lesson.type === "pdf"
                  ? FileText
                  : PlayCircle;

              return (
                <li key={lesson.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLessonId(lesson.id);
                      onSelect?.();
                    }}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition cursor-pointer ${
                      isCurrent
                        ? "bg-electric-soft/70 border-l-4 border-electric"
                        : "hover:bg-surface-secondary/60"
                    }`}
                  >
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLessonComplete(course.slug, lesson.id);
                      }}
                      className="mt-0.5 shrink-0"
                      title={
                        lang === "FR"
                          ? "Basculer l'état terminé"
                          : "Toggle completed"
                      }
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-slate-300 hover:text-electric" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm leading-snug ${
                          isCurrent
                            ? "font-bold text-electric"
                            : "font-medium text-navy"
                        }`}
                      >
                        {lesson.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-secondary">
                        <TypeIcon
                          className={`h-3.5 w-3.5 ${
                            lesson.type === "live" || lesson.type === "quiz"
                              ? "text-amber"
                              : "text-slate-400"
                          }`}
                        />
                        <span>{lesson.duration}</span>
                        {lesson.type === "quiz" && (
                          <span className="rounded bg-amber-soft px-1.5 py-0.2 text-[10px] font-bold text-amber-hover">
                            QUIZ
                          </span>
                        )}
                        {lesson.attachments.length > 0 && (
                          <span className="rounded bg-white border border-border-soft px-1.5 py-0.2 text-[10px] font-semibold text-navy">
                            PDF
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary">
      {/* Top Learning Header */}
      <header className="sticky top-0 z-40 border-b border-border-soft bg-white px-4 sm:px-6 py-3 print:hidden">
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/student/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft px-3 py-2 text-xs font-semibold text-navy hover:bg-surface-secondary transition shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">
                {lang === "FR" ? "Mes cours" : "My Courses"}
              </span>
            </Link>
            <div className="hidden md:block">
              <BrandLogo size="sm" />
            </div>
            <span className="hidden md:block h-5 w-px bg-border-soft" />
            <h1 className="text-sm sm:text-base font-bold text-navy truncate max-w-[160px] sm:max-w-md lg:max-w-lg">
              {course.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Streak & XP Pill */}
            <div className="hidden xl:inline-flex items-center gap-2 rounded-xl bg-surface-secondary border border-border-soft px-3 py-1.5 text-xs font-bold text-navy">
              <Flame className="h-3.5 w-3.5 text-amber fill-amber" />
              <span>{streakDays}j</span>
              <span className="text-slate-300">·</span>
              <span className="text-electric">{studentXp} XP</span>
            </div>

            <button
              type="button"
              onClick={() => setMobileSyllabusOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-surface-secondary px-3 py-2 text-xs font-bold text-navy"
            >
              <ListVideo className="h-4 w-4 text-electric" />
              <span>{lang === "FR" ? "Sommaire" : "Lessons"}</span>
            </button>

            <div className="w-24 sm:w-36">
              <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                <span className="text-slate-secondary">
                  {progress.completed}/{progress.total}
                </span>
                <span className="text-electric">{progress.percent}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-secondary overflow-hidden border border-border-soft">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    progress.percent === 100 ? "bg-emerald-600" : "bg-electric"
                  }`}
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>

            {progress.percent === 100 && (
              <button
                type="button"
                onClick={() => setCertModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber px-3 py-2 text-xs font-extrabold text-navy shadow-xs hover:bg-amber-hover hover:text-white transition cursor-pointer"
              >
                <Award className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {lang === "FR" ? "Attestation" : "Certificate"}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Curriculum Slide-Over Drawer */}
      {mobileSyllabusOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end print:hidden">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setMobileSyllabusOpen(false)}
          />
          <div className="relative z-10 w-84 max-w-[90vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-border-soft flex items-center justify-between bg-surface-secondary">
              <div>
                <h2 className="text-sm font-bold text-navy">
                  {lang === "FR" ? "Sommaire du cours" : "Course Curriculum"}
                </h2>
                <p className="text-xs text-slate-secondary">
                  {progress.completed} / {progress.total} ({progress.percent}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileSyllabusOpen(false)}
                className="rounded-lg p-1.5 text-slate-secondary hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <CurriculumList onSelect={() => setMobileSyllabusOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Main Split Learning Workspace */}
      <div className="mx-auto w-full max-w-[1440px] flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 sm:p-6 pb-24 print:hidden">
        {/* LEFT COLUMN (8 cols or 12 cols in Cinema Mode) */}
        <div
          className={`${
            cinemaMode ? "lg:col-span-12" : "lg:col-span-8"
          } space-y-6`}
        >
          {/* Celebratory Certificate Banner */}
          {progress.percent === 100 && (
            <div className="rounded-2xl border border-amber/40 bg-gradient-to-r from-amber-soft via-white to-electric-soft p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber text-navy">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-navy">
                    {lang === "FR"
                      ? "Félicitations ! Vous avez terminé 100 % de ce cours."
                      : "Congratulations! You completed 100% of this course."}
                  </p>
                  <p className="text-xs text-slate-secondary">
                    {lang === "FR"
                      ? "Votre attestation officielle vérifiable (+ partage LinkedIn) est prête."
                      : "Your verifiable Proflink certificate (+ LinkedIn badge) is ready."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCertModalOpen(true)}
                className="shrink-0 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-light transition cursor-pointer"
              >
                {lang === "FR"
                  ? "Ouvrir & Partager sur LinkedIn 🎓"
                  : "Open & Add to LinkedIn 🎓"}
              </button>
            </div>
          )}

          {/* MAIN STAGE: QUIZ / LIVE / VIDEO / PDF */}
          <div className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-sm">
            {activeLesson.type === "quiz" ? (
              <InteractiveQuizPlayer
                key={activeLesson.id}
                lesson={activeLesson}
                bestScore={quizScores[activeLesson.id]}
                lang={lang}
                onCompleteQuiz={(score, passed) =>
                  submitQuizScore(course.slug, activeLesson.id, score, passed)
                }
              />
            ) : activeLesson.type === "live" && linkedLiveSession ? (
              <div className="bg-gradient-to-br from-navy via-[#0E2663] to-electric text-white p-6 sm:p-10 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy">
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    SESSION EN DIRECT · {linkedLiveSession.platform}
                  </span>
                  <span className="text-xs text-white/80">
                    {linkedLiveSession.durationMinutes} min
                  </span>
                </div>

                <div className="space-y-2 max-w-2xl">
                  <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    {linkedLiveSession.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/80">
                    {formatLiveDate(linkedLiveSession.scheduledAt, lang)} ·{" "}
                    {linkedLiveSession.timezone}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href={linkedLiveSession.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber px-5 py-3 text-xs sm:text-sm font-extrabold text-navy hover:bg-amber-hover hover:text-white transition"
                  >
                    <span>
                      {lang === "FR"
                        ? `Rejoindre sur ${linkedLiveSession.platform}`
                        : `Join on ${linkedLiveSession.platform}`}
                    </span>
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  <a
                    href={buildGoogleCalendarUrl({
                      title: linkedLiveSession.title,
                      description: course.title,
                      startIso: linkedLiveSession.scheduledAt,
                      durationMinutes: linkedLiveSession.durationMinutes,
                      locationUrl: linkedLiveSession.meetingUrl,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/20 px-4 py-3 text-xs font-bold text-white hover:bg-white/25 transition"
                  >
                    <CalendarPlus className="h-4 w-4 text-amber" />
                    <span>Google Calendar</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      downloadIcsFile({
                        title: linkedLiveSession.title,
                        description: course.title,
                        startIso: linkedLiveSession.scheduledAt,
                        durationMinutes: linkedLiveSession.durationMinutes,
                        locationUrl: linkedLiveSession.meetingUrl,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/20 px-4 py-3 text-xs font-bold text-white hover:bg-white/25 transition cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-amber" />
                    <span>.ics (Apple / Outlook)</span>
                  </button>
                </div>
              </div>
            ) : activeLesson.videoUrl ? (
              <div>
                <div className="aspect-video bg-navy">
                  {activeLesson.videoUrl.includes("iframe.mediadelivery.net") ||
                  activeLesson.videoUrl.includes("youtube.com/embed") ||
                  activeLesson.videoUrl.includes("player.vimeo.com") ? (
                    <iframe
                      key={activeLesson.id}
                      src={activeLesson.videoUrl}
                      title={activeLesson.title}
                      loading="lazy"
                      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <video
                      ref={videoRef}
                      key={activeLesson.id}
                      controls
                      className="h-full w-full object-cover"
                    >
                      <source src={activeLesson.videoUrl} type="video/mp4" />
                    </video>
                  )}
                </div>

                {/* Pro E-Learning Video Toolbar */}
                <div className="px-4 sm:px-6 py-2.5 bg-navy text-white border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSkipSeconds(-10)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20 transition cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>-10s</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSkipSeconds(10)}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20 transition cursor-pointer"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      <span>+10s</span>
                    </button>

                    <span className="mx-1 text-white/30">|</span>

                    {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => handleSpeedChange(rate)}
                        className={`rounded-md px-2 py-1 font-bold transition cursor-pointer ${
                          playbackRate === rate
                            ? "bg-electric text-white"
                            : "text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCaptureTimestampNote}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber px-3 py-1 font-extrabold text-navy hover:bg-amber-hover hover:text-white transition cursor-pointer"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {lang === "FR"
                          ? "+ Note horodatée"
                          : "+ Timestamp Note"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCinemaMode((prev) => !prev)}
                      className="hidden lg:inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20 transition cursor-pointer"
                      title="Mode Cinéma"
                    >
                      {cinemaMode ? (
                        <Minimize2 className="h-3.5 w-3.5" />
                      ) : (
                        <Maximize2 className="h-3.5 w-3.5" />
                      )}
                      <span>{cinemaMode ? "Standard" : "Cinéma"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gradient-to-r from-navy via-[#0E2663] to-electric text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/20 text-amber">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber">
                      {lang === "FR"
                        ? "Support PDF & Cours Écrit Détaillé"
                        : "PDF Module & Written Guide"}
                    </span>
                    <h2 className="text-lg sm:text-xl font-extrabold">
                      {activeLesson.title}
                    </h2>
                    <p className="text-xs text-slate-200 max-w-xl">
                      {lang === "FR"
                        ? "Étudiez le cours écrit complet ci-dessous et téléchargez le document PDF de référence."
                        : "Study the full written guide below and download the accompanying PDF."}
                    </p>
                  </div>
                </div>
                {displayedAttachments[0] && (
                  <a
                    href={displayedAttachments[0].url}
                    download={displayedAttachments[0].fileName}
                    className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber px-4 py-2.5 text-xs font-extrabold text-navy hover:bg-amber-hover hover:text-white transition"
                  >
                    <Download className="h-4 w-4" />
                    <span>
                      {lang === "FR" ? "Télécharger le PDF" : "Download PDF"}
                    </span>
                  </a>
                )}
              </div>
            )}

            {/* Lesson Action Bar */}
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border-soft">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-secondary">
                  <span>
                    {lang === "FR" ? "Leçon" : "Lesson"} {currentIndex + 1} /{" "}
                    {allLessons.length}
                  </span>
                  <span>·</span>
                  <span>{activeLesson.duration}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-navy">
                  {activeLesson.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-secondary">
                  {activeLesson.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  toggleLessonComplete(course.slug, activeLesson.id)
                }
                className={`shrink-0 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition cursor-pointer ${
                  isCurrentCompleted
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                    : "bg-electric text-white shadow-sm hover:bg-electric-hover"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {isCurrentCompleted
                    ? lang === "FR"
                      ? "Terminé ✓"
                      : "Completed ✓"
                    : lang === "FR"
                    ? "Marquer comme terminé (+25 XP)"
                    : "Mark Complete (+25 XP)"}
                </span>
              </button>
            </div>

            {/* Prev / Next */}
            <div className="px-5 sm:px-6 py-3 bg-surface-secondary border-t border-border-soft flex items-center justify-between text-xs font-semibold">
              <button
                type="button"
                disabled={!prevLesson}
                onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                className="inline-flex items-center gap-1.5 text-navy disabled:opacity-40 hover:text-electric transition cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>
                  {lang === "FR" ? "Leçon précédente" : "Previous Lesson"}
                </span>
              </button>

              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                className="inline-flex items-center gap-1.5 text-navy disabled:opacity-40 hover:text-electric transition cursor-pointer disabled:cursor-not-allowed"
              >
                <span>
                  {lang === "FR" ? "Leçon suivante" : "Next Lesson"}
                </span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 6 INTERACTIVE TABS: WRITTEN COURSE, AI COACH, PDF, NOTES, LIVE, COMMENTS */}
          <div className="rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
            <div className="flex overflow-x-auto border-b border-border-soft bg-surface-secondary/60 px-2 pt-2 gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("article")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "article"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>
                  {lang === "FR" ? "Cours écrit détaillé" : "Written Lesson"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("ai")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "ai"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <Sparkles className="h-4 w-4 text-amber" />
                <span>AI Coach</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "pdf"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? `Supports PDF (${displayedAttachments.length})`
                    : `PDFs (${displayedAttachments.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "notes"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <NotebookPen className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? `Mes notes (${courseNotes.length})`
                    : `Notes (${courseNotes.length})`}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("live")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "live"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <Radio className="h-4 w-4 text-amber" />
                <span>Live</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("comments")}
                className={`inline-flex items-center gap-2 rounded-t-xl px-4 py-3 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer ${
                  activeTab === "comments"
                    ? "border-electric bg-white text-electric"
                    : "border-transparent text-slate-secondary hover:text-navy"
                }`}
              >
                <MessageSquare className="h-4 w-4" />
                <span>
                  {lang === "FR"
                    ? `Questions (${activeLesson.comments.length})`
                    : `Q&A (${activeLesson.comments.length})`}
                </span>
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {/* TAB: WRITTEN LESSON */}
              {activeTab === "article" && (
                <div className="space-y-6">
                  <RichLessonArticle
                    content={
                      activeLesson.writtenContent ||
                      `## ${activeLesson.title}\n${activeLesson.description}`
                    }
                    lang={lang}
                  />

                  <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab("ai")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-electric-soft px-3.5 py-2 text-xs font-bold text-electric hover:bg-electric hover:text-white transition cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>
                        {lang === "FR"
                          ? "Demander un résumé ou un quiz à Proflink AI Coach"
                          : "Ask Proflink AI Coach to summarize or quiz you"}
                      </span>
                    </button>

                    {displayedAttachments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setActiveTab("pdf")}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-navy hover:text-electric cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5 text-electric" />
                        <span>
                          {lang === "FR"
                            ? `Supports PDF joints (${displayedAttachments.length}) →`
                            : `Attached PDFs (${displayedAttachments.length}) →`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: AI COACH */}
              {activeTab === "ai" && (
                <AICoachPanel
                  key={activeLesson.id}
                  courseTitle={course.title}
                  lesson={activeLesson}
                  lang={lang}
                />
              )}

              {/* TAB: PDF RESOURCES */}
              {activeTab === "pdf" && (
                <div className="space-y-3">
                  {displayedAttachments.length === 0 ? (
                    <p className="text-sm text-slate-secondary">
                      {lang === "FR"
                        ? "Aucun support PDF rattaché à ce module."
                        : "No PDF attachments for this module."}
                    </p>
                  ) : (
                    displayedAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border-soft bg-surface-secondary p-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-electric-soft text-electric">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-navy">
                              {att.title}
                            </p>
                            <p className="text-xs text-slate-secondary">
                              {att.fileName} · {att.fileSize}
                            </p>
                          </div>
                        </div>

                        <a
                          href={att.url}
                          download={att.fileName}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-4 py-2 text-xs font-bold text-navy hover:border-electric hover:text-electric transition"
                        >
                          <Download className="h-4 w-4 text-electric" />
                          <span>
                            {lang === "FR" ? "Télécharger PDF" : "Download PDF"}
                          </span>
                        </a>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB: TIMESTAMPED NOTES */}
              {activeTab === "notes" && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveNote} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-navy">
                        {lang === "FR"
                          ? `Ajouter une note — ${activeLesson.title}`
                          : `Add Note — ${activeLesson.title}`}
                      </label>
                      {capturedTimestamp !== undefined && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-soft border border-amber/35 px-2.5 py-0.5 text-xs font-mono font-bold text-amber-hover">
                          <Clock className="h-3 w-3" />[
                          {formatVideoTimestamp(capturedTimestamp)}]
                        </span>
                      )}
                    </div>
                    <textarea
                      rows={3}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={
                        lang === "FR"
                          ? "Saisissez votre note (l'instant exact de la vidéo [MM:SS] est enregistré automatiquement)..."
                          : "Write your takeaway (video timestamp [MM:SS] is automatically attached)..."
                      }
                      className="w-full rounded-xl border border-border-soft p-3.5 text-sm text-navy focus:border-electric focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!noteDraft.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs font-bold text-white hover:bg-electric-hover disabled:opacity-50 transition cursor-pointer"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>
                          {lang === "FR"
                            ? "Enregistrer la note (+10 XP)"
                            : "Save Note (+10 XP)"}
                        </span>
                      </button>
                    </div>
                  </form>

                  {courseNotes.length > 0 && (
                    <div className="pt-4 border-t border-border-soft space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                        {lang === "FR"
                          ? "Vos notes horodatées sur ce cours (cliquez sur [MM:SS] pour revoir le passage)"
                          : "Your timestamped notes (click [MM:SS] to seek video)"}
                      </h4>
                      {courseNotes.map((note) => (
                        <div
                          key={note.id}
                          className="rounded-xl border border-border-soft bg-surface-secondary/70 p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              {note.timestampSeconds !== undefined && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleJumpToTimestamp(
                                      note.lessonId,
                                      note.timestampSeconds
                                    )
                                  }
                                  className="rounded-md bg-electric px-2 py-0.5 font-mono text-xs font-bold text-white hover:bg-electric-hover cursor-pointer"
                                >
                                  [
                                  {formatVideoTimestamp(note.timestampSeconds)}]
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleJumpToTimestamp(note.lessonId)
                                }
                                className="text-xs font-bold text-electric hover:underline text-left cursor-pointer"
                              >
                                {note.lessonTitle}
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-slate-secondary">
                                {note.updatedAt}
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteLessonNote(note.id)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer"
                                title="Supprimer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-navy whitespace-pre-line leading-relaxed">
                            {note.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: LIVE SESSION WITH CALENDAR SYNC */}
              {activeTab === "live" && (
                <div>
                  {linkedLiveSession ? (
                    <div className="rounded-xl border border-amber/35 bg-amber-soft/40 p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy">
                          <Radio className="h-3.5 w-3.5" />
                          {linkedLiveSession.platform}
                        </span>
                        <span className="text-xs font-semibold text-slate-secondary">
                          {linkedLiveSession.attendeesCount}{" "}
                          {lang === "FR" ? "participants" : "attendees"}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-navy">
                          {linkedLiveSession.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-secondary mt-1 flex flex-wrap items-center gap-2">
                          <Calendar className="h-4 w-4 text-electric" />
                          <span>
                            {formatLiveDate(
                              linkedLiveSession.scheduledAt,
                              lang
                            )}
                          </span>
                          <span>· {linkedLiveSession.timezone}</span>
                          <span>· {linkedLiveSession.durationMinutes} min</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={linkedLiveSession.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs font-bold text-white hover:bg-electric-hover transition"
                        >
                          <span>
                            {lang === "FR"
                              ? `Ouvrir ${linkedLiveSession.platform}`
                              : `Launch ${linkedLiveSession.platform}`}
                          </span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <a
                          href={buildGoogleCalendarUrl({
                            title: linkedLiveSession.title,
                            description: course.title,
                            startIso: linkedLiveSession.scheduledAt,
                            durationMinutes: linkedLiveSession.durationMinutes,
                            locationUrl: linkedLiveSession.meetingUrl,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-xs font-bold text-navy hover:border-electric transition"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-electric" />
                          <span>Google Calendar</span>
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: linkedLiveSession.title,
                              description: course.title,
                              startIso: linkedLiveSession.scheduledAt,
                              durationMinutes:
                                linkedLiveSession.durationMinutes,
                              locationUrl: linkedLiveSession.meetingUrl,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-xs font-bold text-navy hover:border-electric transition cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 text-electric" />
                          <span>.ics (Apple / Outlook)</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-surface-secondary border border-border-soft p-5 text-sm text-slate-secondary">
                      {lang === "FR"
                        ? "Ce cours est dispensé à votre rythme. Vous pouvez aussi réserver un coaching 1-to-1 sur le profil public du professeur !"
                        : "This course is self-paced. You can also book a private 1-on-1 session on the instructor's profile!"}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: Q&A */}
              {activeTab === "comments" && (
                <div className="space-y-6">
                  <form onSubmit={handlePostComment} className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                      {lang === "FR"
                        ? "Poser une question sous cette leçon"
                        : "Ask a question on this lesson"}
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={
                        lang === "FR"
                          ? "Écrivez votre question à destination du professeur et des élèves..."
                          : "Write your question for the instructor and peers..."
                      }
                      className="w-full rounded-xl border border-border-soft p-3.5 text-sm text-navy focus:border-electric focus:outline-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-electric px-4 py-2.5 text-xs font-bold text-white hover:bg-electric-hover transition cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>
                          {lang === "FR"
                            ? "Publier (+10 XP)"
                            : "Post Comment (+10 XP)"}
                        </span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-4 pt-4 border-t border-border-soft">
                    {activeLesson.comments.length === 0 ? (
                      <p className="text-sm text-slate-secondary text-center py-4">
                        {lang === "FR"
                          ? "Soyez le premier à poser une question sous cette leçon !"
                          : "Be the first to start a discussion on this lesson!"}
                      </p>
                    ) : (
                      activeLesson.comments.map((cmt) => (
                        <div
                          key={cmt.id}
                          className="rounded-xl border border-border-soft bg-surface-secondary/60 p-4 flex items-start gap-3.5"
                        >
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                              cmt.authorRole === "teacher"
                                ? "bg-electric"
                                : "bg-navy"
                            }`}
                          >
                            {cmt.authorInitials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-navy">
                                {cmt.authorName}
                              </span>
                              {cmt.authorRole === "teacher" && (
                                <span className="rounded-md bg-electric-soft px-2 py-0.5 text-[10px] font-bold text-electric uppercase">
                                  Professeur
                                </span>
                              )}
                              <span className="text-xs text-slate-secondary">
                                · {cmt.createdAt}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm text-navy leading-relaxed">
                              {cmt.content}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DESKTOP RIGHT SIDEBAR CURRICULUM (hidden in Cinema Mode) */}
        {!cinemaMode && (
          <aside className="hidden lg:block lg:col-span-4">
            <div className="lg:sticky lg:top-20 rounded-2xl border border-border-soft bg-white overflow-hidden shadow-2xs">
              <div className="p-4 sm:p-5 border-b border-border-soft bg-surface-secondary/70">
                <h2 className="text-base font-bold text-navy">
                  {lang === "FR" ? "Sommaire du cours" : "Course Content"}
                </h2>
                <p className="text-xs text-slate-secondary mt-0.5">
                  {progress.completed} / {progress.total}{" "}
                  {lang === "FR" ? "leçons validées" : "lessons completed"} (
                  {progress.percent}%)
                </p>
              </div>

              <div className="max-h-[72vh] overflow-y-auto">
                <CurriculumList />
              </div>
            </div>
          </aside>
        )}
      </div>

      <CertificateModal
        open={certModalOpen}
        course={course}
        onClose={() => setCertModalOpen(false)}
      />
    </div>
  );
}
