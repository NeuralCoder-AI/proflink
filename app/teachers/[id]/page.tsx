"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Globe,
  Star,
  Users,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseCard } from "@/components/courses/CourseCard";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";
import { formatFromEur } from "@/lib/format";
import {
  buildGoogleCalendarUrl,
  downloadIcsFile,
} from "@/lib/calendar-invoice";
import { CoachingBooking, User } from "@/types";

const AVAILABLE_SLOTS = [
  {
    dateLabel: "Mar. 1 déc. 2026",
    timeSlot: "17:30 – 18:00 CET",
    iso: "2026-12-01T17:30:00+01:00",
  },
  {
    dateLabel: "Jeu. 3 déc. 2026",
    timeSlot: "12:30 – 13:00 CET",
    iso: "2026-12-03T12:30:00+01:00",
  },
  {
    dateLabel: "Ven. 4 déc. 2026",
    timeSlot: "18:30 – 19:00 CET",
    iso: "2026-12-04T18:30:00+01:00",
  },
];

export default function PublicTeacherProfilePage() {
  const params = useParams<{ id: string }>();
  const { courses, teachers, bookCoachingSession, currency, lang } = useApp();
  const [fetchedInstructor, setFetchedInstructor] = useState<User | null>(null);

  useEffect(() => {
    if (!params.id) return;
    apiService
      .getPublicTeacher(params.id)
      .then((res) => setFetchedInstructor(res.teacher))
      .catch(() => {});
  }, [params.id]);

  const instructor =
    fetchedInstructor ||
    teachers.find((t) => t.id === params.id) ||
    courses.find((c) => c.instructor.id === params.id)?.instructor;

  const [duration, setDuration] = useState<30 | 60>(30);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(0);
  const [coachingTopic, setCoachingTopic] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<CoachingBooking | null>(null);

  if (!instructor) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-24 text-center">
          <h1 className="text-2xl font-extrabold text-navy">
            {lang === "FR" ? "Professeur introuvable" : "Instructor not found"}
          </h1>
          <Link
            href="/courses"
            className="mt-5 rounded-xl bg-electric px-5 py-3 text-sm font-bold text-white"
          >
            {lang === "FR" ? "Explorer le catalogue" : "Browse Catalog"}
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const publishedCourses = courses.filter(
    (c) => c.instructor.id === instructor.id && c.status === "published"
  );
  const totalStudents = publishedCourses.reduce(
    (sum, c) => sum + c.studentsCount,
    0
  );
  const totalReviews = publishedCourses.reduce(
    (sum, c) => sum + c.reviewsCount,
    0
  );
  const avgRating =
    publishedCourses.length > 0
      ? Number(
          (
            publishedCourses.reduce((sum, c) => sum + c.rating, 0) /
            publishedCourses.length
          ).toFixed(2)
        )
      : instructor.rating || 4.9;

  const collectedReviews = publishedCourses.flatMap((c) =>
    (c.reviews || []).map((r) => ({ ...r, courseTitle: c.title }))
  );

  const baseRate30Eur = instructor.hourlyRateEur
    ? Math.round(instructor.hourlyRateEur / 2)
    : 45;
  const sessionPriceEur = duration === 30 ? baseRate30Eur : baseRate30Eur * 2 - 10;

  const handleBook1on1 = (e: FormEvent) => {
    e.preventDefault();
    const chosen = AVAILABLE_SLOTS[selectedSlotIdx];
    const booking = bookCoachingSession({
      teacher: instructor,
      dateLabel: chosen.dateLabel,
      timeSlot: chosen.timeSlot,
      scheduledIso: chosen.iso,
      durationMinutes: duration,
      priceEur: sessionPriceEur,
      topic:
        coachingTopic.trim() ||
        (lang === "FR"
          ? "Accompagnement personnalisé & revue de projet"
          : "1-on-1 mentorship & project review"),
    });
    setConfirmedBooking(booking);
    setCoachingTopic("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Navbar />

      <main className="flex-1 pb-24">
        {/* Hero Profile Banner */}
        <section className="border-b border-border-soft bg-gradient-to-b from-surface-secondary to-white py-12 lg:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-secondary hover:text-electric mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>
                {lang === "FR" ? "Retour au catalogue" : "Back to Catalog"}
              </span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Cols: Bio & Metrics */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  {instructor.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={instructor.avatar}
                      alt={instructor.name}
                      className="h-24 w-24 rounded-3xl object-cover border-2 border-border-soft shadow-md shrink-0"
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-navy text-white text-2xl font-extrabold shadow-md">
                      {instructor.initials}
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-electric-soft border border-electric/20 px-3 py-0.5 text-xs font-bold text-electric">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {lang === "FR"
                          ? "Professeur Vérifié Proflink"
                          : "Verified Proflink Instructor"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-secondary">
                        <Globe className="h-3.5 w-3.5 text-electric" />
                        {instructor.country} · {instructor.timezone}
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-extrabold text-navy">
                      {instructor.name}
                    </h1>
                    <p className="text-sm sm:text-base font-semibold text-electric">
                      {instructor.title}
                    </p>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-secondary leading-relaxed">
                  {instructor.bio}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {instructor.specialties?.map((sp) => (
                    <span
                      key={sp}
                      className="rounded-xl bg-surface-secondary border border-border-soft px-3 py-1 text-xs font-semibold text-navy"
                    >
                      {sp}
                    </span>
                  ))}
                  {instructor.portfolioUrl && (
                    <a
                      href={instructor.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border-soft bg-white px-3 py-1 text-xs font-bold text-electric hover:border-electric transition"
                    >
                      <span>
                        {lang === "FR" ? "Site & Références" : "Website"}
                      </span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {/* 4 Impact Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="rounded-xl border border-border-soft bg-white p-4 shadow-2xs">
                    <p className="text-xs font-semibold text-slate-secondary">
                      {lang === "FR" ? "Note moyenne" : "Rating"}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-navy inline-flex items-center gap-1">
                      {avgRating}
                      <Star className="h-4 w-4 fill-amber text-amber" />
                    </p>
                  </div>

                  <div className="rounded-xl border border-border-soft bg-white p-4 shadow-2xs">
                    <p className="text-xs font-semibold text-slate-secondary">
                      {lang === "FR" ? "Élèves" : "Students"}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-navy inline-flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-electric" />
                      {(
                        instructor.studentsCount || totalStudents
                      ).toLocaleString("fr-FR")}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border-soft bg-white p-4 shadow-2xs">
                    <p className="text-xs font-semibold text-slate-secondary">
                      {lang === "FR" ? "Cours" : "Courses"}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-navy inline-flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-electric" />
                      {publishedCourses.length}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border-soft bg-white p-4 shadow-2xs">
                    <p className="text-xs font-semibold text-slate-secondary">
                      {lang === "FR" ? "Avis" : "Reviews"}
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-navy inline-flex items-center gap-1.5">
                      <Award className="h-4 w-4 text-amber" />
                      {totalReviews.toLocaleString("fr-FR")}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: PREPLY-STYLE 1-ON-1 MENTORSHIP BOOKING WIDGET */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border-2 border-electric/25 bg-white p-6 shadow-lg shadow-navy/6 space-y-5">
                  <div className="flex items-start justify-between gap-2 pb-4 border-b border-border-soft">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-soft px-2.5 py-0.5 text-[11px] font-bold text-amber-hover">
                        <Video className="h-3 w-3 text-amber" />
                        {lang === "FR"
                          ? "Coaching Individuel 1-to-1"
                          : "Private 1-on-1 Mentorship"}
                      </span>
                      <h2 className="text-lg font-extrabold text-navy mt-1.5">
                        {lang === "FR"
                          ? "Réserver un créneau privé"
                          : "Book a Private Session"}
                      </h2>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-electric">
                        {formatFromEur(sessionPriceEur, currency)}
                      </span>
                      <p className="text-[11px] text-slate-secondary">
                        / {duration} min
                      </p>
                    </div>
                  </div>

                  {confirmedBooking ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        <span>
                          {lang === "FR"
                            ? "Votre session 1-to-1 est confirmée !"
                            : "Your 1-on-1 session is confirmed!"}
                        </span>
                      </div>
                      <p className="text-xs text-navy">
                        <strong>{confirmedBooking.dateLabel}</strong> ·{" "}
                        {confirmedBooking.timeSlot} ({confirmedBooking.durationMinutes} min)
                      </p>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <a
                          href={buildGoogleCalendarUrl({
                            title: `Coaching 1-to-1 · ${instructor.name}`,
                            description: confirmedBooking.topic,
                            startIso: confirmedBooking.ScheduledIso,
                            durationMinutes: confirmedBooking.durationMinutes,
                            locationUrl: confirmedBooking.meetingUrl,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-emerald-200 py-2 text-xs font-bold text-navy"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-electric" />
                          <span>Google Cal</span>
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile({
                              title: `Coaching 1-to-1 · ${instructor.name}`,
                              description: confirmedBooking.topic,
                              startIso: confirmedBooking.ScheduledIso,
                              durationMinutes: confirmedBooking.durationMinutes,
                              locationUrl: confirmedBooking.meetingUrl,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-emerald-200 py-2 text-xs font-bold text-navy cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 text-electric" />
                          <span>.ics Apple</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmedBooking(null)}
                        className="text-xs font-semibold text-electric hover:underline cursor-pointer"
                      >
                        {lang === "FR"
                          ? "Réserver un autre créneau"
                          : "Book another slot"}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleBook1on1} className="space-y-4">
                      {/* Duration Picker */}
                      <div className="grid grid-cols-2 gap-2">
                        {([30, 60] as const).map((min) => (
                          <button
                            key={min}
                            type="button"
                            onClick={() => setDuration(min)}
                            className={`rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                              duration === min
                                ? "border-electric bg-electric text-white"
                                : "border-border-soft bg-surface-secondary text-navy"
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5 inline mr-1" />
                            {min} min
                          </button>
                        ))}
                      </div>

                      {/* Slot Picker */}
                      <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-navy">
                          {lang === "FR"
                            ? "Prochains créneaux disponibles"
                            : "Next Available Slots"}
                        </label>
                        {AVAILABLE_SLOTS.map((slot, idx) => (
                          <button
                            key={slot.iso}
                            type="button"
                            onClick={() => setSelectedSlotIdx(idx)}
                            className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition cursor-pointer ${
                              selectedSlotIdx === idx
                                ? "border-electric bg-electric-soft/60 text-electric font-bold"
                                : "border-border-soft bg-white text-navy hover:border-electric/50"
                            }`}
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="h-3.5 w-3.5 text-electric" />
                              {slot.dateLabel}
                            </span>
                            <span>{slot.timeSlot}</span>
                          </button>
                        ))}
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1">
                          {lang === "FR"
                            ? "Objectif de votre session"
                            : "Session Goal"}
                        </label>
                        <input
                          type="text"
                          value={coachingTopic}
                          onChange={(e) => setCoachingTopic(e.target.value)}
                          placeholder={
                            lang === "FR"
                              ? "Ex: Revue de mon code, préparation entretien..."
                              : "e.g. Architecture review, mock interview..."
                          }
                          className="w-full rounded-xl border border-border-soft px-3.5 py-2.5 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full rounded-xl bg-electric py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover transition cursor-pointer"
                      >
                        {lang === "FR"
                          ? `Réserver en 1 clic (${formatFromEur(
                              sessionPriceEur,
                              currency
                            )})`
                          : `Confirm 1-on-1 Booking (${formatFromEur(
                              sessionPriceEur,
                              currency
                            )})`}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Published Courses by Instructor */}
        <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-extrabold text-navy">
              {lang === "FR"
                ? `Cours dispensés par ${instructor.name}`
                : `Courses taught by ${instructor.name}`}
            </h2>

            {publishedCourses.length === 0 ? (
              <p className="text-sm text-slate-secondary">
                {lang === "FR"
                  ? "Aucun cours publié pour le moment."
                  : "No published courses yet."}
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {publishedCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </div>

          {collectedReviews.length > 0 && (
            <div className="space-y-5 pt-4 border-t border-border-soft">
              <h2 className="text-xl font-extrabold text-navy">
                {lang === "FR"
                  ? "Ce qu'en disent ses élèves internationaux"
                  : "What International Students Say"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {collectedReviews.slice(0, 4).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-border-soft bg-surface-secondary/60 p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">
                          {rev.authorInitials}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-navy">
                            {rev.authorName} · {rev.authorCountry}
                          </p>
                          <p className="text-[11px] text-electric line-clamp-1">
                            {rev.courseTitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-amber text-amber"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-navy leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
