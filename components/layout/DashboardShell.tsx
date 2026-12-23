"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CreditCard,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Menu,
  PlusCircle,
  Settings,
  ShieldAlert,
  UserCircle2,
  Wallet,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { CurrencyLanguageSelector } from "@/components/ui/CurrencyLanguageSelector";
import { NotificationMenu } from "@/components/ui/NotificationMenu";
import { useApp } from "@/context/AppContext";

interface DashboardShellProps {
  space: "student" | "teacher" | "admin";
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  space,
  title,
  subtitle,
  actions,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isHydrated,
    currentUser,
    logout,
    lang,
    wishlistSlugs,
    enrollments,
    pendingTeachers,
    courses,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAuthorized =
    !!currentUser &&
    (space === "student" ||
      (space === "teacher" &&
        (currentUser.role === "teacher" || currentUser.role === "admin")) ||
      (space === "admin" && currentUser.role === "admin"));

  useEffect(() => {
    if (!isHydrated) return;
    if (!currentUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    if (!isAuthorized) {
      router.replace("/forbidden");
    }
  }, [isHydrated, currentUser, isAuthorized, pathname, router]);

  if (!isHydrated || !currentUser || !isAuthorized) {
    return (
      <div className="min-h-screen bg-surface-secondary flex items-center justify-center p-6">
        <div className="rounded-2xl border border-border-soft bg-white p-8 shadow-sm text-center space-y-3 max-w-sm w-full">
          <div className="h-8 w-8 rounded-full border-2 border-electric border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-semibold text-navy">
            {lang === "FR"
              ? "Vérification de votre session..."
              : "Verifying your session..."}
          </p>
        </div>
      </div>
    );
  }

  const activeUser = currentUser;

  const pendingModerationCount =
    pendingTeachers.filter((t) => t.teacherStatus === "pending").length +
    courses.filter((c) => c.status === "pending").length;

  const navItems = {
    student: [
      {
        href: "/student/dashboard",
        labelFr: "Tableau de bord",
        labelEn: "My Dashboard",
        icon: LayoutDashboard,
      },
      {
        href: "/student/dashboard?tab=wishlist",
        labelFr: "Mes favoris",
        labelEn: "My Wishlist",
        icon: Heart,
        badge: wishlistSlugs.length > 0 ? wishlistSlugs.length : undefined,
      },
      {
        href: enrollments[0]?.courseSlug
          ? `/student/courses/${enrollments[0].courseSlug}/learn`
          : "/courses",
        labelFr: "Lecteur de cours",
        labelEn: "Course Player",
        icon: GraduationCap,
      },
      {
        href: "/student/settings",
        labelFr: "Profil & Paramètres",
        labelEn: "Profile & Settings",
        icon: Settings,
      },
      {
        href: "/courses",
        labelFr: "Explorer le catalogue",
        labelEn: "Browse Catalog",
        icon: BookOpen,
        external: true,
      },
    ],
    teacher: [
      {
        href: "/teacher/dashboard",
        labelFr: "Vue d'ensemble",
        labelEn: "Overview",
        icon: LayoutDashboard,
      },
      {
        href: "/teacher/courses",
        labelFr: "Mes cours",
        labelEn: "My Courses",
        icon: BookOpen,
      },
      {
        href: "/teacher/courses/new",
        labelFr: "Créer un cours",
        labelEn: "Create Course",
        icon: PlusCircle,
      },
      {
        href: "/teacher/earnings",
        labelFr: "Revenus & Retraits",
        labelEn: "Earnings & Payouts",
        icon: Wallet,
      },
      {
        href: `/teachers/${activeUser.id}`,
        labelFr: "Profil public",
        labelEn: "Public Profile",
        icon: UserCircle2,
        external: true,
      },
      {
        href: "/teacher/settings",
        labelFr: "Paramètres",
        labelEn: "Settings",
        icon: Settings,
      },
    ],
    admin: [
      {
        href: "/admin/dashboard",
        labelFr: "KPIs Globaux",
        labelEn: "Global KPIs",
        icon: LayoutDashboard,
      },
      {
        href: "/admin/moderation",
        labelFr: "Validation & Modération",
        labelEn: "Moderation Queue",
        icon: ShieldAlert,
        badge: pendingModerationCount > 0 ? pendingModerationCount : undefined,
      },
      {
        href: "/admin/finance",
        labelFr: "Transactions & Promos",
        labelEn: "Finance & Coupons",
        icon: CreditCard,
      },
      {
        href: "/admin/settings",
        labelFr: "Paramètres",
        labelEn: "Settings",
        icon: Settings,
      },
    ],
  }[space];

  const spaceLabel = {
    student: lang === "FR" ? "Espace Élève" : "Student Portal",
    teacher: lang === "FR" ? "Studio Professeur" : "Teacher Studio",
    admin: lang === "FR" ? "Administration" : "Admin Console",
  }[space];

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="px-6 pt-9 pb-6 border-b border-white/10 flex flex-col items-start gap-3">
        <BrandLogo href="/" size="md" variant="dark-surface" />
        <div className="inline-flex items-center gap-2 pl-0.5">
          <span className="h-1.5 w-1.5 rounded-full bg-amber shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
          <span className="text-[10px] font-bold tracking-[0.2em] text-slate-300 uppercase">
            {spaceLabel}
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const cleanHref = item.href.split("?")[0];
          const isActive =
            item.href === pathname ||
            (!item.href.includes("?") &&
              cleanHref !== "/courses" &&
              !cleanHref.startsWith("/teachers/") &&
              !cleanHref.endsWith("/dashboard") &&
              pathname.startsWith(cleanHref));

          return (
            <Link
              key={`${item.href}-${item.labelEn}`}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-electric text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{lang === "FR" ? item.labelFr : item.labelEn}</span>
              </span>
              {"badge" in item && item.badge ? (
                <span className="inline-flex items-center justify-center rounded-full bg-amber px-2 py-0.5 text-xs font-bold text-navy">
                  {item.badge}
                </span>
              ) : "external" in item && item.external ? (
                <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Bottom User Card */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
        >
          <span>
            {lang === "FR" ? "Retour au site public" : "Back to Public Site"}
          </span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href={`/${space}/settings`}
          className="flex items-center gap-3 px-1 hover:opacity-90 transition"
        >
          {activeUser.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={activeUser.avatar}
              alt={activeUser.name}
              className="h-9 w-9 shrink-0 rounded-full object-cover border border-white/25"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-electric text-white text-xs font-bold">
              {activeUser.initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {activeUser.name}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {activeUser.country}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-secondary flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen print:hidden">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 rounded-lg bg-white/10 p-1.5 text-white"
              aria-label="Fermer le menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-border-soft bg-white/95 backdrop-blur-md px-4 sm:px-8 py-4 print:hidden">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden rounded-xl border border-border-soft p-2 text-navy hover:bg-surface-secondary"
                aria-label="Ouvrir le menu latéral"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-navy truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-slate-secondary mt-0.5 line-clamp-1">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block">
                <CurrencyLanguageSelector />
              </div>
              <NotificationMenu />
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="rounded-xl border border-border-soft bg-white px-3 py-2 text-xs font-bold text-slate-secondary hover:border-rose-300 hover:text-rose-600 transition cursor-pointer"
              >
                {lang === "FR" ? "Déconnexion" : "Sign out"}
              </button>
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-8 py-8 pb-24">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
