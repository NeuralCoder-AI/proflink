"use client";

import { useState, FormEvent } from "react";
import { Bot, Lightbulb, Send, Sparkles, User as UserIcon } from "lucide-react";
import { Lesson, UILanguage } from "@/types";

interface AICoachPanelProps {
  courseTitle: string;
  lesson: Lesson;
  lang: UILanguage;
}

interface ChatMsg {
  id: string;
  sender: "ai" | "user";
  text: string;
}

export function AICoachPanel({
  courseTitle,
  lesson,
  lang,
}: AICoachPanelProps) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      sender: "ai",
      text:
        lang === "FR"
          ? `Bonjour ! Je suis Proflink AI Coach, ancré sur la leçon « ${lesson.title} ». Posez-moi une question ou utilisez un raccourci ci-dessous pour approfondir, résumer ou vous entraîner.`
          : `Hi! I'm Proflink AI Coach, grounded in "${lesson.title}". Ask me anything about this lesson or pick a quick action below!`,
    },
  ]);
  const [input, setInput] = useState("");

  const buildSmartAnswer = (promptType: string, rawQuery: string): string => {
    const cleanContent = (lesson.writtenContent || lesson.description)
      .replace(/\[!(RETENIR|TAKEAWAY|ASTUCE|TIP)\]/g, "")
      .replace(/```[\s\S]*?```/g, "")
      .replace(/#+ /g, "");

    const bullets = cleanContent
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.startsWith("- ") || l.length > 45)
      .slice(0, 4);

    if (promptType === "summary") {
      return lang === "FR"
        ? `Voici la synthèse essentielle de « ${lesson.title} » :\n\n` +
            (bullets.length > 0
              ? bullets.map((b) => (b.startsWith("-") ? b : `• ${b}`)).join("\n")
              : `• ${lesson.description}`) +
            `\n\n💡 Conseil : enregistrez les points clés dans votre onglet « Mes notes » pour les retrouver avant le quiz !`
        : `Here are the key takeaways from "${lesson.title}":\n\n` +
            (bullets.length > 0
              ? bullets.map((b) => (b.startsWith("-") ? b : `• ${b}`)).join("\n")
              : `• ${lesson.description}`);
    }

    if (promptType === "analogy") {
      return lang === "FR"
        ? `Imaginez « ${lesson.title} » comme le plan d'architecte d'un aéroport international :\n\n• Chaque module a une responsabilité claire afin d'éviter tout goulot d'étranglement quand le trafic triple.\n• Dans le cadre de « ${courseTitle} », appliquer cette structure dès le départ vous fait gagner des semaines de maintenance.`
        : `Think of "${lesson.title}" like the control tower of an international airport:\n\n• Clear separation of responsibilities prevents bottlenecks under peak load.\n• Applying this pattern early in "${courseTitle}" keeps your project maintainable at scale.`;
    }

    if (promptType === "quiz") {
      return lang === "FR"
        ? `Question d'auto-évaluation rapide sur « ${lesson.title} » :\n\n❓ Quel est l'objectif principal visé par ce module (${lesson.duration}) ?\n\nRéponse attendue : ${lesson.description}\n\nN'hésitez pas à me donner votre propre reformulation pour que je la valide !`
        : `Quick self-check on "${lesson.title}":\n\n❓ What is the core problem solved in this ${lesson.duration} lesson?\n\nTarget concept: ${lesson.description}`;
    }

    return lang === "FR"
      ? `Excellente question (« ${rawQuery} ») par rapport à la leçon « ${lesson.title} » !\n\nDans ce module, retenez particulièrement ceci : ${lesson.description}\n\n${
          bullets[0] ? `Point d'appui du cours écrit : ${bullets[0]}` : ""
        }\n\nSouhaitez-vous un exemple concret supplémentaire ou préparer cette question pour la prochaine session Live avec le professeur ?`
      : `Great question ("${rawQuery}") regarding "${lesson.title}"!\n\nCore principle from this module: ${lesson.description}\n\n${
          bullets[0] ? `From the written guide: ${bullets[0]}` : ""
        }`;
  };

  const triggerPrompt = (type: string, label: string) => {
    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: label,
    };
    const aiMsg: ChatMsg = {
      id: `a-${Date.now() + 1}`,
      sender: "ai",
      text: buildSmartAnswer(type, label),
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    triggerPrompt("custom", input.trim());
    setInput("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border-soft">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-electric text-white">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-navy">
              Proflink AI Coach
            </h3>
            <p className="text-[11px] text-slate-secondary">
              {lang === "FR"
                ? "Tuteur IA contextuel ancré sur le cours écrit & la vidéo active"
                : "Contextual AI tutor grounded in the active lesson"}
            </p>
          </div>
        </div>

        <span className="rounded-full bg-amber-soft border border-amber/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-hover">
          24/7 Instantané
        </span>
      </div>

      {/* Quick Action Prompts */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            type: "summary",
            fr: "✨ Résumer en points clés",
            en: "✨ Summarize key points",
          },
          {
            type: "analogy",
            fr: "💡 Expliquer avec une analogie simple",
            en: "💡 Explain with a simple analogy",
          },
          {
            type: "quiz",
            fr: "🎯 Me tester avec une question",
            en: "🎯 Quiz me on this lesson",
          },
        ].map((chip) => (
          <button
            key={chip.type}
            type="button"
            onClick={() =>
              triggerPrompt(
                chip.type,
                lang === "FR" ? chip.fr : chip.en
              )
            }
            className="rounded-xl border border-electric/25 bg-electric-soft/60 px-3 py-1.5 text-xs font-bold text-electric hover:bg-electric hover:text-white transition cursor-pointer"
          >
            {lang === "FR" ? chip.fr : chip.en}
          </button>
        ))}
      </div>

      {/* Conversation Thread */}
      <div className="max-h-80 overflow-y-auto space-y-3 rounded-xl border border-border-soft bg-surface-secondary/60 p-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2.5 ${
              m.sender === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white text-xs ${
                m.sender === "ai" ? "bg-electric" : "bg-navy"
              }`}
            >
              {m.sender === "ai" ? (
                <Bot className="h-4 w-4" />
              ) : (
                <UserIcon className="h-3.5 w-3.5" />
              )}
            </div>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm whitespace-pre-line leading-relaxed ${
                m.sender === "ai"
                  ? "bg-white border border-border-soft text-navy shadow-2xs"
                  : "bg-navy text-white"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Lightbulb className="h-4 w-4 text-amber absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              lang === "FR"
                ? "Posez n'importe quelle question sur cette leçon à l'IA Coach..."
                : "Ask AI Coach anything about this lesson..."
            }
            className="w-full rounded-xl border border-border-soft pl-10 pr-4 py-2.5 text-xs sm:text-sm text-navy focus:border-electric focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-4 py-2.5 text-xs font-bold text-white hover:bg-electric-hover transition cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{lang === "FR" ? "Demander" : "Ask"}</span>
        </button>
      </form>
    </div>
  );
}

