import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse, forbiddenResponse } from '@/lib/api-auth';

/**
 * GET /api/admin/content — List all paths/modules for content management
 */
export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.role !== 'admin') return forbiddenResponse('Accès réservé aux administrateurs');

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'paths'; // 'paths' or 'modules'
    const pathId = searchParams.get('pathId') || '';

    if (type === 'modules' && pathId) {
      const modules = await db.module.findMany({
        where: { pathId },
        orderBy: [{ level: 'asc' }, { order: 'asc' }],
        include: {
          path: { select: { title: true, icon: true, color: true } },
          _count: { select: { progress: true, quizAttempts: true } },
        },
      });
      return NextResponse.json({ success: true, modules });
    }

    const paths = await db.path.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { modules: true, documents: true } },
      },
    });

    // Get enrollment counts for each path
    const pathIds = paths.map((p: { id: string }) => p.id);
    const enrollmentCounts = await db.userProgress.groupBy({
      by: ['pathId'],
      where: { pathId: { in: pathIds } },
      _count: { id: true },
    });

    const enrollmentMap = new Map(enrollmentCounts.map((e: { pathId: string; _count: { id: number } }) => [e.pathId, e._count.id]));

    const enrichedPaths = paths.map((p: { id: string } & Record<string, unknown>) => ({
      ...p,
      enrollmentCount: enrollmentMap.get(p.id) || 0,
    }));

    return NextResponse.json({ success: true, paths: enrichedPaths });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/content — Toggle path/module active status
 */
export async function PATCH(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    if (auth.role !== 'admin') return forbiddenResponse('Accès réservé aux administrateurs');

    const body = await request.json() as {
      type: 'path' | 'module';
      id: string;
      isActive?: boolean;
      order?: number;
    };

    if (!body.type || !body.id) {
      return NextResponse.json({ success: false, message: 'Type et ID requis' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};
    if (body.isActive !== undefined) updateData.isActive = body.isActive;
    if (body.order !== undefined) updateData.order = body.order;

    if (body.type === 'path') {
      const updated = await db.path.update({
        where: { id: body.id },
        data: updateData,
      });
      return NextResponse.json({ success: true, path: updated });
    } else {
      const updated = await db.module.update({
        where: { id: body.id },
        data: updateData,
      });
      return NextResponse.json({ success: true, module: updated });
    }
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
