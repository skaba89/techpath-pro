'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveAt: string;
  _count: { progress: number; certificates: number; badges: number };
}

interface OrgData {
  organization: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    seats: number;
    logo: string | null;
    createdAt: string;
  } | null;
  members: Member[];
  stats: {
    totalMembers: number;
    seats: number;
    activeThisWeek: number;
    totalModulesCompleted: number;
    totalCertificates: number;
  };
  message?: string;
}

export default function TeamsPage() {
  const { user, loading: authLoading } = useAuth(true);
  const [data, setData] = useState<OrgData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgSlug, setOrgSlug] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/organizations');
      const json = await res.json();
      if (json.success) setData(json);
    } catch (e) {
      console.error('Failed to fetch org data:', e);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchData().finally(() => setLoading(false));
    }
  }, [user, fetchData]);

  const handleCreateOrg = async () => {
    if (!orgName.trim() || !orgSlug.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: orgName.trim(), slug: orgSlug.trim() }),
      });
      const json = await res.json();
      if (json.success) {
        setShowCreate(false);
        setOrgName('');
        setOrgSlug('');
        fetchData();
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert'];

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">🏢 Équipe</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !data?.organization ? (
          /* No organization yet */
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🏢</div>
            <h2 className="text-2xl font-bold text-primary mb-3">Fonctionnalités Équipe</h2>
            <p className="text-text-light max-w-md mx-auto mb-8">
              {data?.message || 'Créez votre organisation pour accéder au dashboard équipe, suivre la progression de vos collaborateurs et générer des rapports.'}
            </p>

            {user.plan === 'enterprise' || user.role === 'admin' ? (
              <>
                {!showCreate ? (
                  <button
                    onClick={() => setShowCreate(true)}
                    className="px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition"
                  >
                    Créer une organisation →
                  </button>
                ) : (
                  <div className="max-w-md mx-auto p-6 rounded-2xl bg-white border border-border space-y-4">
                    <h3 className="text-lg font-bold text-primary">Nouvelle organisation</h3>
                    <div>
                      <label className="block text-sm font-medium text-primary mb-1">Nom de l&apos;organisation</label>
                      <input
                        type="text"
                        value={orgName}
                        onChange={e => setOrgName(e.target.value)}
                        placeholder="Ex: DataCorp"
                        className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-primary mb-1">Slug (identifiant unique)</label>
                      <input
                        type="text"
                        value={orgSlug}
                        onChange={e => setOrgSlug(e.target.value.replace(/[^a-z0-9-]/g, '').toLowerCase())}
                        placeholder="Ex: datacorp"
                        className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent font-mono"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={handleCreateOrg}
                        disabled={saving || !orgName.trim() || !orgSlug.trim()}
                        className="flex-1 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition disabled:opacity-50"
                      >
                        {saving ? 'Création...' : 'Créer'}
                      </button>
                      <button
                        onClick={() => { setShowCreate(false); setOrgName(''); setOrgSlug(''); }}
                        className="flex-1 py-3 rounded-xl border border-border text-primary font-semibold hover:bg-bg transition"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <Link href="/subscription" className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition">
                Passer au plan Enterprise →
              </Link>
            )}
          </div>
        ) : (
          /* Organization dashboard */
          <>
            {/* Org header */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-2xl font-bold">
                    {data.organization.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{data.organization.name}</h2>
                    <p className="text-white/60 text-sm">@{data.organization.slug} · Plan Enterprise · {data.stats.seats} places</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="px-4 py-2 rounded-xl bg-white/10 text-center">
                    <div className="text-xl font-bold">{data.stats.totalMembers}</div>
                    <div className="text-xs text-white/60">Membres</div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-white/10 text-center">
                    <div className="text-xl font-bold">{data.stats.activeThisWeek}</div>
                    <div className="text-xs text-white/60">Actifs (7j)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Team stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Membres', value: `${data.stats.totalMembers}/${data.stats.seats}`, icon: '👥', color: '#3B82F6' },
                { label: 'Actifs cette semaine', value: data.stats.activeThisWeek, icon: '🔥', color: '#10B981' },
                { label: 'Modules complétés', value: data.stats.totalModulesCompleted, icon: '✅', color: '#F59E0B' },
                { label: 'Certificats obtenus', value: data.stats.totalCertificates, icon: '🏅', color: '#8B5CF6' },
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

            {/* Seat usage */}
            <div className="p-5 rounded-2xl bg-white border border-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-primary">Utilisation des places</span>
                <span className="text-sm font-bold text-accent">{data.stats.totalMembers}/{data.stats.seats}</span>
              </div>
              <div className="w-full h-3 rounded-full bg-primary/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light transition-all"
                  style={{ width: `${data.stats.seats > 0 ? Math.min((data.stats.totalMembers / data.stats.seats) * 100, 100) : 0}%` }}
                />
              </div>
              <p className="text-xs text-text-light mt-2">
                {data.stats.seats - data.stats.totalMembers} place{data.stats.seats - data.stats.totalMembers !== 1 ? 's' : ''} restante{data.stats.seats - data.stats.totalMembers !== 1 ? 's' : ''}
              </p>
            </div>

            {/* Members list */}
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-lg font-bold text-primary">Membres de l&apos;équipe</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-primary/5">
                      <th className="text-left py-3 px-4 text-text-light font-medium">Membre</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">Niveau</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">XP</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">Streak</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">Modules</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">Certificats</th>
                      <th className="text-center py-3 px-4 text-text-light font-medium">Badges</th>
                      <th className="text-left py-3 px-4 text-text-light font-medium">Dernière activité</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.members.map((m) => (
                      <tr key={m.id} className="border-b border-border/50 hover:bg-bg/50 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                              {m.name.charAt(0)}
                            </div>
                            <div>
                              <div className="font-medium text-primary text-sm">{m.name}</div>
                              <div className="text-xs text-text-light">{m.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">N{m.level} · {levelLabels[m.level] || ''}</span>
                        </td>
                        <td className="py-3 px-4 text-center font-medium text-primary">{m.xp.toLocaleString()}</td>
                        <td className="py-3 px-4 text-center text-text-light">🔥 {m.streak}j</td>
                        <td className="py-3 px-4 text-center text-text-light">{m._count.progress}</td>
                        <td className="py-3 px-4 text-center text-text-light">🏅 {m._count.certificates}</td>
                        <td className="py-3 px-4 text-center text-text-light">{m._count.badges}</td>
                        <td className="py-3 px-4 text-text-light text-xs">
                          {new Date(m.lastActiveAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Team leaderboard */}
            <div className="p-6 rounded-2xl bg-white border border-border">
              <h2 className="text-lg font-bold text-primary mb-4">Classement interne</h2>
              <div className="space-y-3">
                {[...data.members]
                  .sort((a, b) => b.xp - a.xp)
                  .map((m, i) => (
                    <div key={m.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-bg/50 transition">
                      <span className="text-lg font-bold w-6 text-center" style={{ color: i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : i === 2 ? '#D97706' : '#CBD5E0' }}>
                        {i + 1}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {m.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-primary">{m.name}</div>
                        <div className="text-xs text-text-light">N{m.level} · 🔥 {m.streak}j</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-primary">{m.xp.toLocaleString()} XP</div>
                        <div className="text-xs text-text-light">{m._count.certificates} certificat{m._count.certificates !== 1 ? 's' : ''}</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
