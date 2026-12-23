"use client";

import { Suspense, useState, ChangeEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Eye,
  FileUp,
  Heading2,
  Layers,
  Lightbulb,
  List,
  Plus,
  Radio,
  Save,
  Send,
  Sparkles,
  Trash2,
  Video,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";
import { RichLessonArticle } from "@/components/courses/RichLessonArticle";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";
import {
  Chapter,
  Course,
  CourseFormat,
  CourseLanguage,
  CourseLevel,
  CourseStatus,
  Lesson,
  LessonType,
} from "@/types";

const GRADIENT_PRESETS = [
  {
    label: "Marine & Bleu Électrique",
    value: "from-[#08163A] via-[#0D2B6B] to-[#0057FF]",
  },
  {
    label: "Bleu Royal & Indigo",
    value: "from-[#0057FF] via-[#1D4ED8] to-[#08163A]",
  },
  {
    label: "Marine & Or Live",
    value: "from-[#08163A] via-[#0F2963] to-[#F59E0B]",
  },
];

function CourseBuilderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { usersByRole, courses, categories: CATEGORIES, createOrUpdateCourse, showToast, lang } =
    useApp();

  const teacher = usersByRole.teacher;

  const editSlug = searchParams.get("edit");
  const existingCourse = editSlug
    ? courses.find((c) => c.slug === editSlug)
    : undefined;

  const [title, setTitle] = useState(existingCourse?.title || "");
  const [subtitle, setSubtitle] = useState(existingCourse?.subtitle || "");
  const [description, setDescription] = useState(
    existingCourse?.description || ""
  );
  const [category, setCategory] = useState(
    existingCourse?.category || CATEGORIES[0].id
  );
  const [level, setLevel] = useState<CourseLevel>(
    existingCourse?.level || "Intermédiaire"
  );
  const [language, setLanguage] = useState<CourseLanguage>(
    existingCourse?.language || "Français"
  );
  const [format, setFormat] = useState<CourseFormat>(
    existingCourse?.format || "hybrid"
  );
  const [isFree, setIsFree] = useState(existingCourse?.priceEur === 0);
  const [priceEur, setPriceEur] = useState(
    existingCourse ? String(existingCourse.priceEur) : "79"
  );
  const [priceUsd, setPriceUsd] = useState(
    existingCourse ? String(existingCourse.priceUsd) : "89"
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    existingCourse?.thumbnail || ""
  );
  const [thumbnailGradient, setThumbnailGradient] = useState(
    existingCourse?.thumbnailGradient || GRADIENT_PRESETS[0].value
  );

  const [chapterIdToDelete, setChapterIdToDelete] = useState<string | null>(
    null
  );
  const [previewModeByLesson, setPreviewModeByLesson] = useState<
    Record<string, boolean>
  >({});

  const [chapters, setChapters] = useState<Chapter[]>(
    existingCourse?.chapters || [
      {
        id: `ch-${Date.now()}`,
        title: "Chapitre 1 — Introduction & Fondamentaux",
        lessons: [
          {
            id: `les-${Date.now()}-1`,
            title: "Présentation du programme & cas pratique",
            description: "Vue d'ensemble des objectifs et outils utilisés.",
            writtenContent: `## Objectifs de cette première leçon
Accompagnez votre vidéo, support PDF ou session Live d'explications détaillées pas à pas, exactement comme sur OpenClassrooms :
- Présentez le **contexte métier** et les concepts clés abordés dans la vidéo.
- Détaillez les formules, exemples concrets ou extraits de code.

[!RETENIR]
Résumez ici les 2 ou 3 idées essentielles que l'élève doit maîtriser avant de passer à la leçon suivante.`,
            duration: "15 min",
            type: "video",
            videoUrl:
              "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            isFreePreview: true,
            attachments: [],
            comments: [],
          },
        ],
      },
    ]
  );

  const existingLive = existingCourse?.liveSessions[0];
  const [enableLive, setEnableLive] = useState(
    Boolean(existingLive) || format !== "video"
  );
  const [liveTitle, setLiveTitle] = useState(
    existingLive?.title || "Session Q&A & Atelier Pratique en Direct"
  );
  const [liveDate, setLiveDate] = useState(
    existingLive?.scheduledAt.slice(0, 10) || "2026-12-05"
  );
  const [liveTime, setLiveTime] = useState(
    existingLive?.scheduledAt.slice(11, 16) || "18:00"
  );
  const [liveDuration, setLiveDuration] = useState(
    String(existingLive?.durationMinutes || 90)
  );
  const [liveTimezone, setLiveTimezone] = useState(
    existingLive?.timezone || "Europe/Paris (UTC+1)"
  );
  const [livePlatform, setLivePlatform] = useState<"Zoom" | "Google Meet">(
    existingLive?.platform || "Zoom"
  );
  const [liveUrl, setLiveUrl] = useState(
    existingLive?.meetingUrl || "https://zoom.us/j/95012349876"
  );

  const handleThumbnailUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setThumbnailUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addChapter = () => {
    setChapters((prev) => [
      ...prev,
      {
        id: `ch-${Date.now()}`,
        title: `Chapitre ${prev.length + 1} — Nouveau module`,
        lessons: [],
      },
    ]);
  };

  const confirmRemoveChapter = () => {
    if (!chapterIdToDelete || chapters.length <= 1) return;
    setChapters((prev) => prev.filter((c) => c.id !== chapterIdToDelete));
    setChapterIdToDelete(null);
  };

  const updateChapterTitle = (chapterId: string, newTitle: string) => {
    setChapters((prev) =>
      prev.map((c) => (c.id === chapterId ? { ...c, title: newTitle } : c))
    );
  };

  const addLesson = (chapterId: string) => {
    const newLesson: Lesson = {
      id: `les-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: "Nouvelle leçon",
      description: "Description pédagogique de la leçon.",
      writtenContent: `## Explications détaillées de la leçon
Rédigez ici le cours écrit complet accompagnant votre vidéo, votre support PDF ou votre session Live.`,
      duration: "20 min",
      type: "video",
      videoUrl:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      isFreePreview: false,
      attachments: [],
      comments: [],
    };
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId
          ? { ...ch, lessons: [...ch.lessons, newLesson] }
          : ch
      )
    );
  };

  const updateLesson = (
    chapterId: string,
    lessonId: string,
    patch: Partial<Lesson>
  ) => {
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId
          ? {
              ...ch,
              lessons: ch.lessons.map((l) =>
                l.id === lessonId ? { ...l, ...patch } : l
              ),
            }
          : ch
      )
    );
  };

  const removeLesson = (chapterId: string, lessonId: string) => {
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId
          ? { ...ch, lessons: ch.lessons.filter((l) => l.id !== lessonId) }
          : ch
      )
    );
  };

  const handlePdfUpload = (
    chapterId: string,
    lessonId: string,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(120, Math.round(file.size / 1024));
    const formattedSize =
      sizeKb > 1024
        ? `${(sizeKb / 1024).toFixed(1)} MB`
        : `${sizeKb} KB`;

    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === chapterId
          ? {
              ...ch,
              lessons: ch.lessons.map((l) =>
                l.id === lessonId
                  ? {
                      ...l,
                      attachments: [
                        ...l.attachments,
                        {
                          id: `att-${Date.now()}`,
                          title: file.name.replace(/\.pdf$/i, ""),
                          fileName: file.name,
                          fileSize: formattedSize,
                          url: "/resources/guide-cours.pdf",
                        },
                      ],
                    }
                  : l
              ),
            }
          : ch
      )
    );
  };

  const saveCourse = (targetStatus: CourseStatus) => {
    if (!title.trim() || title.trim().length < 5) {
      showToast(
        lang === "FR"
          ? "Veuillez saisir un titre de cours d'au moins 5 caractères."
          : "Please enter a course title of at least 5 characters.",
        "error"
      );
      return;
    }

    const finalTitle = title.trim();
    const slug =
      existingCourse?.slug ||
      finalTitle
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        `-${Math.floor(100 + Math.random() * 900)}`;

    const courseId = existingCourse?.id || `crs-${Date.now()}`;

    const liveSessionsList =
      enableLive && liveTitle.trim()
        ? [
            {
              id: existingLive?.id || `live-${Date.now()}`,
              courseId,
              courseSlug: slug,
              courseTitle: finalTitle,
              title: liveTitle.trim(),
              instructorName: teacher.name,
              scheduledAt: `${liveDate}T${liveTime}:00+01:00`,
              durationMinutes: Number(liveDuration) || 60,
              timezone: liveTimezone,
              platform: livePlatform,
              meetingUrl: liveUrl.trim() || "https://zoom.us",
              attendeesCount: existingLive?.attendeesCount || 1,
            },
          ]
        : [];

    const newCourse: Course = {
      id: courseId,
      slug,
      title: finalTitle,
      subtitle:
        subtitle.trim() ||
        "Formation complète avec vidéos HD, supports PDF et accompagnement.",
      description:
        description.trim() ||
        "Programme conçu pour une montée en compétence opérationnelle immédiate.",
      category,
      level,
      language,
      format,
      priceEur: isFree ? 0 : Math.max(0, Number(priceEur) || 0),
      priceUsd: isFree ? 0 : Math.max(0, Number(priceUsd) || 0),
      thumbnail: thumbnailUrl,
      thumbnailGradient,
      rating: existingCourse?.rating || 0,
      reviewsCount: existingCourse?.reviewsCount || 0,
      studentsCount: existingCourse?.studentsCount || 0,
      totalDuration: `${Math.max(1, chapters.length * 3)}h 30m`,
      updatedAt: "Novembre 2026",
      status: targetStatus,
      instructor: teacher,
      learningObjectives: existingCourse?.learningObjectives || [
        "Maîtriser les fondamentaux théoriques et pratiques du domaine",
        "Mettre en application sur des projets réels internationaux",
      ],
      requirements: existingCourse?.requirements || [
        "Motivation et ordinateur connecté à Internet",
      ],
      chapters,
      liveSessions: liveSessionsList,
      reviews: existingCourse?.reviews || [],
    };

    createOrUpdateCourse(newCourse);
    showToast(
      targetStatus === "pending"
        ? lang === "FR"
          ? "Cours soumis ! Il est immédiatement visible dans « Cours à valider » côté Admin."
          : "Course submitted! It is now visible in Admin Moderation."
        : lang === "FR"
        ? "Cours enregistré en brouillon."
        : "Course saved as draft."
    );
    router.push("/teacher/courses");
  };

  const [uploadingLessonId, setUploadingLessonId] = useState<string | null>(null);

  const handleBunnyDirectUpload = async (
    chapterId: string,
    lessonId: string,
    lessonTitle: string,
    file: File
  ) => {
    setUploadingLessonId(lessonId);
    try {
      const init = await apiService.initBunnyVideoUpload(
        lessonTitle || file.name
      );
      const createRes = await fetch(init.tusEndpoint, {
        method: "POST",
        headers: {
          "Tus-Resumable": "1.0.0",
          "Upload-Length": String(file.size),
          AuthorizationSignature: init.authorizationSignature,
          AuthorizationExpire: String(init.expirationTime),
          VideoId: init.videoId,
          LibraryId: init.libraryId,
          "Upload-Metadata": `filename ${btoa(
            unescape(encodeURIComponent(file.name))
          )},filetype ${btoa(file.type || "video/mp4")}`,
        },
      });
      if (!createRes.ok) {
        throw new Error(`Bunny TUS init failed (${createRes.status})`);
      }
      const uploadUrl = createRes.headers.get("Location");
      if (!uploadUrl) {
        throw new Error("Bunny TUS Location header missing");
      }
      const patchRes = await fetch(uploadUrl, {
        method: "PATCH",
        headers: {
          "Tus-Resumable": "1.0.0",
          "Upload-Offset": "0",
          "Content-Type": "application/offset+octet-stream",
          AuthorizationSignature: init.authorizationSignature,
          AuthorizationExpire: String(init.expirationTime),
          VideoId: init.videoId,
          LibraryId: init.libraryId,
        },
        body: file,
      });
      if (!patchRes.ok) {
        throw new Error(`Bunny TUS upload failed (${patchRes.status})`);
      }
      updateLesson(chapterId, lessonId, {
        bunnyVideoId: init.videoId,
        videoUrl: `https://iframe.mediadelivery.net/embed/${init.libraryId}/${init.videoId}`,
      });
      showToast(
        lang === "FR"
          ? `Vidéo envoyée vers Bunny Stream (ID: ${init.videoId.slice(0, 8)}...) !`
          : `Video uploaded to Bunny Stream (ID: ${init.videoId.slice(0, 8)}...)!`
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : lang === "FR"
          ? "Échec de l'upload vidéo Bunny Stream."
          : "Bunny Stream video upload failed.",
        "error"
      );
    } finally {
      setUploadingLessonId(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    saveCourse("pending");
  };

  const previewCourseObj: Course = {
    id: "preview",
    slug: "preview",
    title: title || "Titre de votre cours",
    subtitle: subtitle || "",
    description: "",
    category,
    level,
    language,
    format,
    priceEur: isFree ? 0 : Number(priceEur) || 0,
    priceUsd: isFree ? 0 : Number(priceUsd) || 0,
    thumbnail: thumbnailUrl,
    thumbnailGradient,
    rating: 5,
    reviewsCount: 0,
    studentsCount: 0,
    totalDuration: `${Math.max(1, chapters.length * 2)}h 00m`,
    updatedAt: "",
    status: "draft",
    instructor: teacher,
    learningObjectives: [],
    requirements: [],
    chapters,
    liveSessions: [],
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECTION 1 */}
        <section className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="border-b border-border-soft pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-electric">
              {lang === "FR" ? "Étape 1 / 3" : "Step 1 / 3"}
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-navy mt-0.5">
              {lang === "FR"
                ? "Informations générales & Tarification"
                : "General Information & Pricing"}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Titre du cours *" : "Course Title *"}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Architecture Cloud & Microservices avec Python et Kubernetes"
                  className="w-full rounded-xl border border-border-soft px-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "Sous-titre d'accroche *"
                    : "Short Subtitle *"}
                </label>
                <input
                  type="text"
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Une phrase claire résumant la transformation pédagogique promise aux élèves."
                  className="w-full rounded-xl border border-border-soft px-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "Description détaillée"
                    : "Detailed Description"}
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Détaillez le public cible, la méthodologie, les projets pratiques..."
                  className="w-full rounded-xl border border-border-soft p-4 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Catégorie" : "Category"}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "FR" ? c.nameFr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Niveau" : "Level"}
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value as CourseLevel)}
                    className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  >
                    <option value="Débutant">Débutant / Beginner</option>
                    <option value="Intermédiaire">
                      Intermédiaire / Intermediate
                    </option>
                    <option value="Avancé">Avancé / Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Langue du cours" : "Course Language"}
                  </label>
                  <select
                    value={language}
                    onChange={(e) =>
                      setLanguage(e.target.value as CourseLanguage)
                    }
                    className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  >
                    <option value="Français">Français</option>
                    <option value="English">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                    {lang === "FR" ? "Format pédagogique" : "Delivery Format"}
                  </label>
                  <select
                    value={format}
                    onChange={(e) => {
                      const nextFmt = e.target.value as CourseFormat;
                      setFormat(nextFmt);
                      if (nextFmt !== "video") setEnableLive(true);
                    }}
                    className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                  >
                    <option value="video">Préenregistré (Vidéo + PDF)</option>
                    <option value="live">En Direct (Sessions Live)</option>
                    <option value="hybrid">Hybride (Vidéo + Live)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-navy">
                    {lang === "FR"
                      ? "Tarification internationale (EUR / USD / GBP auto)"
                      : "International Pricing (EUR / USD / GBP auto)"}
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFree}
                      onChange={(e) => setIsFree(e.target.checked)}
                      className="h-4 w-4 accent-electric rounded"
                    />
                    <span>
                      {lang === "FR"
                        ? "Proposer ce cours gratuitement"
                        : "Offer this course for free"}
                    </span>
                  </label>
                </div>

                {!isFree && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-secondary mb-1">
                        EUR (€) — GBP (£) calculé auto
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={priceEur}
                        onChange={(e) => setPriceEur(e.target.value)}
                        className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-bold text-navy focus:border-electric focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-secondary mb-1">
                        USD ($)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={priceUsd}
                        onChange={(e) => setPriceUsd(e.target.value)}
                        className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-bold text-navy focus:border-electric focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                {lang === "FR" ? "Miniature du cours" : "Course Thumbnail"}
              </label>
              <div className="rounded-xl overflow-hidden border border-border-soft">
                <CourseThumbnail
                  course={previewCourseObj}
                  lang={lang}
                  className="h-44"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-secondary">
                  {lang === "FR" ? "Thème visuel :" : "Visual theme:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {GRADIENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => {
                        setThumbnailUrl("");
                        setThumbnailGradient(preset.value);
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        thumbnailGradient === preset.value && !thumbnailUrl
                          ? "border-electric bg-electric-soft text-electric"
                          : "border-border-soft text-slate-secondary hover:text-navy"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-border-soft bg-surface-secondary px-4 py-3 text-xs font-bold text-navy hover:border-electric cursor-pointer transition">
                  <FileUp className="h-4 w-4 text-electric" />
                  <span>
                    {lang === "FR"
                      ? "Importer une image personnalisée"
                      : "Upload custom image"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: CURRICULUM BUILDER */}
        <section className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-soft pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-electric">
                {lang === "FR" ? "Étape 2 / 3" : "Step 2 / 3"}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-navy mt-0.5 flex items-center gap-2">
                <Layers className="h-5 w-5 text-electric" />
                <span>
                  {lang === "FR"
                    ? "Constructeur de programme (Chapitres & Leçons)"
                    : "Curriculum Builder (Chapters & Lessons)"}
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={addChapter}
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-light transition cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>
                {lang === "FR" ? "Ajouter un chapitre" : "Add Chapter"}
              </span>
            </button>
          </div>

          <div className="space-y-6">
            {chapters.map((chapter, chIdx) => (
              <div
                key={chapter.id}
                className="rounded-xl border border-border-soft bg-surface-secondary/50 p-4 sm:p-5 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-navy px-2.5 py-1 text-xs font-bold text-white shrink-0">
                    #{chIdx + 1}
                  </span>
                  <input
                    type="text"
                    value={chapter.title}
                    onChange={(e) =>
                      updateChapterTitle(chapter.id, e.target.value)
                    }
                    className="flex-1 rounded-xl border border-border-soft bg-white px-3.5 py-2 text-sm font-bold text-navy focus:border-electric focus:outline-none"
                  />
                  {chapters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setChapterIdToDelete(chapter.id)}
                      className="rounded-lg p-2 text-slate-secondary hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Supprimer ce chapitre"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="space-y-3 pl-0 sm:pl-4">
                  {chapter.lessons.map((lesson, lIdx) => (
                    <div
                      key={lesson.id}
                      className="rounded-xl border border-border-soft bg-white p-4 space-y-3.5 shadow-2xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-electric inline-flex items-center gap-1.5">
                          <Video className="h-3.5 w-3.5" />
                          {lang === "FR" ? "Leçon" : "Lesson"} {chIdx + 1}.
                          {lIdx + 1}
                        </span>

                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy cursor-pointer">
                            <input
                              type="checkbox"
                              checked={lesson.isFreePreview}
                              onChange={(e) =>
                                updateLesson(chapter.id, lesson.id, {
                                  isFreePreview: e.target.checked,
                                })
                              }
                              className="h-4 w-4 accent-electric rounded"
                            />
                            <span>
                              {lang === "FR"
                                ? "Aperçu gratuit"
                                : "Free preview"}
                            </span>
                          </label>

                          <button
                            type="button"
                            onClick={() => removeLesson(chapter.id, lesson.id)}
                            className="text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                            title="Supprimer la leçon"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-6">
                          <label className="block text-[11px] font-semibold text-slate-secondary mb-1">
                            {lang === "FR"
                              ? "Titre de la leçon"
                              : "Lesson Title"}
                          </label>
                          <input
                            type="text"
                            value={lesson.title}
                            onChange={(e) =>
                              updateLesson(chapter.id, lesson.id, {
                                title: e.target.value,
                              })
                            }
                            className="w-full rounded-lg border border-border-soft px-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-secondary mb-1">
                            Type
                          </label>
                          <select
                            value={lesson.type}
                            onChange={(e) =>
                              updateLesson(chapter.id, lesson.id, {
                                type: e.target.value as LessonType,
                              })
                            }
                            className="w-full rounded-lg border border-border-soft bg-white px-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                          >
                            <option value="video">Vidéo</option>
                            <option value="pdf">Support PDF</option>
                            <option value="live">Session Live</option>
                            <option value="quiz">
                              Quiz interactif autocorrigé
                            </option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-semibold text-slate-secondary mb-1">
                            {lang === "FR" ? "Durée" : "Duration"}
                          </label>
                          <input
                            type="text"
                            value={lesson.duration}
                            onChange={(e) =>
                              updateLesson(chapter.id, lesson.id, {
                                duration: e.target.value,
                              })
                            }
                            placeholder="18 min"
                            className="w-full rounded-lg border border-border-soft px-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                          />
                        </div>
                      </div>

                      {lesson.type === "quiz" && (
                        <div className="rounded-xl border border-amber/40 bg-amber-soft/45 p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-navy">
                              {lang === "FR"
                                ? `Questions du Quiz (${
                                    lesson.quizQuestions?.length || 0
                                  })`
                                : `Quiz Questions (${
                                    lesson.quizQuestions?.length || 0
                                  })`}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateLesson(chapter.id, lesson.id, {
                                  passingScorePercent: 70,
                                  quizQuestions: [
                                    {
                                      id: `qz-${Date.now()}-1`,
                                      question: `Quel est le concept fondamental abordé dans « ${chapter.title} » ?`,
                                      options: [
                                        "Structurer proprement l'architecture et valider chaque étape",
                                        "Ignorer la gestion des erreurs en production",
                                        "Coupler directement la base de données au navigateur",
                                        "Désactiver les contrôles de sécurité",
                                      ],
                                      correctIndex: 0,
                                      explanation:
                                        "Une architecture modulaire et validée garantit la fiabilité et la scalabilité du projet.",
                                    },
                                    {
                                      id: `qz-${Date.now()}-2`,
                                      question:
                                        "Quelle bonne pratique est recommandée avant la mise en production ?",
                                      options: [
                                        "Aucun test préalable",
                                        "Vérifier les types, les performances et les cas limites",
                                        "Supprimer la documentation",
                                        "Coder les clés secrètes en clair",
                                      ],
                                      correctIndex: 1,
                                      explanation:
                                        "La validation systématique des types et des cas limites évite les régressions critiques.",
                                    },
                                  ],
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-navy-light transition cursor-pointer"
                            >
                              <Sparkles className="h-3.5 w-3.5 text-amber" />
                              <span>
                                {lang === "FR"
                                  ? "✨ Générer les questions par IA"
                                  : "✨ Generate Quiz via AI"}
                              </span>
                            </button>
                          </div>

                          {(lesson.quizQuestions || []).map((q, qIdx) => (
                            <div
                              key={q.id}
                              className="rounded-lg border border-border-soft bg-white p-3 space-y-2 text-xs"
                            >
                              <input
                                type="text"
                                value={q.question}
                                onChange={(e) => {
                                  const updated = (
                                    lesson.quizQuestions || []
                                  ).map((item) =>
                                    item.id === q.id
                                      ? { ...item, question: e.target.value }
                                      : item
                                  );
                                  updateLesson(chapter.id, lesson.id, {
                                    quizQuestions: updated,
                                  });
                                }}
                                className="w-full font-bold text-navy border-b border-border-soft pb-1.5 focus:outline-none"
                                placeholder={`Question ${qIdx + 1}`}
                              />
                              <p className="text-[11px] text-emerald-700 font-semibold">
                                ✓ Bonne réponse : {q.options[q.correctIndex]}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {lesson.type === "video" && (
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-electric/40 bg-electric-soft/30 px-3.5 py-2.5">
                            <div className="text-xs">
                              <p className="font-bold text-navy">
                                {lang === "FR"
                                  ? "Upload vidéo direct sécurisé (Bunny Stream)"
                                  : "Direct Secure Video Upload (Bunny Stream)"}
                              </p>
                              <p className="text-[11px] text-slate-secondary">
                                {lesson.bunnyVideoId
                                  ? `Bunny Video ID : ${lesson.bunnyVideoId}`
                                  : lang === "FR"
                                  ? "MP4 / MOV / WebM — encodage adaptatif HD automatique"
                                  : "MP4 / MOV / WebM — automatic adaptive HD encoding"}
                              </p>
                            </div>
                            <label className="inline-flex items-center gap-1.5 rounded-lg bg-electric px-3 py-1.5 text-xs font-bold text-white hover:bg-electric-hover transition cursor-pointer">
                              <span>
                                {uploadingLessonId === lesson.id
                                  ? lang === "FR"
                                    ? "Envoi TUS..."
                                    : "Uploading..."
                                  : lang === "FR"
                                  ? "Choisir une vidéo"
                                  : "Upload video"}
                              </span>
                              <input
                                type="file"
                                accept="video/*"
                                disabled={uploadingLessonId === lesson.id}
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) {
                                    void handleBunnyDirectUpload(
                                      chapter.id,
                                      lesson.id,
                                      lesson.title,
                                      f
                                    );
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-secondary mb-1">
                              {lang === "FR"
                                ? "Ou URL de la vidéo (Bunny Embed / MP4 / YouTube)"
                                : "Or Video URL (Bunny Embed / MP4 / YouTube)"}
                            </label>
                            <input
                              type="url"
                              value={lesson.videoUrl || ""}
                              onChange={(e) =>
                                updateLesson(chapter.id, lesson.id, {
                                  videoUrl: e.target.value,
                                })
                              }
                              placeholder="https://iframe.mediadelivery.net/embed/..."
                              className="w-full rounded-lg border border-border-soft px-3 py-2 text-xs font-mono text-navy focus:border-electric focus:outline-none"
                            />
                          </div>
                        </div>
                      )}

                      {/* Short Summary */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-secondary mb-1">
                          {lang === "FR"
                            ? "Résumé court (affiché sous le lecteur)"
                            : "Short Lesson Summary"}
                        </label>
                        <input
                          type="text"
                          value={lesson.description}
                          onChange={(e) =>
                            updateLesson(chapter.id, lesson.id, {
                              description: e.target.value,
                            })
                          }
                          placeholder={
                            lang === "FR"
                              ? "En une phrase : que va apprendre l'élève dans ce module ?"
                              : "One-line summary of this lesson..."
                          }
                          className="w-full rounded-lg border border-border-soft px-3 py-2 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                        />
                      </div>

                      {/* OpenClassrooms-style Detailed Written Course Editor */}
                      <div className="rounded-xl border border-border-soft bg-surface-secondary/60 p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-1.5 text-xs font-bold text-navy">
                            <BookOpen className="h-3.5 w-3.5 text-electric" />
                            <span>
                              {lang === "FR"
                                ? `Cours écrit détaillé accompagnant ${
                                    lesson.type === "live"
                                      ? "ce Live"
                                      : lesson.type === "pdf"
                                      ? "ce PDF"
                                      : "cette vidéo"
                                  } (style OpenClassrooms)`
                                : `Detailed Written Lesson Accompanying This ${lesson.type.toUpperCase()}`}
                            </span>
                          </label>

                          <button
                            type="button"
                            onClick={() =>
                              setPreviewModeByLesson((prev) => ({
                                ...prev,
                                [lesson.id]: !prev[lesson.id],
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-border-soft bg-white px-2.5 py-1 text-[11px] font-bold text-electric hover:border-electric transition cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>
                              {previewModeByLesson[lesson.id]
                                ? lang === "FR"
                                  ? "Revenir à l'éditeur"
                                  : "Back to Editor"
                                : lang === "FR"
                                ? "Aperçu rendu élève"
                                : "Student Preview"}
                            </span>
                          </button>
                        </div>

                        {!previewModeByLesson[lesson.id] ? (
                          <>
                            {/* Formatting Helper Toolbar */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              {[
                                {
                                  label:
                                    lang === "FR" ? "+ Titre" : "+ Heading",
                                  icon: Heading2,
                                  snippet: "\n\n## Nouveau titre de section\n Expliquez votre concept en détail ici...",
                                },
                                {
                                  label: lang === "FR" ? "+ Liste" : "+ List",
                                  icon: List,
                                  snippet:
                                    "\n- **Premier point clé :** explication claire\n- **Deuxième point clé :** illustration concrète",
                                },
                                {
                                  label:
                                    lang === "FR"
                                      ? "+ Exemple / Code"
                                      : "+ Code / Example",
                                  icon: Code2,
                                  snippet:
                                    "\n```typescript\n// Exemple concret commenté\nconst resultat = true;\n```",
                                },
                                {
                                  label:
                                    lang === "FR"
                                      ? "+ À retenir"
                                      : "+ Takeaway",
                                  icon: Sparkles,
                                  snippet:
                                    "\n[!RETENIR]\nRésumez ici l'essentiel à retenir de cette leçon.",
                                },
                                {
                                  label:
                                    lang === "FR"
                                      ? "+ Astuce prof"
                                      : "+ Pro Tip",
                                  icon: Lightbulb,
                                  snippet:
                                    "\n[!ASTUCE]\nPartagez ici un conseil pratique ou un piège fréquent à éviter.",
                                },
                              ].map((btn) => {
                                const BtnIcon = btn.icon;
                                return (
                                  <button
                                    key={btn.label}
                                    type="button"
                                    onClick={() =>
                                      updateLesson(chapter.id, lesson.id, {
                                        writtenContent: `${
                                          lesson.writtenContent || ""
                                        }${btn.snippet}`.trimStart(),
                                      })
                                    }
                                    className="inline-flex items-center gap-1 rounded-md border border-border-soft bg-white px-2 py-1 text-[11px] font-semibold text-navy hover:border-electric hover:text-electric transition cursor-pointer"
                                  >
                                    <BtnIcon className="h-3 w-3 text-electric" />
                                    <span>{btn.label}</span>
                                  </button>
                                );
                              })}
                            </div>

                            <textarea
                              rows={6}
                              value={lesson.writtenContent || ""}
                              onChange={(e) =>
                                updateLesson(chapter.id, lesson.id, {
                                  writtenContent: e.target.value,
                                })
                              }
                              placeholder={
                                lang === "FR"
                                  ? "Rédigez vos explications détaillées, définitions, exemples chiffrés ou consignes de préparation au Live... (Supporte ## Titres, **gras**, - listes, ```code```, [!RETENIR] et [!ASTUCE])"
                                  : "Write detailed explanations, definitions, code snippets, or live session guidelines..."
                              }
                              className="w-full rounded-xl border border-border-soft bg-white p-3.5 text-xs sm:text-sm text-navy leading-relaxed focus:border-electric focus:outline-none"
                            />
                          </>
                        ) : (
                          <div className="rounded-xl border border-border-soft bg-white p-5">
                            {lesson.writtenContent?.trim() ? (
                              <RichLessonArticle
                                content={lesson.writtenContent}
                                lang={lang}
                              />
                            ) : (
                              <p className="text-xs text-slate-secondary italic">
                                {lang === "FR"
                                  ? "Aucun texte explicatif rédigé pour l'instant."
                                  : "No written explanation added yet."}
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {lesson.attachments.map((att) => (
                            <span
                              key={att.id}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-electric-soft px-2.5 py-1 text-xs font-semibold text-electric"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {att.fileName} ({att.fileSize})
                            </span>
                          ))}
                        </div>

                        <label className="inline-flex items-center gap-1.5 rounded-lg border border-border-soft bg-surface-secondary px-3 py-1.5 text-xs font-semibold text-navy hover:border-electric cursor-pointer transition">
                          <FileUp className="h-3.5 w-3.5 text-electric" />
                          <span>
                            {lang === "FR"
                              ? "Joindre un fichier PDF"
                              : "Attach PDF File"}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            onChange={(e) =>
                              handlePdfUpload(chapter.id, lesson.id, e)
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => addLesson(chapter.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-electric/50 bg-white px-4 py-2 text-xs font-bold text-electric hover:bg-electric-soft transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>
                      {lang === "FR"
                        ? "Ajouter une leçon à ce chapitre"
                        : "Add Lesson to Chapter"}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 3: SCHEDULE LIVE SESSION */}
        <section className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-soft pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-hover">
                {lang === "FR" ? "Étape 3 / 3" : "Step 3 / 3"}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-navy mt-0.5 flex items-center gap-2">
                <Radio className="h-5 w-5 text-amber" />
                <span>
                  {lang === "FR"
                    ? "Programmer une session Live (Zoom / Google Meet)"
                    : "Schedule a Live Session (Zoom / Google Meet)"}
                </span>
              </h2>
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-bold text-navy cursor-pointer">
              <input
                type="checkbox"
                checked={enableLive}
                onChange={(e) => setEnableLive(e.target.checked)}
                className="h-4 w-4 accent-electric rounded"
              />
              <span>
                {lang === "FR"
                  ? "Activer une session en direct"
                  : "Enable Live Session"}
              </span>
            </label>
          </div>

          {enableLive && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "Sujet de la session Live"
                    : "Live Session Topic"}
                </label>
                <input
                  type="text"
                  value={liveTitle}
                  onChange={(e) => setLiveTitle(e.target.value)}
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={liveDate}
                  onChange={(e) => setLiveDate(e.target.value)}
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Heure de début" : "Start Time"}
                </label>
                <input
                  type="time"
                  value={liveTime}
                  onChange={(e) => setLiveTime(e.target.value)}
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Fuseau horaire" : "Timezone"}
                </label>
                <select
                  value={liveTimezone}
                  onChange={(e) => setLiveTimezone(e.target.value)}
                  className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                >
                  <option>Europe/Paris (UTC+1)</option>
                  <option>Europe/London (UTC+0)</option>
                  <option>America/New_York (UTC-5)</option>
                  <option>America/Toronto (UTC-5)</option>
                  <option>Africa/Dakar (UTC+0)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Plateforme visio" : "Meeting Platform"}
                </label>
                <select
                  value={livePlatform}
                  onChange={(e) =>
                    setLivePlatform(e.target.value as "Zoom" | "Google Meet")
                  }
                  className="w-full rounded-xl border border-border-soft bg-white px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                >
                  <option value="Zoom">Zoom</option>
                  <option value="Google Meet">Google Meet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR" ? "Durée (minutes)" : "Duration (minutes)"}
                </label>
                <input
                  type="number"
                  min={15}
                  value={liveDuration}
                  onChange={(e) => setLiveDuration(e.target.value)}
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                  {lang === "FR"
                    ? "Lien Zoom / Google Meet"
                    : "Zoom / Google Meet URL"}
                </label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://zoom.us/j/..."
                  className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-sm font-mono text-navy focus:border-electric focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>

        {/* SUBMIT BAR */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => saveCourse("draft")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-6 py-3.5 text-sm font-bold text-navy hover:border-navy transition cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>
              {lang === "FR" ? "Enregistrer en brouillon" : "Save as Draft"}
            </span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-electric/20 hover:bg-electric-hover transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>
              {lang === "FR"
                ? "Soumettre pour validation"
                : "Submit for Review"}
            </span>
          </button>
        </div>
      </form>

      <ConfirmModal
        open={Boolean(chapterIdToDelete)}
        title={
          lang === "FR"
            ? "Supprimer ce chapitre ?"
            : "Delete this chapter?"
        }
        description={
          lang === "FR"
            ? "Toutes les leçons rattachées à ce chapitre seront également supprimées."
            : "All lessons inside this chapter will also be removed."
        }
        confirmLabel={lang === "FR" ? "Supprimer" : "Delete"}
        cancelLabel={lang === "FR" ? "Annuler" : "Cancel"}
        onConfirm={confirmRemoveChapter}
        onClose={() => setChapterIdToDelete(null)}
      />
    </>
  );
}

export default function TeacherNewCoursePage() {
  const { lang } = useApp();

  return (
    <DashboardShell
      space="teacher"
      title={
        lang === "FR"
          ? "Studio de création & d'édition de cours"
          : "Course Creation & Curriculum Studio"
      }
      subtitle={
        lang === "FR"
          ? "Structurez votre programme vidéo, joignez vos supports PDF et planifiez vos sessions Live."
          : "Structure your video modules, attach PDF workbooks, and schedule interactive live sessions."
      }
    >
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-slate-secondary">
            Loading editor...
          </div>
        }
      >
        <CourseBuilderContent />
      </Suspense>
    </DashboardShell>
  );
}
