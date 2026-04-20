'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface CertificateItem {
  id: string;
  title: string;
  level: number;
  issuedAt: string;
  certNumber: string;
  pathId: string | null;
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];
const levelColors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function CertificatesPage() {
  const { user, loading: authLoading } = useAuth(true);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const fetchCertificates = useCallback(async () => {
    try {
      const res = await fetch('/api/certificates');
      const data = await res.json();
      if (data.success) setCertificates(data.certificates);
    } catch (e) {
      console.error('Failed to fetch certificates:', e);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchCertificates().finally(() => setLoading(false));
    }
  }, [user, fetchCertificates]);

  const handleDownload = async (cert: CertificateItem) => {
    setDownloading(cert.id);
    try {
      const res = await fetch(`/api/certificates/${cert.id}/pdf`);
      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificat-${cert.certNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download failed:', e);
    } finally {
      setDownloading(null);
    }
  };

  const handleShare = (cert: CertificateItem) => {
    const safeLevelIdx = Math.min(Math.max(cert.level, 0), levelLabels.length - 1);
    const text = `🏅 J'ai obtenu le certificat "${cert.title}" - Niveau ${cert.level} (${levelLabels[safeLevelIdx]}) sur TechPath Pro ! #TechPathPro`;
    if (navigator.share) {
      navigator.share({ title: 'Mon certificat TechPath Pro', text, url: `https://techpath.pro/verify/${cert.certNumber}` }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text)
        .then(() => { setShareToast(cert.id); setTimeout(() => setShareToast(null), 2000); })
        .catch(() => alert('Impossible de copier le lien'));
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Share toast */}
      {shareToast && (
        <div className="fixed top-4 right-4 z-50 px-6 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-lg">
          Lien copié dans le presse-papier !
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">Mes Certificats</h1>
        </div>
        <Link href="/paths" className="text-sm text-accent hover:text-accent-light transition">Continuer à apprendre →</Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Summary */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-bold mb-1">🏅 Vos certificats</h2>
              <p className="text-white/70">Chaque certificat valide vos compétences par domaine et par niveau. Téléchargez-les et partagez-les sur LinkedIn.</p>
            </div>
            <div className="text-center px-6 py-3 rounded-xl bg-white/10">
              <div className="text-3xl font-extrabold">{certificates.length}</div>
              <div className="text-xs text-white/60">Certificat{certificates.length !== 1 ? 's' : ''} obtenu{certificates.length !== 1 ? 's' : ''}</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🏅</div>
            <h2 className="text-xl font-bold text-primary mb-2">Aucun certificat encore</h2>
            <p className="text-text-light mb-6">Complétez des niveaux dans vos parcours pour obtenir des certificats professionnels.</p>
            <Link href="/paths" className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition">
              Explorer les parcours →
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <div key={cert.id} className="p-6 rounded-2xl bg-white border-2 border-accent/20 hover:border-accent/40 shadow-lg shadow-accent/5 transition-all group">
                {/* Certificate design */}
                <div className="relative p-8 rounded-xl border-2 border-dashed border-accent/30 bg-gradient-to-br from-accent/5 to-accent/10 mb-4 text-center">
                  <div className="text-5xl mb-3">🏅</div>
                  <h3 className="text-lg font-extrabold text-primary">{cert.title}</h3>
                  <div className="text-sm text-text-light mt-1">Niveau {cert.level} — {levelLabels[Math.min(Math.max(cert.level, 0), levelLabels.length - 1)] || 'N/A'}</div>
                  <div className="mt-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {levelLabels[Math.min(Math.max(cert.level, 0), levelLabels.length - 1)] || 'N/A'}
                  </div>
                </div>

                {/* Certificate details */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-text-light">Numéro</span>
                    <span className="font-mono text-primary font-medium">{cert.certNumber}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-light">Délivré le</span>
                    <span className="text-primary">{new Date(cert.issuedAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>

                {/* Progress indicator */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="w-6 h-2 rounded-full"
                          style={{
                            backgroundColor: i <= cert.level ? levelColors[Math.min(Math.max(cert.level, 0), levelColors.length - 1)] : '#E5E7EB',
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-text-light">N{cert.level}/N5</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-4 pt-4 border-t border-border flex gap-2">
                  <button
                    onClick={() => handleDownload(cert)}
                    disabled={downloading === cert.id}
                    className="flex-1 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {downloading === cert.id ? (
                      <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Génération...</>
                    ) : (
                      <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> Télécharger</>
                    )}
                  </button>
                  <button
                    onClick={() => handleShare(cert)}
                    className="px-4 py-2.5 rounded-xl border border-border text-primary text-sm font-medium hover:bg-bg transition flex items-center gap-1"
                    title="Partager"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                    Partager
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How to earn certificates */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <h2 className="text-lg font-bold text-primary mb-4">Comment obtenir des certificats ?</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Suivez un parcours', desc: 'Inscrivez-vous à un parcours et complétez les modules de chaque niveau.' },
              { step: '2', title: 'Complétez un niveau', desc: 'Terminez tous les modules d\'un niveau pour débloquer le certificat.' },
              { step: '3', title: 'Téléchargez et partagez', desc: 'Téléchargez votre certificat en SVG haute qualité et partagez-le sur LinkedIn.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent font-bold text-lg mb-3">{item.step}</div>
                <h3 className="font-bold text-primary text-sm mb-1">{item.title}</h3>
                <p className="text-xs text-text-light">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
