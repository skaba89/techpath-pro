'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveAt: string;
  createdAt: string;
  _count: { progress: number; documents: number; certificates: number; badges: number };
}

interface Stats {
  totalUsers: number;
  proUsers: number;
  activeThisWeek: number;
  totalPaths: number;
  totalModules: number;
  totalDocuments: number;
  totalCertificates: number;
  monthlyRevenue: number;
  planDistribution: { starter: number; pro: number; enterprise: number };
}

interface PopularPath {
  id: string;
  title: string;
  icon: string;
  color: string;
  _count: { progress: number };
}

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; role: string } | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [popularPaths, setPopularPaths] = useState<PopularPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    const parsed = JSON.parse(stored);
    if (parsed.role !== 'admin') { router.push('/dashboard'); return; }
    setUser(parsed);
  }, [router]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setPopularPaths(data.popularPaths);
      }
    } catch (e) {
      console.error('Failed to fetch stats:', e);
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const stored = localStorage.getItem('techpath_user');
      if (!stored) return;
      const userId = JSON.parse(stored).id;
      const res = await fetch(`/api/admin/users?search=${search}`, {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (e) {
      console.error('Failed to fetch users:', e);
    }
  }, [search]);

  useEffect(() => {
    if (user) {
      Promise.all([fetchStats(), fetchUsers()]).finally(() => setLoading(false));
    }
  }, [user, fetchStats, fetchUsers]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">🛡️ Administration</h1>
        </div>
        <div className="flex items-center gap-2 bg-white border border-border rounded-xl p-1">
          {['overview', 'users'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${activeTab === tab ? 'bg-primary text-white' : 'text-text-light hover:text-primary'}`}
            >
              {tab === 'overview' ? 'Vue d\'ensemble' : 'Utilisateurs'}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {activeTab === 'overview' && stats && (
              <div className="space-y-8">
                {/* Key metrics */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Utilisateurs totaux', value: stats.totalUsers, icon: '👥', color: '#3B82F6' },
                    { label: 'Utilisateurs Pro', value: stats.proUsers, icon: '⭐', color: '#E07A5F' },
                    { label: 'Actifs cette semaine', value: stats.activeThisWeek, icon: '🔥', color: '#10B981' },
                    { label: 'Revenus mensuels', value: `${stats.monthlyRevenue}€`, icon: '💰', color: '#F59E0B' },
                  ].map((stat, i) => (
                    <div key={i} className="p-5 rounded-2xl bg-white border border-border">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-text-light">{stat.label}</span>
                        <span className="text-xl">{stat.icon}</span>
                      </div>
                      <div className="text-2xl font-extrabold" style={{ color: stat.color }}>{stat.value}</div>
                    </div>
                  ))}
                </div>

                {/* Secondary stats */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-white border border-border">
                    <div className="text-sm text-text-light mb-2">Contenu</div>
                    <div className="text-xl font-extrabold text-primary">{stats.totalPaths} parcours</div>
                    <div className="text-sm text-text-light">{stats.totalModules} modules</div>
                    <div className="text-sm text-text-light">{stats.totalDocuments} documents générés</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-border">
                    <div className="text-sm text-text-light mb-2">Certificats</div>
                    <div className="text-xl font-extrabold text-primary">{stats.totalCertificates} délivrés</div>
                    <div className="text-sm text-text-light">Sur l&apos;ensemble de la plateforme</div>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-border">
                    <div className="text-sm text-text-light mb-2">Distribution des plans</div>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-light">Starter</span>
                        <span className="text-sm font-medium text-primary">{stats.planDistribution.starter}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-light">Pro ⭐</span>
                        <span className="text-sm font-medium text-primary">{stats.planDistribution.pro}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text-light">Enterprise</span>
                        <span className="text-sm font-medium text-primary">{stats.planDistribution.enterprise}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Popular paths */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h2 className="text-lg font-bold text-primary mb-4">Parcours populaires</h2>
                  <div className="space-y-3">
                    {popularPaths.map((path, i) => (
                      <div key={path.id} className="flex items-center gap-4 p-3 rounded-xl bg-bg">
                        <span className="text-lg font-bold text-text-light w-6">{i + 1}</span>
                        <span className="text-xl">{path.icon}</span>
                        <div className="flex-1">
                          <span className="text-sm font-medium text-primary">{path.title}</span>
                        </div>
                        <span className="text-sm text-text-light">{path._count.progress} inscriptions</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Revenue chart placeholder */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h2 className="text-lg font-bold text-primary mb-4">Revenus mensuels</h2>
                  <div className="flex items-end gap-2 h-40">
                    {[65, 72, 80, 78, 85, 92, 88, 95, 100, 105, 110, 118].map((val, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-accent to-accent-light transition-all"
                          style={{ height: `${(val / 120) * 100}%` }}
                        />
                        <span className="text-[10px] text-text-light">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="space-y-6">
                {/* Search */}
                <div className="relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Rechercher un utilisateur..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                  />
                </div>

                {/* Users table */}
                <div className="bg-white rounded-2xl border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-primary/5">
                          <th className="text-left py-3 px-4 text-text-light font-medium">Utilisateur</th>
                          <th className="text-left py-3 px-4 text-text-light font-medium">Plan</th>
                          <th className="text-center py-3 px-4 text-text-light font-medium">Niveau</th>
                          <th className="text-center py-3 px-4 text-text-light font-medium">XP</th>
                          <th className="text-center py-3 px-4 text-text-light font-medium">Streak</th>
                          <th className="text-center py-3 px-4 text-text-light font-medium">Modules</th>
                          <th className="text-left py-3 px-4 text-text-light font-medium">Inscription</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className="border-b border-border/50 hover:bg-bg/50 transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                                  {u.name.charAt(0)}
                                </div>
                                <div>
                                  <div className="font-medium text-primary text-sm">{u.name}</div>
                                  <div className="text-xs text-text-light">{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.plan === 'pro' ? 'bg-accent/10 text-accent' : u.plan === 'enterprise' ? 'bg-primary/10 text-primary' : 'bg-gray-100 text-gray-600'}`}>
                                {u.plan === 'pro' ? 'Pro ⭐' : u.plan === 'enterprise' ? 'Enterprise' : 'Starter'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center text-primary">N{u.level}</td>
                            <td className="py-3 px-4 text-center font-medium text-primary">{u.xp.toLocaleString()}</td>
                            <td className="py-3 px-4 text-center text-text-light">🔥 {u.streak}j</td>
                            <td className="py-3 px-4 text-center text-text-light">{u._count.progress}</td>
                            <td className="py-3 px-4 text-text-light text-xs">{new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
