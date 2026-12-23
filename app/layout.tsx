import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ToastViewport } from "@/components/ui/ToastViewport";

export const metadata: Metadata = {
  title: {
    default: "Proflink — Plateforme Internationale de Cours en Ligne",
    template: "%s | Proflink",
  },
  description:
    "Apprenez auprès des meilleurs professeurs internationaux : cours vidéo HD, sessions Live Zoom & Google Meet, supports PDF, attestations vérifiables et paiements internationaux Stripe & PayPal.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Proflink",
    title: "Proflink — Plateforme Internationale de Cours en Ligne",
    description:
      "Cours vidéo HD, sessions Live interactives et attestations vérifiables avec les meilleurs experts internationaux.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proflink — International E-Learning Platform",
    description:
      "HD video courses, Live Zoom/Meet workshops & verifiable certificates.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-navy antialiased selection:bg-electric/15 selection:text-electric">
        <AppProvider>
          {children}
          <ToastViewport />
        </AppProvider>
      </body>
    </html>
  );
}
