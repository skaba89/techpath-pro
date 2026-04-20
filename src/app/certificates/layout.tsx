import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mes Certificats',
  description: 'Consultez et téléchargez vos certificats de compétences TechPath Pro. Partagez vos accomplements sur LinkedIn et validez votre expertise technique.',
};

export default function CertificatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
