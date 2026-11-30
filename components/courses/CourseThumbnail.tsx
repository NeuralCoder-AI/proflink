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

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${
        course.thumbnailGradient || "from-navy via-[#0F2356] to-electric"
      } ${className}`}
    >
      {course.thumbnail ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={course.thumbnail}
          alt={course.title}
          className="h-full w-full object-cover opacity-90"
        />
      ) : (
        <>
          {/* Subtle architectural dot-grid & decorative rings */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.6) 1px, transparent 0)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="absolute -right-8 -bottom-10 h-40 w-40 rounded-full bg-electric/30 blur-2xl" />
          <div className="absolute -left-6 -top-8 h-32 w-32 rounded-full bg-amber/20 blur-xl" />

          <div className="relative h-full w-full flex flex-col justify-between p-4 text-white">
            {/* Top badges */}
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-sm ${
                  isLiveOrHybrid
                    ? "bg-amber text-navy"
                    : "bg-white/15 text-white backdrop-blur-md border border-white/20"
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

            {/* Center visual emblem */}
            <div className="my-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/12 backdrop-blur-md border border-white/20 shadow-inner">
                  <Icon className="h-6 w-6 text-amber" />
                </div>
                <div className="text-xs text-white/85 font-medium">
                  <div className="uppercase tracking-wider text-[10px] text-white/65">
                    {course.language}
                  </div>
                  <div className="font-semibold text-white line-clamp-1">
                    {course.category}
                  </div>
                </div>
              </div>

              {showPlayOverlay && (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber text-navy shadow-lg shadow-black/25 transition-transform group-hover:scale-105">
                  <Play className="h-5 w-5 fill-navy ml-0.5" />
                </div>
              )}
            </div>

            {/* Bottom metadata strip */}
            <div className="flex items-center justify-between text-[11px] text-white/80 border-t border-white/15 pt-2">
              <span>{course.totalDuration}</span>
              <span>
                {course.chapters.reduce((acc, c) => acc + c.lessons.length, 0)}{" "}
                {lang === "FR" ? "leçons" : "lessons"}
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

