import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ToastViewport } from "@/components/ui/ToastViewport";
import { DemoRoleSwitcher } from "@/components/ui/DemoRoleSwitcher";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Proflink — Plateforme Internationale de Cours en Ligne & Sessions Live",
  description:
    "Apprenez auprès de professeurs internationaux d'excellence en cours vidéo préenregistrés et sessions interactives en direct.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-surface text-navy antialiased">
        <AppProvider>
          {children}
          <ToastViewport />
          <DemoRoleSwitcher />
        </AppProvider>
      </body>
    </html>
  );
}

