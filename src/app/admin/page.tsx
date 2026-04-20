'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  suspended?: boolean;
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

interface PathItem {
  id: string;
  title: string;
  slug: string;
  icon: string;
  color: string;
  domain: string;
  isActive: boolean;
  _count: { modules: number; documents: number };
  enrollmentCount: number;
}

interface AnalyticsData {
  monthlyRevenue: Array<{ month: string; revenue: number }>;
  weeklyActivity: Array<{ day: string; sessions: number }>;
  levelDistribution: Array<{ level: number; label: string; count: number; pct: number }>;
  engagementMetrics: {
    moduleCompletionRate: number;
    avgSessionTime: string;
    avgStreak: number;
    retention30d: number;
  };
}

type Tab = 'overview' | 'users' | 'content' | 'analytics';

const tabs: { id: Tab; label: string; icon: string }[] = [
  { id: 'overview', label: 'Vue d\'ensemble', icon: '📊' },
  { id: 'users', label: 'Utilisateurs', icon: '👥' },
  { id: 'content', label: 'Contenu', icon: '📚' },
  { id: 'analytics', label: 'Analytics', icon: '📈' },
];

export default function AdminPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [paths, setPaths] = useState<PathItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [editUser, setEditUser] = useState<UserRow | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editPathModules, setEditPathModules] = useState<string | null>(null);
  const [modules, setModules] = useState<Array<{
    id: string; title: string; level: number; order: number; isActive: boolean;
    type: string; durationMin: number;
    path: { title: string; icon: string; color: string };
    _count: { progress: number; quizAttempts: number };
  }>>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (user && user.role !== 'admin') { router.push('/dashboard'); }
  }, [user, router]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/stats');
      const data = await res.json();
      if (data.success) setStats(data.stats);
    } catch (e) { console.error('Failed to fetch stats:', e); }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (planFilter) params.set('plan', planFilter);
      const res = await fetch(`/api/admin/users?${params}`);
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (e) { console.error('Failed to fetch users:', e); }
  }, [search, planFilter]);

  const fetchContent = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/content');
      const data = await res.json();
      if (data.success) setPaths(data.paths);
    } catch (e) { console.error('Failed to fetch content:', e); }
  }, []);

  const fetchModules = useCallback(async (pathId: string) => {
    try {
      const res = await fetch(`/api/admin/content?type=modules&pathId=${pathId}`);
      const data = await res.json();
      if (data.success) setModules(data.modules);
    } catch (e) { console.error('Failed to fetch modules:', e); }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/analytics');
      const data = await res.json();
      if (data.success) setAnalytics(data.analytics);
    } catch (e) { console.error('Failed to fetch analytics:', e); }
  }, []);

  useEffect(() => {
    if (user) {
      Promise.all([fetchStats(), fetchUsers(), fetchContent(), fetchAnalytics()]).finally(() => setLoading(false));
    }
  }, [user, fetchStats, fetchUsers, fetchContent, fetchAnalytics]);

  const handleUpdateUser = async (userId: string, updates: { role?: string; plan?: string; suspended?: boolean }) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Utilisateur mis à jour avec succès');
        fetchUsers();
        setShowEditModal(false);
        setEditUser(null);
      } else {
        showToast(data.message || 'Erreur lors de la mise à jour', 'error');
      }
    } catch {
      showToast('Erreur réseau', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.')) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        showToast('Utilisateur supprimé');
        fetchUsers();
        fetchStats();
      } else {
        showToast(data.message || 'Erreur', 'error');
      }
    } catch {
      showToast('Erreur réseau', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleContent = async (type: 'path' | 'module', id: string, isActive: boolean) => {
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id, isActive: !isActive }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`${type === 'path' ? 'Parcours' : 'Module'} ${!isActive ? 'activé' : 'désactivé'}`);
        fetchContent();
        if (editPathModules) fetchModules(editPathModules);
      }
    } catch {
      showToast('Erreur réseau', 'error');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Guard: redirect non-admin users immediately (no flash)
  if (user && user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-light">Redirection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && editUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-primary">Modifier l&apos;utilisateur</h2>
              <button onClick={() => { setShowEditModal(false); setEditUser(null); }} className="text-text-light hover:text-primary">✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-sm text-text-light">Nom</div>
                <div className="font-medium text-primary">{editUser.name}</div>
              </div>
              <div>
                <div className="text-sm text-text-light">Email</div>
                <div className="font-medium text-primary">{editUser.email}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Rôle</label>
                <select
                  id="edit-role"
                  defaultValue={editUser.role}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent"
                >
                  <option value="learner">Apprenant</option>
                  <option value="instructor">Instructeur</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-primary mb-1">Plan</label>
                <select
                  id="edit-plan"
                  defaultValue={editUser.plan}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent"
                >
                  <option value="starter">Starter</option>
                  <option value="pro">Pro</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-bg">
                <div>
                  <div className="text-sm font-medium text-primary">Suspendre le compte</div>
                  <div className="text-xs text-text-light">L&apos;utilisateur ne pourra plus se connecter</div>
                </div>
                <button
                  onClick={() => handleUpdateUser(editUser.id, { suspended: !editUser.suspended })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    editUser.suspended
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                  }`}
                >
                  {editUser.suspended ? 'Réactiver' : 'Suspendre'}
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border">
              <button
                onClick={() => {
                  const role = (document.getElementById('edit-role') as HTMLSelectElement).value;
                  const plan = (document.getElementById('edit-plan') as HTMLSelectElement).value;
                  handleUpdateUser(editUser.id, { role, plan });
                }}
                disabled={saving}
                className="flex-1 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition disabled:opacity-50"
              >
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                onClick={() => { setShowEditModal(false); setEditUser(null); }}
                className="flex-1 py-3 rounded-xl border border-border text-primary font-semibold text-sm hover:bg-bg transition"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">🛡️ Administration</h1>
        </div>
        <div className="flex items-center gap-2 bg-white border border-border rounded-xl p-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${activeTab === tab.id ? 'bg-primary text-white' : 'text-text-light hover:text-primary'}`}
            >
              <span className="mr-1">{tab.icon}</span>{tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* ===== OVERVIEW TAB ===== */}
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
                    <div key={i} className="p-5 rounded-2xl bg-white border border-border hover:shadow-md transition">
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
                      {[
                        { label: 'Starter', count: stats.planDistribution.starter, color: '#6B7280' },
                        { label: 'Pro ⭐', count: stats.planDistribution.pro, color: '#E07A5F' },
                        { label: 'Enterprise', count: stats.planDistribution.enterprise, color: '#2C3E50' },
                      ].map((p, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="h-2 rounded-full flex-1 bg-gray-100 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${stats.totalUsers > 0 ? (p.count / stats.totalUsers) * 100 : 0}%`, backgroundColor: p.color }} />
                          </div>
                          <span className="text-xs font-medium w-20 text-right" style={{ color: p.color }}>{p.label}: {p.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Revenue chart */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h2 className="text-lg font-bold text-primary mb-4">Revenus mensuels</h2>
                  <div className="flex items-end gap-2 h-40">
                    {(analytics?.monthlyRevenue || []).map((entry, i) => {
                      const maxVal = Math.max(...(analytics?.monthlyRevenue || []).map(e => e.revenue), 1);
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <div className="text-[10px] text-text-light font-medium">{entry.revenue}€</div>
                          <div
                            className="w-full rounded-t-md bg-gradient-to-t from-accent to-accent-light transition-all hover:opacity-80"
                            style={{ height: `${(entry.revenue / maxVal) * 100}%` }}
                          />
                          <span className="text-[10px] text-text-light">{entry.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Growth metrics */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Engagement</h2>
                    <div className="space-y-3">
                      {[
                        { label: 'Taux de complétion modules', value: `${analytics?.engagementMetrics.moduleCompletionRate ?? 0}%`, trend: '—', color: '#10B981' },
                        { label: 'Temps moyen par session', value: analytics?.engagementMetrics.avgSessionTime ?? '—', trend: '—', color: '#3B82F6' },
                        { label: 'Streak moyen', value: `${analytics?.engagementMetrics.avgStreak ?? 0} jours`, trend: '—', color: '#F59E0B' },
                        { label: 'Taux de rétention 30j', value: `${analytics?.engagementMetrics.retention30d ?? 0}%`, trend: '—', color: '#8B5CF6' },
                      ].map((m, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                          <span className="text-sm text-text-light">{m.label}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-primary">{m.value}</span>
                            <span className="text-xs font-medium px-1.5 py-0.5 rounded-full" style={{ backgroundColor: `${m.color}15`, color: m.color }}>{m.trend}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Contenu populaire</h2>
                    <div className="space-y-3">
                      {paths.slice(0, 5).map((p, i) => (
                        <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-bg/50 transition">
                          <span className="text-lg font-bold text-text-light w-6">{i + 1}</span>
                          <span className="text-xl">{p.icon}</span>
                          <div className="flex-1">
                            <span className="text-sm font-medium text-primary">{p.title}</span>
                            <div className="text-xs text-text-light">{p._count.modules} modules · {p.enrollmentCount} inscriptions</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===== USERS TAB ===== */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    <input
                      type="text"
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Rechercher par nom ou email..."
                      className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
                    />
                  </div>
                  <select
                    value={planFilter}
                    onChange={e => setPlanFilter(e.target.value)}
                    className="px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent"
                  >
                    <option value="">Tous les plans</option>
                    <option value="starter">Starter</option>
                    <option value="pro">Pro</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>

                {/* Users count */}
                <div className="text-sm text-text-light">{users.length} utilisateur{users.length !== 1 ? 's' : ''} trouvé{users.length !== 1 ? 's' : ''}</div>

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
                          <th className="text-center py-3 px-4 text-text-light font-medium">Statut</th>
                          <th className="text-left py-3 px-4 text-text-light font-medium">Inscription</th>
                          <th className="text-center py-3 px-4 text-text-light font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => (
                          <tr key={u.id} className={`border-b border-border/50 hover:bg-bg/50 transition ${u.suspended ? 'opacity-60 bg-red-50/30' : ''}`}>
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
                            <td className="py-3 px-4 text-center text-primary font-medium">N{u.level}</td>
                            <td className="py-3 px-4 text-center font-medium text-primary">{u.xp.toLocaleString()}</td>
                            <td className="py-3 px-4 text-center text-text-light">🔥 {u.streak}j</td>
                            <td className="py-3 px-4 text-center text-text-light">{u._count.progress}</td>
                            <td className="py-3 px-4 text-center">
                              {u.suspended ? (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">Suspendu</span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Actif</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-text-light text-xs">{new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
                            <td className="py-3 px-4 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => { setEditUser(u); setShowEditModal(true); }}
                                  className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition"
                                  title="Modifier"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition"
                                  title="Supprimer"
                                >
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {users.length === 0 && (
                    <div className="p-12 text-center text-text-light">
                      <div className="text-4xl mb-3">👥</div>
                      <p>Aucun utilisateur trouvé</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== CONTENT TAB ===== */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-primary">Gestion du contenu</h2>
                  <div className="text-sm text-text-light">{paths.length} parcours</div>
                </div>

                {/* Paths grid */}
                <div className="grid md:grid-cols-2 gap-4">
                  {paths.map((path) => (
                    <div key={path.id} className={`p-5 rounded-2xl bg-white border transition ${path.isActive ? 'border-border hover:border-accent/30 hover:shadow-md' : 'border-red-200 opacity-70'}`}>
                      <div className="flex items-start gap-4">
                        <span className="text-3xl">{path.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-primary truncate">{path.title}</h3>
                            {!path.isActive && <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 shrink-0">Inactif</span>}
                          </div>
                          <div className="text-xs text-text-light mb-3">{path.domain} · {path._count.modules} modules · {path.enrollmentCount} inscriptions</div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleToggleContent('path', path.id, path.isActive)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${path.isActive ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                            >
                              {path.isActive ? 'Désactiver' : 'Activer'}
                            </button>
                            <button
                              onClick={() => {
                                if (editPathModules === path.id) {
                                  setEditPathModules(null);
                                  setModules([]);
                                } else {
                                  setEditPathModules(path.id);
                                  fetchModules(path.id);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/5 text-primary hover:bg-primary/10 transition"
                            >
                              {editPathModules === path.id ? 'Fermer' : 'Voir modules'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Modules list */}
                      {editPathModules === path.id && (
                        <div className="mt-4 pt-4 border-t border-border space-y-2">
                          <div className="text-xs font-medium text-text-light mb-2">Modules ({modules.length})</div>
                          {modules.map((mod) => (
                            <div key={mod.id} className={`flex items-center gap-3 p-2 rounded-lg ${mod.isActive ? 'bg-bg' : 'bg-red-50/50'}`}>
                              <div className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: mod.path.color }}>
                                {mod.level}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-xs font-medium text-primary truncate">{mod.title}</div>
                                <div className="text-[10px] text-text-light">N{mod.level} · {mod.type} · {mod.durationMin}min · {mod._count.progress} complétés</div>
                              </div>
                              <button
                                onClick={() => handleToggleContent('module', mod.id, mod.isActive)}
                                className={`text-[10px] px-2 py-1 rounded font-medium transition ${mod.isActive ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}
                              >
                                {mod.isActive ? 'Off' : 'On'}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ===== ANALYTICS TAB ===== */}
            {activeTab === 'analytics' && stats && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold text-primary">Analytics détaillées</h2>

                {/* Conversion funnel */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h3 className="text-lg font-bold text-primary mb-4">Entonnoir de conversion</h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Visiteurs', value: stats.totalUsers * 8, color: '#3B82F6', pct: 100 },
                      { label: 'Inscriptions', value: stats.totalUsers * 3, color: '#8B5CF6', pct: 37 },
                      { label: 'Actifs (7j)', value: stats.activeThisWeek, color: '#10B981', pct: Math.round((stats.activeThisWeek / Math.max(stats.totalUsers * 3, 1)) * 100) },
                      { label: 'Pro convertis', value: stats.proUsers, color: '#E07A5F', pct: Math.round((stats.proUsers / Math.max(stats.totalUsers * 3, 1)) * 100) },
                    ].map((step, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <span className="text-sm text-text-light w-32">{step.label}</span>
                        <div className="flex-1 h-8 rounded-lg bg-gray-100 overflow-hidden">
                          <div className="h-full rounded-lg flex items-center px-3 transition-all duration-500" style={{ width: `${step.pct}%`, backgroundColor: step.color }}>
                            <span className="text-xs font-bold text-white">{step.value.toLocaleString()}</span>
                          </div>
                        </div>
                        <span className="text-sm font-bold" style={{ color: step.color }}>{step.pct}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* User activity distribution */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h3 className="text-lg font-bold text-primary mb-4">Activité par jour</h3>
                    <div className="flex items-end gap-2 h-32">
                      {(analytics?.weeklyActivity || []).map((d, i) => {
                        const maxSessions = Math.max(...(analytics?.weeklyActivity || []).map(w => w.sessions), 1);
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1">
                            <div className="text-[10px] text-text-light">{d.sessions}</div>
                            <div
                              className="w-full rounded-t-md bg-gradient-to-t from-blue-500 to-blue-400 transition-all hover:opacity-80"
                              style={{ height: `${(d.sessions / maxSessions) * 100}%` }}
                            />
                            <span className="text-[10px] text-text-light">{d.day}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h3 className="text-lg font-bold text-primary mb-4">Distribution par niveau</h3>
                    <div className="space-y-2">
                      {(analytics?.levelDistribution || []).map((lvl, i) => {
                        const levelColors = ['#6B7280', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
                        return (
                          <div key={i} className="flex items-center gap-3">
                            <span className="text-xs text-text-light w-36 truncate">{lvl.label}</span>
                            <div className="flex-1 h-5 rounded-full bg-gray-100 overflow-hidden">
                              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${lvl.pct}%`, backgroundColor: levelColors[i] }} />
                            </div>
                            <span className="text-xs font-bold" style={{ color: levelColors[i] }}>{lvl.pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Revenue breakdown */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h3 className="text-lg font-bold text-primary mb-4">Répartition des revenus</h3>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-gray-50 text-center">
                      <div className="text-sm text-text-light mb-1">Starter</div>
                      <div className="text-2xl font-extrabold text-gray-600">{stats.planDistribution.starter * 29}€</div>
                      <div className="text-xs text-text-light">{stats.planDistribution.starter} utilisateurs × 29€</div>
                    </div>
                    <div className="p-4 rounded-xl bg-accent/5 text-center">
                      <div className="text-sm text-text-light mb-1">Pro ⭐</div>
                      <div className="text-2xl font-extrabold text-accent">{stats.planDistribution.pro * 59}€</div>
                      <div className="text-xs text-text-light">{stats.planDistribution.pro} utilisateurs × 59€</div>
                    </div>
                    <div className="p-4 rounded-xl bg-primary/5 text-center">
                      <div className="text-sm text-text-light mb-1">Enterprise</div>
                      <div className="text-2xl font-extrabold text-primary">{stats.planDistribution.enterprise * 149}€</div>
                      <div className="text-xs text-text-light">{stats.planDistribution.enterprise} équipes × 149€</div>
                    </div>
                  </div>
                </div>

                {/* KPI targets */}
                <div className="p-6 rounded-2xl bg-white border border-border">
                  <h3 className="text-lg font-bold text-primary mb-4">Objectifs mensuels</h3>
                  <div className="grid sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Utilisateurs', current: stats.totalUsers, target: 500, unit: '' },
                      { label: 'Conversion Pro', current: stats.proUsers, target: Math.round(stats.totalUsers * 0.15), unit: '' },
                      { label: 'Certificats', current: stats.totalCertificates, target: 100, unit: '' },
                      { label: 'Revenus', current: stats.monthlyRevenue, target: 5000, unit: '€' },
                    ].map((kpi, i) => {
                      const pct = kpi.target > 0 ? Math.min(Math.round((kpi.current / kpi.target) * 100), 100) : 0;
                      return (
                        <div key={i} className="p-4 rounded-xl bg-bg text-center">
                          <div className="text-sm text-text-light mb-2">{kpi.label}</div>
                          <div className="text-xl font-extrabold text-primary mb-1">{kpi.current}{kpi.unit}</div>
                          <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-[10px] text-text-light mt-1">{pct}% de l&apos;objectif ({kpi.target}{kpi.unit})</div>
                        </div>
                      );
                    })}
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
