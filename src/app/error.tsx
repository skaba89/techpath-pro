'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center p-8 max-w-md">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-primary mb-3">Une erreur est survenue</h2>
        <p className="text-text-light mb-6">
          {error.message || 'Une erreur inattendue s\'est produite. Veuillez réessayer.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
          >
            Réessayer
          </button>
          <a
            href="/dashboard"
            className="px-6 py-3 rounded-xl bg-primary/5 text-primary font-semibold hover:bg-primary/10 transition"
          >
            Retour au dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
