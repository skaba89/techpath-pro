import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Assistant IA Pédagogique',
  description: 'Votre assistant IA pédagogique disponible 24/7. Posez vos questions techniques, obtenez des explications, des exercices et un accompagnement personnalisé sur TechPath Pro.',
};

export default function AssistantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
