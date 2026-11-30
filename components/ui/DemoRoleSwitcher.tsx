"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Eye,
  GraduationCap,
  Presentation,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { UserRole } from "@/types";

const ROLE_OPTIONS: {
  id: UserRole;
  labelFr: string;
  labelEn: string;
  targetHref: string;
  icon: typeof Eye;
}[] = [
  {
    id: "visitor",
    labelFr: "Visiteur",
    labelEn: "Visitor",
    targetHref: "/",
    icon: Eye,
  },
  {
    id: "student",
    labelFr: "Élève",
    labelEn: "Student",
    targetHref: "/student/dashboard",
    icon: GraduationCap,
  },
  {
    id: "teacher",
    labelFr: "Professeur",
    labelEn: "Teacher",
    targetHref: "/teacher/dashboard",
    icon: Presentation,
  },
  {
    id: "admin",
    labelFr: "Admin",
    labelEn: "Admin",
    targetHref: "/admin/dashboard",
    icon: ShieldCheck,
  },
];

export function DemoRoleSwitcher() {
  const { role, setRole, lang, pendingTeachers, courses, resetDemoData } =
    useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const pendingModerationCount =
    pendingTeachers.filter((t) => t.teacherStatus === "pending").length +
    courses.filter((c) => c.status === "pending").length;

  const handleSelectRole = (option: (typeof ROLE_OPTIONS)[number]) => {
    setRole(option.id);
    if (option.id === "visitor") {
      if (
        pathname.startsWith("/student") ||
        pathname.startsWith("/teacher") ||
        pathname.startsWith("/admin")
      ) {
        router.push("/");
      }
      return;
    }
    router.push(option.targetHref);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end print:hidden">
      <div className="rounded-2xl border border-border-soft bg-white/95 backdrop-blur-md shadow-xl shadow-navy/12 overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-navy text-white text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5 text-amber" />
            {lang === "FR"
              ? "Mode Démo · Persistant"
              : "Demo Mode · Persistent"}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetDemoData}
              className="text-slate-300 hover:text-amber p-0.5 rounded transition cursor-pointer"
              title={
                lang === "FR"
                  ? "Réinitialiser les données démo"
                  : "Reset demo data"
              }
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="text-slate-300 hover:text-white p-0.5 rounded transition cursor-pointer"
              aria-label="Réduire ou agrandir le sélecteur de démo"
            >
              {collapsed ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="p-1.5 flex flex-wrap sm:flex-nowrap items-center gap-1">
            {ROLE_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectRole(opt)}
                  className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? "bg-electric text-white shadow-sm"
                      : "text-slate-secondary hover:text-navy hover:bg-surface-secondary"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{lang === "FR" ? opt.labelFr : opt.labelEn}</span>
                  {opt.id === "admin" && pendingModerationCount > 0 && (
                    <span className="ml-0.5 inline-flex items-center justify-center rounded-full bg-amber text-navy text-[10px] font-bold h-4 min-w-4 px-1">
                      {pendingModerationCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
