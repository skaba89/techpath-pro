import { NextResponse } from 'next/server';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';
import { db } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const { avatar } = await request.json() as { avatar?: string };

    if (!avatar || !avatar.startsWith('data:image/')) {
      return NextResponse.json(
        { success: false, message: 'Image invalide' },
        { status: 400 }
      );
    }

    // Limit avatar size to ~500KB (base64 is ~33% larger than binary)
    if (avatar.length > 700000) {
      return NextResponse.json(
        { success: false, message: 'L\'image est trop volumineuse (max 500 Ko)' },
        { status: 400 }
      );
    }

    await db.user.update({
      where: { id: auth.userId },
      data: { avatar },
    });

    return NextResponse.json({
      success: true,
      message: 'Avatar mis à jour',
      avatar,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
