import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { XpToastProvider } from "@/components/xp-toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://techpath.pro"),
  title: {
    default: "TechPath Pro — De zéro à mission-ready",
    template: "%s — TechPath Pro",
  },
  description: "Plateforme SaaS de formation technique intelligente. 15 domaines, 6 niveaux, parcours adaptatifs avec IA. SQL, Python, Cloud, DevOps, Data Engineering et plus.",
  keywords: ["formation technique", "SaaS", "SQL", "Python", "Cloud", "DevOps", "Data Engineer", "certification", "IA pédagogique", "parcours adaptatif"],
  authors: [{ name: "TechPath Pro" }],
  creator: "TechPath Pro",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://techpath.pro",
    siteName: "TechPath Pro",
    title: "TechPath Pro — De zéro à mission-ready",
    description: "La plateforme de formation technique intelligente. 15 domaines, 6 niveaux, un parcours adapté par IA.",
    images: [{ url: "/logo-icon.png", width: 1024, height: 1024, alt: "TechPath Pro" }],
  },
  twitter: {
    card: "summary",
    title: "TechPath Pro — De zéro à mission-ready",
    description: "La plateforme de formation technique intelligente. 15 domaines, 6 niveaux, un parcours adapté par IA.",
    images: ["/logo-icon.png"],
  },
  icons: {
    icon: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>
          <XpToastProvider>
            {children}
          </XpToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
