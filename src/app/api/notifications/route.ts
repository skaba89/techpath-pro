import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const notifications = await db.notification.findMany({
      where: { userId, type: { not: 'ai_usage' } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const unreadCount = notifications.filter((n: { read: boolean }) => !n.read).length;

    return NextResponse.json({ success: true, notifications, unreadCount });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    const { notificationId, markAll } = await request.json();

    if (markAll) {
      await db.notification.updateMany({
        where: { userId, read: false },
        data: { read: true },
      });
    } else if (notificationId) {
      await db.notification.update({
        where: { id: notificationId, userId },
        data: { read: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    // Only admins can create notifications via API
    if (auth.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Seuls les administrateurs peuvent créer des notifications' }, { status: 403 });
    }

    const { userId, title, message, type } = await request.json();
    if (!userId || !title || !message) {
      return NextResponse.json({ success: false, message: 'userId, titre et message requis' }, { status: 400 });
    }

    const notification = await db.notification.create({
      data: { userId, title, message, type: type || 'info' },
    });

    return NextResponse.json({ success: true, notification }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
