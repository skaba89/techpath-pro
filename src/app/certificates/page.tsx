'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
}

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
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  const fetchCertificates = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/certificates', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setCertificates(data.certificates);
    } catch (e) {
      console.error('Failed to fetch certificates:', e);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchCertificates(user.id).finally(() => setLoading(false));
    }
  }, [user, fetchCertificates]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-bg">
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
              <p className="text-white/70">Chaque certificat valide vos compétences par domaine et par niveau.</p>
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
            <p className="text-text-light mb-6">Complétez des niveaux dans vos parcours pour obtenir des certificats.</p>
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
                  <div className="text-sm text-text-light mt-1">Niveau {cert.level} — {levelLabels[cert.level] || 'N/A'}</div>
                  <div className="mt-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {levelLabels[cert.level] || 'N/A'}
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
                            backgroundColor: i <= cert.level ? levelColors[cert.level] : '#E5E7EB',
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-text-light">N{cert.level}/N5</span>
                  </div>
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
              { step: '3', title: 'Recevez votre certificat', desc: 'Votre certificat est automatiquement généré et ajouté à votre profil.' },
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
