import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="text-8xl mb-6">🔍</div>
        <h1 className="text-6xl font-extrabold text-primary mb-4">404</h1>
        <h2 className="text-2xl font-bold text-primary mb-3">Page non trouvée</h2>
        <p className="text-text-light text-lg mb-8 leading-relaxed">
          La page que vous cherchez n&apos;existe pas ou a été déplacée.
          Peut-être devriez-vous retourner à l&apos;accueil ou explorer nos parcours de formation.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-light transition"
          >
            ← Retour à l&apos;accueil
          </Link>
          <Link
            href="/paths"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20"
          >
            Explorer les parcours
          </Link>
        </div>
      </div>
    </div>
  );
}
