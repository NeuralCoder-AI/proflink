"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  CheckCheck,
  CreditCard,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import { useApp } from "@/context/AppContext";

export function NotificationMenu() {
  const {
    role,
    lang,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const effectiveRole = role === "visitor" ? "student" : role;
  const relevant = notifications.filter(
    (n) => n.targetRole === effectiveRole || n.targetRole === "all"
  );
  const unreadCount = relevant.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const renderCategoryIcon = (cat: string) => {
    switch (cat) {
      case "payment":
        return <CreditCard className="h-4 w-4 text-emerald-600" />;
      case "moderation":
        return <ShieldAlert className="h-4 w-4 text-amber" />;
      case "achievement":
        return <Award className="h-4 w-4 text-amber" />;
      default:
        return <UserPlus className="h-4 w-4 text-electric" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex items-center justify-center rounded-xl border border-border-soft bg-white p-2.5 text-navy hover:border-electric hover:text-electric transition cursor-pointer"
        aria-label={lang === "FR" ? "Notifications" : "Notifications"}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-amber px-1 text-[10px] font-extrabold text-navy shadow-2xs">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border-soft bg-white shadow-xl shadow-navy/12 z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-soft bg-surface-secondary">
            <div>
              <h3 className="text-sm font-bold text-navy">
                {lang === "FR" ? "Centre de notifications" : "Notifications"}
              </h3>
              <p className="text-[11px] text-slate-secondary">
                {unreadCount}{" "}
                {lang === "FR" ? "non lue(s)" : "unread"}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 text-xs font-bold text-electric hover:underline cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>{lang === "FR" ? "Tout lire" : "Mark all read"}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border-soft">
            {relevant.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-secondary">
                {lang === "FR"
                  ? "Aucune notification pour le moment."
                  : "No notifications yet."}
              </div>
            ) : (
              relevant.map((notif) => (
                <Link
                  key={notif.id}
                  href={notif.href}
                  onClick={() => {
                    markNotificationRead(notif.id);
                    setOpen(false);
                  }}
                  className={`flex items-start gap-3 px-4 py-3.5 hover:bg-surface-secondary transition ${
                    !notif.read ? "bg-electric-soft/35" : ""
                  }`}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-border-soft">
                    {renderCategoryIcon(notif.category)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-navy truncate">
                        {lang === "FR" ? notif.titleFr : notif.titleEn}
                      </p>
                      {!notif.read && (
                        <span className="h-2 w-2 rounded-full bg-electric shrink-0" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-secondary line-clamp-2 leading-relaxed">
                      {lang === "FR" ? notif.bodyFr : notif.bodyEn}
                    </p>
                    <p className="mt-1 text-[10px] font-medium text-slate-400">
                      {notif.createdAt}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

