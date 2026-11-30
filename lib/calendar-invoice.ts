export interface CalendarEventInput {
  title: string;
  description: string;
  startIso: string;
  durationMinutes: number;
  locationUrl: string;
}

function toCompactUtc(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

export function buildGoogleCalendarUrl(event: CalendarEventInput): string {
  const start = new Date(event.startIso);
  const safeStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(safeStart.getTime() + event.durationMinutes * 60 * 1000);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    details: `${event.description}\n\nLien direct : ${event.locationUrl}`,
    location: event.locationUrl,
    dates: `${toCompactUtc(safeStart)}/${toCompactUtc(end)}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(event: CalendarEventInput): void {
  const start = new Date(event.startIso);
  const safeStart = Number.isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(safeStart.getTime() + event.durationMinutes * 60 * 1000);

  const escapeText = (val: string) =>
    val.replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Proflink//Global Learning Platform//FR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:proflink-${Date.now()}@proflink.io`,
    `DTSTAMP:${toCompactUtc(new Date())}`,
    `DTSTART:${toCompactUtc(safeStart)}`,
    `DTEND:${toCompactUtc(end)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(
      `${event.description} — Rejoindre : ${event.locationUrl}`
    )}`,
    `LOCATION:${escapeText(event.locationUrl)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  const blob = new Blob([icsLines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `proflink-live-${event.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 32)}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatVideoTimestamp(seconds: number): string {
  const clean = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clean / 60);
  const secs = clean % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getStudentLevelInfo(
  xp: number,
  lang: "FR" | "EN"
): {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const thresholds = [
    { min: 0, max: 200, fr: "Apprenti Global", en: "Global Explorer" },
    { min: 200, max: 500, fr: "Praticien Actif", en: "Active Practitioner" },
    { min: 500, max: 1000, fr: "Spécialiste Certifié", en: "Certified Specialist" },
    { min: 1000, max: 2500, fr: "fellow Proflink", en: "Proflink Fellow" },
  ];

  const idx = thresholds.findIndex((t) => xp < t.max);
  const activeIdx = idx === -1 ? thresholds.length - 1 : idx;
  const tier = thresholds[activeIdx];
  const span = Math.max(1, tier.max - tier.min);
  const progressPercent = Math.min(
    100,
    Math.round(((xp - tier.min) / span) * 100)
  );

  return {
    level: activeIdx + 1,
    title: lang === "FR" ? tier.fr : tier.en,
    currentXp: xp,
    nextLevelXp: tier.max,
    progressPercent,
  };
}

