import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tableau de bord',
  description: 'Votre tableau de bord TechPath Pro. Suivez votre progression, vos streaks, vos certificats et vos recommandations personnalisées.',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
