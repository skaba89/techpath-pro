import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;
    const document = await db.document.findFirst({
      where: { id, userId },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    if (!document) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ success: true, document });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Verify ownership
    const existing = await db.document.findFirst({ where: { id, userId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    const document = await db.document.update({
      where: { id },
      data: {
        title: body.title ?? existing.title,
        content: body.content ?? existing.content,
        status: body.status ?? existing.status,
        type: body.type ?? existing.type,
      },
      include: { path: { select: { id: true, title: true, icon: true, color: true } } },
    });

    return NextResponse.json({ success: true, document });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const existing = await db.document.findFirst({ where: { id, userId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Document non trouvé' }, { status: 404 });
    }

    await db.document.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Document supprimé' });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
