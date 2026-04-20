import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Parcours de Formation',
  description: 'Explorez les 15 domaines stratégiques de TechPath Pro : SQL, Python, Data Engineering, Cloud, DevOps et plus. Parcours adaptatifs avec IA, de la découverte à l\'expertise mission-ready.',
};

export default function PathsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
