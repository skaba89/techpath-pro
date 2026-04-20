'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface PathData {
  id: string;
  slug: string;
  title: string;
  domain: string;
  category: string;
  description: string;
  icon: string;
  levelCount: number;
  durationWeeks: number;
  difficulty: string;
  modulesCount: number;
  color: string;
  modulesByLevel: Record<number, ModuleItem[]>;
}

interface ModuleItem {
  id: string;
  title: string;
  type: string;
  level: number;
  durationMin: number;
  order: number;
  content: string | null;
}

interface UserModuleProgress {
  moduleId: string;
  status: string;
}

const levelLabels = [
  'Découverte',
  'Débutant',
  'Junior',
  'Intermédiaire',
  'Avancé',
  'Expert / Mission-ready',
];

const levelDescriptions = [
  'Découvrez les fondamentaux. Ce niveau vous donne une vue d\'ensemble du domaine et de ses enjeux.',
  'Acquérez les bases solides. Apprenez les concepts essentiels et les premiers outils.',
  'Mettez en pratique vos connaissances. Travaillez sur des cas concrets et des projets guidés.',
  'Approfondissez vos compétences. Maîtrisez les concepts avancés et les bonnes pratiques.',
  'Passez en production. Architecture, optimisation, sécurité et industrialisation.',
  'Devenez expert. Leadership technique, stratégie et préparation mission client.',
];

const typeIcons: Record<string, string> = { lesson: '📖', exercise: '🎯', project: '💻', quiz: '❓' };
const typeLabels: Record<string, string> = { lesson: 'Leçon', exercise: 'Exercice', project: 'Projet', quiz: 'Quiz' };

export default function PathDetailPage() {
  const params = useParams();
  const slugParam = params.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const [activeLevel, setActiveLevel] = useState(0);
  const [pathData, setPathData] = useState<PathData | null>(null);
  const [moduleProgress, setModuleProgress] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth(true);

  const fetchPath = useCallback(async () => {
    try {
      const res = await fetch(`/api/paths/${slug}`);
      const data = await res.json();
      if (data.success) {
        setPathData(data.path);
      }
    } catch (e) {
      console.error('Failed to fetch path:', e);
    }
  }, [slug]);

  const fetchProgress = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch('/api/progress');
      const data = await res.json();
      if (data.success && data.progress?.activePaths) {
        // Build a map of module progress from the active paths
        const progressMap: Record<string, string> = {};
        for (const ap of data.progress.activePaths) {
          if (ap.modules) {
            for (const m of ap.modules) {
              progressMap[m.moduleId] = m.status;
            }
          }
        }
        setModuleProgress(progressMap);
      }
    } catch (e) {
      console.error('Failed to fetch progress:', e);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      Promise.all([fetchPath(), fetchProgress()]).finally(() => setLoading(false));
    }
  }, [user, fetchPath, fetchProgress]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-text-light">Chargement du parcours...</p>
        </div>
      </div>
    );
  }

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

  const modules = pathData.modulesByLevel?.[activeLevel] || [];

  // Calculate level completion stats
  const completedInLevel = modules.filter(m => moduleProgress[m.id] === 'completed').length;
  const inProgressInLevel = modules.filter(m => moduleProgress[m.id] === 'in_progress').length;
  const levelProgress = modules.length > 0 ? Math.round((completedInLevel / modules.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/paths" className="text-sm text-text-light hover:text-primary transition">← Parcours</Link>
          <h1 className="text-lg font-bold text-primary">{pathData.icon} {pathData.title}</h1>
        </div>
        <Link href="/dashboard" className="text-sm text-text-light hover:text-accent transition">Dashboard</Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Path hero */}
        <div className="p-8 rounded-2xl text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${pathData.color}, ${pathData.color}dd)` }}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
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
        </div>

        {/* Level tabs */}
        <div>
          <h2 className="text-lg font-bold text-primary mb-4">Niveaux de progression</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {levelLabels.map((label, i) => {
              const levelMods = pathData.modulesByLevel?.[i] || [];
              const completed = levelMods.filter(m => moduleProgress[m.id] === 'completed').length;
              const total = levelMods.length;
              const isComplete = total > 0 && completed === total;

              return (
                <button
                  key={i}
                  onClick={() => setActiveLevel(i)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition flex items-center gap-2 ${activeLevel === i ? 'bg-primary text-white shadow-lg' : 'bg-white text-text-light border border-border hover:border-primary/30'}`}
                >
                  N{i} — {label}
                  {isComplete && <span className="text-xs">✅</span>}
                  {!isComplete && completed > 0 && <span className="text-xs opacity-70">({completed}/{total})</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Level description + progress */}
        <div className="p-5 rounded-2xl bg-white border border-border">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-bold text-primary">Niveau {activeLevel} — {levelLabels[activeLevel]}</h3>
              <p className="text-sm text-text-light mt-1">{pathData.title} : {levelDescriptions[activeLevel]}</p>
            </div>
            {modules.length > 0 && (
              <span className="text-sm font-bold" style={{ color: pathData.color }}>{levelProgress}%</span>
            )}
          </div>
          {modules.length > 0 && (
            <div className="w-full h-2 rounded-full bg-primary/10">
              <div className="h-full rounded-full transition-all" style={{ width: `${levelProgress}%`, backgroundColor: pathData.color }} />
            </div>
          )}
          <div className="flex gap-4 mt-3 text-xs text-text-light">
            <span>{completedInLevel} complété{completedInLevel > 1 ? 's' : ''}</span>
            <span>{inProgressInLevel} en cours</span>
            <span>{modules.length - completedInLevel - inProgressInLevel} restant{modules.length - completedInLevel - inProgressInLevel > 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Modules list */}
        <div>
          <h2 className="text-lg font-bold text-primary mb-4">Modules — Niveau {activeLevel}</h2>
          {modules.length > 0 ? (
            <div className="space-y-3">
              {modules.map((mod, i) => {
                const status = moduleProgress[mod.id];
                return (
                  <Link key={mod.id} href={`/learn/${mod.id}`} className="flex items-center gap-4 p-4 rounded-xl bg-white border border-border hover:border-accent/20 hover:shadow-sm transition group">
                    <div className="w-10 h-10 rounded-xl bg-primary/5 flex items-center justify-center font-bold text-primary text-sm shrink-0">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-primary group-hover:text-accent transition truncate">{mod.title}</h4>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-text-light">{typeIcons[mod.type] || '📖'} {typeLabels[mod.type] || mod.type}</span>
                        <span className="text-xs text-text-light">{mod.durationMin} min</span>
                        {mod.content && <span className="text-xs text-accent font-medium">🤖 Contenu IA</span>}
                      </div>
                    </div>
                    {status === 'completed' ? (
                      <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">✅ Complété</span>
                    ) : status === 'in_progress' ? (
                      <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">🔄 En cours</span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-primary/5 text-text-light text-xs font-medium group-hover:bg-accent/10 group-hover:text-accent transition">Commencer →</span>
                    )}
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-white border border-border text-center">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-text-light">Aucun module disponible pour ce niveau.</p>
            </div>
          )}
        </div>

        {/* Prerequisites */}
        <div className="p-5 rounded-2xl bg-white border border-border">
          <h3 className="font-bold text-primary mb-3">Prérequis</h3>
          <p className="text-sm text-text-light">
            {activeLevel === 0
              ? 'Aucun prérequis — ce niveau est accessible à tous.'
              : `Maîtrise des compétences du Niveau ${activeLevel - 1} (${levelLabels[activeLevel - 1]}).`}
          </p>
        </div>

        {/* CTA */}
        <div className="text-center py-8">
          {modules.length > 0 ? (
            <Link
              href={`/learn/${modules[0].id}`}
              className="inline-flex items-center px-8 py-4 rounded-xl bg-accent text-white font-bold text-lg hover:bg-accent-light transition shadow-xl shadow-accent/25"
            >
              Commencer ce parcours →
            </Link>
          ) : (
            <Link
              href="/paths"
              className="inline-flex items-center px-8 py-4 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary-light transition"
            >
              Explorer d'autres parcours →
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
