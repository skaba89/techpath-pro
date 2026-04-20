import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mon Profil',
  description: 'Votre profil TechPath Pro. Consultez vos compétences par domaine, vos badges, votre progression et partagez vos accomplissements.',
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
