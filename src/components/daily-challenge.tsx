'use client';

import Link from 'next/link';

interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  icon: string;
  reward: string;
  xpReward: number;
  ctaLabel: string;
  ctaHref: string;
  difficulty: 'facile' | 'moyen' | 'avancé';
}

const CHALLENGES: DailyChallenge[] = [
  {
    id: 'complete-2-modules',
    title: 'Complétez 2 modules aujourd\'hui',
    description: 'Doublez la mise et progressez rapidement dans vos parcours !',
    icon: '📚',
    reward: '+100 XP',
    xpReward: 100,
    ctaLabel: 'Commencer',
    ctaHref: '/paths',
    difficulty: 'facile',
  },
  {
    id: 'quiz-80',
    title: 'Obtenez 80%+ à un quiz',
    description: 'Testez vos connaissances et prouvez votre maîtrise !',
    icon: '🎯',
    reward: '+150 XP',
    xpReward: 150,
    ctaLabel: 'Passer un quiz',
    ctaHref: '/paths',
    difficulty: 'moyen',
  },
  {
    id: 'ask-assistant-3',
    title: 'Posez 3 questions à l\'assistant IA',
    description: 'L\'assistant IA est là pour vous aider à approfondir vos connaissances.',
    icon: '🤖',
    reward: '+100 XP',
    xpReward: 100,
    ctaLabel: 'Ouvrir l\'assistant',
    ctaHref: '/assistant',
    difficulty: 'facile',
  },
  {
    id: 'generate-document',
    title: 'Générez un document de révision',
    description: 'Créez un support personnalisé pour réviser efficacement.',
    icon: '📄',
    reward: '+100 XP',
    xpReward: 100,
    ctaLabel: 'Générer',
    ctaHref: '/documents',
    difficulty: 'facile',
  },
  {
    id: 'explore-new-path',
    title: 'Explorez un nouveau parcours',
    description: 'Découvrez un domaine que vous n\'avez pas encore exploré.',
    icon: '🔬',
    reward: '+200 XP',
    xpReward: 200,
    ctaLabel: 'Explorer',
    ctaHref: '/paths',
    difficulty: 'moyen',
  },
  {
    id: 'check-leaderboard',
    title: 'Consultez le classement',
    description: 'Voyez où vous vous situez parmi les apprenants et motivez-vous !',
    icon: '🏆',
    reward: '+50 XP',
    xpReward: 50,
    ctaLabel: 'Voir le classement',
    ctaHref: '/leaderboard',
    difficulty: 'facile',
  },
  {
    id: 'review-notes',
    title: 'Relisez vos documents générés',
    description: 'La révision espacée est la clé de la mémorisation à long terme.',
    icon: '📖',
    reward: '+100 XP',
    xpReward: 100,
    ctaLabel: 'Mes documents',
    ctaHref: '/documents',
    difficulty: 'facile',
  },
  {
    id: 'streak-keep',
    title: 'Maintenez votre streak en apprenant aujourd\'hui',
    description: 'Un module suffit pour garder votre flamme allumée !',
    icon: '🔥',
    reward: '+75 XP',
    xpReward: 75,
    ctaLabel: 'Apprendre',
    ctaHref: '/paths',
    difficulty: 'facile',
  },
  {
    id: 'complete-project',
    title: 'Soumettez un projet pratique',
    description: 'Mettez en pratique vos compétences avec un projet concret.',
    icon: '💻',
    reward: '+250 XP',
    xpReward: 250,
    ctaLabel: 'Voir les projets',
    ctaHref: '/paths',
    difficulty: 'avancé',
  },
  {
    id: 'share-knowledge',
    title: 'Partagez votre progression',
    description: 'Inspirez d\'autres en partageant vos accomplissements !',
    icon: '📢',
    reward: '+50 XP',
    xpReward: 50,
    ctaLabel: 'Partager',
    ctaHref: '/profile',
    difficulty: 'facile',
  },
];

function getDailyChallenge(): DailyChallenge {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return CHALLENGES[dayOfYear % CHALLENGES.length];
}

function getDifficultyColor(difficulty: DailyChallenge['difficulty']): string {
  switch (difficulty) {
    case 'facile': return 'bg-success/10 text-success';
    case 'moyen': return 'bg-warning/10 text-warning';
    case 'avancé': return 'bg-error/10 text-error';
    default: return 'bg-primary/10 text-primary';
  }
}

export default function DailyChallengeCard() {
  const challenge = getDailyChallenge();

  return (
    <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-accent/10 via-bg-white to-warning/10 border border-accent/20">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-warning/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="relative flex items-start gap-4">
        {/* Challenge icon */}
        <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-3xl shrink-0 animate-float">
          {challenge.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-accent uppercase tracking-wider">Défi du jour</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/10 text-accent font-medium">
              {challenge.reward}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${getDifficultyColor(challenge.difficulty)}`}>
              {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
            </span>
          </div>
          <h3 className="font-bold text-primary text-base">{challenge.title}</h3>
          <p className="text-sm text-text-light mt-1">{challenge.description}</p>

          <div className="flex items-center gap-3 mt-3">
            <Link
              href={challenge.ctaHref}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              {challenge.ctaLabel}
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <span className="text-xs text-text-light flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Disponible aujourd&apos;hui
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
