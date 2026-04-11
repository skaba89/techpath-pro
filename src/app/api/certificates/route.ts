import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ success: false, message: 'Non autorisé' }, { status: 401 });
    }

    const certificates = await db.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
    });

    return NextResponse.json({ success: true, certificates });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
