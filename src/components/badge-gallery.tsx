'use client';

import { useState } from 'react';

// ===== Badge Definitions =====

export type BadgeCategory = 'apprentissage' | 'assiduite' | 'performance' | 'communaute';

export interface BadgeDefinition {
  id: string;
  title: string;
  icon: string;
  description: string;
  category: BadgeCategory;
  requirement: string;
  targetCount: number;
}

export interface EarnedBadge {
  id: string;
  title: string;
  icon: string;
  description: string;
  earnedAt: string;
}

export const BADGE_CATEGORIES: { key: BadgeCategory; label: string; icon: string; color: string }[] = [
  { key: 'apprentissage', label: 'Apprentissage', icon: '📚', color: '#3B82F6' },
  { key: 'assiduite', label: 'Assiduité', icon: '🔥', color: '#EF4444' },
  { key: 'performance', label: 'Performance', icon: '🏅', color: '#F59E0B' },
  { key: 'communaute', label: 'Communauté', icon: '🤝', color: '#10B981' },
];

export const ALL_BADGES: BadgeDefinition[] = [
  // Apprentissage (6)
  { id: 'premiers-pas', title: 'Premiers pas', icon: '🚀', description: 'Compléter votre premier module', category: 'apprentissage', requirement: 'Compléter 1 module', targetCount: 1 },
  { id: 'lecteur-assidu', title: 'Lecteur assidu', icon: '📚', description: 'Compléter 10 modules', category: 'apprentissage', requirement: 'Compléter 10 modules', targetCount: 10 },
  { id: 'encyclopedie', title: 'Encyclopédie', icon: '🧠', description: 'Compléter 50 modules', category: 'apprentissage', requirement: 'Compléter 50 modules', targetCount: 50 },
  { id: 'explorateur', title: 'Explorateur', icon: '🔬', description: "S'inscrire à 5 parcours différents", category: 'apprentissage', requirement: "S'inscrire à 5 parcours", targetCount: 5 },
  { id: 'polyvalent', title: 'Polyvalent', icon: '🔄', description: 'Compléter des modules dans 3 domaines différents', category: 'apprentissage', requirement: '3 domaines différents', targetCount: 3 },
  { id: 'speed-runner', title: 'Speed Runner', icon: '⚡', description: 'Compléter un module en moins de 10 min', category: 'apprentissage', requirement: 'Compléter 1 module en <10 min', targetCount: 1 },

  // Assiduité (4)
  { id: 'streak-master', title: 'Streak Master', icon: '🔥', description: 'Atteindre un streak de 7 jours', category: 'assiduite', requirement: 'Streak de 7 jours', targetCount: 7 },
  { id: 'leve-tot', title: 'Lève-tôt', icon: '🌅', description: 'Se connecter avant 8h du matin', category: 'assiduite', requirement: '1 connexion avant 8h', targetCount: 1 },
  { id: 'inarretable', title: 'Inarrêtable', icon: '💪', description: 'Streak de 30 jours', category: 'assiduite', requirement: 'Streak de 30 jours', targetCount: 30 },
  { id: 'weekend-warrior', title: 'Weekend Warrior', icon: '🗓️', description: 'Apprendre pendant 4 week-ends consécutifs', category: 'assiduite', requirement: '4 week-ends consécutifs', targetCount: 4 },

  // Performance (7)
  { id: 'certifie', title: 'Certifié', icon: '🏅', description: 'Obtenir votre premier certificat', category: 'performance', requirement: 'Obtenir 1 certificat', targetCount: 1 },
  { id: 'excellence', title: 'Excellence', icon: '⭐', description: 'Score de 100% à un quiz', category: 'performance', requirement: '100% à 1 quiz', targetCount: 1 },
  { id: 'precision', title: 'Précision', icon: '🎯', description: 'Score de 90%+ à 5 quizzes', category: 'performance', requirement: '90%+ à 5 quizzes', targetCount: 5 },
  { id: 'champion', title: 'Champion', icon: '🏆', description: 'Atteindre le top 3 du classement', category: 'performance', requirement: 'Top 3 du classement', targetCount: 1 },
  { id: 'diplome', title: 'Diplômé', icon: '🎓', description: 'Obtenir 3 certificats', category: 'performance', requirement: 'Obtenir 3 certificats', targetCount: 3 },
  { id: 'data-lover', title: 'Data Lover', icon: '📊', description: 'Compléter le parcours Data Engineer', category: 'performance', requirement: 'Compléter parcours Data Engineer', targetCount: 1 },
  { id: 'cloud-guru', title: 'Cloud Guru', icon: '☁️', description: 'Compléter le parcours Cloud Engineer', category: 'performance', requirement: 'Compléter parcours Cloud Engineer', targetCount: 1 },

  // Communauté (3)
  { id: 'devops-pro', title: 'DevOps Pro', icon: '🛠️', description: 'Compléter le parcours DevOps', category: 'communaute', requirement: 'Compléter parcours DevOps', targetCount: 1 },
  { id: 'mentor', title: 'Mentor', icon: '🤝', description: "Aider 5 apprenants (via l'assistant)", category: 'communaute', requirement: "Aider 5 apprenants", targetCount: 5 },
  { id: 'ecrivain', title: 'Écrivain', icon: '📝', description: 'Générer 10 documents IA', category: 'communaute', requirement: 'Générer 10 documents', targetCount: 10 },
];

interface BadgeGalleryProps {
  earnedBadges: EarnedBadge[];
  progressData?: {
    modulesCompleted?: number;
    streak?: number;
    certificatesCount?: number;
    activePathsCount?: number;
    domainsCount?: number;
    documentsCount?: number;
    quiz90Count?: number;
    topRank?: number;
    quizPerfectCount?: number;
    completedPaths?: string[];
    weekendStreak?: number;
    earlyLoginCount?: number;
    speedModuleCount?: number;
    mentorCount?: number;
  };
}

function getProgressForBadge(badge: BadgeDefinition, progressData: BadgeGalleryProps['progressData']): { current: number; total: number } {
  if (!progressData) return { current: 0, total: badge.targetCount };

  switch (badge.id) {
    case 'premiers-pas':
    case 'lecteur-assidu':
    case 'encyclopedie':
      return { current: progressData.modulesCompleted || 0, total: badge.targetCount };
    case 'streak-master':
    case 'inarretable':
      return { current: progressData.streak || 0, total: badge.targetCount };
    case 'certifie':
    case 'diplome':
      return { current: progressData.certificatesCount || 0, total: badge.targetCount };
    case 'explorateur':
      return { current: progressData.activePathsCount || 0, total: badge.targetCount };
    case 'polyvalent':
      return { current: progressData.domainsCount || 0, total: badge.targetCount };
    case 'ecrivain':
      return { current: progressData.documentsCount || 0, total: badge.targetCount };
    case 'precision':
      return { current: progressData.quiz90Count || 0, total: badge.targetCount };
    case 'champion':
      return { current: (progressData.topRank && progressData.topRank <= 3) ? 1 : 0, total: badge.targetCount };
    case 'excellence':
      return { current: progressData.quizPerfectCount || 0, total: badge.targetCount };
    case 'speed-runner':
      return { current: progressData.speedModuleCount || 0, total: badge.targetCount };
    case 'leve-tot':
      return { current: progressData.earlyLoginCount || 0, total: badge.targetCount };
    case 'data-lover':
      return { current: (progressData.completedPaths || []).includes('data-engineer') ? 1 : 0, total: badge.targetCount };
    case 'cloud-guru':
      return { current: (progressData.completedPaths || []).includes('cloud-engineer') ? 1 : 0, total: badge.targetCount };
    case 'devops-pro':
      return { current: (progressData.completedPaths || []).includes('devops-platform-engineer') ? 1 : 0, total: badge.targetCount };
    case 'mentor':
      return { current: progressData.mentorCount || 0, total: badge.targetCount };
    case 'weekend-warrior':
      return { current: progressData.weekendStreak || 0, total: badge.targetCount };
    default:
      return { current: 0, total: badge.targetCount };
  }
}

export default function BadgeGallery({ earnedBadges, progressData }: BadgeGalleryProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(null);
  const [activeCategory, setActiveCategory] = useState<BadgeCategory | 'all'>('all');

  const earnedById = new Set<string>();
  for (const eb of earnedBadges) {
    for (const def of ALL_BADGES) {
      if (eb.title === def.title || eb.icon === def.icon) {
        earnedById.add(def.id);
      }
    }
  }

  const filteredBadges = activeCategory === 'all'
    ? ALL_BADGES
    : ALL_BADGES.filter(b => b.category === activeCategory);

  const earnedCount = ALL_BADGES.filter(b => earnedById.has(b.id)).length;

  return (
    <div className="space-y-6">
      {/* Header with stats */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary">Galerie des badges</h2>
          <p className="text-sm text-text-light mt-1">
            {earnedCount}/{ALL_BADGES.length} badges obtenus
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-32 h-2 rounded-full bg-primary/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light transition-all duration-500"
              style={{ width: `${Math.round((earnedCount / ALL_BADGES.length) * 100)}%` }}
            />
          </div>
          <span className="text-xs font-bold text-accent">{Math.round((earnedCount / ALL_BADGES.length) * 100)}%</span>
        </div>
      </div>

      {/* Category filter tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeCategory === 'all'
              ? 'bg-accent text-white shadow-md'
              : 'bg-bg-white border border-border text-text-light hover:border-accent/30 hover:text-primary'
          }`}
        >
          Tous ({ALL_BADGES.length})
        </button>
        {BADGE_CATEGORIES.map(cat => {
          const count = ALL_BADGES.filter(b => b.category === cat.key).length;
          const catEarned = ALL_BADGES.filter(b => b.category === cat.key && earnedById.has(b.id)).length;
          return (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeCategory === cat.key
                  ? 'text-white shadow-md'
                  : 'bg-bg-white border border-border text-text-light hover:border-accent/30 hover:text-primary'
              }`}
              style={activeCategory === cat.key ? { backgroundColor: cat.color } : undefined}
            >
              {cat.icon} {cat.label} ({catEarned}/{count})
            </button>
          );
        })}
      </div>

      {/* Badge groups by category */}
      <div className="space-y-8">
        {(activeCategory === 'all' ? BADGE_CATEGORIES : BADGE_CATEGORIES.filter(c => c.key === activeCategory)).map(cat => {
          const catBadges = filteredBadges.filter(b => b.category === cat.key);
          if (catBadges.length === 0) return null;

          return (
            <div key={cat.key}>
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.icon}
                </div>
                <h3 className="text-base font-bold text-primary">{cat.label}</h3>
                <span className="text-xs text-text-light">
                  {catBadges.filter(b => earnedById.has(b.id)).length}/{catBadges.length}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {catBadges.map(badge => {
                  const isEarned = earnedById.has(badge.id);
                  const progress = getProgressForBadge(badge, progressData);
                  const progressPercent = progress.total > 0 ? Math.min(Math.round((progress.current / progress.total) * 100), 100) : 0;
                  const earnedBadge = earnedBadges.find(eb => eb.title === badge.title || eb.icon === badge.icon);

                  return (
                    <button
                      key={badge.id}
                      onClick={() => setSelectedBadge(badge)}
                      className={`relative p-4 rounded-2xl border text-center transition-all group ${
                        isEarned
                          ? 'bg-bg-white border-border hover:border-accent/30 hover:shadow-lg hover:scale-[1.02]'
                          : 'bg-bg-white/50 border-border/50 hover:border-border hover:bg-bg-white/80'
                      }`}
                    >
                      {/* Badge icon */}
                      <div className={`text-4xl mb-2 transition-transform ${isEarned ? 'group-hover:scale-110' : 'grayscale opacity-40'}`}>
                        {badge.icon}
                      </div>

                      {/* Lock overlay for unearned */}
                      {!isEarned && (
                        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                          <svg className="w-3.5 h-3.5 text-text-light" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        </div>
                      )}

                      {/* Earned checkmark */}
                      {isEarned && (
                        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-success flex items-center justify-center">
                          <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}

                      {/* Title */}
                      <h4 className={`text-sm font-bold ${isEarned ? 'text-primary' : 'text-text-light'}`}>{badge.title}</h4>

                      {/* Description */}
                      <p className={`text-xs mt-1 line-clamp-2 ${isEarned ? 'text-text-light' : 'text-text-light/60'}`}>{badge.description}</p>

                      {/* Progress bar for unearned badges */}
                      {!isEarned && progress.total > 0 && (
                        <div className="mt-3">
                          <div className="w-full h-1.5 rounded-full bg-primary/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-accent/60 to-accent transition-all duration-500"
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <p className="text-[10px] text-text-light mt-1">{progress.current}/{progress.total} complétés</p>
                        </div>
                      )}

                      {/* Earned date */}
                      {isEarned && earnedBadge && (
                        <p className="text-[10px] text-accent mt-2 font-medium">
                          Obtenu le {new Date(earnedBadge.earnedAt).toLocaleDateString('fr-FR')}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Badge detail modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelectedBadge(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="relative bg-bg-white rounded-2xl shadow-2xl border border-border p-8 max-w-sm w-full animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-bg transition text-text-light"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center">
              <div className={`text-6xl mb-4 ${earnedById.has(selectedBadge.id) ? '' : 'grayscale opacity-40'}`}>
                {selectedBadge.icon}
              </div>
              <h3 className="text-xl font-bold text-primary">{selectedBadge.title}</h3>
              <p className="text-sm text-text-light mt-2">{selectedBadge.description}</p>

              <div className="mt-4 p-3 rounded-xl bg-bg">
                <p className="text-xs text-text-light font-medium">Condition</p>
                <p className="text-sm text-primary mt-1">{selectedBadge.requirement}</p>
              </div>

              {/* Category badge */}
              <div className="mt-3">
                {(() => {
                  const cat = BADGE_CATEGORIES.find(c => c.key === selectedBadge.category);
                  if (!cat) return null;
                  return (
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: cat.color }}
                    >
                      {cat.icon} {cat.label}
                    </span>
                  );
                })()}
              </div>

              {earnedById.has(selectedBadge.id) ? (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success font-medium text-sm">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Badge obtenu !
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  <div className="w-full h-2 rounded-full bg-primary/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent/60 to-accent transition-all duration-500"
                      style={{
                        width: `${Math.min(
                          Math.round((getProgressForBadge(selectedBadge, progressData).current / getProgressForBadge(selectedBadge, progressData).total) * 100),
                          100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-text-light">
                    {getProgressForBadge(selectedBadge, progressData).current}/{getProgressForBadge(selectedBadge, progressData).total} — Continuez !
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
