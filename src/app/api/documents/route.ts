import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const pathId = searchParams.get('pathId');
    const status = searchParams.get('status');

    const where: Record<string, unknown> = { userId };
    if (type) where.type = type;
    if (pathId) where.pathId = pathId;
    if (status) where.status = status;

    const documents = await db.document.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    return NextResponse.json({ success: true, documents });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { pathId, title, type, content, status } = await request.json();

    if (!title || !type) {
      return NextResponse.json({ success: false, message: 'Titre et type requis' }, { status: 400 });
    }

    const document = await db.document.create({
      data: {
        userId,
        pathId: pathId || null,
        title,
        type,
        content: content || JSON.stringify({ sections: [], metadata: {} }),
        status: status || 'draft',
      },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
