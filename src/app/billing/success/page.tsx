'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

function SuccessContent() {
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth(false);
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setStatus('error');
      return;
    }

    // Refresh user data to get updated plan
    const refresh = async () => {
      try {
        await refreshUser();
        setStatus('success');
      } catch {
        setStatus('success'); // Still show success even if refresh fails
      }
    };

    // Small delay to let Stripe webhook process
    const timer = setTimeout(refresh, 2000);
    return () => clearTimeout(timer);
  }, [searchParams, refreshUser]);

  return (
    <div className="max-w-md w-full text-center">
      {status === 'loading' && (
        <>
          <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-primary mb-2">Vérification du paiement...</h1>
          <p className="text-text-light">Nous confirmons votre abonnement. Un instant svp.</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-primary mb-2">Paiement réussi ! 🎉</h1>
          <p className="text-text-light mb-6">
            Votre abonnement est maintenant actif. Vous avez accès à toutes les fonctionnalités de votre plan.
          </p>
          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="block w-full py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20"
            >
              Accéder au Dashboard →
            </Link>
            <Link
              href="/paths"
              className="block w-full py-3 rounded-xl bg-primary/5 text-primary font-semibold hover:bg-primary/10 transition"
            >
              Explorer les parcours
            </Link>
          </div>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-primary mb-2">Session introuvable</h1>
          <p className="text-text-light mb-6">
            Nous n&apos;avons pas pu vérifier votre paiement. Si le paiement a été effectué, votre abonnement sera activé automatiquement.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
          >
            Retour au Dashboard →
          </Link>
        </>
      )}
    </div>
  );
}

export default function BillingSuccessPage() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <Suspense
        fallback={
          <div className="max-w-md w-full text-center">
            <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-primary mb-2">Chargement...</h1>
          </div>
        }
      >
        <SuccessContent />
      </Suspense>
    </div>
  );
}
