"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Globe,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/context/AppContext";

export default function PublicCertificateVerifyPage() {
  const params = useParams<{ certId: string }>();
  const { courses, usersByRole, lang } = useApp();

  const rawCertId = decodeURIComponent(params.certId || "").toUpperCase();
  // Format expected: CERT-PRF-CRS-1-2026
  const matchedCourse =
    courses.find((c) => rawCertId.includes(c.id.toUpperCase())) || courses[0];

  const holder = usersByRole.student;

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Verified Status Banner */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-xs">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {lang === "FR"
                    ? "Certificat Authentique & Actif"
                    : "Verified Authentic Credential"}
                </span>
                <h1 className="text-lg sm:text-xl font-extrabold text-navy mt-0.5">
                  {lang === "FR"
                    ? "Registre International des Certifications Proflink"
                    : "Proflink Global Credential Registry"}
                </h1>
                <p className="text-xs font-mono font-bold text-slate-secondary mt-0.5">
                  ID : {rawCertId}
                </p>
              </div>
            </div>

            <span className="self-start sm:self-center rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700">
              ISO / OpenBadge Ready
            </span>
          </div>

          {/* Credential Details Card */}
          <div className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-border-soft">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                  {lang === "FR" ? "Titulaire certifié" : "Credential Holder"}
                </p>
                <p className="mt-1.5 text-xl font-extrabold text-navy flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-electric" />
                  {holder.name}
                </p>
                <p className="text-xs text-slate-secondary mt-0.5">
                  {holder.country} · {lang === "FR" ? "Identité vérifiée" : "Verified Learner"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                  {lang === "FR" ? "Organisme & Formateur" : "Issuing Instructor"}
                </p>
                <Link
                  href={`/teachers/${matchedCourse.instructor.id}`}
                  className="mt-1.5 text-base font-bold text-electric hover:underline inline-block"
                >
                  {matchedCourse.instructor.name}
                </Link>
                <p className="text-xs text-slate-secondary mt-0.5">
                  {matchedCourse.instructor.title}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR" ? "Formation validée" : "Completed Program"}
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-navy">
                {matchedCourse.title}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-electric" />
                  {matchedCourse.totalDuration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-electric" />
                  {matchedCourse.language} · {matchedCourse.level}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber" />
                  {matchedCourse.category}
                </span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                {lang === "FR"
                  ? "Compétences évaluées et attestées"
                  : "Verified Competencies"}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matchedCourse.learningObjectives.map((skill, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-xl bg-surface-secondary border border-border-soft p-3 text-xs text-navy font-medium"
                  >
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border-soft flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-secondary">
                {lang === "FR"
                  ? "Vérification cryptographique publique Proflink Inc."
                  : "Public verification record hosted by Proflink Inc."}
              </span>
              <Link
                href={`/courses/${matchedCourse.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-4 py-2.5 text-xs font-bold text-white hover:bg-electric-hover transition"
              >
                <span>
                  {lang === "FR"
                    ? "Consulter le programme officiel"
                    : "Inspect Official Syllabus"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

