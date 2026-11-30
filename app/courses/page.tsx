"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/courses/CourseCard";
import { CourseCardSkeleton } from "@/components/ui/Skeleton";
import { useApp } from "@/context/AppContext";
import { CATEGORIES } from "@/lib/mock-data";
import { filterCourses } from "@/services/api";
import {
  CourseFilters,
  CourseFormat,
  CourseLanguage,
  CourseLevel,
} from "@/types";

function CatalogContent() {
  const { courses, lang, isHydrated } = useApp();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "ALL"
  );
  const [level, setLevel] = useState<CourseLevel | "ALL">("ALL");
  const [language, setLanguage] = useState<CourseLanguage | "ALL">("ALL");
  const [format, setFormat] = useState<CourseFormat | "ALL">(
    (searchParams.get("format") as CourseFormat) || "ALL"
  );
  const [price, setPrice] = useState<"ALL" | "free" | "paid">(
    (searchParams.get("price") as "free" | "paid") || "ALL"
  );
  const [sortBy, setSortBy] = useState<CourseFilters["sortBy"]>("popular");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const urlQ = searchParams.get("q");
    const urlCat = searchParams.get("category");
    const urlFmt = searchParams.get("format") as CourseFormat | null;
    const urlPrice = searchParams.get("price") as "free" | "paid" | null;

    if (urlQ !== null) setQuery(urlQ);
    if (urlCat !== null) setCategory(urlCat);
    if (urlFmt !== null) setFormat(urlFmt);
    if (urlPrice !== null) setPrice(urlPrice);
  }, [searchParams]);

  const filtered = filterCourses(courses, {
    query,
    category,
    level,
    language,
    format,
    price,
    sortBy,
  });

  const activeFilterCount = [
    category !== "ALL",
    level !== "ALL",
    language !== "ALL",
    format !== "ALL",
    price !== "ALL",
    query.trim() !== "",
  ].filter(Boolean).length;

  const resetAll = () => {
    setQuery("");
    setCategory("ALL");
    setLevel("ALL");
    setLanguage("ALL");
    setFormat("ALL");
    setPrice("ALL");
    setSortBy("popular");
  };

  const FilterControls = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
          {lang === "FR" ? "Catégorie" : "Category"}
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
              category === "ALL"
                ? "bg-electric-soft text-electric font-semibold"
                : "text-slate-secondary hover:bg-surface-secondary hover:text-navy"
            }`}
          >
            {lang === "FR" ? "Toutes les catégories" : "All Categories"}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer ${
                category === cat.id
                  ? "bg-electric-soft text-electric font-semibold"
                  : "text-slate-secondary hover:bg-surface-secondary hover:text-navy"
              }`}
            >
              {lang === "FR" ? cat.nameFr : cat.nameEn}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-border-soft">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
          {lang === "FR" ? "Format du cours" : "Course Format"}
        </h3>
        <div className="space-y-2">
          {[
            { id: "ALL" as const, fr: "Tous les formats", en: "All Formats" },
            {
              id: "video" as const,
              fr: "Vidéo préenregistrée",
              en: "Video Only",
            },
            {
              id: "live" as const,
              fr: "En direct (Live)",
              en: "Live Cohort",
            },
            {
              id: "hybrid" as const,
              fr: "Hybride (Vidéo + Live)",
              en: "Hybrid (Video + Live)",
            },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 text-sm text-navy cursor-pointer"
            >
              <input
                type="radio"
                name="format-filter"
                checked={format === opt.id}
                onChange={() => setFormat(opt.id)}
                className="h-4 w-4 accent-electric"
              />
              <span>{lang === "FR" ? opt.fr : opt.en}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-border-soft">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
          {lang === "FR" ? "Niveau" : "Skill Level"}
        </h3>
        <div className="space-y-2">
          {[
            { id: "ALL" as const, fr: "Tous les niveaux", en: "All Levels" },
            { id: "Débutant" as const, fr: "Débutant", en: "Beginner" },
            {
              id: "Intermédiaire" as const,
              fr: "Intermédiaire",
              en: "Intermediate",
            },
            { id: "Avancé" as const, fr: "Avancé", en: "Advanced" },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 text-sm text-navy cursor-pointer"
            >
              <input
                type="radio"
                name="level-filter"
                checked={level === opt.id}
                onChange={() => setLevel(opt.id)}
                className="h-4 w-4 accent-electric"
              />
              <span>{lang === "FR" ? opt.fr : opt.en}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-border-soft">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
          {lang === "FR" ? "Langue d'enseignement" : "Course Language"}
        </h3>
        <div className="space-y-2">
          {[
            { id: "ALL" as const, label: lang === "FR" ? "Toutes" : "All" },
            { id: "Français" as const, label: "Français" },
            { id: "English" as const, label: "English" },
          ].map((opt) => (
            <label
              key={opt.id}
              className="flex items-center gap-2.5 text-sm text-navy cursor-pointer"
            >
              <input
                type="radio"
                name="lang-filter"
                checked={language === opt.id}
                onChange={() => setLanguage(opt.id)}
                className="h-4 w-4 accent-electric"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="pt-5 border-t border-border-soft">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy mb-3">
          {lang === "FR" ? "Tarif" : "Price"}
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "ALL" as const, fr: "Tous", en: "All" },
            { id: "free" as const, fr: "Gratuit", en: "Free" },
            { id: "paid" as const, fr: "Payant", en: "Paid" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPrice(opt.id)}
              className={`rounded-lg py-2 text-xs font-semibold border transition cursor-pointer ${
                price === opt.id
                  ? "bg-electric text-white border-electric"
                  : "bg-white text-slate-secondary border-border-soft hover:text-navy"
              }`}
            >
              {lang === "FR" ? opt.fr : opt.en}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAll}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border-soft bg-surface-secondary py-2.5 text-xs font-semibold text-navy hover:border-electric transition cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>
            {lang === "FR" ? "Réinitialiser les filtres" : "Reset Filters"}
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div className="flex-1">
      <section className="bg-surface-secondary border-b border-border-soft py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-navy">
              {lang === "FR"
                ? "Catalogue des cours internationaux"
                : "International Course Catalog"}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-secondary">
              {lang === "FR"
                ? "Explorez nos formations préenregistrées et nos classes interactives en direct animées par des experts."
                : "Discover self-paced video masterclasses and live interactive cohorts led by global practitioners."}
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-5 w-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === "FR"
                    ? "Rechercher par titre, compétence (Next.js, IA, Anglais, Figma) ou professeur..."
                    : "Search by topic, skill (Next.js, AI, Figma, Finance) or instructor..."
                }
                className="w-full rounded-xl border border-border-soft bg-white pl-12 pr-4 py-3.5 text-sm text-navy shadow-2xs focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-border-soft bg-white px-4 py-3.5 text-sm font-semibold text-navy shadow-2xs"
              >
                <SlidersHorizontal className="h-4 w-4 text-electric" />
                <span>{lang === "FR" ? "Filtres" : "Filters"}</span>
                {activeFilterCount > 0 && (
                  <span className="rounded-full bg-electric text-white text-xs px-2 py-0.5">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as CourseFilters["sortBy"])
                }
                aria-label="Trier les cours"
                className="rounded-xl border border-border-soft bg-white px-4 py-3.5 text-sm font-semibold text-navy shadow-2xs focus:border-electric focus:outline-none"
              >
                <option value="popular">
                  {lang === "FR"
                    ? "Trier : Plus populaires"
                    : "Sort: Most Popular"}
                </option>
                <option value="rating">
                  {lang === "FR"
                    ? "Trier : Mieux notés"
                    : "Sort: Highest Rated"}
                </option>
                <option value="price-asc">
                  {lang === "FR" ? "Prix : Croissant" : "Price: Low to High"}
                </option>
                <option value="price-desc">
                  {lang === "FR" ? "Prix : Décroissant" : "Price: High to Low"}
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 pb-24">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block w-68 shrink-0">
            <div className="sticky top-24 rounded-xl border border-border-soft bg-white p-5 shadow-2xs">
              <FilterControls />
            </div>
          </aside>

          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
              <div
                className="fixed inset-0 bg-navy/40 backdrop-blur-xs"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 w-80 max-w-[90vw] bg-white h-full overflow-y-auto p-5 shadow-2xl">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-soft">
                  <h2 className="text-base font-bold text-navy">
                    {lang === "FR" ? "Filtrer les cours" : "Filter Courses"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="rounded-lg p-1.5 text-slate-secondary hover:bg-surface-secondary"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <FilterControls />
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="mt-6 w-full rounded-xl bg-electric py-3 text-sm font-bold text-white"
                >
                  {lang === "FR"
                    ? `Voir ${filtered.length} cours`
                    : `Show ${filtered.length} courses`}
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm font-medium text-slate-secondary">
                <strong className="text-navy font-bold">
                  {filtered.length}
                </strong>{" "}
                {lang === "FR"
                  ? filtered.length > 1
                    ? "cours disponibles"
                    : "cours disponible"
                  : filtered.length === 1
                  ? "course available"
                  : "courses available"}
              </p>
            </div>

            {!isHydrated ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <CourseCardSkeleton key={idx} />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl border border-border-soft bg-surface-secondary p-12 text-center space-y-4">
                <p className="text-lg font-bold text-navy">
                  {lang === "FR"
                    ? "Aucun cours ne correspond à vos filtres actuels."
                    : "No courses match your current filters."}
                </p>
                <p className="text-sm text-slate-secondary max-w-md mx-auto">
                  {lang === "FR"
                    ? "Essayez d'élargir vos critères de langue, de format ou de tarif pour découvrir d'autres formations."
                    : "Try broadening your language, format, or price criteria."}
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white hover:bg-electric-hover transition cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>
                    {lang === "FR"
                      ? "Réinitialiser tous les filtres"
                      : "Reset All Filters"}
                  </span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function CoursesCatalogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl w-full px-4 py-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            <CourseCardSkeleton />
            <CourseCardSkeleton />
            <CourseCardSkeleton />
          </div>
        }
      >
        <CatalogContent />
      </Suspense>
      <Footer />
    </div>
  );
}
