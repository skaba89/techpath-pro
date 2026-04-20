import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const progress = await db.userProgress.findMany({
      where: { userId },
      include: {
        module: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    // Group by pathId
    const byPath: Record<string, typeof progress> = {};
    for (const p of progress) {
      if (!byPath[p.pathId]) byPath[p.pathId] = [];
      byPath[p.pathId].push(p);
    }

    // Compute stats per path
    const pathStats = await Promise.all(
      Object.entries(byPath).map(async ([pathId, items]) => {
        const path = await db.path.findUnique({ where: { id: pathId } });
        const totalModules = await db.module.count({ where: { pathId } });
        const completedCount = items.filter((i: { status: string }) => i.status === 'completed').length;
        const currentLevel = Math.max(...items.filter((i: { status: string }) => i.status === 'completed').map((i: { module: { level: number } }) => i.module.level), 0);
        const progressPercent = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

        return {
          pathId,
          pathTitle: path?.title || '',
          pathIcon: path?.icon || '',
          pathColor: path?.color || '#6B7280',
          pathSlug: path?.slug || '',
          totalModules,
          completedModules: completedCount,
          currentLevel,
          progress: progressPercent,
          modules: items,
        };
      })
    );

    // Overall stats
    const totalCompleted = progress.filter((p: { status: string }) => p.status === 'completed').length;
    const user = await db.user.findUnique({ where: { id: userId } });

    return NextResponse.json({
      success: true,
      progress: {
        level: user?.level || 0,
        xp: user?.xp || 0,
        streak: user?.streak || 0,
        modulesCompleted: totalCompleted,
        totalModules: await db.module.count(),
        activePaths: pathStats,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { moduleId, pathId, status, score } = await request.json();

    if (!moduleId || !pathId || !status) {
      return NextResponse.json({ success: false, message: 'moduleId, pathId et status sont requis' }, { status: 400 });
    }

    // Check existing progress BEFORE upsert to determine if XP should be awarded
    const existingProgress = await db.userProgress.findUnique({
      where: { userId_moduleId: { userId, moduleId } },
    });
    const wasAlreadyCompleted = existingProgress?.status === 'completed';

    const progress = await db.userProgress.upsert({
      where: {
        userId_moduleId: { userId, moduleId },
      },
      create: {
        userId,
        moduleId,
        pathId,
        status,
        score: score ?? null,
        completedAt: status === 'completed' ? new Date() : null,
      },
      update: {
        status,
        score: score !== undefined ? score : undefined,
        completedAt: status === 'completed' ? new Date() : null,
      },
    });

    // Update user XP if completed — only award XP if this is a new completion (not re-completing)
    if (status === 'completed') {
      if (!wasAlreadyCompleted) {
        const mod = await db.module.findUnique({ where: { id: moduleId } });
        if (mod) {
          const xpGain = mod.type === 'project' ? 50 : mod.type === 'quiz' ? 30 : 20;
          await db.user.update({
            where: { id: userId },
            data: {
              xp: { increment: xpGain },
              lastActiveAt: new Date(),
            },
          });
        }
      } else {
        // Module already completed, just update lastActiveAt
        await db.user.update({
          where: { id: userId },
          data: { lastActiveAt: new Date() },
        });
      }
    }

    return NextResponse.json({ success: true, progress });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
