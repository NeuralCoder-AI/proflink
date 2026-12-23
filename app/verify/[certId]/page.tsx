"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useApp } from "@/context/AppContext";
import { apiService } from "@/services/api";

interface VerifiedCertData {
  valid: boolean;
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  courseSlug: string;
  instructorName: string;
  completedAt: string | null;
}

export default function PublicCertificateVerifyPage() {
  const params = useParams<{ certId: string }>();
  const { lang } = useApp();
  const [cert, setCert] = useState<VerifiedCertData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const rawCertId = decodeURIComponent(params.certId || "");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    apiService
      .verifyCertificate(rawCertId)
      .then((data) => {
        if (!active) return;
        setCert(data);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [rawCertId]);

  return (
    <div className="min-h-screen flex flex-col bg-surface-secondary">
      <Navbar />

      <main className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {loading ? (
            <div className="rounded-2xl border border-border-soft bg-white p-10 text-center space-y-3">
              <div className="h-8 w-8 rounded-full border-2 border-electric border-t-transparent animate-spin mx-auto" />
              <p className="text-sm font-semibold text-navy">
                {lang === "FR"
                  ? "Vérification cryptographique du certificat..."
                  : "Verifying certificate authenticity..."}
              </p>
            </div>
          ) : notFound || !cert ? (
            <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center space-y-4 shadow-sm">
              <AlertCircle className="h-12 w-12 text-rose-600 mx-auto" />
              <h1 className="text-xl font-extrabold text-navy">
                {lang === "FR"
                  ? "Certificat introuvable ou invalide"
                  : "Certificate not found or invalid"}
              </h1>
              <p className="text-sm text-slate-secondary">
                {lang === "FR"
                  ? `Aucun certificat actif ne correspond au code « ${rawCertId} » dans le registre Proflink.`
                  : `No active certificate matches code "${rawCertId}" in the Proflink registry.`}
              </p>
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-electric px-5 py-2.5 text-sm font-bold text-white"
              >
                {lang === "FR" ? "Explorer le catalogue" : "Browse catalog"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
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
                      ID : {cert.certificateCode}
                    </p>
                  </div>
                </div>
                <span className="self-start sm:self-center rounded-xl bg-white border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700">
                  {cert.completedAt || "Validé"}
                </span>
              </div>

              <div className="rounded-2xl border border-border-soft bg-white p-6 sm:p-8 shadow-sm space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-border-soft">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                      {lang === "FR" ? "Titulaire certifié" : "Credential Holder"}
                    </p>
                    <p className="mt-1.5 text-xl font-extrabold text-navy flex items-center gap-2">
                      <UserCheck className="h-5 w-5 text-electric" />
                      {cert.studentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                      {lang === "FR" ? "Formateur référent" : "Issuing Instructor"}
                    </p>
                    <p className="mt-1.5 text-base font-bold text-electric">
                      {cert.instructorName}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-secondary">
                    {lang === "FR" ? "Formation validée à 100 %" : "100% Completed Program"}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-navy flex items-center gap-2">
                    <Award className="h-6 w-6 text-amber shrink-0" />
                    {cert.courseTitle}
                  </h2>
                </div>

                <div className="pt-4 border-t border-border-soft flex justify-end">
                  <Link
                    href={`/courses/${cert.courseSlug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-bold text-white hover:bg-electric transition"
                  >
                    <span>
                      {lang === "FR" ? "Voir la formation" : "View course"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
