'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface SettingsData {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
  plan: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveAt: string;
  createdAt: string;
  badgeCount: number;
  certCount: number;
  notifications: {
    streakReminder: boolean;
    newModules: boolean;
    certificates: boolean;
    weeklyDigest: boolean;
    marketing: boolean;
  };
}

export default function SettingsPage() {
  const { user, loading: authLoading, refreshUser, logout } = useAuth(true);
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [editName, setEditName] = useState('');
  const [editingName, setEditingName] = useState(false);

  const [notifications, setNotifications] = useState({
    streakReminder: true,
    newModules: true,
    certificates: true,
    weeklyDigest: true,
    marketing: false,
  });

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarInputRef, setAvatarInputRef] = useState<HTMLInputElement | null>(null);

  const router = useRouter();

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        setEditName(data.settings.name);
        setNotifications(data.settings.notifications ?? {
          streakReminder: true,
          newModules: true,
          certificates: true,
          weeklyDigest: true,
          marketing: false,
        });
      }
    } catch (e) {
      console.error('Failed to fetch settings:', e);
    }
  }, []);

  useEffect(() => {
    if (user) fetchSettings().finally(() => setLoading(false));
  }, [user, fetchSettings]);

  const handleSaveName = async () => {
    if (!editName.trim() || editName.trim().length < 2) return;
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Nom mis à jour');
        setEditingName(false);
        refreshUser();
        fetchSettings();
      } else {
        showToast(data.message || 'Erreur', 'error');
      }
    } catch {
      showToast('Erreur réseau', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    if (newPassword.length < 8) {
      setPasswordError('Le nouveau mot de passe doit contenir au moins 8 caractères');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Les mots de passe ne correspondent pas');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Mot de passe modifié avec succès');
        setShowPasswordForm(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setPasswordError(data.message || 'Erreur');
      }
    } catch {
      setPasswordError('Erreur réseau');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    try {
      await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notifications }),
      });
      showToast('Préférences de notification enregistrées');
    } catch {
      showToast('Erreur réseau', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast('Veuillez sélectionner une image', 'error');
      return;
    }

    // Validate file size (max 2MB before resize)
    if (file.size > 2 * 1024 * 1024) {
      showToast('L\'image est trop volumineuse (max 2 Mo)', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      // Read and resize
      const reader = new FileReader();
      reader.onload = async (event) => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const maxSize = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

          const res = await fetch('/api/avatar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ avatar: dataUrl }),
          });
          const data = await res.json();

          if (data.success) {
            setSettings(prev => prev ? { ...prev, avatar: dataUrl } : prev);
            showToast('Avatar mis à jour');
            refreshUser();
          } else {
            showToast(data.message || 'Erreur', 'error');
          }
          setUploadingAvatar(false);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    } catch {
      showToast('Erreur lors du chargement', 'error');
      setUploadingAvatar(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) return;
    setDeleteLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: deletePassword }),
      });
      const data = await res.json();
      if (data.success) {
        setDeleteConfirmOpen(false);
        setDeletePassword('');
        await logout();
        router.push('/');
      } else {
        showToast(data.message || 'Erreur lors de la suppression', 'error');
      }
    } catch {
      showToast('Erreur réseau', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const planLabels: Record<string, { label: string; price: string; features: string }> = {
    starter: { label: 'Starter', price: '29€/mois', features: '3 parcours, 5 docs IA/mois' },
    pro: { label: 'Pro ⭐', price: '59€/mois', features: '15 parcours, IA illimitée, certificats' },
    enterprise: { label: 'Enterprise', price: 'Sur devis', features: 'Tout Pro + équipe, SSO, API' },
  };

  return (
    <div className="min-h-screen bg-bg">
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}>
          {toast.message}
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">⚙️ Paramètres</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : settings ? (
          <>
            {/* Profile */}
            <div className="p-6 rounded-2xl bg-white border border-border space-y-4">
              <h2 className="text-lg font-bold text-primary">Profil</h2>
              <div className="flex items-center gap-4">
                <div className="relative group cursor-pointer" onClick={() => avatarInputRef?.click()}>
                  {settings.avatar ? (
                    <img src={settings.avatar} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                      {settings.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 rounded-2xl bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    {uploadingAvatar ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    )}
                  </div>
                  <input
                    ref={setAvatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </div>
                <div className="flex-1">
                  {editingName ? (
                    <div className="flex items-center gap-2">
                      <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent" />
                      <button onClick={handleSaveName} disabled={saving} className="px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-light transition disabled:opacity-50">{saving ? '...' : 'OK'}</button>
                      <button onClick={() => { setEditingName(false); setEditName(settings.name); }} className="px-3 py-2.5 rounded-xl border border-border text-text-light text-sm hover:bg-bg transition">✕</button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold text-primary">{settings.name}</h3>
                      <button onClick={() => setEditingName(true)} className="p-1.5 rounded-lg hover:bg-primary/5 text-text-light hover:text-primary transition" title="Modifier le nom">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                      </button>
                    </div>
                  )}
                  <p className="text-sm text-text-light">{settings.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[
                  { label: 'Niveau', value: `N${settings.level}` },
                  { label: 'XP', value: settings.xp.toLocaleString() },
                  { label: 'Streak', value: `🔥 ${settings.streak}j` },
                  { label: 'Badges', value: `${settings.badgeCount}` },
                ].map((s, i) => (
                  <div key={i} className="p-3 rounded-xl bg-bg text-center">
                    <div className="text-lg font-bold text-primary">{s.value}</div>
                    <div className="text-xs text-text-light">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subscription */}
            <div className="p-6 rounded-2xl bg-white border border-border space-y-4">
              <h2 className="text-lg font-bold text-primary">Abonnement</h2>
              <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5">
                <div>
                  <div className="font-bold text-primary">{planLabels[settings.plan]?.label || settings.plan}</div>
                  <div className="text-sm text-text-light">{planLabels[settings.plan]?.price} · {planLabels[settings.plan]?.features}</div>
                </div>
                <Link href="/subscription" className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-light transition">
                  {settings.plan !== 'pro' && settings.plan !== 'enterprise' ? 'Upgrade →' : 'Gérer →'}
                </Link>
              </div>
            </div>

            {/* Password */}
            <div className="p-6 rounded-2xl bg-white border border-border space-y-4">
              <h2 className="text-lg font-bold text-primary">Sécurité</h2>
              {!showPasswordForm ? (
                <div className="flex items-center justify-between p-4 rounded-xl bg-bg">
                  <div>
                    <div className="text-sm font-medium text-primary">Mot de passe</div>
                    <div className="text-xs text-text-light">Dernière modification il y a plus de 30 jours</div>
                  </div>
                  <button onClick={() => setShowPasswordForm(true)} className="px-4 py-2 rounded-xl border border-border text-primary text-sm font-medium hover:bg-white transition">Changer</button>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-bg space-y-4">
                  {passwordError && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{passwordError}</div>}
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Mot de passe actuel</label>
                    <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Nouveau mot de passe</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Minimum 8 caractères" className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-primary mb-1">Confirmer le nouveau mot de passe</label>
                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleChangePassword} disabled={saving || !currentPassword || !newPassword || !confirmPassword} className="flex-1 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition disabled:opacity-50">{saving ? 'Enregistrement...' : 'Changer le mot de passe'}</button>
                    <button onClick={() => { setShowPasswordForm(false); setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); setPasswordError(''); }} className="px-6 py-3 rounded-xl border border-border text-primary font-semibold text-sm hover:bg-bg transition">Annuler</button>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="p-6 rounded-2xl bg-white border border-border space-y-4">
              <h2 className="text-lg font-bold text-primary">Notifications</h2>
              <div className="space-y-4">
                {[
                  { key: 'streakReminder' as const, label: 'Rappels de streak', desc: 'Recevez un rappel quotidien pour maintenir votre streak' },
                  { key: 'newModules' as const, label: 'Nouveaux modules', desc: 'Soyez notifié des nouveaux contenus dans vos parcours' },
                  { key: 'certificates' as const, label: 'Certificats', desc: 'Notification quand un certificat est disponible' },
                  { key: 'weeklyDigest' as const, label: 'Résumé hebdomadaire', desc: 'Recevez un récapitulatif de votre progression chaque lundi' },
                  { key: 'marketing' as const, label: 'Communications marketing', desc: 'Offres spéciales et nouveautés de la plateforme' },
                ].map((notif, i) => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <div>
                      <div className="text-sm font-medium text-primary">{notif.label}</div>
                      <div className="text-xs text-text-light">{notif.desc}</div>
                    </div>
                    <button
                      onClick={() => setNotifications(prev => ({ ...prev, [notif.key]: !prev[notif.key] }))}
                      className={`w-11 h-6 rounded-full flex items-center px-0.5 cursor-pointer transition-colors ${notifications[notif.key] ? 'bg-accent' : 'bg-gray-200'}`}
                    >
                      <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${notifications[notif.key] ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                  </div>
                ))}
              </div>
              <button onClick={handleSaveNotifications} disabled={saving} className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-light transition disabled:opacity-50">
                {saving ? 'Enregistrement...' : 'Enregistrer les préférences'}
              </button>
            </div>

            {/* Team */}
            {(settings.plan === 'enterprise' || settings.role === 'admin') && (
              <div className="p-6 rounded-2xl bg-white border border-border space-y-4">
                <h2 className="text-lg font-bold text-primary">Équipe</h2>
                <p className="text-sm text-text-light">Gérez votre organisation et suivez la progression de votre équipe.</p>
                <Link href="/teams" className="block w-full py-3 rounded-xl border border-border text-primary font-semibold text-sm hover:bg-bg transition text-center">
                  🏢 Accéder au dashboard équipe →
                </Link>
              </div>
            )}

            {/* Danger zone */}
            <div className="p-6 rounded-2xl bg-white border-2 border-red-200 space-y-4">
              <h2 className="text-lg font-bold text-red-600">Zone dangereuse</h2>
              <p className="text-sm text-text-light">Ces actions sont irréversibles. Procédez avec précaution.</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={logout} className="px-4 py-2.5 rounded-xl border border-border text-primary text-sm font-medium hover:bg-bg transition">Déconnexion</button>
                <button onClick={() => setDeleteConfirmOpen(true)} className="px-4 py-2.5 rounded-xl bg-red-100 text-red-700 text-sm font-medium hover:bg-red-200 transition">Supprimer mon compte</button>
              </div>
            </div>
          </>
        ) : null}
      </main>

      {/* Delete Account Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Dark overlay backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setDeleteConfirmOpen(false); setDeletePassword(''); }} />
          
          {/* Modal */}
          <div className="relative z-10 w-full max-w-md mx-4 bg-white rounded-2xl shadow-2xl p-6 space-y-5">
            {/* Warning icon */}
            <div className="flex items-center justify-center w-14 h-14 mx-auto rounded-full bg-red-100">
              <svg className="w-7 h-7 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-primary">Supprimer votre compte</h3>
              <p className="text-sm text-text-light">
                Cette action est <span className="font-semibold text-red-600">irréversible</span>. Toutes vos données seront définitivement supprimées : progression, certificats, badges et documents.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-primary mb-1.5">
                Confirmez avec votre mot de passe
              </label>
              <input
                type="password"
                value={deletePassword}
                onChange={e => setDeletePassword(e.target.value)}
                placeholder="Votre mot de passe"
                className="w-full px-4 py-3 rounded-xl border border-border bg-white text-primary focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
                autoFocus
                onKeyDown={e => { if (e.key === 'Enter' && deletePassword && !deleteLoading) handleDeleteAccount(); }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => { setDeleteConfirmOpen(false); setDeletePassword(''); }}
                disabled={deleteLoading}
                className="flex-1 py-3 rounded-xl border border-border text-primary font-semibold text-sm hover:bg-bg transition disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={!deletePassword || deleteLoading}
                className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold text-sm hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {deleteLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Suppression...
                  </>
                ) : (
                  'Supprimer définitivement'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
