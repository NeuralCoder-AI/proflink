"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Lesson, UILanguage } from "@/types";

interface InteractiveQuizPlayerProps {
  lesson: Lesson;
  bestScore?: number;
  lang: UILanguage;
  onCompleteQuiz: (scorePercent: number, passed: boolean) => void;
}

export function InteractiveQuizPlayer({
  lesson,
  bestScore,
  lang,
  onCompleteQuiz,
}: InteractiveQuizPlayerProps) {
  const questions = lesson.quizQuestions || [];
  const passingThreshold = lesson.passingScorePercent || 70;

  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-secondary">
        {lang === "FR"
          ? "Aucune question configurée pour ce quiz."
          : "No questions configured for this quiz."}
      </div>
    );
  }

  const correctCount = questions.reduce((acc, q) => {
    return selectedAnswers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);
  const scorePercent = Math.round((correctCount / questions.length) * 100);
  const passed = scorePercent >= passingThreshold;

  const handleValidate = () => {
    setSubmitted(true);
    onCompleteQuiz(scorePercent, passed);
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="p-6 sm:p-8 bg-surface-secondary/50 space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl bg-navy text-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber">
            <HelpCircle className="h-4 w-4" />
            {lang === "FR"
              ? `Quiz interactif autocorrigé · ${questions.length} questions`
              : `Autocorrected Interactive Quiz · ${questions.length} questions`}
          </span>
          <h3 className="text-lg font-extrabold">{lesson.title}</h3>
          <p className="text-xs text-slate-300">
            {lang === "FR"
              ? `Score minimum requis : ${passingThreshold}% · Réussite = +50 XP`
              : `Minimum passing score: ${passingThreshold}% · Pass = +50 XP`}
          </p>
        </div>

        {bestScore !== undefined && (
          <div className="rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-right">
            <p className="text-[10px] uppercase tracking-wider text-slate-300">
              {lang === "FR" ? "Meilleur score" : "Best Score"}
            </p>
            <p className="text-xl font-extrabold text-amber">{bestScore}%</p>
          </div>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const userChoice = selectedAnswers[q.id];
          const isCorrect = userChoice === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-xl border border-border-soft bg-white p-5 space-y-3.5 shadow-2xs"
            >
              <p className="text-sm sm:text-base font-bold text-navy">
                {qIdx + 1}. {q.question}
              </p>

              <div className="space-y-2">
                {q.options.map((opt, optIdx) => {
                  const chosen = userChoice === optIdx;
                  let styleClass =
                    "border-border-soft bg-surface-secondary/50 text-navy hover:border-electric";

                  if (submitted) {
                    if (optIdx === q.correctIndex) {
                      styleClass =
                        "border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold";
                    } else if (chosen && !isCorrect) {
                      styleClass =
                        "border-rose-300 bg-rose-50 text-rose-900";
                    }
                  } else if (chosen) {
                    styleClass =
                      "border-electric bg-electric-soft/70 text-electric font-semibold";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({
                          ...prev,
                          [q.id]: optIdx,
                        }))
                      }
                      className={`w-full text-left rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-center justify-between gap-3 transition cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {submitted && optIdx === q.correctIndex && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      {submitted && chosen && !isCorrect && (
                        <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div
                  className={`rounded-lg p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-soft text-navy"
                  }`}
                >
                  <strong>
                    {isCorrect
                      ? lang === "FR"
                        ? "Exact ! "
                        : "Correct! "
                      : lang === "FR"
                      ? "Explication pédagogique : "
                      : "Explanation: "}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit or Result Summary */}
      {!submitted ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={Object.keys(selectedAnswers).length < questions.length}
            onClick={handleValidate}
            className="inline-flex items-center gap-2 rounded-xl bg-electric px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-electric-hover disabled:opacity-50 transition cursor-pointer"
          >
            <Award className="h-4 w-4" />
            <span>
              {lang === "FR"
                ? "Valider mes réponses & Calculer mon score"
                : "Submit Quiz Answers"}
            </span>
          </button>
        </div>
      ) : (
        <div
          className={`rounded-xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            passed
              ? "border-emerald-200 bg-emerald-50"
              : "border-amber/40 bg-amber-soft"
          }`}
        >
          <div>
            <p className="text-base font-extrabold text-navy">
              {lang === "FR" ? "Score obtenu :" : "Your Score:"} {scorePercent}%
              ({correctCount}/{questions.length})
            </p>
            <p className="text-xs text-slate-secondary mt-0.5">
              {passed
                ? lang === "FR"
                  ? "Bravo ! Vous avez dépassé le seuil requis et validé ce module."
                  : "Great job! You passed the threshold and completed this module."
                : lang === "FR"
                ? "Lisez les explications sous chaque question puis retentez votre chance."
                : "Review the explanations above and try again."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-light transition cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>
              {lang === "FR" ? "Recommencer le quiz" : "Retry Quiz"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

