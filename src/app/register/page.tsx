'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', plan: 'starter', cgu: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Les mots de passe ne correspondent pas'); return; }
    if (!form.cgu) { setError('Vous devez accepter les CGU'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password, plan: form.plan }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('techpath_user', JSON.stringify(data.user));
        router.push('/dashboard');
      } else {
        setError(data.message || 'Erreur lors de l\'inscription');
      }
    } catch {
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center"><span className="text-white font-bold">TP</span></div>
            <span className="text-2xl font-bold text-primary">TechPath<span className="text-accent">Pro</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-primary mt-6 mb-2">Créer un compte</h1>
          <p className="text-text-light text-sm">Commencez votre parcours de formation</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-4">
          {error && <div className="p-3 rounded-lg bg-error/10 text-error text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Nom complet</label>
            <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" placeholder="Jean Dupont" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
            <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" placeholder="votre@email.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Mot de passe</label>
            <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" placeholder="Min. 8 caractères" required minLength={8} />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Confirmer le mot de passe</label>
            <input type="password" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition" placeholder="Confirmez" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-2">Plan choisi</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ id: 'starter', label: 'Starter', price: '29€/mois' }, { id: 'pro', label: 'Pro', price: '59€/mois' }].map(p => (
                <label key={p.id} className={`p-3 rounded-xl border-2 cursor-pointer transition text-center ${form.plan === p.id ? 'border-accent bg-accent/5' : 'border-border hover:border-primary/30'}`}>
                  <input type="radio" name="plan" value={p.id} checked={form.plan === p.id} onChange={e => setForm(f => ({ ...f, plan: e.target.value }))} className="sr-only" />
                  <div className="font-bold text-primary text-sm">{p.label}</div>
                  <div className="text-xs text-text-light">{p.price}</div>
                </label>
              ))}
            </div>
          </div>
          <label className="flex items-start gap-2 cursor-pointer">
            <input type="checkbox" checked={form.cgu} onChange={e => setForm(f => ({ ...f, cgu: e.target.checked }))} className="mt-1 accent-accent" />
            <span className="text-xs text-text-light">J&apos;accepte les <a href="#" className="text-accent">conditions générales</a> et la <a href="#" className="text-accent">politique de confidentialité</a></span>
          </label>
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50">
            {loading ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-text-light">
          Déjà un compte ? <Link href="/login" className="text-accent font-semibold hover:text-accent-light transition">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
