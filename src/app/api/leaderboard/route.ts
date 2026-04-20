import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all';

    const where: Record<string, unknown> = { role: { not: 'admin' } };

    // Apply period filter in the database query
    if (period === 'week') {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      where.lastActiveAt = { gte: weekAgo };
    } else if (period === 'month') {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      where.lastActiveAt = { gte: monthAgo };
    }

    const users = await db.user.findMany({
      where,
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

    const ranked = users.map((u: (typeof users)[number], i: number) => ({
      ...u,
      rank: i + 1,
    }));

    return NextResponse.json({ success: true, leaderboard: ranked });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
