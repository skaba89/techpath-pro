import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Classement',
  description: 'Classement des apprenants TechPath Pro. Comparez votre progression en XP, niveaux et streaks avec la communauté.',
};

export default function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
