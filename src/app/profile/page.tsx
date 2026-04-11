'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Badge {
  id: string;
  title: string;
  icon: string;
  description: string;
  earnedAt: string;
}

interface Skill {
  title: string;
  icon: string;
  color: string;
  completed: number;
  total: number;
}

interface ProfileData {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  createdAt: string;
  badges: Badge[];
  certificates: { id: string }[];
  _count: { progress: number; documents: number; quizAttempts: number };
  skills: Skill[];
  activePaths: string[];
  totalModulesCompleted: number;
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('techpath_user');
    if (!stored) { router.push('/login'); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const res = await fetch('/api/profile', { headers: { 'x-user-id': userId } });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
        setEditName(data.profile.name);
      }
    } catch (e) {
      console.error('Failed to fetch profile:', e);
    }
  }, []);

  useEffect(() => {
    if (user) fetchProfile(user.id).finally(() => setLoading(false));
  }, [user, fetchProfile]);

  const handleSave = async () => {
    if (!user || !editName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-user-id': user.id },
        body: JSON.stringify({ name: editName.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setProfile(prev => prev ? { ...prev, name: editName.trim() } : prev);
        setEditing(false);
        const stored = localStorage.getItem('techpath_user');
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.name = editName.trim();
          localStorage.setItem('techpath_user', JSON.stringify(parsed));
        }
      }
    } catch {
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const xpPercent = Math.round((profile.xp / 5000) * 100);
  const roleLabel = profile.role === 'admin' ? 'Administrateur' : profile.role === 'instructor' ? 'Instructeur' : 'Apprenant';

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">Mon Profil</h1>
        </div>
        <Link href="/subscription" className="text-sm text-accent hover:text-accent-light transition">Gérer l&apos;abonnement →</Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Profile header */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center text-3xl font-bold shrink-0">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-accent text-lg font-bold"
                  />
                  <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-accent-light transition disabled:opacity-50">
                    {saving ? '...' : '💾'}
                  </button>
                  <button onClick={() => { setEditing(false); setEditName(profile.name); }} className="px-3 py-2 rounded-lg bg-white/10 text-white text-sm hover:bg-white/20 transition">✕</button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold">{profile.name}</h1>
                  <button onClick={() => setEditing(true)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition text-xs">✏️</button>
                </div>
              )}
              <p className="text-white/70 text-sm mt-1">{profile.email}</p>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-medium">{roleLabel}</span>
                <span className="px-3 py-1 rounded-full bg-accent/30 text-xs font-medium">Plan {profile.plan === 'pro' ? 'Pro ⭐' : 'Starter'}</span>
                <span className="text-white/60 text-xs">Membre depuis {new Date(profile.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* XP and Level */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-border">
            <div className="text-sm text-text-light mb-1">Niveau</div>
            <div className="text-2xl font-extrabold text-primary">N{profile.level}</div>
            <div className="text-xs text-text-light">{levelLabels[profile.level] || 'N/A'}</div>
            <div className="mt-3 w-full h-2 rounded-full bg-primary/10">
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-light" style={{ width: `${xpPercent}%` }} />
            </div>
            <div className="text-xs text-text-light mt-1">{xpPercent}% vers N{profile.level + 1}</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-border">
            <div className="text-sm text-text-light mb-1">Points XP</div>
            <div className="text-2xl font-extrabold text-primary">{profile.xp.toLocaleString()}</div>
            <div className="text-xs text-text-light">{5000 - profile.xp} XP pour le prochain niveau</div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-border">
            <div className="text-sm text-text-light mb-1">Streak</div>
            <div className="text-2xl font-extrabold text-primary">🔥 {profile.streak} jours</div>
            <div className="text-xs text-text-light">Continuez comme ça !</div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Modules complétés', value: profile.totalModulesCompleted, icon: '✅' },
            { label: 'Certificats', value: profile.certificates.length, icon: '🏅' },
            { label: 'Documents générés', value: profile._count.documents, icon: '📄' },
            { label: 'Quiz complétés', value: profile._count.quizAttempts, icon: '🎯' },
          ].map((stat, i) => (
            <div key={i} className="p-4 rounded-2xl bg-white border border-border text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-xl font-extrabold text-primary">{stat.value}</div>
              <div className="text-xs text-text-light">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Skills by domain */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <h2 className="text-lg font-bold text-primary mb-4">Compétences par domaine</h2>
          {profile.skills.length > 0 ? (
            <div className="space-y-4">
              {profile.skills.map((skill, i) => {
                const percent = skill.total > 0 ? Math.round((skill.completed / skill.total) * 100) : 0;
                return (
                  <div key={i} className="flex items-center gap-4">
                    <span className="text-2xl shrink-0">{skill.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-primary truncate">{skill.title}</span>
                        <span className="text-xs text-text-light shrink-0">{skill.completed}/{skill.total} · {percent}%</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-primary/10">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${percent}%`, backgroundColor: skill.color }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-text-light text-sm text-center py-4">Commencez un parcours pour voir vos compétences progresser.</p>
          )}
        </div>

        {/* Badges */}
        <div className="p-6 rounded-2xl bg-white border border-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-primary">Badges obtenus</h2>
            <span className="text-sm text-text-light">{profile.badges.length} badge{profile.badges.length !== 1 ? 's' : ''}</span>
          </div>
          {profile.badges.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {profile.badges.map((badge) => (
                <div key={badge.id} className="p-4 rounded-xl bg-bg border border-border text-center hover:border-accent/30 hover:shadow-md transition">
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <h3 className="font-bold text-primary text-sm">{badge.title}</h3>
                  <p className="text-xs text-text-light mt-1">{badge.description}</p>
                  <p className="text-xs text-text-light mt-2">{new Date(badge.earnedAt).toLocaleDateString('fr-FR')}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-text-light text-sm text-center py-4">Complétez des modules pour gagner des badges.</p>
          )}
        </div>

        {/* Active paths */}
        {profile.activePaths.length > 0 && (
          <div className="p-6 rounded-2xl bg-white border border-border">
            <h2 className="text-lg font-bold text-primary mb-3">Parcours actifs</h2>
            <div className="flex flex-wrap gap-2">
              {profile.activePaths.map((path, i) => (
                <span key={i} className="px-3 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-medium">{path}</span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
