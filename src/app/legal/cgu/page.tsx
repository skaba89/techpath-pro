import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Conditions Générales d\'Utilisation — TechPath Pro',
  description: 'Conditions Générales d\'Utilisation de la plateforme TechPath Pro.',
};

export default function CGUPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center">
        <Link href="/" className="text-sm text-text-light hover:text-primary transition">← Accueil</Link>
        <h1 className="text-lg font-bold text-primary ml-4">Conditions Générales d&apos;Utilisation</h1>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 prose prose-neutral">
        <p className="text-sm text-text-light mb-8">Dernière mise à jour : 1er janvier 2026</p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">1. Objet</h2>
        <p className="text-text-light leading-relaxed">
          Les présentes Conditions Générales d&apos;Utilisation (CGU) régissent l&apos;utilisation de la plateforme TechPath Pro, un service de formation technique en ligne édité par TechPath Pro SAS. En accédant à la plateforme, vous acceptez sans réserve les présentes CGU. TechPath Pro se réserve le droit de modifier les CGU à tout moment. Les modifications prennent effet dès leur publication sur la plateforme.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">2. Inscription et compte</h2>
        <p className="text-text-light leading-relaxed">
          L&apos;inscription à TechPath Pro est ouverte à toute personne physique âgée d&apos;au moins 16 ans. L&apos;utilisateur s&apos;engage à fournir des informations exactes lors de son inscription et à les mettre à jour en cas de changement. L&apos;utilisateur est responsable de la confidentialité de ses identifiants de connexion. Toute activité réalisée à partir de son compte est réputée effectuée par lui. En cas d&apos;utilisation non autorisée de son compte, l&apos;utilisateur doit en informer immédiatement TechPath Pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">3. Services proposés</h2>
        <p className="text-text-light leading-relaxed">
          TechPath Pro propose des parcours de formation technique structurés en domaines et niveaux, un assistant IA pédagogique, des exercices pratiques, des projets concrets, des certifications de compétences et un système de suivi de progression. Les fonctionnalités accessibles dépendent du plan d&apos;abonnement souscrit (Starter, Pro ou Enterprise). TechPath Pro se réserve le droit de faire évoluer le contenu et les fonctionnalités de la plateforme.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">4. Abonnements et paiement</h2>
        <p className="text-text-light leading-relaxed">
          Les abonnements sont facturés mensuellement ou annuellement selon la formule choisie. Le paiement est prélevé automatiquement en début de période. L&apos;utilisateur peut résilier son abonnement à tout moment, l&apos;annulation prenant effet à la fin de la période en cours. Aucun remboursement partiel n&apos;est effectué pour les périodes non consommées, sauf dans le cadre du droit de rétractation légal de 14 jours. Un essai gratuit de 14 jours peut être proposé pour le plan Pro, sans engagement.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">5. Propriété intellectuelle</h2>
        <p className="text-text-light leading-relaxed">
          L&apos;ensemble des contenus de la plateforme (cours, exercices, projets, documents, certifications, design) est la propriété exclusive de TechPath Pro ou de ses partenaires. Toute reproduction, distribution ou utilisation commerciale sans autorisation est interdite. L&apos;utilisateur conserve la propriété des documents qu&apos;il génère via la plateforme, mais accorde à TechPath Pro une licence non exclusive d&apos;utilisation à des fins d&apos;amélioration du service.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">6. Responsabilité</h2>
        <p className="text-text-light leading-relaxed">
          TechPath Pro fournit les services &quot;en l&apos;état&quot; et ne garantit pas de résultats spécifiques en termes d&apos;emploi ou de certification externe. La plateforme ne saurait être tenue responsable des interruptions de service dues à des cas de force majeure ou des opérations de maintenance. L&apos;utilisation des connaissances acquises sur la plateforme relève de la seule responsabilité de l&apos;utilisateur.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">7. Données personnelles</h2>
        <p className="text-text-light leading-relaxed">
          Le traitement des données personnelles est régi par notre Politique de confidentialité, conforme au RGPD. L&apos;utilisateur dispose d&apos;un droit d&apos;accès, de rectification, de suppression et de portabilité de ses données. Pour toute demande, contactez : dpo@techpath.pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">8. Droit applicable</h2>
        <p className="text-text-light leading-relaxed">
          Les présentes CGU sont soumises au droit français. Tout litige relatif à leur interprétation ou exécution sera soumis à la compétence exclusive des tribunaux de Paris, sous réserve des dispositions impératives applicables en matière de compétence juridictionnelle.
        </p>
      </main>
    </div>
  );
}
