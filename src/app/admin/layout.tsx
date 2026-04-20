import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Administration',
  description: 'Panneau d\'administration TechPath Pro. Gérez les utilisateurs, le contenu et consultez les analytics de la plateforme.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
