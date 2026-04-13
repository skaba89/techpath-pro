import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Politique de Confidentialité — TechPath Pro',
  description: 'Politique de confidentialité et protection des données personnelles de TechPath Pro.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center">
        <Link href="/" className="text-sm text-text-light hover:text-primary transition">← Accueil</Link>
        <h1 className="text-lg font-bold text-primary ml-4">Politique de Confidentialité</h1>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <p className="text-sm text-text-light mb-8">Dernière mise à jour : 1er janvier 2026</p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">1. Responsable du traitement</h2>
        <p className="text-text-light leading-relaxed">
          Le responsable du traitement des données personnelles est TechPath Pro SAS, société par actions simplifiée au capital de 50 000 euros, immatriculée au RCS de Paris sous le numéro XXX XXX XXX, dont le siège social est situé à Paris, France. Pour toute question relative à la présente politique, vous pouvez nous contacter à l&apos;adresse : dpo@techpath.pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">2. Données collectées</h2>
        <p className="text-text-light leading-relaxed mb-4">
          Nous collectons les données suivantes dans le cadre de la fourniture de nos services :
        </p>
        <ul className="list-disc pl-6 space-y-2 text-text-light">
          <li><strong className="text-primary">Données d&apos;inscription</strong> : nom, prénom, adresse email, mot de passe (chiffré), plan d&apos;abonnement choisi</li>
          <li><strong className="text-primary">Données d&apos;utilisation</strong> : progression dans les parcours, modules complétés, scores aux quiz, temps passé, streaks, badges obtenus</li>
          <li><strong className="text-primary">Données de paiement</strong> : informations de facturation (traitées par Stripe, nous ne stockons pas les numéros de carte)</li>
          <li><strong className="text-primary">Données techniques</strong> : adresse IP, type de navigateur, système d&apos;exploitation, logs de connexion</li>
          <li><strong className="text-primary">Données de communication</strong> : messages échangés avec l&apos;assistant IA, demandes de support</li>
        </ul>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">3. Finalités du traitement</h2>
        <p className="text-text-light leading-relaxed">
          Vos données sont traitées pour : la fourniture et l&apos;amélioration des services, la personnalisation de votre expérience d&apos;apprentissage, le suivi de votre progression et la délivrance de certificats, la gestion de votre abonnement et de la facturation, l&apos;envoi de notifications pédagogiques et de rappels de streak, l&apos;analyse statistique anonymisée pour améliorer la plateforme, et le respect de nos obligations légales.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">4. Base légale</h2>
        <p className="text-text-light leading-relaxed">
          Le traitement de vos données repose sur : l&apos;exécution du contrat d&apos;abonnement (art. 6(1)(b) RGPD), votre consentement pour les communications marketing (art. 6(1)(a) RGPD), notre intérêt légitime pour l&apos;amélioration du service (art. 6(1)(f) RGPD), et nos obligations légales (art. 6(1)(c) RGPD). Vous pouvez retirer votre consentement à tout moment sans affecter la licéité du traitement antérieur.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">5. Durée de conservation</h2>
        <p className="text-text-light leading-relaxed">
          Les données sont conservées pendant la durée de votre abonnement, puis supprimées dans un délai de 12 mois après la fin de la relation contractuelle, sauf obligation légale contraire. Les données de facturation sont conservées pendant 10 ans conformément aux obligations comptables. Les données anonymisées à des fins statistiques peuvent être conservées indéfiniment.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">6. Vos droits</h2>
        <p className="text-text-light leading-relaxed mb-4">
          Conformément au RGPD, vous disposez des droits suivants :
        </p>
        <ul className="list-disc pl-6 space-y-2 text-text-light">
          <li><strong className="text-primary">Droit d&apos;accès</strong> : obtenir une copie de vos données personnelles</li>
          <li><strong className="text-primary">Droit de rectification</strong> : corriger des données inexactes</li>
          <li><strong className="text-primary">Droit à l&apos;effacement</strong> : demander la suppression de vos données</li>
          <li><strong className="text-primary">Droit à la portabilité</strong> : recevoir vos données dans un format structuré</li>
          <li><strong className="text-primary">Droit d&apos;opposition</strong> : vous opposer au traitement pour des raisons légitimes</li>
          <li><strong className="text-primary">Droit à la limitation</strong> : demander la limitation du traitement</li>
        </ul>
        <p className="text-text-light leading-relaxed mt-4">
          Pour exercer ces droits, contactez-nous à dpo@techpath.pro. Vous pouvez également déposer une réclamation auprès de la CNIL (cnil.fr).
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">7. Sécurité</h2>
        <p className="text-text-light leading-relaxed">
          Nous mettons en œuvre des mesures techniques et organisationnelles appropriées pour protéger vos données : chiffrement des données en transit (HTTPS/TLS), chiffrement des mots de passe (bcrypt), authentification par JWT avec cookies httpOnly, accès restreint aux données personnelles, audits de sécurité réguliers. En cas de violation de données susceptible d&apos;affecter vos droits, nous vous en informerons dans les 72 heures.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">8. Cookies</h2>
        <p className="text-text-light leading-relaxed">
          TechPath Pro utilise des cookies essentiels au fonctionnement du service (cookie de session auth), et des cookies d&apos;analyse anonymisée. Aucun cookie publicitaire n&apos;est utilisé. Vous pouvez gérer vos préférences de cookies dans les paramètres de votre navigateur.
        </p>
      </main>
    </div>
  );
}
