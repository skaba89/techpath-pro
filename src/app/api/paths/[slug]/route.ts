import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const path = await db.path.findUnique({
      where: { slug },
      include: {
        modules: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!path) {
      return NextResponse.json({ success: false, message: 'Parcours non trouvé' }, { status: 404 });
    }

    // Group modules by level
    const modulesByLevel: Record<number, typeof path.modules> = {};
    for (const mod of path.modules) {
      if (!modulesByLevel[mod.level]) modulesByLevel[mod.level] = [];
      modulesByLevel[mod.level].push(mod);
    }

    return NextResponse.json({ success: true, path: { ...path, modulesByLevel } });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}
