import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mes Documents',
  description: 'Générez et consultez vos documents de formation IA sur TechPath Pro. Supports de cours, fiches d\'exercices, briefs de projet et guides d\'étude.',
};

export default function DocumentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
