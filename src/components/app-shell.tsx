'use client';

import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

interface AppShellProps {
  title: string;
  titleIcon?: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ title, titleIcon, backHref, backLabel, actions, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <header className="sticky top-0 z-30 bg-bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-0">
          {backHref && (
            <Link
              href={backHref}
              className="flex items-center gap-1.5 text-sm text-text-light hover:text-accent transition shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              {backLabel || 'Retour'}
            </Link>
          )}
          <div className="flex items-center gap-2 min-w-0">
            {titleIcon && <span className="text-xl shrink-0">{titleIcon}</span>}
            <h1 className="text-lg font-bold text-primary truncate">{title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {actions}
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">
        {children}
      </main>
    </div>
  );
}
