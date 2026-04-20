import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        badges: { orderBy: { earnedAt: 'desc' } },
        certificates: true,
        _count: {
          select: {
            progress: true,
            documents: true,
            quizAttempts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, message: 'Utilisateur non trouvé' }, { status: 404 });
    }

    // Get progress grouped by path
    const progress = await db.userProgress.findMany({
      where: { userId, status: 'completed' },
      include: { module: { include: { path: true } } },
    });

    // Compute skills per domain
    const skillsByPath: Record<string, { title: string; icon: string; color: string; completed: number; total: number }> = {};
    for (const p of progress) {
      const pathId = p.module.path.id;
      if (!skillsByPath[pathId]) {
        skillsByPath[pathId] = {
          title: p.module.path.title,
          icon: p.module.path.icon,
          color: p.module.path.color,
          completed: 0,
          total: 0,
        };
      }
      skillsByPath[pathId].completed++;
    }

    // Get total modules per path
    for (const pathId of Object.keys(skillsByPath)) {
      const total = await db.module.count({ where: { pathId } });
      skillsByPath[pathId].total = total;
    }

    // Active paths
    const activeProgress = await db.userProgress.findMany({
      where: { userId, status: 'in_progress' },
      include: { module: { include: { path: true } } },
    });
    const activePaths = [...new Set(activeProgress.map((p: { module: { path: { title: string } } }) => p.module.path.title))];

    // Build safe profile without passwordHash
    const { passwordHash: _ph, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      profile: {
        ...safeUser,
        skills: Object.values(skillsByPath),
        activePaths,
        totalModulesCompleted: progress.length,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { name } = await request.json();
    if (!name) {
      return NextResponse.json({ success: false, message: 'Nom requis' }, { status: 400 });
    }

    const user = await db.user.update({
      where: { id: userId },
      data: { name },
    });

    const { passwordHash: _, ...userWithoutPassword } = user;
    return NextResponse.json({ success: true, user: userWithoutPassword });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
