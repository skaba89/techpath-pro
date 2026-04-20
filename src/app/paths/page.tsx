'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';

interface PathItem {
  id: string;
  slug: string;
  title: string;
  domain: string;
  category: string;
  description: string;
  icon: string;
  levelCount: number;
  durationWeeks: number;
  difficulty: string;
  modulesCount: number;
  color: string;
}

const categories = ['Tous', 'Data', 'Cloud', 'DevOps', 'BI', 'Langages'];

export default function PathsPage() {
  const { user, loading, logout } = useAuth(true);
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [search, setSearch] = useState('');
  const [paths, setPaths] = useState<PathItem[]>([]);
  const [pathsLoading, setPathsLoading] = useState(true);

  const fetchPaths = useCallback(async () => {
    try {
      const res = await fetch('/api/paths');
      const data = await res.json();
      if (data.success) setPaths(data.paths);
    } catch (e) {
      console.error('Failed to fetch paths:', e);
    }
  }, []);

  useEffect(() => {
    fetchPaths().finally(() => setPathsLoading(false));
  }, [fetchPaths]);

  if (loading || !user) return null;

  const filtered = paths.filter(p => {
    const matchCat = activeCategory === 'Tous' || p.category === activeCategory;
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.domain.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">Explorer les parcours</h1>
        </div>
        <button onClick={() => logout()} className="text-sm text-text-light hover:text-accent transition">Déconnexion</button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un domaine..." className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" />
          </div>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-medium transition ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white text-text-light border border-border hover:border-primary/30'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Paths grid */}
        {pathsLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(p => (
              <Link key={p.id} href={`/paths/${p.slug}`} className="p-6 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-lg transition-all duration-300 group">
                <div className="text-5xl mb-4">{p.icon}</div>
                <h3 className="text-lg font-bold text-primary group-hover:text-accent transition">{p.title}</h3>
                <p className="text-sm text-text-light mt-2 line-clamp-2">{p.description}</p>
                <div className="flex items-center gap-3 mt-4 flex-wrap">
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: p.color + '15', color: p.color }}>{p.category}</span>
                  <span className="text-xs text-text-light">{p.levelCount} niveaux</span>
                  <span className="text-xs text-text-light">{p.durationWeeks} sem.</span>
                  <span className="text-xs text-text-light">{p.modulesCount} modules</span>
                </div>
                <div className="mt-4 flex items-center text-accent text-sm font-medium opacity-0 group-hover:opacity-100 transition">
                  Commencer le parcours →
                </div>
              </Link>
            ))}
          </div>
        )}

        {filtered.length === 0 && !pathsLoading && (
          <div className="text-center py-16 text-text-light">
            <div className="text-4xl mb-4">🔍</div>
            <p>Aucun parcours trouvé pour cette recherche.</p>
          </div>
        )}
      </main>
    </div>
  );
}
