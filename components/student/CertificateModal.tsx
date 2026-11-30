"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  Printer,
  QrCode,
  Share2,
  X,
} from "lucide-react";
import { Course } from "@/types";
import { useApp } from "@/context/AppContext";

interface CertificateModalProps {
  open: boolean;
  course: Course;
  onClose: () => void;
}

export function CertificateModal({
  open,
  course,
  onClose,
}: CertificateModalProps) {
  const { usersByRole, lang, showToast } = useApp();

  if (!open) return null;

  const student = usersByRole.student;
  const certId = `CERT-PRF-${course.id.toUpperCase()}-2026`;
  const verifyPath = `/verify/${certId}`;
  const fullVerifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${verifyPath}`
      : `https://proflink.io${verifyPath}`;

  const linkedInUrl = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
    course.title
  )}&organizationName=Proflink&issueYear=2026&issueMonth=11&certId=${encodeURIComponent(
    certId
  )}&certUrl=${encodeURIComponent(fullVerifyUrl)}`;

  const issuedDate = new Intl.DateTimeFormat(
    lang === "FR" ? "fr-FR" : "en-US",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  ).format(new Date());

  const handleCopyVerifyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(fullVerifyUrl);
      showToast(
        lang === "FR"
          ? "Lien public de vérification copié dans le presse-papiers !"
          : "Public verification URL copied to clipboard!"
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-navy/65 backdrop-blur-xs print:hidden"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden my-auto">
        {/* Top Modal Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-navy text-white print:hidden">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
            <Award className="h-4 w-4 text-amber" />
            <span>
              {lang === "FR"
                ? "Certificat Officiel Vérifiable"
                : "Verifiable Official Certificate"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A66C2] px-3 py-1.5 text-xs font-bold text-white hover:opacity-95 transition"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>

            <Link
              href={verifyPath}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/25 transition"
            >
              <ExternalLink className="h-3.5 w-3.5 text-amber" />
              <span>
                {lang === "FR" ? "Page recruteur" : "Verify Page"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric-hover transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>
                {lang === "FR" ? "Imprimer / PDF" : "Print / PDF"}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1 text-slate-300 hover:text-white cursor-pointer"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Certificate Canvas */}
        <div className="p-5 sm:p-8 bg-surface-secondary">
          <div className="relative rounded-2xl border-[6px] border-double border-navy bg-white p-6 sm:p-12 text-center shadow-inner overflow-hidden">
            <div className="pointer-events-none absolute -top-12 -left-12 h-32 w-32 rounded-full bg-amber/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-electric/15 blur-2xl" />

            <div className="flex justify-center">
              <Image
                src="/logo.png"
                alt="Proflink"
                width={176}
                height={88}
                className="h-12 w-auto object-contain mix-blend-multiply"
              />
            </div>

            <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.25em] text-amber-hover">
              {lang === "FR"
                ? "Attestation Internationale de Réussite"
                : "International Certificate of Achievement"}
            </p>

            <p className="mt-4 text-xs sm:text-sm text-slate-secondary">
              {lang === "FR"
                ? "Proflink certifie par la présente que"
                : "This is to certify that"}
            </p>

            <h2 className="mt-2 text-2xl sm:text-4xl font-extrabold text-navy tracking-tight">
              {student.name}
            </h2>

            <div className="mx-auto my-4 h-0.5 w-24 bg-amber" />

            <p className="text-xs sm:text-sm text-slate-secondary max-w-lg mx-auto">
              {lang === "FR"
                ? "a suivi et validé avec succès 100 % des modules pédagogiques et évaluations de la formation :"
                : "has successfully completed 100% of the curriculum and assessments for:"}
            </p>

            <h3 className="mt-3 text-lg sm:text-2xl font-extrabold text-electric max-w-xl mx-auto leading-snug">
              {course.title}
            </h3>

            <p className="mt-2 text-xs font-semibold text-slate-secondary">
              {lang === "FR" ? "Volume horaire validé :" : "Total duration:"}{" "}
              {course.totalDuration} · {course.category}
            </p>

            {/* Signatures & QR Verification */}
            <div className="mt-10 pt-6 border-t border-border-soft grid grid-cols-1 sm:grid-cols-3 gap-6 items-center text-xs">
              <div className="text-center sm:text-left">
                <p className="font-bold text-navy">{issuedDate}</p>
                <p className="text-slate-secondary mt-0.5">
                  {lang === "FR" ? "Date de délivrance" : "Date Issued"}
                </p>
              </div>

              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleCopyVerifyLink}
                  className="group inline-flex flex-col items-center gap-1 cursor-pointer"
                  title="Copier l'URL de vérification"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-soft border-2 border-amber text-navy group-hover:scale-105 transition">
                    <QrCode className="h-6 w-6" />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-electric underline">
                    {certId}
                  </span>
                </button>
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold mt-0.5">
                  <CheckCircle2 className="h-3 w-3" />
                  proflink.io/verify/{certId}
                </span>
              </div>

              <div className="text-center sm:text-right">
                <p className="font-bold italic text-navy text-sm">
                  {course.instructor.name}
                </p>
                <p className="text-slate-secondary mt-0.5">
                  {lang === "FR"
                    ? "Professeur Référent Proflink"
                    : "Lead Instructor"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
