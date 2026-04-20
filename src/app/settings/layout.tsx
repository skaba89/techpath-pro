import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Paramètres',
  description: 'Gérez vos paramètres TechPath Pro : profil, sécurité, notifications et abonnement.',
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
