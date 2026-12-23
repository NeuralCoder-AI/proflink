import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Politique de Confidentialité & RGPD",
  description:
    "Comment Proflink protège vos données personnelles, vos informations de paiement et vos droits RGPD.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-slate-secondary">
        <h1 className="text-3xl font-extrabold text-navy">
          Politique de Confidentialité &amp; Protection des Données (RGPD)
        </h1>
        <p className="text-xs text-slate-400">Dernière mise à jour : Décembre 2026</p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">1. Données collectées</h2>
          <p className="text-sm leading-relaxed">
            Nous collectons uniquement les données nécessaires à la fourniture du service : nom,
            adresse e-mail, pays, fuseau horaire, progression pédagogique, notes de cours et
            historique de facturation. Aucune donnée bancaire complète n&apos;est stockée sur nos
            serveurs (traitement délégué à Stripe et PayPal).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">2. Sécurité &amp; Conservation</h2>
          <p className="text-sm leading-relaxed">
            Les mots de passe sont chiffrés via PBKDF2/Argon2 côté serveur, les sessions utilisent
            des jetons JWT à durée de vie limitée avec révocation sur déconnexion, et toutes les
            communications sont chiffrées en HTTPS/TLS.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">3. Vos droits</h2>
          <p className="text-sm leading-relaxed">
            Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification, de
            portabilité et de suppression de votre compte. Contactez notre DPO à{" "}
            <span className="font-semibold text-navy">privacy@proflink.io</span>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
