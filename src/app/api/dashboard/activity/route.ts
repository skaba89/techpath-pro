import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();
    const userId = auth.userId;

    // Recent activity — combine multiple sources
    const recentItems: Array<{ action: string; detail: string; time: string; icon: string; date: Date }> = [];

    // 1. Recent completed modules
    const completedProgress = await db.userProgress.findMany({
      where: { userId, status: 'completed' },
      include: { module: { include: { path: true } } },
      orderBy: { completedAt: 'desc' },
      take: 5,
    });
    for (const p of completedProgress) {
      if (p.completedAt) {
        recentItems.push({
          action: 'Module complété',
          detail: `${p.module.path?.title || ''} — ${p.module.title}`,
          time: formatTimeAgo(p.completedAt),
          icon: '✅',
          date: p.completedAt,
        });
      }
    }

    // 2. Recent documents generated
    const recentDocs = await db.document.findMany({
      where: { userId },
      include: { path: true },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });
    const typeLabels: Record<string, string> = {
      course_material: 'Support de cours',
      exercise_sheet: "Fiche d'exercices",
      project_brief: 'Brief de projet',
      study_guide: "Guide d'étude",
    };
    for (const doc of recentDocs) {
      recentItems.push({
        action: 'Document généré',
        detail: `${typeLabels[doc.type] || doc.type} — ${doc.title}`,
        time: formatTimeAgo(doc.createdAt),
        icon: '📄',
        date: doc.createdAt,
      });
    }

    // 3. Recent badges earned
    const recentBadges = await db.badge.findMany({
      where: { userId },
      orderBy: { earnedAt: 'desc' },
      take: 3,
    });
    for (const badge of recentBadges) {
      recentItems.push({
        action: 'Badge obtenu',
        detail: `${badge.icon} ${badge.title}`,
        time: formatTimeAgo(badge.earnedAt),
        icon: '🏅',
        date: badge.earnedAt,
      });
    }

    // 4. Recent certificates
    const recentCerts = await db.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
      take: 2,
    });
    for (const cert of recentCerts) {
      recentItems.push({
        action: 'Certificat obtenu',
        detail: cert.title,
        time: formatTimeAgo(cert.issuedAt),
        icon: '🎓',
        date: cert.issuedAt,
      });
    }

    // Sort all by date desc and take top 8
    recentItems.sort((a, b) => b.date.getTime() - a.date.getTime());
    const recentActivity = recentItems.slice(0, 8).map(({ date, ...rest }) => rest);

    // Weekly activity chart — count completed modules per day for the last 7 days
    const now = new Date();
    const weekDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    const weeklyActivity: Array<{ day: string; val: number }> = [];

    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now);
      dayStart.setDate(dayStart.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);

      const count = await db.userProgress.count({
        where: {
          userId,
          status: 'completed',
          completedAt: { gte: dayStart, lt: dayEnd },
        },
      });

      weeklyActivity.push({
        day: weekDays[dayStart.getDay()],
        val: count,
      });
    }

    return NextResponse.json({
      success: true,
      activity: {
        recentActivity,
        weeklyActivity,
      },
    });
  } catch {
    return NextResponse.json({ success: false, message: 'Erreur serveur' }, { status: 500 });
  }
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);

  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin}min`;
  if (diffH < 24) return `Il y a ${diffH}h`;
  if (diffD === 1) return 'Hier';
  if (diffD < 7) return `Il y a ${diffD} jours`;
  return `Il y a ${Math.floor(diffD / 7)} sem.`;
}
