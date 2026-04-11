'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  role: string;
}

interface PathStat {
  pathId: string;
  pathTitle: string;
  pathIcon: string;
  pathColor: string;
  pathSlug: string;
  totalModules: number;
  completedModules: number;
  currentLevel: number;
  progress: number;
}

interface ProgressData {
  level: number;
  xp: number;
  streak: number;
  modulesCompleted: number;
  totalModules: number;
  activePaths: PathStat[];
}

interface DocumentItem {
  id: string;
  title: string;
  type: string;
  status: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  path: { id: string; title: string; icon: string; color: string } | null;
}

interface CertificateItem {
  id: string;
  title: string;
  level: number;
  issuedAt: string;
  certNumber: string;
  pathId: string | null;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}

const navItems = [
  { label: 'Tableau de bord', icon: '📊', href: '/dashboard', tab: 'overview' },
  { label: 'Mes Parcours', icon: '📚', href: '/paths', tab: null },
  { label: 'Mes Documents', icon: '📄', href: '/documents', tab: null },
  { label: 'Certificats', icon: '🏅', href: '/certificates', tab: null },
  { label: 'Assistant IA', icon: '🤖', href: '/assistant', tab: null },
  { label: 'Classement', icon: '🏆', href: '/leaderboard', tab: null },
  { label: 'Mon Profil', icon: '👤', href: '/profile', tab: null },
  { label: 'Abonnement', icon: '💳', href: '/subscription', tab: null },
  { label: 'Paramètres', icon: '⚙️', href: '', tab: 'settings' },
];

const typeLabels: Record<string, string> = {
  course_material: 'Support de cours',
  exercise_sheet: "Fiche d'exercices",
  project_brief: 'Brief de projet',
  study_guide: "Guide d'étude",
  certificate_template: 'Modèle de certificat',
};

const typeIcons: Record<string, string> = {
  course_material: '📖',
  exercise_sheet: '🎯',
  project_brief: '💻',
  study_guide: '📋',
  certificate_template: '🏅',
};

const statusLabels: Record<string, string> = {
  draft: 'Brouillon',
  generated: 'Généré',
  published: 'Publié',
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) {
      router.push('/login');
      return null;
    }
    const parsed = JSON.parse(stored);
    setUser(parsed);
    return parsed;
  }, [router]);

  const fetchProgress = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/progress', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setProgress(data.progress);
    } catch (e) {
      console.error('Failed to fetch progress:', e);
    }
  }, []);

  const fetchDocuments = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/documents', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setDocuments(data.documents);
    } catch (e) {
      console.error('Failed to fetch documents:', e);
    }
  }, []);

  const fetchCertificates = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/certificates', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) setCertificates(data.certificates);
    } catch (e) {
      console.error('Failed to fetch certificates:', e);
    }
  }, []);

  const fetchNotifications = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/notifications', {
        headers: { 'x-user-id': userId },
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (e) {
      console.error('Failed to fetch notifications:', e);
    }
  }, []);

  const markAllRead = async () => {
    if (!user) return;
    try {
      await fetch('/api/notifications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ markAll: true }),
      });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch { /* empty */ }
  };

  useEffect(() => {
    const userData = loadUser();
    if (userData) {
      Promise.all([
        fetchProgress(userData.id),
        fetchDocuments(userData.id),
        fetchCertificates(userData.id),
        fetchNotifications(userData.id),
      ]).finally(() => setLoading(false));
    }
  }, [loadUser, fetchProgress, fetchDocuments, fetchCertificates, fetchNotifications]);

  const handleLogout = () => {
    localStorage.removeItem('techpath_user');
    router.push('/');
  };

  if (!user) return null;

  const levelPercent = progress ? Math.round((progress.xp / 5000) * 100) : 0;

  const recommendations = [
    { id: 'r1', title: 'Maîtriser les CTE et Window Functions SQL', pathTitle: 'SQL', level: 3, reason: 'Basé sur votre progression SQL', type: 'module' as const },
    { id: 'r2', title: 'Débuter le parcours Airflow', pathTitle: 'Airflow', level: 0, reason: 'Complément naturel de votre parcours Data Engineer', type: 'path' as const },
    { id: 'r3', title: 'Projet : Pipeline ETL complet', pathTitle: 'Data Engineer', level: 2, reason: 'Mettez en pratique vos compétences', type: 'project' as const },
    { id: 'r4', title: 'Optimisation des requêtes SQL', pathTitle: 'SQL', level: 4, reason: 'Vous êtes prêt pour les techniques avancées', type: 'module' as const },
  ];

  const recentActivity = [
    { action: 'Module complété', detail: 'SQL — Window Functions avancées', time: 'Il y a 2h', icon: '✅' },
    { action: 'Document généré', detail: 'Support de cours SQL N3', time: 'Il y a 5h', icon: '📄' },
    { action: 'Badge obtenu', detail: 'Streak de 10 jours 🔥', time: 'Hier', icon: '🏅' },
    { action: 'Projet soumis', detail: 'Pipeline ETL avec Airflow', time: 'Il y a 2 jours', icon: '💻' },
    { action: 'Niveau atteint', detail: 'Data Engineer — Niveau Junior', time: 'Il y a 3 jours', icon: '📈' },
  ];

  return (
    <div className="min-h-screen bg-bg flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-primary text-white transform transition-transform md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center"><span className="text-white font-bold text-sm">TP</span></div>
            <span className="text-lg font-bold">TechPath<span className="text-accent">Pro</span></span>
          </Link>
        </div>
        <nav className="px-4 space-y-1">
          {navItems.map((item, i) => {
            const isActive = item.tab ? activeTab === item.tab : i === 0 && activeTab === 'overview';
            const handleClick = () => {
              if (item.tab) {
                setActiveTab(item.tab);
              } else if (item.href) {
                router.push(item.href);
              }
              setSidebarOpen(false);
            };
            return (
              <button
                key={i}
                onClick={handleClick}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition text-left ${isActive ? 'bg-white/10 text-white font-medium' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
              >
                <span>{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="p-4 rounded-xl bg-accent/20">
            <div className="text-sm font-medium text-accent">Plan {user.plan === 'pro' ? 'Pro' : 'Starter'}</div>
            <div className="text-xs text-white/60 mt-1">
              {user.plan === 'pro' ? 'Accès illimité à toutes les fonctionnalités' : 'Passez à Pro pour débloquer tout le contenu'}
            </div>
            {user.plan !== 'pro' && user.plan !== 'enterprise' && (
              <Link href="/subscription" className="block mt-2 w-full py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-light transition text-center">Upgrade →</Link>
            )}
          {user.role === 'admin' && (
              <Link href="/admin" className="block mt-2 w-full py-2 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition text-center">🛡️ Admin Panel</Link>
            )}
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 md:ml-64">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="md:hidden p-2 rounded-lg hover:bg-bg">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <div className="text-sm text-text-light">Bonjour, <span className="font-medium text-primary">{user.name}</span></div>
          </div>
          <div className="flex items-center gap-4">
            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifPanel(!showNotifPanel)}
                className="relative p-2 rounded-lg hover:bg-bg transition"
              >
                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-accent text-white text-[10px] font-bold flex items-center justify-center">{unreadCount}</span>
                )}
              </button>
              {/* Notifications dropdown */}
              {showNotifPanel && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl border border-border shadow-xl z-50 max-h-[400px] overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <span className="font-bold text-primary text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <button onClick={markAllRead} className="text-xs text-accent hover:text-accent-light transition">Tout marquer comme lu</button>
                    )}
                  </div>
                  <div className="overflow-y-auto max-h-[320px] divide-y divide-border">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-text-light text-sm">Aucune notification</div>
                    ) : notifications.map(n => (
                      <div key={n.id} className={`p-4 transition ${!n.read ? 'bg-accent/5' : 'hover:bg-bg/50'}`}>
                        <div className="flex items-start gap-2">
                          <span className="text-lg shrink-0">{n.type === 'achievement' ? '🏆' : n.type === 'certificate' ? '🏅' : n.type === 'recommendation' ? '💡' : n.type === 'content' ? '📚' : '🔔'}</span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-primary">{n.title}</p>
                            <p className="text-xs text-text-light mt-0.5">{n.message}</p>
                            <p className="text-[10px] text-text-light mt-1">{new Date(n.createdAt).toLocaleDateString('fr-FR')}</p>
                          </div>
                          {!n.read && <div className="w-2 h-2 rounded-full bg-accent shrink-0 mt-1.5" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button onClick={handleLogout} className="text-sm text-text-light hover:text-accent transition">Déconnexion</button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-text-light">Chargement...</p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Welcome banner */}
                  <div className="p-6 rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div>
                        <h1 className="text-2xl font-bold mb-1">Bienvenue, {user.name} 👋</h1>
                        <p className="text-white/70">Continuez votre progression — vous êtes sur la bonne voie !</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10">
                          <span className="text-2xl">🔥</span>
                          <div>
                            <div className="font-bold text-lg">{progress?.streak || 0} jours</div>
                            <div className="text-xs text-white/60">de streak</div>
                          </div>
                        </div>
                        <Link href="/documents" className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition">
                          🤖 Générer un document
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Niveau global', value: `N${progress?.level || 0}`, sub: `${levelPercent}% vers N${(progress?.level || 0) + 1}`, icon: '📈' },
                      { label: 'Points XP', value: (progress?.xp || 0).toLocaleString(), sub: '5 000 XP pour le prochain niveau', icon: '⭐' },
                      { label: 'Modules complétés', value: `${progress?.modulesCompleted || 0}`, sub: `sur ${progress?.totalModules || 0} au total`, icon: '✅' },
                      { label: 'Streak actuel', value: `${progress?.streak || 0} jours`, sub: 'Continuez comme ça !', icon: '🔥' },
                    ].map((stat, i) => (
                      <div key={i} className="p-5 rounded-2xl bg-white border border-border">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-sm text-text-light">{stat.label}</span>
                          <span className="text-xl">{stat.icon}</span>
                        </div>
                        <div className="text-2xl font-extrabold text-primary">{stat.value}</div>
                        <div className="text-xs text-text-light mt-1">{stat.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* XP Progress bar */}
                  <div className="p-5 rounded-2xl bg-white border border-border">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-primary">Progression vers Niveau {(progress?.level || 0) + 1}</span>
                      <span className="text-sm font-bold text-accent">{levelPercent}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-primary/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light transition-all duration-500" style={{ width: `${levelPercent}%` }} />
                    </div>
                  </div>

                  {/* Active paths */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold text-primary">Mes parcours actifs</h2>
                      <Link href="/paths" className="text-sm text-accent hover:text-accent-light transition">Voir tous les parcours →</Link>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {progress?.activePaths.map((ap, i) => (
                        <Link key={i} href={`/paths/${ap.pathSlug}`} className="p-5 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-lg transition-all group">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-3xl">{ap.pathIcon}</span>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-bold text-primary group-hover:text-accent transition truncate">{ap.pathTitle}</h3>
                              <span className="text-xs text-text-light">Niveau actuel : N{ap.currentLevel} · {ap.completedModules}/{ap.totalModules} modules</span>
                            </div>
                            <span className="text-sm font-bold" style={{ color: ap.pathColor }}>{ap.progress}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-primary/10">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${ap.progress}%`, backgroundColor: ap.pathColor }} />
                          </div>
                        </Link>
                      ))}
                      {(!progress?.activePaths || progress.activePaths.length === 0) && (
                        <div className="col-span-2 p-8 rounded-2xl bg-white border border-border text-center">
                          <p className="text-text-light mb-4">Vous n'avez pas encore commencé de parcours</p>
                          <Link href="/paths" className="inline-flex items-center px-6 py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition">Explorer les parcours →</Link>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* AI Recommendations */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <h2 className="text-xl font-bold text-primary">Recommandé pour vous</h2>
                      <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-medium">IA</span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {recommendations.map((rec, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-white border border-border hover:border-accent/20 transition group cursor-pointer">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent font-bold text-sm shrink-0">
                              {rec.type === 'path' ? '🚀' : rec.type === 'project' ? '💻' : '📖'}
                            </div>
                            <div>
                              <h3 className="font-bold text-primary text-sm group-hover:text-accent transition">{rec.title}</h3>
                              <p className="text-xs text-text-light mt-1">{rec.reason}</p>
                              <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{rec.pathTitle} · N{rec.level}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weekly activity chart */}
                  <div className="p-5 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Activité cette semaine</h2>
                    <div className="flex items-end gap-3 h-32">
                      {[
                        { day: 'Lun', val: 3 },
                        { day: 'Mar', val: 5 },
                        { day: 'Mer', val: 2 },
                        { day: 'Jeu', val: 7 },
                        { day: 'Ven', val: 4 },
                        { day: 'Sam', val: 1 },
                        { day: 'Dim', val: 0 },
                      ].map((d, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1">
                          <div className="w-full rounded-t-md bg-gradient-to-t from-accent/80 to-accent transition-all" style={{ height: `${Math.max((d.val / 7) * 100, 4)}%` }} />
                          <span className="text-[10px] text-text-light">{d.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick actions + Recent activity */}
                  <div className="grid lg:grid-cols-2 gap-8">
                    {/* Quick actions */}
                    <div>
                      <h2 className="text-xl font-bold text-primary mb-4">Actions rapides</h2>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { label: 'Générer un document', icon: '📄', href: '/documents' },
                          { label: 'Continuer à apprendre', icon: '📚', href: '/paths' },
                          { label: 'Assistant IA', icon: '🤖', href: '/assistant' },
                          { label: 'Classement', icon: '🏆', href: '/leaderboard' },
                          { label: 'Mon profil', icon: '👤', href: '/profile' },
                          { label: 'Mes certificats', icon: '🏅', href: '/certificates' },
                        ].map((action, i) => (
                          <Link key={i} href={action.href} className="p-4 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-md transition-all text-center group">
                            <div className="text-2xl mb-2">{action.icon}</div>
                            <div className="text-sm font-medium text-primary group-hover:text-accent transition">{action.label}</div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Recent activity */}
                    <div>
                      <h2 className="text-xl font-bold text-primary mb-4">Activité récente</h2>
                      <div className="bg-white rounded-2xl border border-border divide-y divide-border">
                        {recentActivity.map((act, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 hover:bg-bg/50 transition">
                            <span className="text-xl">{act.icon}</span>
                            <div className="flex-1">
                              <div className="text-sm font-medium text-primary">{act.action}</div>
                              <div className="text-xs text-text-light">{act.detail}</div>
                            </div>
                            <span className="text-xs text-text-light whitespace-nowrap">{act.time}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-8 max-w-2xl">
                  <h1 className="text-2xl font-bold text-primary">Paramètres</h1>

                  {/* Profile info */}
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Profil</h2>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">Nom</label>
                        <input type="text" defaultValue={user.name} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
                        <input type="email" defaultValue={user.email} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" readOnly />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-primary mb-1.5">Rôle</label>
                        <input type="text" value={user.role === 'learner' ? 'Apprenant' : user.role === 'instructor' ? 'Instructeur' : 'Admin'} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" readOnly />
                      </div>
                    </div>
                  </div>

                  {/* Subscription */}
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Abonnement</h2>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                      <div>
                        <div className="font-bold text-primary">Plan {user.plan === 'pro' ? 'Pro' : user.plan === 'enterprise' ? 'Enterprise' : 'Starter'}</div>
                        <div className="text-sm text-text-light">{user.plan === 'pro' ? '59€/mois · Accès illimité' : user.plan === 'enterprise' ? 'Sur devis' : '29€/mois · 3 parcours'}</div>
                      </div>
                      <Link href="/subscription" className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition">{user.plan === 'pro' ? 'Gérer →' : 'Upgrade →'}</Link>
                    </div>
                  </div>

                  {/* Notifications */}
                  <div className="p-6 rounded-2xl bg-white border border-border">
                    <h2 className="text-lg font-bold text-primary mb-4">Notifications</h2>
                    <div className="space-y-4">
                      {[
                        { label: 'Rappels de streak', desc: 'Recevez un rappel quotidien pour maintenir votre streak' },
                        { label: 'Nouveaux modules', desc: 'Soyez notifié des nouveaux contenus dans vos parcours' },
                        { label: 'Certificats', desc: 'Notification quand un certificat est disponible' },
                      ].map((notif, i) => (
                        <div key={i} className="flex items-center justify-between py-2">
                          <div>
                            <div className="text-sm font-medium text-primary">{notif.label}</div>
                            <div className="text-xs text-text-light">{notif.desc}</div>
                          </div>
                          <div className="w-10 h-6 rounded-full bg-accent/20 flex items-center px-0.5 cursor-pointer">
                            <div className="w-5 h-5 rounded-full bg-accent shadow-sm transform translate-x-4 transition-transform" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
