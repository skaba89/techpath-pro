'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success) {
        // JWT is set as httpOnly cookie by the server
        router.push(redirect);
      } else {
        setError(data.message || 'Identifiants incorrects');
      }
    } catch {
      setError('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center"><span className="text-white font-bold">TP</span></div>
            <span className="text-2xl font-bold text-primary">TechPath<span className="text-accent">Pro</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-primary mt-6 mb-2">Connexion</h1>
          <p className="text-text-light text-sm">Accédez à votre espace d&apos;apprentissage</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-border shadow-sm space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-error/10 text-error text-sm">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
              placeholder="votre@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary mb-1.5">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-bg text-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition"
              placeholder="••••••••"
              required
            />
          </div>
          <div className="text-right">
            <Link href="/legal/privacy" className="text-sm text-accent hover:text-accent-light transition">Mot de passe oublié ?</Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-accent text-white font-semibold hover:bg-accent-light transition shadow-lg shadow-accent/20 disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          <div className="p-3 rounded-lg bg-primary/5 text-xs text-text-light text-center">
            Démo : demo@techpath.pro / demo123
          </div>
        </form>

        <p className="text-center mt-6 text-sm text-text-light">
          Pas encore de compte ?{' '}
          <Link href="/register" className="text-accent font-semibold hover:text-accent-light transition">S&apos;inscrire</Link>
        </p>
      </div>
    </div>
  );
}
