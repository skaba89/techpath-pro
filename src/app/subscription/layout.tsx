import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Abonnement',
  description: 'Gérez votre abonnement TechPath Pro. Comparez les plans Starter, Pro et Enterprise. Accédez à plus de parcours, de documents IA et de fonctionnalités.',
};

export default function SubscriptionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
