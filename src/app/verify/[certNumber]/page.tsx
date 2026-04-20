'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface PathInfo {
  title: string;
  icon: string;
  color: string;
  domain: string;
}

interface CertificateData {
  certNumber: string;
  title: string;
  level: number;
  levelLabel: string;
  issuedAt: string;
  userName: string;
  path: PathInfo | null;
}

export default function VerifyCertificatePage() {
  const params = useParams();
  const certNumber = typeof params.certNumber === 'string'
    ? params.certNumber
    : Array.isArray(params.certNumber)
      ? params.certNumber[0]
      : '';

  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!certNumber) {
      setError('Numéro de certificat manquant');
      setLoading(false);
      return;
    }

    const fetchCertificate = async () => {
      try {
        const res = await fetch(`/api/certificates/verify/${encodeURIComponent(certNumber)}`);
        const data = await res.json();

        if (data.success && data.certificate) {
          setCertificate(data.certificate);
        } else {
          setError(data.message || 'Certificat non trouvé');
        }
      } catch {
        setError('Erreur lors de la vérification');
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, [certNumber]);

  const formatDate = (isoDate: string) => {
    return new Date(isoDate).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-light text-sm">Vérification du certificat…</p>
        </div>
      </div>
    );
  }

  if (error || !certificate) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="p-8 rounded-2xl bg-white border border-border shadow-lg text-center">
            {/* Error icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-error/10 mb-6">
              <svg className="w-8 h-8 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-2xl font-extrabold text-primary mb-2">Certificat non trouvé</h1>
            <p className="text-text-light mb-2">
              {error || 'Aucun certificat ne correspond à ce numéro.'}
            </p>
            {certNumber && (
              <p className="font-mono text-sm text-text-light/60 bg-bg rounded-lg px-3 py-2 inline-block mb-6">
                {certNumber}
              </p>
            )}
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
              >
                Découvrir TechPath Pro
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full space-y-6">
        {/* Verified badge header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success/10 mb-4">
            <svg className="w-10 h-10 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary">
            Certificat vérifié ✓
          </h1>
          <p className="text-text-light mt-1">Ce certificat est authentique et a été délivré par TechPath Pro</p>
        </div>

        {/* Certificate card */}
        <div className="rounded-2xl bg-white border-2 border-success/30 shadow-lg shadow-success/5 overflow-hidden">
          {/* Card header with gradient */}
          <div className="p-6 bg-gradient-to-r from-primary to-primary-light text-white text-center">
            <div className="text-4xl mb-2">🏅</div>
            <h2 className="text-xl font-extrabold">{certificate.title}</h2>
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-sm font-medium">
              Niveau {certificate.level} — {certificate.levelLabel}
            </div>
          </div>

          {/* Card body */}
          <div className="p-6 space-y-5">
            {/* Recipient */}
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-text-light font-medium uppercase tracking-wide">Bénéficiaire</p>
                <p className="text-base font-bold text-primary">{certificate.userName}</p>
              </div>
            </div>

            {/* Level details */}
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-text-light font-medium uppercase tracking-wide">Niveau de compétence</p>
                <p className="text-base font-bold text-primary">{certificate.levelLabel}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="w-8 h-2 rounded-full transition-colors"
                      style={{
                        backgroundColor: i <= certificate.level ? '#10B981' : '#E5E7EB',
                      }}
                    />
                  ))}
                  <span className="text-xs text-text-light ml-1">N{certificate.level}</span>
                </div>
              </div>
            </div>

            {/* Issue date */}
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs text-text-light font-medium uppercase tracking-wide">Date de délivrance</p>
                <p className="text-base font-bold text-primary">{formatDate(certificate.issuedAt)}</p>
              </div>
            </div>

            {/* Path info (if available) */}
            {certificate.path && (
              <div className="flex items-start gap-3">
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                  style={{ backgroundColor: certificate.path.color ? `${certificate.path.color}20` : '#E07A5F20' }}
                >
                  {certificate.path.icon || '📁'}
                </div>
                <div>
                  <p className="text-xs text-text-light font-medium uppercase tracking-wide">Parcours</p>
                  <p className="text-base font-bold text-primary">{certificate.path.title}</p>
                  {certificate.path.domain && (
                    <p className="text-sm text-text-light">{certificate.path.domain}</p>
                  )}
                </div>
              </div>
            )}

            {/* Certificate number */}
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between">
                <p className="text-xs text-text-light font-medium uppercase tracking-wide">Numéro de certificat</p>
                <p className="font-mono text-sm text-primary font-semibold bg-bg rounded-lg px-3 py-1.5">
                  {certificate.certNumber}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Authenticity notice */}
        <div className="p-4 rounded-2xl bg-success/5 border border-success/20 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-sm font-semibold text-success">Certificat authentique</span>
          </div>
          <p className="text-xs text-text-light">
            Ce certificat a été vérifié dans le registre officiel de TechPath Pro.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
          >
            Découvrir TechPath Pro
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
