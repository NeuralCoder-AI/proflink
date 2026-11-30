"use client";

import Link from "next/link";
import { Clock, Globe, Heart, Star, Users } from "lucide-react";
import { Course } from "@/types";
import { useApp } from "@/context/AppContext";
import { formatCoursePrice, getLevelLabel } from "@/lib/format";
import { CourseThumbnail } from "@/components/courses/CourseThumbnail";

interface CourseCardProps {
  course: Course;
}

export function CourseCard({ course }: CourseCardProps) {
  const { currency, lang, isWishlisted, toggleWishlist } = useApp();

  const wishlisted = isWishlisted(course.slug);

  const priceDisplay = formatCoursePrice(
    course.priceEur,
    course.priceUsd,
    currency,
    lang
  );
  const originalPriceDisplay =
    course.originalPriceEur && course.originalPriceUsd
      ? formatCoursePrice(
          course.originalPriceEur,
          course.originalPriceUsd,
          currency,
          lang
        )
      : null;

  return (
    <article className="group relative flex flex-col rounded-xl border border-border-soft bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-electric/40 transition-all duration-200">
      {/* Wishlist Heart Button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleWishlist(course.slug);
        }}
        aria-label={
          wishlisted
            ? lang === "FR"
              ? "Retirer des favoris"
              : "Remove from wishlist"
            : lang === "FR"
            ? "Ajouter aux favoris"
            : "Add to wishlist"
        }
        className={`absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md border transition cursor-pointer ${
          wishlisted
            ? "bg-white border-rose-200 text-rose-600 shadow-md"
            : "bg-navy/55 border-white/25 text-white hover:bg-white hover:text-rose-600"
        }`}
      >
        <Heart
          className={`h-4 w-4 transition-transform active:scale-125 ${
            wishlisted ? "fill-rose-600 text-rose-600" : ""
          }`}
        />
      </button>

      <Link href={`/courses/${course.slug}`} className="block">
        <CourseThumbnail course={course} lang={lang} showPlayOverlay={false} />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {/* Level + Language */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-secondary mb-2.5">
          <span className="inline-flex items-center rounded-md bg-surface-secondary border border-border-soft px-2 py-0.5 font-medium text-navy">
            {getLevelLabel(course.level, lang)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            {course.language}
          </span>
        </div>

        {/* Title & Subtitle */}
        <Link href={`/courses/${course.slug}`} className="block mb-4">
          <h3 className="text-base font-bold text-navy group-hover:text-electric transition-colors line-clamp-2 leading-snug mb-2">
            {course.title}
          </h3>
          <p className="text-xs text-slate-secondary line-clamp-2 leading-relaxed">
            {course.subtitle}
          </p>
        </Link>

        {/* Instructor -> Public Profile Link */}
        <Link
          href={`/teachers/${course.instructor.id}`}
          className="mt-auto flex items-center gap-2.5 pb-3.5 border-b border-border-soft group/inst"
        >
          {course.instructor.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.instructor.avatar}
              alt={course.instructor.name}
              className="h-8 w-8 shrink-0 rounded-full object-cover border border-border-soft"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-white text-xs font-bold group-hover/inst:bg-electric transition-colors">
              {course.instructor.initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-navy group-hover/inst:text-electric truncate transition-colors">
              {course.instructor.name}
            </p>
            <p className="text-[11px] text-slate-secondary truncate">
              {course.instructor.country}
            </p>
          </div>
        </Link>

        {/* Rating & Price */}
        <Link
          href={`/courses/${course.slug}`}
          className="pt-3.5 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-navy">
              <Star className="h-4 w-4 fill-amber text-amber" />
              {course.rating > 0
                ? course.rating.toFixed(1)
                : lang === "FR"
                ? "Nouveau"
                : "New"}
              {course.reviewsCount > 0 && (
                <span className="font-normal text-slate-secondary">
                  ({course.reviewsCount})
                </span>
              )}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-slate-secondary">
              <Users className="h-3.5 w-3.5" />
              {course.studentsCount.toLocaleString("fr-FR")}
            </span>
            <span className="inline-flex sm:hidden items-center gap-1 text-slate-secondary">
              <Clock className="h-3.5 w-3.5" />
              {course.totalDuration}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5">
            {originalPriceDisplay && course.priceEur > 0 && (
              <span className="text-xs text-slate-400 line-through">
                {originalPriceDisplay}
              </span>
            )}
            <span
              className={`text-base font-extrabold ${
                course.priceEur === 0 ? "text-emerald-600" : "text-electric"
              }`}
            >
              {priceDisplay}
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}
