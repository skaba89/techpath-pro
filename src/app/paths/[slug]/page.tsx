'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { paths, levelLabels, getModulesForPath } from '@/lib/data';

export default function PathDetailPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const [activeLevel, setActiveLevel] = useState(0);
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  if (!user) return null;

  const pathData = paths.find(p => p.slug === slug);
  if (!pathData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="text-6xl mb-4">🤷</div>
          <h1 className="text-2xl font-bold text-primary mb-2">Parcours non trouvé</h1>
          <Link href="/paths" className="text-accent hover:text-accent-light transition">← Retour aux parcours</Link>
        </div>
      </div>
    );
  }

  const modules = getModulesForPath(pathData.id, activeLevel);
  const typeIcons: Record<string, string> = { lesson: '📖', exercise: '🎯', project: '💻', quiz: '❓' };
  const typeLabels: Record<string, string> = { lesson: 'Leçon', exercise: 'Exercice', project: 'Projet', quiz: 'Quiz' };

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/paths" className="text-sm text-text-light hover:text-primary transition">← Parcours</Link>
          <h1 className="text-lg font-bold text-primary">{pathData.icon} {pathData.title}</h1>
        </div>
        <button onClick={() => { localStorage.removeItem('techpath_user'); router.push('/'); }} className="text-sm text-text-light hover:text-accent transition">Déconnexion</button>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Path hero */}
        <div className="p-8 rounded-2xl text-white" style={{ background: `linear-gradient(135deg, ${pathData.color}, ${pathData.color}dd)` }}>
          <div className="text-6xl mb-4">{pathData.icon}</div>
          <h1 className="text-3xl font-extrabold mb-3">{pathData.title}</h1>
          <p className="text-white/80 mb-6 max-w-xl">{pathData.description}</p>
          <div className="flex flex-wrap gap-4">
            <div className="px-4 py-2 rounded-xl bg-white/20">
              <div className="text-xs text-white/70">Niveaux</div>
              <div className="font-bold">{pathData.levelCount}</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-white/20">
              <div className="text-xs text-white/70">Durée</div>
              <div className="font-bold">{pathData.durationWeeks} semaines</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-white/20">
              <div className="text-xs text-white/70">Modules</div>
              <div className="font-bold">{pathData.modulesCount}</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-white/20">
              <div className="text-xs text-white/70">Difficulté</div>
              <div className="font-bold">{pathData.difficulty}</div>
            </div>
          </div>
        </div>

        {/* Level tabs */}
        <div>
          <h2 className="text-lg font-bold text-primary mb-4">Niveaux de progression</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {levelLabels.map((label, i) => (
              <button
                key={i}
                onClick={() => setActiveLevel(i)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${activeLevel === i ? 'bg-primary text-white shadow-lg' : 'bg-white text-text-light border border-border hover:border-primary/30'}`}
              >
                N{i} — {label}
              </button>
            ))}
          </div>
        </div>

        {/* Level description */}
        <div className="p-5 rounded-2xl bg-white border border-border">
          <h3 className="font-bold text-primary mb-2">Niveau {activeLevel} — {levelLabels[activeLevel]}</h3>
          <p className="text-sm text-text-light">
            {activeLevel === 0 && `Découvrez les fondamentaux de ${pathData.title}. Ce niveau vous donne une vue d'ensemble du domaine et de ses enjeux.`}
            {activeLevel === 1 && `Acquérez les bases solides de ${pathData.title}. Apprenez les concepts essentiels et les premiers outils.`}
            {activeLevel === 2 && `Mettez en pratique vos connaissances ${pathData.title}. Travaillez sur des cas concrets et des projets guidés.`}
            {activeLevel === 3 && `Approfondissez vos compétences en ${pathData.title}. Maîtrisez les concepts avancés et les bonnes pratiques.`}
            {activeLevel === 4 && `Passez en production avec ${pathData.title}. Architecture, optimisation, sécurité et industrialisation.`}
            {activeLevel === 5 && `Devenez expert ${pathData.title}. Leadership technique, stratégie et préparation mission client.`}
          </p>
        </div>

        {/* Modules list */}
        <div>
          <h2 className="text-lg font-bold text-primary mb-4">Modules — Niveau {activeLevel}</h2>
          <div className="space-y-3">
            {modules.map((mod, i) => (
              <Link key={mod.id} href={`/learn/${mod.id}`} className="flex items-center gap-4 p-4 rounded-xl bg-white border border-border hover:border-accent/20 hover:shadow-sm transition group">
                <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center font-bold text-primary text-sm shrink-0">{i + 1}</div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-primary group-hover:text-accent transition truncate">{mod.title}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-text-light">{typeIcons[mod.type]} {typeLabels[mod.type]}</span>
                    <span className="text-xs text-text-light">{mod.durationMin} min</span>
                  </div>
                </div>
                {mod.completed ? (
                  <span className="px-3 py-1 rounded-full bg-success/10 text-success text-xs font-medium">Complété</span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-primary/5 text-text-light text-xs font-medium group-hover:bg-accent/10 group-hover:text-accent transition">Commencer →</span>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* Prerequisites */}
        <div className="p-5 rounded-2xl bg-white border border-border">
          <h3 className="font-bold text-primary mb-3">Prérequis</h3>
          <div className="space-y-2 text-sm text-text-light">
            {activeLevel === 0 ? (
              <p>Aucun prérequis — ce niveau est accessible à tous.</p>
            ) : (
              <p>Maîtrise des compétences du Niveau {activeLevel - 1} ({levelLabels[activeLevel - 1]}).</p>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center py-8">
          <button className="px-8 py-4 rounded-xl bg-accent text-white font-bold text-lg hover:bg-accent-light transition shadow-xl shadow-accent/25">
            Commencer ce parcours →
          </button>
        </div>
      </main>
    </div>
  );
}
