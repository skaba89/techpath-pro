import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Mentions Légales — TechPath Pro',
  description: 'Mentions légales de la plateforme TechPath Pro.',
};

export default function NoticesPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center">
        <Link href="/" className="text-sm text-text-light hover:text-primary transition">← Accueil</Link>
        <h1 className="text-lg font-bold text-primary ml-4">Mentions Légales</h1>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">1. Éditeur de la plateforme</h2>
        <p className="text-text-light leading-relaxed">
          TechPath Pro SAS, société par actions simplifiée au capital de 50 000 euros, immatriculée au Registre du Commerce et des Sociétés de Paris sous le numéro XXX XXX XXX. Siège social : Paris, France. Directeur de la publication : Le Président de TechPath Pro SAS. Contact : contact@techpath.pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">2. Hébergement</h2>
        <p className="text-text-light leading-relaxed">
          La plateforme TechPath Pro est hébergée par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Les données sont hébergées au sein de l&apos;Union européenne conformément aux exigences du RGPD.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">3. Propriété intellectuelle</h2>
        <p className="text-text-light leading-relaxed">
          L&apos;ensemble des contenus de la plateforme (textes, images, graphismes, logo, icônes, sons, logiciels, etc.) sont la propriété exclusive de TechPath Pro ou de ses partenaires et sont protégés par les lois françaises et internationales relatives à la propriété intellectuelle. Toute reproduction, représentation, modification, publication, adaptation de tout ou partie des éléments de la plateforme, quel que soit le moyen ou le procédé utilisé, est interdite sans l&apos;autorisation écrite préalable de TechPath Pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">4. Limitation de responsabilité</h2>
        <p className="text-text-light leading-relaxed">
          TechPath Pro s&apos;efforce de fournir des informations aussi précises que possible. Toutefois, elle ne pourra être tenue responsable des omissions, des inexactitudes et des carences dans la mise à jour, qu&apos;elles soient de son fait ou du fait des tiers partenaires qui lui fournissent ces informations. Les contenus pédagogiques sont fournis à titre informatif et ne sauraient se substituer à un avis professionnel. L&apos;obtention d&apos;une certification TechPath Pro ne garantit pas l&apos;obtention d&apos;un emploi ou d&apos;une certification externe.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">5. Liens hypertextes</h2>
        <p className="text-text-light leading-relaxed">
          La plateforme peut contenir des liens hypertextes vers d&apos;autres sites internet. TechPath Pro n&apos;exerce aucun contrôle sur le contenu de ces sites et décline toute responsabilité quant à leur contenu ou aux éventuels dommages résultant de leur consultation.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">6. Protection des données personnelles</h2>
        <p className="text-text-light leading-relaxed">
          Le traitement des données personnelles est décrit dans notre <Link href="/legal/privacy" className="text-accent hover:text-accent-light transition">Politique de Confidentialité</Link>. Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés, vous disposez d&apos;un droit d&apos;accès, de rectification, de suppression et de portabilité de vos données. Contact DPO : dpo@techpath.pro.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">7. Médiation</h2>
        <p className="text-text-light leading-relaxed">
          En cas de litige relatif à l&apos;interprétation ou l&apos;exécution des présentes mentions légales, le consommateur peut recourir à une médiation conventionnelle ou à tout mode alternatif de règlement des différends. Le médiateur de la consommation compétent peut être saisi conformément aux articles L.612-1 et suivants du Code de la consommation.
        </p>

        <h2 className="text-xl font-bold text-primary mt-8 mb-4">8. Droit applicable</h2>
        <p className="text-text-light leading-relaxed">
          Les présentes mentions légales sont régies par le droit français. En cas de litige, les tribunaux de Paris seront seuls compétents.
        </p>
      </main>
    </div>
  );
}
