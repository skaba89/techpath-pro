'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';

interface LeaderboardUser {
  id: string;
  name: string;
  xp: number;
  level: number;
  streak: number;
  plan: string;
  rank: number;
  _count: { badges: number; certificates: number };
}

const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert'];

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth(true);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('all');

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch(`/api/leaderboard?period=${period}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.success) setLeaderboard(data.leaderboard);
    } catch (e) {
      console.error('Failed to fetch leaderboard:', e);
    }
  }, [period]);

  useEffect(() => {
    setLoading(true);
    fetchLeaderboard().finally(() => setLoading(false));
  }, [fetchLeaderboard]);

  const stableLeaderboard = loading ? [] : leaderboard;

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const myRank = stableLeaderboard.find(u => u.id === user.id)?.rank || '-';

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-border px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm text-text-light hover:text-primary transition">← Dashboard</Link>
          <h1 className="text-lg font-bold text-primary">🏆 Classement</h1>
        </div>
        <div className="flex items-center gap-2 bg-white border border-border rounded-xl p-1">
          {['week', 'month', 'all'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${period === p ? 'bg-primary text-white' : 'text-text-light hover:text-primary'}`}
            >
              {p === 'week' ? 'Semaine' : p === 'month' ? 'Mois' : 'Tout'}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Your rank */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-primary to-primary-light text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-sm">Votre position</p>
              <div className="text-4xl font-extrabold mt-1">#{myRank}</div>
              <p className="text-white/70 text-sm mt-1">{(user.xp ?? 0).toLocaleString()} XP · Niveau {user.level ?? 0}</p>
            </div>
            <div className="text-6xl">🏆</div>
          </div>
        </div>

        {/* Podium - top 3 */}
        {stableLeaderboard.length >= 3 && (
          <div className="flex items-end justify-center gap-4 pt-8">
            {/* 2nd place */}
            <div className="text-center flex-1 max-w-[160px]">
              <div className="w-14 h-14 rounded-full bg-gray-300 mx-auto flex items-center justify-center text-white font-bold text-lg mb-2">
                {stableLeaderboard[1]?.name?.charAt(0) || '?'}
              </div>
              <p className="font-bold text-primary text-sm truncate">{stableLeaderboard[1]?.name || '—'}</p>
              <p className="text-xs text-text-light">{stableLeaderboard[1]?.xp?.toLocaleString() || 0} XP</p>
              <div className="mt-2 bg-gray-200 rounded-t-xl h-24 flex items-center justify-center">
                <span className="text-3xl font-extrabold text-gray-400">2</span>
              </div>
            </div>
            {/* 1st place */}
            <div className="text-center flex-1 max-w-[160px]">
              <div className="w-16 h-16 rounded-full bg-yellow-400 mx-auto flex items-center justify-center text-white font-bold text-xl mb-2 ring-4 ring-yellow-300">
                {stableLeaderboard[0]?.name?.charAt(0) || '?'}
              </div>
              <p className="font-bold text-primary text-sm truncate">{stableLeaderboard[0]?.name || '—'}</p>
              <p className="text-xs text-text-light">{stableLeaderboard[0]?.xp?.toLocaleString() || 0} XP</p>
              <div className="mt-2 bg-yellow-100 rounded-t-xl h-32 flex items-center justify-center">
                <span className="text-4xl font-extrabold text-yellow-500">1</span>
              </div>
            </div>
            {/* 3rd place */}
            <div className="text-center flex-1 max-w-[160px]">
              <div className="w-14 h-14 rounded-full bg-orange-400 mx-auto flex items-center justify-center text-white font-bold text-lg mb-2">
                {stableLeaderboard[2]?.name?.charAt(0) || '?'}
              </div>
              <p className="font-bold text-primary text-sm truncate">{stableLeaderboard[2]?.name || '—'}</p>
              <p className="text-xs text-text-light">{stableLeaderboard[2]?.xp?.toLocaleString() || 0} XP</p>
              <div className="mt-2 bg-orange-100 rounded-t-xl h-20 flex items-center justify-center">
                <span className="text-3xl font-extrabold text-orange-400">3</span>
              </div>
            </div>
          </div>
        )}

        {/* Full ranking list */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="px-5 py-3 border-b border-border bg-primary/5">
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-text-light">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Apprenant</div>
              <div className="col-span-2 text-center">Niveau</div>
              <div className="col-span-2 text-center">XP</div>
              <div className="col-span-2 text-center">Streak</div>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {stableLeaderboard.map((u) => (
                <div
                  key={u.id}
                  className={`px-5 py-3.5 grid grid-cols-12 gap-2 items-center transition ${u.id === user.id ? 'bg-accent/5' : 'hover:bg-bg'}`}
                >
                  <div className="col-span-1">
                    <span className={`text-sm font-bold ${u.rank <= 3 ? 'text-accent' : 'text-text-light'}`}>
                      {u.rank}
                    </span>
                  </div>
                  <div className="col-span-5 flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${u.id === user.id ? 'bg-accent' : 'bg-primary/20'}`}>
                      {u.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-primary truncate">{u.name} {u.id === user.id && <span className="text-xs text-accent">(vous)</span>}</p>
                      <p className="text-xs text-text-light">{u.plan === 'pro' ? '⭐ Pro' : 'Starter'} · {u._count.badges} badges</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">N{u.level}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm font-bold text-primary">{u.xp.toLocaleString()}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm text-text-light">🔥 {u.streak}j</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
