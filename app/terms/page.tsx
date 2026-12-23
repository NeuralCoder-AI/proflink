import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation & de Vente (CGV)",
  description:
    "Conditions générales d'utilisation, de vente et de rémunération des formateurs sur la plateforme internationale Proflink.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-slate-secondary">
        <h1 className="text-3xl font-extrabold text-navy">
          Conditions Générales d&apos;Utilisation &amp; de Vente (CGV)
        </h1>
        <p className="text-xs text-slate-400">Dernière mise à jour : Décembre 2026</p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">1. Objet</h2>
          <p className="text-sm leading-relaxed">
            Proflink est une plateforme internationale de formation en ligne mettant en relation des
            formateurs indépendants vérifiés et des apprenants via des cours vidéo à la demande, des
            supports PDF téléchargeables et des sessions Live interactives (Zoom / Google Meet).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">2. Paiements internationaux &amp; Devises</h2>
          <p className="text-sm leading-relaxed">
            Les paiements sont traités de manière sécurisée exclusivement via nos prestataires
            internationaux certifiés PCI-DSS : Stripe (carte bancaire, Apple Pay, Google Pay) et
            PayPal. L&apos;accès au contenu payant est activé immédiatement après confirmation du
            paiement.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">3. Propriété intellectuelle</h2>
          <p className="text-sm leading-relaxed">
            Chaque formateur conserve la propriété intellectuelle de ses cours et accorde à
            l&apos;élève inscrit une licence personnelle, non transférable et non commerciale
            d&apos;accès au contenu. Toute redistribution ou revente sans autorisation écrite est
            interdite.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
