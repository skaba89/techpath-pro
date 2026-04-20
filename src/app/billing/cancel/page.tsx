'use client';

import Link from 'next/link';

export default function BillingCancelPage() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-orange-100 flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-primary mb-2">Paiement annulé</h1>
        <p className="text-text-light mb-6">
          Vous avez annulé le processus de paiement. Votre abonnement n&apos;a pas été modifié.
          Vous pouvez réessayer à tout moment depuis la page d&apos;abonnement.
        </p>
        <div className="space-y-3">
          <Link
            href="/subscription"
            className="block w-full py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20"
          >
            Retour aux abonnements →
          </Link>
          <Link
            href="/dashboard"
            className="block w-full py-3 rounded-xl bg-primary/5 text-primary font-semibold hover:bg-primary/10 transition"
          >
            Retour au Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
