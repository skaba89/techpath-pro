import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';

    const users = await db.user.findMany({
      where: { role: { not: 'admin' } },
      select: {
        id: true,
        name: true,
        xp: true,
        level: true,
        streak: true,
        plan: true,
        lastActiveAt: true,
        _count: {
          select: { badges: true, certificates: true },
        },
      },
      orderBy: { xp: 'desc' },
      take: 50,
    });

    const now = new Date();
    let filtered: typeof users = users;
    if (period === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = users.filter((u: { lastActiveAt: Date }) => u.lastActiveAt >= weekAgo);
    } else if (period === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      filtered = users.filter((u: { lastActiveAt: Date }) => u.lastActiveAt >= monthAgo);
    }

    const ranked = filtered.map((u: (typeof users)[number], i: number) => ({
      ...u,
      rank: i + 1,
    }));

    return NextResponse.json({ success: true, leaderboard: ranked });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
