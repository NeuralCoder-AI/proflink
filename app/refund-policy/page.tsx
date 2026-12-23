import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Politique de Remboursement",
  description:
    "Garantie satisfait ou remboursé de 30 jours sur les formations en ligne Proflink.",
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6 text-slate-secondary">
        <h1 className="text-3xl font-extrabold text-navy">
          Politique de Remboursement (Garantie 30 jours)
        </h1>
        <p className="text-xs text-slate-400">Dernière mise à jour : Décembre 2026</p>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">1. Conditions d&apos;éligibilité</h2>
          <p className="text-sm leading-relaxed">
            Tout élève peut demander un remboursement intégral dans les 30 jours calendaires suivant
            l&apos;achat d&apos;un cours, à condition que sa progression soit inférieure à 30 % et
            qu&apos;aucune attestation de réussite n&apos;ait été délivrée.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-navy">2. Délai &amp; Procédure</h2>
          <p className="text-sm leading-relaxed">
            Pour initier un remboursement, envoyez votre référence de transaction (format{" "}
            <span className="font-mono font-semibold text-navy">PRF-YYYY-XXXXXX</span>) à{" "}
            <span className="font-semibold text-navy">support@proflink.io</span>. Le remboursement
            est recrédité sur le moyen de paiement d&apos;origine (Stripe ou PayPal) sous 5 à 10
            jours ouvrés.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
