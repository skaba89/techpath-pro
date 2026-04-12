import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Non autorisé' }, { status: 401 });
    }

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

    return NextResponse.json({
      success: true,
      module: moduleData,
      pathModules,
      userProgress,
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
