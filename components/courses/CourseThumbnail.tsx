import {
  Code2,
  Database,
  Globe2,
  Megaphone,
  Palette,
  Play,
  Radio,
  Sparkles,
  TrendingUp,
  Video,
} from "lucide-react";
import { Course, UILanguage } from "@/types";

const CATEGORY_ICON_MAP = {
  "Développement & IA": Code2,
  "Design & UI/UX": Palette,
  "Business & Finance": TrendingUp,
  "Langues & Communication": Globe2,
  "Data Science & Cloud": Database,
  "Marketing Digital": Megaphone,
} as const;

const CATEGORY_PHOTO_MAP: Record<string, string> = {
  "Développement & IA": "/images/courses/dev-fullstack.jpg",
  "Design & UI/UX": "/images/courses/design-systems.jpg",
  "Data Science & Cloud": "/images/courses/ai-rag.jpg",
  "Langues & Communication": "/images/courses/business-english.jpg",
  "Business & Finance": "/images/courses/finance-saas.jpg",
  "Marketing Digital": "/images/courses/business-english.jpg",
};

export function getCourseCoverImage(course: Course): string {
  if (course.thumbnail) return course.thumbnail;
  const slug = course.slug.toLowerCase();
  if (slug.includes("design") || slug.includes("figma")) {
    return "/images/courses/design-systems.jpg";
  }
  if (slug.includes("ia") || slug.includes("rag") || slug.includes("data")) {
    return "/images/courses/ai-rag.jpg";
  }
  if (slug.includes("english") || slug.includes("langue")) {
    return "/images/courses/business-english.jpg";
  }
  if (slug.includes("finance") || slug.includes("saas")) {
    return "/images/courses/finance-saas.jpg";
  }
  if (slug.includes("fullstack") || slug.includes("nextjs") || slug.includes("django")) {
    return "/images/courses/dev-fullstack.jpg";
  }
  return (
    CATEGORY_PHOTO_MAP[course.category] || "/images/courses/dev-fullstack.jpg"
  );
}

interface CourseThumbnailProps {
  course: Course;
  lang?: UILanguage;
  showPlayOverlay?: boolean;
  className?: string;
}

export function CourseThumbnail({
  course,
  lang = "FR",
  showPlayOverlay = false,
  className = "h-48",
}: CourseThumbnailProps) {
  const Icon =
    CATEGORY_ICON_MAP[course.category as keyof typeof CATEGORY_ICON_MAP] ||
    Code2;

  const isLiveOrHybrid =
    course.format === "live" || course.format === "hybrid";

  const coverSrc = getCourseCoverImage(course);

  return (
    <div
      className={`relative w-full overflow-hidden bg-navy ${className}`}
    >
      {/* Full-bleed editorial background photo with subtle hover zoom */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={coverSrc}
        alt={course.title}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />

      {/* Refined dark readability gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/40 to-navy/30" />

      <div className="relative h-full w-full flex flex-col justify-between p-4 text-white">
        {/* Top badges */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-sm ${
              isLiveOrHybrid
                ? "bg-amber text-navy"
                : "bg-navy/70 text-white backdrop-blur-md border border-white/20"
            }`}
          >
            {isLiveOrHybrid ? (
              <Radio className="h-3 w-3 animate-pulse" />
            ) : (
              <Video className="h-3 w-3" />
            )}
            {course.format === "live"
              ? "LIVE"
              : course.format === "hybrid"
              ? lang === "FR"
                ? "HYBRIDE · LIVE"
                : "HYBRID · LIVE"
              : lang === "FR"
              ? "PRÉENREGISTRÉ"
              : "VIDEO COURSE"}
          </span>

          {course.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber/95 px-2.5 py-1 text-[11px] font-bold text-navy shadow-sm">
              <Sparkles className="h-3 w-3" />
              {lang === "FR" ? "Populaire" : "Popular"}
            </span>
          )}
        </div>

        {/* Optional Center Play Button */}
        {showPlayOverlay && (
          <div className="my-auto flex justify-center">
            <div className="flex h-13 w-13 items-center justify-center rounded-full bg-amber text-navy shadow-xl shadow-black/35 ring-4 ring-white/20 transition-transform group-hover:scale-110">
              <Play className="h-5 w-5 fill-navy ml-0.5" />
            </div>
          </div>
        )}

        {/* Bottom metadata strip */}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-white/20 text-[11px] text-white/90 font-medium">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Icon className="h-3.5 w-3.5 text-amber shrink-0" />
            <span className="truncate">{course.category}</span>
          </span>
          <span className="shrink-0 text-white/85">
            {course.totalDuration} ·{" "}
            {course.chapters.reduce((acc, c) => acc + c.lessons.length, 0)}{" "}
            {lang === "FR" ? "leçons" : "lessons"}
          </span>
        </div>
      </div>
    </div>
  );
}
