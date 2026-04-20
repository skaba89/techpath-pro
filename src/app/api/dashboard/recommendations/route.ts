import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const recommendations: Array<{ id: string; title: string; pathTitle: string; level: number; reason: string; type: 'module' | 'path' | 'project' }> = [];

    // Get user's active paths
    const activeProgress = await db.userProgress.findMany({
      where: { userId },
      include: { module: { include: { path: true } } },
    });

    const activePathIds = new Set(activeProgress.map(p => p.pathId));
    const completedModuleIds = new Set(
      activeProgress.filter(p => p.status === 'completed').map(p => p.moduleId)
    );

    // 1. Suggest next incomplete modules in active paths
    const activePathsData = await db.path.findMany({
      where: { id: { in: [...activePathIds] }, isActive: true },
      include: { modules: { where: { isActive: true }, orderBy: { order: 'asc' } } },
    });

    for (const path of activePathsData.slice(0, 2)) {
      const nextModule = path.modules.find(m => !completedModuleIds.has(m.id));
      if (nextModule) {
        recommendations.push({
          id: `next-${nextModule.id}`,
          title: nextModule.title,
          pathTitle: path.title,
          level: nextModule.level,
          reason: `Continuez votre parcours ${path.title}`,
          type: nextModule.type === 'project' ? 'project' : 'module',
        });
      }
    }

    // 2. Suggest new paths the user hasn't started
    const unexploredPaths = await db.path.findMany({
      where: { id: { notIn: [...activePathIds] }, isActive: true },
      take: 3,
      orderBy: { order: 'asc' },
    });

    for (const path of unexploredPaths) {
      recommendations.push({
        id: `path-${path.id}`,
        title: `Débuter le parcours ${path.title}`,
        pathTitle: path.title,
        level: 0,
        reason: `Explorez un nouveau domaine — ${path.domain}`,
        type: 'path',
      });
    }

    // 3. Suggest projects in active paths
    for (const path of activePathsData.slice(0, 1)) {
      const project = path.modules.find(m => m.type === 'project' && !completedModuleIds.has(m.id));
      if (project) {
        recommendations.push({
          id: `project-${project.id}`,
          title: project.title,
          pathTitle: path.title,
          level: project.level,
          reason: 'Mettez en pratique vos compétences',
          type: 'project',
        });
      }
    }

    // Limit to 4 recommendations
    return NextResponse.json({
      success: true,
      recommendations: recommendations.slice(0, 4),
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
