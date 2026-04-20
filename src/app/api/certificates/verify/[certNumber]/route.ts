import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ certNumber: string }> }
) {
  try {
    const { certNumber } = await params;

    const certificate = await db.certificate.findUnique({
      where: { certNumber },
      include: {
        user: {
          select: { name: true },
        },
      },
    });

    if (!certificate) {
      return NextResponse.json(
        { success: false, message: 'Certificat non trouvé' },
        { status: 404 }
      );
    }

    // Get path info if available
    let pathInfo = null;
    if (certificate.pathId) {
      const path = await db.path.findUnique({
        where: { id: certificate.pathId },
        select: { title: true, icon: true, color: true, domain: true },
      });
      pathInfo = path;
    }

    const levelLabels = ['Découverte', 'Débutant', 'Junior', 'Intermédiaire', 'Avancé', 'Expert / Mission-ready'];

    return NextResponse.json({
      success: true,
      certificate: {
        certNumber: certificate.certNumber,
        title: certificate.title,
        level: certificate.level,
        levelLabel: levelLabels[Math.min(certificate.level, levelLabels.length - 1)] || 'N/A',
        issuedAt: certificate.issuedAt.toISOString(),
        userName: certificate.user.name,
        path: pathInfo,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
