import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedUser, unauthorizedResponse } from '@/lib/api-auth';

export async function GET(request: Request) {
  try {
    const auth = await getAuthenticatedUser(request);
    if (!auth) return unauthorizedResponse();

    const userId = auth.userId;

    // modulesCompleted: Count UserProgress where status='completed'
    const modulesCompleted = await db.userProgress.count({
      where: { userId, status: 'completed' },
    });

    // streak: User.streak field
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { streak: true, xp: true },
    });
    const streak = user?.streak || 0;

    // certificatesCount: Count Certificate
    const certificatesCount = await db.certificate.count({
      where: { userId },
    });

    // activePathsCount: Count distinct pathId from UserProgress
    const activePathsResult = await db.userProgress.findMany({
      where: { userId },
      select: { pathId: true },
      distinct: ['pathId'],
    });
    const activePathsCount = activePathsResult.length;

    // domainsCount: Count distinct Path.category from completed modules
    const completedProgress = await db.userProgress.findMany({
      where: { userId, status: 'completed' },
      include: { module: { include: { path: { select: { category: true } } } } },
    });
    const domainsSet = new Set<string>();
    for (const p of completedProgress) {
      if (p.module?.path?.category) {
        domainsSet.add(p.module.path.category);
      }
    }
    const domainsCount = domainsSet.size;

    // documentsCount: Count Document
    const documentsCount = await db.document.count({
      where: { userId },
    });

    // quiz90Count: Count QuizAttempt where (score/maxScore) >= 0.9
    const quizAttempts = await db.quizAttempt.findMany({
      where: { userId },
      select: { score: true, maxScore: true },
    });
    const quiz90Count = quizAttempts.filter(a => a.maxScore > 0 && (a.score / a.maxScore) >= 0.9).length;

    // topRank: Compute user's rank based on XP compared to all users
    const usersWithMoreXp = await db.user.count({
      where: { xp: { gt: user?.xp || 0 } },
    });
    const topRank = usersWithMoreXp + 1;

    // quizPerfectCount: Count QuizAttempt where score === maxScore
    const quizPerfectCount = quizAttempts.filter(a => a.maxScore > 0 && a.score === a.maxScore).length;

    // completedPaths: For each path the user has progress in, check if all active modules are completed
    const pathIds = [...new Set(completedProgress.map(p => p.pathId))];
    const completedPaths: string[] = [];
    for (const pathId of pathIds) {
      const totalActive = await db.module.count({
        where: { pathId, isActive: true },
      });
      const completedInPath = completedProgress.filter(p => p.pathId === pathId).length;
      if (totalActive > 0 && completedInPath >= totalActive) {
        const path = await db.path.findUnique({
          where: { id: pathId },
          select: { slug: true },
        });
        if (path) completedPaths.push(path.slug);
      }
    }

    // weekendStreak: Count consecutive weekends with activity going backwards
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun, 6=Sat
    let weekendStreak = 0;
    for (let w = 0; w < 8; w++) {
      // Calculate the Saturday of the target week
      const daysSinceSaturday = dayOfWeek === 6 ? 0 : dayOfWeek === 0 ? 1 : dayOfWeek + 1;
      const satDate = new Date(now);
      satDate.setDate(satDate.getDate() - daysSinceSaturday - w * 7);
      satDate.setHours(0, 0, 0, 0);
      const monDate = new Date(satDate);
      monDate.setDate(monDate.getDate() + 2);

      const weekendCount = await db.userProgress.count({
        where: {
          userId,
          status: 'completed',
          completedAt: { gte: satDate, lt: monDate },
        },
      });
      if (weekendCount > 0) weekendStreak++;
      else break; // streak broken
    }

    // earlyLoginCount: We don't have true login timestamps, so this is always 0.
    // Can be enhanced later when login tracking is implemented.
    const earlyLoginCount = 0;

    // speedModuleCount: We can't truly measure module completion time without a "startedAt" field.
    // Set to 0. Can be enhanced later when start timestamps are tracked.
    const speedModuleCount = 0;

    // mentorCount: No mentoring feature yet, always 0.
    const mentorCount = 0;

    return NextResponse.json({
      success: true,
      progressData: {
        modulesCompleted,
        streak,
        certificatesCount,
        activePathsCount,
        domainsCount,
        documentsCount,
        quiz90Count,
        topRank,
        quizPerfectCount,
        completedPaths,
        weekendStreak,
        earlyLoginCount,
        speedModuleCount,
        mentorCount,
      },
    });
  } catch (error) {
    console.error('Error computing badge progress:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
