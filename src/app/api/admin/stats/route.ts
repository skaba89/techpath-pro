import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.role !== 'admin') return forbiddenResponse('Accès réservé aux administrateurs');

    const totalUsers = await db.user.count({ where: { role: { not: 'admin' } } });
    const proUsers = await db.user.count({ where: { plan: 'pro', role: { not: 'admin' } } });
    const activeThisWeek = await db.user.count({
      where: {
        role: { not: 'admin' },
        lastActiveAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
    });

    const totalPaths = await db.path.count();
    const totalModules = await db.module.count();
    const totalDocuments = await db.document.count();
    const totalCertificates = await db.certificate.count();

    // Revenue estimate (simplified) — excludes admin accounts
    const starterUsers = await db.user.count({ where: { plan: 'starter', role: { not: 'admin' } } });
    const enterpriseUsers = await db.user.count({ where: { plan: 'enterprise', role: { not: 'admin' } } });
    const monthlyRevenue = starterUsers * 29 + proUsers * 59 + enterpriseUsers * 149;

    // Popular paths
    const popularPaths = await db.path.findMany({
      take: 5,
      orderBy: { order: 'asc' },
      select: {
        id: true,
        title: true,
        icon: true,
        color: true,
        _count: { select: { modules: true } },
      },
    });

    // Recent users
    const recentUsers = await db.user.findMany({
      where: { role: { not: 'admin' } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, email: true, plan: true, createdAt: true, xp: true },
    });

    // Plan distribution
    const planDistribution = {
      starter: starterUsers,
      pro: proUsers,
      enterprise: enterpriseUsers,
    };

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        proUsers,
        activeThisWeek,
        totalPaths,
        totalModules,
        totalDocuments,
        totalCertificates,
        monthlyRevenue,
        planDistribution,
      },
      popularPaths,
      recentUsers,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
