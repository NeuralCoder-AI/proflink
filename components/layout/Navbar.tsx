"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CurrencyLanguageSelector } from "@/components/ui/CurrencyLanguageSelector";
import { NotificationMenu } from "@/components/ui/NotificationMenu";
import { useApp } from "@/context/AppContext";

export function Navbar() {
  const { role, setRole, currentUser, lang, wishlistSlugs } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    router.push(
      trimmed ? `/courses?q=${encodeURIComponent(trimmed)}` : "/courses"
    );
  };

  const dashboardHref =
    role === "student"
      ? "/student/dashboard"
      : role === "teacher"
      ? "/teacher/dashboard"
      : role === "admin"
      ? "/admin/dashboard"
      : null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-soft bg-white/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Quick Search */}
        <div className="flex items-center gap-5 flex-1 min-w-0">
          <BrandLogo size="md" />

          <form
            onSubmit={handleSearch}
            className="hidden xl:flex items-center relative flex-1 max-w-xs"
          >
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === "FR"
                  ? "Rechercher un cours, un expert..."
                  : "Search courses, instructors..."
              }
              className="w-full rounded-xl border border-border-soft bg-surface-secondary pl-10 pr-4 py-2 text-sm text-navy placeholder:text-slate-400 focus:bg-white focus:border-electric focus:outline-none focus:ring-2 focus:ring-electric/15 transition"
            />
          </form>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-5">
          <Link
            href="/courses"
            className={`text-sm font-semibold transition-colors ${
              pathname.startsWith("/courses")
                ? "text-electric"
                : "text-navy hover:text-electric"
            }`}
          >
            {lang === "FR" ? "Catalogue" : "Catalog"}
          </Link>

          <Link
            href="/paths"
            className={`text-sm font-semibold transition-colors ${
              pathname.startsWith("/paths")
                ? "text-electric"
                : "text-navy hover:text-electric"
            }`}
          >
            {lang === "FR" ? "Parcours" : "Paths"}
          </Link>

          <Link
            href="/lightning-lessons"
            className={`text-sm font-semibold transition-colors ${
              pathname.startsWith("/lightning-lessons")
                ? "text-electric"
                : "text-navy hover:text-electric"
            }`}
          >
            {lang === "FR" ? "Lives Gratuits ⚡" : "Free Lives ⚡"}
          </Link>

          <Link
            href="/register?role=teacher"
            className="hidden lg:inline text-sm font-semibold text-navy hover:text-electric transition-colors"
          >
            {lang === "FR" ? "Enseigner" : "Teach"}
          </Link>

          {/* Language & Multi-Currency (EUR / USD / GBP) */}
          <CurrencyLanguageSelector />

          {/* Wishlist Quick Link */}
          <Link
            href="/student/dashboard?tab=wishlist"
            className="relative inline-flex items-center justify-center rounded-xl border border-border-soft bg-white p-2.5 text-navy hover:border-electric hover:text-rose-600 transition"
            title={lang === "FR" ? "Mes cours favoris" : "My Wishlist"}
          >
            <Heart className="h-4 w-4" />
            {wishlistSlugs.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-electric px-1 text-[10px] font-extrabold text-white">
                {wishlistSlugs.length}
              </span>
            )}
          </Link>

          {/* Notification Center */}
          {role !== "visitor" && <NotificationMenu />}

          {/* Auth or Active Role Menu */}
          {role === "visitor" || !currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary transition"
              >
                {lang === "FR" ? "Connexion" : "Log in"}
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-electric px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-electric-hover transition"
              >
                {lang === "FR" ? "S'inscrire" : "Sign up"}
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {dashboardHref && (
                <Link
                  href={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-electric-soft border border-electric/20 px-3.5 py-2 text-sm font-semibold text-electric hover:bg-electric hover:text-white transition"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>{lang === "FR" ? "Mon Espace" : "Dashboard"}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setRole("visitor");
                  router.push("/");
                }}
                className="inline-flex items-center justify-center rounded-xl border border-border-soft p-2.5 text-slate-secondary hover:text-navy hover:bg-surface-secondary transition cursor-pointer"
                title={lang === "FR" ? "Se déconnecter" : "Sign out"}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </nav>

        {/* Mobile Actions + Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/student/dashboard?tab=wishlist"
            className="relative inline-flex items-center justify-center rounded-xl border border-border-soft p-2.5 text-navy"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
            {wishlistSlugs.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-electric px-1 text-[10px] font-bold text-white">
                {wishlistSlugs.length}
              </span>
            )}
          </Link>
          {role !== "visitor" && <NotificationMenu />}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-border-soft p-2.5 text-navy hover:bg-surface-secondary"
            aria-label="Menu principal"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border-soft bg-white px-4 pt-4 pb-6 space-y-4 shadow-lg">
          <form onSubmit={handleSearch} className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === "FR" ? "Rechercher un cours..." : "Search courses..."
              }
              className="w-full rounded-xl border border-border-soft bg-surface-secondary pl-10 pr-4 py-2.5 text-sm text-navy focus:border-electric focus:outline-none"
            />
          </form>

          <div className="flex flex-col space-y-1">
            <Link
              href="/courses"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary"
            >
              {lang === "FR" ? "Catalogue des cours" : "Course Catalog"}
            </Link>
            <Link
              href="/paths"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary"
            >
              {lang === "FR" ? "Parcours Métiers" : "Career Learning Paths"}
            </Link>
            <Link
              href="/lightning-lessons"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary"
            >
              {lang === "FR"
                ? "Lightning Lessons (Lives gratuits ⚡)"
                : "Free Lightning Lessons ⚡"}
            </Link>
            <Link
              href="/student/dashboard?tab=wishlist"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary flex items-center justify-between"
            >
              <span>
                {lang === "FR" ? "Mes Favoris (Wishlist)" : "My Wishlist"}
              </span>
              <span className="rounded-full bg-electric-soft px-2 py-0.5 text-xs font-bold text-electric">
                {wishlistSlugs.length}
              </span>
            </Link>
            <Link
              href="/register?role=teacher"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-surface-secondary"
            >
              {lang === "FR" ? "Devenir Professeur" : "Become a Teacher"}
            </Link>
            {dashboardHref && (
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-electric bg-electric-soft"
              >
                {lang === "FR"
                  ? "Accéder à mon Tableau de bord"
                  : "Go to Dashboard"}
              </Link>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border-soft pt-3">
            <span className="text-xs font-semibold text-slate-secondary">
              {lang === "FR" ? "Langue & Devise" : "Language & Currency"}
            </span>
            <CurrencyLanguageSelector />
          </div>

          {role === "visitor" && (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center rounded-xl border border-border-soft py-2.5 text-sm font-semibold text-navy"
              >
                {lang === "FR" ? "Connexion" : "Log in"}
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center rounded-xl bg-electric py-2.5 text-sm font-semibold text-white"
              >
                {lang === "FR" ? "S'inscrire" : "Sign up"}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
