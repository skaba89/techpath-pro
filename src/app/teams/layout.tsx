import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Équipe',
  description: 'Dashboard équipe TechPath Pro. Gérez votre organisation, suivez la progression de vos collaborateurs et consultez les rapports.',
};

export default function TeamsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
