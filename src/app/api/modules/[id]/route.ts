import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { id } = await params;

    const moduleData = await db.module.findUnique({
      where: { id },
      include: {
        path: { select: { id: true, title: true, icon: true, color: true, slug: true } },
      },
    });

    if (!moduleData) {
      return NextResponse.json({ success: false, message: 'Module non trouvé' }, { status: 404 });
    }

    // Get all modules in the same path for navigation
    const pathModules = await db.module.findMany({
      where: { pathId: moduleData.pathId, isActive: true },
      select: { id: true, title: true, order: true, level: true, type: true },
      orderBy: { order: 'asc' },
    });

    // Get user progress for this module
    const userProgress = await db.userProgress.findUnique({
      where: { userId_moduleId: { userId, moduleId: id } },
    });

    // Get quiz attempts for this module
    const quizAttempts = await db.quizAttempt.findMany({
      where: { userId, moduleId: id },
      orderBy: { completedAt: 'desc' },
    });

    // Include all modules in the path for navigation (including path modules list)
    const moduleWithExtras = {
      ...moduleData,
      progress: userProgress ? [userProgress] : [],
      quizAttempts,
      path: {
        ...moduleData.path,
        modules: pathModules,
      },
    };

    return NextResponse.json({
      success: true,
      module: moduleWithExtras,
      pathModules,
      userProgress,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
