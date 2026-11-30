"use client";

import React from "react";
import { BookOpen, Clock, Lightbulb, Sparkles } from "lucide-react";
import { UILanguage } from "@/types";

interface RichLessonArticleProps {
  content: string;
  lang?: UILanguage;
  compact?: boolean;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Tokenize **bold** and `inline code`
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold text-navy">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-md bg-electric-soft border border-electric/15 px-1.5 py-0.5 font-mono text-[0.85em] font-semibold text-electric"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function RichLessonArticle({
  content,
  lang = "FR",
  compact = false,
}: RichLessonArticleProps) {
  const trimmed = content.trim();
  if (!trimmed) return null;

  const wordCount = trimmed.split(/\s+/).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));

  const lines = trimmed.split("\n");
  const blocks: React.ReactNode[] = [];

  let i = 0;
  let keyCounter = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // 1. Fenced code block ```lang ... ```
    if (line.startsWith("```")) {
      const codeLang = line.slice(3).trim() || "code";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push(
        <div
          key={`block-${keyCounter++}`}
          className="my-4 rounded-xl overflow-hidden border border-navy/15 bg-navy text-slate-100 shadow-xs"
        >
          <div className="flex items-center justify-between px-4 py-2 bg-white/8 border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-300">
            <span>{codeLang}</span>
            <span>Proflink Snippet</span>
          </div>
          <pre className="p-4 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed">
            <code>{codeLines.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    // 2. Pedagogical Callout Blocks: [!RETENIR] / [!TAKEAWAY] or [!ASTUCE] / [!TIP]
    if (
      line.startsWith("[!RETENIR]") ||
      line.startsWith("[!TAKEAWAY]") ||
      line.startsWith("[!ASTUCE]") ||
      line.startsWith("[!TIP]")
    ) {
      const isTakeaway =
        line.startsWith("[!RETENIR]") || line.startsWith("[!TAKEAWAY]");
      const firstLineRest = line
        .replace(/^\[!(RETENIR|TAKEAWAY|ASTUCE|TIP)\]\s*/, "")
        .trim();
      const calloutLines: string[] = firstLineRest ? [firstLineRest] : [];
      i++;
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !lines[i].trim().startsWith("#") &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith("[!")
      ) {
        calloutLines.push(lines[i].trim());
        i++;
      }

      blocks.push(
        <div
          key={`block-${keyCounter++}`}
          className={`my-5 rounded-xl border-l-4 p-4 sm:p-5 space-y-2 ${
            isTakeaway
              ? "border-amber bg-amber-soft/75"
              : "border-electric bg-electric-soft/70"
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy">
            {isTakeaway ? (
              <>
                <Sparkles className="h-4 w-4 text-amber-hover shrink-0" />
                <span>
                  {lang === "FR"
                    ? "En résumé — Ce qu'il faut retenir"
                    : "Key Takeaways"}
                </span>
              </>
            ) : (
              <>
                <Lightbulb className="h-4 w-4 text-electric shrink-0" />
                <span>
                  {lang === "FR"
                    ? "Astuce & Conseil du Professeur"
                    : "Instructor Pro Tip"}
                </span>
              </>
            )}
          </div>
          <div className="space-y-1.5 text-sm text-navy leading-relaxed">
            {calloutLines.map((cl, idx) => (
              <p key={idx}>{renderInlineFormatting(cl)}</p>
            ))}
          </div>
        </div>
      );
      continue;
    }

    // 3. Heading H2 (## ) — OpenClassrooms style with electric left bar
    if (line.startsWith("## ")) {
      blocks.push(
        <h3
          key={`block-${keyCounter++}`}
          className="mt-7 first:mt-1 mb-3 pl-3.5 border-l-4 border-electric text-lg sm:text-xl font-extrabold text-navy leading-snug"
        >
          {line.slice(3)}
        </h3>
      );
      i++;
      continue;
    }

    // 4. Sub-heading H3 (### )
    if (line.startsWith("### ")) {
      blocks.push(
        <h4
          key={`block-${keyCounter++}`}
          className="mt-5 mb-2 text-base font-bold text-navy"
        >
          {line.slice(4)}
        </h4>
      );
      i++;
      continue;
    }

    // 5. Bullet list (- or • )
    if (line.startsWith("- ") || line.startsWith("• ")) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("• "))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`block-${keyCounter++}`}
          className="my-3 space-y-2 pl-1 text-sm sm:text-[15px] text-slate-700 leading-relaxed"
        >
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-electric shrink-0" />
              <span>{renderInlineFormatting(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // 6. Standard Paragraph
    blocks.push(
      <p
        key={`block-${keyCounter++}`}
        className="my-3 text-sm sm:text-[15px] text-slate-700 leading-[1.75]"
      >
        {renderInlineFormatting(line)}
      </p>
    );
    i++;
  }

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-soft text-xs text-slate-secondary">
          <span className="inline-flex items-center gap-1.5 font-bold text-electric bg-electric-soft px-2.5 py-1 rounded-lg">
            <BookOpen className="h-3.5 w-3.5" />
            {lang === "FR"
              ? "Support de cours écrit détaillé"
              : "Detailed Written Lesson"}
          </span>
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {lang === "FR"
              ? `Temps de lecture : ~${readingMinutes} min`
              : `Reading time: ~${readingMinutes} min`}
          </span>
        </div>
      )}

      <article className="max-w-none">{blocks}</article>
    </div>
  );
}

